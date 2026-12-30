import type { DraftClip, DraftFile, DraftTrack } from '../types/draft';
import type {
  ExportInput,
  ExportPlan,
  ExportPresetSpec,
  ExportSegment,
} from '../types/export';
import { assertBalanced, fillAudioSegments } from './audioSilence';
import {
  atempoChains,
  audioChain,
  concatAudio,
  concatVideo,
  silenceChain,
  videoChain,
} from './filterGraph';
import { msToSec } from './time';

export interface BuildPlanOptions {
  draft: DraftFile;
  outputPath: string;
  preset: ExportPresetSpec;
  /** mediaId → 素材真实路径与是否含音轨 */
  mediaResolver: (mediaId: string) => { path: string; hasAudio: boolean } | null;
  now?: number;
}

const VIDEO_TRACK_PRIORITY: Record<DraftTrack['type'], number> = {
  video: 0,
  image: 1,
  sticker: 2,
  text: 3,
  audio: 99,
};

const IMAGE_MIN_DURATION = 0.04;

function colorFilters(clip: DraftClip): string[] {
  const out: string[] = [];
  const { brightness, contrast, saturation, hue } = clip.filter;
  if (brightness !== 0) out.push(`eq=brightness=${brightness.toFixed(3)}`);
  if (contrast !== 0) out.push(`eq=contrast=${(1 + contrast).toFixed(3)}`);
  if (saturation !== 0) out.push(`eq=saturation=${(1 + saturation).toFixed(3)}`);
  if (hue !== 0) out.push(`hue=h=${hue.toFixed(2)}`);
  if (clip.transform.rotate !== 0) {
    const radians = (clip.transform.rotate * Math.PI) / 180;
    out.push(`rotate=${radians.toFixed(6)}:c=black@0`);
  }
  if (clip.transform.opacity !== 1) {
    out.push(`format=rgba`, `colorchannelmixer=aa=${clip.transform.opacity.toFixed(3)}`);
  }
  return out;
}

function isImageLike(clip: DraftClip): boolean {
  return clip.type === 'image' || clip.type === 'sticker';
}

function collectVideoSegments(
  draft: DraftFile,
  resolver: BuildPlanOptions['mediaResolver'],
  inputMap: Map<string, ExportInput>,
): ExportSegment[] {
  const tracks = [...draft.tracks]
    .filter((t) => t.type !== 'audio')
    .sort((a, b) => VIDEO_TRACK_PRIORITY[a.type] - VIDEO_TRACK_PRIORITY[b.type]);

  const segments: ExportSegment[] = [];

  for (const track of tracks) {
    if (track.hidden) continue;
    const ordered = [...track.clips].sort((a, b) => a.start - b.start);

    for (const clip of ordered) {
      if (clip.duration <= 0) continue;

      const imageLike = isImageLike(clip);
      let inputIndex = -2;
      let path = '';

      if (clip.mediaId) {
        const media = resolver(clip.mediaId);
        if (!media) continue;
        path = media.path;
        inputIndex = ensureInput(inputMap, path, media.hasAudio, clip.id);
      } else if (imageLike && clip.type === 'sticker') {
        // 无媒体的贴纸跳过（首版不支持纯矢量贴纸渲染）
        continue;
      }

      const speed = clip.speed > 0 ? clip.speed : 1;
      const trimStart = imageLike ? 0 : msToSec(clip.offset);
      const duration = imageLike
        ? Math.max(IMAGE_MIN_DURATION, msToSec(clip.duration))
        : msToSec(clip.duration);

      segments.push({
        clipId: clip.id,
        trackId: track.id,
        inputIndex,
        trimStart,
        timelineStart: msToSec(clip.start),
        duration,
        speed,
        volume: track.muted ? 0 : clip.volume * track.volume,
        muted: clip.muted || track.muted,
        videoFilters: colorFilters(clip),
        audioFilters: [],
        isImage: imageLike,
      });
    }
  }

  return segments.sort((a, b) => a.timelineStart - b.timelineStart);
}

function collectAudioSegments(
  draft: DraftFile,
  resolver: BuildPlanOptions['mediaResolver'],
  inputMap: Map<string, ExportInput>,
): ExportSegment[] {
  const segments: ExportSegment[] = [];

  for (const track of draft.tracks) {
    if (track.type !== 'audio') continue;
    if (track.hidden) continue;
    if (track.muted) continue;

    const ordered = [...track.clips].sort((a, b) => a.start - b.start);
    for (const clip of ordered) {
      if (clip.duration <= 0) continue;
      if (!clip.mediaId) continue;
      if (clip.muted || clip.volume === 0) continue;

      const media = resolver(clip.mediaId);
      if (!media || !media.hasAudio) continue;

      const inputIndex = ensureInput(inputMap, media.path, true, clip.id);
      const speed = clip.speed > 0 ? clip.speed : 1;

      segments.push({
        clipId: clip.id,
        trackId: track.id,
        inputIndex,
        trimStart: msToSec(clip.offset),
        timelineStart: msToSec(clip.start),
        duration: msToSec(clip.duration),
        speed,
        volume: clip.volume * track.volume,
        muted: false,
        videoFilters: [],
        audioFilters: speed === 1 ? [] : atempoChains(speed).slice(0, -1),
        isImage: false,
      });
    }
  }

  return segments.sort((a, b) => a.timelineStart - b.timelineStart);
}

/** 铁律 1：同素材只加一次 -i */
function ensureInput(
  inputMap: Map<string, ExportInput>,
  path: string,
  hasAudio: boolean,
  clipId: string,
): number {
  const existed = inputMap.get(path);
  if (existed) {
    if (!existed.clipIds.includes(clipId)) existed.clipIds.push(clipId);
    if (hasAudio) existed.hasAudio
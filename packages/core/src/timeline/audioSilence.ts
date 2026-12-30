import type { ExportSegment } from '../types/export';
import { secStr } from './time';

/**
 * 铁律 3：音视频段数必须相等。
 * 视频段没有音轨时，插入等长静音段。
 */
export function fillAudioSegments(
  videoSegments: ExportSegment[],
  audioSegments: ExportSegment[],
): { segments: ExportSegment[]; filled: boolean } {
  const audioByClip = new Map<string, ExportSegment>();
  for (const seg of audioSegments) {
    audioByClip.set(seg.clipId, seg);
  }

  const result: ExportSegment[] = [];
  let filled = false;

  const total = Math.max(videoSegments.length, audioSegments.length);

  for (let i = 0; i < total; i += 1) {
    const v = videoSegments[i];
    const a = audioSegments[i];

    if (a) {
      result.push({ ...a, inputIndex: a.inputIndex });
      continue;
    }

    if (v) {
      filled = true;
      result.push({
        ...v,
        clipId: `${v.clipId}__silence`,
        inputIndex: -1,
        volume: 0,
        muted: true,
        audioFilters: [],
        videoFilters: [],
        isImage: v.isImage,
      });
      continue;
    }
  }

  return { segments: result, filled };
}

/** 统计视频/音频段数，用于自检 */
export function countSegments(video: ExportSegment[], audio: ExportSegment[]): {
  video: number;
  audio: number;
  balanced: boolean;
} {
  return {
    video: video.length,
    audio: audio.length,
    balanced: video.length === audio.length,
  };
}

/** 对齐后再检查一次：这个函数纯粹为了在导出前断言 */
export function assertBalanced(video: number, audio: number): void {
  if (video !== audio) {
    throw new Error(
      `音视频段数不一致（video=${video}, audio=${audio}），违反导出铁律 3，已中止`,
    );
  }
}

export function segmentDurationLabel(videoSegments: ExportSegment[]): string {
  const total = videoSegments.reduce((sum, s) => sum + s.duration, 0);
  return secStr(total);
}
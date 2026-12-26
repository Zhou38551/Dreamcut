// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import fs from 'node:fs';
import path from 'node:path';
import type {
  DraftClip,
  DraftFile,
  DraftTrack,
} from '../../../../packages/core/src/project/schema';
import type { MediaFile } from '../ipc/types';

/** 一个输入文件的描述，供命令行组装 */
export interface TimelineInput {
  /** 绝对路径 */
  path: string;
  /** 是否有音轨 */
  hasAudio: boolean;
  /** 是否为图片（需 loop） */
  isImage: boolean;
  /** 源文件总时长毫秒，图片为 0 */
  duration: number;
}

/** 组装结果 */
export interface TimelineGraph {
  /** 输入文件清单，顺序决定 -i 的下标 */
  inputs: TimelineInput[];
  /** filter_complex 字符串 */
  filter: string;
  /** 最终视频流标签 */
  videoLabel: string;
  /** 最终音频流标签 */
  audioLabel: string;
  /** 合成后总时长秒 */
  durationSec: number;
}

/** 毫秒转秒，保留三位小数，ffmpeg 的 trim 需要浮点 */
function s(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(3);
}

/** 判断扩展名是否是图片 */
function isImagePath(p: string): boolean {
  return /\.(png|jpe?g|webp|bmp|gif)$/i.test(path.extname(p));
}

/** 视频输出统一规格，所有片段归一到同一尺寸与帧率才能 concat */
export interface NormalizeSpec {
  width: number;
  height: number;
  fps: number;
  sampleRate: number;
}

/**
 * 把一个片段链上的处理串起来。
 * 返回 [视频滤镜串, 音频滤镜串]，音频可能为 null（图片或无音轨视频）。
 */
function chainForClip(
  clip: DraftClip,
  inputIndex: number,
  input: TimelineInput,
  spec: NormalizeSpec,
): {
  video: string;
  audio: string | null;
  /** 该片段在时间轴上的结束毫秒 */
  end: number;
} {
  const { width, height, fps, sampleRate } = spec;

  /* 源素材内的读取区间 */
  const inSec = s(clip.inPoint);
  const outSec = s(clip.inPoint + clip.duration);
  const startSec = s(clip.start);

  /* 统一的缩放与补边，避免 concat 因尺寸不一致失败 */
  const fit =
    `scale=${width}:${height}:force_original_aspect_ratio=decrease,` +
    `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,` +
    `setsar=1,fps=${fps}`;

  let video: string;

  if (input.isImage) {
    /* 图片：先 loop 成 duration 秒的流，再按片段时长裁 */
    video =
      `[${inputIndex}:v]loop=loop=-1:size=1:start=0,` +
      `trim=duration=${s(clip.duration)},` +
      `setpts=PTS-STARTPTS,${fit}[v${inputIndex}_${clip.start}]`;
  } else {
    video =
      `[${inputIndex}:v]trim=start=${inSec}:end=${outSec},` +
      `setpts=PTS-STARTPTS,${fit}[v${inputIndex}_${clip.start}]`;
  }

  /* 音频：视频素材若有音轨就切出来，图片一律静音 */
  let audio: string | null = null;
  if (!input.isImage && input.hasAudio) {
    const base = `[${inputIndex}:a]`;
    audio =
      `${base}atrim=start=${inSec}:end=${outSec},` +
      `asetpts=PTS-STARTPTS,` +
      `aresample=${sampleRate},` +
      `aformat=sample_fmts=fltp:channel_layouts=stereo` +
      `[a${inputIndex}_${clip.start}]`;
  }

  return { video, audio, end: clip.start + clip.duration };
}

/**
 * 构造完整合成图。
 *
 * @param draft  草稿结构
 * @param mediaMap mediaId → 素材绝对路径与元信息
 * @param spec   输出规格
 */
export function buildTimelineGraph(
  draft: DraftFile,
  mediaMap: Map<string, { path: string; file: MediaFile }>,
  spec: NormalizeSpec,
): TimelineGraph {
  const inputs: TimelineInput[] = [];
  const parts: string[] = [];

  /* 每个 mediaId 只加一次 -i，多个片段引用同一素材时复用同一输入 */
  const inputIndexOf = new Map<string, number>();
  const ensureInput = (mediaId: string): { index: number; input: TimelineInput } | null => {
    const hit = mediaMap.get(mediaId);
    if (!hit) return null;
    if (!fs.existsSync(hit.path)) return null;

    const cached = inputIndexOf.get(mediaId);
    if (cached !== undefined) {
      return { index: cached, input: inputs[cached] };
    }

    const input: TimelineInput = {
      path: hit.path,
      hasAudio: hit.file.kind === 'video',
      isImage: hit.file.kind === 'image' || isImagePath(hit.file.path),
      duration: hit.file.duration,
    };
    const index = inputs.length;
    inputs.push(input);
    inputIndexOf.set(mediaId, index);
    return { index, input };
  };

  /* 只处理视频轨与音频轨上实际有片段的轨道，按 index 升序保证画面叠加顺序 */
  const tracks: DraftTrack[] = draft.tracks
    .filter((t) => t.clips.length > 0)
    .sort((a, b) => a.index - b.index);

  /** 视频流标签与音频流标签的收集 */
  const videoSegs: Array<{
    label: string;
    segment: string;
    start: number;
    end: number;
    silentAudio: boolean;
  }> = [];

  let seq = 0;

  for (const track of tracks) {
    const clips = [...track.clips].sort((a, b) => a.start - b.start);

    for (const clip of clips) {
      const got = ensureInput(clip.mediaId);
      if (!got) continue;

      const built = chainForClip(clip, got.index, got.input, spec);
      parts.push(built.video);

      /* 音频链不存在时补一段等长安静音，保证 concat 两端数量对齐 */
      if (built.audio) {
        parts.push(built.audio);
        videoSegs.push({
          label: `[v${got.index}_${clip.start}]`,
          segment: `[a${got.index}_${clip.start}]`,
          start: clip.start,
          end: built.end,
          silentAudio: false,
        });
      } else {
        const silenceLabel = `[sil${seq}]`;
        seq += 1;
        parts.push(
          `anullsrc=channel_layout=stereo:sample_rate=${spec.sampleRate},` +
            `atrim=duration=${s(clip.duration)},` +
            `asetpts=PTS-STARTPTS${silenceLabel}`,
        );
        videoSegs.push({
          label: `[v${got.index}_${clip.start}]`,
          segment: silenceLabel,
          start: clip.start,
          end: built.end,
          silentAudio: true,
        });
      }
    }
  }

  /* 没有任何片段：输出一段纯黑 + 静音，避免导出空文件报错 */
  if (videoSegs.length === 0) {
    const dur = Math.max(1, draft.duration / 1000);
    parts.push(
      `color=c=black:s=${spec.width}x${spec.height}:d=${dur.toFixed(3)},` +
        `format=yuv420p[vfinal]`,
    );
    parts.push(
      `anullsrc=channel_layout=stereo:sample_rate=${spec.sampleRate},` +
        `atrim=duration=${dur.toFixed(3)}[afinal]`,
    );
    return {
      inputs,
      filter: parts.join(';'),
      videoLabel: '[vfinal]',
      audioLabel: '[afinal]',
      durationSec: dur,
    };
  }

  /* 按 start 排序后补齐首尾空隙，让时间轴上的空白区变成黑场 */
  videoSegs.sort((a, b) => a.start - b.start);

  const filled: Array<{ v: string; a: string; dur: number; silent: boolean }> = [];
  let cursor = 0;
  let gapSeq = 0;

  for (const seg of videoSegs) {
    /* 片段之间或片头前的空隙，插黑场 */
    if (seg.start > cursor + 1) {
      const gap = s(seg.start - cursor);
      const vLabel = `[gv${gapSeq}]`;
      const aLabel = `[ga${gapSeq}]`;
      parts.push(
        `color=c=black:s=${spec.width}x${spec.height}:d=${gap},` +
          `fps=${spec.fps},setsar=1${vLabel}`,
      );
      parts.push(
        `anullsrc=channel_layout=stereo:sample_rate=${spec.sampleRate},` +
          `atrim=duration=${gap},asetpts=PTS-STARTPTS${aLabel}`,
      );
      filled.push({
        v: vLabel,
        a: aLabel,
        dur: seg.start - cursor,
        silent: true,
      });
      gapSeq += 1;
    }

    filled.push({
      v: seg.label,
      a: seg.segment,
      dur: seg.end - Math.max(cursor, seg.start),
      silent: seg.silentAudio,
    });
    cursor = Math.max(cursor, seg.end);
  }

  /* 片尾补齐到草稿总时长 */
  const totalMs = Math.max(draft.
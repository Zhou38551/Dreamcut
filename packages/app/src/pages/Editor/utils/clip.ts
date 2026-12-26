// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { EditorClip, EditorTrack } from '../types';

/** 一帧的毫秒数，按 30fps 计 */
export const FRAME_MS = 1000 / 30;

/** 吸附到帧 */
export function snap(ms: number): number {
  return Math.round(ms / FRAME_MS) * FRAME_MS;
}

/** 素材最长可裁剪度：时长减去入点 */
export function maxDuration(clip: EditorClip): number {
  return Math.max(FRAME_MS, clip.duration);
}

/** 移动片段到新起点 */
export function moveClip(
  track: EditorTrack,
  clipId: string,
  start: number,
): EditorTrack {
  return {
    ...track,
    clips: track.clips.map((c) =>
      c.id === clipId ? { ...c, start: Math.max(0, snap(start)) } : c,
    ),
  };
}

/**
 * 调整片段左边缘：同时改动 start、inPoint 与 duration，
 * 保证右边缘位置不变。
 */
export function trimLeft(
  track: EditorTrack,
  clipId: string,
  nextStart: number,
): EditorTrack {
  return {
    ...track,
    clips: track.clips.map((c) => {
      if (c.id !== clipId) return c;

      const right = c.start + c.duration;
      const target = Math.max(0, snap(nextStart));
      /* 左边缘不能越过右边缘，也不能越过素材自身入点 0 */
      const clamped = Math.min(
        right - FRAME_MS,
        Math.max(target, c.start - c.inPoint),
      );
      const delta = clamped - c.start;

      return {
        ...c,
        start: clamped,
        inPoint: Math.max(0, c.inPoint + delta),
        duration: Math.max(FRAME_MS, c.duration - delta),
      };
    }),
  };
}

/**
 * 调整片段右边缘：只改 duration。
 * 上限为素材原始时长减去入点（mediaDuration 由调用方传入）。
 */
export function trimRight(
  track: EditorTrack,
  clipId: string,
  nextEnd: number,
  mediaDuration: number,
): EditorTrack {
  return {
    ...track,
    clips: track.clips.map((c) => {
      if (c.id !== clipId) return c;

      const target = snap(nextEnd);
      const min = c.start + FRAME_MS;
      const max = c.start + Math.max(FRAME_MS, mediaDuration - c.inPoint);
      const end = Math.min(max, Math.max(min, target));

      return { ...c, duration: end - c.start };
    }),
  };
}

/** 在轨道上按起点找出可插入位置：优先填补空隙，否则接在末尾 */
export function findInsertStart(track: EditorTrack, duration: number): number {
  const sorted = [...track.clips].sort((a, b) => a.start - b.start);
  let cursor = 0;

  for (const clip of sorted) {
    const gap = clip.start - cursor;
    if (gap >= duration) return snap(cursor);
    cursor = Math.max(cursor, clip.start + clip.duration);
  }
  return snap(cursor);
}

/** 移除片段 */
export function removeClip(track: EditorTrack, clipId: string): EditorTrack {
  return { ...track, clips: track.clips.filter((c) => c.id !== clipId) };
}
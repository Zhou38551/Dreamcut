// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/** 帧序号 → 秒 */
export function frameToSec(frame: number, fps: number): number {
  return frame / fps;
}

/** 秒 → 帧序号（向下取整，避免浮点越界） */
export function secToFrame(sec: number, fps: number): number {
  return Math.floor(sec * fps);
}

/** 秒 → mm:ss 或 hh:mm:ss */
export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

/** 把时间吸附到最近的帧边界 */
export function snapToFrame(sec: number, fps: number): number {
  return Math.round(sec * fps) / fps;
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/** 毫秒 → mm:ss，超过一小时为 hh:mm:ss */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** 毫秒 → mm:ss.S，带一位小数，用于精确时间戳 */
export function formatPrecise(ms: number): string {
  const total = Math.max(0, ms);
  const m = Math.floor(total / 60000);
  const s = (total % 60000) / 1000;
  if (m === 0) return `${s.toFixed(1)}s`;
  return `${m}m${s.toFixed(1)}s`;
}

/** 秒（ffmpeg 用的浮点）→ 毫秒 */
export function secToMs(sec: number): number {
  return Math.round(sec * 1000);
}

/** 毫秒 → ffmpeg 接受的秒字符串，保留三位小数 */
export function msToSec(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(3);
}

/** 字节 → 可读体积 */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
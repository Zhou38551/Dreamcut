/** 全部时间单位在 core 内统一为毫秒，导出时才转秒 */
export const MS_PER_SECOND = 1000;

export function msToSec(ms: number): number {
  return Math.round((ms / MS_PER_SECOND) * 1e6) / 1e6;
}

export function secToMs(sec: number): number {
  return Math.round(sec * MS_PER_SECOND);
}

export function framesToMs(frames: number, fps: number): number {
  if (fps <= 0) return 0;
  return Math.round((frames / fps) * MS_PER_SECOND);
}

export function msToFrames(ms: number, fps: number): number {
  if (fps <= 0) return 0;
  return Math.round((ms / MS_PER_SECOND) * fps);
}

/** ffmpeg 接受的时间字符串 HH:MM:SS.mmm */
export function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const sFixed = s.toFixed(6).padStart(9, '0');
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${sFixed}`;
}

/** 保留 6 位小数的秒字符串，用于 trim/atrim 参数 */
export function secStr(sec: number): string {
  return Math.max(0, sec).toFixed(6).replace(/\.?0+$/, '') || '0';
}
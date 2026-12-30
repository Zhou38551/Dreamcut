import type { ExportProgress } from '../types/export';

/** 把 ffmpeg -progress 键值对归一化为 ExportProgress */
export interface ProgressPort {
  parse(keyValues: Record<string, string>, totalSeconds: number): ExportProgress | null;
  /** 由已处理秒数与耗时估算 eta */
  estimate(processedSeconds: number, totalSeconds: number, elapsedMs: number): number;
}
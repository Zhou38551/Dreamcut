import type { ExportPlan, ExportProgress, ExportResult } from '../types/export';

export interface FfmpegRunHandle {
  /** 平台侧进程/任务 id */
  id: string;
  /** 取消执行 */
  cancel(): Promise<void>;
}

export interface FfmpegPort {
  /** 能力探测：桌面端检查二进制，Android 检查 ffmpeg-kit 是否加载成功 */
  isAvailable(): Promise<boolean>;
  /** 版本字符串，用于诊断 */
  version(): Promise<string>;
  /** 执行导出计划；onProgress 高频回调 */
  run(
    plan: ExportPlan,
    onProgress: (p: ExportProgress) => void,
  ): Promise<{ handle: FfmpegRunHandle; result: Promise<ExportResult> }>;
  /** 中断当前任务 */
  cancel(handleId: string): Promise<void>;
}
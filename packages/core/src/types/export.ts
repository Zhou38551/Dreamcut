import type { DraftFile } from './draft';

export interface ExportPresetSpec {
  width: number;
  height: number;
  fps: number;
  videoBitrate: string;
  audioBitrate: string;
  format: 'mp4' | 'mov' | 'gif';
  /** libx264 / h264_nvenc / h264_qsv ... */
  videoCodec: string;
  audioCodec: string;
}

/** filter_complex 中的一路输入（同素材只加一次 -i） */
export interface ExportInput {
  /** 稳定的输入序号，从 0 开始 */
  index: number;
  /** 素材绝对路径或 URI */
  path: string;
  /** 是否含音轨 */
  hasAudio: boolean;
  /** 该输入被引用的片段 id，便于调试 */
  clipIds: string[];
}

/** 时间轴上的一个输出片段（已按轨道顺序排列） */
export interface ExportSegment {
  clipId: string;
  trackId: string;
  /** 该片段引用的输入序号 */
  inputIndex: number;
  /** 素材内起点，秒 */
  trimStart: number;
  /** 时间轴起点，秒 */
  timelineStart: number;
  /** 持续时长，秒 */
  duration: number;
  speed: number;
  volume: number;
  muted: boolean;
  /** 视频段 filter 链（不含 setpts） */
  videoFilters: string[];
  /** 音频段 filter 链（不含 asetpts） */
  audioFilters: string[];
  isImage: boolean;
}

/**
 * 纯数据导出计划。packages/core 只产出它，
 * 由各端 adapter 转成 exec / ffmpeg-kit / AVTranscoder 调用。
 */
export interface ExportPlan {
  draftId: string;
  draftKind: DraftFile['kind'];
  /** 输出文件绝对路径 */
  outputPath: string;
  preset: ExportPresetSpec;
  /** 全长，秒 */
  duration: number;
  inputs: ExportInput[];
  segments: ExportSegment[];
  /** 完整 filter_complex 字符串；gif 时可为空 */
  filterComplex: string;
  /** 视频总段数（用于校验） */
  videoSegmentCount: number;
  /** 音频总段数（已补静音，必须等于 videoSegmentCount） */
  audioSegmentCount: number;
  /** 是否静音补过 */
  audioFilled: boolean;
  /** 完整参数数组，桌面端直接 child_process 使用 */
  args: string[];
  /** 预计输出字节数，用于进度估算 */
  estimatedBytes: number;
  /** 计划生成时间 */
  createdAt: number;
}

export interface ExportProgress {
  /** 0~100 */
  percent: number;
  /** 已处理秒数 */
  processedSeconds: number;
  /** 总秒数 */
  totalSeconds: number;
  /** 大致速度，如 1.8x */
  speed: number;
  /** 已输出字节数 */
  outputBytes: number;
  /** 预计剩余毫秒 */
  etaMs: number;
}

export interface ExportResult {
  ok: boolean;
  outputPath: string;
  bytes: number;
  durationMs: number;
  error?: string;
}
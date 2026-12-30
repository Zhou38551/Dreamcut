export type { FsPort, FileStat } from './FsPort';
export type { PathPort } from './PathPort';
export type { FfmpegPort, FfmpegRunHandle } from './FfmpegPort';
export type { ProgressPort } from './ProgressPort';

import type { FsPort } from './FsPort';
import type { FfmpegPort } from './FfmpegPort';
import type { PathPort } from './PathPort';
import type { ProgressPort } from './ProgressPort';

/** 平台注入的依赖集合，三端各实现一份 */
export interface PlatformPorts {
  fs: FsPort;
  path: PathPort;
  ffmpeg: FfmpegPort;
  progress: ProgressPort;
}
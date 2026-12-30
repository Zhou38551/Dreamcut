import type { PlatformPorts } from '@dreamcut/core';
import { DesktopFsPort } from './FsPort.desktop';
import { DesktopPathPort } from './PathPort.desktop';
import { DesktopFfmpegPort, DesktopProgressPort } from './FfmpegPort.desktop';

export function createDesktopPorts(): PlatformPorts {
  const path = new DesktopPathPort();
  const fs = new DesktopFsPort();
  const progress = new DesktopProgressPort();
  const ffmpeg = new DesktopFfmpegPort(() => path.ffmpegBin(), progress);

  return { fs, path, ffmpeg, progress };
}

export { DesktopFsPort, DesktopPathPort, DesktopFfmpegPort, DesktopProgressPort };
import type { PlatformPorts } from '@dreamcut/core';
import { registerExporterIpc } from './exporter';
import { registerFilesIpc } from './files';

export function registerAllIpc(ports: PlatformPorts): void {
  registerFilesIpc(ports);
  registerExporterIpc(ports);
  // project / draft / media / settings / app / window 依次注册
}
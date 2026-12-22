// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { registerDialogIpc } from './dialog';
import { registerProjectIpc } from './project';
import { registerMediaIpc } from './media';
import { registerExportIpc } from './export';
import { registerSystemIpc } from './system';
import { registerSettingsIpc } from './settings';

/**
 * 主进程启动时统一注册全部 IPC。
 * 新增模块只需在此追加一行。
 */
export function registerAllIpc(): void {
  registerDialogIpc();
  registerProjectIpc();
  registerMediaIpc();
  registerExportIpc();
  registerSystemIpc();
  registerSettingsIpc();
}
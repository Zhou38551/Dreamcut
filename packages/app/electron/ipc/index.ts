// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { registerProjectIpc } from './project';
import { registerMediaIpc } from './media';
import { registerDraftIpc } from './draft-handler';
import { registerSettingsIpc } from './settings';
import { registerAppIpc } from './app';
import { registerWindowIpc } from './window';
import { registerExportIpc } from './export-handler';

/** 统一注册所有主进程 IPC 通道，须在 app.whenReady() 之后调用 */
export function registerAllIpc(): void {
  registerProjectIpc();
  registerMediaIpc();
  registerDraftIpc();
  registerSettingsIpc();
  registerAppIpc();
  registerWindowIpc();
  registerExportIpc();
}
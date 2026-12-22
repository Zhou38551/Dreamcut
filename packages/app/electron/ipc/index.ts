// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { registerDialogIpc } from './dialog';
import { registerProjectIpc } from './project';
import { registerMediaIpc } from './media';
import { registerExportIpc } from './export';
import { registerSystemIpc } from './system';

export function registerAllIpc(): void {
  registerDialogIpc();
  registerProjectIpc();
  registerMediaIpc();
  registerExportIpc();
  registerSystemIpc();
}
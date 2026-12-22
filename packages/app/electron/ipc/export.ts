// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, BrowserWindow } from 'electron';
import type { ExportRequest } from './types';

let currentAbort: AbortController | null = null;

export function registerExportIpc(): void {
  ipcMain.handle('export:start', async (e, req: ExportRequest) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    currentAbort = new AbortController();

    // 实际渲染与合成由 @dreamcut/renderer 提供，
    // 这里只负责调度、进度回传和中断控制。
    const { runExport } = await import('@dreamcut/renderer');

    const result = await runExport({
      request: req,
      signal: currentAbort.signal,
      onProgress: (ratio, stage) => {
        win?.webContents.send('export:progress', { ratio, stage });
      },
    });

    currentAbort = null;
    return result;
  });

  ipcMain.handle('export:cancel', () => {
    currentAbort?.abort();
    currentAbort = null;
    return true;
  });
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, BrowserWindow } from 'electron';
import type { ExportDoneEvent, ExportProgressEvent, ExportStartPayload } from './types';
import { cancel, start } from '../export/exporter';

/** 向所有窗口广播，主窗口只可能有一个 */
function broadcast<T>(channel: string, payload: T): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) win.webContents.send(channel, payload);
  }
}

export function registerExportIpc(): void {
  ipcMain.handle('export:start', async (_e, payload: ExportStartPayload) => {
    /* 不 await，立即返回；进度与结果走事件 */
    void start(payload, {
      onProgress: (e: ExportProgressEvent) =>
        broadcast('export:progress', e),
      onDone: (e: ExportDoneEvent) => broadcast('export:done', e),
    });
  });

  ipcMain.handle('export:cancel', async (_e, draftId: string) => {
    cancel(draftId);
  });
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { BrowserWindow, dialog, ipcMain } from 'electron';
import type { ExportInput, ExportStartResult } from './types';
import { createExportRunner } from './exporter';

export function registerExportIpc(): void {
  const runner = createExportRunner();

  /* 选择输出目录 */
  ipcMain.handle('export:pick-dir', async (e): Promise<string | null> => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const result = await dialog.showOpenDialog(win ?? undefined, {
      title: '选择导出目录',
      properties: ['openDirectory', 'createDirectory'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  /* 启动导出：立即返回 taskId，进度与结果随后由事件推送 */
  ipcMain.handle(
    'export:start',
    async (e, input: ExportInput): Promise<ExportStartResult> => {
      const sender = e.sender;

      void runner.start(
        input,
        (progress) => {
          if (sender.isDestroyed()) return;
          sender.send('export:progress', progress);
        },
        (result) => {
          if (sender.isDestroyed()) return;
          sender.send('export:done', result);
        },
      );

      return { taskId: input.projectId };
    },
  );

  /* 取消导出 */
  ipcMain.handle('export:cancel', (_e, taskId: string) => {
    runner.cancel(taskId);
  });
}
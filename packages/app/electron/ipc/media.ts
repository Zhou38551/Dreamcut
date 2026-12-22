// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, BrowserWindow } from 'electron';
import { importLocalFiles } from '../services/media-import';
import { buildAsset } from '../services/media-probe';
import { ensureThumbnail } from '../services/thumbnail';
import { downloadFromUrl, cancelTask, listTasks } from '../services/url-downloader';
import type { DownloadRequest } from './types';

export function registerMediaIpc(): void {
  ipcMain.handle('media:importLocal', (_e, paths: string[]) =>
    importLocalFiles(paths),
  );

  ipcMain.handle('media:probe', async (_e, filePath: string) =>
    buildAsset(filePath, { source: 'local' }),
  );

  ipcMain.handle('media:thumbnail', async (_e, filePath: string) =>
    ensureThumbnail(filePath),
  );

  ipcMain.handle('media:getWaveform', async (_e, filePath: string) => {
    const { renderWaveform } = await import('../services/ffmpeg');
    const { thumbPathFor } = await import('../services/media-cache');
    const out = thumbPathFor(filePath);
    await renderWaveform(filePath, out);
    return out;
  });

  ipcMain.handle('media:downloadFromUrl', async (e, req: DownloadRequest) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const outcome = await downloadFromUrl(req.url, (task) => {
      win?.webContents.send('media:downloadProgress', task);
    });
    return outcome;
  });

  ipcMain.handle('media:cancelDownload', (_e, taskId: string) =>
    cancelTask(taskId),
  );

  ipcMain.handle('media:listDownloads', () => listTasks());
}
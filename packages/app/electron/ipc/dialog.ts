// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, dialog, BrowserWindow } from 'electron';
import type { DialogOpenOptions } from './types';

export function registerDialogIpc(): void {
  ipcMain.handle(
    'dialog:openFiles',
    async (e, opts: DialogOpenOptions): Promise<string[]> => {
      const win = BrowserWindow.fromWebContents(e.sender);
      const result = await dialog.showOpenDialog(win!, {
        title: opts.title ?? '选择素材',
        properties: opts.multiple !== false
          ? ['openFile', 'multiSelections']
          : ['openFile'],
        filters: opts.filters ?? [
          {
            name: '所有支持的素材',
            extensions: [
              'mp4', 'mov', 'mkv', 'webm',
              'mp3', 'wav', 'aac', 'm4a', 'flac',
              'jpg', 'jpeg', 'png', 'webp',
            ],
          },
        ],
      });
      return result.canceled ? [] : result.filePaths;
    },
  );

  ipcMain.handle('dialog:openDirectory', async (e): Promise<string | null> => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const result = await dialog.showOpenDialog(win!, {
      properties: ['openDirectory', 'createDirectory'],
    });
    return result.canceled ? null : (result.filePaths[0] ?? null);
  });

  ipcMain.handle('dialog:saveFile', async (e, defaultName: string) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    const result = await dialog.showSaveDialog(win!, {
      defaultPath: defaultName,
    });
    return result.canceled ? null : result.filePath;
  });
}
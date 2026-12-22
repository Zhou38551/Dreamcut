// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, BrowserWindow, shell, app } from 'electron';
import { checkUpdate } from '../services/updater';

function windowOf(e: Electron.IpcMainInvokeEvent): BrowserWindow | null {
  return BrowserWindow.fromWebContents(e.sender);
}

export function registerSystemIpc(): void {
  ipcMain.handle('system:minimize', (e) => windowOf(e)?.minimize());

  ipcMain.handle('system:maximize', (e) => {
    const win = windowOf(e);
    if (!win) return false;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
    return win.isMaximized();
  });

  ipcMain.handle('system:close', (e) => windowOf(e)?.close());

  ipcMain.handle('system:isMaximized', (e) => windowOf(e)?.isMaximized() ?? false);

  ipcMain.handle('system:getVersion', () => app.getVersion());

  ipcMain.handle('system:getPlatform', () => process.platform);

  ipcMain.handle('system:openExternal', (_e, url: string) => {
    if (/^https?:\/\//.test(url)) return shell.openExternal(url);
    throw new Error('只允许打开 http/https 链接');
  });

  ipcMain.handle('system:openPath', (_e, path: string) => shell.openPath(path));

  ipcMain.handle('system:checkUpdate', (_e, current: string) =>
    checkUpdate(current),
  );
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { BrowserWindow, ipcMain } from 'electron';

function target(event: Electron.IpcMainInvokeEvent): BrowserWindow | null {
  return BrowserWindow.fromWebContents(event.sender);
}

export function registerWindowIpc(): void {
  ipcMain.handle('window:minimize', (e) => {
    target(e)?.minimize();
  });

  ipcMain.handle('window:toggle-maximize', (e) => {
    const win = target(e);
    if (!win) return false;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
    return win.isMaximized();
  });

  ipcMain.handle('window:close', (e) => {
    target(e)?.close();
  });

  ipcMain.handle('window:is-maximized', (e) => target(e)?.isMaximized() ?? false);
}

/** 窗口创建后调用，把最大化状态变化推给渲染层 */
export function bindMaximizeEvents(win: BrowserWindow): void {
  const push = () => {
    if (win.isDestroyed()) return;
    win.webContents.send('window:maximize-change', win.isMaximized());
  };
  win.on('maximize', push);
  win.on('unmaximize', push);
}
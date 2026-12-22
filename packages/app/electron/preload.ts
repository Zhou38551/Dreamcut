// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { contextBridge, ipcRenderer } from 'electron';
import type {
  DialogOpenOptions,
  DownloadRequest,
  ExportRequest,
  ProjectSummary,
  UpdateInfo,
} from './ipc/types';

/**
 * 渲染进程唯一可用的 API 面。
 * 只暴露方法，不暴露 ipcRenderer 本身。
 */
const api = {
  dialog: {
    openFiles: (opts: DialogOpenOptions) =>
      ipcRenderer.invoke('dialog:openFiles', opts),
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    saveFile: (defaultName: string) =>
      ipcRenderer.invoke('dialog:saveFile', defaultName),
  },

  project: {
    list: (): Promise<ProjectSummary[]> => ipcRenderer.invoke('project:list'),
    read: (id: string) => ipcRenderer.invoke('project:read', id),
    write: (id: string, data: string) =>
      ipcRenderer.invoke('project:write', { id, data }),
    create: (name: string, type: 'video' | 'image') =>
      ipcRenderer.invoke('project:create', { name, type }),
    remove: (id: string) => ipcRenderer.invoke('project:remove', id),
    duplicate: (id: string) => ipcRenderer.invoke('project:duplicate', id),
  },

  media: {
    importLocal: (paths: string[]) =>
      ipcRenderer.invoke('media:importLocal', paths),
    probe: (filePath: string) => ipcRenderer.invoke('media:probe', filePath),
    thumbnail: (filePath: string) =>
      ipcRenderer.invoke('media:thumbnail', filePath),
    getWaveform: (filePath: string) =>
      ipcRenderer.invoke('media:getWaveform', filePath),
    downloadFromUrl: (req: DownloadRequest) =>
      ipcRenderer.invoke('media:downloadFromUrl', req),
    cancelDownload: (taskId: string) =>
      ipcRenderer.invoke('media:cancelDownload', taskId),
    onDownloadProgress: (cb: (payload: unknown) => void) => {
      const handler = (_e: unknown, payload: unknown) => cb(payload);
      ipcRenderer.on('media:downloadProgress', handler);
      return () => ipcRenderer.off('media:downloadProgress', handler);
    },
  },

  export: {
    start: (req: ExportRequest) => ipcRenderer.invoke('export:start', req),
    cancel: () => ipcRenderer.invoke('export:cancel'),
    onProgress: (cb: (payload: unknown) => void) => {
      const handler = (_e: unknown, payload: unknown) => cb(payload);
      ipcRenderer.on('export:progress', handler);
      return () => ipcRenderer.off('export:progress', handler);
    },
  },

  system: {
    minimize: () => ipcRenderer.invoke('system:minimize'),
    maximize: () => ipcRenderer.invoke('system:maximize'),
    close: () => ipcRenderer.invoke('system:close'),
    isMaximized: () => ipcRenderer.invoke('system:isMaximized'),
    getVersion: () => ipcRenderer.invoke('system:getVersion'),
    getPlatform: () => ipcRenderer.invoke('system:getPlatform'),
    openExternal: (url: string) =>
      ipcRenderer.invoke('system:openExternal', url),
    openPath: (path: string) => ipcRenderer.invoke('system:openPath', path),
    checkUpdate: (current: string): Promise<UpdateInfo> =>
      ipcRenderer.invoke('system:checkUpdate', current),
    onWindowStateChange: (cb: (maximized: boolean) => void) => {
      const handler = (_e: unknown, maximized: boolean) => cb(maximized);
      ipcRenderer.on('system:windowState', handler);
      return () => ipcRenderer.off('system:windowState', handler);
    },
  },
};

contextBridge.exposeInMainWorld('api', api);

export type DreamCutApi = typeof api;
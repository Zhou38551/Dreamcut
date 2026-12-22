// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  DialogOpenOptions,
  DownloadProgressPayload,
  DownloadRequest,
  ExportProgressPayload,
  ExportRequest,
  ProjectSummary,
  UpdateInfo,
} from './ipc/types';

/** 订阅事件的通用写法：返回取消订阅函数，避免监听泄漏 */
function subscribe<T>(channel: string, cb: (payload: T) => void): () => void {
  const handler = (_e: Electron.IpcRendererEvent, payload: T) => cb(payload);
  ipcRenderer.on(channel, handler);
  return () => {
    ipcRenderer.removeListener(channel, handler);
  };
}

/**
 * 渲染进程唯一可用的 API 面。
 * 只暴露具体方法，不暴露 ipcRenderer 本身。
 */
const api = {
  dialog: {
    openFiles: (opts: DialogOpenOptions): Promise<string[]> =>
      ipcRenderer.invoke('dialog:openFiles', opts),
    openDirectory: (): Promise<string | null> =>
      ipcRenderer.invoke('dialog:openDirectory'),
    saveFile: (defaultName: string): Promise<string | null> =>
      ipcRenderer.invoke('dialog:saveFile', defaultName),
  },

  project: {
    list: (): Promise<ProjectSummary[]> => ipcRenderer.invoke('project:list'),
    read: (id: string): Promise<string | null> =>
      ipcRenderer.invoke('project:read', id),
    write: (id: string, data: string): Promise<boolean> =>
      ipcRenderer.invoke('project:write', { id, data }),
    create: (name: string, type: 'video' | 'image'): Promise<string> =>
      ipcRenderer.invoke('project:create', { name, type }),
    remove: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('project:remove', id),
    duplicate: (id: string): Promise<string> =>
      ipcRenderer.invoke('project:duplicate', id),
  },

  media: {
    importLocal: (paths: string[]): Promise<unknown[]> =>
      ipcRenderer.invoke('media:importLocal', paths),
    probe: (filePath: string): Promise<unknown> =>
      ipcRenderer.invoke('media:probe', filePath),
    thumbnail: (filePath: string): Promise<string | null> =>
      ipcRenderer.invoke('media:thumbnail', filePath),
    getWaveform: (filePath: string): Promise<string> =>
      ipcRenderer.invoke('media:getWaveform', filePath),
    downloadFromUrl: (req: DownloadRequest): Promise<unknown> =>
      ipcRenderer.invoke('media:downloadFromUrl', req),
    cancelDownload: (taskId: string): Promise<boolean> =>
      ipcRenderer.invoke('media:cancelDownload', taskId),
    listDownloads: (): Promise<DownloadProgressPayload[]> =>
      ipcRenderer.invoke('media:listDownloads'),
    onDownloadProgress: (cb: (p: DownloadProgressPayload) => void): (() => void) =>
      subscribe<DownloadProgressPayload>('media:downloadProgress', cb),
  },

  export: {
    start: (req: ExportRequest): Promise<unknown> =>
      ipcRenderer.invoke('export:start', req),
    cancel: (): Promise<boolean> => ipcRenderer.invoke('export:cancel'),
    onProgress: (cb: (p: ExportProgressPayload) => void): (() => void) =>
      subscribe<ExportProgressPayload>('export:progress', cb),
  },

  system: {
    minimize: (): Promise<void> => ipcRenderer.invoke('system:minimize'),
    maximize: (): Promise<boolean> => ipcRenderer.invoke('system:maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('system:close'),
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke('system:isMaximized'),
    getVersion: (): Promise<string> => ipcRenderer.invoke('system:getVersion'),
    getPlatform: (): Promise<NodeJS.Platform> =>
      ipcRenderer.invoke('system:getPlatform'),
    openExternal: (url: string): Promise<void> =>
      ipcRenderer.invoke('system:openExternal', url),
    openPath: (path: string): Promise<string> =>
      ipcRenderer.invoke('system:openPath', path),
    checkUpdate: (current: string): Promise<UpdateInfo> =>
      ipcRenderer.invoke('system:checkUpdate', current),
  },

  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke('settings:get'),
    set: (patch: Partial<AppSettings>): Promise<AppSettings> =>
      ipcRenderer.invoke('settings:set', patch),
    reset: (): Promise<AppSettings> => ipcRenderer.invoke('settings:reset'),
  },
};

contextBridge.exposeInMainWorld('api', api);

export type DreamCutApi = typeof api;
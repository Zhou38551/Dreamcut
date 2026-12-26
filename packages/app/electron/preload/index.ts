// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { contextBridge, ipcRenderer, webUtils } from 'electron';
import type {
  AppInfo,
  AppSettings,
  ExportDoneEvent,
  ExportProgressEvent,
  ExportStartPayload,
  ImportPathsPayload,
  ImportPathsResult,
  ListDraftsResult,
  ListMediaResult,
  LoadDraftResult,
  MediaFile,
  PickMediaPayload,
  PickMediaResult,
  RemoveMediaPayload,
  RemoveMediaResult,
  RenamePayload,
  RenameResult,
  SaveDraftPayload,
  SaveDraftResult,
  SettingsResult,
} from '../ipc/types';

/** 事件订阅统一返回解绑函数 */
function subscribe<T>(channel: string, cb: (payload: T) => void): () => void {
  const handler = (_e: Electron.IpcRendererEvent, payload: T) => cb(payload);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
}

const api = {
  /* ───────────── 文件与路径 ───────────── */
  files: {
    /** 取拖拽文件的绝对路径，Electron ≥32 必需走 webUtils */
    pathForFile: (file: File): string => webUtils.getPathForFile(file),
    join: (...parts: string[]): Promise<string> =>
      ipcRenderer.invoke('files:join', parts),
    basename: (p: string): Promise<string> =>
      ipcRenderer.invoke('files:basename', p),
    dirname: (p: string): Promise<string> => ipcRenderer.invoke('files:dirname', p),
    exists: (p: string): Promise<boolean> => ipcRenderer.invoke('files:exists', p),
    openPath: (p: string): Promise<void> => ipcRenderer.invoke('files:openPath', p),
    showInFolder: (p: string): Promise<void> =>
      ipcRenderer.invoke('files:showInFolder', p),
    /** 选一个保存路径 */
    saveAs: (options: {
      defaultPath?: string;
      filters?: Array<{ name: string; extensions: string[] }>;
    }): Promise<string | null> => ipcRenderer.invoke('files:saveAs', options),
    /** 选若干文件路径 */
    pickFiles: (options: {
      filters?: Array<{ name: string; extensions: string[] }>;
      multiple?: boolean;
    }): Promise<string[]> => ipcRenderer.invoke('files:pickFiles', options),
  },

  /* ───────────── 草稿列表与元信息 ───────────── */
  project: {
    list: (): Promise<ListDraftsResult> => ipcRenderer.invoke('project:list'),
    rename: (payload: RenamePayload): Promise<RenameResult> =>
      ipcRenderer.invoke('project:rename', payload),
    remove: (
      id: string,
    ): Promise<{ ok: boolean; error?: string }> =>
      ipcRenderer.invoke('project:remove', id),
    duplicate: (id: string): Promise<{ ok: boolean; error?: string; id?: string }> =>
      ipcRenderer.invoke('project:duplicate', id),
    /** 新建草稿，传入名称与类型 */
    create: (payload: {
      name: string;
      type: 'video' | 'image';
    }): Promise<{ ok: boolean; error?: string; id?: string }> =>
      ipcRenderer.invoke('project:create', payload),
  },

  /* ───────────── 草稿结构读写（时间轴持久化） ───────────── */
  draft: {
    /** 读取 project.json 的 tracks 结构 */
    load: (id: string): Promise<LoadDraftResult> =>
      ipcRenderer.invoke('draft:load', id),
    /** 写入 tracks 与总时长 */
    save: (payload: SaveDraftPayload): Promise<SaveDraftResult> =>
      ipcRenderer.invoke('draft:save', payload),
  },

  /* ───────────── 素材 ───────────── */
  media: {
    list: (draftId: string): Promise<MediaFile[]> =>
      ipcRenderer.invoke('media:list', draftId),
    /** 弹系统对话框选文件并入库 */
    pickAndImport: (draftId: string): Promise<PickMediaResult> =>
      ipcRenderer.invoke('media:pickAndImport', {
        draftId,
      } satisfies PickMediaPayload),
    /** 直接导入已有路径（拖拽进窗口） */
    importPaths: (payload: ImportPathsPayload): Promise<ImportPathsResult> =>
      ipcRenderer.invoke('media:importPaths', payload),
    remove: (payload: RemoveMediaPayload): Promise<RemoveMediaResult> =>
      ipcRenderer.invoke('media:remove', payload),
    /** media/ 下文件的绝对路径 */
    pathOf: (draftId: string, mediaId: string): Promise<string> =>
      ipcRenderer.invoke('media:pathOf', draftId, mediaId),
    /** 生成列表缩略图，返回 data URL，失败返回 null */
    thumbnail: (draftId: string, mediaId: string): Promise<string | null> =>
      ipcRenderer.invoke('media:thumbnail', draftId, mediaId),
    listDetailed: (
      draftId: string,
    ): Promise<{ ok: boolean; error?: string; files: MediaFile[] }> =>
      ipcRenderer.invoke('media:listDetailed', draftId),
  },

  /* ───────────── 设置 ───────────── */
  settings: {
    get: (): Promise<SettingsResult> => ipcRenderer.invoke('settings:get'),
    update: (patch: Partial<AppSettings>): Promise<SettingsResult> =>
      ipcRenderer.invoke('settings:update', patch),
    reset: (): Promise<SettingsResult> => ipcRenderer.invoke('settings:reset'),
  },

  /* ───────────── 应用信息 ───────────── */
  app: {
    info: (): Promise<AppInfo> => ipcRenderer.invoke('app:info'),
    /** 打开草稿根目录 */
    openDraftRoot: (): Promise<void> => ipcRenderer.invoke('app:openDraftRoot'),
    /** 打开下载目录 */
    openDownloadRoot: (): Promise<void> =>
      ipcRenderer.invoke('app:openDownloadRoot'),
  },

  /* ───────────── 导出 ───────────── */
  exporter: {
    /** 启动导出，立即返回；进度与结果通过事件推送 */
    start: (payload: ExportStartPayload): Promise<void> =>
      ipcRenderer.invoke('export:start', payload),
    /** 取消进行中的导出 */
    cancel: (draftId: string): Promise<void> =>
      ipcRenderer.invoke('export:cancel', draftId),
    onProgress: (cb: (e: ExportProgressEvent) => void): (() => void) =>
      subscribe<ExportProgressEvent>('export:progress', cb),
    onDone: (cb: (e: ExportDoneEvent) => void): (() => void) =>
      subscribe<ExportDoneEvent>('export:done', cb),
  },

  /* ───────────── 窗口控制 ───────────── */
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    toggleMaximize: (): Promise<void> =>
      ipcRenderer.invoke('window:toggleMaximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke('window:isMaximized'),
    onMaximizeChange: (cb: (maximized: boolean) => void): (() => void) =>
      subscribe<boolean>('window:maximizeChange', cb),
  },
} as const;

export type DreamCutApi = typeof api;

contextBridge.exposeInMainWorld('api', api);

/** 未使用但保留的类型引用，避免 TS 报未使用 */
export type {
  ListMediaResult,
  ExportDoneEvent,
  ExportProgressEvent,
};
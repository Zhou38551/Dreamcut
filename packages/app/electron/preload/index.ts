// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import {
  contextBridge,
  ipcRenderer,
  webUtils,
  type IpcRendererEvent,
} from 'electron';
import type {
  AppPaths,
  AppSettings,
  CreateProjectInput,
  ExportInput,
  ExportProgress,
  ExportResult,
  ExportStartResult,
  ImportResult,
  MediaFile,
  OpenPathTarget,
  ParseProgress,
  ParseResult,
  ProjectSummary,
  ProjectType,
  RenameProjectInput,
  SettingsPatch,
  UpdateCheckResult,
} from '../ipc/types';

export type Unsubscribe = () => void;

/** 统一的事件订阅封装，返回取消函数 */
function subscribe<T>(channel: string, cb: (payload: T) => void): Unsubscribe {
  const handler = (_event: IpcRendererEvent, payload: T) => cb(payload);
  ipcRenderer.on(channel, handler);
  return () => {
    ipcRenderer.removeListener(channel, handler);
  };
}

const api = {
  /* ────────── 文件 ────────── */
  files: {
    /**
     * 拖拽文件取绝对路径。
     * Electron 32+ 已移除 File.path，webUtils 是唯一可靠方式。
     * 必须同步调用，不可放入异步回调后再取。
     */
    pathFor: (file: File): string => webUtils.getPathForFile(file),
  },

  /* ────────── 草稿 ────────── */
  project: {
    list: (): Promise<ProjectSummary[]> => ipcRenderer.invoke('project:list'),

    get: (id: string): Promise<ProjectSummary | null> =>
      ipcRenderer.invoke('project:get', id),

    create: (input: CreateProjectInput): Promise<ProjectSummary> =>
      ipcRenderer.invoke('project:create', input),

    rename: (input: RenameProjectInput): Promise<ProjectSummary> =>
      ipcRenderer.invoke('project:rename', input),

    duplicate: (id: string): Promise<ProjectSummary> =>
      ipcRenderer.invoke('project:duplicate', id),

    remove: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('project:remove', id),

    reveal: (id: string): Promise<void> =>
      ipcRenderer.invoke('project:reveal', id),

    suggestName: (type: ProjectType): Promise<string> =>
      ipcRenderer.invoke('project:suggest-name', type),
  },

  /* ────────── 素材 ────────── */
  media: {
    pickAndImport: (projectId: string): Promise<ImportResult> =>
      ipcRenderer.invoke('media:pick-and-import', projectId),

    importPaths: (projectId: string, paths: string[]): Promise<ImportResult> =>
      ipcRenderer.invoke('media:import-paths', projectId, paths),

    importToStaging: (paths: string[]): Promise<ImportResult> =>
      ipcRenderer.invoke('media:import-staging', paths),

    list: (projectId: string): Promise<MediaFile[]> =>
      ipcRenderer.invoke('media:list', projectId),

    parseUrl: (projectId: string, url: string): Promise<ParseResult> =>
      ipcRenderer.invoke('media:parse-url', projectId, url),

    cancel: (taskId: string): Promise<void> =>
      ipcRenderer.invoke('media:cancel', taskId),

    onProgress: (cb: (progress: ParseProgress) => void): Unsubscribe =>
      subscribe<ParseProgress>('media:progress', cb),
  },

  /* ────────── 设置 ────────── */
  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke('settings:get'),

    set: (patch: SettingsPatch): Promise<AppSettings> =>
      ipcRenderer.invoke('settings:set', patch),

    reset: (): Promise<AppSettings> => ipcRenderer.invoke('settings:reset'),
  },

  /* ────────── 应用 ────────── */
  app: {
    getVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),

    getPaths: (): Promise<AppPaths> => ipcRenderer.invoke('app:get-paths'),

    openPath: (target: OpenPathTarget): Promise<string> =>
      ipcRenderer.invoke('app:open-path', target),

    openExternal: (url: string): Promise<void> =>
      ipcRenderer.invoke('app:open-external', url),

    clearCache: (): Promise<number> => ipcRenderer.invoke('app:clear-cache'),

    checkUpdate: (): Promise<UpdateCheckResult> =>
      ipcRenderer.invoke('app:check-update'),
  },

  /* ────────── 导出 ────────── */
  exporter: {
    /** 打开目录选择器，取消返回 null */
    pickDir: (): Promise<string | null> => ipcRenderer.invoke('export:pick-dir'),

    /** 启动导出，立即返回 taskId */
    start: (input: ExportInput): Promise<ExportStartResult> =>
      ipcRenderer.invoke('export:start', input),

    /** 取消导出 */
    cancel: (taskId: string): Promise<void> =>
      ipcRenderer.invoke('export:cancel', taskId),

    /** 订阅导出进度 */
    onProgress: (cb: (progress: ExportProgress) => void): Unsubscribe =>
      subscribe<ExportProgress>('export:progress', cb),

    /** 订阅导出完成 / 失败 */
    onDone: (cb: (result: ExportResult) => void): Unsubscribe =>
      subscribe<ExportResult>('export:done', cb),
  },

  /* ────────── 窗口 ────────── */
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    toggleMaximize: (): Promise<boolean> =>
      ipcRenderer.invoke('window:toggle-maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
    isMaximized: (): Promise<boolean> =>
      ipcRenderer.invoke('window:is-maximized'),
    onMaximizeChange: (cb: (maximized: boolean) => void): Unsubscribe =>
      subscribe<boolean>('window:maximize-change', cb),
  },
};

/** 全局 API 类型，供渲染进程与 index.d.ts 共用 */
export type DreamCutApi = typeof api;

contextBridge.exposeInMainWorld('api', api);
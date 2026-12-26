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

/** 取消订阅 */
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

    /** 移入系统回收站，返回是否成功 */
    remove: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('project:remove', id),

    /** 在文件管理器中定位草稿目录 */
    reveal: (id: string): Promise<void> =>
      ipcRenderer.invoke('project:reveal', id),

    /** 读取草稿默认名称，如「未命名草稿 3」 */
    suggestName: (type: ProjectType): Promise<string> =>
      ipcRenderer.invoke('project:suggest-name', type),
  },

  /* ────────── 素材 ────────── */
  media: {
    /** 打开文件选择器并导入到指定草稿 */
    pickAndImport: (projectId: string): Promise<ImportResult> =>
      ipcRenderer.invoke('media:pick-and-import', projectId),

    /** 通过拖拽得到的绝对路径导入 */
    importPaths: (
      projectId: string,
      paths: string[],
    ): Promise<ImportResult> =>
      ipcRenderer.invoke('media:import-paths', projectId, paths),

    /** 新建草稿时先导入到临时暂存区 */
    importToStaging: (paths: string[]): Promise<ImportResult> =>
      ipcRenderer.invoke('media:import-staging', paths),

    /** 列出草稿已有素材 */
    list: (projectId: string): Promise<MediaFile[]> =>
      ipcRenderer.invoke('media:list', projectId),

    /** 从链接下载音频 */
    parseUrl: (projectId: string, url: string): Promise<ParseResult> =>
      ipcRenderer.invoke('media:parse-url', projectId, url),

    /** 取消进行中的下载 */
    cancel: (taskId: string): Promise<void> =>
      ipcRenderer.invoke('media:cancel', taskId),

    /** 订阅下载进度 */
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

    /** 打开目录，成功返回空字符串，失败返回错误描述 */
    openPath: (target: OpenPathTarget): Promise<string> =>
      ipcRenderer.invoke('app:open-path', target),

    /** 仅在 https / http 下放行 */
    openExternal: (url: string): Promise<void> =>
      ipcRenderer.invoke('app:open-external', url),

    /** 清理缓存，返回释放字节数 */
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
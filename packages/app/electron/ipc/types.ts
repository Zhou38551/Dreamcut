// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/* ───────────── 对话框 ───────────── */

export interface DialogOpenOptions {
  title?: string;
  filters?: { name: string; extensions: string[] }[];
  multiple?: boolean;
}

/* ───────────── 草稿 ───────────── */

export interface ProjectSummary {
  id: string;
  name: string;
  type: 'video' | 'image';
  cover?: string;
  duration?: number;
  createdAt: number;
  updatedAt: number;
}

/* ───────────── 素材 ───────────── */

export type SupportedPlatform =
  | 'douyin'
  | 'bilibili'
  | 'kuaishou'
  | 'xiaohongshu';

export interface DownloadRequest {
  url: string;
  platform: SupportedPlatform;
}

/** 下载任务推送给渲染进程的精简负载（不依赖 core 的类型） */
export interface DownloadProgressPayload {
  id: string;
  url: string;
  platform: SupportedPlatform | 'unknown';
  status:
    | 'pending'
    | 'parsing'
    | 'downloading'
    | 'extracting'
    | 'done'
    | 'failed'
    | 'canceled';
  /** 0 ~ 1 */
  progress: number;
  title?: string;
  cover?: string;
  duration?: number;
  error?: {
    code: 'parse_failed' | 'network_failed' | 'extract_failed' | 'unsupported_platform';
    message: string;
  };
  createdAt: number;
}

/* ───────────── 导出 ───────────── */

export interface ExportRequest {
  projectId: string;
  outputPath: string;
  width: number;
  height: number;
  fps: number;
  format: 'mp4' | 'mov' | 'gif';
  videoBitrate: string;
  useHardwareAccel: boolean;
}

export interface ExportProgressPayload {
  /** 0 ~ 1 */
  ratio: number;
  stage: 'preparing' | 'rendering' | 'encoding' | 'finalizing';
}

/* ───────────── 更新检查 ───────────── */

export interface UpdateInfo {
  hasUpdate: boolean;
  latestVersion: string;
  currentVersion: string;
  notes: string;
  downloadPage: string;
}

/* ───────────── 设置 ───────────── */

export interface AppSettings {
  /* 通用 */
  language: 'zh-CN' | 'en-US';
  startupPage: 'home' | 'recent';
  closeAction: 'tray' | 'quit';
  checkUpdateOnLaunch: boolean;
  launchAtLogin: boolean;

  /* 草稿 */
  autoSaveInterval: 0 | 60 | 180 | 300;
  thumbnailQuality: 'low' | 'medium' | 'high';
  recentDraftCount: 10 | 20 | 50;

  /* 素材 */
  allowUrlDownload: boolean;
  showCopyrightNotice: boolean;
  downloadSavePath: string;
  cacheLimitGB: 5 | 10 | 20 | 50;
  copyMediaIntoDraft: boolean;

  /* 编辑 */
  defaultAspect: '9:16' | '16:9' | '1:1' | '4:3';
  defaultFps: 24 | 25 | 30 | 60;
  timelineSnap: boolean;
  snapStrength: number;
  wheelAction: 'zoom' | 'scroll';
  defaultTrackCount: number;

  /* 导出 */
  defaultResolution: '720p' | '1080p' | '4k';
  defaultBitrate: 'recommended' | 'high' | 'custom';
  defaultFormat: 'mp4' | 'mov' | 'gif';
  defaultEncoder: 'software' | 'hardware';
  openFolderAfterExport: boolean;

  /* 外观 */
  theme: 'dark' | 'light' | 'system';
  accentColor: 'orange' | 'blue' | 'teal';
  uiScale: 0.9 | 1 | 1.1;
  animations: boolean;
}

/** 固定目录，由主进程计算后下发给渲染进程 */
export interface AppPaths {
  drafts: string;
  downloads: string;
  cache: string;
}

/** GitHub Releases 检查更新结果 */
export interface UpdateCheckResult {
  current: string;
  latest: string;
  hasUpdate: boolean;
  name: string;
  notes: string;
  url: string;
  publishedAt: string;
}
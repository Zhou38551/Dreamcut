// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/* ══════════════════ 草稿与素材结构 ══════════════════ */

import type { DraftTrack } from '../../../../packages/core/src/project/schema';

/** 草稿类型 */
export type ProjectType = 'video' | 'image';

/** media/ 目录下的单个素材条目 */
export interface MediaFile {
  /** 唯一标识，同时是 media/ 下的文件名（不含扩展名） */
  id: string;
  /** 原始文件名，展示用 */
  name: string;
  /** 绝对路径，播放器与缩略图直读 */
  path: string;
  /** 素材种类 */
  kind: 'video' | 'audio' | 'image';
  /** 字节数 */
  size: number;
  /** 时长毫秒，图片为 0 */
  duration: number;
  /** 宽，图片与视频有值 */
  width: number;
  /** 高 */
  height: number;
  /** 首次导入时间 */
  createdAt: number;
}

/* ══════════════════ 草稿列表 ══════════════════ */

/** 草稿封面信息，列表页用 */
export interface DraftSummary {
  id: string;
  name: string;
  type: ProjectType;
  duration: number;
  createdAt: number;
  updatedAt: number;
  /** cover.png 的 file:// URL，未生成时为 null */
  coverUrl: string | null;
}

/** 草稿列表 */
export interface ListDraftsResult {
  ok: boolean;
  error?: string;
  drafts: DraftSummary[];
}

/* ══════════════════ 草稿重命名 ══════════════════ */

export interface RenamePayload {
  id: string;
  name: string;
}

export interface RenameResult {
  ok: boolean;
  error?: string;
  /** 重命名后的名称，失败时为原名称 */
  name: string;
}

/* ══════════════════ 素材导入 ══════════════════ */

/** 从系统对话框选取并导入素材的入参 */
export interface PickMediaPayload {
  draftId: string;
  /** 允许的扩展名，缺省用内置白名单 */
  accept?: string[];
}

export interface PickMediaResult {
  /** 成功入库的素材 */
  files: MediaFile[];
  /** 被跳过的文件名及原因 */
  skipped: Array<{ name: string; reason: string }>;
  /** 用户取消对话框 */
  canceled: boolean;
}

/** 把已有文件路径直接导入（拖拽进窗口时用） */
export interface ImportPathsPayload {
  draftId: string;
  paths: string[];
}

export type ImportPathsResult = PickMediaResult;

/** 列出某个草稿的全部素材 */
export interface ListMediaResult {
  ok: boolean;
  error?: string;
  files: MediaFile[];
}

/** 删除素材 */
export interface RemoveMediaPayload {
  draftId: string;
  mediaId: string;
}

export interface RemoveMediaResult {
  ok: boolean;
  error?: string;
}

/* ══════════════════ 草稿保存与读取 ══════════════════ */

/** 保存草稿入参 */
export interface SaveDraftPayload {
  id: string;
  name: string;
  duration: number;
  tracks: DraftTrack[];
}

/** 保存草稿结果 */
export interface SaveDraftResult {
  ok: boolean;
  error?: string;
  /** 落盘时间戳，用于界面判断「已保存」 */
  updatedAt?: number;
}

/** 读取完整草稿结构 */
export interface LoadDraftResult {
  ok: boolean;
  error?: string;
  draft?: {
    id: string;
    name: string;
    type: ProjectType;
    duration: number;
    tracks: DraftTrack[];
  };
}

/* ══════════════════ 导出 ══════════════════ */

export interface ExportStartPayload {
  draftId: string;
  /** 输出目标路径，需以 .mp4 结尾 */
  output: string;
  /** 分辨率 */
  width: number;
  height: number;
  /** 帧率 */
  fps: number;
  /** 视频码率，单位 kbps */
  videoBitrate: number;
  /** 音频码率，单位 kbps */
  audioBitrate: number;
}

export interface ExportProgressEvent {
  draftId: string;
  /** 0 - 100 */
  percent: number;
  /** 当前阶段描述 */
  stage: string;
}

export interface ExportDoneEvent {
  draftId: string;
  ok: boolean;
  error?: string;
  /** 成功时输出文件绝对路径 */
  output?: string;
}

/* ══════════════════ 设置 ══════════════════ */

export interface AppSettings {
  /** 草稿目录，空字符串表示用默认位置 */
  draftRoot: string;
  /** 下载目录 */
  downloadRoot: string;
  /** ffmpeg 可执行文件路径，空字符串表示用内置 resources/bin */
  ffmpegPath: string;
  /** ffprobe 可执行文件路径 */
  ffprobePath: string;
  /** 并发导出数 */
  exportConcurrency: number;
  /** 界面语言 */
  locale: 'zh-CN' | 'en-US';
}

export interface SettingsResult {
  ok: boolean;
  error?: string;
  settings: AppSettings;
}

/* ══════════════════ 应用信息 ══════════════════ */

export interface AppInfo {
  name: string;
  version: string;
  electron: string;
  chrome: string;
  node: string;
  platform: NodeJS.Platform;
  arch: string;
  /** 草稿根目录绝对路径 */
  draftRoot: string;
  /** 下载根目录绝对路径 */
  downloadRoot: string;
}
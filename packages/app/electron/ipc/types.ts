// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/* ══════════════════ 草稿 ══════════════════ */

/** 草稿类型 */
export type ProjectType = 'video' | 'image';

/** 草稿列表项：主进程扫描 drafts 目录后返回，渲染层直接渲染 */
export interface ProjectSummary {
  /** 目录名，同时是 project.json 里的 id */
  id: string;
  name: string;
  type: ProjectType;
  /** 时长，毫秒；图片草稿为 0 */
  duration: number;
  /** 最后修改时间，毫秒时间戳 */
  updatedAt: number;
  /** 创建时间，毫秒时间戳 */
  createdAt: number;
  /** cover.png 绝对路径，无封面为 null */
  cover: string | null;
  /** media/ 下素材数量 */
  mediaCount: number;
}

/** 新建草稿入参 */
export interface CreateProjectInput {
  name?: string;
  type: ProjectType;
}

/** 重命名入参 */
export interface RenameProjectInput {
  id: string;
  name: string;
}

/* ══════════════════ 设置 ══════════════════ */

/** 外观主题 */
export type ThemeMode = 'system' | 'dark' | 'light';

/** 主题色 */
export type AccentColor =
  | 'blue'
  | 'violet'
  | 'green'
  | 'orange'
  | 'pink'
  | 'gray';

/** 导出分辨率 */
export type Resolution = '720p' | '1080p' | '4k';

/** 帧率 */
export type FrameRate = 24 | 25 | 30 | 50 | 60;

/** 应用设置：主进程持久化到 userData/settings.json */
export interface AppSettings {
  theme: ThemeMode;
  accentColor: AccentColor;
  /** 界面缩放，1 为标准 */
  uiScale: number;
  animations: boolean;
  /** 是否启用第三方链接解析 */
  parserEnabled: boolean;
  hardwareAcceleration: boolean;
  defaultResolution: Resolution;
  defaultFps: FrameRate;
}

/** 设置更新入参：任意子集 */
export type SettingsPatch = Partial<AppSettings>;

/* ══════════════════ 目录与版本 ══════════════════ */

/** 三处固定目录，主进程计算后下发 */
export interface AppPaths {
  drafts: string;
  downloads: string;
  cache: string;
}

/** 可被「打开」的目录键 */
export type OpenPathTarget = 'drafts' | 'downloads' | 'cache';

/** GitHub Releases 检查更新结果 */
export interface UpdateCheckResult {
  /** 当前版本，如 0.1.0 */
  current: string;
  /** 远端最新版本，已去掉 v 前缀 */
  latest: string;
  hasUpdate: boolean;
  /** Release 标题 */
  name: string;
  /** Release 正文，已截断 */
  notes: string;
  /** 发布页地址 */
  url: string;
  /** 发布时间，ISO 字符串；无则空串 */
  publishedAt: string;
}

/* ══════════════════ 素材 ══════════════════ */

/** 素材种类 */
export type MediaKind = 'video' | 'audio' | 'image';

/** 素材文件 */
export interface MediaFile {
  /** 文件标识，等于 media/ 下的文件名 */
  id: string;
  /** 原始文件名 */
  name: string;
  kind: MediaKind;
  /** 绝对路径 */
  path: string;
  /** 字节 */
  size: number;
  /** 时长毫秒；图片与未知为 0 */
  duration: number;
  /** 来源：本地导入或链接下载 */
  source: 'local' | 'url';
  /** 链接来源时的原始地址 */
  sourceUrl?: string;
}

/** 素材导入结果 */
export interface ImportResult {
  /** 成功写入 media/ 的文件 */
  files: MediaFile[];
  /** 因格式不支持、体积超限等被跳过 */
  skipped: { name: string; reason: string }[];
}

/** 链接解析进度 */
export interface ParseProgress {
  /** 对应任务 id */
  taskId: string;
  /** 0–100；-1 表示未知总长 */
  percent: number;
  /** 阶段描述，如「解析页面」「下载音频」「转码」 */
  stage: string;
  /** 已完成字节 */
  received: number;
  /** 总字节；未知为 0 */
  total: number;
}

/** 链接解析结果 */
export interface ParseResult {
  ok: boolean;
  file?: MediaFile;
  /** 失败原因 */
  error?: string;
}

/* ══════════════════ 导出 ══════════════════ */

/** 导出预设 */
export type ExportPreset = 'fast' | 'balanced' | 'quality';

/** 导出进度 */
export interface ExportProgress {
  /** 对应任务 id */
  taskId: string;
  /** 0–100 */
  percent: number;
  /** 阶段描述，如「准备素材」「拼接片段」「写入文件」 */
  stage: string;
  /** 已处理毫秒 */
  processedMs: number;
  /** 总毫秒 */
  totalMs: number;
  /** 预估剩余秒数；未知为 -1 */
  etaSec: number;
}

/** 导出入参 */
export interface ExportInput {
  projectId: string;
  /** 输出目录绝对路径 */
  outputDir: string;
  /** 文件名，不含扩展名 */
  fileName: string;
  resolution: Resolution;
  fps: FrameRate;
  preset: ExportPreset;
  /** 硬件加速开关 */
  hardwareAcceleration: boolean;
}

/** 导出结果 */
export interface ExportResult {
  ok: boolean;
  /** 成功时的输出文件绝对路径 */
  outputPath?: string;
  /** 失败原因 */
  error?: string;
  /** 输出文件字节数 */
  size?: number;
  /** 耗时毫秒 */
  elapsedMs?: number;
}

/** 导出任务启动返回 */
export interface ExportStartResult {
  taskId: string;
}
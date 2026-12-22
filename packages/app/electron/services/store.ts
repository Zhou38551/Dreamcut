// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import { join } from 'node:path';
import {
  existsSync, readFileSync, writeFileSync, renameSync,
  mkdirSync, rmSync,
} from 'node:fs';
import type { AppSettings } from '../ipc/types';
import { logger } from './logger';

/** 全部设置项的默认值：唯一真源，主进程与渲染进程都以此为准 */
export const DEFAULT_SETTINGS: AppSettings = {
  // 通用
  language: 'zh-CN',
  startupPage: 'home',
  closeAction: 'quit',
  checkUpdateOnLaunch: true,
  launchAtLogin: false,

  // 草稿
  autoSaveInterval: 180,
  thumbnailQuality: 'medium',
  recentDraftCount: 20,

  // 素材
  allowUrlDownload: false,
  showCopyrightNotice: true,
  downloadSavePath: '',
  cacheLimitGB: 10,
  copyMediaIntoDraft: false,

  // 编辑
  defaultAspect: '9:16',
  defaultFps: 30,
  timelineSnap: true,
  snapStrength: 60,
  wheelAction: 'zoom',
  defaultTrackCount: 3,

  // 导出
  defaultResolution: '1080p',
  defaultBitrate: 'recommended',
  defaultFormat: 'mp4',
  defaultEncoder: 'hardware',
  openFolderAfterExport: true,

  // 外观
  theme: 'dark',
  accentColor: 'orange',
  uiScale: 1,
  animations: true,
};

const filePath = (): string => {
  const dir = app.getPath('userData');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, 'settings.json');
};

let cache: AppSettings | null = null;

/** 读取全部设置，缺失的键用默认值补齐，损坏文件自动备份后回退默认 */
export function readSettings(): AppSettings {
  if (cache) return cache;

  const file = filePath();
  if (!existsSync(file)) {
    cache = { ...DEFAULT_SETTINGS };
    return cache;
  }

  try {
    const raw = JSON.parse(readFileSync(file, 'utf-8')) as Partial<AppSettings>;
    cache = { ...DEFAULT_SETTINGS, ...raw };
  } catch (err) {
    logger.error('设置文件损坏，已回退默认值', err);
    try {
      renameSync(file, `${file}.bak`);
    } catch {
      rmSync(file, { force: true });
    }
    cache = { ...DEFAULT_SETTINGS };
  }
  return cache;
}

/** 原子写入：先写 .tmp 再 rename，避免断电或崩溃时留下半截文件 */
function persist(settings: AppSettings): void {
  const file = filePath();
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(settings, null, 2), 'utf-8');
  renameSync(tmp, file);
  cache = settings;
}

/** 部分更新，未知键直接丢弃，防止渲染进程塞入垃圾数据 */
export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const current = readSettings();
  const next = { ...current };

  for (const key of Object.keys(patch) as (keyof AppSettings)[]) {
    if (key in DEFAULT_SETTINGS && patch[key] !== undefined) {
      (next as Record<string, unknown>)[key] = patch[key];
    }
  }

  persist(next);
  return next;
}

export function resetSettings(): AppSettings {
  const defaults = { ...DEFAULT_SETTINGS };
  persist(defaults);
  return defaults;
}

/** 单项读取，给主进程内部用（如启动时判断主题） */
export function getSetting<K extends keyof AppSettings>(key: K): AppSettings[K] {
  return readSettings()[key];
}
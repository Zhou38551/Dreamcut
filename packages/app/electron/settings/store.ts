// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { AppSettings } from '../ipc/types';

const DEFAULTS: AppSettings = {
  draftRoot: '',
  downloadRoot: '',
  ffmpegPath: '',
  ffprobePath: '',
  exportConcurrency: 1,
  locale: 'zh-CN',
};

function settingsFile(): string {
  return path.join(app.getPath('userData'), 'settings.json');
}

let cached: AppSettings | null = null;

/** 读取设置，缺失字段用默认值补齐 */
export async function loadSettings(): Promise<AppSettings> {
  if (cached) return cached;

  try {
    const raw = await fs.readFile(settingsFile(), 'utf8');
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    cached = { ...DEFAULTS, ...parsed };
  } catch {
    cached = { ...DEFAULTS };
  }
  return cached;
}

/** 合并写入，返回最新设置 */
export async function saveSettings(
  patch: Partial<AppSettings>,
): Promise<AppSettings> {
  const current = await loadSettings();
  const next: AppSettings = { ...current, ...patch };

  /* 并发数限定在 1 - 4，避免机器扛不住 */
  next.exportConcurrency = Math.min(4, Math.max(1, Math.round(next.exportConcurrency)));

  await fs.mkdir(path.dirname(settingsFile()), { recursive: true });
  await fs.writeFile(settingsFile(), JSON.stringify(next, null, 2), 'utf8');
  cached = next;
  return next;
}

/** 恢复默认 */
export async function resetSettings(): Promise<AppSettings> {
  cached = { ...DEFAULTS };
  await fs.mkdir(path.dirname(settingsFile()), { recursive: true });
  await fs.writeFile(
    settingsFile(),
    JSON.stringify(cached, null, 2),
    'utf8',
  );
  return cached;
}

/** 实际使用的草稿根目录 */
export async function resolveDraftRoot(): Promise<string> {
  const s = await loadSettings();
  if (s.draftRoot && s.draftRoot.trim()) return s.draftRoot.trim();
  return path.join(app.getPath('documents'), 'DreamCut', 'drafts');
}

/** 实际使用的下载根目录 */
export async function resolveDownloadRoot(): Promise<string> {
  const s = await loadSettings();
  if (s.downloadRoot && s.downloadRoot.trim()) return s.downloadRoot.trim();
  return path.join(app.getPath('downloads'), 'DreamCut', 'media');
}
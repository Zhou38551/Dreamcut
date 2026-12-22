// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import { join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

/** 缩略图缓存目录：userData/thumbnails/<hash>.png */
export function thumbDir(): string {
  const dir = join(app.getPath('userData'), 'thumbnails');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

/** 下载素材目录：Downloads/DreamCut/media/ */
export function mediaDir(): string {
  const dir = join(app.getPath('downloads'), 'DreamCut', 'media');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

/** 用文件路径哈希作为缓存文件名，避免重名 */
export function cacheKeyFor(filePath: string): string {
  return createHash('md5').update(filePath).digest('hex');
}

export function thumbPathFor(filePath: string): string {
  return join(thumbDir(), `${cacheKeyFor(filePath)}.png`);
}
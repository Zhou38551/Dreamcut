// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { buildAsset } from './media-probe';
import { ensureThumbnail } from './thumbnail';
import { isSupportedMedia } from '@dreamcut/core';
import type { MediaAsset } from '@dreamcut/core';
import { logger } from './logger';

export interface ImportResult {
  asset: MediaAsset;
  thumbnail: string | null;
}

/**
 * 导入本地素材：校验 → 读元信息 → 生成缩略图。
 * 不做文件复制，直接引用原路径，避免占两倍磁盘。
 */
export async function importLocalFiles(paths: string[]): Promise<ImportResult[]> {
  const results: ImportResult[] = [];

  for (const filePath of paths) {
    if (!isSupportedMedia(filePath)) {
      logger.warn(`跳过不支持的格式：${filePath}`);
      continue;
    }
    try {
      const asset = await buildAsset(filePath, { source: 'local' });
      const thumbnail = await ensureThumbnail(filePath);
      if (thumbnail) asset.thumbnailPath = thumbnail;
      results.push({ asset, thumbnail });
    } catch (err) {
      logger.error(`导入失败：${filePath}`, err);
    }
  }

  return results;
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { existsSync } from 'node:fs';
import { extractFrame, renderWaveform } from './ffmpeg';
import { thumbPathFor } from './media-cache';
import { detectMediaKind } from '@dreamcut/core';

/**
 * 确保素材有缩略图，已有缓存直接返回路径。
 * 视频取首帧，图片交给渲染进程直接加载原图，音频画波形。
 */
export async function ensureThumbnail(filePath: string): Promise<string | null> {
  const kind = detectMediaKind(filePath);
  const output = thumbPathFor(filePath);

  if (existsSync(output)) return output;

  try {
    if (kind === 'video') {
      await extractFrame(filePath, output, 0, 480);
      return output;
    }
    if (kind === 'audio') {
      await renderWaveform(filePath, output, 1200, 120);
      return output;
    }
    // 图片不需要另存缩略图，渲染进程按需缩放
    return filePath;
  } catch {
    return null;
  }
}
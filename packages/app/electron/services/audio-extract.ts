// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { join } from 'node:path';
import { rm } from 'node:fs/promises';
import { extractAudio } from './ffmpeg';
import { mediaDir } from './media-cache';
import { randomUUID } from 'node:crypto';

/**
 * 把下载文件统一成 m4a。
 * 已经是纯音频则直接转封装，视频则抽取音轨。
 * 输出到 mediaDir，返回最终音频路径。
 */
export async function toAudioFile(
  downloadedPath: string,
  baseName: string,
): Promise<string> {
  const output = join(mediaDir(), `${sanitize(baseName)}_${randomUUID().slice(0, 8)}.m4a`);
  try {
    await extractAudio(downloadedPath, output);
  } finally {
    // 抽取完成后删除原始视频，只保留音频
    await rm(downloadedPath, { force: true }).catch(() => undefined);
  }
  return output;
}

function sanitize(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
}
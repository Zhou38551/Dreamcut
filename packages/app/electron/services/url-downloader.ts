// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { createWriteStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { randomUUID } from 'node:crypto';
import { resolveParser, detectPlatform } from './parsers/index';
import { downloadQueue } from './download-queue';
import { mediaDir } from './media-cache';
import { toAudioFile } from './audio-extract';
import { buildAsset } from './media-probe';
import { ensureThumbnail } from './thumbnail';
import type { DownloadTask, MediaAsset } from '@dreamcut/core';
import { logger } from './logger';

type ProgressHandler = (task: DownloadTask) => void;

const tasks = new Map<string, { task: DownloadTask; aborted: boolean }>();

export function listTasks(): DownloadTask[] {
  return [...tasks.values()].map((t) => t.task);
}

export function cancelTask(taskId: string): boolean {
  const entry = tasks.get(taskId);
  if (!entry) return false;
  entry.aborted = true;
  return true;
}

export interface DownloadOutcome {
  task: DownloadTask;
  asset?: MediaAsset;
}

/**
 * 主流程：识别平台 → 解析 → 下载 → 抽音频 → 建资产 → 生成缩略图
 */
export async function downloadFromUrl(
  url: string,
  onProgress: ProgressHandler,
): Promise<DownloadOutcome> {
  const parser = resolveParser(url);
  const task: DownloadTask = {
    id: randomUUID(),
    url,
    platform: detectPlatform(url) as DownloadTask['platform'],
    status: 'pending',
    progress: 0,
    createdAt: Date.now(),
  };
  const entry = { task, aborted: false };
  tasks.set(task.id, entry);

  const update = (patch: Partial<DownloadTask>) => {
    Object.assign(task, patch);
    onProgress({ ...task });
  };

  if (!parser) {
    update({
      status: 'failed',
      error: { code: 'unsupported_platform', message: '暂不支持该平台的链接' },
    });
    return { task };
  }

  return downloadQueue.run(async (): Promise<DownloadOutcome> => {
    let tempPath: string | undefined;

    try {
      // ① 解析
      update({ status: 'parsing' });
      const parsed = await parser.parse(url);
      update({
        title: parsed.title,
        cover: parsed.cover,
        duration: parsed.duration,
      });
      if (entry.aborted) throw new AbortedError();

      // ② 下载
      update({ status: 'downloading' });
      const ext = parsed.audioOnly ? '.m4a' : '.mp4';
      tempPath = join(mediaDir(), `tmp_${task.id}${ext}`);
      await downloadFile(parsed.mediaUrl, tempPath, parsed.headers, (p) =>
        update({ progress: p * 0.9 }),
      );
      if (entry.aborted) throw new AbortedError();

      // ③ 抽音频
      update({ status: 'extracting', progress: 0.92 });
      const audioPath = await toAudioFile(tempPath, parsed.title);
      tempPath = undefined;

      // ④ 建资产 + 缩略图
      const asset = await buildAsset(audioPath, {
        source: 'url',
        sourceUrl: url,
        sourcePlatform: parser.platform,
        name: `${parsed.title}.m4a`,
      });
      const thumbnail = await ensureThumbnail(audioPath);
      if (thumbnail) asset.thumbnailPath = thumbnail;

      update({ status: 'done', progress: 1 });
      return { task, asset };
    } catch (err) {
      if (tempPath) await unlink(tempPath).catch(() => undefined);

      if (err instanceof AbortedError) {
        update({ status: 'canceled' });
        return { task };
      }

      const message = err instanceof Error ? err.message : String(err);
      logger.error(`链接下载失败 ${url}`, err);
      update({
        status: 'failed',
        error: {
          code: message.includes('解析')
            ? 'parse_failed'
            : message.includes('图文')
              ? 'extract_failed'
              : 'network_failed',
          message,
        },
      });
      return { task };
    }
  });
}

class AbortedError extends Error {}

async function downloadFile(
  url: string,
  dest: string,
  headers: Record<string, string> | undefined,
  onProgress: (ratio: number) => void,
): Promise<void> {
  const res = await fetch(url, {
    headers: headers ?? {},
    redirect: 'follow',
  });
  if (!res.ok || !res.body) {
    throw new Error(`下载失败 HTTP ${res.status}`);
  }

  const total = Number(res.headers.get('content-length') ?? 0);
  let received = 0;

  const stream = Readable.fromWeb(res.body as any);
  stream.on('data', (chunk: Buffer) => {
    received += chunk.length;
    if (total > 0) onProgress(Math.min(received / total, 0.9));
  });

  await pipeline(stream, createWriteStream(dest));
}
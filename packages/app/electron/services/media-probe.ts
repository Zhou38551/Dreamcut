// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import { probe } from './ffmpeg';
import { detectMediaKind } from '@dreamcut/core';
import type { MediaAsset } from '@dreamcut/core';

export async function buildAsset(
  filePath: string,
  options: {
    source: 'local' | 'url';
    sourceUrl?: string;
    sourcePlatform?: MediaAsset['sourcePlatform'];
    name?: string;
  },
): Promise<MediaAsset> {
  const kind = detectMediaKind(filePath);
  if (!kind) throw new Error(`不支持的素材格式：${basename(filePath)}`);

  const [info, fileStat] = await Promise.all([probe(filePath), stat(filePath)]);

  return {
    id: randomUUID(),
    name: options.name ?? basename(filePath),
    kind,
    filePath,
    size: fileStat.size,
    duration: kind === 'image' ? 0 : info.duration,
    width: info.width,
    height: info.height,
    fps: info.fps,
    sampleRate: info.sampleRate,
    source: options.source,
    sourceUrl: options.sourceUrl,
    sourcePlatform: options.sourcePlatform,
    createdAt: Date.now(),
  };
}
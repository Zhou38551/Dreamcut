// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, Platform } from './base';
import { douyinParser } from './douyin';
import { bilibiliParser } from './bilibili';
import { kuaishouParser } from './kuaishou';
import { xiaohongshuParser } from './xiaohongshu';

/** 新增平台只需在此追加一行 */
const PARSERS: Parser[] = [
  douyinParser,
  bilibiliParser,
  kuaishouParser,
  xiaohongshuParser,
];

export function resolveParser(url: string): Parser | null {
  return PARSERS.find((p) => p.match(url)) ?? null;
}

export function detectPlatform(url: string): Platform | 'unknown' {
  return resolveParser(url)?.platform ?? 'unknown';
}

export function supportedPlatforms(): Platform[] {
  return PARSERS.map((p) => p.platform);
}

export type { Parser, ParsedMedia, Platform } from './base';
export { UnsupportedError, NoAudioError, ParseError } from './base';
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, Platform } from './base';
import { douyinParser } from './douyin';
import { bilibiliParser } from './bilibili';
import { kuaishouParser } from './kuaishou';
import { xiaohongshuParser } from './xiaohongshu';

const PARSERS: Parser[] = [
  douyinParser,
  bilibiliParser,
  kuaishouParser,
  xiaohongshuParser,
];

/** 根据链接找到对应解析器，找不到返回 null */
export function resolveParser(url: string): Parser | null {
  return PARSERS.find((p) => p.match(url)) ?? null;
}

export function detectPlatform(url: string): Platform | 'unknown' {
  return resolveParser(url)?.platform ?? 'unknown';
}
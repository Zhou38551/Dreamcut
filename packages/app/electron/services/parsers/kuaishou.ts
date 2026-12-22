// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, ParsedMedia } from './base';
import { ParseError, UnsupportedError } from './base';
import { extractJsonAfter, requestText, resolveRedirect, UA } from './http';

const POST = /(www\.)?kuaishou\.com\/(short-video|f)\/[\w-]+/i;
const SHORT = /v\.kuaishou\.com\/[\w-]+/i;

export function matchKuaishou(url: string): boolean {
  return POST.test(url) || SHORT.test(url);
}

export const kuaishouParser: Parser = {
  platform: 'kuaishou',
  match: matchKuaishou,

  async parse(url: string): Promise<ParsedMedia> {
    const realUrl = SHORT.test(url) ? await resolveRedirect(url) : url;

    const { text } = await requestText(realUrl, {
      headers: {
        'User-Agent': UA,
        Referer: 'https://www.kuaishou.com/',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
    });

    // 命中验证页时明确告知，避免静默失败
    if (/验证|captcha|verify/i.test(text.slice(0, 2000)) && !text.includes('__APOLLO_STATE__')) {
      throw new ParseError('快手要求人机验证，暂时无法解析，请稍后重试');
    }

    const data = extractJsonAfter(text, '__APOLLO_STATE__') as Record<string, any>;

    // 在全局状态里找带播放地址的节点
    const photo = Object.values(data).find(
      (v: any) => v && typeof v === 'object' && (v.photoUrl || v.manifest || v.srcNoMark),
    ) as any;

    if (!photo) throw new ParseError('快手解析失败：未取到视频信息');

    const mediaUrl: string | undefined =
      photo.photoUrl ??
      photo.srcNoMark ??
      photo.manifest?.adaptationSet?.[0]?.representation?.[0]?.url;

    if (!mediaUrl) throw new UnsupportedError('快手内容未提供可下载的媒体流');

    return {
      title: (photo.caption ?? '').trim() || `kuaishou_${Date.now()}`,
      cover: photo.coverUrl ?? photo.coverUrls?.[0]?.url,
      duration: typeof photo.duration === 'number' ? photo.duration / 1000 : undefined,
      mediaUrl,
      headers: {
        'User-Agent': UA,
        Referer: 'https://www.kuaishou.com/',
      },
      audioOnly: false,
    };
  },
};
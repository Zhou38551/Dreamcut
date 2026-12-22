// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, ParsedMedia } from './base';
import { NoAudioError, ParseError, UnsupportedError } from './base';
import { extractJsonAfter, requestText, resolveRedirect, UA } from './http';

const NOTE = /(www\.)?xiaohongshu\.com\/(explore|discovery\/item)\/[\w]+/i;
const SHORT = /xhslink\.com\/[\w/]+/i;

export function matchXiaohongshu(url: string): boolean {
  return NOTE.test(url) || SHORT.test(url);
}

export const xiaohongshuParser: Parser = {
  platform: 'xiaohongshu',
  match: matchXiaohongshu,

  async parse(url: string): Promise<ParsedMedia> {
    const realUrl = SHORT.test(url) ? await resolveRedirect(url) : url;

    const { text } = await requestText(realUrl, {
      headers: {
        'User-Agent': UA,
        Referer: 'https://www.xiaohongshu.com/',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
    });

    const data = extractJsonAfter(text, '__INITIAL_STATE__') as any;
    const noteMap = data?.note?.noteDetailMap ?? data?.note ?? {};
    const first = Object.values(noteMap)[0] as any;
    const detail = first?.note ?? first;

    if (!detail) throw new ParseError('小红书解析失败：未取到笔记信息');

    // 图文笔记没有音频，明确拒绝而不是报解析失败
    const isVideo = detail.type === 'video' && Boolean(detail.video);
    if (!isVideo) throw new NoAudioError('该笔记是图文笔记，没有音频可提取');

    const stream: string | undefined =
      detail.video?.media?.stream?.h264?.[0]?.masterUrl ??
      detail.video?.media?.stream?.h264?.[0]?.master_url ??
      detail.video?.consumer?.originVideoKey;

    if (!stream) throw new UnsupportedError('小红书视频未提供可下载的媒体流');

    return {
      title:
        (detail.title ?? '').trim() ||
        String(detail.desc ?? '').trim().slice(0, 30) ||
        `xiaohongshu_${Date.now()}`,
      cover: detail.imageList?.[0]?.urlDefault ?? detail.imageList?.[0]?.url,
      duration:
        typeof detail.video?.capa?.duration === 'number'
          ? detail.video.capa.duration
          : undefined,
      mediaUrl: stream,
      headers: {
        'User-Agent': UA,
        Referer: 'https://www.xiaohongshu.com/',
      },
      audioOnly: false,
    };
  },
};
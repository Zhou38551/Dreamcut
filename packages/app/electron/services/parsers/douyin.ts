// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, ParsedMedia } from './base';
import { ParseError, UnsupportedError } from './base';
import { extractJsonAfter, requestText, resolveRedirect, UA } from './http';

const SHORT = /v\.douyin\.com\/[\w-]+/i;
const FULL = /(www\.)?(ies)?douyin\.com\/(video|note)\/\d+/i;

export function matchDouyin(url: string): boolean {
  return SHORT.test(url) || FULL.test(url);
}

export const douyinParser: Parser = {
  platform: 'douyin',
  match: matchDouyin,

  async parse(url: string): Promise<ParsedMedia> {
    const realUrl = SHORT.test(url) ? await resolveRedirect(url) : url;

    const { finalUrl } = await requestText(realUrl, {
      headers: { 'User-Agent': UA },
      followRedirect: true,
    });

    // 短链跳转后地址可能不带 video id，需要再取一次 HTML
    const page = SHORT.test(url)
      ? await requestText(finalUrl, { headers: { 'User-Agent': UA }, followRedirect: true })
      : { text: await (async () => (await requestText(realUrl)).text)(), finalUrl };

    const html = page.text;

    // 移动端页面优先，结构相对稳定
    const data = extractJsonAfter(html, '_ROUTER_DATA') as any;

    const loader =
      data?.loaderData?.['video_(id)/page'] ??
      data?.loaderData?.['note_(id)/page'] ??
      Object.values(data?.loaderData ?? {})[0];
    const item = loader?.videoInfoRes?.item_list?.[0];

    if (!item) throw new ParseError('抖音解析失败：未取到视频信息');

    // 音乐直链优先，没有则退回视频流（下载后由 ffmpeg 抽音轨）
    const musicUrl: string | undefined =
      item.music?.play_url?.url_list?.[0] ??
      item.music?.play_url?.uri;

    const videoUrl: string | undefined =
      item.video?.play_addr?.url_list?.[0] ??
      item.video?.play_addr?.url_list?.[1];

    const mediaUrl = musicUrl ?? videoUrl;
    if (!mediaUrl) throw new UnsupportedError('抖音内容未提供可下载的音频或视频流');

    return {
      title: (item.desc ?? '').trim() || `douyin_${Date.now()}`,
      cover: item.video?.cover?.url_list?.[0] ?? item.video?.origin_cover?.url_list?.[0],
      duration: typeof item.video?.duration === 'number' ? item.video.duration / 1000 : undefined,
      mediaUrl,
      headers: {
        'User-Agent': UA,
        Referer: 'https://www.douyin.com/',
      },
      audioOnly: Boolean(musicUrl),
    };
  },
};
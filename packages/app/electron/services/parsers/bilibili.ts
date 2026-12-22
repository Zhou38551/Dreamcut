// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Parser, ParsedMedia } from './base';
import { ParseError, UnsupportedError } from './base';
import { requestJson, resolveRedirect, UA } from './http';

const BV = /(www\.)?bilibili\.com\/video\/(BV[\w]+)/i;
const SHORT = /b23\.tv\/[\w]+/i;

export function matchBilibili(url: string): boolean {
  return BV.test(url) || SHORT.test(url);
}

interface ViewRes {
  code: number;
  message?: string;
  data?: {
    bvid: string;
    title: string;
    pic: string;
    duration: number;
    pages?: Array<{ cid: number; page: number; part: string }>;
  };
}

interface PlayRes {
  code: number;
  message?: string;
  data?: {
    dash?: {
      audio?: Array<{ baseUrl?: string; base_url?: string; bandwidth?: number }>;
      duration?: number;
    };
    durl?: Array<{ url: string }>;
  };
}

export const bilibiliParser: Parser = {
  platform: 'bilibili',
  match: matchBilibili,

  async parse(url: string): Promise<ParsedMedia> {
    const realUrl = SHORT.test(url) ? await resolveRedirect(url) : url;
    const bvid = realUrl.match(BV)?.[2];
    if (!bvid) throw new ParseError('B 站解析失败：无法识别 BV 号');

    const headers = {
      'User-Agent': UA,
      Referer: `https://www.bilibili.com/video/${bvid}`,
    };

    // ① 取基础信息与 cid（第一集）
    const view = await requestJson<ViewRes>(
      `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`,
      { headers },
    );
    if (view.code !== 0 || !view.data) {
      throw new ParseError(`B 站信息接口返回 ${view.code}：${view.message ?? '未知错误'}`);
    }

    const cid = view.data.pages?.[0]?.cid;
    if (!cid) throw new ParseError('B 站解析失败：未取到 cid');

    // ② 取 DASH 播放地址
    const play = await requestJson<PlayRes>(
      `https://api.bilibili.com/x/player/playurl?bvid=${bvid}&cid=${cid}&fnval=16&fourk=1`,
      { headers },
    );
    if (play.code !== 0) {
      // -352 / -403 通常是风控，需要 WBI 签名或登录态
      throw new ParseError(`B 站播放接口返回 ${play.code}：${play.message ?? '可能触发风控'}`);
    }

    // 多码率音频里取最高带宽那条，音质最好
    const audios = play.data?.dash?.audio ?? [];
    const bestAudio = [...audios].sort((a, b) => (b.bandwidth ?? 0) - (a.bandwidth ?? 0))[0];
    const audioUrl = bestAudio?.baseUrl ?? bestAudio?.base_url;

    if (!audioUrl) throw new UnsupportedError('该视频未提供独立音频流');

    return {
      title: view.data.title,
      cover: view.data.pic,
      duration: view.data.duration,
      mediaUrl: audioUrl,
      headers,
      audioOnly: true,
    };
  },
};
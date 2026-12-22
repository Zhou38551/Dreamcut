// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type Platform = 'douyin' | 'bilibili' | 'kuaishou' | 'xiaohongshu';

export interface ParsedMedia {
  /** 视频标题，用作音频命名 */
  title: string;
  /** 封面图 URL |
   */
  cover?: string;
  duration?: number;
  /** 可直接下载的媒体流地址 */
  mediaUrl: string;
  /** 下载时需要的请求头（Referer / UA 等） */
  headers?: Record<string, string>;
  /** 原始流是否为纯音频，false 表示下载后还需抽音轨 */
  audioOnly: boolean;
}

export interface Parser {
  readonly platform: Platform;
  /** 判断该 URL 是否属于本平台 */
  match(url: string): boolean;
  /** 解析出媒体直链 */
  parse(url: string): Promise<ParsedMedia>;
}

export const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
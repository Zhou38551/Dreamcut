// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type Platform = 'douyin' | 'bilibili' | 'kuaishou' | 'xiaohongshu';

export interface ParsedMedia {
  /** 标题，用作音频文件名 */
  title: string;
  /** 封面图直链 */
  cover?: string;
  /** 时长（秒） */
  duration?: number;
  /** 可直接下载的媒体直链 */
  mediaUrl: string;
  /** 下载时必须带的请求头 */
  headers?: Record<string, string>;
  /** 直链本身是否已是纯音频 */
  audioOnly: boolean;
}

/** 解析器统一契约：以后加平台只实现这两个方法 */
export interface Parser {
  readonly platform: Platform;
  /** 判断 URL 是否属于本平台 */
  match(url: string): boolean;
  /** 解析得到媒体直链 */
  parse(url: string): Promise<ParsedMedia>;
}

/** 平台不支持的明确错误，供 UI 区分提示 */
export class UnsupportedError extends Error {
  readonly code = 'unsupported_platform';
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedError';
  }
}

/** 图文内容无音频的明确错误 */
export class NoAudioError extends Error {
  readonly code = 'no_audio';
  constructor(message = '该内容不含音频') {
    super(message);
    this.name = 'NoAudioError';
  }
}

/** 页面结构或接口变更的明确错误 */
export class ParseError extends Error {
  readonly code = 'parse_failed';
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}
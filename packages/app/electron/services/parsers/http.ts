// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const TIMEOUT_MS = 15_000;

export interface FetchOptions {
  headers?: Record<string, string>;
  /** 默认跟随跳转 */
  followRedirect?: boolean;
}

/** 带超时的 fetch，超时抛错而非一直挂住 */
export async function request(url: string, opts: FetchOptions = {}): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      headers: { 'User-Agent': UA, ...opts.headers },
      redirect: opts.followRedirect === false ? 'manual' : 'follow',
      signal: ctrl.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function requestText(
  url: string,
  opts: FetchOptions = {},
): Promise<{ text: string; finalUrl: string }> {
  const res = await request(url, opts);
  if (!res.ok) throw new Error(`请求失败 HTTP ${res.status}：${url}`);
  return { text: await res.text(), finalUrl: res.url };
}

export async function requestJson<T = unknown>(
  url: string,
  opts: FetchOptions = {},
): Promise<T> {
  const res = await request(url, opts);
  if (!res.ok) throw new Error(`请求失败 HTTP ${res.status}：${url}`);
  return (await res.json()) as T;
}

/** 短链跟随跳转取真实地址 */
export async function resolveRedirect(url: string): Promise<string> {
  const res = await request(url, { followRedirect: true });
  return res.url || url;
}

/**
 * 从文本的 from 位置起，按括号配平截出一个完整 JSON 对象。
 * 比正则稳，遇到字符串内的 {} 也能正确跳过。
 */
export function extractJsonObject(text: string, from: number): string {
  if (from < 0 || text[from] !== '{') {
    const idx = text.indexOf('{', from);
    if (idx === -1) throw new Error('页面未找到数据段');
    from = idx;
  }
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = from; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") { inStr = true; quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(from, i + 1);
    }
  }
  throw new Error('JSON 截取失败：内容不完整');
}

/** 从标记词之后截取 JSON */
export function extractJsonAfter(text: string, marker: string): unknown {
  const idx = text.indexOf(marker);
  if (idx === -1) throw new Error('页面结构已变更：未找到数据段');
  const eq = text.indexOf('=', idx);
  const start = text.indexOf('{', eq === -1 ? idx : eq);
  return JSON.parse(extractJsonObject(text, start));
}

/** 文件名安全化 */
export function sanitizeName(name: string, fallback = 'audio'): string {
  const s = name.replace(/[\\/:*?"<>|\r\n\t]/g, '_').trim();
  return s.slice(0, 60) || fallback;
}
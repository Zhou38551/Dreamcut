// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/**
 * 本地绝对路径 → file:// URL。
 * Windows 的 C:\a\b.png 必须转成 file:///C:/a/b.png 才能被 <img> 加载。
 * 已经是 URL 的原样返回。
 */
export function toFileUrl(filePath: string): string {
  if (!filePath) return '';
  if (/^(file|data|blob|https?):/i.test(filePath)) return filePath;

  let p = filePath.replace(/\\/g, '/');
  if (!p.startsWith('/')) p = `/${p}`;

  // 只编码空格和中文等，保留 / : 以免破坏盘符
  return `file://${p.split('/').map(encodeURIComponent).join('/')}`;
}
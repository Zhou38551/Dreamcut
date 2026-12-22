// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { MediaAsset } from './MediaAsset.js';

/** 按路径去重：同一文件重复导入时返回已有素材 */
export function findByPath(assets: MediaAsset[], filePath: string): MediaAsset | undefined {
  return assets.find((a) => a.filePath === filePath);
}

/** 按来源 URL 去重：同一链接重复下载时返回已有素材 */
export function findByUrl(assets: MediaAsset[], url: string): MediaAsset | undefined {
  return assets.find((a) => a.sourceUrl === url);
}
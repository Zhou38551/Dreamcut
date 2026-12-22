// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { MediaKind } from './mediaType.js';

export interface MediaAsset {
  /** 素材唯一 ID */
  id: string;
  /** 原始文件名 */
  name: string;
  kind: MediaKind;
  /** 本地绝对路径（导入或下载后） */
  filePath: string;
  /** 文件大小，字节 */
  size: number;
  /** 时长（秒），图片为 0 */
  duration: number;
  width?: number;
  height?: number;
  /** 采样率，音频用 */
  sampleRate?: number;
  /** 帧率，视频用 */
  fps?: number;
  /** 缩略图路径（视频首帧 / 图片缩略 / 音频波形图） */
  thumbnailPath?: string;
  /** 来源：本地导入 或 链接下载 */
  source: 'local' | 'url';
  /** 链接下载时的原始 URL 与平台 */
  sourceUrl?: string;
  sourcePlatform?: 'douyin' | 'bilibili' | 'kuaishou' | 'xiaohongshu';
  createdAt: number;
}
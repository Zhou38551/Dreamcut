// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type DownloadStatus =
  | 'pending'      // 排队中
  | 'parsing'      // 解析链接
  | 'downloading'  // 下载中
  | 'extracting'   // 抽取音频
  | 'done'         // 完成
  | 'failed'       // 失败
  | 'canceled';    // 已取消

export interface DownloadTask {
  id: string;
  url: string;
  platform: 'douyin' | 'bilibili' | 'kuaishou' | 'xiaohongshu' | 'unknown';
  status: DownloadStatus;
  /** 0 ~ 1 */
  progress: number;
  /** 解析得到的标题，用于素材命名 */
  title?: string;
  cover?: string;
  duration?: number;
  /** 失败原因，区分解析失败 / 网络失败 / 抽取失败 */
  error?: {
    code: 'parse_failed' | 'network_failed' | 'extract_failed' | 'unsupported_platform';
    message: string;
  };
  createdAt: number;
}
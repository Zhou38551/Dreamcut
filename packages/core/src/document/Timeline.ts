// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Track } from './Track.js';

export interface Timeline {
  /** 全部轨道，顺序即渲染层级 */
  tracks: Track[];
  /** 总时长（秒） */
  duration: number;
  /** 当前播放头位置（秒） */
  playhead: number;
}
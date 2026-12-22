// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Keyframe } from '../keyframe/Keyframe.js';

export interface ClipTransform {
  x: number;
  y: number;
  /** 缩放倍数，1 为原始大小 */
  scale: number;
  /** 旋转角度，单位度 */
  rotate: number;
  /** 0 ~ 1 */
  opacity: number;
}

export interface Clip {
  id: string;
  /** 引用的素材 ID */
  assetId: string;
  /** 在时间线上的起点（秒） */
  start: number;
  /** 在时间线上的时长（秒） */
  duration: number;
  /** 从素材内部第几秒开始截取 */
  inPoint: number;
  transform: ClipTransform;
  /** 播放速度，1 为原速，负数表示倒放未来扩展 */
  speed: number;
  /** 音量，0 ~ 1 */
  volume: number;
  /** 关键帧，按 time 升序 */
  keyframes: Keyframe[];
}
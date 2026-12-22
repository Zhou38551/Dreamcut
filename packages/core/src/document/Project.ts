// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Timeline } from './Timeline.js';
import type { MediaAsset } from '../media/MediaAsset.js';

export type DraftType = 'video' | 'image';

export interface ProjectSettings {
  /** 画幅宽高 */
  width: number;
  height: number;
  fps: number;
  /** 背景色，十六进制 */
  background: string;
}

export interface Project {
  /** 草稿 ID，与磁盘目录同名 */
  id: string;
  name: string;
  type: DraftType;
  settings: ProjectSettings;
  timeline: Timeline;
  /** 本草稿引用到的素材 */
  assets: MediaAsset[];
  createdAt: number;
  updatedAt: number;
}
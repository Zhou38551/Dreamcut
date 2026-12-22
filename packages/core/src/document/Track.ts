// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Clip } from './Clip.js';

export type TrackKind = 'video' | 'audio' | 'text' | 'overlay';

export interface Track {
  id: string;
  kind: TrackKind;
  /** 轨道名称，用户可改 */
  name: string;
  /** 片段按 start 升序排列，且互不重叠 */
  clips: Clip[];
  muted: boolean;
  locked: boolean;
  hidden: boolean;
  /** 音量，0 ~ 1，仅音频轨有效 */
  volume: number;
}
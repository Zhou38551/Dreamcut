// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { MediaFile, ProjectType } from '../../../electron/ipc/types';

/** 播放器对外暴露的命令 */
export interface PlayerHandle {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** 跳转到指定毫秒 */
  seek: (ms: number) => void;
  /** 读取当前毫秒 */
  current: () => number;
}

/** 时间轴选中项 */
export type Selection =
  | { kind: 'clip'; clipId: string }
  | { kind: 'track'; trackId: string }
  | null;

/** 编辑器内部使用的草稿结构（骨架阶段只读 project.json 的最小集合） */
export interface EditorProject {
  id: string;
  name: string;
  type: ProjectType;
  /** 总时长毫秒 */
  duration: number;
  /** 素材池 */
  media: MediaFile[];
  /** 时间轴轨道。骨架阶段仅一条主轨 */
  tracks: EditorTrack[];
}

export interface EditorTrack {
  id: string;
  name: string;
  kind: 'video' | 'audio';
  clips: EditorClip[];
}

export interface EditorClip {
  id: string;
  /** 关联 media[].id，可为空（占位片段） */
  mediaId: string | null;
  name: string;
  /** 轨道内起始毫秒 */
  start: number;
  /** 片段时长毫秒 */
  duration: number;
}
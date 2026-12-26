// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/** project.json 的磁盘结构。version 用于后续迁移 */
export interface DraftFile {
  /** 结构版本，当前为 2 */
  version: number;
  id: string;
  name: string;
  type: 'video' | 'image';
  /** 总时长毫秒，由编辑器写入 */
  duration: number;
  createdAt: number;
  updatedAt: number;
  tracks: DraftTrack[];
}

export interface DraftTrack {
  id: string;
  name: string;
  kind: 'video' | 'audio';
  /** 轨道顺序，从 0 起，越小越靠上 */
  index: number;
  clips: DraftClip[];
}

export interface DraftClip {
  id: string;
  /** 关联 media/ 下的文件标识，指向 project.json 同目录的 media/ */
  mediaId: string;
  name: string;
  /** 轨道内起始毫秒 */
  start: number;
  /** 片段时长毫秒 */
  duration: number;
  /** 源素材内起始毫秒，用于裁剪入点 */
  inPoint: number;
}

export const DRAFT_VERSION = 2;

/** 校验并补全，供读取时统一处理旧结构 */
export function normalizeDraft(raw: unknown): DraftFile | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;

  const id = typeof o.id === 'string' ? o.id : '';
  if (!id) return null;

  const type = o.type === 'image' ? 'image' : 'video';
  const tracks = Array.isArray(o.tracks)
    ? (o.tracks as DraftTrack[]).filter(
        (t) => t && typeof t.id === 'string' && Array.isArray(t.clips),
      )
    : [];

  return {
    version: typeof o.version === 'number' ? o.version : 1,
    id,
    name: typeof o.name === 'string' ? o.name : '未命名草稿',
    type,
    duration: typeof o.duration === 'number' ? o.duration : 0,
    createdAt: typeof o.createdAt === 'number' ? o.createdAt : Date.now(),
    updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : Date.now(),
    tracks,
  };
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { DraftFile } from '../../../../packages/core/src/project/schema';
import { normalizeDraft } from '../../../../packages/core/src/project/schema';
import type { SaveDraftPayload, SaveDraftResult } from './types';

export function draftDir(id: string): string {
  return path.join(app.getPath('documents'), 'DreamCut', 'drafts', id);
}

export function draftFile(id: string): string {
  return path.join(draftDir(id), 'project.json');
}

/** 读取草稿，文件缺失或损坏返回 null */
export async function readDraft(id: string): Promise<DraftFile | null> {
  try {
    const raw = await fs.readFile(draftFile(id), 'utf8');
    return normalizeDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * 写入草稿。先写临时文件再 rename，
 * 避免写入中断把 project.json 写成半截。
 */
export async function writeDraft(draft: DraftFile): Promise<void> {
  const dir = draftDir(draft.id);
  await fs.mkdir(dir, { recursive: true });
  const target = draftFile(draft.id);
  const temp = `${target}.tmp`;

  const next: DraftFile = { ...draft, updatedAt: Date.now() };
  await fs.writeFile(temp, JSON.stringify(next, null, 2), 'utf8');
  await fs.rename(temp, target);
}

/** 按起始时间重排片段，并重算总时长 */
export function recomputeDraft(draft: DraftFile): DraftFile {
  const tracks = draft.tracks.map((track) => ({
    ...track,
    clips: [...track.clips]
      .sort((a, b) => a.start - b.start)
      .map((clip) => ({
        ...clip,
        start: Math.max(0, clip.start),
        duration: Math.max(1, clip.duration),
        inPoint: Math.max(0, clip.inPoint),
      })),
  }));

  const duration = tracks.reduce(
    (max, t) =>
      Math.max(
        max,
        t.clips.reduce((end, c) => Math.max(end, c.start + c.duration), 0),
      ),
    0,
  );

  return { ...draft, tracks, duration };
}

export async function saveDraft(
  payload: SaveDraftPayload,
): Promise<SaveDraftResult> {
  const existing = await readDraft(payload.id);
  /* 允许保存新草稿结构，但 id 必须是已存在的草稿目录 */
  if (!existing) return { ok: false, error: '草稿不存在' };

  const next = recomputeDraft({
    ...existing,
    name: payload.name.trim() || existing.name,
    duration: payload.duration,
    tracks: payload.tracks,
  });

  try {
    await writeDraft(next);
    return { ok: true, updatedAt: next.updatedAt };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : '写入草稿失败',
    };
  }
}
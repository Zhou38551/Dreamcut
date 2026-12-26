// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain } from 'electron';
import { readDraft, saveDraft } from './draft';
import type { LoadDraftResult, SaveDraftPayload } from './types';

export function registerDraftIpc(): void {
  ipcMain.handle('draft:load', async (_e, id: string): Promise<LoadDraftResult> => {
    const draft = await readDraft(id);
    if (!draft) return { ok: false, error: '草稿不存在' };
    return {
      ok: true,
      draft: {
        id: draft.id,
        name: draft.name,
        type: draft.type,
        duration: draft.duration,
        tracks: draft.tracks,
      },
    };
  });

  ipcMain.handle('draft:save', async (_e, payload: SaveDraftPayload) =>
    saveDraft(payload),
  );
}
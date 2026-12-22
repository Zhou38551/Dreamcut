// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain, app } from 'electron';
import { join } from 'node:path';
import {
  existsSync, mkdirSync, readFileSync, writeFileSync,
  readdirSync, rmSync, cpSync,
} from 'node:fs';

const draftsRoot = () => join(app.getPath('documents'), 'DreamCut', 'drafts');
const projectDir = (id: string) => join(draftsRoot(), id);

function ensureDraftsRoot(): void {
  const root = draftsRoot();
  if (!existsSync(root)) mkdirSync(root, { recursive: true });
}

export function registerProjectIpc(): void {
  ipcMain.handle('project:list', () => {
    ensureDraftsRoot();
    const root = draftsRoot();
    return readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => {
        const file = join(root, d.name, 'project.json');
        if (!existsSync(file)) return null;
        try {
          const raw = JSON.parse(readFileSync(file, 'utf-8'));
          const p = raw.project ?? raw;
          return {
            id: d.name,
            name: p.name,
            type: p.type,
            cover: existsSync(join(root, d.name, 'cover.png'))
              ? join(root, d.name, 'cover.png')
              : undefined,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => (b!.updatedAt ?? 0) - (a!.updatedAt ?? 0));
  });

  ipcMain.handle('project:read', (_e, id: string) => {
    const file = join(projectDir(id), 'project.json');
    return existsSync(file) ? readFileSync(file, 'utf-8') : null;
  });

  ipcMain.handle('project:write', (_e, { id, data }: { id: string; data: string }) => {
    const dir = projectDir(id);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'project.json'), data, 'utf-8');
    return true;
  });

  ipcMain.handle('project:create', (_e, { name, type }: { name: string; type: string }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const dir = projectDir(id);
    mkdirSync(dir, { recursive: true });
    mkdirSync(join(dir, 'media'), { recursive: true });
    const now = Date.now();
    const project = {
      id, name, type,
      settings: { width: 1080, height: 1920, fps: 30, background: '#000000' },
      timeline: { tracks: [], duration: 0, playhead: 0 },
      assets: [],
      createdAt: now,
      updatedAt: now,
    };
    writeFileSync(
      join(dir, 'project.json'),
      JSON.stringify({ version: 1, project }, null, 2),
      'utf-8',
    );
    return id;
  });

  ipcMain.handle('project:remove', (_e, id: string) => {
    const dir = projectDir(id);
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
    return true;
  });

  ipcMain.handle('project:duplicate', (_e, id: string) => {
    const src = projectDir(id);
    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    cpSync(src, projectDir(newId), { recursive: true });
    return newId;
  });
}
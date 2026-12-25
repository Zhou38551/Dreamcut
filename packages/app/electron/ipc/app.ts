// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app, ipcMain, net, shell } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { AppPaths, UpdateCheckResult } from './types';

const REPO_OWNER = 'Zhou38551';
const REPO_NAME = 'Dreamcut';
const UA = 'DreamCut-UpdateChecker';

/** 三处固定目录 */
export function resolvePaths(): AppPaths {
  return {
    drafts: path.join(app.getPath('documents'), 'DreamCut', 'drafts'),
    downloads: path.join(app.getPath('downloads'), 'DreamCut', 'media'),
    cache: path.join(app.getPath('userData'), 'cache'),
  };
}

/** 语义化版本比较：a > b 返回 1，相等 0，a < b 返回 -1 */
function compareVersion(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

/** 递归统计并删除目录内容，返回释放的字节数 */
async function purge(dir: string): Promise<number> {
  let freed = 0;
  let entries: Awaited<ReturnType<typeof fs.readdir>>;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    try {
      if (entry.isDirectory()) {
        freed += await purge(full);
        await fs.rmdir(full).catch(() => undefined);
      } else {
        const stat = await fs.stat(full);
        freed += stat.size;
        await fs.rm(full, { force: true });
      }
    } catch {
      // 单个文件失败不中断整体清理
    }
  }
  return freed;
}

/** 校验外链协议，避免被注入本地路径或其他 scheme */
function isSafeUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function registerAppIpc(): void {
  ipcMain.handle('app:get-version', () => app.getVersion());

  ipcMain.handle('app:get-paths', () => resolvePaths());

  ipcMain.handle('app:open-path', async (_e, target: 'drafts' | 'downloads') => {
    const p = resolvePaths()[target];
    await fs.mkdir(p, { recursive: true }).catch(() => undefined);
    return shell.openPath(p); // 返回空字符串表示成功
  });

  ipcMain.handle('app:open-external', async (_e, url: string) => {
    if (!isSafeUrl(url)) throw new Error('拒绝打开不安全的链接');
    await shell.openExternal(url);
  });

  ipcMain.handle('app:clear-cache', async () => {
    const dir = resolvePaths().cache;
    const freed = await purge(dir);
    await fs.mkdir(dir, { recursive: true }).catch(() => undefined);
    return freed;
  });

  ipcMain.handle(
    'app:check-update',
    async (): Promise<UpdateCheckResult> => {
      const current = app.getVersion();

      const res = await net.fetch(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
        {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': UA,
          },
        },
      );

      if (res.status === 404) throw new Error('仓库还没有发布任何版本');
      if (res.status === 403) throw new Error('请求过于频繁，请稍后再试');
      if (!res.ok) throw new Error(`检查更新失败（HTTP ${res.status}）`);

      const data = (await res.json()) as {
        tag_name?: string;
        name?: string;
        body?: string;
        html_url?: string;
        published_at?: string;
        draft?: boolean;
        prerelease?: boolean;
      };

      const latest = (data.tag_name ?? '').replace(/^v/i, '') || current;

      return {
        current,
        latest,
        hasUpdate: compareVersion(latest, current) > 0,
        name: data.name ?? `v${latest}`,
        notes: (data.body ?? '').slice(0, 4000),
        url: data.html_url ?? `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`,
        publishedAt: data.published_at ?? '',
      };
    },
  );
}
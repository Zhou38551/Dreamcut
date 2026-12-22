// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { UpdateInfo } from '../ipc/types';

const OWNER = 'Zhou38551';
const REPO = 'Dreamcut';
const API = `https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`;
const PAGE = `https://github.com/${OWNER}/${REPO}/releases`;

export function compareVersion(a: string, b: string): number {
  const pa = a.replace(/^v/, '').split('.').map(Number);
  const pb = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

export async function checkUpdate(currentVersion: string): Promise<UpdateInfo> {
  const base: UpdateInfo = {
    hasUpdate: false,
    latestVersion: currentVersion,
    currentVersion,
    notes: '',
    downloadPage: PAGE,
  };
  try {
    const res = await fetch(API, {
      headers: {
        'User-Agent': `DreamCut/${currentVersion}`,
        Accept: 'application/vnd.github+json',
      },
    });
    if (!res.ok) return base;
    const data = (await res.json()) as { tag_name?: string; body?: string };
    const latest = (data.tag_name ?? '').replace(/^v/, '');
    if (!latest) return base;
    return {
      ...base,
      hasUpdate: compareVersion(latest, currentVersion) > 0,
      latestVersion: latest,
      notes: data.body ?? '',
    };
  } catch {
    return base;
  }
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

const GITHUB_OWNER = 'Zhou38551';
const GITHUB_REPO = 'Dreamcut';
const API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
const RELEASE_PAGE = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

export interface UpdateInfo {
  hasUpdate: boolean;
  latestVersion: string;
  currentVersion: string;
  notes: string;
  downloadPage: string;
}

/** 语义化版本比较：a > b 返回 1，相等 0，小于 -1 */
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
  const res = await fetch(API_URL, {
    headers: {
      'User-Agent': `DreamCut/${currentVersion}`,
      Accept: 'application/vnd.github+json',
    },
  });
  if (!res.ok) throw new Error(`GitHub API 返回 ${res.status}`);
  const data = (await res.json()) as { tag_name: string; body?: string };
  const latestVersion = data.tag_name.replace(/^v/, '');
  return {
    hasUpdate: compareVersion(latestVersion, currentVersion) > 0,
    latestVersion,
    currentVersion,
    notes: data.body ?? '',
    downloadPage: RELEASE_PAGE,
  };
}
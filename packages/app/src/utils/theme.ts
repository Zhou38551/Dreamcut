// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { AppSettings } from '../../electron/ipc/types';

/** 把 theme 配置解析成实际生效的 dark / light */
export function resolveTheme(
  theme: AppSettings['theme'],
): 'dark' | 'light' {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** 把设置套用到 <html> 的 dataset 与根字号上 */
export function applyAppearance(settings: AppSettings): void {
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(settings.theme);
  root.dataset.accent = settings.accentColor;
  root.dataset.animations = settings.animations ? 'on' : 'off';
  root.style.fontSize = `${16 * settings.uiScale}px`;
}
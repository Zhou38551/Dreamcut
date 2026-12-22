// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { ipcMain } from 'electron';
import { readSettings, updateSettings, resetSettings } from '../services/store';
import type { AppSettings } from './types';

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:get', () => readSettings());

  ipcMain.handle('settings:set', (_e, patch: Partial<AppSettings>) =>
    updateSettings(patch),
  );

  ipcMain.handle('settings:reset', () => resetSettings());
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { AppSettings } from '../../../electron/ipc/types';

export interface SectionProps {
  settings: AppSettings;
  /** 局部更新，返回后已同步 state 并套用到根元素 */
  update: (patch: Partial<AppSettings>) => Promise<void>;
}
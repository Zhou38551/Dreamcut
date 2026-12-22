// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { DreamCutApi } from '../../electron/preload';

declare global {
  interface Window {
    api: DreamCutApi;
  }
}

export {};
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type {
  ExportPreset,
  ExportProgress,
  ExportResult,
  FrameRate,
  Resolution,
} from '../../../electron/ipc/types';

export interface ExportForm {
  outputDir: string;
  fileName: string;
  resolution: Resolution;
  fps: FrameRate;
  preset: ExportPreset;
  hardwareAcceleration: boolean;
}

export type ExportPhase = 'idle' | 'running' | 'done' | 'error';

export interface ExportState {
  phase: ExportPhase;
  progress: ExportProgress | null;
  result: ExportResult | null;
}
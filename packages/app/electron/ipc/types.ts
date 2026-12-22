// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export interface DialogOpenOptions {
  title?: string;
  filters?: { name: string; extensions: string[] }[];
  multiple?: boolean;
}

export interface ProjectSummary {
  id: string;
  name: string;
  type: 'video' | 'image';
  cover?: string;
  duration?: number;
  createdAt: number;
  updatedAt: number;
}

export type SupportedPlatform =
  | 'douyin'
  | 'bilibili'
  | 'kuaishou'
  | 'xiaohongshu';

export interface DownloadRequest {
  url: string;
  platform: SupportedPlatform;
}

export interface ExportRequest {
  projectId: string;
  outputPath: string;
  width: number;
  height: number;
  fps: number;
  format: 'mp4' | 'mov' | 'gif';
  videoBitrate: string;
  useHardwareAccel: boolean;
}

export interface UpdateInfo {
  hasUpdate: boolean;
  latestVersion: string;
  currentVersion: string;
  notes: string;
  downloadPage: string;
}
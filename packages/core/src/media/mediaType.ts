// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type MediaKind = 'video' | 'audio' | 'image';

const VIDEO_EXT = ['.mp4', '.mov', '.mkv', '.avi', '.webm', '.flv', '.m4v'];
const AUDIO_EXT = ['.mp3', '.wav', '.aac', '.m4a', '.flac', '.ogg', '.opus'];
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff'];

/** 按扩展名判定素材类型，无法判定返回 null */
export function detectMediaKind(filePath: string): MediaKind | null {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  if (VIDEO_EXT.includes(ext)) return 'video';
  if (AUDIO_EXT.includes(ext)) return 'audio';
  if (IMAGE_EXT.includes(ext)) return 'image';
  return null;
}

export function isSupportedMedia(filePath: string): boolean {
  return detectMediaKind(filePath) !== null;
}
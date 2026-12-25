// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { MediaFile, MediaKind } from '../../../../electron/ipc/types';
import { FilmIcon, ImageIcon, MusicIcon } from './icons';

function iconFor(kind: MediaKind) {
  if (kind === 'audio') return <MusicIcon size={14} />;
  if (kind === 'image') return <ImageIcon size={14} />;
  return <FilmIcon size={14} />;
}

function formatSize(bytes: number): string {
  if (bytes <= 0) return '未知大小';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDuration(ms: number): string {
  if (ms <= 0) return '';
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function StagedList({ files }: { files: MediaFile[] }) {
  if (files.length === 0) {
    return <p className="staged-empty">还没有素材，导入后可以继续添加</p>;
  }

  return (
    <ul className="staged-list">
      {files.map((file) => (
        <li key={file.id} className="staged-item">
          <span className="staged-item__icon">{iconFor(file.kind)}</span>
          <span className="staged-item__name" title={file.name}>
            {file.name}
          </span>
          <span className="staged-item__meta">
            {formatDuration(file.duration) && (
              <span className="staged-item__dur">
                {formatDuration(file.duration)}
              </span>
            )}
            <span className="staged-item__size">{formatSize(file.size)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
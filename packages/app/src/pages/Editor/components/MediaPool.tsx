// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { MediaFile } from '../../../../electron/ipc/types';
import { FilmIcon, ImageIcon, MusicIcon } from './icons';

function iconFor(kind: MediaFile['kind']) {
  if (kind === 'audio') return <MusicIcon size={14} />;
  if (kind === 'image') return <ImageIcon size={14} />;
  return <FilmIcon size={14} />;
}

function sizeText(bytes: number): string {
  if (bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function MediaPool({
  media,
  onImport,
  importing,
}: {
  media: MediaFile[];
  onImport: () => void;
  importing: boolean;
}) {
  return (
    <aside className="ed-pool">
      <div className="ed-pool__head">
        <span className="ed-pool__title">素材</span>
        <button
          type="button"
          className="ed-pool__add"
          disabled={importing}
          onClick={onImport}
        >
          {importing ? '导入中…' : '导入'}
        </button>
      </div>

      {media.length === 0 ? (
        <p className="ed-pool__empty">还没有素材</p>
      ) : (
        <ul className="ed-pool__list">
          {media.map((file) => (
            <li key={file.id} className="ed-pool__item">
              <span className="ed-pool__icon">{iconFor(file.kind)}</span>
              <span className="ed-pool__name" title={file.name}>
                {file.name}
              </span>
              <span className="ed-pool__size">{sizeText(file.size)}</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
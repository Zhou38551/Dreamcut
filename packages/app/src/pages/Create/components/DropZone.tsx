// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useState } from 'react';
import { FolderIcon, PlusIcon } from './icons';

export function DropZone({
  busy,
  onPaths,
  onPick,
}: {
  busy: boolean;
  onPaths: (paths: string[]) => void;
  onPick: () => void;
}) {
  const [over, setOver] = useState(false);

  const collect = useCallback((list: FileList | null): string[] => {
    if (!list) return [];
    return Array.from(list)
      .map((file) => {
        try {
          return window.api.files.pathFor(file);
        } catch {
          return '';
        }
      })
      .filter((p): p is string => p.length > 0);
  }, []);

  return (
    <div
      className="drop-zone"
      data-over={over ? 'true' : 'false'}
      data-busy={busy ? 'true' : 'false'}
      onDragOver={(e) => {
        e.preventDefault();
        if (!over) setOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const paths = collect(e.dataTransfer.files);
        if (paths.length > 0) onPaths(paths);
      }}
    >
      <span className="drop-zone__icon">
        <FolderIcon size={26} />
      </span>
      <p className="drop-zone__title">
        {busy ? '正在导入…' : '把视频、音频、图片拖到这里'}
      </p>
      <p className="drop-zone__desc">
        支持 mp4 / mov / mkv / mp3 / wav / png / jpg 等常见格式
      </p>
      <button
        type="button"
        className="drop-zone__btn"
        disabled={busy}
        onClick={onPick}
      >
        <PlusIcon size={14} />
        选择文件
      </button>
    </div>
  );
}
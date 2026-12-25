// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ProjectSummary } from '../../../../electron/ipc/types';

export interface MenuAnchor {
  draft: ProjectSummary;
  x: number;
  y: number;
}

export interface DraftContextMenuProps {
  anchor: MenuAnchor;
  busy: boolean;
  onClose: () => void;
  onOpen: (draft: ProjectSummary) => void;
  onDuplicate: (draft: ProjectSummary) => void;
  onDelete: (draft: ProjectSummary) => void;
}

export function DraftContextMenu({
  anchor,
  busy,
  onClose,
  onOpen,
  onDuplicate,
  onDelete,
}: DraftContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: anchor.x, top: anchor.y });

  // 防止菜单超出视口
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const left = Math.min(anchor.x, window.innerWidth - width - 8);
    const top = Math.min(anchor.y, window.innerHeight - height - 8);
    setPos({ left: Math.max(8, left), top: Math.max(8, top) });
  }, [anchor.x, anchor.y]);

  // 点击外部或 Esc 关闭
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('contextmenu', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('contextmenu', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const { draft } = anchor;

  return (
    <div
      ref={ref}
      className="dc-ctx"
      role="menu"
      style={{ left: pos.left, top: pos.top }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <button
        type="button"
        className="dc-ctx__item"
        role="menuitem"
        onClick={() => onOpen(draft)}
      >
        打开
      </button>
      <button
        type="button"
        className="dc-ctx__item"
        role="menuitem"
        disabled={busy}
        onClick={() => onDuplicate(draft)}
      >
        创建副本
      </button>
      <div className="dc-ctx__sep" />
      <button
        type="button"
        className="dc-ctx__item"
        role="menuitem"
        data-danger="true"
        disabled={busy}
        onClick={() => onDelete(draft)}
      >
        删除
      </button>
    </div>
  );
}
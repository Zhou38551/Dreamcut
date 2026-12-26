// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, useState } from 'react';
import { Button } from '@dreamcut/ui';

export function EditorTitleBar({
  name,
  saved,
  onBack,
  onRename,
  onExport,
}: {
  name: string;
  /** 右上角保存状态文案 */
  saved: string;
  onBack: () => void;
  onRename: (name: string) => void;
  onExport: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [maximized, setMaximized] = useState(false);

  useEffect(() => setDraft(name), [name]);

  useEffect(() => {
    let disposed = false;
    window.api.window
      .isMaximized()
      .then((m) => {
        if (!disposed) setMaximized(m);
      })
      .catch(() => undefined);
    const off = window.api.window.onMaximizeChange((m) => setMaximized(m));
    return () => {
      disposed = true;
      off();
    };
  }, []);

  const commit = () => {
    const next = draft.trim();
    setEditing(false);
    if (next && next !== name) onRename(next);
    else setDraft(name);
  };

  return (
    <header className="ed-titlebar">
      <Button size="sm" variant="ghost" onClick={onBack}>
        返回
      </Button>

      {editing ? (
        <input
          className="ed-titlebar__input"
          autoFocus
          maxLength={60}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setDraft(name);
              setEditing(false);
            }
          }}
        />
      ) : (
        <button
          type="button"
          className="ed-titlebar__name"
          title="点击重命名"
          onClick={() => setEditing(true)}
        >
          {name}
        </button>
      )}

      <span className="ed-titlebar__saved">{saved}</span>
      <div className="ed-titlebar__spacer" />

      <Button size="sm" variant="primary" onClick={onExport}>
        导出
      </Button>

      <div className="ed-winbtns">
        <button
          type="button"
          className="ed-winbtn"
          aria-label="最小化"
          onClick={() => void window.api.window.minimize()}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M2 5h6" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
        <button
          type="button"
          className="ed-winbtn"
          aria-label={maximized ? '还原' : '最大化'}
          onClick={() => void window.api.window.toggleMaximize()}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <rect
              x="2.2"
              y="2.2"
              width="5.6"
              height="5.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </button>
        <button
          type="button"
          className="ed-winbtn ed-winbtn--close"
          aria-label="关闭"
          onClick={() => void window.api.window.close()}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path
              d="M2.5 2.5l5 5M7.5 2.5l-5 5"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
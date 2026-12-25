// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, useState } from 'react';
import './WindowControls.css';

/**
 * 无边框窗口的控制按钮。
 * macOS 使用系统红绿灯，直接返回 null，避免出现两套按钮。
 */
export function WindowControls() {
  const [platform, setPlatform] = useState<string | null>(null);
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const [p, m] = await Promise.all([
          window.api.system.getPlatform(),
          window.api.system.isMaximized(),
        ]);
        if (!alive) return;
        setPlatform(p);
        setMaximized(m);
      } catch {
        if (alive) setPlatform('unknown');
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (platform === null || platform === 'darwin') return null;

  return (
    <div className="dc-winbar">
      <button
        type="button"
        className="dc-winbtn"
        aria-label="最小化"
        onClick={() => void window.api.system.minimize()}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 5h6" stroke="currentColor" strokeWidth="1" />
        </svg>
      </button>

      <button
        type="button"
        className="dc-winbtn"
        aria-label={maximized ? '还原' : '最大化'}
        onClick={async () => setMaximized(await window.api.system.maximize())}
      >
        {maximized ? (
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <rect x="1.5" y="3.5" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M3.5 3.5V1.5h5v5h-2" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        ) : (
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <rect x="2" y="2" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className="dc-winbtn dc-winbtn--close"
        aria-label="关闭"
        onClick={() => void window.api.system.close()}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1" />
        </svg>
      </button>
    </div>
  );
}
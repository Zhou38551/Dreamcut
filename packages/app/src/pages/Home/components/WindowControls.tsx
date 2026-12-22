// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, useState } from 'react';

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

  // macOS 用系统红绿灯，不画自定义按钮
  if (platform === null || platform === 'darwin') return null;

  return (
    <div className="home__windowctl">
      <button
        type="button"
        className="home__winbtn"
        aria-label="最小化"
        onClick={() => void window.api.system.minimize()}
      >
        &#x2013;
      </button>
      <button
        type="button"
        className="home__winbtn"
        aria-label={maximized ? '还原' : '最大化'}
        onClick={async () => setMaximized(await window.api.system.maximize())}
      >
        {maximized ? '❐' : '□'}
      </button>
      <button
        type="button"
        className="home__winbtn is-close"
        aria-label="关闭"
        onClick={() => void window.api.system.close()}
      >
        ✕
      </button>
    </div>
  );
}
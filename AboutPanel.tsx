// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

const REPO_URL = 'https://github.com/Zhou38551/Dreamcut';

export function AboutPanel({ version }: { version: string }) {
  return (
    <div className="settings-section">
      <h3>关于 DreamCut</h3>
      <p>版本 {version}</p>
      <p>基于 GPL-3.0 协议开源</p>
      <button onClick={() => window.api.system.openExternal(REPO_URL)}>
        查看源代码
      </button>
    </div>
  );
}
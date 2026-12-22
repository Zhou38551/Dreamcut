// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

const ISSUE_PAGE = 'https://github.com/Zhou38551/Dreamcut/issues/new/choose';

export function FeedbackPanel() {
  return (
    <div className="settings-section">
      <h3>反馈问题</h3>
      <p>遇到 Bug 或有功能建议，欢迎在 GitHub 上提交。</p>
      <button onClick={() => window.api.system.openExternal(ISSUE_PAGE)}>
        前往 GitHub 提交
      </button>
    </div>
  );
}
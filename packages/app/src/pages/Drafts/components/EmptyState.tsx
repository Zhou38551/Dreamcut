// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { Button } from '@dreamcut/ui';

export interface EmptyStateProps {
  /** 是搜索或筛选导致的空，还是真的没有草稿 */
  searching: boolean;
  onCreate: () => void;
  onClear: () => void;
}

export function EmptyState({ searching, onCreate, onClear }: EmptyStateProps) {
  return (
    <div className="drafts__empty">
      <svg
        className="drafts__empty-art"
        width="96"
        height="72"
        viewBox="0 0 96 72"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="8"
          y="14"
          width="80"
          height="50"
          rx="6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <rect x="16" y="22" width="26" height="16" rx="3" fill="currentColor" opacity="0.18" />
        <rect x="46" y="22" width="34" height="16" rx="3" fill="currentColor" opacity="0.1" />
        <rect x="16" y="42" width="64" height="14" rx="3" fill="currentColor" opacity="0.08" />
      </svg>

      <h2 className="drafts__empty-title">
        {searching ? '没有匹配的草稿' : '还没有草稿'}
      </h2>
      <p className="drafts__empty-desc">
        {searching
          ? '试试换个关键词，或切换上方筛选条件。'
          : '新建一个视频或图片草稿，导入素材后就能开始剪辑。'}
      </p>

      <div className="drafts__empty-actions">
        {searching ? (
          <Button variant="secondary" size="sm" onClick={onClear}>
            清除筛选
          </Button>
        ) : null}
        <Button variant="primary" size="sm" onClick={onCreate}>
          新建草稿
        </Button>
      </div>
    </div>
  );
}
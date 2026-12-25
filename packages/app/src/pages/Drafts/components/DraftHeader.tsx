// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { Button, IconButton, Tooltip } from '@dreamcut/ui';
import { WindowControls } from '../../../components/layout/WindowControls';
import type { DraftView } from '../index';

export interface DraftHeaderProps {
  count: number;
  keyword: string;
  onKeywordChange: (value: string) => void;
  view: DraftView;
  onViewChange: (view: DraftView) => void;
  onBack: () => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export function DraftHeader({
  count,
  keyword,
  onKeywordChange,
  view,
  onViewChange,
  onBack,
  onCreate,
  onRefresh,
}: DraftHeaderProps) {
  return (
    <>
      <header className="drafts__header">
        <IconButton
          className="drafts__back"
          label="返回开始界面"
          size="sm"
          icon={
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 6l-6 6 6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          onClick={onBack}
        />

        <div className="drafts__heading">
          <h1 className="drafts__title">草稿</h1>
          <span className="drafts__count">{count} 个</span>
        </div>

        <span className="drafts__spacer" />

        <Tooltip content="重新读取草稿列表">
          <IconButton
            label="刷新"
            size="sm"
            showTip={false}
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
            onClick={onRefresh}
          />
        </Tooltip>

        <WindowControls />
      </header>

      <div className="drafts__toolbar">
        <div className="drafts__search">
          <span className="drafts__search-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M16 16l4 4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <input
            type="text"
            value={keyword}
            placeholder="搜索草稿名称"
            aria-label="搜索草稿名称"
            spellCheck={false}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
        </div>

        <span className="drafts__spacer" />

        <div className="drafts__views" role="group" aria-label="视图切换">
          <button
            type="button"
            className="drafts__viewbtn"
            data-active={view === 'grid'}
            aria-label="网格视图"
            onClick={() => onViewChange('grid')}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="1.5" />
              <rect x="13" y="3" width="8" height="8" rx="1.5" />
              <rect x="3" y="13" width="8" height="8" rx="1.5" />
              <rect x="13" y="13" width="8" height="8" rx="1.5" />
            </svg>
          </button>
          <button
            type="button"
            className="drafts__viewbtn"
            data-active={view === 'list'}
            aria-label="列表视图"
            onClick={() => onViewChange('list')}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="4" width="18" height="3" rx="1.5" />
              <rect x="3" y="10.5" width="18" height="3" rx="1.5" />
              <rect x="3" y="17" width="18" height="3" rx="1.5" />
            </svg>
          </button>
        </div>

        <Button variant="primary" size="sm" onClick={onCreate}>
          新建草稿
        </Button>
      </div>
    </>
  );
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useState } from 'react';
import type { ProjectSummary } from '../../../../electron/ipc/types';
import { formatDuration, formatRelativeTime } from '../../../utils/format';
import { toFileUrl } from '../../../utils/fileUrl';
import { DraftTypeIcon, MoreIcon } from './icons';

export interface DraftListProps {
  drafts: ProjectSummary[];
  onOpen: (draft: ProjectSummary) => void;
  onMenu: (draft: ProjectSummary, x: number, y: number) => void;
}

/** 列表视图：缩略图 / 名称 / 类型 / 时长 / 更新时间 / 更多 */
export function DraftList({ drafts, onOpen, onMenu }: DraftListProps) {
  return (
    <div className="draft-list">
      {drafts.map((draft) => (
        <DraftRow
          key={draft.id}
          draft={draft}
          onOpen={onOpen}
          onMenu={onMenu}
        />
      ))}
    </div>
  );
}

interface DraftRowProps {
  draft: ProjectSummary;
  onOpen: (draft: ProjectSummary) => void;
  onMenu: (draft: ProjectSummary, x: number, y: number) => void;
}

function DraftRow({ draft, onOpen, onMenu }: DraftRowProps) {
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = Boolean(draft.cover) && !coverFailed;

  const openMenuAt = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    onMenu(draft, rect.right, rect.bottom + 4);
  };

  return (
    <div
      className="draft-row"
      role="button"
      tabIndex={0}
      title={draft.name}
      onClick={() => onOpen(draft)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(draft);
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(draft, e.clientX, e.clientY);
      }}
    >
      <div className="draft-row__thumb">
        {showCover ? (
          <img
            src={toFileUrl(draft.cover ?? '')}
            alt=""
            draggable={false}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <DraftTypeIcon type={draft.type} size={18} />
        )}
      </div>

      <span className="draft-row__name">{draft.name}</span>

      <span className="draft-row__type">
        {draft.type === 'video' ? '视频' : '图片'}
      </span>

      <span className="draft-row__dur">{formatDuration(draft.duration)}</span>

      <span className="draft-row__time">
        {formatRelativeTime(draft.updatedAt)}
      </span>

      <button
        type="button"
        className="draft-row__more"
        aria-label="更多操作"
        onClick={(e) => {
          e.stopPropagation();
          openMenuAt(e.currentTarget);
        }}
      >
        <MoreIcon />
      </button>
    </div>
  );
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useState } from 'react';
import type { ProjectSummary } from '../../../../electron/ipc/types';
import { formatDuration, formatRelativeTime } from '../../../utils/format';
import { toFileUrl } from '../../../utils/fileUrl';
import { DraftTypeIcon, MoreIcon } from './icons';

export interface DraftCardProps {
  draft: ProjectSummary;
  onOpen: (draft: ProjectSummary) => void;
  onMenu: (draft: ProjectSummary, x: number, y: number) => void;
}

export function DraftCard({ draft, onOpen, onMenu }: DraftCardProps) {
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = Boolean(draft.cover) && !coverFailed;
  const duration = formatDuration(draft.duration);

  return (
    <button
      type="button"
      className="draft-card"
      title={draft.name}
      onClick={() => onOpen(draft)}
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(draft, e.clientX, e.clientY);
      }}
    >
      <div className="draft-card__cover">
        {showCover ? (
          <img
            src={toFileUrl(draft.cover ?? '')}
            alt=""
            draggable={false}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <DraftTypeIcon type={draft.type} size={28} />
        )}

        <span className="draft-card__type">
          <DraftTypeIcon type={draft.type} size={10} />
          {draft.type === 'video' ? '视频' : '图片'}
        </span>

        {duration ? (
          <span className="draft-card__duration">{duration}</span>
        ) : null}

        <span
          className="draft-card__more"
          role="button"
          tabIndex={0}
          aria-label="更多操作"
          onClick={(e) => {
            e.stopPropagation();
            const rect = e.currentTarget.getBoundingClientRect();
            onMenu(draft, rect.right, rect.bottom + 4);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              onMenu(draft, rect.right, rect.bottom + 4);
            }
          }}
        >
          <MoreIcon />
        </span>
      </div>

      <div className="draft-card__body">
        <h3 className="draft-card__name">{draft.name}</h3>
        <p className="draft-card__meta">
          <span>编辑于 {formatRelativeTime(draft.updatedAt)}</span>
        </p>
      </div>
    </button>
  );
}
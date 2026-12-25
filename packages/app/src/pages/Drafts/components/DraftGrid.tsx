// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ProjectSummary } from '../../../../electron/ipc/types';
import { DraftCard } from './DraftCard';

export interface DraftGridProps {
  drafts: ProjectSummary[];
  onOpen: (draft: ProjectSummary) => void;
  onMenu: (draft: ProjectSummary, x: number, y: number) => void;
}

export function DraftGrid({ drafts, onOpen, onMenu }: DraftGridProps) {
  return (
    <div className="draft-grid">
      {drafts.map((draft) => (
        <DraftCard
          key={draft.id}
          draft={draft}
          onOpen={onOpen}
          onMenu={onMenu}
        />
      ))}
    </div>
  );
}
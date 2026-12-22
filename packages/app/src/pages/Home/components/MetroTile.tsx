// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ReactNode } from 'react';

export interface MetroTileProps {
  title: string;
  subtitle?: string;
  /** 底部弱提示文案 */
  hint?: string;
  /** 右上角角标 */
  badge?: string;
  icon?: ReactNode;
  /** 高亮强调（主磁贴） */
  emphasis?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function MetroTile({
  title,
  subtitle,
  hint,
  badge,
  icon,
  emphasis = false,
  onClick,
  ariaLabel,
}: MetroTileProps) {
  const content = (
    <>
      <div className="metro-tile__top">
        {icon}
        {badge ? <span className="metro-tile__badge">{badge}</span> : null}
      </div>
      <div className="metro-tile__foot">
        <h3 className="metro-tile__title">{title}</h3>
        {subtitle ? <p className="metro-tile__subtitle">{subtitle}</p> : null}
      </div>
      {hint ? <span className="metro-tile__hint">{hint}</span> : null}
    </>
  );

  const emphasisAttr = emphasis ? 'true' : 'false';

  if (!onClick) {
    return (
      <div className="metro-tile" data-emphasis={emphasisAttr}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="metro-tile"
      data-emphasis={emphasisAttr}
      aria-label={ariaLabel ?? title}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
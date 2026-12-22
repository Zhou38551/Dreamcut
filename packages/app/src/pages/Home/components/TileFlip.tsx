// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useState, type ReactNode } from 'react';

export interface TileFlipProps {
  front: ReactNode;
  back: ReactNode;
  /** hover：悬停翻面；click：点击翻面（触屏设备用） */
  trigger?: 'hover' | 'click';
  className?: string;
}

export function TileFlip({
  front,
  back,
  trigger = 'hover',
  className = '',
}: TileFlipProps) {
  const [flipped, setFlipped] = useState(false);
  const isHover = trigger === 'hover';

  return (
    <div
      className={`tile ${className}`.trim()}
      data-flipped={!isHover && flipped}
      onMouseEnter={isHover ? () => setFlipped(true) : undefined}
      onMouseLeave={isHover ? () => setFlipped(false) : undefined}
      onClick={isHover ? undefined : () => setFlipped((v) => !v)}
    >
      <div className="tile__inner">
        <div className="tile__face tile__face--front">{front}</div>
        <div className="tile__face tile__face--back">{back}</div>
      </div>
    </div>
  );
}
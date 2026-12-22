// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useRef, useState, type ReactNode } from 'react';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: TooltipPlacement;
  /** 显示延迟毫秒，默认 400 */
  delay?: number;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 400,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const onEnter = useCallback(() => {
    clear();
    timer.current = window.setTimeout(() => setVisible(true), delay);
  }, [clear, delay]);

  const onLeave = useCallback(() => {
    clear();
    setVisible(false);
  }, [clear]);

  return (
    <span
      className="dc-tooltip-wrap"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onMouseDown={onLeave}
    >
      {children}
      {visible && content ? (
        <span className="dc-tooltip" data-placement={placement} role="tooltip">
          {content}
        </span>
      ) : null}
    </span>
  );
}
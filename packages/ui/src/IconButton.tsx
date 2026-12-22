// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Tooltip } from './Tooltip';

export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 无障碍标签，同时用作 tooltip 文案 */
  label: string;
  icon: ReactNode;
  size?: IconButtonSize;
  /** 选中/激活态，用于开关类工具栏按钮 */
  active?: boolean;
  /** 是否显示悬停提示，默认显示 */
  showTip?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      label,
      icon,
      size = 'md',
      active = false,
      showTip = true,
      className = '',
      ...rest
    },
    ref,
  ) {
    const button = (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={showTip ? undefined : label}
        data-active={active}
        className={['dc-iconbtn', `dc-iconbtn--${size}`, className]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {icon}
      </button>
    );

    return showTip ? <Tooltip content={label}>{button}</Tooltip> : button;
  },
);
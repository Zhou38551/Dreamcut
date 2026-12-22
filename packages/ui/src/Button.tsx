// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 左侧图标 */
  icon?: ReactNode;
  /** 加载态：禁用点击并显示转圈 */
  loading?: boolean;
  /** 占满父容器宽度 */
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'secondary',
      size = 'md',
      icon,
      loading = false,
      block = false,
      children,
      className = '',
      disabled,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const classes = [
      'dc-btn',
      `dc-btn--${variant}`,
      `dc-btn--${size}`,
      block ? 'dc-btn--block' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        disabled={disabled || loading}
        {...rest}
      >
        {loading ? (
          <span className="dc-btn__spinner" />
        ) : icon ? (
          <span className="dc-btn__icon">{icon}</span>
        ) : null}
        {children ? <span>{children}</span> : null}
      </button>
    );
  },
);
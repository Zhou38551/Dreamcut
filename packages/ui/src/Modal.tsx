// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** 像素宽度，默认 480 */
  width?: number;
  /** 点遮罩是否关闭，默认 true */
  closeOnBackdrop?: boolean;
  /** 是否显示右上角关闭按钮，默认 true */
  showClose?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 480,
  closeOnBackdrop = true,
  showClose = true,
}: ModalProps) {
  // Esc 关闭
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="dc-modal-overlay"
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="dc-modal"
        role="dialog"
        aria-modal="true"
        style={{ width }}
      >
        {(title || showClose) && (
          <div className="dc-modal__head">
            <h2 className="dc-modal__title">{title}</h2>
            {showClose && (
              <button
                type="button"
                className="dc-iconbtn dc-iconbtn--sm"
                aria-label="关闭"
                onClick={onClose}
              >
                ✕
              </button>
            )}
          </div>
        )}

        <div className="dc-modal__body">{children}</div>

        {footer ? <div className="dc-modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
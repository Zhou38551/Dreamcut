// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ReactNode } from 'react';

/* ────────── 分区容器 ────────── */

export function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: ReactNode;
}) {
  return (
    <section className="set-section">
      <header className="set-section__head">
        <h2 className="set-section__title">{title}</h2>
        {desc && <p className="set-section__desc">{desc}</p>}
      </header>
      <div className="set-card">{children}</div>
    </section>
  );
}

/* ────────── 单行设置 ────────── */

export function SettingRow({
  label,
  desc,
  children,
  stack,
}: {
  label: string;
  desc?: string;
  children?: ReactNode;
  /** 控件换行显示（用于路径、按钮组等宽控件） */
  stack?: boolean;
}) {
  return (
    <div className="set-row" data-stack={stack ? 'true' : 'false'}>
      <div className="set-row__main">
        <span className="set-row__label">{label}</span>
        {desc && <span className="set-row__desc">{desc}</span>}
      </div>
      {children && <div className="set-row__control">{children}</div>}
    </div>
  );
}

/* ────────── 开关 ────────── */

export function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="toggle"
      data-on={checked ? 'true' : 'false'}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle__thumb" />
    </button>
  );
}

/* ────────── 分段选择 ────────── */

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          role="tab"
          aria-selected={opt.value === value}
          className="segmented__item"
          data-active={opt.value === value ? 'true' : 'false'}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ────────── 主题色色块 ────────── */

const ACCENTS: { value: string; label: string }[] = [
  { value: 'blue', label: '蓝' },
  { value: 'violet', label: '紫' },
  { value: 'green', label: '绿' },
  { value: 'orange', label: '橙' },
  { value: 'pink', label: '粉' },
  { value: 'gray', label: '灰' },
];

export function AccentPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="accent-picker">
      {ACCENTS.map((a) => (
        <button
          key={a.value}
          type="button"
          className="accent-swatch"
          data-accent={a.value}
          data-active={a.value === value ? 'true' : 'false'}
          aria-label={`主题色 ${a.label}`}
          title={a.label}
          onClick={() => onChange(a.value)}
        />
      ))}
    </div>
  );
}

/* ────────── 路径展示 ────────── */

export function PathField({
  value,
  onOpen,
  placeholder = '未获取',
}: {
  value: string | null;
  onOpen?: () => void;
  placeholder?: string;
}) {
  return (
    <div className="path-field">
      <code className="path-field__value" title={value ?? undefined}>
        {value ?? placeholder}
      </code>
      {onOpen && (
        <button
          type="button"
          className="path-field__btn"
          disabled={!value}
          onClick={onOpen}
        >
          打开
        </button>
      )}
    </div>
  );
}

/* ────────── 弹窗 ────────── */

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__panel" onClick={(e) => e.stopPropagation()}>
        <header className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <button
            type="button"
            className="modal__close"
            aria-label="关闭"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}
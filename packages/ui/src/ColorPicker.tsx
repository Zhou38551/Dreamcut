// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect, useState } from 'react';

const DEFAULT_PALETTE = [
  '#000000', '#ffffff', '#ff4d4f', '#ff6b35', '#f59e0b',
  '#22c55e', '#2ec4b6', '#4a9eff', '#8b5cf6', '#ec4899',
];

export interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  palette?: string[];
  disabled?: boolean;
  className?: string;
}

/** 统一为 #RRGGBB 大写；非法输入返回 null */
function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    const [r, g, b] = raw;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
}

export function ColorPicker({
  value,
  onChange,
  palette = DEFAULT_PALETTE,
  disabled = false,
  className = '',
}: ColorPickerProps) {
  const [text, setText] = useState(value.toUpperCase());

  useEffect(() => {
    setText(value.toUpperCase());
  }, [value]);

  const commitText = (raw: string) => {
    const hex = normalizeHex(raw);
    if (hex) onChange(hex);
    else setText(value.toUpperCase());
  };

  return (
    <div className={`dc-color ${className}`}>
      <div className="dc-color__head">
        <div
          className="dc-color__swatch"
          style={{ background: value }}
        >
          <input
            type="color"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
          />
        </div>
        <input
          className="dc-color__hex"
          value={text}
          disabled={disabled}
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
          onBlur={(e) => commitText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText((e.target as HTMLInputElement).value);
          }}
        />
      </div>

      <div className="dc-color__palette">
        {palette.map((color) => (
          <button
            key={color}
            type="button"
            className="dc-color__dot"
            aria-label={color}
            data-selected={color.toUpperCase() === value.toUpperCase()}
            style={{ background: color }}
            disabled={disabled}
            onClick={() => onChange(color.toUpperCase())}
          />
        ))}
      </div>
    </div>
  );
}
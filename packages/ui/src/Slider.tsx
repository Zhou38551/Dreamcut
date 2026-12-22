// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { CSSProperties } from 'react';

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  /** 松手时触发，用于提交到撤销栈，避免拖动过程产生上百条历史记录 */
  onCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** 右侧显示数值 */
  showValue?: boolean;
  /** 数值格式化，如音量显示为百分比 */
  formatValue?: (value: number) => string;
  className?: string;
}

export function Slider({
  value,
  onChange,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = false,
  formatValue,
  className = '',
}: SliderProps) {
  const clamped = Math.min(max, Math.max(min, value));
  const percent = max === min ? 0 : ((clamped - min) / (max - min)) * 100;
  const fillVar = { '--dc-slider-fill': `${percent}%` } as unknown as CSSProperties;

  const input = (
    <input
      className="dc-slider"
      type="range"
      min={min}
      max={max}
      step={step}
      value={clamped}
      disabled={disabled}
      style={fillVar}
      onChange={(e) => onChange(Number(e.target.value))}
      onPointerUp={() => onCommit?.(clamped)}
      onKeyUp={() => onCommit?.(clamped)}
    />
  );

  if (!showValue) {
    return <div className={`dc-slider-row ${className}`}>{input}</div>;
  }

  const text = formatValue
    ? formatValue(clamped)
    : String(Number(clamped.toFixed(2)));

  return (
    <div className={`dc-slider-row ${className}`}>
      {input}
      <span className="dc-slider-value">{text}</span>
    </div>
  );
}
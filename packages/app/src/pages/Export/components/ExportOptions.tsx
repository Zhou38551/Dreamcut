// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ExportPreset, FrameRate, Resolution } from '../../../../electron/ipc/types';
import type { ExportForm } from '../types';

const RESOLUTIONS: { value: Resolution; label: string; hint: string }[] = [
  { value: '720p', label: '720p', hint: '1280×720' },
  { value: '1080p', label: '1080p', hint: '1920×1080' },
  { value: '4k', label: '4K', hint: '3840×2160' },
];

const FPS: FrameRate[] = [24, 25, 30, 50, 60];

const PRESETS: { value: ExportPreset; label: string; hint: string }[] = [
  { value: 'fast', label: '快速', hint: '文件更小，速度快' },
  { value: 'balanced', label: '均衡', hint: '速度与画质兼顾' },
  { value: 'quality', label: '高质量', hint: '画质优先，体积更大' },
];

export function ExportOptions({
  form,
  patch,
  onPickDir,
  disabled,
}: {
  form: ExportForm;
  patch: (next: Partial<ExportForm>) => void;
  onPickDir: () => void;
  disabled: boolean;
}) {
  return (
    <div className="ex-options">
      {/* 文件名 */}
      <label className="ex-field">
        <span className="ex-field__label">文件名</span>
        <div className="ex-field__row">
          <input
            className="ex-field__input"
            type="text"
            maxLength={80}
            value={form.fileName}
            disabled={disabled}
            onChange={(e) => patch({ fileName: e.target.value })}
          />
          <span className="ex-field__ext">.mp4</span>
        </div>
      </label>

      {/* 输出目录 */}
      <div className="ex-field">
        <span className="ex-field__label">输出目录</span>
        <div className="ex-field__row">
          <input
            className="ex-field__input ex-field__input--mono"
            type="text"
            value={form.outputDir}
            placeholder="选择或输入目录"
            disabled={disabled}
            onChange={(e) => patch({ outputDir: e.target.value })}
          />
          <button
            type="button"
            className="ex-field__btn"
            disabled={disabled}
            onClick={onPickDir}
          >
            选择
          </button>
        </div>
      </div>

      {/* 分辨率 */}
      <div className="ex-field">
        <span className="ex-field__label">分辨率</span>
        <div className="ex-chips">
          {RESOLUTIONS.map((r) => (
            <button
              key={r.value}
              type="button"
              className="ex-chip"
              data-active={form.resolution === r.value ? 'true' : 'false'}
              disabled={disabled}
              title={r.hint}
              onClick={() => patch({ resolution: r.value })}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 帧率 */}
      <div className="ex-field">
        <span className="ex-field__label">帧率</span>
        <div className="ex-chips">
          {FPS.map((f) => (
            <button
              key={f}
              type="button"
              className="ex-chip"
              data-active={form.fps === f ? 'true' : 'false'}
              disabled={disabled}
              onClick={() => patch({ fps: f })}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* 质量 */}
      <div className="ex-field">
        <span className="ex-field__label">质量</span>
        <div className="ex-presets">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              type="button"
              className="ex-preset"
              data-active={form.preset === p.value ? 'true' : 'false'}
              disabled={disabled}
              onClick={() => patch({ preset: p.value })}
            >
              <span className="ex-preset__label">{p.label}</span>
              <span className="ex-preset__hint">{p.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 硬件加速 */}
      <label className="ex-switch">
        <input
          type="checkbox"
          checked={form.hardwareAcceleration}
          disabled={disabled}
          onChange={(e) => patch({ hardwareAcceleration: e.target.checked })}
        />
        <span className="ex-switch__track" aria-hidden="true">
          <i />
        </span>
        <span className="ex-switch__text">
          <span className="ex-switch__title">硬件加速编码</span>
          <span className="ex-switch__desc">
            使用 GPU 编码加速；出现花屏或产物异常时请关闭
          </span>
        </span>
      </label>
    </div>
  );
}
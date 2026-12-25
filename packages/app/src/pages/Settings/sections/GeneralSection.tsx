// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import {
  AccentPicker,
  Section,
  SegmentedControl,
  SettingRow,
  Toggle,
} from '../components/controls';
import type { SectionProps } from '../types';

export function GeneralSection({ settings, update }: SectionProps) {
  return (
    <Section title="通用" desc="外观与交互偏好，修改后立即生效">
      <SettingRow label="主题" desc="跟随系统会随系统外观自动切换">
        <SegmentedControl
          value={settings.theme}
          options={[
            { value: 'system' as const, label: '跟随系统' },
            { value: 'dark' as const, label: '深色' },
            { value: 'light' as const, label: '浅色' },
          ]}
          onChange={(v) => void update({ theme: v })}
        />
      </SettingRow>

      <SettingRow label="主题色" desc="影响按钮、选中态与高亮">
        <AccentPicker
          value={settings.accentColor}
          onChange={(v) => void update({ accentColor: v as never })}
        />
      </SettingRow>

      <SettingRow label="界面缩放" desc="适合高分屏或小屏幕">
        <SegmentedControl
          value={settings.uiScale}
          options={[
            { value: 0.875, label: '紧凑' },
            { value: 1, label: '标准' },
            { value: 1.125, label: '较大' },
            { value: 1.25, label: '特大' },
          ]}
          onChange={(v) => void update({ uiScale: v })}
        />
      </SettingRow>

      <SettingRow label="界面动效" desc="关闭后磁贴翻转、过渡动画会直接切换">
        <Toggle
          label="界面动效"
          checked={settings.animations}
          onChange={(v) => void update({ animations: v })}
        />
      </SettingRow>
    </Section>
  );
}
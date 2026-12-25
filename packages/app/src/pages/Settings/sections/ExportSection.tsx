// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { Section, SegmentedControl, SettingRow, Toggle } from '../components/controls';
import type { SectionProps } from '../types';

export function ExportSection({ settings, update }: SectionProps) {
  return (
    <Section title="导出默认值" desc="新建草稿与快速导出时使用，可在每次导出时临时改动">
      <SettingRow label="默认分辨率">
        <SegmentedControl
          value={settings.defaultResolution}
          options={[
            { value: '720p' as const, label: '720p' },
            { value: '1080p' as const, label: '1080p' },
            { value: '4k' as const, label: '4K' },
          ]}
          onChange={(v) => void update({ defaultResolution: v })}
        />
      </SettingRow>

      <SettingRow label="默认帧率">
        <SegmentedControl
          value={settings.defaultFps}
          options={[
            { value: 24, label: '24' },
            { value: 25, label: '25' },
            { value: 30, label: '30' },
            { value: 50, label: '50' },
            { value: 60, label: '60' },
          ]}
          onChange={(v) => void update({ defaultFps: v })}
        />
      </SettingRow>

      <SettingRow
        label="硬件加速编码"
        desc="使用 GPU 编码提升速度；出现花屏或产物异常时可关闭"
      >
        <Toggle
          label="硬件加速编码"
          checked={settings.hardwareAcceleration}
          onChange={(v) => void update({ hardwareAcceleration: v })}
        />
      </SettingRow>
    </Section>
  );
}
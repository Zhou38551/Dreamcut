// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ProjectType } from '../../../../electron/ipc/types';
import { FilmIcon, ImageIcon } from './icons';

const OPTIONS = [
  {
    value: 'video' as const,
    label: '视频草稿',
    desc: '多轨道时间轴，可叠加画面、音频与字幕',
    icon: <FilmIcon size={20} />,
  },
  {
    value: 'image' as const,
    label: '图片草稿',
    desc: '单图编辑，适合封面、海报与图文',
    icon: <ImageIcon size={20} />,
  },
];

export function TypePicker({
  value,
  onChange,
  locked,
}: {
  value: ProjectType;
  onChange: (type: ProjectType) => boolean;
  /** 已有素材落盘后不可再改类型 */
  locked: boolean;
}) {
  return (
    <div className="type-picker">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="type-card"
          data-active={opt.value === value ? 'true' : 'false'}
          disabled={locked && opt.value !== value}
          title={locked ? '已导入素材，类型不可更改' : opt.desc}
          onClick={() => onChange(opt.value)}
        >
          <span className="type-card__icon">{opt.icon}</span>
          <span className="type-card__main">
            <span className="type-card__label">{opt.label}</span>
            <span className="type-card__desc">{opt.desc}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
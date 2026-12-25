// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import {
  FilmIcon,
  InfoIcon,
  PaletteIcon,
  UploadIcon,
} from './icons';

export type SettingsTab = 'general' | 'media' | 'export' | 'about';

const GROUPS: {
  label: string;
  items: { id: SettingsTab; label: string; icon: JSX.Element }[];
}[] = [
  {
    label: '偏好',
    items: [
      { id: 'general', label: '通用', icon: <PaletteIcon /> },
      { id: 'media', label: '素材与缓存', icon: <FilmIcon /> },
      { id: 'export', label: '导出', icon: <UploadIcon /> },
    ],
  },
  {
    label: '其他',
    items: [{ id: 'about', label: '关于与反馈', icon: <InfoIcon /> }],
  },
];

export function SettingsNav({
  active,
  onChange,
}: {
  active: SettingsTab;
  onChange: (tab: SettingsTab) => void;
}) {
  return (
    <nav className="settings-nav" aria-label="设置分类">
      {GROUPS.map((group) => (
        <div key={group.label} className="settings-nav__group">
          <span className="settings-nav__label">{group.label}</span>
          {group.items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="settings-nav__item"
              data-active={item.id === active ? 'true' : 'false'}
              onClick={() => onChange(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}
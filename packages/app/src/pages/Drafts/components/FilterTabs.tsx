// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type DraftFilter = 'all' | 'video' | 'image';

export interface FilterTabsProps {
  value: DraftFilter;
  counts: { all: number; video: number; image: number };
  onChange: (value: DraftFilter) => void;
}

const TABS: { value: DraftFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'video', label: '视频' },
  { value: 'image', label: '图片' },
];

export function FilterTabs({ value, counts, onChange }: FilterTabsProps) {
  return (
    <div className="filter-tabs" role="tablist" aria-label="草稿类型筛选">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          data-active={value === tab.value}
          className="filter-tabs__item"
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          <span className="filter-tabs__num">{counts[tab.value]}</span>
        </button>
      ))}
    </div>
  );
}
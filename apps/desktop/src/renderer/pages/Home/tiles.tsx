import type { TileColor, TileSize } from '@dreamcut/ui';

export interface TileDef {
  key: string;
  label: string;
  size: TileSize;
  color: TileColor;
  route?: string;
  action?: 'openDrafts' | 'openSettings' | 'createVideo' | 'createImage' | 'back';
  badgeKey?: 'draftCount';
  icon: 'play' | 'folder' | 'gear' | 'video' | 'image' | 'back';
}

/** 一级：开始 / 草稿 / 设置 */
export const HOME_TILES: TileDef[] = [
  { key: 'start', label: '开始', size: 'wide', color: 'cyan', action: 'createVideo', icon: 'play' },
  { key: 'drafts', label: '草稿', size: 'medium', color: 'magenta', action: 'openDrafts', badgeKey: 'draftCount', icon: 'folder' },
  { key: 'settings', label: '设置', size: 'small', color: 'lime', action: 'openSettings', icon: 'gear' },
];

/** 二级：开始 → 创建视频 / 创建图片 */
export const START_TILES: TileDef[] = [
  { key: 'video', label: '创建视频草稿', size: 'medium', color: 'cobalt', action: 'createVideo', icon: 'video' },
  { key: 'image', label: '创建图片草稿', size: 'medium', color: 'mango', action: 'createImage', icon: 'image' },
];
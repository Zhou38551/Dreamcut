export type DraftKind = 'video' | 'image';

export type TrackType = 'video' | 'audio' | 'text' | 'sticker' | 'image';

export type ClipType = 'video' | 'audio' | 'image' | 'text' | 'sticker';

export interface ClipTransform {
  scale: number;
  x: number;
  y: number;
  rotate: number;
  opacity: number;
}

export interface ClipFilter {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
}

export interface DraftClip {
  id: string;
  type: ClipType;
  /** 引用 MediaMeta.id；text/sticker 可为空 */
  mediaId?: string;
  /** 时间轴起点，毫秒 */
  start: number;
  /** 时间轴持续时长，毫秒 */
  duration: number;
  /** 素材内起点，毫秒（trim in） */
  offset: number;
  /** 播放速度，1 为原速 */
  speed: number;
  /** 音量 0~2 */
  volume: number;
  muted: boolean;
  transform: ClipTransform;
  filter: ClipFilter;
  /** text/sticker 内容 */
  content?: string;
  /** text 样式 */
  textStyle?: {
    fontSize: number;
    color: string;
    bold: boolean;
    align: 'left' | 'center' | 'right';
    x: number;
    y: number;
  };
}

export interface DraftTrack {
  id: string;
  type: TrackType;
  name: string;
  muted: boolean;
  locked: boolean;
  hidden: boolean;
  volume: number;
  clips: DraftClip[];
}

export interface DraftCanvas {
  width: number;
  height: number;
  fps: number;
  background: string;
}

export interface DraftFile {
  /** 结构版本 */
  version: 2;
  id: string;
  name: string;
  /** 新增：区分视频/图片草稿 */
  kind: DraftKind;
  canvas: DraftCanvas;
  tracks: DraftTrack[];
  /** 总时长，毫秒，由 tracks 推导但落盘保存便于列表展示 */
  duration: number;
  createdAt: number;
  updatedAt: number;
  /** 封面相对路径，如 cover.png；无封面为 null */
  cover: string | null;
}

/** 旧版草稿（v1），仅用于迁移 */
export interface LegacyDraftFile {
  version?: number;
  id: string;
  name?: string;
  width?: number;
  height?: number;
  fps?: number;
  tracks?: unknown[];
  clips?: unknown[];
  duration?: number;
  createdAt?: number;
  updatedAt?: number;
  cover?: string | null;
  [key: string]: unknown;
}
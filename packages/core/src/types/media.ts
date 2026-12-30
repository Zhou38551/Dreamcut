export type MediaKind = 'video' | 'audio' | 'image';

export interface MediaMeta {
  id: string;
  kind: MediaKind;
  /** 原始文件名，仅用于展示 */
  name: string;
  /** 绝对路径（桌面）或平台 URI（移动端） */
  path: string;
  /** 字节数 */
  size: number;
  /** 毫秒；图片为 0 */
  duration: number;
  width: number;
  height: number;
  fps?: number;
  /** 采样率，音频/含音轨视频 */
  sampleRate?: number;
  channels?: number;
  /** 导入时间戳，毫秒 */
  importedAt: number;
}

export interface MediaLibrary {
  version: 1;
  items: MediaMeta[];
}
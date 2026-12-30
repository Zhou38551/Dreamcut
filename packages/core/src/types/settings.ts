export type ThemeMode = 'dark' | 'light' | 'system';

export type StartTheme = 'metro';

export interface ExportPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  fps: number;
  videoBitrate: string;
  audioBitrate: string;
  format: 'mp4' | 'mov' | 'gif';
}

export interface AppSettings {
  version: 1;
  theme: ThemeMode;
  startTheme: StartTheme;
  /** 下载/导入媒体保存目录 */
  mediaDir: string;
  /** 草稿根目录 */
  draftDir: string;
  hardwareAccel: boolean;
  defaultPresetId: string;
  language: 'zh-CN' | 'en-US';
}
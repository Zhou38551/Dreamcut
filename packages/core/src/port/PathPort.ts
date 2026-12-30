/**
 * 路径拼接在各平台语义不同（Node 用 / 与 \，Android content:// 用 URI）。
 * core 内不出现 path.join，全部走这里。
 */
export interface PathPort {
  join(...segments: string[]): string;
  dirname(path: string): string;
  basename(path: string, ext?: string): string;
  extname(path: string): string;
  /** 草稿根目录 */
  draftRoot(): Promise<string>;
  /** 媒体下载/导入目录 */
  mediaRoot(): Promise<string>;
  /** 单草稿目录：<draftRoot>/<id>/ */
  draftDir(draftId: string): Promise<string>;
  /** 单草稿 project.json */
  draftFile(draftId: string): Promise<string>;
  /** 单草稿 media/meta.json */
  draftMediaMeta(draftId: string): Promise<string>;
  /** 单草稿 cover.png */
  draftCover(draftId: string): Promise<string>;
  /** 图片草稿的图层数据 */
  draftImageDocument(draftId: string): Promise<string>;
  /** ffmpeg 可执行文件路径；移动端返回空串 */
  ffmpegBin(): Promise<string>;
}
import { join, dirname, basename, extname } from 'node:path';
import { homedir } from 'node:os';
import type { PathPort } from '@dreamcut/core';
import { resolveFfmpeg } from '../ffmpeg/resolveFfmpeg';

/**
 * 文档/DreamCut/drafts/<id>/
 * project.json、media/meta.json、cover.png
 */
export class DesktopPathPort implements PathPort {
  private cachedFfmpeg: string | null = null;

  join(...segments: string[]): string {
    return join(...segments);
  }

  dirname(path: string): string {
    return dirname(path);
  }

  basename(path: string, ext?: string): string {
    return basename(path, ext);
  }

  extname(path: string): string {
    return extname(path);
  }

  async draftRoot(): Promise<string> {
    return join(homedir(), 'Documents', 'DreamCut', 'drafts');
  }

  async mediaRoot(): Promise<string> {
    return join(homedir(), 'Downloads', 'DreamCut', 'media');
  }

  async draftDir(draftId: string): Promise<string> {
    return join(await this.draftRoot(), draftId);
  }

  async draftFile(draftId: string): Promise<string> {
    return join(await this.draftDir(draftId), 'project.json');
  }

  async draftMediaMeta(draftId: string): Promise<string> {
    return join(await this.draftDir(draftId), 'media', 'meta.json');
  }

  async draftCover(draftId: string): Promise<string> {
    return join(await this.draftDir(draftId), 'cover.png');
  }

  async draftImageDocument(draftId: string): Promise<string> {
    return join(await this.draftDir(draftId), 'image.json');
  }

  async ffmpegBin(): Promise<string> {
    if (this.cachedFfmpeg) return this.cachedFfmpeg;
    const resolved = await resolveFfmpeg();
    this.cachedFfmpeg = resolved;
    return resolved;
  }
}
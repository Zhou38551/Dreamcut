import type { DraftFile, DraftKind, DraftTrack } from '../types/draft';
import { createEmptyDraft } from './normalize';

export interface CreateDraftOptions {
  id: string;
  name?: string;
  kind: DraftKind;
  width?: number;
  height?: number;
  fps?: number;
}

function trackTemplate(type: DraftTrack['type'], index: number): DraftTrack {
  const labels: Record<DraftTrack['type'], string> = {
    video: '主视频',
    audio: '音频',
    text: '文字',
    sticker: '贴纸',
    image: '图片',
  };
  return {
    id: `track-${type}-${index}`,
    type,
    name: labels[type],
    muted: false,
    locked: false,
    hidden: false,
    volume: 1,
    clips: [],
  };
}

export function createDraft(options: CreateDraftOptions): DraftFile {
  const base = createEmptyDraft(options.id);
  const isImage = options.kind === 'image';

  return {
    ...base,
    name: options.name ?? (isImage ? '未命名图片草稿' : '未命名视频草稿'),
    kind: options.kind,
    canvas: {
      width: options.width ?? (isImage ? 1080 : 1920),
      height: options.height ?? (isImage ? 1080 : 1080),
      fps: options.fps ?? (isImage ? 1 : 30),
      background: '#000000',
    },
    tracks: isImage
      ? [trackTemplate('image', 0), trackTemplate('text', 1)]
      : [trackTemplate('video', 0), trackTemplate('audio', 1), trackTemplate('text', 2)],
  };
}
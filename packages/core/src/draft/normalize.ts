import type {
  DraftClip,
  DraftFile,
  DraftKind,
  DraftTrack,
  LegacyDraftFile,
} from '../types/draft';

const DEFAULT_TRANSFORM = {
  scale: 1,
  x: 0,
  y: 0,
  rotate: 0,
  opacity: 1,
};

const DEFAULT_FILTER = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
};

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeClip(raw: unknown, index: number): DraftClip | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = str(r.id, `clip-${index}`);
  const type = str(r.type, 'video');
  if (!['video', 'audio', 'image', 'text', 'sticker'].includes(type)) return null;

  const duration = Math.max(0, num(r.duration, 0));
  const transform = (r.transform ?? {}) as Record<string, unknown>;
  const filter = (r.filter ?? {}) as Record<string, unknown>;
  const textStyle = r.textStyle as Record<string, unknown> | undefined;

  const clip: DraftClip = {
    id,
    type: type as DraftClip['type'],
    mediaId: typeof r.mediaId === 'string' ? r.mediaId : undefined,
    start: Math.max(0, num(r.start, 0)),
    duration,
    offset: Math.max(0, num(r.offset, 0)),
    speed: num(r.speed, 1) || 1,
    volume: num(r.volume, 1),
    muted: bool(r.muted, false),
    transform: {
      scale: num(transform.scale, DEFAULT_TRANSFORM.scale),
      x: num(transform.x, DEFAULT_TRANSFORM.x),
      y: num(transform.y, DEFAULT_TRANSFORM.y),
      rotate: num(transform.rotate, DEFAULT_TRANSFORM.rotate),
      opacity: num(transform.opacity, DEFAULT_TRANSFORM.opacity),
    },
    filter: {
      brightness: num(filter.brightness, DEFAULT_FILTER.brightness),
      contrast: num(filter.contrast, DEFAULT_FILTER.contrast),
      saturation: num(filter.saturation, DEFAULT_FILTER.saturation),
      hue: num(filter.hue, DEFAULT_FILTER.hue),
    },
  };

  if (typeof r.content === 'string') clip.content = r.content;
  if (textStyle) {
    clip.textStyle = {
      fontSize: num(textStyle.fontSize, 48),
      color: str(textStyle.color, '#ffffff'),
      bold: bool(textStyle.bold, false),
      align: (str(textStyle.align, 'center') as 'left' | 'center' | 'right'),
      x: num(textStyle.x, 0.5),
      y: num(textStyle.y, 0.5),
    };
  }

  return clip;
}

function normalizeTrack(raw: unknown, index: number): DraftTrack | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const type = str(r.type, 'video');
  if (!['video', 'audio', 'text', 'sticker', 'image'].includes(type)) return null;

  const rawClips = Array.isArray(r.clips) ? r.clips : [];
  const clips = rawClips
    .map((c, i) => normalizeClip(c, i))
    .filter((c): c is DraftClip => c !== null);

  return {
    id: str(r.id, `track-${index}`),
    type: type as DraftTrack['type'],
    name: str(r.name, `${type} ${index + 1}`),
    muted: bool(r.muted, false),
    locked: bool(r.locked, false),
    hidden: bool(r.hidden, false),
    volume: num(r.volume, 1),
    clips,
  };
}

function computeDuration(tracks: DraftTrack[]): number {
  let max = 0;
  for (const track of tracks) {
    for (const clip of track.clips) {
      const end = clip.start + clip.duration;
      if (end > max) max = end;
    }
  }
  return max;
}

function inferKind(tracks: DraftTrack[]): DraftKind {
  return tracks.some((t) => t.type === 'video') ? 'video' : 'image';
}

/**
 * 把任意版本草稿规整为 v2。永不抛错，最坏返回空草稿。
 */
export function normalizeDraft(raw: unknown, fallbackId = 'draft'): DraftFile {
  const now = Date.now();
  if (!raw || typeof raw !== 'object') {
    return createEmptyDraft(fallbackId, now);
  }

  const r = raw as LegacyDraftFile & Record<string, unknown>;

  // v1 → v2：把顶层 clips 包成一条轨道
  let rawTracks: unknown[] = [];
  if (Array.isArray(r.tracks)) {
    rawTracks = r.tracks;
  } else if (Array.isArray(r.clips)) {
    rawTracks = [
      {
        id: 'track-0',
        type: 'video',
        name: 'main',
        clips: r.clips,
      },
    ];
  }

  const tracks = rawTracks
    .map((t, i) => normalizeTrack(t, i))
    .filter((t): t is DraftTrack => t !== null);

  const canvasRaw = (r.canvas ?? {}) as Record<string, unknown>;
  const duration = computeDuration(tracks);
  const kindRaw = r.kind;
  const kind: DraftKind =
    kindRaw === 'video' || kindRaw === 'image' ? kindRaw : inferKind(tracks);

  return {
    version: 2,
    id: str(r.id, fallbackId),
    name: str(r.name, '未命名草稿'),
    kind,
    canvas: {
      width: num(canvasRaw.width, num(r.width, 1920)),
      height: num(canvasRaw.height, num(r.height, 1080)),
      fps: num(canvasRaw.fps, num(r.fps, 30)),
      background: str(canvasRaw.background, '#00000
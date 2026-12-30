import type { DraftFile } from '../types/draft';

export interface ValidationIssue {
  level: 'error' | 'warning';
  path: string;
  message: string;
}

export function validateDraft(draft: DraftFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (draft.version !== 2) {
    issues.push({ level: 'error', path: 'version', message: '草稿版本必须为 2' });
  }
  if (!draft.id) {
    issues.push({ level: 'error', path: 'id', message: '缺少草稿 id' });
  }
  if (draft.kind !== 'video' && draft.kind !== 'image') {
    issues.push({ level: 'error', path: 'kind', message: 'kind 必须为 video 或 image' });
  }
  if (draft.canvas.width <= 0 || draft.canvas.height <= 0) {
    issues.push({ level: 'error', path: 'canvas', message: '画布尺寸必须为正数' });
  }
  if (draft.canvas.fps <= 0) {
    issues.push({ level: 'error', path: 'canvas.fps', message: '帧率必须为正数' });
  }

  const trackIds = new Set<string>();
  for (const track of draft.tracks) {
    if (trackIds.has(track.id)) {
      issues.push({
        level: 'error',
        path: `tracks.${track.id}`,
        message: '轨道 id 重复',
      });
    }
    trackIds.add(track.id);

    const clipIds = new Set<string>();
    for (const clip of track.clips) {
      if (clipIds.has(clip.id)) {
        issues.push({
          level: 'error',
          path: `tracks.${track.id}.clips.${clip.id}`,
          message: '片段 id 重复',
        });
      }
      clipIds.add(clip.id);

      if (clip.duration <= 0) {
        issues.push({
          level: 'warning',
          path: `tracks.${track.id}.clips.${clip.id}.duration`,
          message: '片段时长为 0，导出时会被跳过',
        });
      }
      if (clip.type !== 'text' && clip.type !== 'sticker' && !clip.mediaId) {
        issues.push({
          level: 'error',
          path: `tracks.${track.id}.clips.${clip.id}.mediaId`,
          message: '媒体片段缺少 mediaId',
        });
      }
    }
  }

  if (draft.tracks.length === 0) {
    issues.push({ level: 'warning', path: 'tracks', message: '草稿没有任何轨道' });
  }

  return issues;
}

export function canExport(draft: DraftFile): boolean {
  return !validateDraft(draft).some((i) => i.level === 'error');
}
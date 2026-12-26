// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectType } from '../../../../electron/ipc/types';
import type { EditorClip, EditorProject, EditorTrack } from '../types';

let clipSeq = 0;
export function newClipId(): string {
  clipSeq += 1;
  return `clip-${Date.now().toString(36)}-${clipSeq}`;
}

/** 旧草稿无 tracks 时，把素材按顺序平铺成一条主轨 */
function flatTrack(media: EditorProject['media']): EditorTrack[] {
  if (media.length === 0) return [];

  const clips: EditorClip[] = [];
  let cursor = 0;
  for (const m of media) {
    const duration = Math.max(m.duration, 1000);
    clips.push({
      id: newClipId(),
      mediaId: m.id,
      mediaPath: m.path,
      name: m.name,
      start: cursor,
      duration,
      inPoint: 0,
    });
    cursor += duration;
  }

  return [{ id: 'track-video-0', name: '视频 1', kind: 'video', clips }];
}

export function useEditorProject(
  projectId: string | undefined,
  typeFallback: ProjectType,
) {
  const [project, setProject] = useState<EditorProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  /** 素材池按 mediaId 反查绝对路径，回填给 clip */
  const pathOf = useRef(new Map<string, string>());

  const load = useCallback(async () => {
    if (!projectId) {
      setError('缺少草稿 ID');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [loaded, media] = await Promise.all([
        window.api.draft.load(projectId),
        window.api.media.list(projectId).catch(() => []),
      ]);

      if (!loaded.ok || !loaded.draft) {
        setError(loaded.error ?? '草稿不存在或已被删除');
        return;
      }

      const map = new Map<string, string>();
      for (const m of media) map.set(m.id, m.path);
      pathOf.current = map;

      const draft = loaded.draft;

      /* 有 tracks 就用磁盘结构，否则按素材平铺 */
      const tracks: EditorTrack[] =
        draft.tracks.length > 0
          ? draft.tracks.map((t) => ({
              id: t.id,
              name: t.name,
              kind: t.kind,
              clips: t.clips.map((c) => ({
                id: c.id,
                mediaId: c.mediaId,
                mediaPath: map.get(c.mediaId) ?? '',
                name: c.name,
                start: c.start,
                duration: c.duration,
                inPoint: c.inPoint,
              })),
            }))
          : flatTrack(media);

      const duration =
        draft.duration ||
        tracks.reduce(
          (max, t) =>
            Math.max(
              max,
              t.clips.reduce((e, c) => Math.max(e, c.start + c.duration), 0),
            ),
          0,
        );

      setProject({
        id: draft.id,
        name: draft.name,
        type: draft.type ?? typeFallback,
        duration,
        media,
        tracks,
      });
      setDirty(draft.tracks.length === 0 && tracks.length > 0);
    } catch {
      setError('草稿读取失败');
    } finally {
      setLoading(false);
    }
  }, [projectId, typeFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  /* 工程结构变化后统一重算总时长 */
  const apply = useCallback((next: EditorProject) => {
    const duration = next.tracks.reduce(
      (max, t) =>
        Math.max(
          max,
          t.clips.reduce((e, c) => Math.max(e, c.start + c.duration), 0),
        ),
      0,
    );
    setProject({ ...next, duration });
    setDirty(true);
  }, []);

  const save = useCallback(async (): Promise<boolean> => {
    if (!project) return false;
    setSaving(true);
    try {
      const result = await window.api.draft.save({
        id: project.id,
        name: project.name,
        duration: project.duration,
        tracks: project.tracks.map((t) => ({
          id: t.id,
          name: t.name,
          kind: t.kind,
          index: 0,
          clips: t.clips.map((c) => ({
            id: c.id,
            mediaId: c.mediaId ?? '',
            name: c.name,
            start: Math.round(c.start),
            duration: Math.round(c.duration),
            inPoint: Math.round(c.inPoint),
          })),
        })),
      });
      if (result.ok) setDirty(false);
      return result.ok;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  }, [project]);

  const rename = useCallback(
    async (name: string) => {
      if (!project) return;
      const next = await window.api.project.rename({ id: project.id, name });
      setProject((prev) => (prev ? { ...prev, name: next.name } : prev));
    },
    [project],
  );

  return {
    project,
    loading,
    error,
    dirty,
    saving,
    reload: load,
    apply,
    save,
    rename,
    pathOf,
  };
}
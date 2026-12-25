// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import type { ProjectType } from '../../../../electron/ipc/types';
import type { EditorProject } from '../types';

/** 骨架阶段的草稿装配：把 ProjectSummary + media/list 拼成编辑器结构 */
export function useEditorProject(
  projectId: string | undefined,
  typeFallback: ProjectType,
) {
  const [project, setProject] = useState<EditorProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!projectId) {
      setError('缺少草稿 ID');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const summary = await window.api.project.get(projectId);
      if (!summary) {
        setError('草稿不存在或已被删除');
        return;
      }
      const media = await window.api.media.list(projectId).catch(() => []);

      /* 骨架阶段：把素材按顺序铺成一条主轨，不做真实剪辑 */
      const clips = media
        .filter((m) => m.kind !== 'image')
        .map((m, i, arr) => {
          const start = arr
            .slice(0, i)
            .reduce((acc, cur) => acc + Math.max(cur.duration, 1000), 0);
          return {
            id: `clip-${m.id}`,
            mediaId: m.id,
            name: m.name,
            start,
            duration: Math.max(m.duration, 1000),
          };
        });

      const total = clips.reduce((acc, c) => acc + c.duration, 0);

      setProject({
        id: summary.id,
        name: summary.name,
        type: summary.type ?? typeFallback,
        duration: total,
        media,
        tracks: clips.length
          ? [{ id: 'track-main', name: '主轨', kind: 'video', clips }]
          : [],
      });
    } catch {
      setError('草稿读取失败');
    } finally {
      setLoading(false);
    }
  }, [projectId, typeFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const rename = useCallback(
    async (name: string) => {
      if (!project) return;
      const next = await window.api.project.rename({ id: project.id, name });
      setProject((prev) => (prev ? { ...prev, name: next.name } : prev));
    },
    [project],
  );

  return { project, loading, error, reload: load, rename };
}
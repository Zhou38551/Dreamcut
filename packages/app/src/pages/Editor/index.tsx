// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, useToast } from '@dreamcut/ui';
import type { MediaFile, ProjectType } from '../../../electron/ipc/types';
import { EditorTitleBar } from './components/EditorTitleBar';
import { MediaPool } from './components/MediaPool';
import { Inspector } from './components/Inspector';
import { PreviewPane } from './components/PreviewPane';
import { Timeline } from './components/Timeline';
import { usePlayer } from './hooks/usePlayer';
import { newClipId, useEditorProject } from './hooks/useEditorProject';
import { findInsertStart } from './utils/clip';
import type { EditorClip, EditorProject, Selection } from './types';
import './Editor.css';

/** 自动保存延迟 */
const AUTOSAVE_MS = 800;

export default function Editor({ kind }: { kind: ProjectType }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    project,
    loading,
    error,
    dirty,
    saving,
    reload,
    apply,
    save,
    rename,
  } = useEditorProject(id, kind);

  const [selection, setSelection] = useState<Selection>(null);
  const [importing, setImporting] = useState(false);

  const total = project?.duration ?? 0;
  const { playing, position, handle } = usePlayer(total);

  /** 防抖自动保存 */
  const saveTimer = useRef<number | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    if (!dirty) return;
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void saveRef.current();
    }, AUTOSAVE_MS);

    return () => {
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    };
  }, [dirty, project?.tracks, project?.name]);

  /* 快捷键 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handle.toggle();
        return;
      }
      if (e.code === 'ArrowLeft') handle.seek(position - 1000 / 30);
      if (e.code === 'ArrowRight') handle.seek(position + 1000 / 30);

      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault();
        void saveRef.current().then((ok) => {
          toast.show(ok ? '已保存' : '保存失败', {
            kind: ok ? 'success' : 'error',
            duration: 1200,
          });
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle, position, toast]);

  /* 离开页面前把未落盘的改动写掉 */
  useEffect(() => {
    return () => {
      if (dirty) void saveRef.current();
    };
  }, [dirty]);

  const onTracksChange = useCallback(
    (tracks: EditorProject['tracks']) => {
      if (!project) return;
      apply({ ...project, tracks });
    },
    [apply, project],
  );

  /** 把素材追加到主轨 */
  const appendToTimeline = useCallback(
    (file: MediaFile) => {
      if (!project) return;

      const duration = file.kind === 'image' ? 5000 : Math.max(file.duration, 1000);

      const base =
        project.tracks.length > 0
          ? project.tracks
          : [{ id: 'track-video-0', name: '视频 1', kind: 'video' as const, clips: [] }];

      const tracks = base.map((track, index) => {
        if (index !== 0) return track;
        const start = findInsertStart(track, duration);
        const clip: EditorClip = {
          id: newClipId(),
          mediaId: file.id,
          mediaPath: file.path,
          name: file.name,
          start,
          duration,
          inPoint: 0,
        };
        return { ...track, clips: [...track.clips, clip] };
      });

      apply({ ...project, tracks });
    },
    [apply, project],
  );

  /** 时间轴上的拖放 */
  const onDropMedia = useCallback(
    (mediaId: string) => {
      if (!project) return;
      const file = project.media.find((m) => m.id === mediaId);
      if (!file) return;
      appendToTimeline(file);
    },
    [appendToTimeline, project],
  );

  const onImport = useCallback(async () => {
    if (!project) return;
    setImporting(true);
    try {
      const r = await window.api.media.pickAndImport(project.id);
      if (r.files.length > 0) {
        toast.show(`已导入 ${r.files.length} 个素材`, {
          kind: 'success',
          duration: 1400,
        });
        await reload();
      } else if (r.skipped.length > 0) {
        toast.show(`${r.skipped.length} 个文件被跳过`, { kind: 'error' });
      }
    } catch {
      toast.show('素材导入失败', { kind: 'error' });
    } finally {
      setImporting(false);
    }
  }, [project, reload, toast]);

  const onExport = useCallback(() => {
    if (!project) return;
    navigate(`/export/${project.id}`);
  }, [navigate, project]);

  /* 时间轴接管整块 body 的 drop，命中时追加素材 */
  const bodyDropHandlers = useMemo(
    () => ({
      onDragOver: (e: React.DragEvent) => {
        if (e.dataTransfer.types.includes('application/x-dreamcut-media')) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      },
      onDrop: (e: React.DragEvent) => {
        const mediaId = e.dataTransfer.getData('application/x-dreamcut-media');
        if (!mediaId) return;
        e.preventDefault();
        onDropMedia(mediaId);
      },
    }),
    [onDropMedia],
  );

  if (loading) {
    return (
      <div className="ed-state">
        <p>正在打开草稿…</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="ed-state">
        <p>{error || '草稿不存在'}</p>
        <Button size="sm" variant="secondary" onClick={() => navigate('/drafts')}>
          返回草稿列表
        </Button>
      </div>
    );
  }

  return (
    <div className="ed">
      <EditorTitleBar
        name={project.name}
        saved={dirty ? (saving ? '保存中…' : '未保存') : '已保存'}
        onBack={() => {
          if (dirty) void save();
          navigate('/drafts');
        }}
        onRename={(n) => {
          void rename(n).catch(() =>
            toast.show('重命名失败', { kind: 'error' }),
          );
        }}
        onExport={onExport}
      />

      <div className="ed-body" {...bodyDropHandlers}>
        <MediaPool
          media={project.media}
          importing={importing}
          onImport={() => void onImport()}
          onAddToTimeline={appendToTimeline}
        />

        <div className="ed-main">
          <PreviewPane
            project={project}
            playing={playing}
            position={position}
            onToggle={handle.toggle}
            onSeek={handle.seek}
          />
          <Timeline
            project={project}
            position={position}
            selection={selection}
            onSeek={handle.seek}
            onSelect={setSelect
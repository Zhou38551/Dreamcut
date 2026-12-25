// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, useToast } from '@dreamcut/ui';
import type { ProjectType } from '../../../electron/ipc/types';
import { EditorTitleBar } from './components/EditorTitleBar';
import { MediaPool } from './components/MediaPool';
import { Inspector } from './components/Inspector';
import { PreviewPane } from './components/PreviewPane';
import { Timeline } from './components/Timeline';
import { usePlayer } from './hooks/usePlayer';
import { useEditorProject } from './hooks/useEditorProject';
import type { Selection } from './types';
import './Editor.css';

export default function Editor({ kind }: { kind: ProjectType }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const { project, loading, error, reload, rename } = useEditorProject(id, kind);
  const [selection, setSelection] = useState<Selection>(null);
  const [importing, setImporting] = useState(false);

  const total = project?.duration ?? 0;
  const { playing, position, handle } = usePlayer(total);

  /* 空格播放/暂停，注意不要在输入框里触发 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handle.toggle();
      }
      if (e.code === 'ArrowLeft') handle.seek(position - 1000 / 30);
      if (e.code === 'ArrowRight') handle.seek(position + 1000 / 30);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle, position]);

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
        onBack={() => navigate('/drafts')}
        onRename={(n) => {
          void rename(n).catch(() =>
            toast.show('重命名失败', { kind: 'error' }),
          );
        }}
        onExport={onExport}
      />

      <div className="ed-body">
        <MediaPool
          media={project.media}
          importing={importing}
          onImport={() => void onImport()}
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
            onSelect={setSelection}
          />
        </div>

        <Inspector project={project} selection={selection} />
      </div>
    </div>
  );
}
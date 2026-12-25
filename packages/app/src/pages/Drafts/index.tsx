// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, useToast } from '@dreamcut/ui';
import type { ProjectSummary } from '../../../electron/ipc/types';
import { DraftHeader } from './components/DraftHeader';
import { FilterTabs, type DraftFilter } from './components/FilterTabs';
import { DraftGrid } from './components/DraftGrid';
import { DraftList } from './components/DraftList';
import { DraftContextMenu, type MenuAnchor } from './components/DraftContextMenu';
import { EmptyState } from './components/EmptyState';
import './Drafts.css';

export type DraftView = 'grid' | 'list';

export default function Drafts() {
  const navigate = useNavigate();
  const toast = useToast();

  const [drafts, setDrafts] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DraftFilter>('all');
  const [view, setView] = useState<DraftView>('grid');
  const [keyword, setKeyword] = useState('');
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProjectSummary | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setDrafts(await window.api.project.list());
    } catch {
      toast.show('草稿列表读取失败', { kind: 'error' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: drafts.length,
      video: drafts.filter((d) => d.type === 'video').length,
      image: drafts.filter((d) => d.type === 'image').length,
    }),
    [drafts],
  );

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return drafts.filter((d) => {
      if (filter !== 'all' && d.type !== filter) return false;
      if (kw && !d.name.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [drafts, filter, keyword]);

  const openDraft = (draft: ProjectSummary) => {
    navigate(`/editor/${draft.type}/${draft.id}`);
  };

  const duplicateDraft = async (draft: ProjectSummary) => {
    setBusy(true);
    try {
      await window.api.project.duplicate(draft.id);
      await load();
      toast.show('已复制草稿', { kind: 'success' });
    } catch {
      toast.show('复制失败', { kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await window.api.project.remove(pendingDelete.id);
      setDrafts((list) => list.filter((d) => d.id !== pendingDelete.id));
      toast.show('草稿已删除', { kind: 'success' });
      setPendingDelete(null);
    } catch {
      toast.show('删除失败', { kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const openMenu = (draft: ProjectSummary, x: number, y: number) => {
    setAnchor({ draft, x, y });
  };

  const showEmpty = !loading && filtered.length === 0;

  return (
    <div className="drafts">
      <DraftHeader
        count={counts.all}
        keyword={keyword}
        onKeywordChange={setKeyword}
        view={view}
        onViewChange={setView}
        onBack={() => navigate('/')}
        onCreate={() => navigate('/create')}
        onRefresh={() => void load()}
      />

      <div className="drafts__toolbar">
        <FilterTabs value={filter} counts={counts} onChange={setFilter} />
      </div>

      <div className="drafts__content">
        {loading ? (
          <p className="drafts__hint">正在读取草稿…</p>
        ) : showEmpty ? (
          <EmptyState
            searching={keyword.trim().length > 0 || filter !== 'all'}
            onCreate={() => navigate('/create')}
            onClear={() => {
              setKeyword('');
              setFilter('all');
            }}
          />
        ) : view === 'grid' ? (
          <DraftGrid
            drafts={filtered}
            onOpen={openDraft}
            onMenu={openMenu}
          />
        ) : (
          <DraftList
            drafts={filtered}
            onOpen={openDraft}
            onMenu={openMenu}
          />
        )}
      </div>

      {anchor ? (
        <DraftContextMenu
          anchor={anchor}
          busy={busy}
          onClose={() => setAnchor(null)}
          onOpen={(draft) => {
            setAnchor(null);
            openDraft(draft);
          }}
          onDuplicate={(draft) => {
            setAnchor(null);
            void duplicateDraft(draft);
          }}
          onDelete={(draft) => {
            setAnchor(null);
            setPendingDelete(draft);
          }}
        />
      ) : null}

      <Modal
        open={pendingDelete !== null}
        title="删除草稿"
        width={400}
        onClose={() => (busy ? undefined : setPendingDelete(null))}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setPendingDelete(null)}
              disabled={busy}
            >
              取消
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={() => void confirmDelete()}
            >
              删除
            </Button>
          </>
        }
      >
        <p className="drafts__confirm">
          确定删除「{pendingDelete?.name}」吗？该草稿目录下的素材会一起移除，且无法恢复。
        </p>
      </Modal>
    </div>
  );
}
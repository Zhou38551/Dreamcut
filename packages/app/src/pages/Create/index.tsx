// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, useToast } from '@dreamcut/ui';
import type { ProjectType } from '../../../electron/ipc/types';
import { WindowControls } from '../../components/layout/WindowControls';
import { TypePicker } from './components/TypePicker';
import { DropZone } from './components/DropZone';
import { StagedList } from './components/StagedList';
import { UrlParser } from './components/UrlParser';
import { useCreateDraft } from './useCreateDraft';
import './Create.css';

export default function Create() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();

  const initialType: ProjectType =
    params.get('type') === 'image' ? 'image' : 'video';

  const draft = useCreateDraft(initialType);
  const [suggest, setSuggest] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /* 按类型取一个默认草稿名，仅作为输入框 placeholder */
  useEffect(() => {
    let disposed = false;
    window.api.project
      .suggestName(draft.type)
      .then((n) => {
        if (!disposed) setSuggest(n);
      })
      .catch(() => undefined);
    return () => {
      disposed = true;
    };
  }, [draft.type]);

  const importPaths = useCallback(
    async (paths: string[]) => {
      try {
        const r = await draft.importPaths(paths);
        if (r && r.skipped.length > 0) {
          toast.show(
            `${r.files.length} 个已导入，${r.skipped.length} 个被跳过`,
            { kind: 'error', duration: 2400 },
          );
        } else if (r) {
          toast.show(`已导入 ${r.files.length} 个素材`, {
            kind: 'success',
            duration: 1200,
          });
        }
      } catch {
        toast.show('素材导入失败', { kind: 'error' });
      }
    },
    [draft, toast],
  );

  const pickFiles = useCallback(async () => {
    try {
      const r = await draft.pickFiles();
      if (r && r.files.length > 0) {
        toast.show(`已导入 ${r.files.length} 个素材`, {
          kind: 'success',
          duration: 1200,
        });
      }
    } catch {
      toast.show('素材导入失败', { kind: 'error' });
    }
  }, [draft, toast]);

  const parseUrl = useCallback(
    async (url: string): Promise<string | null> => {
      try {
        const r = await draft.parseUrl(url);
        if (!r.ok) return r.error ?? '解析失败';
        toast.show('音频已添加到素材', { kind: 'success', duration: 1400 });
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : '解析失败';
      }
    },
    [draft, toast],
  );

  const handleCancel = useCallback(async () => {
    await draft.abandon();
    navigate('/');
  }, [draft, navigate]);

  const handleCreate = useCallback(async () => {
    setSubmitting(true);
    try {
      const { id, type } = await draft.finish();
      navigate(`/editor/${type}/${id}`);
    } catch {
      toast.show('草稿创建失败', { kind: 'error' });
      setSubmitting(false);
    }
  }, [draft, navigate, toast]);

  const busy = draft.importing || draft.parsing || submitting;
  const hasContent = draft.files.length > 0;

  return (
    <div className="create">
      <header className="create__titlebar">
        <Button size="sm" variant="ghost" onClick={() => void handleCancel()}>
          返回
        </Button>
        <h1 className="create__title">新建草稿</h1>
        <div className="create__spacer" />
        <WindowControls />
      </header>

      <main className="create__body">
        {/* 类型与名称 */}
        <section className="create__head">
          <TypePicker
            value={draft.type}
            locked={draft.projectId !== null}
            onChange={draft.changeType}
          />

          <label className="name-field">
            <span className="name-field__label">草稿名称</span>
            <input
              className="name-field__input"
              type="text"
              maxLength={60}
              value={draft.name}
              placeholder={suggest || '未命名草稿'}
              onChange={(e) => draft.setName(e.target.value)}
            />
            <span className="name-field__hint">
              留空则使用「{suggest || '未命名草稿'}」
            </span>
          </label>
        </section>

        {/* 素材来源 */}
        <div className="create__cols">
          <section className="create__col">
            <div className="create__col-head">
              <h2 className="create__col-title">本地素材</h2>
              <span className="create__col-count">
                {draft.files.length} 个文件
              </span>
            </div>

            <DropZone
              busy={draft.importing}
              onPaths={(paths) => void importPaths(paths)}
              onPick={() => void pickFiles()}
            />

            <StagedList files={draft.files} />
          </section>

          <section className="create__col">
            <div className="create__col-head">
              <h2 className="create__col-title">链接提取音频</h2>
            </div>

            <UrlParser
              busy={draft.parsing}
              progress={draft.progress}
              onParse={parseUrl}
            />
          </section>
        </div>
      </main>

      <footer className="create__foot">
        <span className="create__summary">
          {hasContent
            ? `${draft.files.length} 个素材 · ${draft.type === 'video' ? '视频' : '图片'}草稿`
            : '取消会丢弃本次已导入的素材'}
        </span>
        <div className="create__foot-actions">
          <Button
            size="md"
            variant="ghost"
            disabled={submitting}
            onClick={() => void handleCancel()}
          >
            取消
          </Button>
          <Button
            size="md"
            variant="primary"
            disabled={busy}
            onClick={() => void handleCreate()}
          >
            {submitting ? '创建中…' : '创建草稿'}
          </Button>
        </div>
      </footer>
    </div>
  );
}

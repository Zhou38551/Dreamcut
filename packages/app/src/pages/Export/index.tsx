// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, useToast } from '@dreamcut/ui';
import { WindowControls } from '../../components/layout/WindowControls';
import { ExportOptions } from './components/ExportOptions';
import { ExportProgressView } from './components/ExportProgressView';
import { useExport } from './useExport';
import './Export.css';

export default function Export() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const projectId = id ?? '';
  const { form, state, patch, pickDir, start, cancel, reset } = useExport(
    projectId,
    '未命名草稿',
  );

  const running = state.phase === 'running';
  const finished = state.phase === 'done' || state.phase === 'error';

  const handleStart = useCallback(async () => {
    const result = await start();
    if (result && !result.ok) {
      toast.show(result.error ?? '导出失败', { kind: 'error' });
    }
  }, [start, toast]);

  const handleOpenFolder = useCallback(async () => {
    try {
      const err = await window.api.app.openPath('downloads');
      if (err) toast.show(err, { kind: 'error' });
    } catch {
      toast.show('无法打开目录', { kind: 'error' });
    }
  }, [toast]);

  return (
    <div className="ex">
      <header className="ex__titlebar">
        <Button
          size="sm"
          variant="ghost"
          disabled={running}
          onClick={() => navigate(`/editor/video/${projectId}`)}
        >
          返回编辑器
        </Button>
        <h1 className="ex__title">导出</h1>
        <div className="ex__spacer" />
        <WindowControls />
      </header>

      <main className="ex__body">
        <div className="ex__form">
          <ExportOptions
            form={form}
            patch={patch}
            onPickDir={() => void pickDir()}
            disabled={running}
          />
        </div>

        <div className="ex__stage-wrap">
          <ExportProgressView progress={state.progress} result={state.result} />
        </div>
      </main>

      <footer className="ex__foot">
        <span className="ex__summary">
          {running
            ? '导出进行中，可随时取消'
            : finished
              ? '可调整参数后重新导出'
              : '参数将按当前设置写入 mp4 文件'}
        </span>
        <div className="ex__actions">
          {running ? (
            <Button size="md" variant="secondary" onClick={() => void cancel()}>
              取消导出
            </Button>
          ) : finished ? (
            <>
              <Button
                size="md"
                variant="ghost"
                onClick={() => void handleOpenFolder()}
              >
                打开目录
              </Button>
              <Button size="md" variant="secondary" onClick={reset}>
                重新导出
              </Button>
            </>
          ) : (
            <>
              <Button
                size="md"
                variant="ghost"
                onClick={() => navigate(`/editor/video/${projectId}`)}
              >
                取消
              </Button>
              <Button
                size="md"
                variant="primary"
                onClick={() => void handleStart()}
              >
                开始导出
              </Button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
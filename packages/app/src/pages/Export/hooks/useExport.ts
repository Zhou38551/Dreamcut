// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExportStartPayload } from '../../../../electron/ipc/types';

export type ExportState = 'idle' | 'running' | 'done' | 'failed';

export function useExport(draftId: string | undefined) {
  const [state, setState] = useState<ExportState>('idle');
  const [percent, setPercent] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const [resultPath, setResultPath] = useState('');

  /** 防止组件卸载后仍 setState */
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /* 订阅进度与结果，draftId 变化时重订 */
  useEffect(() => {
    if (!draftId) return;

    const offProgress = window.api.exporter.onProgress((e) => {
      if (!alive.current || e.draftId !== draftId) return;
      setPercent(e.percent);
      setStage(e.stage);
      if (e.percent > 0) setState('running');
    });

    const offDone = window.api.exporter.onDone((e) => {
      if (!alive.current || e.draftId !== draftId) return;
      if (e.ok) {
        setPercent(100);
        setStage('完成');
        setResultPath(e.output ?? '');
        setState('done');
      } else {
        setError(e.error ?? '导出失败');
        setState('failed');
      }
    });

    return () => {
      offProgress();
      offDone();
    };
  }, [draftId]);

  const start = useCallback(
    async (payload: ExportStartPayload) => {
      setError('');
      setResultPath('');
      setPercent(0);
      setStage('准备中');
      setState('running');
      try {
        await window.api.exporter.start(payload);
      } catch (e) {
        if (!alive.current) return;
        setError(e instanceof Error ? e.message : '无法启动导出');
        setState('failed');
      }
    },
    [],
  );

  const cancel = useCallback(() => {
    if (!draftId) return;
    void window.api.exporter.cancel(draftId);
    setState('idle');
    setPercent(0);
    setStage('');
  }, [draftId]);

  const reset = useCallback(() => {
    setState('idle');
    setPercent(0);
    setStage('');
    setError('');
    setResultPath('');
  }, []);

  return {
    state,
    percent,
    stage,
    error,
    resultPath,
    start,
    cancel,
    reset,
  };
}
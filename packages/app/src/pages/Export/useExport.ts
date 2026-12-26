// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ExportProgress,
  ExportResult,
} from '../../../electron/ipc/types';
import type { ExportForm, ExportState } from './types';

/** 时间戳文件名：未命名草稿-20261226-1530 */
function defaultFileName(name: string): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  const base = name.trim() || '未命名草稿';
  return `${base}-${stamp}`;
}

export function useExport(projectId: string, projectName: string) {
  const [form, setForm] = useState<ExportForm>({
    outputDir: '',
    fileName: defaultFileName(projectName),
    resolution: '1080p',
    fps: 30,
    preset: 'balanced',
    hardwareAcceleration: true,
  });

  const [state, setState] = useState<ExportState>({
    phase: 'idle',
    progress: null,
    result: null,
  });

  /** 最近一次进度，供 onDone 拼接完整结果态 */
  const lastProgress = useRef<ExportProgress | null>(null);
  const taskRef = useRef<string | null>(null);

  /* 取设置里的默认值，并初始化输出目录 */
  useEffect(() => {
    let disposed = false;

    (async () => {
      try {
        const [settings, paths] = await Promise.all([
          window.api.settings.get(),
          window.api.app.getPaths(),
        ]);
        if (disposed) return;
        setForm((prev) => ({
          ...prev,
          outputDir: prev.outputDir || paths.downloads,
          resolution: settings.defaultResolution,
          fps: settings.defaultFps,
          hardwareAcceleration: settings.hardwareAcceleration,
        }));
      } catch {
        // 读取失败保留默认值
      }
    })();

    return () => {
      disposed = true;
    };
  }, []);

  /* 进度订阅 */
  useEffect(
    () =>
      window.api.exporter.onProgress((p: ExportProgress) => {
        if (p.taskId !== projectId) return;
        lastProgress.current = p;
        setState((prev) =>
          prev.phase === 'running' ? { ...prev, progress: p } : prev,
        );
      }),
    [projectId],
  );

  /* 完成 / 失败订阅：唯一的状态终结点 */
  useEffect(
    () =>
      window.api.exporter.onDone((result: ExportResult) => {
        setState({
          phase: result.ok ? 'done' : 'error',
          progress: lastProgress.current,
          result,
        });
      }),
    [],
  );

  const patch = useCallback((next: Partial<ExportForm>) => {
    setForm((prev) => ({ ...prev, ...next }));
  }, []);

  const pickDir = useCallback(async () => {
    const dir = await window.api.exporter.pickDir();
    if (dir) patch({ outputDir: dir });
  }, [patch]);

  const start = useCallback(async (): Promise<ExportResult | null> => {
    if (state.phase === 'running') return null;

    if (!form.outputDir) {
      const result: ExportResult = { ok: false, error: '请先选择导出目录' };
      setState({ phase: 'error', progress: null, result });
      return result;
    }
    if (!form.fileName.trim()) {
      const result: ExportResult = { ok: false, error: '请填写文件名' };
      setState({ phase: 'error', progress: null, result });
      return result;
    }

    lastProgress.current = null;
    setState({ phase: 'running', progress: null, result: null });

    try {
      const { taskId } = await window.api.exporter.start({
        projectId,
        outputDir: form.outputDir,
        fileName: form.fileName.trim(),
        resolution: form.resolution,
        fps: form.fps,
        preset: form.preset,
        hardwareAcceleration: form.hardwareAcceleration,
      });
      taskRef.current = taskId;
      return null;
    } catch (e) {
      const message = e instanceof Error ? e.message : '导出启动失败';
      const result: ExportResult = { ok: false, error: message };
      setState({ phase: 'error', progress: null, result });
      return result;
    }
  }, [form, projectId, state.phase]);

  const cancel = useCallback(async () => {
    const taskId = taskRef.current ?? projectId;
    try {
      await window.api.exporter.cancel(taskId);
    } catch {
      // 任务已结束时取消会失败，忽略
    }
    setState({
      phase: 'error',
      progress: null,
      result: { ok: false, error: '已取消导出' },
    });
  }, [projectId]);

  const reset = useCallback(() => {
    lastProgress.current = null;
    setState({ phase: 'idle', progress: null, result: null });
  }, []);

  return { form, state, patch, pickDir, start, cancel, reset };
}
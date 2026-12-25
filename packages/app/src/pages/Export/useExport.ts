// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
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

  /** 导出结果只在 finish 时由 onProgress 的 100% 推断，需记录是否已结算 */
  const settledRef = useRef(false);
  const taskRef = useRef<string | null>(null);

  /* 从设置里取默认分辨率 / 帧率 / 硬件加速，并初始化输出目录 */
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

  /* 订阅导出进度 */
  useEffect(
    () =>
      window.api.exporter.onProgress((p: ExportProgress) => {
        if (p.taskId !== projectId) return;
        setState((prev) => ({ ...prev, progress: p }));

        if (p.percent >= 100 && !settledRef.current) {
          settledRef.current = true;
          setState({
            phase: 'done',
            progress: p,
            result: {
              ok: true,
              outputPath: '',
              size: 0,
              elapsedMs: 0,
            },
          });
        }
      }),
    [projectId],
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
      setState({
        phase: 'error',
        progress: null,
        result: { ok: false, error: '请先选择导出目录' },
      });
      return { ok: false, error: '请先选择导出目录' };
    }
    if (!form.fileName.trim()) {
      setState({
        phase: 'error',
        progress: null,
        result: { ok: false, error: '请填写文件名' },
      });
      return { ok: false, error: '请填写文件名' };
    }

    settledRef.current = false;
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

      /* 进度由主进程推送，这里等到结算完成。
         用轮询等待 settled，避免额外造一条完成事件通道。 */
      const result = await new Promise<ExportResult>((resolve) => {
        const timer = setInterval(() => {
          if (settledRef.current) {
            clearInterval(timer);
            resolve({ ok: true });
          }
        }, 200);
        /* 兜底：10 分钟后强制结束，避免泄漏 interval */
        setTimeout(() => {
          clearInterval(timer);
          resolve({ ok: false, error: '导出超时' });
        }, 10 * 60 * 1000);
      });

      return result;
    } catch (e) {
      const message = e instanceof Error ? e.message : '导出启动失败';
      setState({ phase: 'error', progress: null, result: { ok: false, error: message } });
      return { ok: false, error: message };
    }
  }, [form, projectId, state.phase]);

  const cancel = useCallback(async () => {
    const taskId = taskRef.current ?? projectId;
    await window.api.exporter.cancel(taskId);
    settledRef.current = true;
    setState({
      phase: 'error',
      progress: null,
      result: { ok: false, error: '已取消导出' },
    });
  }, [projectId]);

  const reset = useCallback(() => {
    settledRef.current = false;
    setState({ phase: 'idle', progress: null, result: null });
  }, []);

  return { form, state, patch, pickDir, start, cancel, reset };
}
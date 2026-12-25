// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ExportProgress, ExportResult } from '../../../../electron/ipc/types';

function formatMs(ms: number): string {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatSize(bytes: number): string {
  if (bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function ExportProgressView({
  progress,
  result,
}: {
  progress: ExportProgress | null;
  result: ExportResult | null;
}) {
  /* 失败态与完成态共用同一块区域，按 result 优先渲染 */
  if (result && !result.ok) {
    return (
      <div className="ex-stage ex-stage--error">
        <p className="ex-stage__title">导出未完成</p>
        <p className="ex-stage__desc">{result.error ?? '未知错误'}</p>
      </div>
    );
  }

  if (result && result.ok) {
    return (
      <div className="ex-stage ex-stage--done">
        <p className="ex-stage__title">导出完成</p>
        {result.outputPath && (
          <p className="ex-stage__path" title={result.outputPath}>
            {result.outputPath}
          </p>
        )}
        <p className="ex-stage__desc">
          {formatSize(result.size ?? 0)}
          {result.elapsedMs ? ` · 用时 ${formatMs(result.elapsedMs)}` : ''}
        </p>
      </div>
    );
  }

  const percent = progress?.percent ?? 0;
  const eta = progress?.etaSec ?? -1;

  return (
    <div className="ex-stage">
      <div className="ex-stage__bar">
        <i style={{ width: `${percent}%` }} />
      </div>
      <div className="ex-stage__row">
        <span className="ex-stage__percent">{percent}%</span>
        <span className="ex-stage__stage">{progress?.stage ?? '正在准备…'}</span>
        {progress && progress.totalMs > 0 && (
          <span className="ex-stage__time">
            {formatMs(progress.processedMs)} / {formatMs(progress.totalMs)}
          </span>
        )}
        {eta >= 0 && <span className="ex-stage__eta">剩余约 {formatMs(eta * 1000)}</span>}
      </div>
    </div>
  );
}
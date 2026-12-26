// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Select, useToast } from '@dreamcut/ui';
import { formatDuration } from '../../utils/format';
import { useExport } from './hooks/useExport';
import './Export.css';

const PRESETS = [
  { label: '1080p · 30fps', width: 1920, height: 1080, fps: 30 },
  { label: '1080p · 60fps', width: 1920, height: 1080, fps: 60 },
  { label: '720p · 30fps', width: 1280, height: 720, fps: 30 },
  { label: '4K · 30fps', width: 3840, height: 2160, fps: 30 },
] as const;

const BITRATE_PRESETS = [
  { label: '高画质（12 Mbps）', video: 12000, audio: 192 },
  { label: '标准（8 Mbps）', video: 8000, audio: 160 },
  { label: '省空间（4 Mbps）', video: 4000, audio: 128 },
] as const;

export default function Export() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [presetIndex, setPresetIndex] = useState(0);
  const [bitrateIndex, setBitrateIndex] = useState(1);
  const [output, setOutput] = useState('');
  const [draftName, setDraftName] = useState('草稿');
  const [totalMs, setTotalMs] = useState(0);

  const {
    state,
    percent,
    stage,
    error,
    resultPath,
    start,
    cancel,
    reset,
  } = useExport(id);

  /** 读取草稿信息，生成默认输出名 */
  useEffect(() => {
    if (!id) return;
    let disposed = false;

    void (async () => {
      const loaded = await window.api.draft.load(id);
      if (disposed) return;
      if (loaded.ok && loaded.draft) {
        setDraftName(loaded.draft.name);
        setTotalMs(loaded.draft.duration);
      }

      const dir = await window.api.files.join(
        (await window.api.app.info()).downloadRoot,
        'DreamCut',
        'media',
      );
      const safe = (loaded.draft?.name ?? '草稿').replace(/[\\/:*?"<>|]/g, '_');
      if (disposed) return;
      setOutput(await window.api.files.join(dir, `${safe}.mp4`));
    })();

    return () => {
      disposed = true;
    };
  }, [id]);

  const preset = PRESETS[presetIndex];
  const bitrate = BITRATE_PRESETS[bitrateIndex];

  const handlePickOutput = useCallback(async () => {
    const picked = await window.api.files.saveAs({
      defaultPath: output,
      filters: [{ name: 'MP4 视频', extensions: ['mp4'] }],
    });
    if (picked) setOutput(picked);
  }, [output]);

  const handleStart = useCallback(() => {
    if (!id) return;
    if (!output.trim()) {
      toast.show('请先选择输出位置', { kind: 'error' });
      return;
    }
    void start({
      draftId: id,
      output,
      width: preset.width,
      height: preset.height,
      fps: preset.fps,
      videoBitrate: bitrate.video,
      audioBitrate: bitrate.audio,
    });
  }, [bitrate, id, output, preset, start, toast]);

  const running = state === 'running';

  return (
    <div className="ex">
      <header className="ex-head">
        <Button size="sm" variant="ghost" onClick={() => navigate(`/editor/${id}`)}>
          返回编辑
        </Button>
        <h1 className="ex-head__title">导出</h1>
        <span className="ex-head__meta">
          {draftName} · {formatDuration(totalMs)}
        </span>
      </header>

      <div className="ex-body">
        <section className="ex-card">
          <h2 className="ex-card__title">输出位置</h2>
          <div className="ex-row">
            <input
              className="ex-input"
              value={output}
              readOnly
              placeholder="尚未选择"
            />
            <Button size="sm" variant="secondary" disabled={running} onClick={() => void handlePickOutput()}>
              选择
            </Button>
          </div>
        </section>

        <section className="ex-card">
          <h2 className="ex-card__title">分辨率</h2>
          <Select
            value={String(presetIndex)}
            disabled={running}
            onChange={(v) => setPresetIndex(Number(v))}
            options={PRESETS.map((p, i) => ({ value: String(i), label: p.label }))}
          />
        </section>

        <section className="ex-card">
          <h2 className="ex-card__title">画质</h2>
          <Select
            value={String(bitrateIndex)}
            disabled={running}
            onChange={(v) => setBitrateIndex(Number(v))}
            options={BITRATE_PRESETS.map((p, i) => ({
              value: String(i),
              label: p.label,
            }))}
          />
        </section>

        <section className="ex-card">
          <h2 className="ex-card__title">进度</h2>

          <div className="ex-progress">
            <div
              className="ex-progress__bar"
              data-state={state}
              style={{ width: `${percent}%` }}
            />
          </div>

          <p className="ex-progress__text">
            {state === 'idle' && '待开始'}
            {running && `${stage || '导出中'} · ${percent}%`}
            {state === 'done' && '导出完成'}
            {state === 'failed' && (error || '导出失败')}
          </p>

          {state === 'done' && resultPath && (
            <div className="ex-actions">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void window.api.files.showInFolder(resultPath)}
              >
                在文件夹中显示
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void window.api.files.openPath(resultPath)}
              >
                播放
              </Button>
            </div>
          )}

          {state === 'failed' && (
            <div className="ex-actions">
              <Button size="sm" variant="secondary" onClick={reset}>
                重试
              </Button>
            </div>
          )}
        </section>
      </div>

      <footer className="ex-foot">
        {running ? (
          <Button size="sm" variant="secondary" onClick={cancel}>
            取消导出
          </Button>
        ) : (
          <Button size="sm" variant="primary" onClick={handleStart}>
            {state === 'done' ? '再次导出' : '开始导出'}
          </Button>
        )}
      </footer>
    </div>
  );
}
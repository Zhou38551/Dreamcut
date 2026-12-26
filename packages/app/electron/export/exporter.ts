// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import fs from 'node:fs/promises';
import path from 'node:path';
import type { ExportDoneEvent, ExportProgressEvent, ExportStartPayload, MediaFile } from '../ipc/types';
import { readDraft, draftDir } from '../ipc/draft';
import { buildTimelineGraph } from './timeline';
import { cancelEncode, probeFfmpeg, resolveFfmpeg, runEncode } from './ffmpeg';
import { loadSettings } from '../settings/store';

export interface ExportSinks {
  onProgress: (e: ExportProgressEvent) => void;
  onDone: (e: ExportDoneEvent) => void;
}

/** 读取 media/ 目录，建立 mediaId → 路径 与元信息 */
async function collectMedia(draftId: string): Promise<Map<string, { path: string; file: MediaFile }>> {
  const dir = path.join(draftDir(draftId), 'media');
  const map = new Map<string, { path: string; file: MediaFile }>();

  let names: string[] = [];
  try {
    names = await fs.readdir(dir);
  } catch {
    return map;
  }

  /* meta.json 记录每个素材的原始信息 */
  let meta: MediaFile[] = [];
  try {
    const raw = await fs.readFile(path.join(dir, 'meta.json'), 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) meta = parsed as MediaFile[];
  } catch {
    meta = [];
  }

  for (const file of meta) {
    const hit = names.find((n) => n.startsWith(file.id));
    if (!hit) continue;
    map.set(file.id, { path: path.join(dir, hit), file });
  }

  /* meta 缺失时按文件名回退，保证仍能导出 */
  if (map.size === 0) {
    for (const name of names) {
      if (name === 'meta.json' || name.endsWith('.json')) continue;
      const id = path.basename(name, path.extname(name));
      const stat = await fs.stat(path.join(dir, name)).catch(() => null);
      if (!stat) continue;
      map.set(id, {
        path: path.join(dir, name),
        file: {
          id,
          name,
          path: path.join(dir, name),
          kind: /\.(png|jpe?g|webp|bmp|gif)$/i.test(name) ? 'image' : 'video',
          size: stat.size,
          duration: 0,
          width: 0,
          height: 0,
          createdAt: stat.birthtimeMs,
        },
      });
    }
  }

  return map;
}

/**
 * 启动导出。立即返回，结果经 onDone 推送。
 */
export async function start(
  payload: ExportStartPayload,
  sinks: ExportSinks,
): Promise<void> {
  const { draftId } = payload;

  const fail = (error: string) =>
    sinks.onDone({ draftId, ok: false, error });

  const draft = await readDraft(draftId);
  if (!draft) {
    fail('草稿不存在，请重新打开后再导出');
    return;
  }

  if (!draft.tracks.some((t) => t.clips.length > 0)) {
    fail('时间轴还是空的，先拖入素材再导出');
    return;
  }

  const settings = await loadSettings();
  const ffmpegPath = resolveFfmpeg(settings.ffmpegPath);
  if (!(await probeFfmpeg(ffmpegPath))) {
    fail('未找到可用的 ffmpeg，请检查 resources/bin 或设置中的路径');
    return;
  }

  const output = payload.output.trim();
  if (!output.toLowerCase().endsWith('.mp4')) {
    fail('输出文件需使用 .mp4 扩展名');
    return;
  }

  /* 输出目录可能不存在 */
  try {
    await fs.mkdir(path.dirname(output), { recursive: true });
  } catch {
    fail('无法创建输出目录');
    return;
  }

  /* 已存在同名文件先清掉，避免 ffmpeg 追加异常 */
  await fs.rm(output, { force: true }).catch(() => undefined);

  const mediaMap = await collectMedia(draftId);
  if (mediaMap.size === 0) {
    fail('草稿内没有可用素材文件');
    return;
  }

  const graph = buildTimelineGraph(draft, mediaMap, {
    width: payload.width,
    height: payload.height,
    fps: payload.fps,
    sampleRate: 48000,
  });

  if (graph.inputs.length === 0) {
    fail('素材文件丢失，无法合成');
    return;
  }

  sinks.onProgress({ draftId, percent: 0, stage: '准备中' });
  sinks.onProgress({ draftId, percent: 2, stage: '解析素材' });

  try {
    await runEncode(draftId, {
      ffmpegPath,
      output,
      graph,
      width: payload.width,
      height: payload.height,
      fps: payload.fps,
      videoBitrate: payload.videoBitrate,
      audioBitrate: payload.audioBitrate,
      durationSec: graph.durationSec,
      onProgress: (percent, stage) =>
        sinks.onProgress({
          draftId,
          /* 编码阶段 5% 起算，留出准备与收尾余量 */
          percent: Math.min(99, 5 + Math.round(percent * 0.94)),
          stage,
        }),
    });

    const stat = await fs.stat(output);
    if (stat.size === 0) {
      fail('导出文件为空，请检查素材是否损坏');
      return;
    }

    sinks.onProgress({ draftId, percent: 100, stage: '完成' });
    sinks.onDone({ draftId, ok: true, output });
  } catch (e) {
    const raw = e instanceof Error ? e.message : '导出失败';

    /* 把常见 ffmpeg 报错翻译成用户能懂的话 */
    let friendly = raw;
    if (/No such file/i.test(raw)) friendly = '素材文件不存在';
    else if (/Invalid data found/i.test(raw)) friendly = '素材文件已损坏或格式不支持';
    else if (/Killed|SIGKILL/i.test(raw)) friendly = '导出已取消';

    fail(friendly);
  } finally {
    cancelEncode(draftId);
  }
}

/** 取消导出 */
export function cancel(draftId: string): boolean {
  return cancelEncode(draftId);
}
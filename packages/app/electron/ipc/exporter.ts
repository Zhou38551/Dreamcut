// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  ExportInput,
  ExportProgress,
  ExportResult,
  ExportPreset,
  Resolution,
} from './types';

/** ffmpeg 二进制路径：打包后走 resources/bin，开发态走仓库 resources/bin */
export function resolveFfmpeg(): string {
  const bin = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'bin', bin);
  }
  return path.join(app.getAppPath(), 'resources', 'bin', bin);
}

const RES_SIZE: Record<Resolution, { w: number; h: number }> = {
  '720p': { w: 1280, h: 720 },
  '1080p': { w: 1920, h: 1080 },
  '4k': { w: 3840, h: 2160 },
};

const PRESET_CRF: Record<ExportPreset, number> = {
  fast: 26,
  balanced: 22,
  quality: 18,
};

/** 从 ffmpeg 的 time= 输出里取已处理毫秒 */
function parseTimeMs(line: string): number | null {
  const m = line.match(/time=(\d+):(\d+):(\d+)\.(\d+)/);
  if (!m) return null;
  const h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const s = parseInt(m[3], 10);
  const cs = parseInt(m[4].padEnd(2, '0').slice(0, 2), 10);
  return h * 3600_000 + min * 60_000 + s * 1000 + cs * 10;
}

async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export type ProgressFn = (progress: ExportProgress) => void;
export type DoneFn = (result: ExportResult) => void;

export interface ExportRunner {
  /** 启动导出；进度与结果均通过回调送出，函数本身在任务结束时返回 */
  start: (input: ExportInput, onProgress: ProgressFn, onDone: DoneFn) => Promise<void>;
  cancel: (taskId: string) => void;
}

export function createExportRunner(): ExportRunner {
  const running = new Map<string, ChildProcessWithoutNullStreams>();

  const cancel = (taskId: string) => {
    const child = running.get(taskId);
    if (!child) return;
    try {
      child.kill('SIGKILL');
    } catch {
      // 已退出时 kill 会抛错，忽略
    }
    running.delete(taskId);
  };

  const start = async (
    input: ExportInput,
    onProgress: ProgressFn,
    onDone: DoneFn,
  ): Promise<void> => {
    const startedAt = Date.now();
    const taskId = input.projectId;

    const ffmpeg = resolveFfmpeg();
    try {
      await fs.access(ffmpeg);
    } catch {
      onDone({ ok: false, error: `未找到 ffmpeg，请确认 ${ffmpeg} 存在` });
      return;
    }

    const draftsRoot = path.join(
      app.getPath('documents'),
      'DreamCut',
      'drafts',
      input.projectId,
    );
    const projectFile = path.join(draftsRoot, 'project.json');

    let totalMs = 0;
    try {
      const raw = await fs.readFile(projectFile, 'utf8');
      const project = JSON.parse(raw) as { duration?: number };
      totalMs = project.duration ?? 0;
    } catch {
      onDone({ ok: false, error: '读取草稿失败，无法导出' });
      return;
    }

    if (totalMs <= 0) {
      onDone({ ok: false, error: '草稿时长为 0，没有可导出的内容' });
      return;
    }

    const { w, h } = RES_SIZE[input.resolution];
    const crf = PRESET_CRF[input.preset];

    await ensureDir(input.outputDir);
    const outputPath = path.join(
      input.outputDir,
      `${input.fileName.replace(/[\\/:*?"<>|]/g, '_')}.mp4`,
    );

    /* 骨架阶段的导出：取草稿 media/ 下第一个视频素材，按目标规格转码一次。
       真实多轨合成接入后，这里换成 filter_complex 拼接。 */
    const mediaDir = path.join(draftsRoot, 'media');
    let source = '';
    try {
      const files = await fs.readdir(mediaDir);
      const videoExt = /\.(mp4|mov|mkv|webm|avi)$/i;
      const found = files.find((f) => videoExt.test(f)) ?? '';
      if (found) source = path.join(mediaDir, found);
    } catch {
      // 目录不存在按无素材处理
    }

    if (!source) {
      onDone({ ok: false, error: '草稿内没有可导出的视频素材' });
      return;
    }

    const args = [
      '-hide_banner',
      '-y',
      '-i',
      source,
      '-vf',
      `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2`,
      '-r',
      String(input.fps),
      '-c:v',
      input.hardwareAcceleration ? 'h264_nvenc' : 'libx264',
      ...(input.hardwareAcceleration ? ['-preset', 'p4'] : ['-preset', 'medium']),
      '-crf',
      String(crf),
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-progress',
      'pipe:1',
      outputPath,
    ];

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = (r: ExportResult) => {
        if (settled) return;
        settled = true;
        running.delete(taskId);
        onDone(r);
        resolve();
      };

      let child: ChildProcessWithoutNullStreams;
      try {
        child = spawn(ffmpeg, args, { windowsHide: true });
      } catch (e) {
        finish({
          ok: false,
          error: e instanceof Error ? e.message : '无法启动 ffmpeg',
        });
        return;
      }

      running.set(taskId, child);

      let buffer = '';

      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => {
        buffer += chunk;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const ms = line.startsWith('out_time_ms=')
            ? Math.floor(parseInt(line.slice('out_time_ms='.length), 10) / 1000)
            : parseTimeMs(line);

          if (ms === null || Number.isNaN(ms)) continue;

          const percent = Math.min(99, Math.round((ms / totalMs) * 100));
          const elapsed = (Date.now() - startedAt) / 1000;
          const etaSec =
            percent > 2
              ? Math.max(0, Math.round((elapsed / percent) * (100 - percent)))
              : -1;

          onProgress({
            taskId,
            percent,
            stage: '写入文件',
            processedMs: ms,
            totalMs,
            etaSec,
          });
        }
      });

      child.stderr.setEncoding('utf8');
      child.stderr.on('data', () => {
        // 详情由 close 的 exitCode 判定，此处不重复上报
      });

      child.on('error', (e) => {
        finish({ ok: false, error: e.message });
      });

      child.on('close', async (code) => {
        if (settled) return;

        if (code !== 0) {
          await fs.rm(outputPath, { force: true }).catch(() => undefined);
          finish({ ok: false, error: `导出失败，ffmpeg 退出码 ${code}` });
          return;
        }

        const elapsedMs = Date.now() - startedAt;
        let size = 0;
        try {
          const stat = await fs.stat(outputPath);
          size = stat.size;
        } catch {
          // 文件不存在按 0 处理
        }

        onProgress({
          taskId,
          percent: 100,
          stage: '完成',
          processedMs: totalMs,
          totalMs,
          etaSec: 0,
        });

        finish({ ok: true, outputPath, size, elapsedMs });
      });
    });
  };

  return { start, cancel };
}
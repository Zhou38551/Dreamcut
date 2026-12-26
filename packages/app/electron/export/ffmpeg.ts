// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { app } from 'electron';
import type { TimelineGraph } from './timeline';

/** ffmpeg 可执行文件位置：优先用户配置，其次 resources/bin */
export function resolveFfmpeg(custom?: string): string {
  if (custom && fs.existsSync(custom)) return custom;

  const base = app.isPackaged
    ? path.join(process.resourcesPath, 'bin')
    : path.join(app.getAppPath(), 'resources', 'bin');

  const exe = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  return path.join(base, exe);
}

export interface EncodeOptions {
  ffmpegPath: string;
  output: string;
  graph: TimelineGraph;
  width: number;
  height: number;
  fps: number;
  /** 视频码率 kbps */
  videoBitrate: number;
  /** 音频码率 kbps */
  audioBitrate: number;
  /** 总时长秒，用于换算百分比 */
  durationSec: number;
  /** 进度回调，0 - 100 */
  onProgress: (percent: number, stage: string) => void;
}

/** 进行中的任务，供取消 */
const running = new Map<string, ChildProcess>();

export function cancelEncode(key: string): boolean {
  const child = running.get(key);
  if (!child) return false;
  child.kill('SIGKILL');
  running.delete(key);
  return true;
}

/** 组装完整命令行参数，便于单测与日志 */
export function buildArgs(options: EncodeOptions): string[] {
  const { graph, output, width, height, fps, videoBitrate, audioBitrate } =
    options;

  const args: string[] = ['-y', '-hide_banner'];

  /* 输入清单，顺序必须与 filter 里的下标一致 */
  for (const input of graph.inputs) {
    if (input.isImage) {
      /* 图片循环成流 */
      args.push('-loop', '1', '-framerate', String(fps), '-i', input.path);
    } else {
      args.push('-i', input.path);
    }
  }

  args.push(
    '-filter_complex',
    graph.filter,
    '-map',
    graph.videoLabel,
    '-map',
    graph.audioLabel,
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-profile:v',
    'high',
    '-level',
    '4.1',
    '-pix_fmt',
    'yuv420p',
    '-s',
    `${width}x${height}`,
    '-r',
    String(fps),
    '-b:v',
    `${videoBitrate}k`,
    '-maxrate',
    `${Math.round(videoBitrate * 1.5)}k`,
    '-bufsize',
    `${videoBitrate * 2}k`,
    '-c:a',
    'aac',
    '-b:a',
    `${audioBitrate}k`,
    '-ar',
    '48000',
    '-ac',
    '2',
    /* 保证从头开始播放兼容性 */
    '-movflags',
    '+faststart',
    '-progress',
    'pipe:1',
    '-nostats',
    output,
  );

  return args;
}

/**
 * 执行导出。resolve 表示成功，reject 时带可读错误。
 */
export function runEncode(key: string, options: EncodeOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = buildArgs(options);
    const child = spawn(options.ffmpegPath, args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    running.set(key, child);

    let stderrTail = '';
    let lastPercent = 0;

    child.stdout?.setEncoding('utf8');
    child.stdout?.on('data', (chunk: string) => {
      /* -progress pipe:1 输出 key=value 行，out_time_us 是已编码微秒数 */
      for (const line of chunk.split(/\r?\n/)) {
        const m = /^out_time_us=(\d+)$/.exec(line.trim());
        if (!m) continue;
        const doneSec = Number(m[1]) / 1_000_000;
        if (options.durationSec <= 0) continue;
        const percent = Math.min(
          99,
          Math.max(0, Math.round((doneSec / options.durationSec) * 100)),
        );
        if (percent > lastPercent) {
          lastPercent = percent;
          options.onProgress(
            percent,
            percent < 60 ? '正在渲染画面' : '正在封装文件',
          );
        }
      }
    });

    child.stderr?.setEncoding('utf8');
    child.stderr?.on('data', (chunk: string) => {
      stderrTail = (stderrTail + chunk).slice(-4000);
    });

    child.on('error', (err) => {
      running.delete(key);
      reject(
        new Error(
          `无法启动 ffmpeg：${err.message}。请检查 resources/bin 或设置里的路径。`,
        ),
      );
    });

    child.on('close', (code) => {
      running.delete(key);
      if (code === 0) {
        options.onProgress(100, '完成');
        resolve();
        return;
      }
      const lastLine =
        stderrTail.split(/\r?\n/).filter((l) => l.trim()).pop() ?? '';
      reject(new Error(lastLine || `ffmpeg 退出码 ${code}`));
    });
  });
}

/** 探测可执行文件是否可用 */
export function probeFfmpeg(ffmpegPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!fs.existsSync(ffmpegPath)) {
      resolve(false);
      return;
    }
    const child = spawn(ffmpegPath, ['-version'], {
      windowsHide: true,
      stdio: 'ignore',
    });
    child.on('error', () => resolve(false));
    child.on('close', (code) => resolve(code === 0));
  });
}
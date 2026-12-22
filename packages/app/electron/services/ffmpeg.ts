// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

const isWin = process.platform === 'win32';
const exe = (name: string) => (isWin ? `${name}.exe` : name);

/**
 * 二进制查找顺序：
 * 1. 打包后：<安装目录>/resources/bin/
 * 2. 开发时：packages/app/resources/bin/
 * 3. 系统 PATH（用户自己装了 ffmpeg）
 */
function resolveBin(name: string): string {
  const fileName = exe(name);

  if (app.isPackaged) {
    const packed = join(process.resourcesPath, 'bin', fileName);
    if (existsSync(packed)) return packed;
  }

  const dev = join(__dirname, '../../resources/bin', fileName);
  if (existsSync(dev)) return dev;

  return name; // 交给 PATH
}

export const FFMPEG = resolveBin('ffmpeg');
export const FFPROBE = resolveBin('ffprobe');

export interface ProbeResult {
  duration: number;
  width?: number;
  height?: number;
  fps?: number;
  sampleRate?: number;
  hasVideo: boolean;
  hasAudio: boolean;
  formatName: string;
}

/** 读取媒体文件元信息 */
export async function probe(filePath: string): Promise<ProbeResult> {
  const { stdout } = await exec(FFPROBE, [
    '-v', 'error',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    filePath,
  ]);

  const data = JSON.parse(stdout) as {
    format?: { duration?: string; format_name?: string };
    streams?: Array<{
      codec_type?: string;
      width?: number;
      height?: number;
      avg_frame_rate?: string;
      sample_rate?: string;
    }>;
  };

  const streams = data.streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');

  let fps: number | undefined;
  if (video?.avg_frame_rate) {
    const [num, den] = video.avg_frame_rate.split('/').map(Number);
    if (num && den) fps = Number((num / den).toFixed(3));
  }

  return {
    duration: Number(data.format?.duration ?? 0),
    width: video?.width,
    height: video?.height,
    fps,
    sampleRate: audio?.sample_rate ? Number(audio.sample_rate) : undefined,
    hasVideo: Boolean(video),
    hasAudio: Boolean(audio),
    formatName: data.format?.format_name ?? '',
  };
}

/** 从视频抽一帧做缩略图 */
export async function extractFrame(
  input: string,
  output: string,
  time = 0,
  width = 480,
): Promise<void> {
  await exec(FFMPEG, [
    '-v', 'error',
    '-ss', String(time),
    '-i', input,
    '-frames:v', '1',
    '-vf', `scale=${width}:-2`,
    '-y', output,
  ]);
}

/** 如果输入是视频则抽出音轨，若是音频则直接转码统一为 m4a */
export async function extractAudio(input: string, output: string): Promise<void> {
  await exec(FFMPEG, [
    '-v', 'error',
    '-i', input,
    '-vn',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-y', output,
  ]);
}

/** 生成音频波形图 PNG（供音乐面板显示） */
export async function renderWaveform(
  input: string,
  output: string,
  width = 1200,
  height = 120,
): Promise<void> {
  await exec(FFMPEG, [
    '-v', 'error',
    '-i', input,
    '-filter_complex',
    `aformat=channel_layouts=mono,showwavespic=s=${width}x${height}:colors=#4A9EFF`,
    '-frames:v', '1',
    '-y', output,
  ]);
}
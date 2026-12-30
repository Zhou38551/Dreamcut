import type { ExportSegment } from '../types/export';
import { secStr } from './time';

/** 单段视频 filter 链：trim → setpts（铁律 2） */
export function videoChain(seg: ExportSegment, inputLabel: string, outLabel: string): string {
  const parts: string[] = [];
  const start = secStr(seg.trimStart);
  const end = secStr(seg.trimStart + seg.duration * Math.max(seg.speed, 0.01));

  parts.push(`trim=start=${start}:end=${end}`);
  parts.push('setpts=PTS-STARTPTS');

  if (seg.speed !== 1) {
    parts.push(`setpts=PTS/${secStr(seg.speed)}`);
  }
  if (seg.videoFilters.length > 0) {
    parts.push(...seg.videoFilters);
  }

  return `[${inputLabel}]${parts.join(',')}[${outLabel}]`;
}

/** 单段音频 filter 链：atrim → asetpts（铁律 2 的音频侧） */
export function audioChain(seg: ExportSegment, inputLabel: string, outLabel: string): string {
  const parts: string[] = [];
  const start = secStr(seg.trimStart);
  const end = secStr(seg.trimStart + seg.duration * Math.max(seg.speed, 0.01));

  parts.push(`atrim=start=${start}:end=${end}`);
  parts.push('asetpts=PTS-STARTPTS');

  if (seg.speed !== 1) {
    parts.push(`atempo=${clampAtempo(seg.speed)}`);
  }
  if (seg.muted || seg.volume === 0) {
    parts.push('volume=0');
  } else if (seg.volume !== 1) {
    parts.push(`volume=${secStr(seg.volume)}`);
  }
  if (seg.audioFilters.length > 0) {
    parts.push(...seg.audioFilters);
  }

  return `[${inputLabel}]${parts.join(',')}[${outLabel}]`;
}

/** atempo 合法范围 0.5~2.0，超出需串联 */
export function clampAtempo(speed: number): number {
  if (speed < 0.5) return 0.5;
  if (speed > 2) return 2;
  return speed;
}

export function atempoChains(speed: number): string[] {
  const out: string[] = [];
  let remain = speed;
  while (remain < 0.5) {
    out.push('atempo=0.5');
    remain /= 0.5;
  }
  while (remain > 2) {
    out.push('atempo=2.0');
    remain /= 2;
  }
  out.push(`atempo=${secStr(remain)}`);
  return out;
}

/** 视频分段 concat */
export function concatVideo(labels: string[]): string {
  return `${labels.map((l) => `[${l}]`).join('')}concat=n=${labels.length}:v=1:a=0[vout]`;
}

/** 音频分段 concat（段数必须与视频相等） */
export function concatAudio(labels: string[]): string {
  return `${labels.map((l) => `[${l}]`).join('')}concat=n=${labels.length}:v=1:a=0[aout]`;
}

/** 生成与指定时长等长的静音源，用于补齐缺失音轨 */
export function silenceSource(seconds: number, sampleRate = 48000, channels = 2): string {
  return `anullsrc=channel_layout=${channels === 1 ? 'mono' : 'stereo'}:sample_rate=${sampleRate}`;
}

export function silenceChain(
  seg: ExportSegment,
  outLabel: string,
  sampleRate = 48000,
  channels = 2,
): string {
  return `${silenceSource(seg.duration, sampleRate, channels)},atrim=start=0:end=${secStr(
    seg.duration,
  )},asetpts=PTS-STARTPTS[${outLabel}]`;
}
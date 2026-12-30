import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import type {
  ExportPlan,
  ExportProgress,
  ExportResult,
  FfmpegPort,
  FfmpegRunHandle,
  ProgressPort,
} from '@dreamcut/core';

interface RunningTask {
  child: ChildProcessWithoutNullStreams;
  cancelled: boolean;
}

export class DesktopProgressPort implements ProgressPort {
  parse(keyValues: Record<string, string>, totalSeconds: number): ExportProgress | null {
    const outTime = keyValues.out_time_ms;
    if (!outTime) return null;

    const processedSeconds = Number(outTime) / 1_000_000;
    if (!Number.isFinite(processedSeconds)) return null;

    const percent =
      totalSeconds > 0 ? Math.min(100, (processedSeconds / totalSeconds) * 100) : 0;

    return {
      percent,
      processedSeconds,
      totalSeconds,
      speed: Number(keyValues.speed?.replace('x', '') ?? 0) || 0,
      outputBytes: Number(keyValues.total_size ?? 0) || 0,
      etaMs: 0,
    };
  }

  estimate(processedSeconds: number, totalSeconds: number, elapsedMs: number): number {
    if (processedSeconds <= 0) return 0;
    const perSecond = elapsedMs / processedSeconds;
    const remain = Math.max(0, totalSeconds - processedSeconds);
    return Math.round(remain * perSecond);
  }
}

export class DesktopFfmpegPort implements FfmpegPort {
  private tasks = new Map<string, RunningTask>();
  private seq = 0;

  constructor(
    private readonly binPath: () => Promise<string>,
    private readonly progress: ProgressPort,
  ) {}

  async isAvailable(): Promise<boolean> {
    const bin = await this.binPath();
    return bin.length > 0;
  }

  async version(): Promise<string> {
    const bin = await this.binPath();
    if (!bin) return 'unavailable';
    return new Promise((resolve) => {
      const child = spawn(bin, ['-version']);
      let out = '';
      child.stdout.on('data', (d) => {
        out += String(d);
      });
      child.on('error', () => resolve('unavailable'));
      child.on('close', () => {
        const first = out.split('\n')[0] ?? '';
        const match = first.match(/ffmpeg version (\S+)/);
        resolve(match ? match[1] : 'unknown');
      });
    });
  }

  async run(
    plan: ExportPlan,
    onProgress: (p: ExportProgress) => void,
  ): Promise<{ handle: FfmpegRunHandle; result: Promise<ExportResult> }> {
    const bin = await this.binPath();
    if (!bin) {
      throw new Error('未找到 ffmpeg 可执行文件');
    }

    const id = `task-${++this.seq}`;
    const startedAt = Date.now();
    const child = spawn(bin, plan.args, { windowsHide: true });
    const task: RunningTask = { child, cancelled: false };
    this.tasks.set(id, task);

    const buffer: string[] = [];
    child.stdout.on('data', (chunk: Buffer) => {
      buffer.push(chunk.toString('utf8'));
      const joined = buffer.join('');
      const blocks = joined.split('progress=');
      buffer.length = 0;
      buffer.push(blocks.pop() ?? '');

      for (const block of blocks) {
        const kv: Record<string, string> = {};
        for (const line of block.split('\n')) {
          const idx = line.indexOf('=');
          if (idx > 0) kv[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
        const parsed = this.progress.parse(kv, plan.duration);
        if (parsed) {
          parsed.etaMs = this.progress.estimate(
            parsed.processedSeconds,
            plan.duration,
            Date.now() - startedAt,
          );
          onProgress(parsed);
        }
      }
    });

    let stderr = '';
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
      if (stderr.length > 20000) stderr = stderr.slice(-20000);
    });

    const result = new Promise<ExportResult>((resolve) => {
      child.on('error', (err) => {
        this.tasks.delete(id);
        resolve({
          ok: false,
          outputPath: plan.outputPath,
          bytes: 0,
          durationMs: Date.now() - startedAt,
          error: err.message,
        });
      });

      child.on('close', (code) => {
        this.tasks.delete(id);
        if (task.cancelled) {
          resolve({
            ok: false,
            outputPath: plan.outputPath,
            bytes: 0,
            durationMs: Date.now() - startedAt,
            error: '已取消',
          });
          return;
        }
        if (code === 0) {
          resolve({
            ok: true,
            outputPath: plan.outputPath,
            bytes: plan.estimatedBytes,
            durationMs: Date.now() - startedAt,
          });
        } else {
          resolve({
            ok: false,
            outputPath: plan.outputPath,
            bytes: 0,
            durationMs: Date.now() - startedAt,
            error: stderr.trim() || `ffmpeg 退出码 ${code}`,
          });
        }
      });
    });

    const handle: FfmpegRunHandle = {
      id,
      cancel: async () => {
        task.cancelled = true;
        child.kill('SIGKILL');
      },
    };

    return { handle, 
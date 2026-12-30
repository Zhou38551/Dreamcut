import { ipcMain } from 'electron';
import type {
  DraftFile,
  ExportPlan,
  ExportPresetSpec,
  MediaMeta,
  PlatformPorts,
} from '@dreamcut/core';
import { buildExportPlan } from '@dreamcut/core';

const VIDEO_PRESET: ExportPresetSpec = {
  width: 1920,
  height: 1080,
  fps: 30,
  videoBitrate: '8000k',
  audioBitrate: '192k',
  format: 'mp4',
  videoCodec: 'libx264',
  audioCodec: 'aac',
};

export function registerExporterIpc(ports: PlatformPorts): void {
  ipcMain.handle(
    'exporter:build',
    async (
      _evt,
      payload: {
        draft: DraftFile;
        mediaList: MediaMeta[];
        outputPath: string;
        preset?: ExportPresetSpec;
      },
    ) => {
      const mediaMap = new Map(payload.mediaList.map((m) => [m.id, m]));
      const plan: ExportPlan = buildExportPlan({
        draft: payload.draft,
        outputPath: payload.outputPath,
        preset: payload.preset ?? VIDEO_PRESET,
        mediaResolver: (mediaId) => {
          const media = mediaMap.get(mediaId);
          if (!media) return null;
          return {
            path: media.path,
            hasAudio: media.kind !== 'image' && Boolean(media.sampleRate),
          };
        },
      });
      return plan;
    },
  );

  ipcMain.handle(
    'exporter:run',
    async (evt, plan: ExportPlan) => {
      const { result } = await ports.ffmpeg.run(plan, (progress) => {
        if (!evt.sender.isDestroyed()) {
          evt.sender.send('exporter:progress', { draftId: plan.draftId, progress });
        }
      });
      return result;
    },
  );

  ipcMain.handle('exporter:cancel', async (_evt, handleId: string) => {
    await ports.ffmpeg.cancel(handleId);
    return true;
  });

  ipcMain.handle('exporter:probe', async () => {
    return {
      available: await ports.ffmpeg.isAvailable(),
      version: await ports.ffmpeg.version(),
    };
  });
}
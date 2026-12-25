// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { toFileUrl } from '../../../utils/fileUrl';
import type { EditorProject } from '../types';
import { PlayIcon, PauseIcon, StepBackIcon, StepForwardIcon } from './icons';

/** 骨架阶段用 <video> 粗略预览首个视频素材，真实合成后续替换 */
export function PreviewPane({
  project,
  playing,
  position,
  onToggle,
  onSeek,
}: {
  project: EditorProject;
  playing: boolean;
  position: number;
  onToggle: () => void;
  onSeek: (ms: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const firstVideo = project.media.find((m) => m.kind === 'video');
  const firstImage = project.media.find((m) => m.kind === 'image');
  const src = firstVideo
    ? toFileUrl(firstVideo.path)
    : firstImage
      ? toFileUrl(firstImage.path)
      : '';

  return (
    <section className="ed-preview">
      <div className="ed-preview__stage">
        {src && firstVideo ? (
          <video
            ref={videoRef}
            className="ed-preview__media"
            src={src}
            preload="metadata"
            muted
          />
        ) : src ? (
          <img className="ed-preview__media" src={src} alt={project.name} />
        ) : (
          <div className="ed-preview__empty">
            <p>还没有可预览的素材</p>
            <span>从左侧素材池拖到时间轴，或导入新文件</span>
          </div>
        )}
      </div>

      <div className="ed-preview__bar">
        <button
          type="button"
          className="ed-preview__icon"
          aria-label="上一帧"
          onClick={() => onSeek(position - 1000 / 30)}
        >
          <StepBackIcon />
        </button>
        <button
          type="button"
          className="ed-preview__play"
          aria-label={playing ? '暂停' : '播放'}
          onClick={onToggle}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button
          type="button"
          className="ed-preview__icon"
          aria-label="下一帧"
          onClick={() => onSeek(position + 1000 / 30)}
        >
          <StepForwardIcon />
        </button>
      </div>
    </section>
  );
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useRef, useState } from 'react';
import type { EditorProject, Selection } from '../types';
import { formatDuration } from '../../../utils/format';

/** 每秒对应像素，骨架阶段固定比例，后续接缩放 */
const PX_PER_SEC = 48;

const toX = (ms: number) => (ms / 1000) * PX_PER_SEC;
const toMs = (x: number) => (x / PX_PER_SEC) * 1000;

export function Timeline({
  project,
  position,
  selection,
  onSeek,
  onSelect,
}: {
  project: EditorProject;
  position: number;
  selection: Selection;
  onSeek: (ms: number) => void;
  onSelect: (sel: Selection) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const scrubbing = useRef(false);
  const [hoverMs, setHoverMs] = useState<number | null>(null);

  const width = Math.max(toX(project.duration) + 240, 800);
  const ticks = Math.ceil(project.duration / 1000) + 6;

  const seekFromEvent = useCallback(
    (clientX: number) => {
      const rail = railRef.current;
      if (!rail) return;
      const rect = rail.getBoundingClientRect();
      const x = clientX - rect.left + rail.scrollLeft;
      onSeek(Math.max(0, Math.min(project.duration, toMs(x))));
    },
    [onSeek, project.duration],
  );

  return (
    <section className="ed-timeline">
      <div className="ed-timeline__head">
        <span className="ed-timeline__label">时间轴</span>
        <span className="ed-timeline__meta">
          {formatDuration(position)} / {formatDuration(project.duration)}
        </span>
      </div>

      <div
        className="ed-timeline__rail"
        ref={railRef}
        onMouseDown={(e) => {
          scrubbing.current = true;
          seekFromEvent(e.clientX);
        }}
        onMouseMove={(e) => {
          const rail = railRef.current;
          if (rail) {
            const rect = rail.getBoundingClientRect();
            const x = e.clientX - rect.left + rail.scrollLeft;
            setHoverMs(Math.max(0, Math.min(project.duration, toMs(x))));
          }
          if (scrubbing.current) seekFromEvent(e.clientX);
        }}
        onMouseUp={() => {
          scrubbing.current = false;
        }}
        onMouseLeave={() => {
          scrubbing.current = false;
          setHoverMs(null);
        }}
      >
        <div className="ed-timeline__inner" style={{ width }}>
          {/* 刻度 */}
          <div className="ed-ruler">
            {Array.from({ length: ticks }, (_, i) => (
              <div
                key={i}
                className="ed-ruler__tick"
                style={{ left: toX(i * 1000) }}
              >
                <span>{formatDuration(i * 1000)}</span>
              </div>
            ))}
          </div>

          {/* 轨道 */}
          <div className="ed-tracks">
            {project.tracks.length === 0 ? (
              <p className="ed-tracks__empty">
                主轨还是空的，导入素材后会自动排布
              </p>
            ) : (
              project.tracks.map((track) => (
                <div key={track.id} className="ed-track">
                  <span className="ed-track__name">{track.name}</span>
                  <div className="ed-track__lane">
                    {track.clips.map((clip) => {
                      const active =
                        selection?.kind === 'clip' &&
                        selection.clipId === clip.id;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          className="ed-clip"
                          data-active={active ? 'true' : 'false'}
                          style={{
                            left: toX(clip.start),
                            width: Math.max(toX(clip.duration), 12),
                          }}
                          title={`${clip.name} · ${formatDuration(clip.duration)}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect({ kind: 'clip', clipId: clip.id });
                          }}
                        >
                          <span className="ed-clip__name">{clip.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 播放头 */}
          <div
            className="ed-playhead"
            style={{ transform: `translateX(${toX(position)}px)` }}
          />

          {/* 悬停时间提示 */}
          {hoverMs !== null && (
            <div
              className="ed-hover"
              style={{ transform: `translateX(${toX(hoverMs)}px)` }}
            >
              <span>{formatDuration(hoverMs)}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
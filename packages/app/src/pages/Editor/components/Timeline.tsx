// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useRef, useState } from 'react';
import type { EditorClip, EditorProject, Selection } from '../types';
import { formatDuration } from '../../../utils/format';
import { FRAME_MS, moveClip, trimLeft, trimRight } from '../utils/clip';

/** 每秒对应像素 */
const PX_PER_SEC = 48;

const toX = (ms: number) => (ms / 1000) * PX_PER_SEC;
const toMs = (x: number) => (x / PX_PER_SEC) * 1000;

type DragMode = 'scrub' | 'move' | 'left' | 'right';

interface DragState {
  mode: DragMode;
  clipId?: string;
  trackId?: string;
  /** 按下时的鼠标横坐标 */
  originX: number;
  /** 按下时的片段起点 */
  originStart: number;
  /** 按下时的片段终点 */
  originEnd: number;
  /** 该片段对应素材的总时长 */
  mediaDuration: number;
}

export function Timeline({
  project,
  position,
  selection,
  onSeek,
  onSelect,
  onTracksChange,
}: {
  project: EditorProject;
  position: number;
  selection: Selection;
  onSeek: (ms: number) => void;
  onSelect: (sel: Selection) => void;
  /** 拖拽或裁剪后回传新轨道数组 */
  onTracksChange: (tracks: EditorProject['tracks']) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [hoverMs, setHoverMs] = useState<number | null>(null);

  const width = Math.max(toX(project.duration) + 320, 900);
  const ticks = Math.ceil(project.duration / 1000) + 8;

  /** 鼠标横坐标 → 时间轴毫秒 */
  const pointerMs = useCallback((clientX: number): number => {
    const rail = railRef.current;
    if (!rail) return 0;
    const rect = rail.getBoundingClientRect();
    return Math.max(0, toMs(clientX - rect.left + rail.scrollLeft));
  }, []);

  const mediaDurationOf = useCallback(
    (clip: EditorClip): number => {
      const media = project.media.find((m) => m.id === clip.mediaId);
      /* 图片默认 5 秒，音频视频用自己的时长 */
      if (!media) return Math.max(clip.duration, 5000);
      if (media.kind === 'image') return 5000;
      return media.duration > 0 ? media.duration : clip.duration;
    },
    [project.media],
  );

  const handleMove = useCallback(
    (clientX: number) => {
      const drag = dragRef.current;
      if (!drag) return;

      if (drag.mode === 'scrub') {
        onSeek(pointerMs(clientX));
        return;
      }
      if (!drag.clipId || !drag.trackId) return;

      const deltaMs = toMs(clientX - drag.originX);
      const track = project.tracks.find((t) => t.id === drag.trackId);
      if (!track) return;

      let nextTrack = track;

      if (drag.mode === 'move') {
        nextTrack = moveClip(track, drag.clipId, drag.originStart + deltaMs);
      } else if (drag.mode === 'left') {
        nextTrack = trimLeft(track, drag.clipId, drag.originStart + deltaMs);
      } else {
        nextTrack = trimRight(
          track,
          drag.clipId,
          drag.originEnd + deltaMs,
          drag.mediaDuration,
        );
      }

      onTracksChange(
        project.tracks.map((t) => (t.id === drag.trackId ? nextTrack : t)),
      );
    },
    [onSeek, onTracksChange, pointerMs, project.tracks],
  );

  const endDrag = useCallback(() => {
    dragRef.current = null;
  }, []);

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
          /* 点空白处：拖动播放头并清除选中 */
          if ((e.target as HTMLElement).closest('.ed-clip')) return;
          dragRef.current = {
            mode: 'scrub',
            originX: e.clientX,
            originStart: 0,
            originEnd: 0,
            mediaDuration: 0,
          };
          onSelect(null);
          onSeek(pointerMs(e.clientX));
        }}
        onMouseMove={(e) => {
          setHoverMs(pointerMs(e.clientX));
          handleMove(e.clientX);
        }}
        onMouseUp={endDrag}
        onMouseLeave={() => {
          endDrag();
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
                主轨还是空的，把左侧素材拖到这里
              </p>
            ) : (
              project.tracks.map((track) => (
                <div key={track.id} className="ed-track">
                  <div
                    className="ed-track__lane"
                    data-droppable="true"
                    onClick={() => onSelect({ kind: 'track', trackId: track.id })}
                  >
                    {track.clips.map((clip) => {
                      const active =
                        selection?.kind === 'clip' &&
                        selection.clipId === clip.id;

                      return (
                        <div
                          key={clip.id}
                          className="ed-clip"
                          data-active={active ? 'true' : 'false'}
                          style={{
                            left: toX(clip.start),
                            width: Math.max(toX(clip.duration), 14),
                          }}
                          title={`${clip.name} · ${formatDuration(clip.duration)}`}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            onSelect({ kind: 'clip', clipId: clip.id });
                            dragRef.current = {
                              mode: 'move',
                              clipId: clip.id,
                              trackId: track.id,
                              originX: e.clientX,
                              originStart: clip.start,
                              originEnd: clip.start + clip.duration,
                              mediaDuration: mediaDurationOf(clip),
                            };
                          }}
                        >
                          <span
                            className="ed-clip__grip ed-clip__grip--left"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              onSelect({ kind: 'clip', clipId: clip.id });
                              dragRef.current = {
                                mode: 'left',
                                clipId: clip.id,
                                trackId: track.id,
                        
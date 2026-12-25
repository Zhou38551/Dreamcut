// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerHandle } from '../types';

/**
 * 基于播放头毫秒值的虚拟播放时钟。
 * 骨架阶段不驱动真实 <video>，只用 rAF 推进时间轴，
 * 后续接入预览渲染时把 tick 里的 delta 转发给真实媒体即可。
 */
export function usePlayer(totalMs: number) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  /** 播放头的权威值，避免 rAF 闭包读到旧 state */
  const posRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const totalRef = useRef(totalMs);
  totalRef.current = totalMs;

  const commit = useCallback((ms: number) => {
    const clamped = Math.max(0, Math.min(totalRef.current, ms));
    posRef.current = clamped;
    setPosition(clamped);
  }, []);

  const pause = useCallback(() => {
    setPlaying(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const step = useCallback(
    (now: number) => {
      const delta = now - lastRef.current;
      lastRef.current = now;

      const next = posRef.current + delta;
      if (next >= totalRef.current) {
        commit(totalRef.current);
        pause();
        return;
      }
      commit(next);
      rafRef.current = requestAnimationFrame(step);
    },
    [commit, pause],
  );

  const play = useCallback(() => {
    if (rafRef.current !== null) return;
    // 已到末尾时从头开始
    if (posRef.current >= totalRef.current) commit(0);
    lastRef.current = performance.now();
    setPlaying(true);
    rafRef.current = requestAnimationFrame(step);
  }, [commit, step]);

  const toggle = useCallback(() => {
    if (rafRef.current !== null) pause();
    else play();
  }, [pause, play]);

  const seek = useCallback(
    (ms: number) => {
      commit(ms);
    },
    [commit],
  );

  /** 卸载时清掉 rAF，避免内存泄漏 */
  useEffect(() => pause, [pause]);

  /** 总时长变化时（如导入新素材）夹住播放头 */
  useEffect(() => {
    if (posRef.current > totalMs) commit(totalMs);
  }, [totalMs, commit]);

  const handle: PlayerHandle = {
    play,
    pause,
    toggle,
    seek,
    current: () => posRef.current,
  };

  return { playing, position, handle };
}
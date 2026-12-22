// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type Easing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

/** 可插值的属性名 */
export type AnimatableProp = 'x' | 'y' | 'scale' | 'rotate' | 'opacity' | 'volume';

export interface Keyframe {
  id: string;
  /** 相对片段起点的秒数 */
  time: number;
  prop: AnimatableProp;
  value: number;
  easing: Easing;
}

/** 在两个关键帧之间做线性插值 */
export function interpolate(
  from: Keyframe,
  to: Keyframe,
  time: number,
): number {
  if (to.time === from.time) return to.value;
  const t = (time - from.time) / (to.time - from.time);
  const ratio = easingRatio(from.easing, Math.min(1, Math.max(0, t)));
  return from.value + (to.value - from.value) * ratio;
}

function easingRatio(easing: Easing, t: number): number {
  switch (easing) {
    case 'ease-in':
      return t * t;
    case 'ease-out':
      return 1 - (1 - t) * (1 - t);
    case 'ease-in-out':
      return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
    default:
      return t;
  }
}
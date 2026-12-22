// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export type LayerKind = 'image' | 'text' | 'shape' | 'sticker';

export interface Layer {
  id: string;
  kind: LayerKind;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
  opacity: number;
  /** 混合模式，未来扩展 */
  blendMode: 'normal';
  locked: boolean;
  /** 0 为最底层 */
  zIndex: number;
  /** kind 为 text 时的文本内容 */
  text?: {
    content: string;
    fontSize: number;
    color: string;
    align: 'left' | 'center' | 'right';
    bold: boolean;
    italic: boolean;
  };
}
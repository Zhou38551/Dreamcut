// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/** 命令接口：每个编辑操作都必须可反做 */
export interface Command {
  /** 用于 UI 显示，如「移动片段」 */
  readonly label: string;
  do(): void;
  undo(): void;
}
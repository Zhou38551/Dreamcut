// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

/** 简单并发限制器，最多同时跑 N 个任务 */
export class TaskQueue {
  private running = 0;
  private waiting: Array<() => void> = [];

  constructor(private readonly limit = 3) {}

  async run<T>(task: () => Promise<T>): Promise<T> {
    if (this.running >= this.limit) {
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    }
    this.running++;
    try {
      return await task();
    } finally {
      this.running--;
      this.waiting.shift()?.();
    }
  }

  get activeCount(): number {
    return this.running;
  }
}

export const downloadQueue = new TaskQueue(3);
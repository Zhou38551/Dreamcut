// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export const CURRENT_FORMAT_VERSION = 1;

type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

/** 版本迁移表：键为「源版本」，值为迁移到下一版的函数 */
const MIGRATIONS: Record<number, Migration> = {
  // 示例：1 → 2 时在此补充
  // 1: (data) => ({ ...data, 新字段: 默认值 }),
};

/** 把任意旧版本草稿数据升级到当前版本 */
export function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  let version = Number(raw.version ?? 1);
  let data = raw;
  while (version < CURRENT_FORMAT_VERSION) {
    const fn = MIGRATIONS[version];
    if (!fn) {
      throw new Error(`缺少版本 ${version} → ${version + 1} 的迁移函数`);
    }
    data = fn(data);
    version += 1;
    data.version = version;
  }
  return data;
}
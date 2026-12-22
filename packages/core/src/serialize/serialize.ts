// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { Project } from '../document/Project.js';
import { CURRENT_FORMAT_VERSION, migrate } from './migrate.js';

export interface ProjectFile {
  version: number;
  project: Project;
}

/** 草稿对象 → 可写入磁盘的 JSON 字符串 */
export function serializeProject(project: Project): string {
  const file: ProjectFile = { version: CURRENT_FORMAT_VERSION, project };
  return JSON.stringify(file, null, 2);
}

/** 磁盘 JSON 字符串 → 草稿对象，自动执行版本迁移 */
export function deserializeProject(text: string): Project {
  const raw = JSON.parse(text) as Record<string, unknown>;
  const migrated = migrate(raw);
  return migrated.project as Project;
}
// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ImportResult,
  MediaFile,
  ParseProgress,
  ParseResult,
  ProjectType,
} from '../../../electron/ipc/types';

/** 按 id 去重，保留后者 */
function mergeFiles(prev: MediaFile[], next: MediaFile[]): MediaFile[] {
  const map = new Map<string, MediaFile>();
  for (const f of prev) map.set(f.id, f);
  for (const f of next) map.set(f.id, f);
  return [...map.values()];
}

export interface CreateDraftApi {
  type: ProjectType;
  name: string;
  projectId: string | null;
  files: MediaFile[];
  importing: boolean;
  parsing: boolean;
  progress: ParseProgress | null;

  setName: (name: string) => void;
  /** 首份素材落盘后类型即确定，返回 false 表示已锁定 */
  changeType: (type: ProjectType) => boolean;

  importPaths: (paths: string[]) => Promise<ImportResult>;
  pickFiles: () => Promise<ImportResult>;
  parseUrl: (url: string) => Promise<ParseResult>;

  /** 定稿：写入名称并返回草稿定位信息 */
  finish: () => Promise<{ id: string; type: ProjectType }>;
  /** 放弃：已落盘的草稿移入回收站 */
  abandon: () => Promise<void>;
}

export function useCreateDraft(initialType: ProjectType): CreateDraftApi {
  const [type, setType] = useState<ProjectType>(initialType);
  const [name, setName] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [importing, setImporting] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState<ParseProgress | null>(null);

  /** 惰性创建：第一次需要落盘时才生成草稿目录 */
  const idRef = useRef<string | null>(null);
  /** 供异步回调读取最新值，避免闭包拿到旧 state */
  const meta = useRef({ type, name });
  meta.current = { type, name };

  /* 监听下载进度 */
  useEffect(() => window.api.media.onProgress(setProgress), []);

  const ensureProject = useCallback(async (): Promise<string> => {
    if (idRef.current) return idRef.current;
    const project = await window.api.project.create({
      type: meta.current.type,
    });
    idRef.current = project.id;
    setProjectId(project.id);
    return project.id;
  }, []);

  const changeType = useCallback((next: ProjectType): boolean => {
    if (idRef.current) return false;
    setType(next);
    return true;
  }, []);

  const importPaths = useCallback(
    async (paths: string[]): Promise<ImportResult> => {
      if (paths.length === 0) return { files: [], skipped: [] };
      setImporting(true);
      try {
        const id = await ensureProject();
        const result = await window.api.media.importPaths(id, paths);
        if (result.files.length > 0) {
          setFiles((prev) => mergeFiles(prev, result.files));
        }
        return result;
      } finally {
        setImporting(false);
      }
    },
    [ensureProject],
  );

  const pickFiles = useCallback(async (): Promise<ImportResult> => {
    setImporting(true);
    try {
      const id = await ensureProject();
      const result = await window.api.media.pickAndImport(id);
      if (result.files.length > 0) {
        setFiles((prev) => mergeFiles(prev, result.files));
      }
      return result;
    } finally {
      setImporting(false);
    }
  }, [ensureProject]);

  const parseUrl = useCallback(
    async (url: string): Promise<ParseResult> => {
      setParsing(true);
      setProgress(null);
      try {
        const id = await ensureProject();
        const result = await window.api.media.parseUrl(id, url.trim());
        if (result.ok && result.file) {
          setFiles((prev) => mergeFiles(prev, [result.file as MediaFile]));
        }
        return result;
      } finally {
        setParsing(false);
        setProgress(null);
      }
    },
    [ensureProject],
  );

  const finish = useCallback(async () => {
    const id = await ensureProject();
    const trimmed = meta.current.name.trim();
    if (trimmed) {
      await window.api.project.rename({ id, name: trimmed });
    }
    return { id, type: meta.current.type };
  }, [ensureProject]);

  const abandon = useCallback(async () => {
    const id = idRef.current;
    if (!id) return;
    try {
      await window.api.project.remove(id);
    } catch {
      // 删除失败不阻塞返回，草稿会作为空工程留在列表里
    }
    idRef.current = null;
  }, []);

  return {
    type,
    name,
    projectId,
    files,
    importing,
    parsing,
    progress,
    setName,
    changeType,
    importPaths,
    pickFiles,
    parseUrl,
    finish,
    abandon,
  };
}

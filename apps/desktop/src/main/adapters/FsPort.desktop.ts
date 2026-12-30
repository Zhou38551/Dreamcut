import { promises as fsp } from 'node:fs';
import type { FileStat, FsPort } from '@dreamcut/core';

export class DesktopFsPort implements FsPort {
  async readTextFile(path: string): Promise<string> {
    return fsp.readFile(path, 'utf8');
  }

  async writeTextFile(path: string, content: string): Promise<void> {
    await fsp.writeFile(path, content, 'utf8');
  }

  async readBinaryFile(path: string): Promise<Uint8Array> {
    const buf = await fsp.readFile(path);
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }

  async writeBinaryFile(path: string, data: Uint8Array): Promise<void> {
    await fsp.writeFile(path, data);
  }

  async exists(path: string): Promise<boolean> {
    try {
      await fsp.access(path);
      return true;
    } catch {
      return false;
    }
  }

  async stat(path: string): Promise<FileStat> {
    try {
      const st = await fsp.stat(path);
      return {
        exists: true,
        isFile: st.isFile(),
        isDirectory: st.isDirectory(),
        size: st.size,
        mtimeMs: st.mtimeMs,
      };
    } catch {
      return { exists: false, isFile: false, isDirectory: false, size: 0, mtimeMs: 0 };
    }
  }

  async mkdir(path: string, recursive = true): Promise<void> {
    await fsp.mkdir(path, { recursive });
  }

  async readdir(path: string): Promise<string[]> {
    try {
      return await fsp.readdir(path);
    } catch {
      return [];
    }
  }

  async remove(path: string, recursive = true): Promise<void> {
    await fsp.rm(path, { recursive, force: true });
  }

  async rename(from: string, to: string): Promise<void> {
    await fsp.rename(from, to);
  }

  async copy(from: string, to: string): Promise<void> {
    await fsp.copyFile(from, to);
  }
}
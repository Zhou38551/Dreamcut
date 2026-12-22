// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { app } from 'electron';
import { join } from 'node:path';
import { existsSync, mkdirSync, appendFileSync } from 'node:fs';

const logDir = () => join(app.getPath('userData'), 'logs');
const logFile = () => {
  const d = logDir();
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  return join(d, `${day}.log`);
};

function write(level: string, message: string, extra?: unknown): void {
  const time = new Date().toISOString();
  const detail = extra instanceof Error
    ? `\n${extra.stack ?? extra.message}`
    : extra !== undefined
      ? `\n${JSON.stringify(extra)}`
      : '';
  appendFileSync(logFile(), `[${time}] [${level}] ${message}${detail}\n`, 'utf-8');
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${level}] ${message}`, extra ?? '');
  }
}

export const logger = {
  info: (msg: string, extra?: unknown) => write('INFO', msg, extra),
  warn: (msg: string, extra?: unknown) => write('WARN', msg, extra),
  error: (msg: string, extra?: unknown) => write('ERROR', msg, extra),
};
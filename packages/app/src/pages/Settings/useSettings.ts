// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import type { AppSettings } from '../../../electron/ipc/types';
import { applyAppearance } from '../../../utils/theme';

const FALLBACK: AppSettings = {
  theme: 'dark',
  accentColor: 'blue',
  uiScale: 1,
  animations: true,
  parserEnabled: true,
  hardwareAcceleration: true,
  defaultResolution: '1080p',
  defaultFps: 30,
} as AppSettings;

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let disposed = false;
    window.api.settings
      .get()
      .then((s) => {
        if (disposed) return;
        setSettings(s);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!disposed) setLoading(false);
      });
    return () => {
      disposed = true;
    };
  }, []);

  const update = useCallback(
    async (patch: Partial<AppSettings>): Promise<void> => {
      const next = await window.api.settings.set(patch);
      setSettings(next);
      applyAppearance(next);
    },
    [],
  );

  return { settings, loading, update };
}
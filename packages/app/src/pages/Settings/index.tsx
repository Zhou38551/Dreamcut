// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@dreamcut/ui';
import { WindowControls } from '../../components/layout/WindowControls';
import { SettingsNav, type SettingsTab } from './components/SettingsNav';
import { GeneralSection } from './sections/GeneralSection';
import { MediaSection } from './sections/MediaSection';
import { ExportSection } from './sections/ExportSection';
import { AboutSection } from './sections/AboutSection';
import { useSettings } from './useSettings';
import './Settings.css';

export default function Settings() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<SettingsTab>('general');
  const { settings, loading, update } = useSettings();

  return (
    <div className="settings">
      <header className="settings__titlebar">
        <Button size="sm" variant="ghost" onClick={() => navigate('/')}>
          返回
        </Button>
        <h1 className="settings__title">设置</h1>
        <div className="settings__spacer" />
        <WindowControls />
      </header>

      <div className="settings__body">
        <SettingsNav active={tab} onChange={setTab} />
        <main className="settings__content">
          {loading ? (
            <p className="settings__loading">正在读取设置…</p>
          ) : (
            <>
              {tab === 'general' && (
                <GeneralSection settings={settings} update={update} />
              )}
              {tab === 'media' && (
                <MediaSection settings={settings} update={update} />
              )}
              {tab === 'export' && (
                <ExportSection settings={settings} update={update} />
              )}
              {tab === 'about' && <AboutSection />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
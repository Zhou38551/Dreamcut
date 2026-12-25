// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Drafts from './pages/Drafts';
import Create from './pages/Create';
import Editor from './pages/Editor';
import Export from './pages/Export';
import Settings from './pages/Settings';
import { applyAppearance } from './utils/theme';

export default function App() {
  useEffect(() => {
    let disposed = false;

    (async () => {
      try {
        const s = await window.api.settings.get();
        if (disposed) return;
        applyAppearance(s);
      } catch {
        // 读取失败保持默认深色主题，不阻断启动
      }
    })();

    return () => {
      disposed = true;
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/drafts" element={<Drafts />} />
      <Route path="/create" element={<Create />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/editor/video/:id" element={<Editor kind="video" />} />
      <Route path="/editor/image/:id" element={<Editor kind="image" />} />
      <Route path="/export/:id" element={<Export />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
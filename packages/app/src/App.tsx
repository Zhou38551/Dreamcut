// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Drafts from './pages/Drafts';

/** 临时占位页：真实界面写好后逐个替换 */
function Placeholder({ title }: { title: string }) {
  return (
    <div className="placeholder">
      <h1>{title}</h1>
      <p>该界面尚未实现</p>
    </div>
  );
}

export default function App() {
  // 启动时套用主题、主题色、缩放与动效开关
  useEffect(() => {
    let disposed = false;

    (async () => {
      try {
        const s = await window.api.settings.get();
        if (disposed) return;

        const resolved =
          s.theme === 'system'
            ? window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light'
            : s.theme;

        const root = document.documentElement;
        root.dataset.theme = resolved;
        root.dataset.accent = s.accentColor;
        root.dataset.animations = s.animations ? 'on' : 'off';
        root.style.fontSize = `${16 * s.uiScale}px`;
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
      <Route path="/create" element={<Placeholder title="创建草稿" />} />
      <Route path="/editor/video/:id" element={<Placeholder title="视频编辑" />} />
      <Route path="/editor/image/:id" element={<Placeholder title="图片编辑" />} />
      <Route path="/settings" element={<Placeholder title="设置" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
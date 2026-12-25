// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, useToast } from '@dreamcut/ui';
import type { AppSettings, ProjectSummary } from '../../../electron/ipc/types';
import { WindowControls } from '../../components/layout/WindowControls';
import { Logo } from './components/Logo';
import { TileGroup } from './components/TileGroup';
import { TileFlip } from './components/TileFlip';
import { MetroTile } from './components/MetroTile';
import { FolderIcon, GearIcon, PlusIcon } from './components/icons';
import './Home.css';

function resolveTheme(theme: AppSettings['theme']): 'dark' | 'light' {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export default function Home() {
  const navigate = useNavigate();
  const toast = useToast();
  const [drafts, setDrafts] = useState<ProjectSummary[]>([]);
  const [theme, setTheme] = useState<AppSettings['theme']>('dark');

  const loadDrafts = useCallback(async () => {
    try {
      setDrafts(await window.api.project.list());
    } catch {
      toast.show('草稿列表读取失败', { kind: 'error' });
    }
  }, [toast]);

  useEffect(() => {
    void loadDrafts();
    window.api.settings
      .get()
      .then((s) => setTheme(s.theme))
      .catch(() => undefined);
  }, [loadDrafts]);

  const openDraft = (draft: ProjectSummary) => {
    navigate(`/editor/${draft.type}/${draft.id}`);
  };

  const changeTheme = async (value: AppSettings['theme']) => {
    try {
      const next = await window.api.settings.set({ theme: value });
      setTheme(next.theme);
      document.documentElement.dataset.theme = resolveTheme(next.theme);
      toast.show('外观已更新', { kind: 'success', duration: 1200 });
    } catch {
      toast.show('主题切换失败', { kind: 'error' });
    }
  };

  const recent = drafts.slice(0, 3);
  const latest = drafts[0];

  return (
    <div className="home">
      <header className="home__titlebar">
        <Logo />
        <WindowControls />
      </header>

      <main className="home__body">
        <div className="home__hero">
          <h1 className="home__headline">开始你的下一支作品</h1>
          <p className="home__subline">
            {drafts.length > 0
              ? `${drafts.length} 个草稿待继续`
              : '还没有草稿，从一段素材开始'}
          </p>
        </div>

        <TileGroup>
          {/* ① 开始创作 */}
          <TileFlip
            front={
              <MetroTile
                emphasis
                badge="新建"
                icon={<PlusIcon />}
                title="开始创作"
                subtitle="导入素材，新建视频或图片草稿"
                hint="悬停查看快捷操作"
                onClick={() => navigate('/create')}
              />
            }
            back={
              <div className="tile-back">
                <span className="tile-back__label">开始创作</span>
                <div className="tile-back__actions">
                  <Button
                    size="sm"
                    variant="primary"
                    block
                    onClick={() => navigate('/create?type=video')}
                  >
                    新建视频草稿
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    block
                    onClick={() => navigate('/create?type=image')}
                  >
                    新建图片草稿
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    block
                    disabled={!latest}
                    onClick={() => latest && openDraft(latest)}
                  >
                    继续上次编辑
                  </Button>
                </div>
              </div>
            }
          />

          {/* ② 草稿 */}
          <TileFlip
            front={
              <MetroTile
                badge={`${drafts.length} 个`}
                icon={<FolderIcon />}
                title="草稿"
                subtitle="查看与继续编辑已有草稿"
                hint="悬停查看最近草稿"
                onClick={() => navigate('/drafts')}
              />
            }
            back={
              <div className="tile-back">
                <span className="tile-back__label">最近草稿</span>
                {recent.length > 0 ? (
                  <ul className="tile-back__list">
                    {recent.map((draft) => (
                      <li key={draft.id}>
                        <button
                          type="button"
                          className="tile-back__item"
                          title={draft.name}
                          onClick={() => openDraft(draft)}
                        >
                          {draft.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="tile-back__empty">暂无草稿</p>
                )}
                <div className="tile-back__actions">
                  <Button
                    size="sm"
                    variant="secondary"
                    block
                    onClick={() => navigate('/drafts')}
                  >
                    全部草稿
                  </Button>
                </div>
              </div>
            }
          />

          {/* ③ 设置 */}
          <TileFlip
            front={
              <MetroTile
                icon={<GearIcon />}
                title="设置"
                subtitle="外观、素材、导出与快捷键"
                hint="悬停快速切换外观"
                onClick={() => navigate('/settings')}
              />
            }
            back={
              <div className="tile-back">
                <span className="tile-back__label">快速外观</span>
                <div className="tile-back__themes">
                  <Button
                    size="sm"
                    variant={theme === 'dark' ? 'primary' : 'secondary'}
                    onClick={() => void changeTheme('dark')}
                  >
                    深色
                  </Button>
                  <Button
                    size="sm"
                    variant={theme === 'light' ? 'primary' : 'secondary'}
                    onClick={() => void changeTheme('light')}
                  >
                    浅色
                  </Button>
                  <Button
                    size="sm"
                    variant={theme === 'system' ? 'primary' : 'secondary'}
                    onClick={() => void changeTheme('system')}
                  >
                    跟随系统
                  </Button>
                </div>
                <div className="tile-back__actions">
                  <Button
                    size="sm"
                    variant="secondary"
                    block
                    onClick={() => navigate('/settings')}
         
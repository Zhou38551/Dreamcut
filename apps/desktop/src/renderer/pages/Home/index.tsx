import { useCallback, useMemo, useState } from 'react';
import { Tile, TileGrid, useTheme } from '@dreamcut/ui';
import { createDraft } from '@dreamcut/core';
import type { DraftKind } from '@dreamcut/core';
import { HOME_TILES, START_TILES, type TileDef } from './tiles';
import { TileIcon } from './TileIcon';
import './Home.css';

export interface HomeProps {
  draftCount: number;
  onCreateDraft: (kind: DraftKind) => void;
  onOpenDrafts: () => void;
  onOpenSettings: () => void;
}

type Screen = 'home' | 'start';

function newDraftId(): string {
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function Home({ draftCount, onCreateDraft, onOpenDrafts, onOpenSettings }: HomeProps) {
  const [screen, setScreen] = useState<Screen>('home');
  const [flipping, setFlipping] = useState<string | null>(null);

  const tiles = useMemo<TileDef[]>(
    () => (screen === 'home' ? HOME_TILES : START_TILES),
    [screen],
  );

  const handleTile = useCallback(
    (tile: TileDef) => {
      switch (tile.action) {
        case 'openDrafts':
          onOpenDrafts();
          break;
        case 'openSettings':
          onOpenSettings();
          break;
        case 'createVideo':
          if (screen === 'home') {
            setScreen('start');
          } else {
            setFlipping(tile.key);
            const draft = createDraft({ id: newDraftId(), kind: 'video' });
            setTimeout(() => {
              setFlipping(null);
              onCreateDraft(draft.kind);
            }, 220);
          }
          break;
        case 'createImage':
          setFlipping(tile.key);
          setTimeout(() => {
            setFlipping(null);
            onCreateDraft('image');
          }, 220);
          break;
        case 'back':
          setScreen('home');
          break;
        default:
          break;
      }
    },
    [screen, onCreateDraft, onOpenDrafts, onOpenSettings],
  );

  const title = screen === 'home' ? 'dreamcut' : '开始';

  return (
    <div className="dc-home">
      <div className="dc-home__scroll">
        {screen === 'start' ? (
          <button
            type="button"
            className="dc-home__back"
            onClick={() => setScreen('home')}
            aria-label="返回"
          >
            <TileIcon name="back" />
            <span>返回</span>
          </button>
        ) : null}

        <h1 className="dc-home__title">{title}</h1>
        <div className="dc-home__rule" />

        <TileGrid className={flipping ? 'dc-home__grid--flipping' : undefined}>
          {tiles.map((tile) => (
            <Tile
              key={tile.key}
              size={tile.size}
              color={tile.color}
              label={tile.label}
              icon={<TileIcon name={tile.icon} />}
              badge={tile.badgeKey === 'draftCount' ? draftCount : undefined}
              onClick={() => handleTile(tile)}
              className={flipping === tile.key ? 'dc-tile--flip' : undefined}
            />
          ))}
        </TileGrid>

        <div className="dc-home__meta">
          <span>v0.1.0</span>
          <span className="dc-home__meta-sep">·</span>
          <span>gpl-3.0</span>
        </div>
      </div>
    </div>
  );
}

export default Home;
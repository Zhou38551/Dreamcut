import type { CSSProperties, ReactNode } from 'react';
import './Tile.css';

export type TileSize = 'small' | 'medium' | 'wide' | 'large';

export type TileColor =
  | 'cyan'
  | 'magenta'
  | 'lime'
  | 'mango'
  | 'cobalt'
  | 'crimson'
  | 'emerald'
  | 'amber'
  | 'none';

export interface TileProps {
  size: TileSize;
  color: TileColor;
  label: string;
  /** 磁贴图标，建议 32~48px 线性 SVG */
  icon?: ReactNode;
  /** 角标数字，如草稿数量 */
  badge?: number | string;
  onClick?: () => void;
  disabled?: boolean;
  /** 自定义背景图（CSS background-image），仅 wide 磁贴建议使用 */
  backgroundImage?: string;
  className?: string;
  title?: string;
}

export function Tile({
  size,
  color,
  label,
  icon,
  badge,
  onClick,
  disabled = false,
  backgroundImage,
  className,
  title,
}: TileProps) {
  const style: CSSProperties = {};
  if (backgroundImage) {
    style.backgroundImage = backgroundImage;
  }

  const classes = [
    'dc-tile',
    `dc-tile--${size}`,
    `dc-tile--${color}`,
    disabled ? 'dc-tile--disabled' : '',
    backgroundImage ? 'dc-tile--image' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      style={style}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      title={title ?? label}
      aria-label={title ?? label}
    >
      <span className="dc-tile__content">
        {icon ? <span className="dc-tile__icon">{icon}</span> : null}
        <span className="dc-tile__label">{label}</span>
      </span>
      {badge !== undefined && badge !== '' ? (
        <span className="dc-tile__badge">{badge}</span>
      ) : null}
    </button>
  );
}
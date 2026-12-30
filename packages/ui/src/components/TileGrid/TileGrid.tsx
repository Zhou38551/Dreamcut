import type { ReactNode } from 'react';
import './TileGrid.css';

export interface TileGridProps {
  children: ReactNode;
  className?: string;
}

export function TileGrid({ children, className }: TileGridProps) {
  return <div className={['dc-tile-grid', className ?? ''].filter(Boolean).join(' ')}>{children}</div>;
}
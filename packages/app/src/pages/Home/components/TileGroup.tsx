// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

import type { ReactNode } from 'react';

export interface TileGroupProps {
  label?: string;
  children: ReactNode;
}

export function TileGroup({ label, children }: TileGroupProps) {
  return (
    <section className="tile-group">
      {label ? <h2 className="tile-group__label">{label}</h2> : null}
      <div className="tile-group__grid">{children}</div>
    </section>
  );
}
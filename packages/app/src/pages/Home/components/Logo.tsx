// SPDX-License-Identifier: GPL-3.0
// Copyright (c) 2026 DreamCut Contributors

export function Logo({ size = 20 }: { size?: number }) {
  return (
    <div className="home__logo">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="9" height="9" rx="2" fill="var(--accent)" />
        <rect
          x="13"
          y="2"
          width="9"
          height="9"
          rx="2"
          fill="currentColor"
          opacity="0.5"
        />
        <rect
          x="2"
          y="13"
          width="9"
          height="9"
          rx="2"
          fill="currentColor"
          opacity="0.5"
        />
        <rect
          x="13"
          y="13"
          width="9"
          height="9"
          rx="2"
          fill="var(--accent)"
          opacity="0.65"
        />
      </svg>
      <span className="home__wordmark">DreamCut</span>
    </div>
  );
}
export function TileIcon({ name }: { name: string }) {
  const common = {
    viewBox: '0 0 24 24',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
    focusable: false,
  } as const;

  switch (name) {
    case 'play':
      return (
        <svg {...common}>
          <path d="M8 5l11 7-11 7V5z" />
        </svg>
      );
    case 'folder':
      return (
        <svg {...common}>
          <path d="M3 7h6l2 2h10v10H3V7z" />
        </svg>
      );
    case 'gear':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        </svg>
      );
    case 'video':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="12" height="12" rx="0" />
          <path d="M15 10l6-3v10l-6-3z" />
        </svg>
      );
    case 'image':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="0" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="M4 18l5-5 4 4 3-2 4 4" />
        </svg>
      );
    case 'back':
      return (
        <svg {...common}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      );
    default:
      return null;
  }
}
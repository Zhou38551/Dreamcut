import { createContext, useContext, useEffect, useState } from 'react';

export type ThemeName = 'editor' | 'metro';

const STORAGE_KEY = 'dreamcut.theme';

export function applyTheme(theme: ThemeName): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* 忽略存储失败 */
  }
}

export function readStoredTheme(): ThemeName {
  if (typeof localStorage === 'undefined') return 'metro';
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'editor' ? 'editor' : 'metro';
}

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'metro',
  setTheme: () => undefined,
});

export function ThemeProvider({
  children,
  initial,
}: {
  children: React.ReactNode;
  initial?: ThemeName;
}) {
  const [theme, setThemeState] = useState<ThemeName>(initial ?? readStoredTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = (t: ThemeName) => setThemeState(t);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
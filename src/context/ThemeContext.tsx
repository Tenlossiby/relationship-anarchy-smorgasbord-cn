'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';
export type Edition = 'paper' | 'olive' | 'night';
type DayEdition = Exclude<Edition, 'night'>;
const dayKey = 'ra_day_edition';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  effectiveTheme: 'light' | 'dark';
  edition: Edition;
  setEdition: (edition: Edition) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');
  const [day, setDay] = useState<DayEdition>('paper');
  const [systemDark, setSystemDark] = useState(false);
  const [ready, setReady] = useState(false);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    localStorage.setItem('theme', next);
  }, []);

  const setEdition = useCallback((next: Edition) => {
    if (next !== 'night') {
      setDay(next);
      localStorage.setItem(dayKey, next);
    }
    setTheme(next === 'night' ? 'dark' : 'light');
  }, [setTheme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener('change', update);

    if (localStorage.getItem(dayKey) === 'olive') setDay('olive');
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') setThemeState(saved);

    // A link to a specific look works just like picking it in the menu.
    const url = new URL(window.location.href);
    const look = url.searchParams.get('look');
    if (look === 'paper' || look === 'olive' || look === 'night') {
      setEdition(look);
      url.searchParams.delete('look');
      window.history.replaceState(window.history.state, '', url);
    }
    setReady(true);
    return () => media.removeEventListener('change', update);
  }, [setEdition]);

  const effectiveTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  const edition = effectiveTheme === 'dark' ? 'night' : day;
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(effectiveTheme);
    root.dataset.edition = edition;
    const color = getComputedStyle(root).getPropertyValue('--background').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [ready, effectiveTheme, edition]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, effectiveTheme, edition, setEdition }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}

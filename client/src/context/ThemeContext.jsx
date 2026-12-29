import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'findit_theme';

/**
 * Manages Light / Dark theme state globally across Tailwind `dark:` classes
 * and Recharts visualizations while persisting user preference locally.
 */
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined' || !window.localStorage?.getItem) return 'light';
    return window.localStorage.getItem(STORAGE_KEY) || 'light';
  });

  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (event) => setSystemDark(event.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    if (typeof window !== 'undefined' && window.localStorage?.setItem) {
      window.localStorage.setItem(STORAGE_KEY, theme);
    }
  }, [isDark, theme]);

  const setTheme = (nextTheme) => {
    if (['light', 'dark', 'system'].includes(nextTheme)) {
      setThemeState(nextTheme);
    }
  };

  const toggleTheme = () => {
    setThemeState(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

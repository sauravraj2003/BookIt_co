import { useEffect } from 'react';
import { useStoreKey } from './store-helpers';

/** @typedef {'light'|'dark'|'eye-comfort'} Theme */

export function useTheme() {
  const [theme, setTheme] = useStoreKey('campus:theme', 'light');

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.classList.remove('theme-light', 'theme-dark', 'theme-eye-comfort');
    html.classList.add(`theme-${theme}`);
  }, [theme]);

  return { theme, setTheme };
}

export function ThemeProvider({ children }) {
  useTheme();
  return children;
}

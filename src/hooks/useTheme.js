import { useEffect } from 'react';
import { toCssVarMap } from '../utils/themeUtils';

export const useTheme = (theme, settings) => {
  useEffect(() => {
    if (!theme) {
      return;
    }

    const root = document.documentElement;
    root.setAttribute('data-theme', theme.id);
    root.setAttribute('data-mode', theme.mode);

    const cssVars = toCssVarMap(theme, settings);
    Object.entries(cssVars).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
  }, [theme, settings]);
};

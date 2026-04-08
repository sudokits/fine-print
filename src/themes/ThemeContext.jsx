import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultThemeId, themePresets } from './presets';
import { createUniqueThemeId, isThemeShapeValid } from '../utils/themeUtils';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [themeId, setThemeId] = useLocalStorage('md_theme', defaultThemeId);
  const [themeOverrides, setThemeOverrides] = useLocalStorage('md_theme_overrides', {});
  const [customThemes, setCustomThemes] = useLocalStorage('md_themes_custom', []);

  const allThemes = useMemo(() => [...themePresets, ...customThemes], [customThemes]);

  const baseTheme = useMemo(() => {
    return allThemes.find((theme) => theme.id === themeId) ?? allThemes[0];
  }, [allThemes, themeId]);

  const activeOverrides = useMemo(() => {
    return themeOverrides?.[baseTheme.id] ?? {};
  }, [baseTheme.id, themeOverrides]);

  const activeTheme = useMemo(() => {
    return {
      ...baseTheme,
      ...activeOverrides,
    };
  }, [activeOverrides, baseTheme]);

  const setTheme = (nextThemeId) => {
    setThemeId(nextThemeId);
  };

  const updateThemeOverride = (field, value) => {
    setThemeOverrides((prev) => ({
      ...prev,
      [baseTheme.id]: {
        ...(prev?.[baseTheme.id] ?? {}),
        [field]: value,
      },
    }));
  };

  const clearThemeOverrides = () => {
    setThemeOverrides((prev) => ({
      ...prev,
      [baseTheme.id]: {},
    }));
  };

  const saveCustomTheme = (theme) => {
    if (!isThemeShapeValid(theme)) {
      throw new Error('Invalid theme schema.');
    }

    setCustomThemes((prev) => {
      const exists = prev.some((item) => item.id === theme.id);

      if (!exists) {
        return [...prev, theme];
      }

      return prev.map((item) => (item.id === theme.id ? theme : item));
    });
  };

  const duplicateTheme = (sourceTheme = activeTheme) => {
    const existingIds = new Set(allThemes.map((theme) => theme.id));
    const nextName = `${sourceTheme.name} Copy`;
    const nextId = createUniqueThemeId(nextName, existingIds);

    const duplicated = {
      ...sourceTheme,
      id: nextId,
      name: nextName,
    };

    saveCustomTheme(duplicated);
    setThemeId(duplicated.id);
    return duplicated;
  };

  const updateCustomTheme = (customThemeId, patch) => {
    setCustomThemes((prev) =>
      prev.map((theme) =>
        theme.id === customThemeId
          ? {
              ...theme,
              ...patch,
            }
          : theme,
      ),
    );
  };

  const removeCustomTheme = (customThemeId) => {
    setCustomThemes((prev) => prev.filter((theme) => theme.id !== customThemeId));

    if (themeId === customThemeId) {
      setThemeId(defaultThemeId);
    }
  };

  const importTheme = (incomingTheme) => {
    if (!isThemeShapeValid(incomingTheme)) {
      throw new Error('Imported theme does not match schema.');
    }

    const existingIds = new Set(allThemes.map((theme) => theme.id));
    const safeId = existingIds.has(incomingTheme.id)
      ? createUniqueThemeId(incomingTheme.name, existingIds)
      : incomingTheme.id;

    const safeTheme = {
      ...incomingTheme,
      id: safeId,
    };

    saveCustomTheme(safeTheme);
    setThemeId(safeTheme.id);
    return safeTheme;
  };

  const isCustomTheme = customThemes.some((theme) => theme.id === baseTheme.id);

  const value = {
    activeTheme,
    activeOverrides,
    allThemes,
    baseTheme,
    customThemes,
    isCustomTheme,
    setTheme,
    themeId: baseTheme.id,
    updateThemeOverride,
    clearThemeOverrides,
    duplicateTheme,
    updateCustomTheme,
    saveCustomTheme,
    removeCustomTheme,
    importTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useThemeContext = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }

  return context;
};

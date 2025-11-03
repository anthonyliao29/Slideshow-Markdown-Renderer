import type { ThemeConfig } from '../types';

export const THEMES: Record<string, ThemeConfig> = {
  'caution-tape': {
    name: 'caution-tape',
    cssClass: 'slide-component-theme-caution-tape'
  },
  'caution-tape-robotics': {
    name: 'caution-tape-robotics',
    cssClass: 'slide-component-theme-caution-tape-robotics'
  },
  'cyber': {
    name: 'cyber',
    cssClass: 'slide-component-theme-cyber'
  },
  'default': {
    name: 'default',
    cssClass: 'slide-component-theme-default'
  },
  'kids-stem': {
    name: 'kids-stem',
    cssClass: 'slide-component-theme-kids-stem'
  },
  'ocean': {
    name: 'ocean',
    cssClass: 'slide-component-theme-ocean'
  }
};

export const getThemeConfig = (themeName: string): ThemeConfig => {
  const theme = THEMES[themeName];
  if (!theme) {
    console.warn(`Theme "${themeName}" not found, falling back to default`);
    return THEMES['default'];
  }
  return theme;
};

export const validateTheme = (themeName: string): boolean => {
  return themeName in THEMES;
};

export const applyTheme = (themeName: string): string => {
  const theme = getThemeConfig(themeName);
  return theme.cssClass;
};

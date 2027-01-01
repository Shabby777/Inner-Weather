import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import type { ThemePreference, WeatherCondition } from '@/domain/types';
import {
  DARK_COLORS,
  DEFAULT_SKY_WEATHER,
  LIGHT_COLORS,
  WEATHER_PALETTES,
  type ResolvedColorScheme,
  type SkyPalette,
  type ThemeColors,
} from './tokens';

interface AppThemeValue {
  preference: ThemePreference;
  scheme: ResolvedColorScheme;
  colors: ThemeColors;
  getSkyPalette: (weather?: WeatherCondition | null) => SkyPalette;
}

const AppThemeContext = createContext<AppThemeValue | null>(null);

export function AppThemeProvider({
  preference,
  children,
}: {
  preference: ThemePreference;
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const scheme: ResolvedColorScheme =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const value = useMemo<AppThemeValue>(() => {
    const colors = scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
    const palettes = WEATHER_PALETTES[scheme];
    const defaultKey = DEFAULT_SKY_WEATHER[scheme];
    return {
      preference,
      scheme,
      colors,
      getSkyPalette: (weather) => (weather ? palettes[weather] : palettes[defaultKey]),
    };
  }, [preference, scheme]);

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}

export function useAppTheme(): AppThemeValue {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }
  return ctx;
}

import type { WeatherCondition } from '@/domain/types';

export type ResolvedColorScheme = 'light' | 'dark';

export interface SkyPalette {
  gradient: [string, string, string];
  orbColor: string;
  orbOpacity: number;
  accent: string;
  accentSoft: string;
  tint: string;
}

export interface ThemeColors {
  scheme: ResolvedColorScheme;
  text: string;
  textSecondary: string;
  textMuted: string;
  surface: string;
  surfaceStrong: string;
  surfaceBorder: string;
  surfacePressed: string;
  tabBarBackground: string;
  tabBarBorder: string;
  primary: string;
  primaryText: string;
  accentWarm: string;
  accentCalm: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  moodLine: string;
  energyLine: string;
  stressLine: string;
  track: string;
}

export const LIGHT_COLORS: ThemeColors = {
  scheme: 'light',
  text: '#1B2432',
  textSecondary: '#4A596D',
  textMuted: '#6D7B8E',
  surface: 'rgba(255, 255, 255, 0.76)',
  surfaceStrong: 'rgba(255, 255, 255, 0.92)',
  surfaceBorder: 'rgba(27, 36, 50, 0.08)',
  surfacePressed: 'rgba(255, 255, 255, 0.58)',
  tabBarBackground: 'rgba(248, 250, 253, 0.94)',
  tabBarBorder: 'rgba(27, 36, 50, 0.08)',
  primary: '#26425A',
  primaryText: '#F8FAFC',
  accentWarm: '#D08B4D',
  accentCalm: '#4F7A94',
  accentSoft: 'rgba(79, 122, 148, 0.14)',
  danger: '#A64D4D',
  dangerSoft: 'rgba(166, 77, 77, 0.12)',
  moodLine: '#3B6F8F',
  energyLine: '#C48A45',
  stressLine: '#7E658C',
  track: 'rgba(27, 36, 50, 0.09)',
};

export const DARK_COLORS: ThemeColors = {
  scheme: 'dark',
  text: '#EDF2F7',
  textSecondary: '#BAC6D6',
  textMuted: '#8B9BB0',
  surface: 'rgba(18, 27, 44, 0.68)',
  surfaceStrong: 'rgba(23, 35, 56, 0.88)',
  surfaceBorder: 'rgba(237, 242, 247, 0.11)',
  surfacePressed: 'rgba(28, 41, 66, 0.78)',
  tabBarBackground: 'rgba(12, 19, 32, 0.94)',
  tabBarBorder: 'rgba(237, 242, 247, 0.09)',
  primary: '#D7E5F3',
  primaryText: '#132032',
  accentWarm: '#E3AD74',
  accentCalm: '#88B4CF',
  accentSoft: 'rgba(136, 180, 207, 0.18)',
  danger: '#DF8B8B',
  dangerSoft: 'rgba(223, 139, 139, 0.16)',
  moodLine: '#7EB7D8',
  energyLine: '#E2B170',
  stressLine: '#B49AC4',
  track: 'rgba(237, 242, 247, 0.12)',
};

export const WEATHER_PALETTES: Record<ResolvedColorScheme, Record<WeatherCondition, SkyPalette>> = {
  light: {
    sunny: {
      gradient: ['#DCEBF7', '#F2F4EE', '#F8E9D4'],
      orbColor: '#F5C982',
      orbOpacity: 0.42,
      accent: '#C4813D',
      accentSoft: 'rgba(245, 201, 130, 0.28)',
      tint: '#EBA958',
    },
    partly_cloudy: {
      gradient: ['#CFDFF0', '#E8EFF5', '#F4F2EE'],
      orbColor: '#F6DFB5',
      orbOpacity: 0.34,
      accent: '#4F7A99',
      accentSoft: 'rgba(79, 122, 153, 0.18)',
      tint: '#6F97B3',
    },
    overcast: {
      gradient: ['#C9D2DC', '#DCE2E8', '#ECEFF2'],
      orbColor: '#FFFFFF',
      orbOpacity: 0.28,
      accent: '#596778',
      accentSoft: 'rgba(89, 103, 120, 0.16)',
      tint: '#7A8899',
    },
    rainy: {
      gradient: ['#B8CBE0', '#D4DFEB', '#E6ECF2'],
      orbColor: '#8FB2CE',
      orbOpacity: 0.28,
      accent: '#3F6582',
      accentSoft: 'rgba(63, 101, 130, 0.18)',
      tint: '#587F9E',
    },
    stormy: {
      gradient: ['#A9B5CC', '#C9CDD9', '#E2DFE7'],
      orbColor: '#7C7D9F',
      orbOpacity: 0.26,
      accent: '#5A557A',
      accentSoft: 'rgba(90, 85, 122, 0.18)',
      tint: '#6F6891',
    },
    foggy: {
      gradient: ['#CBD4D3', '#DFE6E3', '#EEF0EC'],
      orbColor: '#F4F6F1',
      orbOpacity: 0.4,
      accent: '#526B69',
      accentSoft: 'rgba(82, 107, 105, 0.16)',
      tint: '#738C89',
    },
    windy: {
      gradient: ['#C1DDE2', '#DCECEF', '#EFF3F4'],
      orbColor: '#98C7CE',
      orbOpacity: 0.3,
      accent: '#3B727B',
      accentSoft: 'rgba(59, 114, 123, 0.18)',
      tint: '#599099',
    },
    calm_night: {
      gradient: ['#C5CCE3', '#DCE0EE', '#EFEBF0'],
      orbColor: '#E8E3F6',
      orbOpacity: 0.4,
      accent: '#535B8C',
      accentSoft: 'rgba(83, 91, 140, 0.16)',
      tint: '#6F78AB',
    },
  },
  dark: {
    sunny: {
      gradient: ['#122238', '#1F3147', '#3E3330'],
      orbColor: '#E4AE6A',
      orbOpacity: 0.26,
      accent: '#E9B97D',
      accentSoft: 'rgba(233, 185, 125, 0.2)',
      tint: '#E4AE6A',
    },
    partly_cloudy: {
      gradient: ['#0F1A2D', '#1B2D45', '#27394F'],
      orbColor: '#A9C4DC',
      orbOpacity: 0.18,
      accent: '#8CB6D4',
      accentSoft: 'rgba(140, 182, 212, 0.2)',
      tint: '#8CB6D4',
    },
    overcast: {
      gradient: ['#111722', '#1C2432', '#26303E'],
      orbColor: '#9BA9BB',
      orbOpacity: 0.14,
      accent: '#9FB0C4',
      accentSoft: 'rgba(159, 176, 196, 0.18)',
      tint: '#9FB0C4',
    },
    rainy: {
      gradient: ['#0D1827', '#16283E', '#1E3349'],
      orbColor: '#6993B8',
      orbOpacity: 0.2,
      accent: '#81B0D4',
      accentSoft: 'rgba(129, 176, 212, 0.2)',
      tint: '#76A6CC',
    },
    stormy: {
      gradient: ['#111322', '#1C1E35', '#2A2742'],
      orbColor: '#8B81B5',
      orbOpacity: 0.22,
      accent: '#AFA6D6',
      accentSoft: 'rgba(175, 166, 214, 0.2)',
      tint: '#9B92C4',
    },
    foggy: {
      gradient: ['#111A1E', '#1C2A2D', '#283638'],
      orbColor: '#98B2AF',
      orbOpacity: 0.16,
      accent: '#9CB8B5',
      accentSoft: 'rgba(156, 184, 181, 0.18)',
      tint: '#91ADA9',
    },
    windy: {
      gradient: ['#0D1D24', '#162F38', '#1F3F47'],
      orbColor: '#75AEB8',
      orbOpacity: 0.2,
      accent: '#86C3CC',
      accentSoft: 'rgba(134, 195, 204, 0.2)',
      tint: '#73B2BC',
    },
    calm_night: {
      gradient: ['#0B1120', '#161F38', '#232B4A'],
      orbColor: '#C5C0E8',
      orbOpacity: 0.2,
      accent: '#B3B8E8',
      accentSoft: 'rgba(179, 184, 232, 0.2)',
      tint: '#A2A8DB',
    },
  },
};

export const DEFAULT_SKY_WEATHER: Record<ResolvedColorScheme, WeatherCondition> = {
  light: 'partly_cloudy',
  dark: 'calm_night',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const FONTS = {
  serifRegular: 'Newsreader_400Regular',
  serifMedium: 'Newsreader_500Medium',
  sansRegular: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

import React from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  MoonStar,
  Sun,
  Wind,
} from 'lucide-react-native';
import type { WeatherCondition } from '@/domain/types';
import { useAppTheme } from '@/theme/ThemeProvider';

interface WeatherGlyphProps {
  weather: WeatherCondition;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function WeatherGlyph({
  weather,
  size = 24,
  color,
  strokeWidth = 1.75,
}: WeatherGlyphProps) {
  const { getSkyPalette } = useAppTheme();
  const iconColor = color ?? getSkyPalette(weather).accent;

  switch (weather) {
    case 'sunny':
      return <Sun size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'partly_cloudy':
      return <CloudSun size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'overcast':
      return <Cloud size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'rainy':
      return <CloudRain size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'stormy':
      return <CloudLightning size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'foggy':
      return <CloudFog size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'windy':
      return <Wind size={size} color={iconColor} strokeWidth={strokeWidth} />;
    case 'calm_night':
      return <MoonStar size={size} color={iconColor} strokeWidth={strokeWidth} />;
  }
}

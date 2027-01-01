import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import type { WeatherCondition } from '@/domain/types';
import { useAppTheme } from '@/theme/ThemeProvider';

interface SkyBackgroundProps {
  weather?: WeatherCondition | null;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function SkyBackground({ weather, children, style }: SkyBackgroundProps) {
  const { getSkyPalette } = useAppTheme();
  const palette = getSkyPalette(weather);

  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={palette.gradient}
        locations={[0, 0.52, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.orbLayer]}>
        <Svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMin slice">
          <Defs>
            <RadialGradient id="skyOrb" cx="72%" cy="18%" r="48%">
              <Stop offset="0%" stopColor={palette.orbColor} stopOpacity={palette.orbOpacity} />
              <Stop offset="55%" stopColor={palette.orbColor} stopOpacity={palette.orbOpacity * 0.28} />
              <Stop offset="100%" stopColor={palette.orbColor} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="288" cy="74" r="190" fill="url(#skyOrb)" />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orbLayer: {
    height: 440,
  },
});

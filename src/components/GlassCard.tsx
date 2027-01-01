import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { RADII, SPACING } from '@/theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  strong?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function GlassCard({
  children,
  style,
  strong = false,
  onPress,
  accessibilityLabel,
  accessibilityHint,
}: GlassCardProps) {
  const { colors } = useAppTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: strong ? colors.surfaceStrong : colors.surface,
    borderColor: colors.surfaceBorder,
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [
          styles.card,
          cardStyle,
          pressed && { backgroundColor: colors.surfacePressed, transform: [{ scale: 0.992 }] },
          style,
        ]}>
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.card, cardStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.lg,
  },
});

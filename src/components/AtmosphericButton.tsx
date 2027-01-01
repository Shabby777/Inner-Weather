import React from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useAppData } from '@/data/AppDataContext';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerImpactHaptic } from '@/utils/haptics';

interface AtmosphericButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
  accessibilityHint?: string;
}

export function AtmosphericButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  style,
  fullWidth = false,
  accessibilityHint,
}: AtmosphericButtonProps) {
  const { colors } = useAppTheme();
  const { preferences } = useAppData();

  const bgColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.surfaceStrong
        : variant === 'danger'
          ? colors.dangerSoft
          : 'transparent';

  const borderColor =
    variant === 'secondary'
      ? colors.surfaceBorder
      : variant === 'danger'
        ? 'transparent'
        : 'transparent';

  const textColor =
    variant === 'primary'
      ? colors.primaryText
      : variant === 'danger'
        ? colors.danger
        : colors.text;

  const handlePress = () => {
    if (disabled) return;
    triggerImpactHaptic(preferences.hapticsEnabled);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === 'secondary' ? 1 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.84 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}>
      {icon}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    letterSpacing: 0.1,
  },
});

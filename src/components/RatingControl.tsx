import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

interface RatingControlProps {
  title: string;
  value: number; // 1..5
  labels: Record<number, string>;
  accentColor?: string;
  onChange: (value: number) => void;
}

const STEPS = [1, 2, 3, 4, 5] as const;

export function RatingControl({
  title,
  value,
  labels,
  accentColor,
  onChange,
}: RatingControlProps) {
  const { colors } = useAppTheme();
  const activeColor = accentColor ?? colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.currentLabel, { color: colors.textSecondary }]}>
          {labels[value]} · {value}/5
        </Text>
      </View>

      <View
        style={styles.track}
        accessibilityRole="radiogroup"
        accessibilityLabel={`${title}, currently ${labels[value]} (${value} out of 5)`}>
        {STEPS.map((step) => {
          const selected = step === value;
          const filled = step <= value;
          return (
            <Pressable
              key={step}
              onPress={() => onChange(step)}
              accessibilityRole="radio"
              accessibilityLabel={`${title} ${step} of 5, ${labels[step]}`}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.step,
                {
                  backgroundColor: selected
                    ? activeColor
                    : filled
                      ? `${activeColor}28`
                      : colors.track,
                  borderColor: selected ? activeColor : 'transparent',
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <Text
                style={[
                  styles.stepText,
                  {
                    color: selected
                      ? colors.scheme === 'dark' && activeColor === colors.primary
                        ? colors.primaryText
                        : '#FFFFFF'
                      : colors.text,
                  },
                ]}>
                {step}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.edgeLabels}>
        <Text style={[styles.edgeText, { color: colors.textMuted }]}>{labels[1]}</Text>
        <Text style={[styles.edgeText, { color: colors.textMuted }]}>{labels[5]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  currentLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  track: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  step: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  stepText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  edgeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  edgeText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
});

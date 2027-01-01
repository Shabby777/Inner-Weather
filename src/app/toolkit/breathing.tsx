import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { useAppData } from '@/data/AppDataContext';
import { BREATHING_CADENCES } from '@/domain/prompts';
import type { BreathingCadenceId } from '@/domain/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

export default function BreathingScreen() {
  const insets = useSafeAreaInsets();
  const { colors, getSkyPalette } = useAppTheme();
  const { preferences } = useAppData();
  const palette = getSkyPalette('calm_night');

  const [cadenceId, setCadenceId] = useState<BreathingCadenceId>('box');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(BREATHING_CADENCES[0].phases[0].seconds);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  const haloScale = useSharedValue(0.72);
  const innerScale = useSharedValue(0.8);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cadence =
    BREATHING_CADENCES.find((c) => c.id === cadenceId) ?? BREATHING_CADENCES[0];
  const currentPhase = cadence.phases[phaseIdx] ?? cadence.phases[0];

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  const resetSession = (nextCadenceId?: BreathingCadenceId) => {
    const target =
      BREATHING_CADENCES.find((c) => c.id === (nextCadenceId ?? cadenceId)) ??
      BREATHING_CADENCES[0];
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(target.phases[0].seconds);
    setCyclesCompleted(0);
    haloScale.value = withTiming(0.72, { duration: 400 });
    innerScale.value = withTiming(0.8, { duration: 400 });
  };

  useEffect(() => {
    if (!running) {
      if (tickRef.current) clearInterval(tickRef.current);
      return;
    }

    const phase = cadence.phases[phaseIdx] ?? cadence.phases[0];
    if (!reduceMotion) {
      const targetScale =
        phase.key === 'inhale'
          ? 1.18
          : phase.key === 'hold_in'
            ? 1.18
            : phase.key === 'exhale'
              ? 0.68
              : 0.68;
      const targetInner =
        phase.key === 'inhale' || phase.key === 'hold_in' ? 1.08 : 0.76;

      haloScale.value = withTiming(targetScale, {
        duration: phase.seconds * 1000,
        easing: Easing.inOut(Easing.ease),
      });
      innerScale.value = withTiming(targetInner, {
        duration: phase.seconds * 1000,
        easing: Easing.inOut(Easing.ease),
      });
    }

    tickRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (phaseIdx + 1) % cadence.phases.length;
        if (nextIdx === 0) {
          setCyclesCompleted((c) => c + 1);
        }
        triggerSelectionHaptic(preferences.hapticsEnabled);
        setPhaseIdx(nextIdx);
        return cadence.phases[nextIdx].seconds;
      });
    }, 1000);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [running, phaseIdx, cadence, reduceMotion, preferences.hapticsEnabled, haloScale, innerScale]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: innerScale.value }],
  }));

  return (
    <SkyBackground weather="calm_night">
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + SPACING.md, paddingBottom: Math.max(insets.bottom, SPACING.xl) },
        ]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back to toolkit"
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Breathing Space</Text>
          <Pressable
            onPress={() => resetSession()}
            accessibilityRole="button"
            accessibilityLabel="Reset session"
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
            <RotateCcw size={18} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.cadenceRow}>
          {BREATHING_CADENCES.map((item) => {
            const active = item.id === cadenceId;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  setCadenceId(item.id);
                  resetSession(item.id);
                }}
                style={[
                  styles.cadenceChip,
                  {
                    backgroundColor: active ? colors.surfaceStrong : colors.surface,
                    borderColor: active ? palette.accent : colors.surfaceBorder,
                  },
                ]}>
                <Text style={[styles.cadenceName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.cadencePattern, { color: colors.textMuted }]}>
                  {item.patternLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.stage}>
          <View style={styles.orbWrap}>
            <Animated.View
              style={[
                styles.outerHalo,
                { backgroundColor: palette.accentSoft, borderColor: `${palette.accent}40` },
                outerStyle,
              ]}
            />
            <Animated.View
              style={[
                styles.innerHalo,
                { backgroundColor: colors.surfaceStrong, borderColor: palette.accent },
                innerStyle,
              ]}>
              <Text style={[styles.secondsText, { color: colors.text }]}>
                {running ? secondsLeft : '·'}
              </Text>
            </Animated.View>
          </View>

          <Text style={[styles.phaseLabel, { color: colors.text }]}>
            {running ? currentPhase.label : 'Ready when you are'}
          </Text>
          <Text style={[styles.phaseSub, { color: colors.textSecondary }]}>
            {running
              ? `${cyclesCompleted} ${cyclesCompleted === 1 ? 'cycle' : 'cycles'} completed`
              : cadence.subtitle}
          </Text>
        </View>

        <GlassCard style={styles.actionsCard}>
          <AtmosphericButton
            label={running ? 'Pause' : 'Begin breathing'}
            icon={
              running ? (
                <Pause size={18} color={colors.primaryText} />
              ) : (
                <Play size={18} color={colors.primaryText} />
              )
            }
            onPress={() => setRunning((r) => !r)}
            fullWidth
          />
          <Text style={[styles.tip, { color: colors.textMuted }]}>
            Drop your shoulders and soften your jaw. Pause anytime.
          </Text>
        </GlassCard>
      </View>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
  },
  cadenceRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  cadenceChip: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1.2,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 2,
  },
  cadenceName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    textAlign: 'center',
  },
  cadencePattern: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  orbWrap: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerHalo: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1.5,
  },
  innerHalo: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondsText: {
    fontFamily: FONTS.serifRegular,
    fontSize: 42,
  },
  phaseLabel: {
    fontFamily: FONTS.serifRegular,
    fontSize: 28,
    textAlign: 'center',
  },
  phaseSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    textAlign: 'center',
  },
  actionsCard: {
    gap: SPACING.md,
    alignItems: 'center',
  },
  tip: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    textAlign: 'center',
  },
});

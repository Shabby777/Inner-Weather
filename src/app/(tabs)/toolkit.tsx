import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  BookOpen,
  Eye,
  HeartHandshake,
  Wind,
} from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { useAppData } from '@/data/AppDataContext';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, SPACING } from '@/theme/tokens';

export default function ToolkitScreen() {
  const insets = useSafeAreaInsets();
  const { colors, getSkyPalette } = useAppTheme();
  const { latestTodayCheckIn, journalEntries } = useAppData();
  const sky = getSkyPalette(latestTodayCheckIn?.weather ?? null);

  return (
    <SkyBackground weather={latestTodayCheckIn?.weather ?? null}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + SPACING.md, paddingBottom: SPACING.xxxl + 28 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Grounding Toolkit</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Short, quiet practices to steady your breath and mind whenever you need them.
          </Text>
        </View>

        <View style={styles.grid}>
          <GlassCard
            onPress={() => router.push('/toolkit/breathing')}
            accessibilityLabel="Open Breathing Space"
            style={styles.toolCard}>
            <View style={[styles.iconWrap, { backgroundColor: sky.accentSoft }]}>
              <Wind size={24} color={sky.accent} strokeWidth={1.75} />
            </View>
            <View style={styles.toolBody}>
              <Text style={[styles.toolTitle, { color: colors.text }]}>Breathing Space</Text>
              <Text style={[styles.toolDesc, { color: colors.textSecondary }]}>
                Animated sky halo guiding Box (4-4-4-4), Calm Unwind (4-6), and Deep Rest (4-7-8).
              </Text>
            </View>
            <View style={styles.toolFooter}>
              <Text style={[styles.toolMeta, { color: colors.textMuted }]}>1–3 min · Optional haptics</Text>
              <ArrowRight size={17} color={colors.textMuted} />
            </View>
          </GlassCard>

          <GlassCard
            onPress={() => router.push('/toolkit/grounding')}
            accessibilityLabel="Open 5-4-3-2-1 Sensory Grounding"
            style={styles.toolCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
              <Eye size={24} color={colors.accentCalm} strokeWidth={1.75} />
            </View>
            <View style={styles.toolBody}>
              <Text style={[styles.toolTitle, { color: colors.text }]}>
                5-4-3-2-1 Grounding
              </Text>
              <Text style={[styles.toolDesc, { color: colors.textSecondary }]}>
                A step-by-step sensory check-in to gently return to the present room.
              </Text>
            </View>
            <View style={styles.toolFooter}>
              <Text style={[styles.toolMeta, { color: colors.textMuted }]}>2–4 min · Interactive</Text>
              <ArrowRight size={17} color={colors.textMuted} />
            </View>
          </GlassCard>

          <GlassCard
            onPress={() => router.push('/toolkit/journal')}
            accessibilityLabel="Open Quick Reflection Journal"
            style={styles.toolCard}>
            <View style={[styles.iconWrap, { backgroundColor: 'rgba(208, 139, 77, 0.16)' }]}>
              <BookOpen size={24} color={colors.accentWarm} strokeWidth={1.75} />
            </View>
            <View style={styles.toolBody}>
              <Text style={[styles.toolTitle, { color: colors.text }]}>Quick Journal</Text>
              <Text style={[styles.toolDesc, { color: colors.textSecondary }]}>
                Gentle rotating prompts and a distraction-free space stored strictly on this device.
              </Text>
            </View>
            <View style={styles.toolFooter}>
              <Text style={[styles.toolMeta, { color: colors.textMuted }]}>
                {journalEntries.length}{' '}
                {journalEntries.length === 1 ? 'reflection saved' : 'reflections saved'}
              </Text>
              <ArrowRight size={17} color={colors.textMuted} />
            </View>
          </GlassCard>

          <GlassCard
            strong
            onPress={() => router.push('/support')}
            accessibilityLabel="Open India support and crisis helplines"
            style={styles.supportCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
              <HeartHandshake size={24} color={colors.accentCalm} strokeWidth={1.75} />
            </View>
            <View style={styles.toolBody}>
              <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
                ALWAYS HERE · INDIA
              </Text>
              <Text style={[styles.toolTitle, { color: colors.text }]}>
                Support &amp; Crisis Resources
              </Text>
              <Text style={[styles.toolDesc, { color: colors.textSecondary }]}>
                Free, confidential helplines including Tele-MANAS (14416), Vandrevala Foundation,
                iCALL, and emergency 112.
              </Text>
            </View>
            <View style={styles.toolFooter}>
              <Text style={[styles.toolMeta, { color: colors.accentCalm }]}>
                View helpline numbers
              </Text>
              <ArrowRight size={17} color={colors.accentCalm} />
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.serifMedium,
    fontSize: 30,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
  },
  grid: {
    gap: SPACING.md,
  },
  toolCard: {
    gap: SPACING.md,
    padding: SPACING.xl,
  },
  supportCard: {
    gap: SPACING.md,
    padding: SPACING.xl,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBody: {
    gap: 4,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  toolTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 21,
  },
  toolDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
  },
  toolFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  toolMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
});

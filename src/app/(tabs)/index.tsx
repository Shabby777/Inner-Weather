import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  HeartHandshake,
  Lock,
  Plus,
  Sparkles,
  Wind,
} from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { WeatherGlyph } from '@/components/WeatherGlyph';
import { useAppData } from '@/data/AppDataContext';
import { getCheckInStreak } from '@/domain/analytics';
import { formatTime, formatWeekdayDay, getGreeting, toLocalDateString } from '@/domain/date';
import {
  ENERGY_LABELS,
  MOOD_LABELS,
  STRESS_LABELS,
  WEATHER_BY_ID,
} from '@/domain/weather';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { colors, getSkyPalette } = useAppTheme();
  const { checkIns, todayCheckIns, latestTodayCheckIn, tags } = useAppData();

  const today = toLocalDateString();
  const activeWeather = latestTodayCheckIn?.weather ?? null;
  const activeMeta = activeWeather ? WEATHER_BY_ID[activeWeather] : null;
  const skyPalette = getSkyPalette(activeWeather);

  const tagMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tag of tags) map.set(tag.id, tag.label);
    return map;
  }, [tags]);

  const streak = useMemo(() => getCheckInStreak(checkIns, today), [checkIns, today]);

  const handleOpenSuggestedTool = () => {
    if (!activeMeta) {
      router.push('/toolkit/breathing');
      return;
    }
    if (activeMeta.suggestedTool === 'breathing') {
      router.push('/toolkit/breathing');
    } else if (activeMeta.suggestedTool === 'grounding') {
      router.push('/toolkit/grounding');
    } else {
      router.push('/toolkit/journal');
    }
  };

  return (
    <SkyBackground weather={activeWeather}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + SPACING.md, paddingBottom: SPACING.xxxl + 28 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>
              {formatWeekdayDay(today)}
            </Text>
            <Text style={[styles.brandText, { color: colors.text }]}>Inner Weather</Text>
          </View>
          <Pressable
            onPress={() => router.push('/support')}
            accessibilityRole="button"
            accessibilityLabel="Support and crisis resources"
            style={({ pressed }) => [
              styles.supportButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.surfaceBorder,
                opacity: pressed ? 0.78 : 1,
              },
            ]}>
            <HeartHandshake size={18} color={colors.accentCalm} strokeWidth={1.85} />
            <Text style={[styles.supportText, { color: colors.text }]}>Support</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={[styles.glyphHalo, { backgroundColor: skyPalette.accentSoft }]}>
            <WeatherGlyph
              weather={activeWeather ?? (colors.scheme === 'dark' ? 'calm_night' : 'partly_cloudy')}
              size={48}
              strokeWidth={1.5}
            />
          </View>

          <Text style={[styles.greeting, { color: colors.text }]}>
            {activeMeta ? `Feeling ${activeMeta.label.toLowerCase()} today` : getGreeting()}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {activeMeta
              ? activeMeta.description
              : 'Pause for a quiet minute and notice what kind of sky is passing through.'}
          </Text>

          {latestTodayCheckIn && (
            <View style={styles.metricsRow}>
              <View style={[styles.metricPill, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Mood</Text>
                <Text style={[styles.metricValue, { color: colors.text }]}>
                  {MOOD_LABELS[latestTodayCheckIn.mood]}
                </Text>
              </View>
              <View style={[styles.metricPill, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Energy</Text>
                <Text style={[styles.metricValue, { color: colors.text }]}>
                  {ENERGY_LABELS[latestTodayCheckIn.energy]}
                </Text>
              </View>
              <View style={[styles.metricPill, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Stress</Text>
                <Text style={[styles.metricValue, { color: colors.text }]}>
                  {STRESS_LABELS[latestTodayCheckIn.stress]}
                </Text>
              </View>
            </View>
          )}

          <AtmosphericButton
            label={todayCheckIns.length > 0 ? 'Add another check-in' : 'Check in with yourself'}
            icon={<Plus size={18} color={colors.primaryText} strokeWidth={2.2} />}
            onPress={() => router.push('/check-in')}
            fullWidth
            style={styles.cta}
          />
        </View>

        {activeMeta?.needsGentleCare && (
          <GlassCard
            strong
            onPress={() => router.push('/support')}
            accessibilityLabel="Gentle support resources available"
            style={styles.careCard}>
            <View style={styles.cardRow}>
              <View style={[styles.iconBadge, { backgroundColor: colors.accentSoft }]}>
                <HeartHandshake size={18} color={colors.accentCalm} />
              </View>
              <View style={styles.cardBody}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Carrying heavier weather?
                </Text>
                <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                  Free, confidential India helplines are here anytime you want a human voice.
                </Text>
              </View>
              <ArrowRight size={18} color={colors.textMuted} />
            </View>
          </GlassCard>
        )}

        <GlassCard
          onPress={handleOpenSuggestedTool}
          accessibilityLabel="Open suggested grounding tool"
          style={styles.sectionCard}>
          <View style={styles.cardRow}>
            <View style={[styles.iconBadge, { backgroundColor: skyPalette.accentSoft }]}>
              {activeMeta?.suggestedTool === 'journal' ? (
                <Sparkles size={18} color={skyPalette.accent} />
              ) : (
                <Wind size={18} color={skyPalette.accent} />
              )}
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.eyebrow, { color: colors.textMuted }]}>GENTLE RESET</Text>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {activeMeta ? activeMeta.suggestedToolLabel : 'Take a two-minute breathing pause'}
              </Text>
              <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                {activeMeta?.suggestedTool === 'grounding'
                  ? 'Reconnect with the room through the 5-4-3-2-1 senses guide.'
                  : activeMeta?.suggestedTool === 'journal'
                    ? 'A quiet prompt waits in your private reflection journal.'
                    : 'Guided Box Breathing, Calm Unwind, and Deep Rest cadences.'}
              </Text>
            </View>
            <ArrowRight size={18} color={colors.textMuted} />
          </View>
        </GlassCard>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today&apos;s forecast</Text>
            {streak.totalLoggedDays > 0 && (
              <Text style={[styles.rhythmPill, { color: colors.textSecondary }]}>
                {streak.currentStreak > 0
                  ? `${streak.currentStreak} day rhythm`
                  : `${streak.totalLoggedDays} days logged`}
              </Text>
            )}
          </View>

          {todayCheckIns.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No check-in logged yet</Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                Even a single wordless sky check-in helps you notice patterns over time.
              </Text>
              <View style={styles.privacyRow}>
                <Lock size={13} color={colors.textMuted} />
                <Text style={[styles.privacyText, { color: colors.textMuted }]}>
                  Everything stays privately on this device.
                </Text>
              </View>
            </GlassCard>
          ) : (
            <View style={styles.timeline}>
              {todayCheckIns.map((entry) => {
                const meta = WEATHER_BY_ID[entry.weather];
                return (
                  <GlassCard
                    key={entry.id}
                    onPress={() => router.push(`/check-in/${entry.id}`)}
                    accessibilityLabel={`Check-in at ${formatTime(entry.createdAt)}, ${meta.label}`}
                    style={styles.entryCard}>
                    <View style={styles.entryRow}>
                      <View
                        style={[
                          styles.entryGlyph,
                          { backgroundColor: getSkyPalette(entry.weather).accentSoft },
                        ]}>
                        <WeatherGlyph weather={entry.weather} size={22} />
                      </View>
                      <View style={styles.cardBody}>
                        <View style={styles.entryTitleRow}>
                          <Text style={[styles.cardTitle, { color: colors.text }]}>
                            {meta.label}
                          </Text>
                          <Text style={[styles.entryTime, { color: colors.textMuted }]}>
                            {formatTime(entry.createdAt)}
                          </Text>
                        </View>
                        <Text style={[styles.entryMeta, { color: colors.textSecondary }]}>
                          Mood {entry.mood}/5 · Energy {entry.energy}/5 · Stress {entry.stress}/5
                        </Text>
                        {entry.note && (
                          <Text
                            numberOfLines={2}
                            style={[styles.entryNote, { color: colors.textSecondary }]}>
                            &ldquo;{entry.note}&rdquo;
                          </Text>
                        )}
                        {entry.tagIds.length > 0 && (
                          <View style={styles.tagRow}>
                            {entry.tagIds.slice(0, 4).map((tid) => (
                              <View
                                key={tid}
                                style={[styles.tagChip, { backgroundColor: colors.track }]}>
                                <Text style={[styles.tagChipText, { color: colors.textSecondary }]}>
                                  {tagMap.get(tid) ?? tid}
                                </Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    </View>
                  </GlassCard>
                );
              })}
            </View>
          )}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  brandText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 22,
    marginTop: 2,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    minHeight: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  supportText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.md,
  },
  glyphHalo: {
    width: 94,
    height: 94,
    borderRadius: 47,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  greeting: {
    fontFamily: FONTS.serifRegular,
    fontSize: 32,
    lineHeight: 38,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 310,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    width: '100%',
  },
  metricPill: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 2,
  },
  metricLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  cta: {
    marginTop: SPACING.sm,
  },
  careCard: {
    paddingVertical: SPACING.md + 2,
  },
  sectionCard: {
    paddingVertical: SPACING.md + 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  cardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  cardSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
  },
  section: {
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 21,
  },
  rhythmPill: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    gap: SPACING.sm,
  },
  emptyTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  emptyBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 280,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
  },
  privacyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  timeline: {
    gap: SPACING.md,
  },
  entryCard: {
    padding: SPACING.md + 2,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  entryGlyph: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  entryTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  entryTime: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  entryMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
  entryNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 4,
    fontStyle: 'italic',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tagChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  tagChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
  },
});

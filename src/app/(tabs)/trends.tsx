import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Moon, Sparkles } from 'lucide-react-native';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { TrendChart } from '@/components/TrendChart';
import { WeatherGlyph } from '@/components/WeatherGlyph';
import { useAppData } from '@/data/AppDataContext';
import {
  getCalendarMonth,
  getCheckInStreak,
  getDailySummaryMap,
  getSleepInsight,
  getTagInsights,
  getTrendSeries,
  getWeatherFrequency,
} from '@/domain/analytics';
import { formatMonthYear, formatTime, formatWeekdayDay, toLocalDateString } from '@/domain/date';
import type { TrendRange } from '@/domain/types';
import { WEATHER_BY_ID } from '@/domain/weather';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const RANGES: TrendRange[] = [7, 14, 30];

export default function TrendsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, getSkyPalette } = useAppTheme();
  const { checkIns, tags, latestTodayCheckIn } = useAppData();

  const today = toLocalDateString();
  const now = new Date();

  const [range, setRange] = useState<TrendRange>(14);
  const [showMood, setShowMood] = useState(true);
  const [showEnergy, setShowEnergy] = useState(true);
  const [showStress, setShowStress] = useState(false);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const trendPoints = useMemo(() => getTrendSeries(checkIns, range, today), [checkIns, range, today]);
  const calendarCells = useMemo(
    () => getCalendarMonth(checkIns, viewYear, viewMonth, today),
    [checkIns, viewYear, viewMonth, today]
  );
  const summaryMap = useMemo(() => getDailySummaryMap(checkIns), [checkIns]);
  const selectedSummary = summaryMap.get(selectedDate) ?? null;

  const streak = useMemo(() => getCheckInStreak(checkIns, today), [checkIns, today]);
  const frequency = useMemo(
    () => getWeatherFrequency(checkIns, range, today),
    [checkIns, range, today]
  );
  const tagInsights = useMemo(() => getTagInsights(checkIns, tags, 3), [checkIns, tags]);
  const sleepInsight = useMemo(() => getSleepInsight(checkIns, 2), [checkIns]);

  const chartWidth = Math.min(windowWidth, 640) - SPACING.xl * 2 - SPACING.lg * 2;

  const goMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <SkyBackground weather={latestTodayCheckIn?.weather ?? null}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + SPACING.md, paddingBottom: SPACING.xxxl + 28 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Trends &amp; Patterns</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Gentle observations computed privately on your device.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>{checkIns.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Check-ins</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>{streak.totalLoggedDays}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Days logged</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>{streak.currentStreak}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Day rhythm</Text>
          </GlassCard>
        </View>

        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Levels over time</Text>
            <View style={[styles.segmented, { backgroundColor: colors.track }]}>
              {RANGES.map((r) => {
                const active = range === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => setRange(r)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.segmentItem,
                      active && { backgroundColor: colors.surfaceStrong },
                    ]}>
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? colors.text : colors.textMuted },
                      ]}>
                      {r}d
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <TrendChart
            points={trendPoints}
            showMood={showMood}
            showEnergy={showEnergy}
            showStress={showStress}
            width={chartWidth}
          />

          <View style={styles.legendRow}>
            <Pressable
              onPress={() => setShowMood((v) => !v)}
              style={[
                styles.legendChip,
                {
                  borderColor: showMood ? colors.moodLine : colors.surfaceBorder,
                  backgroundColor: showMood ? `${colors.moodLine}20` : 'transparent',
                },
              ]}>
              <View style={[styles.dot, { backgroundColor: colors.moodLine }]} />
              <Text style={[styles.legendText, { color: colors.text }]}>Mood</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowEnergy((v) => !v)}
              style={[
                styles.legendChip,
                {
                  borderColor: showEnergy ? colors.energyLine : colors.surfaceBorder,
                  backgroundColor: showEnergy ? `${colors.energyLine}20` : 'transparent',
                },
              ]}>
              <View style={[styles.dot, { backgroundColor: colors.energyLine }]} />
              <Text style={[styles.legendText, { color: colors.text }]}>Energy</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowStress((v) => !v)}
              style={[
                styles.legendChip,
                {
                  borderColor: showStress ? colors.stressLine : colors.surfaceBorder,
                  backgroundColor: showStress ? `${colors.stressLine}20` : 'transparent',
                },
              ]}>
              <View style={[styles.dot, { backgroundColor: colors.stressLine }]} />
              <Text style={[styles.legendText, { color: colors.text }]}>Stress</Text>
            </Pressable>
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {formatMonthYear(viewYear, viewMonth)}
            </Text>
            <View style={styles.monthArrows}>
              <Pressable
                onPress={() => goMonth(-1)}
                accessibilityLabel="Previous month"
                style={[styles.arrowBtn, { backgroundColor: colors.track }]}>
                <ChevronLeft size={18} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => goMonth(1)}
                accessibilityLabel="Next month"
                style={[styles.arrowBtn, { backgroundColor: colors.track }]}>
                <ChevronRight size={18} color={colors.text} />
              </Pressable>
            </View>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day, idx) => (
              <Text key={`${day}-${idx}`} style={[styles.weekdayText, { color: colors.textMuted }]}>
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {calendarCells.map((cell) => {
              const selected = cell.localDate === selectedDate;
              const weather = cell.summary?.dominantWeather ?? null;
              const cellTint = weather ? getSkyPalette(weather).accentSoft : 'transparent';
              return (
                <Pressable
                  key={cell.localDate}
                  onPress={() => setSelectedDate(cell.localDate)}
                  accessibilityLabel={`${cell.localDate}${weather ? `, ${WEATHER_BY_ID[weather].label}` : ''}`}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: cell.inCurrentMonth ? cellTint : 'transparent',
                      borderColor: selected
                        ? colors.primary
                        : cell.isToday
                          ? colors.accentCalm
                          : 'transparent',
                      borderWidth: selected ? 1.6 : cell.isToday ? 1 : 0,
                      opacity: cell.inCurrentMonth ? 1 : 0.32,
                    },
                  ]}>
                  <Text style={[styles.dayNum, { color: colors.text }]}>{cell.dayNumber}</Text>
                  {weather ? (
                    <WeatherGlyph weather={weather} size={13} strokeWidth={2} />
                  ) : (
                    <View style={styles.daySpacer} />
                  )}
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />

          <View style={styles.selectedDayBlock}>
            <Text style={[styles.selectedDateLabel, { color: colors.textSecondary }]}>
              {formatWeekdayDay(selectedDate)}
            </Text>
            {!selectedSummary ? (
              <Text style={[styles.noDayText, { color: colors.textMuted }]}>
                No check-in logged on this day.
              </Text>
            ) : (
              <View style={styles.dayEntries}>
                {selectedSummary.entries.map((entry) => (
                  <Pressable
                    key={entry.id}
                    onPress={() => router.push(`/check-in/${entry.id}`)}
                    style={[styles.dayEntryRow, { backgroundColor: colors.track }]}>
                    <WeatherGlyph weather={entry.weather} size={18} />
                    <View style={styles.dayEntryBody}>
                      <Text style={[styles.dayEntryTitle, { color: colors.text }]}>
                        {WEATHER_BY_ID[entry.weather].label} · {formatTime(entry.createdAt)}
                      </Text>
                      <Text style={[styles.dayEntrySub, { color: colors.textSecondary }]}>
                        Mood {entry.mood} · Energy {entry.energy} · Stress {entry.stress}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </GlassCard>

        {frequency.length > 0 && (
          <GlassCard style={styles.card}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Most frequent skies ({range}d)
            </Text>
            <View style={styles.freqList}>
              {frequency.slice(0, 4).map((item) => {
                const meta = WEATHER_BY_ID[item.weather];
                const palette = getSkyPalette(item.weather);
                return (
                  <View key={item.weather} style={styles.freqRow}>
                    <WeatherGlyph weather={item.weather} size={18} />
                    <Text style={[styles.freqLabel, { color: colors.text }]}>{meta.label}</Text>
                    <View style={[styles.barTrack, { backgroundColor: colors.track }]}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${item.percentage}%`, backgroundColor: palette.accent },
                        ]}
                      />
                    </View>
                    <Text style={[styles.freqPct, { color: colors.textSecondary }]}>
                      {item.percentage}%
                    </Text>
                  </View>
                );
              })}
            </View>
          </GlassCard>
        )}

        <View style={styles.insightsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Local insights</Text>

          {sleepInsight ? (
            <GlassCard style={styles.insightCard}>
              <View style={styles.insightRow}>
                <View style={[styles.insightIcon, { backgroundColor: colors.accentSoft }]}>
                  <Moon size={18} color={colors.accentCalm} />
                </View>
                <View style={styles.insightBody}>
                  <Text style={[styles.insightTitle, { color: colors.text }]}>
                    Sleep &amp; steadiness
                  </Text>
                  <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                    On days with 7+ hours of sleep ({sleepInsight.adequateSleepDays} days), your
                    mood averaged {sleepInsight.avgMoodAdequate}/5 compared with{' '}
                    {sleepInsight.avgMoodLow}/5 on shorter nights ({sleepInsight.lowSleepDays} days).
                  </Text>
                </View>
              </View>
            </GlassCard>
          ) : null}

          {tagInsights.slice(0, 3).map((insight) => {
            const direction =
              insight.moodDelta > 0.1
                ? `${insight.moodDelta.toFixed(1)} higher`
                : insight.moodDelta < -0.1
                  ? `${Math.abs(insight.moodDelta).toFixed(1)} lower`
                  : 'about the same';
            return (
              <GlassCard key={insight.tagId} style={styles.insightCard}>
                <View style={styles.insightRow}>
                  <View style={[styles.insightIcon, { backgroundColor: colors.accentSoft }]}>
                    <Sparkles size={18} color={colors.accentWarm} />
                  </View>
                  <View style={styles.insightBody}>
                    <Text style={[styles.insightTitle, { color: colors.text }]}>
                      {insight.label}
                    </Text>
                    <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                      Across {insight.sampleCount} check-ins tagged {insight.label}, your mood
                      averaged {insight.avgMoodWith}/5 ({direction} than untagged days).
                    </Text>
                  </View>
                </View>
              </GlassCard>
            );
          })}

          {!sleepInsight && tagInsights.length === 0 && (
            <GlassCard style={styles.card}>
              <Text style={[styles.noDayText, { color: colors.textSecondary }]}>
                Keep tagging your days and optionally logging sleep. Once a tag appears at least 3
                times, gentle pattern cards will unlock here automatically.
              </Text>
            </GlassCard>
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
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.serifMedium,
    fontSize: 30,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    gap: 2,
  },
  statValue: {
    fontFamily: FONTS.serifMedium,
    fontSize: 24,
  },
  statLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
  },
  card: {
    gap: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  cardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15.5,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    padding: 3,
  },
  segmentItem: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  segmentText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  legendRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
  monthArrows: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekdayText: {
    width: '14.28%',
    textAlign: 'center',
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 0.92,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNum: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  daySpacer: {
    height: 13,
  },
  divider: {
    height: 1,
  },
  selectedDayBlock: {
    gap: SPACING.sm,
  },
  selectedDateLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  noDayText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  dayEntries: {
    gap: SPACING.sm,
  },
  dayEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.md,
  },
  dayEntryBody: {
    flex: 1,
    gap: 2,
  },
  dayEntryTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
  },
  dayEntrySub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  freqList: {
    gap: SPACING.sm + 2,
  },
  freqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  freqLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    width: 96,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  freqPct: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    width: 34,
    textAlign: 'right',
  },
  insightsSection: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 21,
  },
  insightCard: {
    paddingVertical: SPACING.md + 2,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  insightIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightBody: {
    flex: 1,
    gap: 3,
  },
  insightTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14.5,
  },
  insightText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
});

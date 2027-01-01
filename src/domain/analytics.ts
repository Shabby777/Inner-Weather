import { addDays, formatShortDate, toLocalDateString } from './date';
import type {
  CalendarDayCell,
  CheckInRecord,
  DailySummary,
  SleepInsight,
  StreakInfo,
  TagInsight,
  TagRecord,
  TrendPoint,
  TrendRange,
  WeatherCondition,
  WeatherFrequencyItem,
} from './types';

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Collapses check-ins into per-day summaries sorted newest first.
 */
export function getDailySummaries(checkIns: CheckInRecord[]): DailySummary[] {
  const grouped = new Map<string, CheckInRecord[]>();
  for (const entry of checkIns) {
    const list = grouped.get(entry.localDate);
    if (list) {
      list.push(entry);
    } else {
      grouped.set(entry.localDate, [entry]);
    }
  }

  const summaries: DailySummary[] = [];
  for (const [localDate, rawEntries] of grouped.entries()) {
    const entries = [...rawEntries].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const count = entries.length;
    const avgMood = roundOne(entries.reduce((sum, e) => sum + e.mood, 0) / count);
    const avgEnergy = roundOne(entries.reduce((sum, e) => sum + e.energy, 0) / count);
    const avgStress = roundOne(entries.reduce((sum, e) => sum + e.stress, 0) / count);

    const sleepValues = entries
      .map((e) => e.sleepHours)
      .filter((s): s is number => typeof s === 'number' && !Number.isNaN(s));
    const sleepHours =
      sleepValues.length > 0
        ? roundOne(sleepValues.reduce((sum, s) => sum + s, 0) / sleepValues.length)
        : null;

    summaries.push({
      localDate,
      count,
      dominantWeather: entries[0].weather,
      avgMood,
      avgEnergy,
      avgStress,
      sleepHours,
      entries,
    });
  }

  return summaries.sort((a, b) => b.localDate.localeCompare(a.localDate));
}

export function getDailySummaryMap(checkIns: CheckInRecord[]): Map<string, DailySummary> {
  const map = new Map<string, DailySummary>();
  for (const summary of getDailySummaries(checkIns)) {
    map.set(summary.localDate, summary);
  }
  return map;
}

/**
 * Generates a dense oldest-to-newest series of `range` days ending on `today`.
 */
export function getTrendSeries(
  checkIns: CheckInRecord[],
  range: TrendRange,
  today: string = toLocalDateString()
): TrendPoint[] {
  const map = getDailySummaryMap(checkIns);
  const points: TrendPoint[] = [];

  for (let offset = -(range - 1); offset <= 0; offset += 1) {
    const localDate = addDays(today, offset);
    const summary = map.get(localDate);
    points.push({
      localDate,
      label: formatShortDate(localDate),
      hasData: Boolean(summary),
      mood: summary ? summary.avgMood : null,
      energy: summary ? summary.avgEnergy : null,
      stress: summary ? summary.avgStress : null,
      weather: summary ? summary.dominantWeather : null,
    });
  }

  return points;
}

/**
 * Builds a Monday-first 6-week (42-cell) calendar grid for a given month.
 */
export function getCalendarMonth(
  checkIns: CheckInRecord[],
  year: number,
  monthIndex: number,
  today: string = toLocalDateString()
): CalendarDayCell[] {
  const map = getDailySummaryMap(checkIns);
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7; // Sun(0)->6, Mon(1)->0
  const startDate = new Date(year, monthIndex, 1 - mondayOffset, 12, 0, 0, 0);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(startDate);
    cellDate.setDate(startDate.getDate() + i);
    const localDate = toLocalDateString(cellDate);
    cells.push({
      localDate,
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
      isToday: localDate === today,
      summary: map.get(localDate) ?? null,
    });
  }

  return cells;
}

/**
 * Calculates gentle check-in rhythm without punishing missed days.
 * A streak stays alive if the user checked in today or yesterday.
 */
export function getCheckInStreak(
  checkIns: CheckInRecord[],
  today: string = toLocalDateString()
): StreakInfo {
  const uniqueDays = new Set(checkIns.map((c) => c.localDate));
  const loggedToday = uniqueDays.has(today);
  const startCheck = loggedToday ? today : addDays(today, -1);

  let currentStreak = 0;
  let cursor = startCheck;
  while (uniqueDays.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    currentStreak,
    totalLoggedDays: uniqueDays.size,
    loggedToday,
  };
}

/**
 * Computes weather distribution sorted by frequency.
 */
export function getWeatherFrequency(
  checkIns: CheckInRecord[],
  rangeDays?: TrendRange,
  today: string = toLocalDateString()
): WeatherFrequencyItem[] {
  const cutoff = rangeDays ? addDays(today, -(rangeDays - 1)) : null;
  const filtered = cutoff ? checkIns.filter((c) => c.localDate >= cutoff) : checkIns;
  if (filtered.length === 0) return [];

  const counts = new Map<WeatherCondition, number>();
  for (const item of filtered) {
    counts.set(item.weather, (counts.get(item.weather) ?? 0) + 1);
  }

  const total = filtered.length;
  return Array.from(counts.entries())
    .map(([weather, count]) => ({
      weather,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Finds tag-mood associations where a tag appears in at least `minSamples` check-ins
 * and there is at least 1 check-in without it.
 */
export function getTagInsights(
  checkIns: CheckInRecord[],
  tags: TagRecord[],
  minSamples: number = 3
): TagInsight[] {
  if (checkIns.length < minSamples + 1) return [];

  const tagMap = new Map<string, string>();
  for (const tag of tags) {
    tagMap.set(tag.id, tag.label);
  }

  const insights: TagInsight[] = [];
  for (const tag of tags) {
    const withTag = checkIns.filter((c) => c.tagIds.includes(tag.id));
    if (withTag.length < minSamples) continue;
    const withoutTag = checkIns.filter((c) => !c.tagIds.includes(tag.id));
    if (withoutTag.length === 0) continue;

    const avgMoodWith = roundOne(
      withTag.reduce((sum, c) => sum + c.mood, 0) / withTag.length
    );
    const avgMoodWithout = roundOne(
      withoutTag.reduce((sum, c) => sum + c.mood, 0) / withoutTag.length
    );
    const avgStressWith = roundOne(
      withTag.reduce((sum, c) => sum + c.stress, 0) / withTag.length
    );

    insights.push({
      tagId: tag.id,
      label: tagMap.get(tag.id) ?? tag.label,
      sampleCount: withTag.length,
      avgMoodWith,
      avgMoodWithout,
      moodDelta: roundOne(avgMoodWith - avgMoodWithout),
      avgStressWith,
    });
  }

  return insights.sort((a, b) => Math.abs(b.moodDelta) - Math.abs(a.moodDelta));
}

/**
 * Compares mood & energy on days with < 7 hours sleep vs >= 7 hours sleep.
 * Requires at least `minPerBucket` daily summaries in each bucket.
 */
export function getSleepInsight(
  checkIns: CheckInRecord[],
  minPerBucket: number = 2
): SleepInsight | null {
  const summaries = getDailySummaries(checkIns).filter(
    (s): s is DailySummary & { sleepHours: number } => typeof s.sleepHours === 'number'
  );

  const low = summaries.filter((s) => s.sleepHours < 7);
  const adequate = summaries.filter((s) => s.sleepHours >= 7);

  if (low.length < minPerBucket || adequate.length < minPerBucket) {
    return null;
  }

  const avgMoodLow = roundOne(low.reduce((s, d) => s + d.avgMood, 0) / low.length);
  const avgMoodAdequate = roundOne(
    adequate.reduce((s, d) => s + d.avgMood, 0) / adequate.length
  );
  const avgEnergyLow = roundOne(low.reduce((s, d) => s + d.avgEnergy, 0) / low.length);
  const avgEnergyAdequate = roundOne(
    adequate.reduce((s, d) => s + d.avgEnergy, 0) / adequate.length
  );

  return {
    lowSleepDays: low.length,
    adequateSleepDays: adequate.length,
    avgMoodLow,
    avgMoodAdequate,
    avgEnergyLow,
    avgEnergyAdequate,
    moodDelta: roundOne(avgMoodAdequate - avgMoodLow),
  };
}

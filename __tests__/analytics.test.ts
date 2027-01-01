import { describe, expect, test } from '@jest/globals';
import {
  getCalendarMonth,
  getCheckInStreak,
  getDailySummaries,
  getSleepInsight,
  getTagInsights,
  getTrendSeries,
  getWeatherFrequency,
} from '@/domain/analytics';
import { STARTER_TAGS } from '@/domain/tags';
import type { CheckInRecord } from '@/domain/types';

function makeEntry(overrides: Partial<CheckInRecord> & { id: string; localDate: string }): CheckInRecord {
  return {
    createdAt: `${overrides.localDate}T10:00:00.000Z`,
    updatedAt: `${overrides.localDate}T10:00:00.000Z`,
    weather: 'partly_cloudy',
    mood: 3,
    energy: 3,
    stress: 2,
    sleepHours: null,
    note: null,
    tagIds: [],
    ...overrides,
  };
}

describe('analytics', () => {
  test('aggregates multiple same-day check-ins and picks latest weather', () => {
    const entries: CheckInRecord[] = [
      makeEntry({
        id: '1',
        localDate: '2027-01-01',
        createdAt: '2027-01-01T08:00:00.000Z',
        weather: 'overcast',
        mood: 2,
        energy: 2,
        stress: 4,
        sleepHours: 6,
      }),
      makeEntry({
        id: '2',
        localDate: '2027-01-01',
        createdAt: '2027-01-01T18:00:00.000Z',
        weather: 'sunny',
        mood: 4,
        energy: 4,
        stress: 2,
        sleepHours: 8,
      }),
    ];

    const summaries = getDailySummaries(entries);
    expect(summaries).toHaveLength(1);
    expect(summaries[0].dominantWeather).toBe('sunny');
    expect(summaries[0].avgMood).toBe(3);
    expect(summaries[0].avgEnergy).toBe(3);
    expect(summaries[0].avgStress).toBe(3);
    expect(summaries[0].sleepHours).toBe(7);
    expect(summaries[0].count).toBe(2);
  });

  test('builds dense trend series for 7 days oldest to newest', () => {
    const entries = [
      makeEntry({ id: '1', localDate: '2027-01-01', mood: 5 }),
      makeEntry({ id: '2', localDate: '2026-12-29', mood: 2 }),
    ];

    const series = getTrendSeries(entries, 7, '2027-01-01');
    expect(series).toHaveLength(7);
    expect(series[0].localDate).toBe('2026-12-26');
    expect(series[6].localDate).toBe('2027-01-01');
    expect(series[6].mood).toBe(5);
    expect(series[5].hasData).toBe(false);
    expect(series[5].mood).toBeNull();
    expect(series[3].localDate).toBe('2026-12-29');
    expect(series[3].mood).toBe(2);
  });

  test('builds 42-cell Monday-first calendar month', () => {
    const entries = [makeEntry({ id: '1', localDate: '2027-01-01', weather: 'sunny' })];
    const cells = getCalendarMonth(entries, 2027, 0, '2027-01-01'); // Jan 2027 starts on Friday
    expect(cells).toHaveLength(42);
    const jan1 = cells.find((c) => c.localDate === '2027-01-01');
    expect(jan1).toBeDefined();
    expect(jan1?.isToday).toBe(true);
    expect(jan1?.inCurrentMonth).toBe(true);
    expect(jan1?.summary?.dominantWeather).toBe('sunny');
  });

  test('calculates gentle streak staying alive if yesterday logged', () => {
    const entries = [
      makeEntry({ id: '1', localDate: '2026-12-31' }),
      makeEntry({ id: '2', localDate: '2026-12-30' }),
      makeEntry({ id: '3', localDate: '2026-12-28' }),
    ];
    const streak = getCheckInStreak(entries, '2027-01-01');
    expect(streak.loggedToday).toBe(false);
    expect(streak.currentStreak).toBe(2);
    expect(streak.totalLoggedDays).toBe(3);
  });

  test('guards tag insights with minimum sample threshold', () => {
    const entries: CheckInRecord[] = [
      makeEntry({ id: '1', localDate: '2027-01-01', mood: 5, tagIds: ['tag-movement'] }),
      makeEntry({ id: '2', localDate: '2026-12-31', mood: 4, tagIds: ['tag-movement'] }),
      makeEntry({ id: '3', localDate: '2026-12-30', mood: 4, tagIds: ['tag-movement'] }),
      makeEntry({ id: '4', localDate: '2026-12-29', mood: 2, tagIds: ['tag-work'] }),
      makeEntry({ id: '5', localDate: '2026-12-28', mood: 2, tagIds: ['tag-work'] }),
    ];

    const insights = getTagInsights(entries, STARTER_TAGS, 3);
    expect(insights).toHaveLength(1);
    expect(insights[0].tagId).toBe('tag-movement');
    expect(insights[0].moodDelta).toBe(2.3);
  });

  test('computes sleep insight only with sufficient samples in both buckets', () => {
    const sparse = [
      makeEntry({ id: '1', localDate: '2027-01-01', mood: 4, sleepHours: 8 }),
      makeEntry({ id: '2', localDate: '2026-12-31', mood: 2, sleepHours: 5 }),
    ];
    expect(getSleepInsight(sparse, 2)).toBeNull();

    const enough = [
      ...sparse,
      makeEntry({ id: '3', localDate: '2026-12-30', mood: 5, energy: 4, sleepHours: 7.5 }),
      makeEntry({ id: '4', localDate: '2026-12-29', mood: 2, energy: 2, sleepHours: 6 }),
    ];
    const insight = getSleepInsight(enough, 2);
    expect(insight).not.toBeNull();
    expect(insight?.adequateSleepDays).toBe(2);
    expect(insight?.lowSleepDays).toBe(2);
    expect(insight?.moodDelta).toBe(2.5);
  });

  test('computes weather frequency sorted descending', () => {
    const entries = [
      makeEntry({ id: '1', localDate: '2027-01-01', weather: 'rainy' }),
      makeEntry({ id: '2', localDate: '2026-12-31', weather: 'rainy' }),
      makeEntry({ id: '3', localDate: '2026-12-30', weather: 'sunny' }),
      makeEntry({ id: '4', localDate: '2026-12-29', weather: 'rainy' }),
    ];
    const freq = getWeatherFrequency(entries, 7, '2027-01-01');
    expect(freq[0]).toEqual({ weather: 'rainy', count: 3, percentage: 75 });
    expect(freq[1]).toEqual({ weather: 'sunny', count: 1, percentage: 25 });
  });
});

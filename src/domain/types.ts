export type WeatherCondition =
  | 'sunny'
  | 'partly_cloudy'
  | 'overcast'
  | 'rainy'
  | 'stormy'
  | 'foggy'
  | 'windy'
  | 'calm_night';

export type ThemePreference = 'system' | 'light' | 'dark';

export type TrendRange = 7 | 14 | 30;

export type BreathingCadenceId = 'box' | 'unwind' | 'deep_rest';

export interface CheckInRecord {
  id: string;
  createdAt: string; // ISO-8601 UTC
  localDate: string; // YYYY-MM-DD in local timezone
  weather: WeatherCondition;
  mood: number; // 1..5
  energy: number; // 1..5
  stress: number; // 1..5
  sleepHours: number | null; // optional, 0..24
  note: string | null;
  tagIds: string[];
  updatedAt: string; // ISO-8601 UTC
}

export interface TagRecord {
  id: string;
  label: string;
  isCustom: boolean;
  createdAt: string;
}

export interface JournalEntryRecord {
  id: string;
  promptId: string | null;
  promptText: string | null;
  body: string;
  localDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderSettings {
  enabled: boolean;
  hour: number; // 0..23
  minute: number; // 0..59
}

export interface AppPreferences {
  theme: ThemePreference;
  reminder: ReminderSettings;
  hapticsEnabled: boolean;
  hasSeenIntro: boolean;
}

export interface DailySummary {
  localDate: string;
  count: number;
  dominantWeather: WeatherCondition;
  avgMood: number;
  avgEnergy: number;
  avgStress: number;
  sleepHours: number | null;
  entries: CheckInRecord[];
}

export interface TrendPoint {
  localDate: string;
  label: string;
  hasData: boolean;
  mood: number | null;
  energy: number | null;
  stress: number | null;
  weather: WeatherCondition | null;
}

export interface CalendarDayCell {
  localDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  summary: DailySummary | null;
}

export interface TagInsight {
  tagId: string;
  label: string;
  sampleCount: number;
  avgMoodWith: number;
  avgMoodWithout: number;
  moodDelta: number;
  avgStressWith: number;
}

export interface SleepInsight {
  lowSleepDays: number;
  adequateSleepDays: number;
  avgMoodLow: number;
  avgMoodAdequate: number;
  avgEnergyLow: number;
  avgEnergyAdequate: number;
  moodDelta: number;
}

export interface StreakInfo {
  currentStreak: number;
  totalLoggedDays: number;
  loggedToday: boolean;
}

export interface WeatherFrequencyItem {
  weather: WeatherCondition;
  count: number;
  percentage: number;
}

export interface CheckInDraft {
  weather: WeatherCondition;
  mood: number;
  energy: number;
  stress: number;
  sleepHours: number | null;
  tagIds: string[];
  note: string;
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'system',
  reminder: {
    enabled: false,
    hour: 20,
    minute: 0,
  },
  hapticsEnabled: true,
  hasSeenIntro: false,
};

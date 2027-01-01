import type { WeatherCondition } from './types';

export interface WeatherMetadata {
  id: WeatherCondition;
  label: string;
  shortLabel: string;
  description: string;
  promptHint: string;
  valence: number; // 1..5 soft ordering for summaries
  suggestedTool: 'breathing' | 'grounding' | 'journal';
  suggestedToolLabel: string;
  needsGentleCare: boolean;
}

export const WEATHER_LIST: WeatherMetadata[] = [
  {
    id: 'sunny',
    label: 'Sunny',
    shortLabel: 'Sunny',
    description: 'Clear, bright, and steady',
    promptHint: 'What brought warmth or ease into today?',
    valence: 5,
    suggestedTool: 'journal',
    suggestedToolLabel: 'Capture a bright spot',
    needsGentleCare: false,
  },
  {
    id: 'partly_cloudy',
    label: 'Partly Cloudy',
    shortLabel: 'Partly Cloudy',
    description: 'Mostly okay with passing thoughts',
    promptHint: 'What is going well, and what is quietly sitting in the background?',
    valence: 4,
    suggestedTool: 'journal',
    suggestedToolLabel: 'Unpack what is on your mind',
    needsGentleCare: false,
  },
  {
    id: 'calm_night',
    label: 'Calm Night',
    shortLabel: 'Calm Night',
    description: 'Quiet, settled, and resting',
    promptHint: 'What helped you slow down and feel settled?',
    valence: 4,
    suggestedTool: 'journal',
    suggestedToolLabel: 'Write an evening wind-down note',
    needsGentleCare: false,
  },
  {
    id: 'windy',
    label: 'Windy',
    shortLabel: 'Windy',
    description: 'Restless, busy, or pulled in many directions',
    promptHint: 'What feels like it is moving too fast right now?',
    valence: 3,
    suggestedTool: 'breathing',
    suggestedToolLabel: 'Slow down with breathing',
    needsGentleCare: false,
  },
  {
    id: 'overcast',
    label: 'Overcast',
    shortLabel: 'Overcast',
    description: 'Flat, muted, or low-contrast energy',
    promptHint: 'What would make the next hour feel 10% lighter?',
    valence: 2,
    suggestedTool: 'grounding',
    suggestedToolLabel: 'Try a gentle 5-4-3-2-1 reset',
    needsGentleCare: false,
  },
  {
    id: 'foggy',
    label: 'Foggy',
    shortLabel: 'Foggy',
    description: 'Unclear, scattered, or mentally tired',
    promptHint: 'If you set aside everything non-urgent, what matters right now?',
    valence: 2,
    suggestedTool: 'grounding',
    suggestedToolLabel: 'Anchor with 5-4-3-2-1 grounding',
    needsGentleCare: false,
  },
  {
    id: 'rainy',
    label: 'Rainy',
    shortLabel: 'Rainy',
    description: 'Tender, heavy, or needing quiet care',
    promptHint: 'What feels tender today, and what kind of care would help?',
    valence: 1.5,
    suggestedTool: 'breathing',
    suggestedToolLabel: 'Take a calm breathing pause',
    needsGentleCare: true,
  },
  {
    id: 'stormy',
    label: 'Stormy',
    shortLabel: 'Stormy',
    description: 'Intense, overwhelmed, or carrying a lot',
    promptHint: 'You do not have to solve everything right now. What feels hardest?',
    valence: 1,
    suggestedTool: 'breathing',
    suggestedToolLabel: 'Ground yourself with breathing',
    needsGentleCare: true,
  },
];

export const WEATHER_BY_ID: Record<WeatherCondition, WeatherMetadata> = WEATHER_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WeatherCondition, WeatherMetadata>
);

export const MOOD_LABELS: Record<number, string> = {
  1: 'Very low',
  2: 'Low',
  3: 'Steady',
  4: 'Good',
  5: 'Bright',
};

export const ENERGY_LABELS: Record<number, string> = {
  1: 'Drained',
  2: 'Tired',
  3: 'Moderate',
  4: 'Refreshed',
  5: 'Energized',
};

export const STRESS_LABELS: Record<number, string> = {
  1: 'Ease',
  2: 'Light',
  3: 'Noticeable',
  4: 'High',
  5: 'Overwhelmed',
};

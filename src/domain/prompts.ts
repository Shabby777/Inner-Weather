export interface JournalPrompt {
  id: string;
  category: 'Gentle Check-In' | 'Overwhelmed' | 'Low Energy' | 'Gratitude' | 'Evening Unwind';
  text: string;
}

export const JOURNAL_PROMPTS: JournalPrompt[] = [
  {
    id: 'checkin-1',
    category: 'Gentle Check-In',
    text: 'If my mind were a sky right now, what is moving through it — and what stays steady behind the clouds?',
  },
  {
    id: 'checkin-2',
    category: 'Gentle Check-In',
    text: 'What emotion is sitting closest to the surface today, without needing to fix or explain it?',
  },
  {
    id: 'overwhelmed-1',
    category: 'Overwhelmed',
    text: 'What are three things pulling at my attention, and which single one can gently wait until tomorrow?',
  },
  {
    id: 'overwhelmed-2',
    category: 'Overwhelmed',
    text: 'If a close friend felt exactly the way I feel right now, what would I tell them?',
  },
  {
    id: 'low-energy-1',
    category: 'Low Energy',
    text: 'What is the smallest, kindest thing I can do for my body in the next ten minutes?',
  },
  {
    id: 'low-energy-2',
    category: 'Low Energy',
    text: 'Where have I been expecting full speed from myself when a softer pace would do?',
  },
  {
    id: 'gratitude-1',
    category: 'Gratitude',
    text: 'What quiet, ordinary moment today felt surprisingly comforting?',
  },
  {
    id: 'gratitude-2',
    category: 'Gratitude',
    text: 'Who or what made today even a little bit easier to carry?',
  },
  {
    id: 'evening-1',
    category: 'Evening Unwind',
    text: 'What am I ready to set down before the day ends?',
  },
  {
    id: 'evening-2',
    category: 'Evening Unwind',
    text: 'What went better today than I feared it might?',
  },
];

export const GROUNDING_STEPS = [
  {
    count: 5,
    sense: 'See',
    prompt: 'Look around slowly and notice 5 things you can see.',
    hint: 'Light on a wall, a color, a plant, a texture nearby…',
  },
  {
    count: 4,
    sense: 'Touch',
    prompt: 'Notice 4 things you can physically feel right now.',
    hint: 'Feet on the floor, fabric on your skin, cool air, a mug…',
  },
  {
    count: 3,
    sense: 'Hear',
    prompt: 'Pause and listen for 3 quiet or distant sounds.',
    hint: 'A fan humming, birds outside, your own steady breath…',
  },
  {
    count: 2,
    sense: 'Smell',
    prompt: 'Notice 2 scents in the space around you.',
    hint: 'Tea, soap, rain, paper, fresh air — or simply neutral air…',
  },
  {
    count: 1,
    sense: 'Taste',
    prompt: 'Notice 1 taste, or take one slow sip of water.',
    hint: 'Rest your jaw, drop your shoulders, exhale gently.',
  },
] as const;

export const BREATHING_CADENCES = [
  {
    id: 'box' as const,
    name: 'Box Breathing',
    subtitle: 'Steady & centering',
    patternLabel: '4 · 4 · 4 · 4',
    phases: [
      { key: 'inhale', label: 'Breathe in', seconds: 4 },
      { key: 'hold_in', label: 'Hold gently', seconds: 4 },
      { key: 'exhale', label: 'Breathe out', seconds: 4 },
      { key: 'hold_out', label: 'Rest', seconds: 4 },
    ],
  },
  {
    id: 'unwind' as const,
    name: 'Calm Unwind',
    subtitle: 'Longer exhale to soften stress',
    patternLabel: '4 · 6',
    phases: [
      { key: 'inhale', label: 'Breathe in', seconds: 4 },
      { key: 'exhale', label: 'Slowly exhale', seconds: 6 },
    ],
  },
  {
    id: 'deep_rest' as const,
    name: 'Deep Rest',
    subtitle: 'Settle before sleep',
    patternLabel: '4 · 7 · 8',
    phases: [
      { key: 'inhale', label: 'Breathe in', seconds: 4 },
      { key: 'hold_in', label: 'Hold softly', seconds: 7 },
      { key: 'exhale', label: 'Release slowly', seconds: 8 },
    ],
  },
] as const;

import type { TagRecord } from './types';

const SEED_DATE = '2026-01-01T00:00:00.000Z';

export const STARTER_TAGS: TagRecord[] = [
  { id: 'tag-work', label: 'Work', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-rest', label: 'Rest', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-social', label: 'Social', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-family', label: 'Family', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-movement', label: 'Movement', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-nature', label: 'Nature', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-health', label: 'Health', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-sleep', label: 'Sleep', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-creativity', label: 'Creativity', isCustom: false, createdAt: SEED_DATE },
  { id: 'tag-screen-time', label: 'Screen Time', isCustom: false, createdAt: SEED_DATE },
];

export function normalizeTagLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 28);
}

export function createCustomTagId(label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const suffix = Math.random().toString(36).slice(2, 7);
  return `tag-custom-${slug || 'item'}-${suffix}`;
}

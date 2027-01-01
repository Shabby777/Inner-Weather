import { describe, expect, test } from '@jest/globals';
import {
  parseBackupJson,
  planImportMerge,
  serializeBackup,
  type BackupSnapshot,
} from '@/domain/backup';
import { STARTER_TAGS } from '@/domain/tags';
import { DEFAULT_PREFERENCES } from '@/domain/types';

const baseSnapshot: BackupSnapshot = {
  checkIns: [
    {
      id: 'ci-1',
      createdAt: '2027-01-01T08:00:00.000Z',
      updatedAt: '2027-01-01T08:00:00.000Z',
      localDate: '2027-01-01',
      weather: 'sunny',
      mood: 4,
      energy: 4,
      stress: 2,
      sleepHours: 7.5,
      note: 'Morning walk',
      tagIds: ['tag-nature'],
    },
  ],
  tags: [...STARTER_TAGS],
  journalEntries: [
    {
      id: 'jr-1',
      promptId: 'gratitude-1',
      promptText: 'Prompt',
      body: 'Warm chai',
      localDate: '2027-01-01',
      createdAt: '2027-01-01T09:00:00.000Z',
      updatedAt: '2027-01-01T09:00:00.000Z',
    },
  ],
  preferences: DEFAULT_PREFERENCES,
};

describe('backup serialization and validation', () => {
  test('round-trips a valid v1 backup', () => {
    const raw = serializeBackup(baseSnapshot);
    const parsed = parseBackupJson(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.schemaVersion).toBe(1);
      expect(parsed.data.checkIns).toHaveLength(1);
      expect(parsed.data.journalEntries[0].body).toBe('Warm chai');
    }
  });

  test('rejects invalid JSON and foreign apps', () => {
    expect(parseBackupJson('{bad json').ok).toBe(false);
    expect(parseBackupJson(JSON.stringify({ app: 'other', schemaVersion: 1 })).ok).toBe(false);
    expect(
      parseBackupJson(JSON.stringify({ app: 'inner-weather', schemaVersion: 99 })).ok
    ).toBe(false);
  });

  test('merge keeps newer updatedAt and adds incoming entries', () => {
    const incomingRaw = serializeBackup({
      ...baseSnapshot,
      checkIns: [
        {
          ...baseSnapshot.checkIns[0],
          mood: 5,
          note: 'Updated morning walk',
          updatedAt: '2027-01-01T12:00:00.000Z',
        },
        {
          id: 'ci-2',
          createdAt: '2026-12-31T20:00:00.000Z',
          updatedAt: '2026-12-31T20:00:00.000Z',
          localDate: '2026-12-31',
          weather: 'calm_night',
          mood: 4,
          energy: 3,
          stress: 1,
          sleepHours: 8,
          note: null,
          tagIds: ['tag-rest', 'tag-custom-tea'],
        },
      ],
      tags: [
        ...STARTER_TAGS,
        {
          id: 'tag-custom-tea',
          label: 'Tea',
          isCustom: true,
          createdAt: '2026-12-31T20:00:00.000Z',
        },
      ],
    });

    const parsed = parseBackupJson(incomingRaw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const merged = planImportMerge(baseSnapshot, parsed.data, 'merge');
    expect(merged.checkIns).toHaveLength(2);
    expect(merged.checkIns[0].mood).toBe(5);
    expect(merged.checkIns[0].note).toBe('Updated morning walk');
    expect(merged.tags.some((t) => t.label === 'Tea')).toBe(true);
  });

  test('replace overwrites existing data cleanly', () => {
    const incomingRaw = serializeBackup({
      checkIns: [],
      tags: [...STARTER_TAGS],
      journalEntries: [],
      preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' },
    });
    const parsed = parseBackupJson(incomingRaw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const replaced = planImportMerge(baseSnapshot, parsed.data, 'replace');
    expect(replaced.checkIns).toHaveLength(0);
    expect(replaced.journalEntries).toHaveLength(0);
    expect(replaced.preferences.theme).toBe('dark');
  });
});

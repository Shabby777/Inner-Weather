import { z } from 'zod';
import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type CheckInRecord,
  type JournalEntryRecord,
  type TagRecord,
} from './types';

export const BACKUP_SCHEMA_VERSION = 1 as const;

const weatherConditionSchema = z.enum([
  'sunny',
  'partly_cloudy',
  'overcast',
  'rainy',
  'stormy',
  'foggy',
  'windy',
  'calm_night',
]);

const localDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid localDate format');

const checkInSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  localDate: localDateSchema,
  weather: weatherConditionSchema,
  mood: z.number().int().min(1).max(5),
  energy: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5),
  sleepHours: z.number().min(0).max(24).nullable(),
  note: z.string().nullable(),
  tagIds: z.array(z.string()),
  updatedAt: z.string().min(1),
});

const tagSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(40),
  isCustom: z.boolean(),
  createdAt: z.string().min(1),
});

const journalEntrySchema = z.object({
  id: z.string().min(1),
  promptId: z.string().nullable(),
  promptText: z.string().nullable(),
  body: z.string(),
  localDate: localDateSchema,
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

const preferencesSchema = z
  .object({
    theme: z.enum(['system', 'light', 'dark']).default(DEFAULT_PREFERENCES.theme),
    reminder: z
      .object({
        enabled: z.boolean().default(DEFAULT_PREFERENCES.reminder.enabled),
        hour: z.number().int().min(0).max(23).default(DEFAULT_PREFERENCES.reminder.hour),
        minute: z.number().int().min(0).max(59).default(DEFAULT_PREFERENCES.reminder.minute),
      })
      .default(DEFAULT_PREFERENCES.reminder),
    hapticsEnabled: z.boolean().default(DEFAULT_PREFERENCES.hapticsEnabled),
    hasSeenIntro: z.boolean().default(DEFAULT_PREFERENCES.hasSeenIntro),
  })
  .default(DEFAULT_PREFERENCES);

export const backupSchemaV1 = z.object({
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
  app: z.literal('inner-weather'),
  exportedAt: z.string().min(1),
  checkIns: z.array(checkInSchema),
  tags: z.array(tagSchema),
  journalEntries: z.array(journalEntrySchema),
  preferences: preferencesSchema,
});

export type InnerWeatherBackupV1 = z.infer<typeof backupSchemaV1>;

export type ImportMode = 'merge' | 'replace';

export interface BackupSnapshot {
  checkIns: CheckInRecord[];
  tags: TagRecord[];
  journalEntries: JournalEntryRecord[];
  preferences: AppPreferences;
}

export function serializeBackup(snapshot: BackupSnapshot): string {
  const payload: InnerWeatherBackupV1 = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    app: 'inner-weather',
    exportedAt: new Date().toISOString(),
    checkIns: snapshot.checkIns,
    tags: snapshot.tags,
    journalEntries: snapshot.journalEntries,
    preferences: snapshot.preferences,
  };
  return JSON.stringify(payload, null, 2);
}

export type ParseBackupResult =
  | { ok: true; data: InnerWeatherBackupV1 }
  | { ok: false; error: string };

export function parseBackupJson(raw: string): ParseBackupResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'The selected file is not valid JSON.',
    };
  }

  if (typeof json !== 'object' || json === null) {
    return {
      ok: false,
      error: 'The backup file structure could not be recognized.',
    };
  }

  const candidate = json as { app?: unknown; schemaVersion?: unknown };
  if (candidate.app !== 'inner-weather') {
    return {
      ok: false,
      error: 'This file does not appear to be an Inner Weather backup.',
    };
  }
  if (candidate.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Unsupported backup version (${String(candidate.schemaVersion)}).`,
    };
  }

  const parsed = backupSchemaV1.safeParse(json);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const path = firstIssue?.path.join('.') || 'backup';
    return {
      ok: false,
      error: `Backup validation failed at "${path}": ${firstIssue?.message ?? 'invalid format'}.`,
    };
  }

  return { ok: true, data: parsed.data };
}

/**
 * Computes the resulting dataset for merge vs replace imports.
 * In merge mode, records are matched by id and the newer updatedAt wins.
 */
export function planImportMerge(
  existing: BackupSnapshot,
  incoming: InnerWeatherBackupV1,
  mode: ImportMode
): BackupSnapshot {
  if (mode === 'replace') {
    return {
      checkIns: incoming.checkIns,
      tags: incoming.tags,
      journalEntries: incoming.journalEntries,
      preferences: incoming.preferences,
    };
  }

  // Merge tags by id (also deduplicate matching labels case-insensitively)
  const tagMap = new Map<string, TagRecord>();
  const labelToId = new Map<string, string>();
  for (const tag of existing.tags) {
    tagMap.set(tag.id, tag);
    labelToId.set(tag.label.toLowerCase(), tag.id);
  }
  const remappedTagIds = new Map<string, string>();
  for (const tag of incoming.tags) {
    const existingIdForLabel = labelToId.get(tag.label.toLowerCase());
    if (existingIdForLabel) {
      remappedTagIds.set(tag.id, existingIdForLabel);
    } else if (!tagMap.has(tag.id)) {
      tagMap.set(tag.id, tag);
      labelToId.set(tag.label.toLowerCase(), tag.id);
    }
  }

  const remapTagIds = (ids: string[]) =>
    Array.from(new Set(ids.map((id) => remappedTagIds.get(id) ?? id))).filter((id) =>
      tagMap.has(id)
    );

  // Merge check-ins by id, keeping the newer updatedAt
  const checkInMap = new Map<string, CheckInRecord>();
  for (const item of existing.checkIns) {
    checkInMap.set(item.id, item);
  }
  for (const item of incoming.checkIns) {
    const prev = checkInMap.get(item.id);
    if (!prev || item.updatedAt > prev.updatedAt) {
      checkInMap.set(item.id, {
        ...item,
        tagIds: remapTagIds(item.tagIds),
      });
    }
  }

  // Merge journal entries by id, keeping the newer updatedAt
  const journalMap = new Map<string, JournalEntryRecord>();
  for (const item of existing.journalEntries) {
    journalMap.set(item.id, item);
  }
  for (const item of incoming.journalEntries) {
    const prev = journalMap.get(item.id);
    if (!prev || item.updatedAt > prev.updatedAt) {
      journalMap.set(item.id, item);
    }
  }

  return {
    checkIns: Array.from(checkInMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    tags: Array.from(tagMap.values()),
    journalEntries: Array.from(journalMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    preferences: existing.preferences,
  };
}

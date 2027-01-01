import * as SQLite from 'expo-sqlite';
import type { BackupSnapshot } from '@/domain/backup';
import { STARTER_TAGS } from '@/domain/tags';
import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type CheckInRecord,
  type JournalEntryRecord,
  type TagRecord,
  type WeatherCondition,
} from '@/domain/types';
import type { DataRepository } from './repository';

const DB_NAME = 'inner-weather.db';

interface CheckInRow {
  id: string;
  created_at: string;
  local_date: string;
  weather: string;
  mood: number;
  energy: number;
  stress: number;
  sleep_hours: number | null;
  note: string | null;
  updated_at: string;
}

interface CheckInTagRow {
  check_in_id: string;
  tag_id: string;
}

interface TagRow {
  id: string;
  label: string;
  is_custom: number;
  created_at: string;
}

interface JournalRow {
  id: string;
  prompt_id: string | null;
  prompt_text: string | null;
  body: string;
  local_date: string;
  created_at: string;
  updated_at: string;
}

interface PreferenceRow {
  key: string;
  value: string;
}

export class SqliteRepository implements DataRepository {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  private getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = SQLite.openDatabaseAsync(DB_NAME);
    }
    return this.dbPromise;
  }

  async init(): Promise<void> {
    const db = await this.getDb();

    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS check_ins (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        local_date TEXT NOT NULL,
        weather TEXT NOT NULL,
        mood INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 5),
        energy INTEGER NOT NULL CHECK (energy BETWEEN 1 AND 5),
        stress INTEGER NOT NULL CHECK (stress BETWEEN 1 AND 5),
        sleep_hours REAL,
        note TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_check_ins_local_date ON check_ins(local_date DESC);

      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY,
        label TEXT NOT NULL UNIQUE,
        is_custom INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS check_in_tags (
        check_in_id TEXT NOT NULL REFERENCES check_ins(id) ON DELETE CASCADE,
        tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (check_in_id, tag_id)
      );

      CREATE TABLE IF NOT EXISTS journal_entries (
        id TEXT PRIMARY KEY,
        prompt_id TEXT,
        prompt_text TEXT,
        body TEXT NOT NULL,
        local_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS preferences (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const applied = await db.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_migrations WHERE version = 1'
    );
    if (!applied) {
      await db.runAsync(
        'INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        1,
        new Date().toISOString()
      );
    }

    await this.seedStarterTags(db);
  }

  private async seedStarterTags(db: SQLite.SQLiteDatabase): Promise<void> {
    for (const tag of STARTER_TAGS) {
      await db.runAsync(
        'INSERT OR IGNORE INTO tags (id, label, is_custom, created_at) VALUES (?, ?, ?, ?)',
        tag.id,
        tag.label,
        tag.isCustom ? 1 : 0,
        tag.createdAt
      );
    }
  }

  async getAllCheckIns(): Promise<CheckInRecord[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<CheckInRow>(
      'SELECT * FROM check_ins ORDER BY created_at DESC'
    );
    const linkRows = await db.getAllAsync<CheckInTagRow>(
      'SELECT check_in_id, tag_id FROM check_in_tags'
    );

    const tagsByCheckIn = new Map<string, string[]>();
    for (const link of linkRows) {
      const list = tagsByCheckIn.get(link.check_in_id);
      if (list) {
        list.push(link.tag_id);
      } else {
        tagsByCheckIn.set(link.check_in_id, [link.tag_id]);
      }
    }

    return rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      localDate: row.local_date,
      weather: row.weather as WeatherCondition,
      mood: row.mood,
      energy: row.energy,
      stress: row.stress,
      sleepHours: row.sleep_hours,
      note: row.note,
      tagIds: tagsByCheckIn.get(row.id) ?? [],
      updatedAt: row.updated_at,
    }));
  }

  async saveCheckIn(record: CheckInRecord): Promise<void> {
    const db = await this.getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO check_ins (id, created_at, local_date, weather, mood, energy, stress, sleep_hours, note, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           local_date = excluded.local_date,
           weather = excluded.weather,
           mood = excluded.mood,
           energy = excluded.energy,
           stress = excluded.stress,
           sleep_hours = excluded.sleep_hours,
           note = excluded.note,
           updated_at = excluded.updated_at`,
        record.id,
        record.createdAt,
        record.localDate,
        record.weather,
        record.mood,
        record.energy,
        record.stress,
        record.sleepHours,
        record.note,
        record.updatedAt
      );

      await db.runAsync('DELETE FROM check_in_tags WHERE check_in_id = ?', record.id);
      for (const tagId of record.tagIds) {
        await db.runAsync(
          'INSERT OR IGNORE INTO check_in_tags (check_in_id, tag_id) VALUES (?, ?)',
          record.id,
          tagId
        );
      }
    });
  }

  async deleteCheckIn(id: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM check_ins WHERE id = ?', id);
  }

  async getAllTags(): Promise<TagRecord[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<TagRow>(
      'SELECT * FROM tags ORDER BY is_custom ASC, created_at ASC, label ASC'
    );
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      isCustom: row.is_custom === 1,
      createdAt: row.created_at,
    }));
  }

  async saveTag(tag: TagRecord): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      'INSERT OR IGNORE INTO tags (id, label, is_custom, created_at) VALUES (?, ?, ?, ?)',
      tag.id,
      tag.label,
      tag.isCustom ? 1 : 0,
      tag.createdAt
    );
  }

  async getAllJournalEntries(): Promise<JournalEntryRecord[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<JournalRow>(
      'SELECT * FROM journal_entries ORDER BY created_at DESC'
    );
    return rows.map((row) => ({
      id: row.id,
      promptId: row.prompt_id,
      promptText: row.prompt_text,
      body: row.body,
      localDate: row.local_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async saveJournalEntry(entry: JournalEntryRecord): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO journal_entries (id, prompt_id, prompt_text, body, local_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         prompt_id = excluded.prompt_id,
         prompt_text = excluded.prompt_text,
         body = excluded.body,
         local_date = excluded.local_date,
         updated_at = excluded.updated_at`,
      entry.id,
      entry.promptId,
      entry.promptText,
      entry.body,
      entry.localDate,
      entry.createdAt,
      entry.updatedAt
    );
  }

  async deleteJournalEntry(id: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM journal_entries WHERE id = ?', id);
  }

  async getPreferences(): Promise<AppPreferences> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<PreferenceRow>(
      'SELECT key, value FROM preferences WHERE key = ?',
      'app_preferences'
    );
    if (!row) return DEFAULT_PREFERENCES;

    try {
      const parsed = JSON.parse(row.value) as Partial<AppPreferences>;
      return {
        theme: parsed.theme ?? DEFAULT_PREFERENCES.theme,
        reminder: {
          enabled: parsed.reminder?.enabled ?? DEFAULT_PREFERENCES.reminder.enabled,
          hour: parsed.reminder?.hour ?? DEFAULT_PREFERENCES.reminder.hour,
          minute: parsed.reminder?.minute ?? DEFAULT_PREFERENCES.reminder.minute,
        },
        hapticsEnabled: parsed.hapticsEnabled ?? DEFAULT_PREFERENCES.hapticsEnabled,
        hasSeenIntro: parsed.hasSeenIntro ?? DEFAULT_PREFERENCES.hasSeenIntro,
      };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  async savePreferences(prefs: AppPreferences): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO preferences (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      'app_preferences',
      JSON.stringify(prefs)
    );
  }

  async replaceSnapshot(snapshot: BackupSnapshot): Promise<void> {
    const db = await this.getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM check_in_tags');
      await db.runAsync('DELETE FROM check_ins');
      await db.runAsync('DELETE FROM journal_entries');
      await db.runAsync('DELETE FROM tags');

      for (const tag of STARTER_TAGS) {
        await db.runAsync(
          'INSERT OR IGNORE INTO tags (id, label, is_custom, created_at) VALUES (?, ?, ?, ?)',
          tag.id,
          tag.label,
          tag.isCustom ? 1 : 0,
          tag.createdAt
        );
      }
      for (const tag of snapshot.tags) {
        await db.runAsync(
          'INSERT OR IGNORE INTO tags (id, label, is_custom, created_at) VALUES (?, ?, ?, ?)',
          tag.id,
          tag.label,
          tag.isCustom ? 1 : 0,
          tag.createdAt
        );
      }

      for (const record of snapshot.checkIns) {
        await db.runAsync(
          `INSERT INTO check_ins (id, created_at, local_date, weather, mood, energy, stress, sleep_hours, note, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          record.id,
          record.createdAt,
          record.localDate,
          record.weather,
          record.mood,
          record.energy,
          record.stress,
          record.sleepHours,
          record.note,
          record.updatedAt
        );
        for (const tagId of record.tagIds) {
          await db.runAsync(
            'INSERT OR IGNORE INTO check_in_tags (check_in_id, tag_id) VALUES (?, ?)',
            record.id,
            tagId
          );
        }
      }

      for (const entry of snapshot.journalEntries) {
        await db.runAsync(
          `INSERT INTO journal_entries (id, prompt_id, prompt_text, body, local_date, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          entry.id,
          entry.promptId,
          entry.promptText,
          entry.body,
          entry.localDate,
          entry.createdAt,
          entry.updatedAt
        );
      }

      await db.runAsync(
        `INSERT INTO preferences (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        'app_preferences',
        JSON.stringify(snapshot.preferences)
      );
    });
  }

  async clearAllData(): Promise<void> {
    const db = await this.getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM check_in_tags');
      await db.runAsync('DELETE FROM check_ins');
      await db.runAsync('DELETE FROM journal_entries');
      await db.runAsync('DELETE FROM tags');
      await db.runAsync('DELETE FROM preferences');
    });
    await this.seedStarterTags(db);
  }
}

export const defaultRepository: DataRepository = new SqliteRepository();

import type { BackupSnapshot } from '@/domain/backup';
import { STARTER_TAGS } from '@/domain/tags';
import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type CheckInRecord,
  type JournalEntryRecord,
  type TagRecord,
} from '@/domain/types';
import type { DataRepository } from './repository';

const STORAGE_KEY = 'inner_weather_local_v1';

interface StoredState {
  checkIns: CheckInRecord[];
  tags: TagRecord[];
  journalEntries: JournalEntryRecord[];
  preferences: AppPreferences;
}

function defaultState(): StoredState {
  return {
    checkIns: [],
    tags: [...STARTER_TAGS],
    journalEntries: [],
    preferences: {
      ...DEFAULT_PREFERENCES,
      reminder: { ...DEFAULT_PREFERENCES.reminder },
    },
  };
}

/**
 * localStorage-backed repository for Web builds so Expo Web works reliably
 * without requiring COOP/COEP headers for SQLite WASM.
 */
export class WebStorageRepository implements DataRepository {
  private memoryFallback: StoredState = defaultState();

  private read(): StoredState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.memoryFallback;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      const tags = Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : [...STARTER_TAGS];
      return {
        checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : [],
        tags,
        journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
        preferences: {
          theme: parsed.preferences?.theme ?? DEFAULT_PREFERENCES.theme,
          reminder: {
            enabled: parsed.preferences?.reminder?.enabled ?? DEFAULT_PREFERENCES.reminder.enabled,
            hour: parsed.preferences?.reminder?.hour ?? DEFAULT_PREFERENCES.reminder.hour,
            minute: parsed.preferences?.reminder?.minute ?? DEFAULT_PREFERENCES.reminder.minute,
          },
          hapticsEnabled: parsed.preferences?.hapticsEnabled ?? DEFAULT_PREFERENCES.hapticsEnabled,
          hasSeenIntro: parsed.preferences?.hasSeenIntro ?? DEFAULT_PREFERENCES.hasSeenIntro,
        },
      };
    } catch {
      return defaultState();
    }
  }

  private write(state: StoredState): void {
    this.memoryFallback = state;
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  async init(): Promise<void> {
    const state = this.read();
    const existingIds = new Set(state.tags.map((t) => t.id));
    let changed = false;
    for (const starter of STARTER_TAGS) {
      if (!existingIds.has(starter.id)) {
        state.tags.push(starter);
        changed = true;
      }
    }
    if (changed) this.write(state);
  }

  async getAllCheckIns(): Promise<CheckInRecord[]> {
    return [...this.read().checkIns].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveCheckIn(record: CheckInRecord): Promise<void> {
    const state = this.read();
    const idx = state.checkIns.findIndex((c) => c.id === record.id);
    if (idx >= 0) {
      state.checkIns[idx] = record;
    } else {
      state.checkIns.push(record);
    }
    this.write(state);
  }

  async deleteCheckIn(id: string): Promise<void> {
    const state = this.read();
    state.checkIns = state.checkIns.filter((c) => c.id !== id);
    this.write(state);
  }

  async getAllTags(): Promise<TagRecord[]> {
    return this.read().tags;
  }

  async saveTag(tag: TagRecord): Promise<void> {
    const state = this.read();
    const exists = state.tags.some(
      (t) => t.id === tag.id || t.label.toLowerCase() === tag.label.toLowerCase()
    );
    if (!exists) {
      state.tags.push(tag);
      this.write(state);
    }
  }

  async getAllJournalEntries(): Promise<JournalEntryRecord[]> {
    return [...this.read().journalEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveJournalEntry(entry: JournalEntryRecord): Promise<void> {
    const state = this.read();
    const idx = state.journalEntries.findIndex((j) => j.id === entry.id);
    if (idx >= 0) {
      state.journalEntries[idx] = entry;
    } else {
      state.journalEntries.push(entry);
    }
    this.write(state);
  }

  async deleteJournalEntry(id: string): Promise<void> {
    const state = this.read();
    state.journalEntries = state.journalEntries.filter((j) => j.id !== id);
    this.write(state);
  }

  async getPreferences(): Promise<AppPreferences> {
    return this.read().preferences;
  }

  async savePreferences(prefs: AppPreferences): Promise<void> {
    const state = this.read();
    state.preferences = prefs;
    this.write(state);
  }

  async replaceSnapshot(snapshot: BackupSnapshot): Promise<void> {
    const tagMap = new Map<string, TagRecord>();
    for (const tag of STARTER_TAGS) tagMap.set(tag.id, tag);
    for (const tag of snapshot.tags) tagMap.set(tag.id, tag);

    this.write({
      checkIns: snapshot.checkIns,
      tags: Array.from(tagMap.values()),
      journalEntries: snapshot.journalEntries,
      preferences: snapshot.preferences,
    });
  }

  async clearAllData(): Promise<void> {
    this.write(defaultState());
  }
}

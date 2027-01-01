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

/**
 * Pure in-memory repository used by automated tests and fallback environments.
 */
export class InMemoryRepository implements DataRepository {
  private checkIns: CheckInRecord[] = [];
  private tags: TagRecord[] = [...STARTER_TAGS];
  private journalEntries: JournalEntryRecord[] = [];
  private preferences: AppPreferences = { ...DEFAULT_PREFERENCES };

  async init(): Promise<void> {
    if (this.tags.length === 0) {
      this.tags = [...STARTER_TAGS];
    }
  }

  async getAllCheckIns(): Promise<CheckInRecord[]> {
    return [...this.checkIns].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveCheckIn(record: CheckInRecord): Promise<void> {
    const idx = this.checkIns.findIndex((c) => c.id === record.id);
    if (idx >= 0) {
      this.checkIns[idx] = { ...record, tagIds: [...record.tagIds] };
    } else {
      this.checkIns.push({ ...record, tagIds: [...record.tagIds] });
    }
  }

  async deleteCheckIn(id: string): Promise<void> {
    this.checkIns = this.checkIns.filter((c) => c.id !== id);
  }

  async getAllTags(): Promise<TagRecord[]> {
    return [...this.tags];
  }

  async saveTag(tag: TagRecord): Promise<void> {
    if (!this.tags.some((t) => t.id === tag.id || t.label.toLowerCase() === tag.label.toLowerCase())) {
      this.tags.push({ ...tag });
    }
  }

  async getAllJournalEntries(): Promise<JournalEntryRecord[]> {
    return [...this.journalEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveJournalEntry(entry: JournalEntryRecord): Promise<void> {
    const idx = this.journalEntries.findIndex((j) => j.id === entry.id);
    if (idx >= 0) {
      this.journalEntries[idx] = { ...entry };
    } else {
      this.journalEntries.push({ ...entry });
    }
  }

  async deleteJournalEntry(id: string): Promise<void> {
    this.journalEntries = this.journalEntries.filter((j) => j.id !== id);
  }

  async getPreferences(): Promise<AppPreferences> {
    return {
      ...this.preferences,
      reminder: { ...this.preferences.reminder },
    };
  }

  async savePreferences(prefs: AppPreferences): Promise<void> {
    this.preferences = {
      ...prefs,
      reminder: { ...prefs.reminder },
    };
  }

  async replaceSnapshot(snapshot: BackupSnapshot): Promise<void> {
    this.tags = [...snapshot.tags];
    this.checkIns = snapshot.checkIns.map((c) => ({ ...c, tagIds: [...c.tagIds] }));
    this.journalEntries = snapshot.journalEntries.map((j) => ({ ...j }));
    this.preferences = {
      ...snapshot.preferences,
      reminder: { ...snapshot.preferences.reminder },
    };
  }

  async clearAllData(): Promise<void> {
    this.checkIns = [];
    this.journalEntries = [];
    this.tags = [...STARTER_TAGS];
    this.preferences = { ...DEFAULT_PREFERENCES };
  }
}

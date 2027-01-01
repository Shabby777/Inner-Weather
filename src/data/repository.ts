import type { BackupSnapshot } from '@/domain/backup';
import type {
  AppPreferences,
  CheckInRecord,
  JournalEntryRecord,
  TagRecord,
} from '@/domain/types';

export interface DataRepository {
  init(): Promise<void>;
  getAllCheckIns(): Promise<CheckInRecord[]>;
  saveCheckIn(record: CheckInRecord): Promise<void>;
  deleteCheckIn(id: string): Promise<void>;
  getAllTags(): Promise<TagRecord[]>;
  saveTag(tag: TagRecord): Promise<void>;
  getAllJournalEntries(): Promise<JournalEntryRecord[]>;
  saveJournalEntry(entry: JournalEntryRecord): Promise<void>;
  deleteJournalEntry(id: string): Promise<void>;
  getPreferences(): Promise<AppPreferences>;
  savePreferences(prefs: AppPreferences): Promise<void>;
  replaceSnapshot(snapshot: BackupSnapshot): Promise<void>;
  clearAllData(): Promise<void>;
}

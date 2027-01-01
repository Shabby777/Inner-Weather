import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { planImportMerge, type BackupSnapshot, type ImportMode, type InnerWeatherBackupV1 } from '@/domain/backup';
import { generateId, toLocalDateString } from '@/domain/date';
import { createCustomTagId, normalizeTagLabel } from '@/domain/tags';
import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type CheckInDraft,
  type CheckInRecord,
  type JournalEntryRecord,
  type TagRecord,
} from '@/domain/types';
import { defaultRepository } from './storage';

interface AppDataContextValue {
  ready: boolean;
  error: string | null;
  checkIns: CheckInRecord[];
  tags: TagRecord[];
  journalEntries: JournalEntryRecord[];
  preferences: AppPreferences;
  todayCheckIns: CheckInRecord[];
  latestTodayCheckIn: CheckInRecord | null;
  snapshot: BackupSnapshot;
  saveCheckIn: (draft: CheckInDraft, existingId?: string) => Promise<CheckInRecord>;
  deleteCheckIn: (id: string) => Promise<void>;
  createTag: (rawLabel: string) => Promise<TagRecord | null>;
  saveJournalEntry: (params: {
    id?: string;
    promptId: string | null;
    promptText: string | null;
    body: string;
  }) => Promise<JournalEntryRecord>;
  deleteJournalEntry: (id: string) => Promise<void>;
  updatePreferences: (patch: Partial<AppPreferences>) => Promise<void>;
  importBackup: (incoming: InnerWeatherBackupV1, mode: ImportMode) => Promise<void>;
  clearAllData: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [tags, setTags] = useState<TagRecord[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntryRecord[]>([]);
  const [preferences, setPreferences] = useState<AppPreferences>(DEFAULT_PREFERENCES);

  const loadAll = useCallback(async () => {
    const [loadedCheckIns, loadedTags, loadedJournal, loadedPrefs] = await Promise.all([
      defaultRepository.getAllCheckIns(),
      defaultRepository.getAllTags(),
      defaultRepository.getAllJournalEntries(),
      defaultRepository.getPreferences(),
    ]);
    setCheckIns(loadedCheckIns);
    setTags(loadedTags);
    setJournalEntries(loadedJournal);
    setPreferences(loadedPrefs);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await defaultRepository.init();
        if (!active) return;
        await loadAll();
        if (active) setReady(true);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to open local storage.');
          setReady(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAll]);

  const saveCheckIn = useCallback(
    async (draft: CheckInDraft, existingId?: string): Promise<CheckInRecord> => {
      const now = new Date();
      const nowIso = now.toISOString();
      const existing = existingId ? checkIns.find((c) => c.id === existingId) : undefined;
      const trimmedNote = draft.note.trim();

      const record: CheckInRecord = {
        id: existing?.id ?? generateId('ci'),
        createdAt: existing?.createdAt ?? nowIso,
        localDate: existing?.localDate ?? toLocalDateString(now),
        weather: draft.weather,
        mood: Math.min(5, Math.max(1, Math.round(draft.mood))),
        energy: Math.min(5, Math.max(1, Math.round(draft.energy))),
        stress: Math.min(5, Math.max(1, Math.round(draft.stress))),
        sleepHours:
          draft.sleepHours === null ? null : Math.min(24, Math.max(0, Math.round(draft.sleepHours * 2) / 2)),
        note: trimmedNote.length > 0 ? trimmedNote : null,
        tagIds: Array.from(new Set(draft.tagIds)),
        updatedAt: nowIso,
      };

      await defaultRepository.saveCheckIn(record);
      setCheckIns((prev) => {
        const filtered = prev.filter((c) => c.id !== record.id);
        return [record, ...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
      return record;
    },
    [checkIns]
  );

  const deleteCheckIn = useCallback(async (id: string) => {
    await defaultRepository.deleteCheckIn(id);
    setCheckIns((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const createTag = useCallback(
    async (rawLabel: string): Promise<TagRecord | null> => {
      const label = normalizeTagLabel(rawLabel);
      if (!label) return null;

      const existing = tags.find((t) => t.label.toLowerCase() === label.toLowerCase());
      if (existing) return existing;

      const newTag: TagRecord = {
        id: createCustomTagId(label),
        label,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      await defaultRepository.saveTag(newTag);
      setTags((prev) => [...prev, newTag]);
      return newTag;
    },
    [tags]
  );

  const saveJournalEntry = useCallback(
    async (params: {
      id?: string;
      promptId: string | null;
      promptText: string | null;
      body: string;
    }): Promise<JournalEntryRecord> => {
      const now = new Date();
      const nowIso = now.toISOString();
      const existing = params.id ? journalEntries.find((j) => j.id === params.id) : undefined;

      const entry: JournalEntryRecord = {
        id: existing?.id ?? generateId('jr'),
        promptId: params.promptId,
        promptText: params.promptText,
        body: params.body.trim(),
        localDate: existing?.localDate ?? toLocalDateString(now),
        createdAt: existing?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };
      await defaultRepository.saveJournalEntry(entry);
      setJournalEntries((prev) => {
        const filtered = prev.filter((j) => j.id !== entry.id);
        return [entry, ...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
      return entry;
    },
    [journalEntries]
  );

  const deleteJournalEntry = useCallback(async (id: string) => {
    await defaultRepository.deleteJournalEntry(id);
    setJournalEntries((prev) => prev.filter((j) => j.id !== id));
  }, []);

  const updatePreferences = useCallback(
    async (patch: Partial<AppPreferences>) => {
      const next: AppPreferences = {
        ...preferences,
        ...patch,
        reminder: patch.reminder ? { ...patch.reminder } : { ...preferences.reminder },
      };
      await defaultRepository.savePreferences(next);
      setPreferences(next);
    },
    [preferences]
  );

  const importBackup = useCallback(
    async (incoming: InnerWeatherBackupV1, mode: ImportMode) => {
      const currentSnapshot: BackupSnapshot = {
        checkIns,
        tags,
        journalEntries,
        preferences,
      };
      const nextSnapshot = planImportMerge(currentSnapshot, incoming, mode);
      await defaultRepository.replaceSnapshot(nextSnapshot);
      await loadAll();
    },
    [checkIns, tags, journalEntries, preferences, loadAll]
  );

  const clearAllData = useCallback(async () => {
    await defaultRepository.clearAllData();
    await loadAll();
  }, [loadAll]);

  const today = toLocalDateString();
  const todayCheckIns = useMemo(
    () => checkIns.filter((c) => c.localDate === today),
    [checkIns, today]
  );
  const latestTodayCheckIn = todayCheckIns[0] ?? null;

  const snapshot = useMemo<BackupSnapshot>(
    () => ({ checkIns, tags, journalEntries, preferences }),
    [checkIns, tags, journalEntries, preferences]
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      ready,
      error,
      checkIns,
      tags,
      journalEntries,
      preferences,
      todayCheckIns,
      latestTodayCheckIn,
      snapshot,
      saveCheckIn,
      deleteCheckIn,
      createTag,
      saveJournalEntry,
      deleteJournalEntry,
      updatePreferences,
      importBackup,
      clearAllData,
      refresh: loadAll,
    }),
    [
      ready,
      error,
      checkIns,
      tags,
      journalEntries,
      preferences,
      todayCheckIns,
      latestTodayCheckIn,
      snapshot,
      saveCheckIn,
      deleteCheckIn,
      createTag,
      saveJournalEntry,
      deleteJournalEntry,
      updatePreferences,
      importBackup,
      clearAllData,
      loadAll,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}

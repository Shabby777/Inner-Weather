import { describe, expect, test } from '@jest/globals';
import { InMemoryRepository } from '@/data/inMemoryRepository';
import { STARTER_TAGS } from '@/domain/tags';

describe('InMemoryRepository', () => {
  test('seeds starter tags and supports full CRUD', async () => {
    const repo = new InMemoryRepository();
    await repo.init();

    const tags = await repo.getAllTags();
    expect(tags.length).toBe(STARTER_TAGS.length);

    await repo.saveCheckIn({
      id: 'ci-test-1',
      createdAt: '2027-01-01T10:00:00.000Z',
      updatedAt: '2027-01-01T10:00:00.000Z',
      localDate: '2027-01-01',
      weather: 'foggy',
      mood: 3,
      energy: 2,
      stress: 3,
      sleepHours: 6.5,
      note: 'Slow morning',
      tagIds: ['tag-work'],
    });

    expect(await repo.getAllCheckIns()).toHaveLength(1);
    await repo.deleteCheckIn('ci-test-1');
    expect(await repo.getAllCheckIns()).toHaveLength(0);

    await repo.saveJournalEntry({
      id: 'jr-1',
      promptId: null,
      promptText: null,
      body: 'Quiet note',
      localDate: '2027-01-01',
      createdAt: '2027-01-01T11:00:00.000Z',
      updatedAt: '2027-01-01T11:00:00.000Z',
    });
    expect(await repo.getAllJournalEntries()).toHaveLength(1);

    await repo.clearAllData();
    expect(await repo.getAllJournalEntries()).toHaveLength(0);
    expect(await repo.getAllTags()).toHaveLength(STARTER_TAGS.length);
  });
});

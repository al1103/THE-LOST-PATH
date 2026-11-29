import { expect, test } from '@playwright/test';
import { SAVE_KEY, availableEndings, completeChapter, newSave, parseSave, readSave, resolveEnding, writeSave } from '../../../src/core/state';
import type { EndingChoice } from '../../../src/contracts';

const oldKey = 'twelve-final-doors-save-v1';
const oldSave = { version: 1, unlocked: 2, chapter: 2, completed: [1], collected: ['c01-doc-1'], flags: { truth: 1, compassion: 0, defiance: 0 }, choices: {}, playtime: 20 };

test('V2 uses a separate save version and key and rejects the reordered V1 story', () => {
  expect(newSave().version).toBe(2);
  expect(SAVE_KEY).not.toBe(oldKey);
  expect(parseSave(JSON.stringify(oldSave))).toBeNull();
  const values = new Map<string, string>([[oldKey, JSON.stringify(oldSave)], ['tfd-settings', '{"volume":0.2,"brightness":1.1,"sensitivity":0.8,"reducedMotion":true}']]);
  const before = [...values];
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  expect(readSave(storage)).toBeNull();
  expect(writeSave(newSave(), storage)).toBe(true);
  for (const [key, value] of before) expect(values.get(key)).toBe(value);
});

test('V2 saves retain validated sequential progression without awarding a repeated chapter', () => {
  let save = newSave();
  for (let id = 1; id <= 12; id++) {
    const before = structuredClone(save);
    save = completeChapter(save, id);
    expect(before.completed).toHaveLength(id - 1);
    expect(save.completed).toEqual(Array.from({ length: id }, (_, index) => index + 1));
    expect(parseSave(JSON.stringify(save))).toEqual(save);
    expect(completeChapter(save, id)).toEqual(save);
  }
  for (const patch of [{ version: 1 }, { version: 3 }, { chapter: 13 }, { completed: [2] }, { playtime: -1 }]) expect(parseSave(JSON.stringify({ ...save, ...patch }))).toBeNull();
});

test('all three final actions remain available without hidden truth/care gating', () => {
  let save = newSave();
  for (let id = 1; id <= 11; id++) save = completeChapter(save, id);
  expect(availableEndings(save).sort()).toEqual(['erase', 'loop', 'sacrifice']);
  for (const choice of ['erase', 'sacrifice', 'loop'] as EndingChoice[]) {
    const result = resolveEnding(save, choice);
    expect(result.id).toBe(choice);
    expect(result.text.trim()).not.toBe('');
  }
});

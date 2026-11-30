import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SAVE_KEY,
  createRunState,
  loadRunSave,
  makeRunSave,
  parseRunSave,
  retryFromCheckpoint,
  storeRunSave,
} from './state';

describe('MA GIẤU — LẠC run state and save', () => {
  let values: Map<string, string>;

  beforeEach(() => {
    values = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('starts at the bamboo gate with no earned landmarks or clues', () => {
    const state = createRunState();

    expect(state.phase).toBe('menu');
    expect(state.checkpoint).toBe('gate');
    expect(state.completedLandmarks).toEqual([]);
    expect(state.clues).toEqual([]);
    expect(state.ghost.phase).toBe('hidden');
    expect(Object.values(state.doors).every(door => !door.open)).toBe(true);
  });

  it('round-trips valid ordered progress using the MA GIẤU save discriminator', () => {
    const state = createRunState();
    state.completedLandmarks = ['well', 'communal-yard'];
    state.checkpoint = 'communal-yard';
    state.clues = ['wet-footprints', 'child-name'];
    state.phase = 'paused';

    const save = makeRunSave(state);

    expect(save.product).toBe('ma-giau-lac');
    expect(save.version).toBe(1);
    expect(parseRunSave(JSON.stringify(save))).toEqual(save);
  });

  it('rejects non-prefix landmark progress and checkpoints ahead of earned progress', () => {
    const state = createRunState();
    const save = makeRunSave(state);

    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, completedLandmarks: ['communal-yard'], checkpoint: 'communal-yard' },
    }))).toBeNull();
    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, checkpoint: 'pond' },
    }))).toBeNull();
  });

  it('rejects malformed saves and foreign product save data', () => {
    expect(parseRunSave('{broken')).toBeNull();
    expect(parseRunSave(JSON.stringify({ product: 'foreign-horror-game', version: 3, state: {} }))).toBeNull();
  });

  it('stores and loads only from the new product save key', () => {
    const state = createRunState();

    expect(storeRunSave(state)).toBe(true);
    expect(values.has(SAVE_KEY)).toBe(true);
    expect(values.has('foreign-horror-save-v1')).toBe(false);
    expect(loadRunSave()).toEqual(makeRunSave(state));
  });

  it.each(['dead', 'paused'] as const)('retries from %s at the earned checkpoint while retaining progress and resetting transient danger', phase => {
    const state = createRunState();
    state.phase = phase;
    state.deathReason = 'Bị ma bắt khi soi qua cửa.';
    state.completedLandmarks = ['well'];
    state.checkpoint = 'well';
    state.clues = ['wet-footprints'];
    state.playTimeSeconds = 125;
    state.doors['village-gate'].open = true;
    state.doors['house-front'].open = true;
    state.ghost = { phase: 'caught', anchorId: 'pond-house' };

    const retry = retryFromCheckpoint(state);

    expect(retry.phase).toBe('playing');
    expect(retry.checkpoint).toBe('well');
    expect(retry.completedLandmarks).toEqual(['well']);
    expect(retry.clues).toEqual(['wet-footprints']);
    expect(retry.playTimeSeconds).toBe(125);
    expect(retry.deathReason).toBeNull();
    expect(retry.doors['village-gate'].open).toBe(false);
    expect(retry.doors['house-front'].open).toBe(false);
    expect(retry.ghost).toEqual({ phase: 'hidden', anchorId: null });
    expect(state.phase).toBe(phase);
    expect(state.doors['village-gate'].open).toBe(true);
    expect(state.doors['house-front'].open).toBe(true);
  });
});

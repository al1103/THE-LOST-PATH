import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOOR_IDS, LANDMARK_CLUES, LANDMARK_ORDER, STORY_CLUE_IDS, type RunClueId } from '../contracts';
import {
  SAVE_KEY,
  cloneRunState,
  createRunState,
  loadRunSave,
  makeRunSave,
  parseRunSave,
  retryFromCheckpoint,
  storeRunSave,
} from './state';
import { collectStoryClue } from './progression';
import { markCutsceneSeen } from './cutscenes';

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
    state.clues = ['clue-well-youngest', 'clue-yard-household'];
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
    state.clues = ['clue-well-youngest'];
    state.playTimeSeconds = 125;
    for (const id of DOOR_IDS) state.doors[id].open = true;
    state.ghost = { phase: 'caught', anchorId: 'pond-house' };

    const retry = retryFromCheckpoint(state);

    expect(retry.phase).toBe('playing');
    expect(retry.checkpoint).toBe('well');
    expect(retry.completedLandmarks).toEqual(['well']);
    expect(retry.clues).toEqual(['clue-well-youngest']);
    expect(retry.playTimeSeconds).toBe(125);
    expect(retry.deathReason).toBeNull();
    for (const id of DOOR_IDS) expect(retry.doors[id].open).toBe(false);
    expect(retry.ghost).toEqual({ phase: 'hidden', anchorId: null });
    expect(state.phase).toBe(phase);
    for (const id of DOOR_IDS) expect(state.doors[id].open).toBe(true);
  });

  it.each([0, 1, 2, 3])('round-trips prefix %i with optional map anywhere and story clues in any order', length => {
    const state = createRunState();
    state.phase = 'playing';
    state.completedLandmarks = LANDMARK_ORDER.slice(0, length);
    state.checkpoint = state.completedLandmarks[length - 1] ?? 'gate';
    const earned = state.completedLandmarks.map(id => LANDMARK_CLUES[id]).reverse();
    const variants: RunClueId[][] = [earned, ['paper-map', ...earned], [...earned, 'paper-map']];
    if (earned.length > 1) variants.push([earned[0], 'paper-map', ...earned.slice(1)]);

    for (const clues of variants) {
      state.clues = clues;
      const save = makeRunSave(state);
      expect(parseRunSave(JSON.stringify(save))).toEqual(save);
      if (length === 3) {
        const shrineSave = { ...save, state: { ...save.state, checkpoint: 'shrine' } };
        expect(parseRunSave(JSON.stringify(shrineSave))).toEqual(shrineSave);
      }
    }
  });

  it.each([
    ['unknown'],
    ['wet-footprints'],
    ['clue-well-youngest', 'clue-well-youngest'],
    ['paper-map', 'paper-map'],
    [],
    ['clue-yard-household'],
    ['clue-well-youngest', 'clue-yard-household'],
    ['clue-well-youngest', 'unknown'],
  ])('rejects unknown, duplicate, missing or future story clues: %j', (...clues) => {
    const state = createRunState();
    state.completedLandmarks = ['well'];
    state.checkpoint = 'well';
    const save = makeRunSave(state);

    expect(parseRunSave(JSON.stringify({ ...save, state: { ...save.state, clues } }))).toBeNull();
  });

  it.each([
    { completedLandmarks: ['communal-yard'], checkpoint: 'communal-yard', clues: ['clue-yard-household'] },
    { completedLandmarks: ['well', 'pond'], checkpoint: 'pond', clues: ['clue-well-youngest', 'clue-pond-brothers'] },
    { completedLandmarks: ['communal-yard', 'well'], checkpoint: 'well', clues: ['clue-yard-household', 'clue-well-youngest'] },
    { completedLandmarks: ['well'], checkpoint: 'shrine', clues: ['clue-well-youngest'] },
    { completedLandmarks: [], checkpoint: 'gate', clues: ['clue-well-youngest'] },
  ])('rejects inconsistent ordered progress: %j', progress => {
    const save = makeRunSave(createRunState());
    expect(parseRunSave(JSON.stringify({ ...save, state: { ...save.state, ...progress } }))).toBeNull();
  });

  it('rejects foreign discriminators even when their state is otherwise valid', () => {
    const save = makeRunSave(createRunState());
    expect(parseRunSave(JSON.stringify({ ...save, product: 'the-lost-path' }))).toBeNull();
    expect(parseRunSave(JSON.stringify({ ...save, version: 2 }))).toBeNull();
    expect(parseRunSave(JSON.stringify({ ...save, state: { ...save.state, doors: { 'village-gate': { open: false } } } }))).toBeNull();
    expect(parseRunSave(JSON.stringify({ ...save, state: { ...save.state, ghost: { phase: 'unknown', anchorId: null } } }))).toBeNull();
  });

  it('loads legacy saves that predate seenCutscenes, defaulting it to an empty run', () => {
    const state = createRunState();
    const save = makeRunSave(state);
    const legacyState = { ...save.state } as Record<string, unknown>;
    delete legacyState.seenCutscenes;
    const legacySave = { ...save, state: legacyState };

    const loaded = parseRunSave(JSON.stringify(legacySave));

    expect(loaded).not.toBeNull();
    expect(loaded!.state.seenCutscenes).toEqual([]);
  });

  it('rejects saves with duplicate, unknown or malformed seenCutscenes entries', () => {
    const save = makeRunSave(createRunState());

    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, seenCutscenes: ['cs1', 'cs1'] },
    }))).toBeNull();
    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, seenCutscenes: ['cs9'] },
    }))).toBeNull();
    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, seenCutscenes: 'cs1' },
    }))).toBeNull();
  });

  it('round-trips a save that already has earned cutscenes recorded', () => {
    const state = createRunState();
    state.seenCutscenes = ['cs1', 'cs2', 'cs3'];
    const save = makeRunSave(state);

    expect(parseRunSave(JSON.stringify(save))).toEqual(save);
  });

  it('retains seenCutscenes across retry and keeps it independent of the source state array', () => {
    const state = createRunState();
    state.phase = 'dead';
    state.seenCutscenes = ['cs1', 'cs2'];

    const retry = retryFromCheckpoint(state);

    expect(retry.seenCutscenes).toEqual(['cs1', 'cs2']);
    expect(retry.seenCutscenes).not.toBe(state.seenCutscenes);
  });

  it('copies all nested state when making a save', () => {
    const state = createRunState();
    const save = makeRunSave(state);
    save.state.clues.push('paper-map');
    save.state.completedLandmarks.push('well');
    for (const id of DOOR_IDS) save.state.doors[id].open = true;
    save.state.ghost.anchorId = 'changed';
    expect(state).toEqual(createRunState());
  });

  it.each(['dead', 'paused'] as const)('preserves exactly every earned prefix when retrying %s', phase => {
    for (let length = 0; length <= LANDMARK_ORDER.length; length += 1) {
      const state = createRunState();
      state.phase = phase;
      state.completedLandmarks = LANDMARK_ORDER.slice(0, length);
      state.clues = STORY_CLUE_IDS.slice(0, length);
      state.checkpoint = state.completedLandmarks[length - 1] ?? 'gate';
      state.playTimeSeconds = 125;
      state.deathReason = 'Bị bắt.';
      for (const id of DOOR_IDS) state.doors[id].open = true;
      state.ghost = { phase: 'caught', anchorId: 'pond-house' };
      const before = structuredClone(state);
      Object.freeze(state.completedLandmarks);
      Object.freeze(state.clues);
      for (const id of DOOR_IDS) Object.freeze(state.doors[id]);
      Object.freeze(state.doors);
      Object.freeze(state.ghost);
      Object.freeze(state);

      const retry = retryFromCheckpoint(state);
      expect(retry).toEqual({
        ...before,
        phase: 'playing',
        doors: DOOR_IDS.reduce((doors, id) => ({ ...doors, [id]: { open: false } }), {}),
        ghost: { phase: 'hidden', anchorId: null },
        deathReason: null,
      });
      expect(parseRunSave(JSON.stringify(makeRunSave(retry)))?.state).toEqual(retry);
      expect(state).toEqual(before);
      expect(retry.clues).not.toBe(state.clues);
      expect(retry.completedLandmarks).not.toBe(state.completedLandmarks);
      for (const id of DOOR_IDS) expect(retry.doors[id]).not.toBe(state.doors[id]);
      expect(retry.ghost).not.toBe(state.ghost);
    }
  });

  it('starts every new run with an unreleased bridge and five independently closed doors', () => {
    const previous = createRunState();
    previous.bridgeReleased = true;
    previous.doors = { ...previous.doors, 'pond-house-rear': { open: true } };

    const fresh = createRunState();

    expect(fresh.bridgeReleased).toBe(false);
    expect(Object.keys(fresh.doors)).toEqual([
      'village-gate', 'house-front', 'pond-house-front', 'pond-house-room', 'pond-house-rear',
    ]);
    expect(fresh.doors['pond-house-rear']).toEqual({ open: false });
    expect(fresh.doors).not.toBe(previous.doors);
    expect(previous.bridgeReleased).toBe(true);
    expect(previous.doors['pond-house-rear'].open).toBe(true);
  });

  it.each([
    [false, false], [false, true], [true, false], [true, true],
  ])('preserves bridge=%s and rear-open=%s independently through clone, save and load', (bridgeReleased, rearOpen) => {
    const state = createRunState();
    state.bridgeReleased = bridgeReleased;
    state.doors = { ...state.doors, 'pond-house-rear': { open: rearOpen } };
    state.seenCutscenes = ['cs1', 'cs6'];
    const before = structuredClone(state);

    const clone = cloneRunState(state);
    const save = makeRunSave(state);
    expect(storeRunSave(state)).toBe(true);
    const loaded = loadRunSave();

    for (const result of [clone, save.state, loaded?.state]) {
      expect(result).toEqual(before);
      expect(result?.bridgeReleased).toBe(bridgeReleased);
      expect(result?.doors['pond-house-rear']).toEqual({ open: rearOpen });
      expect(result?.completedLandmarks).not.toBe(state.completedLandmarks);
      expect(result?.clues).not.toBe(state.clues);
      expect(result?.doors).not.toBe(state.doors);
      for (const id of DOOR_IDS) expect(result?.doors[id]).not.toBe(state.doors[id]);
      expect(result?.ghost).not.toBe(state.ghost);
      expect(result?.seenCutscenes).not.toBe(state.seenCutscenes);
    }
    clone.bridgeReleased = !bridgeReleased;
    clone.doors['pond-house-rear'].open = !rearOpen;
    save.state.seenCutscenes.push('cs2');
    expect(state).toEqual(before);
  });

  it.each([
    [true, false], [false, true], [true, true],
  ])('normalizes only missing legacy bridge=%s and rear=%s without inferring CS6 progress', (missingBridge, missingRear) => {
    const save = makeRunSave(createRunState());
    save.state.bridgeReleased = true;
    save.state.doors = { ...save.state.doors, 'pond-house-rear': { open: true } };
    save.state.completedLandmarks = ['well', 'communal-yard', 'pond'];
    save.state.clues = ['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers'];
    save.state.checkpoint = 'shrine';
    save.state.seenCutscenes = ['cs6'];
    const legacyState = structuredClone(save.state) as unknown as Record<string, unknown>;
    if (missingBridge) delete legacyState.bridgeReleased;
    if (missingRear) delete (legacyState.doors as Record<string, unknown>)['pond-house-rear'];
    const before = structuredClone(legacyState);

    const loaded = parseRunSave(JSON.stringify({ ...save, state: legacyState }));

    expect(loaded?.state.bridgeReleased).toBe(missingBridge ? false : true);
    expect(loaded?.state.doors['pond-house-rear']).toEqual({ open: missingRear ? false : true });
    expect(loaded?.state.completedLandmarks).toEqual(['well', 'communal-yard', 'pond']);
    expect(loaded?.state.clues).toEqual(['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers']);
    expect(loaded?.state.checkpoint).toBe('shrine');
    expect(loaded?.state.seenCutscenes).toEqual(['cs6']);
    expect(legacyState).toEqual(before);
  });

  it('keeps legacy migration for missing seenCutscenes alongside both new defaults', () => {
    const save = makeRunSave(createRunState());
    const legacyState = { ...save.state } as unknown as Record<string, unknown>;
    delete legacyState.bridgeReleased;
    delete legacyState.seenCutscenes;
    delete (legacyState.doors as Record<string, unknown>)['pond-house-rear'];

    const loaded = parseRunSave(JSON.stringify({ ...save, state: legacyState }));

    expect(loaded?.state.bridgeReleased).toBe(false);
    expect(loaded?.state.doors['pond-house-rear']).toEqual({ open: false });
    expect(loaded?.state.seenCutscenes).toEqual([]);
  });

  it.each([null, 'false', 'true', 0, 1, {}, []].map(value => [value]))('rejects an explicitly malformed bridge flag: %j', bridgeReleased => {
    const save = makeRunSave(createRunState());
    expect(parseRunSave(JSON.stringify({ ...save, state: { ...save.state, bridgeReleased } }))).toBeNull();
  });

  it.each([null, false, 'closed', 0, [], {}, { open: null }, { open: 'false' }, { open: 0 }].map(value => [value]))('rejects an explicitly malformed rear door: %j', rear => {
    const save = makeRunSave(createRunState());
    expect(parseRunSave(JSON.stringify({
      ...save,
      state: { ...save.state, doors: { ...save.state.doors, 'pond-house-rear': rear } },
    }))).toBeNull();
  });

  it.each(['village-gate', 'house-front', 'pond-house-front', 'pond-house-room'] as const)('never fills missing or malformed legacy door %s', id => {
    const save = makeRunSave(createRunState());
    const doors = { ...save.state.doors } as Record<string, unknown>;
    delete doors['pond-house-rear'];
    delete doors[id];
    const legacyState = { ...save.state } as unknown as Record<string, unknown>;
    delete legacyState.bridgeReleased;
    for (const malformed of [undefined, null, {}, { open: 'false' }]) {
      const damagedDoors = { ...doors };
      if (malformed !== undefined) damagedDoors[id] = malformed;
      expect(parseRunSave(JSON.stringify({ ...save, state: { ...legacyState, doors: damagedDoors } }))).toBeNull();
    }
  });

  it('rejects foreign and newer legacy-shaped saves and ignores foreign storage keys', () => {
    const save = makeRunSave(createRunState());
    const state = { ...save.state } as unknown as Record<string, unknown>;
    delete state.bridgeReleased;
    delete (state.doors as Record<string, unknown>)['pond-house-rear'];
    expect(parseRunSave(JSON.stringify({ ...save, product: 'foreign-horror-game', state }))).toBeNull();
    expect(parseRunSave(JSON.stringify({ ...save, version: 2, state }))).toBeNull();
    values.set('foreign-horror-save-v1', JSON.stringify({ ...save, state }));
    expect(loadRunSave()).toBeNull();
    expect(SAVE_KEY).toBe('ma-giau-lac-save-v1');
  });

  it.each([false, true])('retains bridge=%s on retry while closing all five doors without mutating earned state', bridgeReleased => {
    const state = createRunState();
    state.bridgeReleased = bridgeReleased;
    state.phase = 'dead';
    state.completedLandmarks = ['well', 'communal-yard', 'pond'];
    state.clues = ['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers'];
    state.checkpoint = 'pond';
    state.seenCutscenes = ['cs1', 'cs6'];
    state.doors = { ...state.doors, 'pond-house-rear': { open: true } };
    for (const id of DOOR_IDS) state.doors[id].open = true;
    state.ghost = { phase: 'caught', anchorId: 'pond-house' };
    state.deathReason = 'Bị bắt.';
    const before = structuredClone(state);

    const retry = retryFromCheckpoint(state);

    expect(retry.bridgeReleased).toBe(bridgeReleased);
    expect(retry.doors).toEqual({
      'village-gate': { open: false }, 'house-front': { open: false },
      'pond-house-front': { open: false }, 'pond-house-room': { open: false },
      'pond-house-rear': { open: false },
    });
    expect(retry.completedLandmarks).toEqual(before.completedLandmarks);
    expect(retry.clues).toEqual(before.clues);
    expect(retry.checkpoint).toBe('pond');
    expect(retry.seenCutscenes).toEqual(['cs1', 'cs6']);
    expect(retry.ghost).toEqual({ phase: 'hidden', anchorId: null });
    expect(state).toEqual(before);
    expect(retry.doors['pond-house-rear']).not.toBe(state.doors['pond-house-rear']);
  });

  it('does not release the bridge when collecting the pond clue or recording CS6', () => {
    const state = createRunState();
    state.phase = 'playing';
    state.completedLandmarks = ['well', 'communal-yard'];
    state.clues = ['clue-well-youngest', 'clue-yard-household'];
    state.checkpoint = 'communal-yard';

    const collected = collectStoryClue(state, 'clue-pond-brothers');
    const seen = markCutsceneSeen(collected.state, 'cs6');

    expect(collected.status).toBe('collected');
    expect(collected.state.bridgeReleased).toBe(false);
    expect(collected.state.checkpoint).toBe('pond');
    expect(seen.seenCutscenes).toEqual(['cs6']);
    expect(seen.bridgeReleased).toBe(false);
    expect(state.bridgeReleased).toBe(false);
  });
});

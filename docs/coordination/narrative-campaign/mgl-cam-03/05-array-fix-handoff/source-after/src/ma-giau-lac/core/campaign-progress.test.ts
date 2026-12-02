import { describe, expect, it } from 'vitest';
import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_MISSION_ORDER, CAMPAIGN_WORLD_FACT_IDS,
  STORY_CLUE_IDS, type CampaignCapabilities, type CampaignEvent, type CampaignObservation, type CampaignProgress,
} from '../contracts';
import {
  checkCampaignCapabilities, cloneCampaignProgress, createCampaignProgress, getCampaignClueAccess,
  getCampaignRequirements, getCurrentCampaignMission, getUnlockedCampaignMissions,
  isCampaignLethalEligible, reduceCampaignProgress, validateCampaignProgress,
} from './campaign-progress';

const caps = (): CampaignCapabilities => ({
  schema: 'campaign-1', revision: 'fixture-only', missions: [...CAMPAIGN_MISSION_ORDER],
  checkpoints: [...CAMPAIGN_CHECKPOINT_IDS], boundaries: [...CAMPAIGN_BOUNDARY_IDS], worldFacts: [...CAMPAIGN_WORLD_FACT_IDS],
  tutorialOpportunity: true, shrineNameTransaction: true, resolvedExitState: true, realPlayerExitTrigger: true,
});
function stage(n: number, c = [0, 0, 1, 2, 2, 3, 3, 3, 3][n]): CampaignProgress {
  return {
    ...createCampaignProgress(), completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n), clues: STORY_CLUE_IDS.slice(0, c),
    checkpoint: (['gate-start', c ? 'well-paper' : 'village-inner', 'well-paper', 'rear-lane', 'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved'] as const)[n],
    tutorialProvided: n >= 2, resolved: n >= 7,
  };
}
const observation = (ids: readonly typeof CAMPAIGN_BOUNDARY_IDS[number][] = [], hunt: CampaignObservation['hunt'] = 'inactive'): CampaignObservation => ({
  phase: 'playing', gameplayInputAvailable: true, hunt, playerBoundaries: ids,
});
function freeze(p: CampaignProgress): CampaignProgress {
  for (const value of Object.values(p)) if (Array.isArray(value)) Object.freeze(value);
  return Object.freeze(p);
}
function independent(a: CampaignProgress, b: CampaignProgress) {
  expect(a).not.toBe(b);
  for (const key of ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const) expect(a[key]).not.toBe(b[key]);
}

describe('CAM03A pure progress invariants', () => {
  it('starts with eight actual mission identities, no earned paper or tutorial credit', () => {
    const p = createCampaignProgress();
    expect(getCurrentCampaignMission(p)).toBe('mission-1-gate');
    expect(getUnlockedCampaignMissions(p)).toEqual(['mission-1-gate']);
    expect(p).toEqual({ completedMissions: [], clues: [], checkpoint: 'gate-start', tutorialProvided: false, resolved: false, worldFacts: [], providedIntros: [], autoplaySuppressedThrough: 0 });
  });
  it('accepts every allowed table row and canonicalizes set order independently', () => {
    for (let n = 0; n <= 8; n++) for (let c = 0; c <= 3; c++) for (const map of [false, true]) {
      const p = stage(n, c);
      p.clues.reverse();
      if (map) p.clues.splice(Math.min(1, c), 0, 'paper-map');
      const expected = [[0], [0, 1], [1, 2], [2], [2, 3], [3], [3], [3], [3]][n].includes(c);
      const valid = validateCampaignProgress(p);
      expect(!!valid, `n${n} c${c}`).toBe(expected);
      if (valid) { independent(valid, p); expect(validateCampaignProgress(valid)).toEqual(valid); }
    }
  });
  it('rejects all cross-field mismatches, missing fields and sparse identity arrays', () => {
    const p = stage(2);
    for (const invalid of [
      { ...p, completedMissions: ['mission-2-well'] }, { ...p, checkpoint: 'shrine-bank' },
      { ...p, clues: [] }, { ...p, clues: [STORY_CLUE_IDS[0], STORY_CLUE_IDS[2]] },
      { ...p, clues: ['paper-map', 'paper-map', STORY_CLUE_IDS[0]] }, { ...p, clues: ['foreign'] },
      { ...p, tutorialProvided: false }, { ...p, resolved: true }, { ...stage(0), tutorialProvided: true },
      { ...p, providedIntros: ['cs8'] }, { ...p, worldFacts: ['foreign'] },
      ...[-1, 4, .5, NaN, Infinity].map(autoplaySuppressedThrough => ({ ...p, autoplaySuppressedThrough })),
      { ...stage(1), completedMissions: Array(1) }, { ...p, clues: Array(1) },
      { ...p, worldFacts: Array(1) }, { ...p, providedIntros: Array(1) },
    ]) expect(validateCampaignProgress(invalid)).toBeNull();
    const missing: Partial<CampaignProgress> = { ...p }; delete missing.resolved;
    expect(validateCampaignProgress(missing)).toBeNull();
  });
  it('derives one requirements table used by every mutation and all nine stages', () => {
    for (let n = 0; n <= 8; n++) {
      const p = stage(n); p.worldFacts = [...CAMPAIGN_WORLD_FACT_IDS];
      const req = getCampaignRequirements(p)!;
      expect(req.missions).toEqual(CAMPAIGN_MISSION_ORDER.slice(0, Math.min(8, n + 1)));
      expect(req.boundaries).toEqual(CAMPAIGN_BOUNDARY_IDS.slice(0, [1, 2, 3, 4, 5, 6, 6, 7, 7][n]));
      expect(req).toMatchObject({ checkpoint: p.checkpoint, tutorialOpportunity: n >= 1, shrineNameTransaction: n >= 6, resolvedExitState: n >= 7, realPlayerExitTrigger: n >= 7, worldFacts: CAMPAIGN_WORLD_FACT_IDS });
      expect(checkCampaignCapabilities(p, caps())).toBe(true);
      for (const id of req.missions) expect(checkCampaignCapabilities(p, { ...caps(), missions: req.missions.filter(x => x !== id) })).toBe(false);
      for (const id of req.boundaries) expect(checkCampaignCapabilities(p, { ...caps(), boundaries: req.boundaries.filter(x => x !== id) })).toBe(false);
      expect(checkCampaignCapabilities(p, { ...caps(), checkpoints: [] })).toBe(false);
      expect(checkCampaignCapabilities(p, { ...caps(), worldFacts: [] })).toBe(false);
      for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger'] as const) {
        expect(checkCampaignCapabilities(p, { ...caps(), [key]: false })).toBe(!req[key]);
      }
    }
    expect(checkCampaignCapabilities(stage(0), { ...caps(), missions: Array(1) })).toBe(false);
  });
  it('plays all eight predicates without requiring a key, map, hunt occurrence or bridge', () => {
    let p = createCampaignProgress();
    const act = (event: CampaignEvent, ids: readonly typeof CAMPAIGN_BOUNDARY_IDS[number][] = [], hunt: CampaignObservation['hunt'] = 'inactive') => {
      const before = freeze(p);
      const next = reduceCampaignProgress(before, event, observation(ids, hunt), caps());
      independent(next.progress, before); expect(validateCampaignProgress(next.progress)).not.toBeNull(); p = next.progress; return next;
    };
    expect(act({ type: 'collect-paper', id: STORY_CLUE_IDS[0] }).status).toBe('locked');
    act({ type: 'reevaluate-boundaries' }, ['village-inside']);
    act({ type: 'collect-paper', id: STORY_CLUE_IDS[0] }, ['yard-approach']);
    expect(p.completedMissions).toHaveLength(1); expect(isCampaignLethalEligible(p)).toBe(false);
    act({ type: 'tutorial-provided', opportunity: 'yard-fallback' }, ['yard-approach']);
    expect(p.completedMissions).toHaveLength(2); expect(isCampaignLethalEligible(p)).toBe(true);
    act({ type: 'collect-paper', id: STORY_CLUE_IDS[1] }, ['rear-lane-entry'], 'active');
    expect(p.checkpoint).toBe('well-paper'); expect(p.clues).toHaveLength(2);
    expect(act({ type: 'reevaluate-boundaries' }, ['rear-lane-entry'], 'unknown').status).toBe('repeat');
    const cascade = act({ type: 'collect-paper', id: STORY_CLUE_IDS[0] }, ['rear-lane-entry', 'pond-porch-arrival']);
    expect(cascade.status).toBe('changed'); expect(cascade.introCandidate).toBe('cs5'); expect(p.autoplaySuppressedThrough).toBe(4);
    expect(p.completedMissions).toHaveLength(4);
    act({ type: 'collect-paper', id: STORY_CLUE_IDS[2] }, ['jetty-entry'], 'active');
    expect(p.checkpoint).toBe('pond-porch');
    act({ type: 'reevaluate-boundaries' }, ['jetty-entry', 'shrine-bank-arrival']);
    expect(p.completedMissions).toHaveLength(6);
    act({ type: 'shrine-resolved' }, ['exit-player-trigger']);
    expect(p.completedMissions).toHaveLength(7); expect(p.resolved).toBe(true); expect(isCampaignLethalEligible(p)).toBe(false);
    expect(act({ type: 'shrine-resolved' }, ['exit-player-trigger']).status).toBe('repeat');
    act({ type: 'map-inspected' }, ['exit-player-trigger']); expect(p.completedMissions).toHaveLength(7);
    act({ type: 'reevaluate-boundaries' }, ['exit-player-trigger']); expect(p.completedMissions).toHaveLength(8);
    expect(act({ type: 'reevaluate-boundaries' }, ['exit-player-trigger']).status).toBe('repeat');
    expect(getCurrentCampaignMission(p)).toBeNull();
  });
  it('rolls back a paper event or an entire multi-boundary cascade atomically', () => {
    const p = freeze(stage(1));
    const denied = reduceCampaignProgress(p, { type: 'collect-paper', id: STORY_CLUE_IDS[0] }, observation(), { ...caps(), checkpoints: CAMPAIGN_CHECKPOINT_IDS.filter(x => x !== 'well-paper') });
    expect(denied).toMatchObject({ status: 'capability-blocked', progress: p, newlyUnlocked: [], introCandidate: null, checkpointChanged: false }); independent(denied.progress, p);
    const q = freeze(stage(2, 2));
    const rollback = reduceCampaignProgress(q, { type: 'reevaluate-boundaries' }, observation(['rear-lane-entry', 'pond-porch-arrival']), { ...caps(), checkpoints: CAMPAIGN_CHECKPOINT_IDS.filter(x => x !== 'pond-porch') });
    expect(rollback.status).toBe('capability-blocked'); expect(rollback.progress).toEqual(q); independent(rollback.progress, q);
    expect(rollback.progress.clues).toEqual([...STORY_CLUE_IDS.slice(0, 2)]);
    for (const key of ['resolvedExitState', 'realPlayerExitTrigger'] as const) {
      const resolved = reduceCampaignProgress(stage(6), { type: 'shrine-resolved' }, observation(['exit-player-trigger']), { ...caps(), [key]: false });
      expect(resolved.status).toBe('capability-blocked'); expect(resolved.progress).toEqual(stage(6));
    }
  });
  it('guards phase/input/hidden future and returns semantic repeat regardless of key order', () => {
    const p = stage(1, 1);
    expect(getCampaignClueAccess(p, STORY_CLUE_IDS[0])).toBe('owned');
    expect(getCampaignClueAccess(p, STORY_CLUE_IDS[1])).toBe('locked');
    for (const phase of ['menu', 'paused', 'dead', 'ending'] as const) {
      const next = reduceCampaignProgress(freeze(cloneCampaignProgress(p)), { type: 'collect-paper', id: STORY_CLUE_IDS[0] }, { ...observation(), phase }, caps());
      expect(next.status).toBe('unavailable'); independent(next.progress, p);
    }
    expect(reduceCampaignProgress(p, { type: 'tutorial-provided', opportunity: 'well-approach' }, { ...observation(), gameplayInputAvailable: false }, caps()).progress).toEqual(p);
    const reversed = Object.fromEntries(Object.entries(createCampaignProgress()).reverse()) as unknown as CampaignProgress;
    expect(reduceCampaignProgress(reversed, { type: 'reevaluate-boundaries' }, observation(), caps()).status).toBe('repeat');
    const copy = cloneCampaignProgress(freeze(p)); copy.clues.push('paper-map'); expect(p.clues).not.toContain('paper-map');
  });
});

describe('DATA-B1-01 standalone own-array regression', () => {
  const fields = ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const;
  function progressFor(field: typeof fields[number]): CampaignProgress {
    if (field === 'completedMissions') return stage(1);
    if (field === 'clues') return stage(1, 1);
    const p = stage(0);
    if (field === 'worldFacts') p.worldFacts = ['pond-shortcut-open'];
    if (field === 'providedIntros') p.providedIntros = ['cs1'];
    return p;
  }
  function inheritedArray(value: string, getter: boolean, read: () => void): string[] {
    const array = Array(1);
    const prototype = Object.create(Array.prototype);
    Object.defineProperty(prototype, '0', getter ? { get() { read(); return value; } } : { value });
    Object.setPrototypeOf(array, prototype);
    return array;
  }
  it.each(fields)('DATA-B1-01 rejects inherited standalone %s', field => {
    const p = progressFor(field);
    const value = p[field][0];
    (p as any)[field] = inheritedArray(value, false, () => {});
    expect(Object.hasOwn(p[field], '0')).toBe(false);
    expect(validateCampaignProgress(p)).toBeNull();
  });
  it.each(fields)('rejects inherited index getter in %s without calling it', field => {
    const p = progressFor(field); let reads = 0;
    (p as any)[field] = inheritedArray(p[field][0], true, () => { reads++; });
    expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
  });
  it('DATA-B1-01 rejects future receipt despite an own iterator yielding an unlocked receipt', () => {
    const p = stage(0); p.providedIntros = ['cs8']; let calls = 0;
    Object.defineProperty(p.providedIntros, Symbol.iterator, { value: function* () { calls++; yield 'cs1'; } });
    expect(validateCampaignProgress(p)).toBeNull(); expect(calls).toBe(0);
  });
  it('DATA-B1-01 rejects fake prefix despite own iterator and every hooks', () => {
    const p = stage(1); p.completedMissions = ['mission-8-exit']; let calls = 0;
    Object.defineProperty(p.completedMissions, Symbol.iterator, { value: function* () { calls++; yield 'mission-1-gate'; } });
    Object.defineProperty(p.completedMissions, 'every', { value: () => { calls++; return true; } });
    expect(validateCampaignProgress(p)).toBeNull(); expect(calls).toBe(0);
  });
  it('reads required progress fields and numeric indices only from own data descriptors', () => {
    for (const key of Object.keys(stage(2))) {
      const p: any = stage(2); const value = p[key]; let reads = 0;
      Object.defineProperty(p, key, { get() { reads++; return value; } });
      expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
    }
    for (const field of fields) {
      const p = progressFor(field); const value = p[field][0]; let reads = 0;
      Object.defineProperty(p[field], '0', { get() { reads++; return value; } });
      expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
    }
    expect(validateCampaignProgress(Object.create(stage(2)))).toBeNull();
  });
  it('strips input methods and named getter extras without invoking them or changing canonical values', () => {
    const p = stage(2); p.worldFacts = ['pond-shortcut-open']; let calls = 0;
    const expected = validateCampaignProgress(p);
    for (const array of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) {
      Object.defineProperty(array, Symbol.iterator, { value: function* () { calls++; yield 'foreign'; } });
      for (const name of ['every', 'filter', 'includes', 'constructor', 'toJSON']) {
        Object.defineProperty(array, name, { get() { calls++; throw new Error('input hook must not run'); } });
      }
      Object.defineProperty(array, 'extra', { value: { benign: [1, 2] }, enumerable: false });
    }
    const valid = validateCampaignProgress(p);
    expect(valid).toEqual(expected); expect(calls).toBe(0);
    expect(valid).not.toBeNull();
    if (valid) {
      expect(valid !== p).toBe(true);
      for (const key of ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const) expect(valid[key] !== p[key]).toBe(true);
      expect(validateCampaignProgress(valid)).toEqual(valid);
      for (const array of [valid.completedMissions, valid.clues, valid.worldFacts, valid.providedIntros]) {
        expect(Object.getOwnPropertySymbols(array)).toEqual([]);
        expect(Object.hasOwn(array, 'every')).toBe(false); expect(Object.hasOwn(array, 'extra')).toBe(false);
      }
      expect(calls).toBe(0);
    }
  });
  it('keeps frozen and nonenumerable own data indices valid without aliases', () => {
    const p = stage(2); const expected = cloneCampaignProgress(p);
    for (const array of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) {
      for (let index = 0; index < array.length; index++) Object.defineProperty(array, String(index), { value: array[index], enumerable: false, writable: false });
      Object.freeze(array);
    }
    Object.freeze(p);
    const valid = validateCampaignProgress(p);
    expect(valid).toEqual(expected);
    if (valid) { independent(valid, p); expect(validateCampaignProgress(valid)).toEqual(valid); }
  });
  it('uses detached member copies for capability and boundary decisions too', () => {
    const p = stage(0); const capability = caps(); capability.missions = []; let calls = 0;
    Object.defineProperty(capability.missions, 'includes', { value: () => { calls++; return true; } });
    expect(checkCampaignCapabilities(p, capability)).toBe(false);
    const observed = observation();
    Object.defineProperty(observed.playerBoundaries, 'includes', { value: () => { calls++; return true; } });
    const result = reduceCampaignProgress(p, { type: 'reevaluate-boundaries' }, observed, caps());
    expect(result.status).toBe('repeat'); expect(result.progress).toEqual(p); expect(calls).toBe(0);
  });
  it('rejects nonplain arrays and oversized sparse enum arrays before reading indices', () => {
    for (const prototype of [null, Object.create(Array.prototype)]) {
      const p = stage(0); Object.setPrototypeOf(p.providedIntros, prototype);
      expect(validateCampaignProgress(p)).toBeNull();
    }
    const p = stage(0); p.providedIntros = Array(9); let reads = 0;
    Object.defineProperty(p.providedIntros, '0', { get() { reads++; return 'cs1'; } });
    expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
  });
});

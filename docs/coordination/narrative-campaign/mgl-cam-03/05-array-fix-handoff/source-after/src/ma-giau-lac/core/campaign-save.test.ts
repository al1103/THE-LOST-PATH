import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_MISSION_ORDER, CAMPAIGN_WORLD_FACT_IDS,
  STORY_CLUE_IDS, type CampaignCapabilities, type CampaignProgress, type CampaignSaveData,
} from '../contracts';
import { cloneCampaignProgress, createCampaignProgress } from './campaign-progress';
import { createRunState, makeRunSave, parseRunSave } from './state';
import { makeCampaignSave, migrateOwnLegacySave, parseCampaignSave, prepareCampaignRestore, retryCampaignFromCheckpoint } from './campaign-save';

const caps = (): CampaignCapabilities => ({
  schema: 'campaign-1', revision: 'fixture-only', missions: [...CAMPAIGN_MISSION_ORDER], checkpoints: [...CAMPAIGN_CHECKPOINT_IDS],
  boundaries: [...CAMPAIGN_BOUNDARY_IDS], worldFacts: [...CAMPAIGN_WORLD_FACT_IDS], tutorialOpportunity: true,
  shrineNameTransaction: true, resolvedExitState: true, realPlayerExitTrigger: true,
});
function stage(n: number): CampaignProgress {
  const c = [0, 0, 1, 2, 2, 3, 3, 3, 3][n];
  return { ...createCampaignProgress(), completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n), clues: STORY_CLUE_IDS.slice(0, c),
    checkpoint: (['gate-start', 'village-inner', 'well-paper', 'rear-lane', 'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved'] as const)[n],
    tutorialProvided: n >= 2, resolved: n >= 7 };
}
function saved(p = createCampaignProgress()): CampaignSaveData {
  const r = makeCampaignSave(p, 125.5, caps());
  if (!r.ok) throw new Error(r.reason);
  return r.save;
}
function frozen(p: CampaignProgress) {
  for (const value of Object.values(p)) if (Array.isArray(value)) Object.freeze(value);
  return Object.freeze(p);
}
function independent(a: CampaignProgress, b: CampaignProgress) {
  expect(a).not.toBe(b);
  for (const key of ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const) expect(a[key]).not.toBe(b[key]);
}

afterEach(() => vi.unstubAllGlobals());

describe('CAM03A raw schema dispatcher and conservative own-legacy migration', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('round trips canonical campaign row n%i independently and leaves old parser unchanged', n => {
    const p = stage(n); p.clues.push('paper-map'); p.worldFacts = [...CAMPAIGN_WORLD_FACT_IDS]; p.providedIntros = ['cs1'];
    const original = frozen(p);
    const save = saved(original);
    expect(save).toMatchObject({ product: 'ma-giau-lac', version: 1, schema: 'campaign-1' });
    independent(save.state.progress, original);
    const parsed = parseCampaignSave(JSON.stringify(save));
    expect(parsed).toEqual({ ok: true, source: 'campaign', save });
    expect(parseRunSave(JSON.stringify(save))).toBeNull();
    if (parsed.ok) {
      independent(parsed.save.state.progress, save.state.progress);
      expect(makeCampaignSave(parsed.save.state.progress, parsed.save.state.playTimeSeconds, caps())).toEqual({ ok: true, save });
    }
  });
  it('rejects every own marker on a legacy body before any possible fallback', () => {
    const legacy = makeRunSave(createRunState());
    for (const schema of ['campaign-1', 'campaign-999', null, false, '', 0, {}, [], undefined]) {
      const raw = { ...legacy, schema };
      expect(migrateOwnLegacySave(raw).ok).toBe(false);
      if (schema !== undefined) expect(parseCampaignSave(JSON.stringify(raw)).ok).toBe(false);
    }
    expect(parseRunSave(JSON.stringify({ ...legacy, schema: 'campaign-999' }))).not.toBeNull();
    const mixed = { ...saved(), state: { ...saved().state, ...legacy.state } };
    expect(parseCampaignSave(JSON.stringify(mixed)).ok).toBe(false);
    for (const key of ['phase', 'completedLandmarks', 'doors', 'ghost', 'deathReason', 'clues', 'checkpoint']) {
      const raw: any = saved(); raw.state[key] = key === 'phase' ? 'playing' : [];
      expect(parseCampaignSave(JSON.stringify(raw)).ok).toBe(false);
    }
  });
  it('rejects all nine reserved legacy structures at every relevant raw-tree location', () => {
    const reserved = ['schema', 'progress', 'campaign', 'completedMissions', 'tutorialProvided', 'resolved', 'worldFacts', 'providedIntros', 'autoplaySuppressedThrough'];
    for (const key of reserved) for (const location of ['root', 'state', 'door', 'ghost', 'nested']) {
      const raw: any = makeRunSave(createRunState());
      const node = location === 'root' ? raw : location === 'state' ? raw.state : location === 'door' ? raw.state.doors['village-gate']
        : location === 'ghost' ? raw.state.ghost : (raw.state.extra = { note: {} }).note;
      node[key] = key === 'schema' ? 'campaign-1' : [];
      expect(migrateOwnLegacySave(raw).ok, `${key}/${location}`).toBe(false);
      expect(parseCampaignSave(JSON.stringify(raw)).ok, `${key}/${location}`).toBe(false);
    }
  });
  it('strips nonreserved extras without authority, aliases, array properties or accidental watched credit', () => {
    const raw: any = saved(stage(2));
    raw.note = { x: [1, 2] }; raw.state.camera = { position: [3, 4, 5] };
    raw.state.progress.extra = { x: [] }; raw.state.progress.clues.extra = { x: [] };
    const parsed = parseCampaignSave(JSON.stringify(raw));
    expect(parsed).toEqual({ ok: true, source: 'campaign', save: saved(stage(2)) });
    if (parsed.ok) {
      independent(parsed.save.state.progress, raw.state.progress);
      expect(Object.keys(parsed.save.state.progress.clues)).toEqual(['0']);
    }
    const legacy: any = makeRunSave(createRunState());
    legacy.note = { x: [] }; legacy.state.camera = { position: [1, 2, 3] };
    legacy.state.doors['house-front'].heldKey = { x: [] }; legacy.state.ghost.frustum = { x: [4] };
    const before = structuredClone(legacy);
    const migrated = migrateOwnLegacySave(legacy);
    expect(migrated).toMatchObject({ ok: true, source: 'own-legacy-gate' });
    expect(legacy).toEqual(before);
    if (migrated.ok) {
      expect(migrated.save.state.progress).toEqual({ ...createCampaignProgress(), autoplaySuppressedThrough: 1 });
      expect(Object.keys(migrated.save.state).sort()).toEqual(['playTimeSeconds', 'progress']);
      independent(migrated.save.state.progress, { ...createCampaignProgress(), clues: legacy.state.clues });
    }
  });
  it('rejects nonenumerable own reserved structures before direct raw entry can stringify them away', () => {
    for (const location of ['state', 'array']) {
      const raw = makeRunSave(createRunState());
      const node = location === 'state' ? raw.state : raw.state.clues;
      Object.defineProperty(node, 'progress', { value: {}, enumerable: false });
      expect(migrateOwnLegacySave(raw).ok).toBe(false);
    }
    const mixed = saved();
    Object.defineProperty(mixed.state, 'phase', { value: 'playing', enumerable: false });
    expect(prepareCampaignRestore(mixed, caps(), 'continue').ok).toBe(false);
  });
  it('maps gate/well for all four non-ending phases and blocks advanced/ending without consuming input', () => {
    for (const phase of ['menu', 'playing', 'paused', 'dead', 'ending'] as const) for (let count = 0; count <= 3; count++) {
      const state = createRunState(); state.phase = phase; state.playTimeSeconds = 42;
      state.completedLandmarks = ['well', 'communal-yard', 'pond'].slice(0, count) as typeof state.completedLandmarks;
      state.clues = ['paper-map', ...STORY_CLUE_IDS.slice(0, count)];
      state.checkpoint = state.completedLandmarks[count - 1] ?? 'gate'; state.ghost = { phase: 'caught', anchorId: 'old' };
      const raw = makeRunSave(state); const bytes = JSON.stringify(raw);
      const migrated = migrateOwnLegacySave(raw);
      expect(JSON.stringify(raw)).toBe(bytes);
      if (phase === 'ending' || count > 1) expect(migrated).toEqual({ ok: false, reason: 'own-legacy-advanced-migration-blocked' });
      else {
        expect(migrated.ok).toBe(true);
        if (migrated.ok) {
          expect(migrated.save.state.progress.tutorialProvided).toBe(false);
          expect(migrated.save.state.progress.resolved).toBe(false);
          expect(migrated.save.state.progress.providedIntros).toEqual([]);
          expect(migrated.save.state.progress.autoplaySuppressedThrough).toBe(count + 1);
          expect(migrated.save.state.progress.clues).toEqual(state.clues);
          expect(migrated.save.state.progress.checkpoint).toBe(count ? 'well-paper' : 'gate-start');
          expect(migrated.save.state.playTimeSeconds).toBe(42);
          expect(parseCampaignSave(JSON.stringify(migrated.save))).toEqual({ ok: true, source: 'campaign', save: migrated.save });
        }
      }
    }
  });
  it('rejects foreign, malformed, inherited, accessor, cyclic, sparse or invalid domain inputs safely', () => {
    for (const text of ['{broken', 'null', '[]', JSON.stringify({ ...saved(), product: 'foreign' }), JSON.stringify({ ...saved(), version: 2 })]) expect(parseCampaignSave(text).ok).toBe(false);
    const raw: any = makeRunSave(createRunState()); raw.extra = raw;
    expect(migrateOwnLegacySave(raw).ok).toBe(false);
    expect(migrateOwnLegacySave(Object.create(makeRunSave(createRunState()))).ok).toBe(false);
    const getter = vi.fn(() => 'campaign-1');
    const accessor = makeRunSave(createRunState()); Object.defineProperty(accessor, 'schema', { get: getter });
    expect(migrateOwnLegacySave(accessor).ok).toBe(false); expect(getter).not.toHaveBeenCalled();
    for (const field of ['completedMissions', 'clues', 'worldFacts', 'providedIntros']) {
      const invalid: any = saved(); invalid.state.progress[field] = Array(1);
      expect(prepareCampaignRestore(invalid, caps(), 'continue').ok).toBe(false);
      expect(parseCampaignSave(JSON.stringify(invalid)).ok).toBe(false);
    }
    for (const value of [NaN, Infinity, -1]) expect(makeCampaignSave(stage(0), value, caps()).ok).toBe(false);
    for (const patch of [{ resolved: true }, { clues: ['future'] }, { providedIntros: ['cs8'] }, { checkpoint: 'shrine-resolved' }]) {
      const invalid: any = saved(); Object.assign(invalid.state.progress, patch);
      expect(parseCampaignSave(JSON.stringify(invalid)).ok).toBe(false);
    }
  });
});

describe('CAM03A save/restore capability and durable-progress boundaries', () => {
  it('preserves all earned facts through both restore reasons without forcing intros or persisting physical state', () => {
    for (let n = 0; n <= 8; n++) {
      const p = stage(n); p.clues.push('paper-map'); p.worldFacts = [...CAMPAIGN_WORLD_FACT_IDS]; p.providedIntros = ['cs1'];
      const save = saved(frozen(p)); const before = structuredClone(save);
      for (const reason of ['continue', 'retry'] as const) {
        const restored = prepareCampaignRestore(save, caps(), reason);
        expect(restored.ok).toBe(true);
        if (restored.ok) {
          const expected = cloneCampaignProgress(save.state.progress); expected.autoplaySuppressedThrough = Math.min(8, n + 1);
          expect(restored.plan.progress).toEqual(expected); independent(restored.plan.progress, save.state.progress);
          expect(restored.plan.kind).toBe(n === 8 ? 'completed' : 'checkpoint');
          expect(restored.plan.playTimeSeconds).toBe(125.5);
          const rebuilt = makeCampaignSave(restored.plan.progress, restored.plan.playTimeSeconds, caps());
          expect(rebuilt.ok).toBe(true);
          if (rebuilt.ok) expect(prepareCampaignRestore(rebuilt.save, caps(), reason)).toEqual(restored);
        }
      }
      expect(save).toEqual(before); expect(retryCampaignFromCheckpoint(save, caps())).toEqual(prepareCampaignRestore(save, caps(), 'retry'));
    }
  });
  it('blocks resolved and completed saves when trigger exists but restoring open exit does not', () => {
    for (const n of [7, 8]) {
      const p = stage(n); const save = saved(p); const unsupported = { ...caps(), resolvedExitState: false };
      expect(unsupported.realPlayerExitTrigger).toBe(true);
      expect(makeCampaignSave(p, 0, unsupported)).toEqual({ ok: false, reason: 'unsupported-world' });
      expect(prepareCampaignRestore(save, unsupported, 'continue')).toEqual({ ok: false, reason: 'unsupported-world' });
    }
    const p = stage(4); p.worldFacts = ['pond-shortcut-open']; const save = saved(p);
    for (const missing of [{ ...caps(), checkpoints: [] }, { ...caps(), worldFacts: [] }, { ...caps(), boundaries: [] }]) {
      expect(makeCampaignSave(p, 1, missing).ok).toBe(false);
      expect(prepareCampaignRestore(save, missing, 'retry')).toEqual({ ok: false, reason: 'unsupported-world' });
    }
  });
  it('performs no storage IO or partial save when parsing, migrating, building or preparing restore', () => {
    const getItem = vi.fn(() => { throw new Error('no storage'); });
    const setItem = vi.fn(() => { throw new Error('no storage'); });
    vi.stubGlobal('localStorage', { getItem, setItem });
    const save = saved();
    expect(parseCampaignSave(JSON.stringify(save)).ok).toBe(true);
    expect(migrateOwnLegacySave(makeRunSave(createRunState())).ok).toBe(true);
    expect(prepareCampaignRestore(save, caps(), 'continue').ok).toBe(true);
    expect(makeCampaignSave(stage(0), 0, { ...caps(), checkpoints: [] })).toEqual({ ok: false, reason: 'unsupported-world' });
    expect(getItem).not.toHaveBeenCalled(); expect(setItem).not.toHaveBeenCalled();
  });
});

describe('DATA-B1-01 raw array boundary regression', () => {
  const fields = ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const;
  function inheritedArray(value: string, getter: boolean, read: () => void): string[] {
    const array = Array(1); const prototype = Object.create(Array.prototype);
    Object.defineProperty(prototype, '0', getter ? { get() { read(); return value; } } : { value });
    Object.setPrototypeOf(array, prototype); return array;
  }
  function progressFor(field: typeof fields[number]): CampaignProgress {
    if (field === 'completedMissions') return stage(1);
    if (field === 'clues') {
      const p = stage(1); p.clues = [STORY_CLUE_IDS[0]]; p.checkpoint = 'well-paper'; return p;
    }
    const p = stage(0);
    if (field === 'worldFacts') p.worldFacts = ['pond-shortcut-open'];
    if (field === 'providedIntros') p.providedIntros = ['cs1'];
    return p;
  }
  it.each([false, true])('DATA-B1-01 blocks raw inherited legacy indices getter=%s before stringify', getter => {
    const state = createRunState(); state.phase = 'playing'; state.checkpoint = 'well'; let reads = 0;
    state.completedLandmarks = inheritedArray('well', getter, () => { reads++; }) as typeof state.completedLandmarks;
    state.clues = inheritedArray(STORY_CLUE_IDS[0], getter, () => { reads++; }) as typeof state.clues;
    const raw = { product: 'ma-giau-lac', version: 1, state };
    expect(Object.hasOwn(state.completedLandmarks, '0')).toBe(false);
    expect(Object.hasOwn(state.clues, '0')).toBe(false);
    expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(reads).toBe(0);
  });
  it.each(fields)('DATA-B1-01 blocks direct restore inherited %s', field => {
    const raw = saved(progressFor(field)); const value = raw.state.progress[field][0];
    (raw.state.progress as any)[field] = inheritedArray(value, false, () => {});
    expect(prepareCampaignRestore(raw, caps(), 'continue')).toEqual({ ok: false, reason: 'invalid-save' });
  });
  it.each(fields)('blocks direct restore inherited getter in %s without calling it', field => {
    const raw = saved(progressFor(field)); const value = raw.state.progress[field][0]; let reads = 0;
    (raw.state.progress as any)[field] = inheritedArray(value, true, () => { reads++; });
    expect(prepareCampaignRestore(raw, caps(), 'retry')).toEqual({ ok: false, reason: 'invalid-save' }); expect(reads).toBe(0);
  });
  it('blocks dense custom-prototype arrays before inherited toJSON can run', () => {
    const raw = makeRunSave(createRunState()); const prototype = Object.create(Array.prototype); let calls = 0;
    Object.defineProperty(prototype, 'toJSON', { get() { calls++; return () => { calls++; return []; }; } });
    Object.setPrototypeOf(raw.state.clues, prototype);
    expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(calls).toBe(0);
  });
  it('rejects own index and array-extra accessors without evaluating getters', () => {
    for (const key of ['0', 'every', 'includes', 'filter', 'constructor', 'toJSON']) {
      const raw = makeRunSave(createRunState()); const array = ['paper-map']; let calls = 0;
      Object.defineProperty(array, key, { get() { calls++; return 'paper-map'; } });
      raw.state.clues = array as typeof raw.state.clues;
      expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(calls).toBe(0);
    }
  });
  it('keeps dense frozen own-data arrays and benign extras, stripping extras from the canonical output', () => {
    const raw = saved(stage(2));
    for (const array of [raw.state.progress.completedMissions, raw.state.progress.clues, raw.state.progress.worldFacts, raw.state.progress.providedIntros]) {
      for (let index = 0; index < array.length; index++) Object.defineProperty(array, String(index), { value: array[index], enumerable: false, writable: false });
      Object.defineProperty(array, 'extra', { value: { benign: [1, 2] }, enumerable: false }); Object.freeze(array);
    }
    const restored = prepareCampaignRestore(raw, caps(), 'continue'); expect(restored.ok).toBe(true);
    if (restored.ok) {
      independent(restored.plan.progress, raw.state.progress);
      for (const array of [restored.plan.progress.completedMissions, restored.plan.progress.clues, restored.plan.progress.worldFacts, restored.plan.progress.providedIntros]) expect(Object.hasOwn(array, 'extra')).toBe(false);
      const rebuilt = makeCampaignSave(restored.plan.progress, restored.plan.playTimeSeconds, caps()); expect(rebuilt.ok).toBe(true);
      if (rebuilt.ok) expect(prepareCampaignRestore(rebuilt.save, caps(), 'continue')).toEqual(restored);
    }
  });
});

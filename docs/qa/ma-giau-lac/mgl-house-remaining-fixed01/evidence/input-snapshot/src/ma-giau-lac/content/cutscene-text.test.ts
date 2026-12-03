import { beforeAll, describe, expect, it } from 'vitest';
import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_MISSION_ORDER,
  CAMPAIGN_WORLD_FACT_IDS, type CampaignBoundaryId, type CampaignCapabilities,
  type CampaignEvent, type CampaignIntroId, type CampaignProgress, type CutsceneTextBoard,
  type CutsceneTextCueId,
} from '../contracts';
import {
  cloneCampaignProgress, createCampaignProgress, reduceCampaignProgress, validateCampaignProgress,
} from '../core/campaign-progress';
import { markCampaignIntroProvided, suppressCampaignAutoplayOnRestore } from '../core/campaign-intros';
import * as producer from './cutscene-text';

const { getUnlockedCutsceneText } = producer;
const introIds = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'] as const;
const readableByStage: readonly (readonly CampaignIntroId[])[] = [
  ['cs1'],
  ['cs1', 'cs2'],
  ['cs1', 'cs2', 'cs3'],
  ['cs1', 'cs2', 'cs3', 'cs4'],
  ['cs1', 'cs2', 'cs3', 'cs4', 'cs5'],
  ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6'],
  ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7'],
  ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'],
  ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'],
];
const expectedBoards: Record<CampaignIntroId, CutsceneTextBoard> = {
  cs1: { introId: 'cs1', cues: [
    { id: 'cs-text-01-opening-a', speaker: 'an-thought', voiceText: 'Mình lạc đường rồi.', subtitleText: '[An nghĩ] Mình lạc đường rồi.' },
    { id: 'cs-text-01-opening-b', speaker: 'an-thought', voiceText: 'Chẳng biết hỏi ai.', subtitleText: '[An nghĩ] Chẳng biết hỏi ai.' },
    { id: 'cs-text-01-a', speaker: 'an-thought', voiceText: 'Ai còn ở trong xóm thế này?', subtitleText: '[An nghĩ] Ai còn ở trong xóm thế này?' },
  ] },
  cs2: { introId: 'cs2', cues: [] },
  cs3: { introId: 'cs3', cues: [] },
  cs4: { introId: 'cs4', cues: [
    { id: 'cs-text-04-a', speaker: 'an-thought', voiceText: 'Tường sập rồi.', subtitleText: '[An nghĩ] Tường sập rồi.' },
  ] },
  cs5: { introId: 'cs5', cues: [] },
  cs6: { introId: 'cs6', cues: [
    { id: 'cs-text-06-a', speaker: 'adult-memory', voiceText: 'Đưa mọi người ra đình trước đã.', subtitleText: '[Ký ức] Đưa mọi người ra đình trước đã.' },
    { id: 'cs-text-06-b', speaker: 'adult-memory', voiceText: 'Tưởng hai anh em nó đi cùng nhau rồi...', subtitleText: '[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...' },
    { id: 'cs-text-06-c', speaker: 'an-thought', voiceText: 'Còn em... vẫn trốn, vẫn chờ người tìm.', subtitleText: '[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.' },
  ] },
  cs7: { introId: 'cs7', cues: [] },
  cs8: { introId: 'cs8', cues: [
    { id: 'cs-text-08-a', speaker: 'an-thought', voiceText: 'Cổng mở rồi.', subtitleText: '[An nghĩ] Cổng mở rồi.' },
  ] },
};
const capabilities = (): CampaignCapabilities => ({
  schema: 'campaign-1', revision: 'cutscene-text-fixture', missions: [...CAMPAIGN_MISSION_ORDER],
  checkpoints: [...CAMPAIGN_CHECKPOINT_IDS], boundaries: [...CAMPAIGN_BOUNDARY_IDS],
  worldFacts: [...CAMPAIGN_WORLD_FACT_IDS], tutorialOpportunity: true, shrineNameTransaction: true,
  resolvedExitState: true, realPlayerExitTrigger: true,
});
function advance(p: CampaignProgress, event: CampaignEvent, boundaries: CampaignBoundaryId[] = []): CampaignProgress {
  const result = reduceCampaignProgress(p, event, {
    phase: 'playing', gameplayInputAvailable: true, hunt: 'inactive', playerBoundaries: boundaries,
  }, capabilities());
  expect(result.status).toBe('changed');
  expect(validateCampaignProgress(result.progress)).not.toBeNull();
  return result.progress;
}
function freezeProgress(p: CampaignProgress): Readonly<CampaignProgress> {
  for (const value of Object.values(p)) if (Array.isArray(value)) Object.freeze(value);
  return Object.freeze(p);
}
function withReceipts(p: CampaignProgress, ids: readonly CampaignIntroId[]): CampaignProgress {
  let next = p;
  for (const id of ids) {
    const result = markCampaignIntroProvided(next, id, 'replay', {
      phase: 'paused', origin: 'manual-replay', presentationOwnership: 'granted', presentationStartReady: true,
    }, capabilities());
    expect(result.status).toBe('accepted');
    next = result.progress;
  }
  expect(validateCampaignProgress(next)).not.toBeNull();
  return next;
}
let stages: Readonly<CampaignProgress>[];
beforeAll(() => {
  let p = createCampaignProgress();
  const earned = [p];
  p = advance(p, { type: 'reevaluate-boundaries' }, ['village-inside']); earned.push(p);
  p = advance(p, { type: 'collect-paper', id: 'clue-well-youngest' });
  p = advance(p, { type: 'tutorial-provided', opportunity: 'well-approach' });
  p = advance(p, { type: 'reevaluate-boundaries' }, ['yard-approach']); earned.push(p);
  p = advance(p, { type: 'collect-paper', id: 'clue-yard-household' });
  p = advance(p, { type: 'reevaluate-boundaries' }, ['rear-lane-entry']); earned.push(p);
  p = advance(p, { type: 'reevaluate-boundaries' }, ['pond-porch-arrival']); earned.push(p);
  p = advance(p, { type: 'collect-paper', id: 'clue-pond-brothers' });
  p = advance(p, { type: 'reevaluate-boundaries' }, ['jetty-entry']); earned.push(p);
  p = advance(p, { type: 'reevaluate-boundaries' }, ['shrine-bank-arrival']); earned.push(p);
  p = advance(p, { type: 'shrine-resolved' }); earned.push(p);
  p = advance(p, { type: 'reevaluate-boundaries' }, ['exit-player-trigger']); earned.push(p);
  expect(earned).toHaveLength(9);
  earned.forEach((value, n) => {
    expect(value.completedMissions).toHaveLength(n);
    expect(validateCampaignProgress(value)).not.toBeNull();
  });
  stages = earned.map(freezeProgress);
});

describe('cutscene text earned access and exact approved boards', () => {
  for (let n = 0; n <= 8; n += 1) {
    it.each(introIds)(`returns only independently expected board %s at earned prefix ${n}`, id => {
      expect(getUnlockedCutsceneText(stages[n], id)).toEqual(
        readableByStage[n].includes(id) ? expectedBoards[id] : null,
      );
    });
  }
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('keeps optional map, receipts and restore suppression separate from read access at n%i', n => {
    const base = cloneCampaignProgress(stages[n]);
    const withMap = advance(base, { type: 'map-inspected' });
    const ids = readableByStage[n];
    const subset = ids.length === 1 ? [ids[0]] : [ids[0], ids[ids.length - 1]];
    for (const input of [base, withMap]) for (const receipts of [[], subset, ids]) {
      const p = freezeProgress(withReceipts(cloneCampaignProgress(input), receipts));
      const suppressed = freezeProgress(suppressCampaignAutoplayOnRestore(p));
      for (const value of [p, suppressed]) for (const id of introIds) {
        expect(getUnlockedCutsceneText(value, id)).toEqual(ids.includes(id) ? expectedBoards[id] : null);
      }
      expect(suppressed.providedIntros).toEqual(p.providedIntros);
    }
  });
  it('does not unlock the next board from owned paper, early terrain or route facts', () => {
    const paperOnly = advance(cloneCampaignProgress(stages[4]), { type: 'collect-paper', id: 'clue-pond-brothers' });
    expect(paperOnly.clues).toHaveLength(3);
    expect(getUnlockedCutsceneText(paperOnly, 'cs6')).toBeNull();
    let early = cloneCampaignProgress(stages[0]);
    for (const id of ['pond-shortcut-open', 'jetty-bridge-lowered'] as const) early = advance(early, { type: 'route-fact-earned', id });
    const observed = reduceCampaignProgress(early, { type: 'reevaluate-boundaries' }, {
      phase: 'playing', gameplayInputAvailable: true, hunt: 'inactive', playerBoundaries: ['jetty-entry', 'shrine-bank-arrival', 'exit-player-trigger'],
    }, capabilities());
    expect(observed.status).toBe('repeat');
    expect(getUnlockedCutsceneText(observed.progress, 'cs1')).toEqual(expectedBoards.cs1);
    for (const id of introIds.slice(1)) expect(getUnlockedCutsceneText(observed.progress, id)).toBeNull();
    expect(getUnlockedCutsceneText(stages[6], 'cs8')).toBeNull();
  });
  it('exports one runtime function and exact whitelisted UTF-8 NFC payload shapes', () => {
    expect(Object.keys(producer)).toEqual(['getUnlockedCutsceneText']);
    const returned = introIds.map(id => getUnlockedCutsceneText(stages[8], id)!);
    const cues = returned.flatMap(board => board.cues);
    expect(cues).toHaveLength(8);
    expect(new Set(cues.map(cue => cue.id)).size).toBe(8);
    expect(returned.filter(board => board.cues.length === 0).map(board => board.introId)).toEqual(['cs2', 'cs3', 'cs5', 'cs7']);
    for (const board of returned) {
      expect(Object.keys(board).sort()).toEqual(['cues', 'introId']);
      for (const cue of board.cues) {
        expect(Object.keys(cue).sort()).toEqual(['id', 'speaker', 'subtitleText', 'voiceText']);
        expect(cue.voiceText).toBe(cue.voiceText.normalize('NFC'));
        expect(cue.subtitleText).toBe(cue.subtitleText.normalize('NFC'));
        expect(cue.voiceText).not.toMatch(/\[An nghĩ\]|\[Ký ức\]|…/u);
        expect(cue.subtitleText).toBe(`${cue.speaker === 'an-thought' ? '[An nghĩ]' : '[Ký ức]'} ${cue.voiceText}`);
      }
    }
    expect(returned[0].cues.map(cue => cue.id)).toEqual(['cs-text-01-opening-a', 'cs-text-01-opening-b', 'cs-text-01-a']);
    expect(returned[5].cues.map(cue => cue.id)).toEqual(['cs-text-06-a', 'cs-text-06-b', 'cs-text-06-c']);
    expect(JSON.stringify(returned)).not.toMatch(/Trần Văn Lâm|Trần Văn Lộc|Lê Văn Lâm|Lần này|An đã ra khỏi|Một\.\.\. hai/u);
    expect(getUnlockedCutsceneText(stages[8], 'cs7')).toEqual({ introId: 'cs7', cues: [] });
    expect(getUnlockedCutsceneText(stages[8], 'cs8')).toEqual(expectedBoards.cs8);
  });
});

describe('cutscene text invalid inputs and canonical-only reads', () => {
  it.each<unknown>(['', 'CS1', 'cs01', 'cs0', 'cs9', 'cs-text-01-a', ' cs1', 'cs1 ', null, undefined, 1, true, {}, [], ['cs1']])('returns null for unknown intro ID %#', id => {
    expect(getUnlockedCutsceneText(stages[8], id)).toBeNull();
  });
  it('guards unknown IDs before inspecting progress and never coerces an ID object', () => {
    let calls = 0;
    const progress = new Proxy({}, { getOwnPropertyDescriptor() { calls += 1; throw new Error('progress inspected'); } });
    const id = { [Symbol.toPrimitive]() { calls += 1; throw new Error('id coerced'); } };
    expect(getUnlockedCutsceneText(progress as CampaignProgress, 'foreign')).toBeNull();
    expect(getUnlockedCutsceneText(progress as CampaignProgress, id)).toBeNull();
    expect(calls).toBe(0);
  });
  it.each<unknown>([null, undefined, 0, true, '', [], {}])('rejects invalid progress root %#', value => {
    for (const id of introIds) expect(getUnlockedCutsceneText(value as CampaignProgress, id)).toBeNull();
  });
  it('rejects missing required fields and invalid types, sets, prefix or progress relationships', () => {
    const invalid: unknown[] = [];
    for (const key of Object.keys(stages[0])) {
      const raw = { ...cloneCampaignProgress(stages[0]) } as Record<string, unknown>;
      delete raw[key]; invalid.push(raw);
    }
    const changes: Record<string, unknown>[] = [
      { completedMissions: 'mission-1-gate' }, { clues: 'paper-map' }, { checkpoint: 1 },
      { tutorialProvided: 'yes' }, { resolved: 0 }, { worldFacts: {} }, { providedIntros: null },
      { autoplaySuppressedThrough: NaN }, { autoplaySuppressedThrough: Infinity },
      { autoplaySuppressedThrough: -1 }, { autoplaySuppressedThrough: 0.5 }, { autoplaySuppressedThrough: 9 },
      { completedMissions: ['mission-2-well'] }, { completedMissions: ['mission-1-gate', 'mission-1-gate'] },
      { completedMissions: ['mission-2-well', 'mission-1-gate'] }, { clues: ['paper-map', 'paper-map'] },
      { clues: ['foreign'] }, { clues: ['clue-well-youngest'] }, { checkpoint: 'shrine-resolved' },
      { tutorialProvided: true }, { resolved: true }, { worldFacts: ['foreign'] },
      { providedIntros: ['cs8'] }, { providedIntros: ['cs1', 'cs1'] },
    ];
    for (const change of changes) invalid.push({ ...cloneCampaignProgress(stages[0]), ...change });
    invalid.push({ ...cloneCampaignProgress(stages[2]), tutorialProvided: false });
    invalid.push({ ...cloneCampaignProgress(stages[7]), resolved: false });
    invalid.push({ ...cloneCampaignProgress(stages[2]), clues: ['clue-yard-household'] });
    for (const raw of invalid) for (const id of introIds) {
      expect(getUnlockedCutsceneText(raw as CampaignProgress, id)).toBeNull();
    }
  });
  it('rejects sparse, inherited and accessor values without invoking numeric or required-field getters', () => {
    let calls = 0;
    const invalid: CampaignProgress[] = [];
    const sparse = cloneCampaignProgress(stages[2]);
    sparse.completedMissions = new Array(2); invalid.push(sparse);
    const inherited = cloneCampaignProgress(stages[2]);
    const array = new Array(2);
    const proto = Object.create(Array.prototype);
    Object.defineProperty(proto, '0', { get() { calls += 1; return 'mission-1-gate'; } });
    Object.defineProperty(proto, '1', { get() { calls += 1; return 'mission-2-well'; } });
    Object.setPrototypeOf(array, proto); inherited.completedMissions = array; invalid.push(inherited);
    const numeric = cloneCampaignProgress(stages[2]);
    Object.defineProperty(numeric.completedMissions, '0', { get() { calls += 1; return 'mission-1-gate'; } }); invalid.push(numeric);
    const required = cloneCampaignProgress(stages[2]);
    Object.defineProperty(required, 'clues', { get() { calls += 1; return ['clue-well-youngest']; } }); invalid.push(required);
    const future = cloneCampaignProgress(stages[0]); future.providedIntros = ['cs8'];
    Object.defineProperty(future.providedIntros, Symbol.iterator, { value: function* () { calls += 1; yield 'cs1'; } }); invalid.push(future);
    for (const raw of invalid) for (const id of introIds) expect(getUnlockedCutsceneText(raw, id)).toBeNull();
    expect(calls).toBe(0);
  });
  it('uses detached canonical arrays despite named hooks, extras and alternate valid set order', () => {
    const raw = withReceipts(cloneCampaignProgress(stages[8]), ['cs8', 'cs1', 'cs6']);
    raw.clues = ['clue-pond-brothers', 'paper-map', 'clue-yard-household', 'clue-well-youngest'];
    raw.worldFacts = ['jetty-bridge-lowered', 'pond-shortcut-open'];
    let calls = 0;
    const hook = () => { calls += 1; throw new Error('input hook called'); };
    for (const array of [raw.completedMissions, raw.clues, raw.worldFacts, raw.providedIntros]) {
      for (const key of ['includes', 'every', 'map', 'slice', 'filter', Symbol.iterator]) {
        Object.defineProperty(array, key, { value: hook });
      }
    }
    Object.defineProperty(raw, 'unused', { get: hook });
    for (const id of introIds) expect(getUnlockedCutsceneText(raw, id)).toEqual(expectedBoards[id]);
    expect(calls).toBe(0);
  });
});

type MutableBoard = {
  introId: CampaignIntroId;
  cues: { id: CutsceneTextCueId; speaker: 'an-thought' | 'adult-memory'; voiceText: string; subtitleText: string }[];
};
describe('cutscene text nonmutation and fresh deep copies', () => {
  it('leaves every earned field unchanged for frozen inputs and arbitrary query order', () => {
    for (const p of stages) {
      const before = cloneCampaignProgress(p);
      for (const id of [...introIds].reverse()) getUnlockedCutsceneText(p, id);
      for (const id of introIds) getUnlockedCutsceneText(p, id);
      getUnlockedCutsceneText(p, 'foreign');
      expect(p).toEqual(before);
      expect(Object.isFrozen(p)).toBe(true);
      for (const value of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) expect(Object.isFrozen(value)).toBe(true);
    }
  });
  it.each(introIds)('returns fresh board, array and cue objects for %s, isolated from mutation', id => {
    const p = stages[8];
    const first = getUnlockedCutsceneText(p, id)! as MutableBoard;
    const second = getUnlockedCutsceneText(p, id)!;
    expect(first === second).toBe(false);
    expect(first.cues === second.cues).toBe(false);
    for (const value of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) expect(Object.is(first.cues, value)).toBe(false);
    first.cues.forEach((cue, index) => {
      expect(cue === second.cues[index]).toBe(false);
      cue.voiceText = 'changed'; cue.subtitleText = 'changed'; cue.id = 'cs-text-08-a'; cue.speaker = 'adult-memory';
    });
    first.introId = 'cs8';
    first.cues.reverse();
    first.cues.splice(0, 1);
    first.cues.push({ id: 'cs-text-08-a', speaker: 'an-thought', voiceText: 'changed', subtitleText: 'changed' });
    expect(second).toEqual(expectedBoards[id]);
    expect(getUnlockedCutsceneText(p, id)).toEqual(expectedBoards[id]);
    expect(p).toEqual(stages[8]);
  });
  it('does not share empty arrays between silent boards or calls', () => {
    const silent = ['cs2', 'cs3', 'cs5', 'cs7'] as const;
    const first = silent.map(id => getUnlockedCutsceneText(stages[8], id)! as MutableBoard);
    expect(new Set(first.map(board => board.cues)).size).toBe(4);
    first[0].cues.push({ id: 'cs-text-08-a', speaker: 'an-thought', voiceText: 'changed', subtitleText: 'changed' });
    expect(first.slice(1).map(board => board.cues)).toEqual([[], [], []]);
    for (const id of silent) expect(getUnlockedCutsceneText(stages[8], id)).toEqual({ introId: id, cues: [] });
  });
});

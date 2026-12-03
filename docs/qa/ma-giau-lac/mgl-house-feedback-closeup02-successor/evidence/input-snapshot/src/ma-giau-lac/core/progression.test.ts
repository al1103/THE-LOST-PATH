import { describe, expect, it } from 'vitest';
import { LANDMARK_ORDER, STORY_CLUE_IDS, type RunState, type StoryClueId } from '../contracts';
import { collectStoryClue } from './progression';
import { createRunState, makeRunSave, parseRunSave } from './state';

function freezeState(state: RunState): RunState {
  Object.freeze(state.completedLandmarks);
  Object.freeze(state.clues);
  Object.freeze(state.doors['village-gate']);
  Object.freeze(state.doors['house-front']);
  Object.freeze(state.doors);
  Object.freeze(state.ghost);
  return Object.freeze(state);
}

function expectIndependent(next: RunState, previous: RunState): void {
  expect(next).not.toBe(previous);
  expect(next.completedLandmarks).not.toBe(previous.completedLandmarks);
  expect(next.clues).not.toBe(previous.clues);
  expect(next.doors).not.toBe(previous.doors);
  expect(next.doors['village-gate']).not.toBe(previous.doors['village-gate']);
  expect(next.doors['house-front']).not.toBe(previous.doors['house-front']);
  expect(next.ghost).not.toBe(previous.ghost);
}

const [well, yard, pond] = STORY_CLUE_IDS;
const permutations: StoryClueId[][] = [
  [well, yard, pond], [well, pond, yard], [yard, well, pond],
  [yard, pond, well], [pond, well, yard], [pond, yard, well],
];

describe('MA GIẤU — LẠC ordered story clues', () => {
  it.each(permutations)('grants only eligible progress for %s, %s, %s', (...order) => {
    let state = createRunState();
    state.phase = 'playing';
    let completed = 0;
    for (const id of order) {
      const eligible = id === STORY_CLUE_IDS[completed];
      const before = structuredClone(state);
      freezeState(state);
      const result = collectStoryClue(state, id);
      expect(result.status).toBe(eligible ? 'collected' : 'out-of-order');
      expect(result.clueId).toBe(id);
      if (eligible) completed += 1;
      expect(result.state.completedLandmarks).toEqual(LANDMARK_ORDER.slice(0, completed));
      expect(result.state.clues).toEqual(STORY_CLUE_IDS.slice(0, completed));
      expect(result.state.checkpoint).toBe(LANDMARK_ORDER[completed - 1] ?? 'gate');
      expect(state).toEqual(before);
      expectIndependent(result.state, state);
      expect(Object.keys(result).sort()).toEqual(['clueId', 'state', 'status']);
      expect(parseRunSave(JSON.stringify(makeRunSave(result.state)))?.state).toEqual(result.state);
      state = result.state;
    }
  });

  it.each(['menu', 'paused', 'dead', 'ending'] as const)('refuses all clues while %s, including owned clues', phase => {
    for (const id of STORY_CLUE_IDS) {
      const state = createRunState();
      state.phase = phase;
      state.completedLandmarks = ['well'];
      state.clues = [well];
      state.checkpoint = 'well';
      freezeState(state);
      const result = collectStoryClue(state, id);
      expect(result.status).toBe('unavailable');
      expect(result.clueId).toBe(id);
      expect(result.state).toEqual(state);
      expectIndependent(result.state, state);
    }
  });

  it.each([false, true])('collects all three once with map present=%s without granting shrine or future text', withMap => {
    let state = createRunState();
    state.phase = 'playing';
    state.playTimeSeconds = 91;
    state.doors['house-front'].open = true;
    state.ghost = { phase: 'warning', anchorId: 'yard' };
    if (withMap) state.clues.push('paper-map');

    for (const [index, id] of STORY_CLUE_IDS.entries()) {
      freezeState(state);
      const result = collectStoryClue(state, id);
      expect(result.status).toBe('collected');
      expect(result.state.clues).toEqual([...(withMap ? ['paper-map'] : []), ...STORY_CLUE_IDS.slice(0, index + 1)]);
      expect(result.state).toEqual({
        ...state,
        completedLandmarks: LANDMARK_ORDER.slice(0, index + 1),
        clues: result.state.clues,
        checkpoint: LANDMARK_ORDER[index],
      });
      expectIndependent(result.state, state);
      freezeState(result.state);
      const repeat = collectStoryClue(result.state, id);
      expect(repeat.status).toBe('repeat');
      expect(repeat.state).toEqual(result.state);
      expectIndependent(repeat.state, result.state);
      state = repeat.state;
    }

    expect(state.checkpoint).toBe('pond');
    for (const id of STORY_CLUE_IDS) {
      freezeState(state);
      const repeated = collectStoryClue(state, id);
      expect(repeated.status).toBe('repeat');
      expect(repeated.state).toEqual(state);
      expectIndependent(repeated.state, state);
    }
    expect(Object.keys(state).sort()).toEqual(Object.keys(createRunState()).sort());
  });

  it('returns mutable copies that cannot change any input object', () => {
    const state = freezeState(createRunState());
    const result = collectStoryClue(state, well);
    result.state.phase = 'playing';
    result.state.clues.push('paper-map');
    result.state.completedLandmarks.push('well');
    result.state.doors['village-gate'].open = true;
    result.state.doors['house-front'].open = true;
    result.state.ghost.anchorId = 'changed';
    expect(state).toEqual(createRunState());
  });
});

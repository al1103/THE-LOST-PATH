import { describe, expect, it } from 'vitest';
import { CUTSCENE_IDS, type PlayerSpawn } from '../contracts';
import { createRunState } from './state';
import { createGhostRuntime, stepGhost } from './ghost';
import { WELL_HIDING_GRAPH } from './ghost-graphs';
import {
  advanceCutscenePlayback,
  beginCutscenePlayback,
  canReplayCutscene,
  clonePlayerSpawn,
  eligibleCutsceneForState,
  getSeenCutscenes,
  markCutsceneSeen,
  requestCutsceneSkip,
  shouldAdvanceGameplayClocks,
  type CutsceneEligibilityContext,
} from './cutscenes';

const POSE: PlayerSpawn = { position: [1, 1.6, 2], yaw: 0.4, pitch: -0.1, crouching: false };

function context(overrides: Partial<CutsceneEligibilityContext> = {}): CutsceneEligibilityContext {
  return {
    state: createRunState(),
    zoneId: null,
    previousZoneId: null,
    isNewRun: false,
    ...overrides,
  };
}

function playingState() {
  const state = createRunState();
  state.phase = 'playing';
  return state;
}

describe('MA GIẤU — LẠC cutscene eligibility', () => {
  it('opens cs1 on a brand new run before gameplay guidance, regardless of zone, never on continue or retry', () => {
    const base = { state: playingState(), zoneId: 'level-01', previousZoneId: null };
    expect(eligibleCutsceneForState(context({ ...base, isNewRun: true }))).toBe('cs1');
    expect(eligibleCutsceneForState(context({ ...base, isNewRun: false }))).toBeNull();

    const atSpawnBeforeAnyZone = eligibleCutsceneForState(context({
      state: playingState(), zoneId: null, previousZoneId: null, isNewRun: true,
    }));
    expect(atSpawnBeforeAnyZone).toBe('cs1');
  });

  it('does not replay a cutscene already seen this run', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1'];
    expect(eligibleCutsceneForState(context({
      state, zoneId: 'level-01', previousZoneId: null, isNewRun: true,
    }))).toBeNull();
  });

  it('requires the previous cutscene in the chain before opening the next one', () => {
    const state = playingState();
    state.completedLandmarks = ['well'];
    const notYetChained = eligibleCutsceneForState(context({
      state, zoneId: 'level-03', previousZoneId: 'hamlet-lane',
    }));
    expect(notYetChained).toBeNull();

    state.seenCutscenes = ['cs1', 'cs2'];
    const chained = eligibleCutsceneForState(context({
      state, zoneId: 'level-03', previousZoneId: 'hamlet-lane',
    }));
    expect(chained).toBe('cs3');
  });

  it('does not fire merely from standing in a zone without the matching narrative gate', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1'];
    const tooEarly = eligibleCutsceneForState(context({
      state, zoneId: 'level-02', previousZoneId: 'hamlet-lane',
    }));
    expect(tooEarly).toBe('cs2');

    state.seenCutscenes = ['cs1', 'cs2'];
    const beforeWellClue = eligibleCutsceneForState(context({
      state, zoneId: 'level-03', previousZoneId: 'hamlet-lane',
    }));
    expect(beforeWellClue).toBeNull();
  });

  it('only fires on the exact frame a zone is freshly entered, not on every frame inside it', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1'];
    const entering = eligibleCutsceneForState(context({
      state, zoneId: 'level-02', previousZoneId: 'hamlet-lane',
    }));
    const staying = eligibleCutsceneForState(context({
      state, zoneId: 'level-02', previousZoneId: 'level-02',
    }));
    expect(entering).toBe('cs2');
    expect(staying).toBeNull();
  });

  it('cs6 only opens after all three story papers and once the pond hunt has truly ended', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5'];
    state.completedLandmarks = ['well', 'communal-yard'];
    const twoPapers = eligibleCutsceneForState(context({
      state, zoneId: 'level-06', previousZoneId: 'level-05',
    }));
    expect(twoPapers).toBeNull();

    state.completedLandmarks = ['well', 'communal-yard', 'pond'];
    const huntStillOn = eligibleCutsceneForState(context({
      state: { ...state, ghost: { phase: 'warning', anchorId: 'pond-house' } },
      zoneId: 'level-06',
      previousZoneId: 'level-05',
    }));
    expect(huntStillOn).toBeNull();

    const huntOver = eligibleCutsceneForState(context({
      state, zoneId: 'level-06', previousZoneId: 'level-05',
    }));
    expect(huntOver).toBe('cs6');
  });

  it('cs7 opens before any name resolution and never auto-opens the name picker itself', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6'];
    state.completedLandmarks = ['well', 'communal-yard', 'pond'];
    expect(state.checkpoint).not.toBe('shrine');
    const result = eligibleCutsceneForState(context({
      state, zoneId: 'level-07', previousZoneId: 'level-06',
    }));
    expect(result).toBe('cs7');
  });

  it('cs8 only opens once resolved, never from merely reaching the exit zone', () => {
    const state = playingState();
    state.seenCutscenes = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7'];
    state.completedLandmarks = ['well', 'communal-yard', 'pond'];
    const unresolved = eligibleCutsceneForState(context({
      state, zoneId: 'level-08', previousZoneId: 'hamlet-lane',
    }));
    expect(unresolved).toBeNull();

    state.checkpoint = 'shrine';
    const resolved = eligibleCutsceneForState(context({
      state, zoneId: 'level-08', previousZoneId: 'hamlet-lane',
    }));
    expect(resolved).toBe('cs8');
  });

  it('still opens cs3 while the well hunt is actively approaching, preserving a pending warning through the film', () => {
    const state = playingState();
    state.completedLandmarks = ['well'];
    state.seenCutscenes = ['cs1', 'cs2'];
    state.ghost = { phase: 'approaching', anchorId: 'communal-yard' };
    const result = eligibleCutsceneForState(context({
      state, zoneId: 'level-03', previousZoneId: 'hamlet-lane',
    }));
    expect(result).toBe('cs3');

    const withWarning = eligibleCutsceneForState(context({
      state: { ...state, ghost: { phase: 'warning', anchorId: 'communal-yard' } },
      zoneId: 'level-03',
      previousZoneId: 'hamlet-lane',
    }));
    expect(withWarning).toBe('cs3');
  });

  it('cs1 opens on the very first frame of a new run, before the well-first-encounter hunt has even stepped once, matching main.ts calling tryTriggerCutscene(null) synchronously inside begin()', () => {
    const state = createRunState();
    state.phase = 'playing';

    let ghostRuntime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    state.ghost = { phase: ghostRuntime.phase, anchorId: ghostRuntime.anchorId };
    expect(state.ghost.phase).toBe('hidden');

    const triggered = eligibleCutsceneForState({ state, zoneId: null, previousZoneId: null, isNewRun: true });
    expect(triggered).toBe('cs1');
  });

  it('cs1 still opens across the first frames of a new run even if the player never physically enters the level-01 zone box (e.g. a straight-forward walk whose path lies outside that zone) and even once the well-first-encounter hunt has left the hidden phase', () => {
    const state = createRunState();
    state.phase = 'playing';

    let ghostRuntime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    state.ghost = { phase: ghostRuntime.phase, anchorId: ghostRuntime.anchorId };

    let triggered: string | null = null;

    for (let frame = 0; frame < 5 && !triggered; frame += 1) {
      const candidate = eligibleCutsceneForState({ state, zoneId: null, previousZoneId: null, isNewRun: true });
      if (candidate) triggered = candidate;

      const stepResult = stepGhost(ghostRuntime, {
        dt: 0.05,
        graph: WELL_HIDING_GRAPH,
        doors: state.doors,
        playerPosition: [0, 1.6, 0],
        vision: { samplesVisible: [false, false, false, false], outsideFrustumBuffer: true },
        huntEnabled: true,
        nonlethal: true,
      });
      ghostRuntime = stepResult.state;
      state.ghost = { phase: ghostRuntime.phase, anchorId: ghostRuntime.anchorId };
    }

    expect(ghostRuntime.phase).not.toBe('hidden');
    expect(triggered).toBe('cs1');
  });

  it('never opens a cutscene outside the playing phase', () => {
    const state = playingState();
    state.phase = 'paused';
    const result = eligibleCutsceneForState(context({
      state, zoneId: 'level-01', previousZoneId: null, isNewRun: true,
    }));
    expect(result).toBeNull();
  });
});

describe('MA GIẤU — LẠC cutscene seen tracking', () => {
  it('marks a cutscene as seen exactly once and keeps every other field untouched', () => {
    const state = playingState();
    const marked = markCutsceneSeen(state, 'cs1');
    expect(getSeenCutscenes(marked)).toEqual(['cs1']);
    expect(getSeenCutscenes(state)).toEqual([]);

    const markedAgain = markCutsceneSeen(marked, 'cs1');
    expect(getSeenCutscenes(markedAgain)).toEqual(['cs1']);
  });

  it('allows replay only for cutscenes already seen while playing', () => {
    const state = playingState();
    expect(canReplayCutscene(state, 'cs1')).toBe(false);
    const seen = markCutsceneSeen(state, 'cs1');
    expect(canReplayCutscene(seen, 'cs1')).toBe(true);
    const paused = { ...seen, phase: 'paused' as const };
    expect(canReplayCutscene(paused, 'cs1')).toBe(false);
  });

  it.each(CUTSCENE_IDS)('treats every cutscene id %s identically for seen bookkeeping', id => {
    const state = playingState();
    const marked = markCutsceneSeen(state, id);
    expect(getSeenCutscenes(marked)).toEqual([id]);
  });
});

describe('MA GIẤU — LẠC cutscene playback lifecycle (pose/skip/clocks)', () => {
  it('captures a defensive clone of the pose, not a live reference', () => {
    const pose: PlayerSpawn = { position: [3, 1.6, -4], yaw: 1, pitch: 0, crouching: true };
    const playback = beginCutscenePlayback('cs1', pose);
    pose.position[0] = 999;
    pose.crouching = false;
    expect(playback.pose).toEqual({ position: [3, 1.6, -4], yaw: 1, pitch: 0, crouching: true });
  });

  it('advances only the presentation clock and never mutates the captured pose', () => {
    let playback = beginCutscenePlayback('cs2', POSE);
    playback = advanceCutscenePlayback(playback, 0.5);
    playback = advanceCutscenePlayback(playback, 0.25);
    expect(playback.elapsed).toBeCloseTo(0.75);
    expect(playback.pose).toEqual(clonePlayerSpawn(POSE));
  });

  it('ignores non-finite or negative dt defensively instead of corrupting elapsed time', () => {
    let playback = beginCutscenePlayback('cs3', POSE);
    playback = advanceCutscenePlayback(playback, -5);
    expect(playback.elapsed).toBe(0);
    playback = advanceCutscenePlayback(playback, Number.NaN);
    expect(playback.elapsed).toBe(0);
  });

  it('skip marks the request once and keeps returning the exact same captured pose for restore', () => {
    let playback = beginCutscenePlayback('cs4', POSE);
    expect(playback.skipRequested).toBe(false);
    playback = advanceCutscenePlayback(playback, 2);
    playback = requestCutsceneSkip(playback);
    expect(playback.skipRequested).toBe(true);
    expect(playback.pose).toEqual(clonePlayerSpawn(POSE));
    const again = requestCutsceneSkip(playback);
    expect(again).toBe(playback);
  });

  it('reports gameplay clocks must not advance whenever any cutscene is active', () => {
    expect(shouldAdvanceGameplayClocks(null)).toBe(true);
    for (const id of CUTSCENE_IDS) {
      expect(shouldAdvanceGameplayClocks(id)).toBe(false);
    }
  });

  it('replay playback is flagged so the caller can skip progression side effects', () => {
    const playback = beginCutscenePlayback('cs5', POSE, true);
    expect(playback.isReplay).toBe(true);
    const normal = beginCutscenePlayback('cs5', POSE);
    expect(normal.isReplay).toBe(false);
  });
});

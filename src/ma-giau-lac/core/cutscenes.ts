import { CUTSCENE_IDS, type CutsceneId, type PlayerSpawn, type RunState } from '../contracts';
import { cloneRunState } from './state';

export const CUTSCENE_ZONE_IDS: Readonly<Record<CutsceneId, string>> = {
  cs1: 'level-01',
  cs2: 'level-02',
  cs3: 'level-03',
  cs4: 'level-04',
  cs5: 'level-05',
  cs6: 'level-06',
  cs7: 'level-07',
  cs8: 'level-08',
};

const CUTSCENE_CHAIN: Readonly<Record<CutsceneId, CutsceneId | null>> = {
  cs1: null,
  cs2: 'cs1',
  cs3: 'cs2',
  cs4: 'cs3',
  cs5: 'cs4',
  cs6: 'cs5',
  cs7: 'cs6',
  cs8: 'cs7',
};

export interface CutsceneEligibilityContext {
  state: Readonly<RunState>;
  zoneId: string | null;
  previousZoneId: string | null;
  isNewRun: boolean;
  pendingIds?: readonly CutsceneId[];
}

export function getSeenCutscenes(state: Readonly<RunState>): readonly CutsceneId[] {
  return Array.isArray(state.seenCutscenes) ? state.seenCutscenes : [];
}

function hasSeen(state: Readonly<RunState>, id: CutsceneId): boolean {
  return getSeenCutscenes(state).includes(id);
}

function pondHuntHasEnded(state: Readonly<RunState>): boolean {
  return state.ghost.phase === 'hidden';
}

function narrativeGateOpen(id: CutsceneId, state: Readonly<RunState>): boolean {
  switch (id) {
    case 'cs1':
    case 'cs2':
      return true;
    case 'cs3':
      return state.completedLandmarks.includes('well');
    case 'cs4':
    case 'cs5':
      return state.completedLandmarks.includes('communal-yard');
    case 'cs6':
      return state.completedLandmarks.includes('pond') && pondHuntHasEnded(state);
    case 'cs7':
      return state.completedLandmarks.includes('pond');
    case 'cs8':
      return state.checkpoint === 'shrine';
  }
}

function runOriginGateOpen(id: CutsceneId, isNewRun: boolean): boolean {
  return id !== 'cs1' || isNewRun;
}

function justEnteredZone(context: CutsceneEligibilityContext, zoneId: string): boolean {
  return context.zoneId === zoneId && context.previousZoneId !== zoneId;
}

function zoneGateOpen(id: CutsceneId, context: CutsceneEligibilityContext): boolean {
  if (id === 'cs1') return true;
  return justEnteredZone(context, CUTSCENE_ZONE_IDS[id]);
}

export function eligibleCutsceneForState(context: CutsceneEligibilityContext): CutsceneId | null {
  const { state } = context;
  if (state.phase !== 'playing') return null;
  for (const id of CUTSCENE_IDS) {
    if (hasSeen(state, id) || context.pendingIds?.includes(id)) continue;
    const prerequisite = CUTSCENE_CHAIN[id];
    if (prerequisite && !hasSeen(state, prerequisite) && !context.pendingIds?.includes(prerequisite)) continue;
    if (!runOriginGateOpen(id, context.isNewRun)) continue;
    if (!narrativeGateOpen(id, state)) continue;
    if (!zoneGateOpen(id, context)) continue;
    return id;
  }
  return null;
}

export function markCutsceneSeen(state: RunState, id: CutsceneId): RunState {
  if (hasSeen(state, id)) return cloneRunState(state);
  const next = cloneRunState(state);
  next.seenCutscenes = [...getSeenCutscenes(state), id];
  return next;
}

export function canReplayCutscene(state: Readonly<RunState>, id: CutsceneId): boolean {
  return (state.phase === 'playing' || state.phase === 'paused') && hasSeen(state, id);
}

export interface CutsceneClaimResult {
  status: 'claimed' | 'duplicate' | 'failed';
  id: CutsceneId;
  state: RunState;
}

export function claimCutsceneSeen(state: RunState, id: CutsceneId, persist: (next: RunState) => boolean): CutsceneClaimResult {
  if (hasSeen(state, id)) return { status: 'duplicate', id, state };
  const next = markCutsceneSeen(state, id);
  try {
    if (persist(next) === true) return { status: 'claimed', id, state: next };
  } catch {}
  return { status: 'failed', id, state };
}

export function createPendingCutscenes() {
  const ids: CutsceneId[] = [];
  let persistenceBlocked = false;
  return {
    get ids(): readonly CutsceneId[] { return ids; },
    enqueue(id: CutsceneId) {
      if (ids.length < CUTSCENE_IDS.length && !ids.includes(id)) ids.push(id);
    },
    claim(state: RunState, persist: (next: RunState) => boolean): CutsceneClaimResult | null {
      const id = ids[0];
      if (!id || persistenceBlocked) return null;
      const result = claimCutsceneSeen(state, id, persist);
      if (result.status === 'failed') persistenceBlocked = true;
      else ids.shift();
      return result;
    },
    rearm() { persistenceBlocked = false; },
    reset() { ids.length = 0; persistenceBlocked = false; },
  };
}

export function clonePlayerSpawn(pose: PlayerSpawn): PlayerSpawn {
  return {
    position: [pose.position[0], pose.position[1], pose.position[2]],
    yaw: pose.yaw,
    pitch: pose.pitch,
    crouching: pose.crouching,
  };
}

export interface CutscenePlaybackState {
  id: CutsceneId;
  pose: PlayerSpawn;
  elapsed: number;
  skipRequested: boolean;
  isReplay: boolean;
  returnPhase: 'playing' | 'paused';
}

export function beginCutscenePlayback(id: CutsceneId, pose: PlayerSpawn, isReplay = false, returnPhase: 'playing' | 'paused' = 'playing'): CutscenePlaybackState {
  return { id, pose: clonePlayerSpawn(pose), elapsed: 0, skipRequested: false, isReplay, returnPhase };
}

export function advanceCutscenePlayback(playback: CutscenePlaybackState, dt: number): CutscenePlaybackState {
  return { ...playback, elapsed: playback.elapsed + Math.max(0, Number.isFinite(dt) ? dt : 0) };
}

export function requestCutsceneSkip(playback: CutscenePlaybackState): CutscenePlaybackState {
  return playback.skipRequested ? playback : { ...playback, skipRequested: true };
}

export function shouldAdvanceGameplayClocks(activeCutscene: CutsceneId | null): boolean {
  return activeCutscene === null;
}

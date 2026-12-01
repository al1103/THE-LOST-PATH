import {
  CUTSCENE_IDS,
  DOOR_IDS,
  LANDMARK_CLUES,
  LANDMARK_ORDER,
  type CheckpointId,
  type CutsceneId,
  type DoorId,
  type DoorState,
  type GamePhase,
  type GhostPhase,
  type GhostState,
  type LandmarkId,
  type RunState,
  type SaveData,
} from '../contracts';

export const SAVE_KEY = 'ma-giau-lac-save-v1';
const PRODUCT_ID = 'ma-giau-lac';
const SAVE_VERSION = 1;
const GAME_PHASES: GamePhase[] = ['menu', 'playing', 'paused', 'dead', 'ending'];
const GHOST_PHASES: GhostPhase[] = ['hidden', 'approaching', 'warning', 'exposed', 'caught'];

function freshDoors(): Record<DoorId, DoorState> {
  return DOOR_IDS.reduce((doors, id) => {
    doors[id] = { open: false };
    return doors;
  }, {} as Record<DoorId, DoorState>);
}

export function createRunState(): RunState {
  return {
    phase: 'menu',
    completedLandmarks: [],
    clues: [],
    checkpoint: 'gate',
    bridgeReleased: false,
    doors: freshDoors(),
    ghost: { phase: 'hidden', anchorId: null },
    playTimeSeconds: 0,
    deathReason: null,
    seenCutscenes: [],
  };
}

function normalizeSeenCutscenes(seenCutscenes: unknown): CutsceneId[] {
  if (!Array.isArray(seenCutscenes)) return [];
  const known = new Set<string>(CUTSCENE_IDS);
  const unique = new Set<CutsceneId>();
  for (const id of seenCutscenes) {
    if (typeof id === 'string' && known.has(id)) unique.add(id as CutsceneId);
  }
  return [...unique];
}

export function cloneRunState(state: RunState): RunState {
  return {
    ...state,
    completedLandmarks: [...state.completedLandmarks],
    clues: [...state.clues],
    doors: DOOR_IDS.reduce((doors, id) => {
      doors[id] = { ...state.doors[id] };
      return doors;
    }, {} as Record<DoorId, DoorState>),
    ghost: { ...state.ghost },
    seenCutscenes: normalizeSeenCutscenes(state.seenCutscenes),
  };
}

export function makeRunSave(state: RunState): SaveData {
  return { product: PRODUCT_ID, version: SAVE_VERSION, state: cloneRunState(state) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string' && item.length > 0);
}

function isDoorState(value: unknown): value is DoorState {
  return isRecord(value) && typeof value.open === 'boolean';
}

function isGhostState(value: unknown): value is GhostState {
  return isRecord(value)
    && typeof value.phase === 'string'
    && GHOST_PHASES.includes(value.phase as GhostPhase)
    && (value.anchorId === null || typeof value.anchorId === 'string');
}

function expectedCheckpoint(completed: LandmarkId[]): CheckpointId | null {
  if (completed.length === 0) return 'gate';
  return completed[completed.length - 1] ?? 'gate';
}

function isRunState(value: unknown): value is RunState {
  if (!isRecord(value)) return false;
  if (typeof value.bridgeReleased !== 'boolean') return false;
  if (typeof value.phase !== 'string' || !GAME_PHASES.includes(value.phase as GamePhase)) return false;
  if (!Array.isArray(value.completedLandmarks) || value.completedLandmarks.length > LANDMARK_ORDER.length) return false;
  const completed = value.completedLandmarks;
  if (!completed.every((item, index) => item === LANDMARK_ORDER[index])) return false;
  if (!isStringArray(value.clues) || new Set(value.clues).size !== value.clues.length) return false;
  const expectedClues = (completed as LandmarkId[]).map(id => LANDMARK_CLUES[id]);
  const storyClues = value.clues.filter(id => id !== 'paper-map');
  if (storyClues.length !== expectedClues.length || !expectedClues.every(id => storyClues.includes(id))) return false;
  if (typeof value.checkpoint !== 'string') return false;
  const checkpoint = value.checkpoint as CheckpointId;
  const expected = expectedCheckpoint(completed as LandmarkId[]);
  if (checkpoint !== expected && !(checkpoint === 'shrine' && completed.length === LANDMARK_ORDER.length)) return false;
  const doors = value.doors;
  if (!isRecord(doors) || !DOOR_IDS.every(id => isDoorState(doors[id]))) return false;
  if (!isGhostState(value.ghost)) return false;
  if (typeof value.playTimeSeconds !== 'number' || !Number.isFinite(value.playTimeSeconds) || value.playTimeSeconds < 0) return false;
  if (value.deathReason !== null && typeof value.deathReason !== 'string') return false;
  if (value.seenCutscenes !== undefined) {
    if (!isStringArray(value.seenCutscenes) || new Set(value.seenCutscenes).size !== value.seenCutscenes.length) return false;
    if (!value.seenCutscenes.every(id => (CUTSCENE_IDS as readonly string[]).includes(id))) return false;
  }
  return true;
}

export function parseRunSave(text: string): SaveData | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed) || parsed.product !== PRODUCT_ID || parsed.version !== SAVE_VERSION) return null;
    if (!isRecord(parsed.state)) return null;
    const state = {
      ...parsed.state,
      bridgeReleased: 'bridgeReleased' in parsed.state ? parsed.state.bridgeReleased : false,
      doors: isRecord(parsed.state.doors) && !('pond-house-rear' in parsed.state.doors)
        ? { ...parsed.state.doors, 'pond-house-rear': { open: false } }
        : parsed.state.doors,
    };
    if (!isRunState(state)) return null;
    return { product: PRODUCT_ID, version: SAVE_VERSION, state: cloneRunState(state) };
  } catch {
    return null;
  }
}

export function loadRunSave(): SaveData | null {
  try {
    const text = globalThis.localStorage?.getItem(SAVE_KEY);
    return text === null || text === undefined ? null : parseRunSave(text);
  } catch {
    return null;
  }
}

export function storeRunSave(state: RunState): boolean {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(makeRunSave(state)));
    return !!globalThis.localStorage;
  } catch {
    return false;
  }
}

export function retryFromCheckpoint(state: RunState): RunState {
  const retry = cloneRunState(state);
  retry.phase = 'playing';
  retry.doors = freshDoors();
  retry.ghost = { phase: 'hidden', anchorId: null };
  retry.deathReason = null;
  return retry;
}

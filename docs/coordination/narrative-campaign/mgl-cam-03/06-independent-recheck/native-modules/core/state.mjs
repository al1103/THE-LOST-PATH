import {
  LANDMARK_CLUES,
  LANDMARK_ORDER,
                    
              
                 
                 
                  
                  
                  
                
                
} from '../contracts.mjs';

export const SAVE_KEY = 'ma-giau-lac-save-v1';
const PRODUCT_ID = 'ma-giau-lac';
const SAVE_VERSION = 1;
const DOOR_IDS           = ['village-gate', 'house-front'];
const GAME_PHASES              = ['menu', 'playing', 'paused', 'dead', 'ending'];
const GHOST_PHASES               = ['hidden', 'approaching', 'warning', 'exposed', 'caught'];

function freshDoors()                            {
  return {
    'village-gate': { open: false },
    'house-front': { open: false },
  };
}

export function createRunState()           {
  return {
    phase: 'menu',
    completedLandmarks: [],
    clues: [],
    checkpoint: 'gate',
    doors: freshDoors(),
    ghost: { phase: 'hidden', anchorId: null },
    playTimeSeconds: 0,
    deathReason: null,
  };
}

export function cloneRunState(state          )           {
  return {
    ...state,
    completedLandmarks: [...state.completedLandmarks],
    clues: [...state.clues],
    doors: {
      'village-gate': { ...state.doors['village-gate'] },
      'house-front': { ...state.doors['house-front'] },
    },
    ghost: { ...state.ghost },
  };
}

export function makeRunSave(state          )           {
  return { product: PRODUCT_ID, version: SAVE_VERSION, state: cloneRunState(state) };
}

function isRecord(value         )                                   {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value         )                    {
  return Array.isArray(value) && value.every(item => typeof item === 'string' && item.length > 0);
}

function isDoorState(value         )                     {
  return isRecord(value) && typeof value.open === 'boolean';
}

function isGhostState(value         )                      {
  return isRecord(value)
    && typeof value.phase === 'string'
    && GHOST_PHASES.includes(value.phase              )
    && (value.anchorId === null || typeof value.anchorId === 'string');
}

function expectedCheckpoint(completed              )                      {
  if (completed.length === 0) return 'gate';
  return completed[completed.length - 1] ?? 'gate';
}

function isRunState(value         )                    {
  if (!isRecord(value)) return false;
  if (typeof value.phase !== 'string' || !GAME_PHASES.includes(value.phase             )) return false;
  if (!Array.isArray(value.completedLandmarks) || value.completedLandmarks.length > LANDMARK_ORDER.length) return false;
  const completed = value.completedLandmarks;
  if (!completed.every((item, index) => item === LANDMARK_ORDER[index])) return false;
  if (!isStringArray(value.clues) || new Set(value.clues).size !== value.clues.length) return false;
  const expectedClues = (completed                ).map(id => LANDMARK_CLUES[id]);
  const storyClues = value.clues.filter(id => id !== 'paper-map');
  if (storyClues.length !== expectedClues.length || !expectedClues.every(id => storyClues.includes(id))) return false;
  if (typeof value.checkpoint !== 'string') return false;
  const checkpoint = value.checkpoint                ;
  const expected = expectedCheckpoint(completed                );
  if (checkpoint !== expected && !(checkpoint === 'shrine' && completed.length === LANDMARK_ORDER.length)) return false;
  const doors = value.doors;
  if (!isRecord(doors) || !DOOR_IDS.every(id => isDoorState(doors[id]))) return false;
  if (!isGhostState(value.ghost)) return false;
  if (typeof value.playTimeSeconds !== 'number' || !Number.isFinite(value.playTimeSeconds) || value.playTimeSeconds < 0) return false;
  return value.deathReason === null || typeof value.deathReason === 'string';
}

export function parseRunSave(text        )                  {
  try {
    const parsed          = JSON.parse(text);
    if (!isRecord(parsed) || parsed.product !== PRODUCT_ID || parsed.version !== SAVE_VERSION || !isRunState(parsed.state)) return null;
    return { product: PRODUCT_ID, version: SAVE_VERSION, state: cloneRunState(parsed.state) };
  } catch {
    return null;
  }
}

export function loadRunSave()                  {
  try {
    const text = globalThis.localStorage?.getItem(SAVE_KEY);
    return text === null || text === undefined ? null : parseRunSave(text);
  } catch {
    return null;
  }
}

export function storeRunSave(state          )          {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(makeRunSave(state)));
    return !!globalThis.localStorage;
  } catch {
    return false;
  }
}

export function retryFromCheckpoint(state          )           {
  const retry = cloneRunState(state);
  retry.phase = 'playing';
  retry.doors = freshDoors();
  retry.ghost = { phase: 'hidden', anchorId: null };
  retry.deathReason = null;
  return retry;
}

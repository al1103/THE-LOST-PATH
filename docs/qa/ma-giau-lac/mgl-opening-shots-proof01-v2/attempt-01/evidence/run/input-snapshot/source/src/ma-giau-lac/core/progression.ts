import { LANDMARK_CLUES, LANDMARK_ORDER, type RunState, type StoryClueId } from '../contracts';
import { cloneRunState } from './state';

export interface StoryClueResult {
  status: 'collected' | 'repeat' | 'out-of-order' | 'unavailable';
  state: RunState;
  clueId: StoryClueId;
}

export function collectStoryClue(state: RunState, id: StoryClueId): StoryClueResult {
  const next = cloneRunState(state);
  if (state.phase !== 'playing') return { status: 'unavailable', state: next, clueId: id };
  if (state.clues.includes(id)) return { status: 'repeat', state: next, clueId: id };
  const landmark = LANDMARK_ORDER[state.completedLandmarks.length];
  if (landmark === undefined || LANDMARK_CLUES[landmark] !== id) {
    return { status: 'out-of-order', state: next, clueId: id };
  }
  next.clues.push(id);
  next.completedLandmarks.push(landmark);
  next.checkpoint = landmark;
  return { status: 'collected', state: next, clueId: id };
}

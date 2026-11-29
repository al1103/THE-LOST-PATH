import type { ActionId, GameAudio, GameState, InteractionDef, NightStep } from '../contracts';
export function snapshotState(state: GameState): Readonly<GameState> { return structuredClone(state); }
export function beginNightAudio(audio: GameAudio, effects: () => void) {
  audio.setPaused(false);
  void Promise.resolve(audio.start()).catch(error => console.warn('Không khởi động được âm thanh.', error));
  audio.cue('night-start'); effects();
}
export function defaultAction(target: InteractionDef, state: GameState, step?: NightStep): ActionId | undefined {
  const door = state.doors[target.id as keyof typeof state.doors];
  if (door?.locked) return 'unlock';
  if (step?.target === target.id && step.trigger !== 'observe' && target.actions.includes(step.action)) return step.action;
  return door ? door.open ? 'close' : 'open' : target.actions[0];
}

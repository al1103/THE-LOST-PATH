import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { NIGHTS, EVIDENCE } from '../src/uncle-bay/content';
import { DOOR_KEYS, TARGET_ANCHORS, type DoorId, type GameState, type SaveData, type TargetId } from '../src/uncle-bay/contracts';
import { Rules, type Perception } from '../src/uncle-bay/core/rules';
import { advanceNight, createState, drainTorch, makeSave, parseSave, toggleTorch } from '../src/uncle-bay/core/state';

// COMPONENT ONLY: perception is mocked; no browser, world, localStorage or
// earned-profile access. All story progress/items come from public rule actions.
type Session = { state: GameState; rules: Rules };
type Metrics = { steps: number; startNights: number[]; keyPickups: TargetId[] };
type Prefix = { id: string; phase: GameState['phase']; save: SaveData; bytes: number; hash: string; remainingSteps?: number; verified?: boolean };
const sources = ['src/uncle-bay/contracts.ts', 'src/uncle-bay/content.ts', 'src/uncle-bay/core/rules.ts', 'src/uncle-bay/core/state.ts'];
const hashes = () => Object.fromEntries(sources.map(path => [path, createHash('sha256').update(readFileSync(path)).digest('hex')]));
const metrics = (): Metrics => ({ steps: 0, startNights: [], keyPickups: [] });
const session = (state: GameState): Session => ({ state, rules: new Rules(state, NIGHTS, EVIDENCE) });

function resume(save: SaveData): Session {
  const checkpoint = structuredClone(save.checkpoint), night = NIGHTS.find(n => n.id === checkpoint.night)!;
  // Save excludes transient phase. Infer the settled component phase explicitly;
  // this is not a test of the DOM/main Continue callback.
  const phase = checkpoint.ending ? 'ending' : checkpoint.stage === night.steps.length ? 'night-complete' : 'playing';
  return session({ ...checkpoint, phase }); // Deliberately no Rules.start().
}

function startFreshNight(s: Session, count: Metrics) {
  s.rules = new Rules(s.state, NIGHTS, EVIDENCE);
  expect(s.rules.start().ok).toBe(true);
  count.startNights.push(s.state.night);
}

function earnStep(s: Session, count: Metrics): string {
  const { state, rules } = s, step = rules.step!;
  expect(state.phase).toBe('playing'); expect(step).toBeDefined();
  const stage = state.stage, night = state.night;
  const p: Perception = {
    near: () => true,
    looking: id => !(step.requires ?? []).some(c => c.kind === 'away' && c.target === id),
    illuminated: () => state.torch.on && state.torch.charge > 0,
  };
  for (const condition of step.requires ?? []) {
    if (condition.kind === 'torch-on' && !state.torch.on || condition.kind === 'torch-off' && state.torch.on) {
      expect(toggleTorch(state, state.playtime), step.id).toBe(true);
    }
  }
  if (step.action === 'lock' || step.action === 'unlock') {
    const key = DOOR_KEYS[step.target as DoorId];
    if (key && !state.inventory.includes(key)) {
      expect(key in TARGET_ANCHORS).toBe(true);
      expect(rules.act(key as TargetId, 'take', p).ok, `${step.id}: collect the key by Rules, never seed inventory`).toBe(true);
      count.keyPickups.push(key as TargetId);
    }
  }
  if (step.action === 'take' || step.trigger === 'observe' && step.action === 'switch') rules.act(step.target, step.action, p);
  if (state.stage === stage) {
    const dwell = Math.max(0, ...(step.requires ?? []).map(c => 'seconds' in c ? c.seconds ?? 0 : 0)) + .1;
    drainTorch(state, dwell); rules.tick(dwell, p);
    if (state.stage === stage && step.trigger !== 'observe') rules.act(step.target, step.action, p);
  }
  expect(state.night, step.id).toBe(night);
  expect(state.stage, `${step.id}: one authored step must be earned by public actions`).toBe(stage + 1);
  count.steps++;
  return step.id;
}

function finishRemaining(s: Session, count: Metrics) {
  let watchdog = 0;
  const limit = NIGHTS.reduce((sum, n) => sum + n.steps.length + 1, 0) + 1;
  while (s.state.phase !== 'ending') {
    expect(++watchdog, 'Authored suffix stalled').toBeLessThanOrEqual(limit);
    if (s.state.phase === 'night-complete') {
      expect(advanceNight(s.state)).toBe(true);
      startFreshNight(s, count); // Only a genuinely new night, never the restored night.
    } else earnStep(s, count);
  }
}

describe('save-prefix audit — mocked-perception Rules component, NOT actual twelve-night acceptance', () => {
  it('round trips every settled authored checkpoint and resumes each remaining chain without replaying its night.start', () => {
    const sourceBefore = hashes(), prefixes: Prefix[] = [], main = metrics();
    let activeId = 'initial', failure: string | undefined, complete = false;
    const suffixes: { id: string; steps: number; startNights: number[] }[] = [];
    try {
      const initial = createState(); initial.phase = 'playing';
      let current = session(initial);
      const checkpoint = (id: string): Session => {
        activeId = id;
        const expected = makeSave(current.state), json = JSON.stringify(expected), parsed = parseSave(json);
        expect(parsed, `${id}: parser rejected a settled authored checkpoint`).not.toBeNull();
        expect(parsed, `${id}: full checkpoint fields must survive JSON/parser exactly`).toEqual(expected);
        const restored = resume(parsed!);
        expect(restored.state.phase, `${id}: settled phase inference`).toBe(current.state.phase);
        expect(makeSave(restored.state), `${id}: reconstruction must not replay start effects`).toEqual(expected);
        prefixes.push({ id, phase: restored.state.phase, save: parsed!, bytes: Buffer.byteLength(json), hash: createHash('sha256').update(json).digest('hex') });
        return restored;
      };
      startFreshNight(current, main);
      current = checkpoint(`night-${current.state.night}:start`);
      while (current.state.phase !== 'ending') {
        if (current.state.phase === 'night-complete') {
          expect(advanceNight(current.state)).toBe(true);
          startFreshNight(current, main);
          current = checkpoint(`night-${current.state.night}:start`);
        } else {
          const id = earnStep(current, main);
          current = checkpoint(`night-${current.state.night}:${id}`);
        }
      }
      expect(prefixes.map(p => p.id)).toEqual(NIGHTS.flatMap(n => [`night-${n.id}:start`, ...n.steps.map(s => `night-${n.id}:${s.id}`)]));
      expect(main.steps).toBe(NIGHTS.reduce((sum, n) => sum + n.steps.length, 0));
      expect(main.startNights).toEqual(NIGHTS.map(n => n.id));
      expect(current.state.completedNights).toEqual(NIGHTS.map(n => n.id));
      expect(current.state.ending).toBeDefined();
      const finalSave = makeSave(current.state);
      for (const prefix of prefixes) {
        activeId = `${prefix.id}:remaining-chain`;
        const restored = resume(prefix.save), count = metrics();
        expect(makeSave(restored.state)).toEqual(prefix.save);
        finishRemaining(restored, count);
        expect(count.startNights.every(n => n > prefix.save.checkpoint.night), `${prefix.id}: do not replay saved night.start`).toBe(true);
        expect(makeSave(restored.state), `${prefix.id}: restored suffix must earn the same complete ending`).toEqual(finalSave);
        prefix.remainingSteps = count.steps; prefix.verified = true;
        suffixes.push({ id: prefix.id, steps: count.steps, startNights: count.startNights });
      }
      expect(hashes(), 'Frozen audit inputs changed during the test').toEqual(sourceBefore);
      complete = true;
    } catch (error) { failure = String(error); throw error; }
    finally {
      writeFileSync('docs/qa/uncle-bay/save-prefix-audit.json', JSON.stringify({
        kind: 'independent test-only settled save-prefix audit', testedAt: new Date().toISOString(), complete, activeId, failure,
        sourceBefore, sourceAfter: hashes(), commands: [],
        counts: {
          authoredSteps: main.steps, freshNightStarts: main.startNights.length,
          checkpoints: prefixes.length, verifiedSuffixes: suffixes.length,
          nightCompleteCheckpoints: prefixes.filter(p => p.phase === 'night-complete').length,
          endingCheckpoints: prefixes.filter(p => p.phase === 'ending').length,
        },
        freshNightStartIds: main.startNights, keysCollectedThroughRules: main.keyPickups,
        checkpoints: prefixes.map(({ save, ...p }) => ({ ...p, night: save.checkpoint.night, stage: save.checkpoint.stage })), suffixes,
        limits: [
          'Mocked near/gaze/illumination; no world, browser, DOM/main Continue or native-route acceptance.',
          'Only settled authored prefixes and night-start effects; no mid-dwell/inspection/death-retry UI semantics.',
          'No seeded truth, inventory, evidence or completed/stage/night progress; only public Rules/state actions.',
          'Phase is inferred in this component because saves intentionally omit it; new Rules never starts the restored night.',
          'No localStorage, generated browser profiles or earned-profile writes. Native coverage remains 2/12 with N3 held.',
        ],
      }, null, 2));
    }
  });
});

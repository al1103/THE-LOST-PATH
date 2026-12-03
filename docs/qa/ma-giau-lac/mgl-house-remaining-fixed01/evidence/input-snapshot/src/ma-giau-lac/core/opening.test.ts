import { describe, expect, it } from 'vitest';
import * as api from './opening';
import {
  createOpeningState, getOpeningView, reduceOpening, validateOpeningPlan,
  type OpeningEndReason, type OpeningEvent, type OpeningIssue, type OpeningReturnContext,
  type OpeningState, type OpeningStep,
} from './opening';

type Request = Extract<OpeningEvent, { type: 'request' }>;
type Preparing = Extract<OpeningState, { status: 'preparing' }>;
type Playing = Extract<OpeningState, { status: 'playing' }>;
const sessionId = 'opening-session-1';
const newRun: OpeningReturnContext = { origin: 'new-run', phase: 'playing', focus: 'canvas' };
const contexts: readonly OpeningReturnContext[] = [
  newRun,
  { origin: 'replay-paused', phase: 'paused', focus: 'replay-opening' },
  { origin: 'replay-paused', phase: 'paused', focus: 'resume' },
];

function rawPlan(durationSeconds = 24) {
  const one = durationSeconds / 3, two = durationSeconds * 2 / 3;
  return {
    introId: 'cs1', durationSeconds,
    shots: [
      { id: 'A', startSeconds: 0, endSeconds: one },
      { id: 'B', startSeconds: one, endSeconds: two },
      { id: 'C', startSeconds: two, endSeconds: durationSeconds },
    ],
    cues: [
      { id: 'cs-text-01-opening-a', startSeconds: 0, endSeconds: 2 },
      { id: 'cs-text-01-opening-b', startSeconds: one, endSeconds: one + 2 },
      { id: 'cs-text-01-a', startSeconds: two, endSeconds: two + 2 },
    ],
  };
}

function freezeOwned(value: unknown): void {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeOwned(child);
    Object.freeze(value);
  }
}

function owned(result: OpeningStep, input: OpeningState): void {
  expect(result.state === input).toBe(false);
  if ((result.state.status === 'preparing' || result.state.status === 'playing')
    && (input.status === 'preparing' || input.status === 'playing')) {
    expect(result.state.context === input.context).toBe(false);
    expect(result.state.plan === input.plan).toBe(false);
    expect(result.state.plan.shots === input.plan.shots).toBe(false);
    expect(result.state.plan.cues === input.plan.cues).toBe(false);
    for (let i = 0; i < 3; i++) {
      expect(result.state.plan.shots[i] === input.plan.shots[i]).toBe(false);
      expect(result.state.plan.cues[i] === input.plan.cues[i]).toBe(false);
    }
  }
  if (result.state.status === 'returning' && input.status === 'returning') expect(result.state.exit === input.exit).toBe(false);
  if (result.state.status === 'returning') {
    for (const effect of result.effects) if (effect.type === 'return') expect(effect.exit === result.state.exit).toBe(false);
  }
}

function step(state: OpeningState, event: OpeningEvent): OpeningStep {
  const before = JSON.stringify(state);
  freezeOwned(state);
  const result = reduceOpening(state, event);
  expect(JSON.stringify(state)).toBe(before);
  owned(result, state);
  return result;
}

// This boundary helper alone injects invalid JavaScript callers into the typed API.
function rawStep(state: OpeningState, event: unknown): OpeningStep {
  return step(state, event as OpeningEvent);
}

function request(overrides: Partial<Request> = {}): Request {
  return { type: 'request', sessionId, context: newRun, plan: rawPlan(), requestedAtMs: 0, nowMs: 0, ...overrides };
}

function preparing(overrides: Partial<Request> = {}): Preparing {
  const result = step(createOpeningState(), request(overrides));
  expect(result.issue).toBeNull();
  expect(result.effects).toEqual([{ type: 'prepare-media', sessionId }]);
  if (result.state.status !== 'preparing') throw new Error('Expected a preparing factory/reducer state');
  return result.state;
}

function playing(overrides: Partial<Request> = {}): Playing {
  const initial = preparing(overrides);
  const result = step(initial, { type: 'media-ready', sessionId, nowMs: initial.lastNowMs });
  expect(result.issue).toBeNull();
  expect(result.effects).toEqual([{ type: 'started', sessionId }]);
  if (result.state.status !== 'playing') throw new Error('Expected a playing reducer state');
  return result.state;
}

function returned(result: OpeningStep, reason: OpeningEndReason, target: 'playing' | 'paused' | 'caller-owned' = 'paused', issue: OpeningIssue = null) {
  expect(result.issue).toBe(issue);
  expect(result.state.status).toBe('returning');
  if (result.state.status !== 'returning') throw new Error('Expected return transaction');
  expect(result.state.exit.reason).toBe(reason);
  expect(result.state.exit.target).toBe(target);
  expect(result.effects).toEqual([{ type: 'return', sessionId, exit: result.state.exit }]);
  return result.state;
}

function returning() {
  const initial = preparing();
  return returned(step(initial, { type: 'skip', sessionId, nowMs: 0 }), 'skipped', 'playing');
}

function noOp(state: OpeningState, event: unknown, issue: OpeningIssue): OpeningStep {
  const result = rawStep(state, event);
  expect(result).toEqual({ state, effects: [], issue });
  return result;
}

function atElapsed(seconds: number, plan = rawPlan()): OpeningState {
  let state: OpeningState = playing({ plan });
  let nowMs = 0;
  while (nowMs < seconds * 1000) {
    nowMs = Math.min(nowMs + 1000, seconds * 1000);
    state = step(state, { type: 'tick', sessionId, nowMs, mediaElapsedSeconds: nowMs / 1000 }).state;
  }
  return state;
}

function atWall(nowMs: number): Playing {
  let state = playing(), now = 0;
  while (now < nowMs) {
    now = Math.min(now + 1000, nowMs);
    const result = step(state, { type: 'tick', sessionId, nowMs: now, mediaElapsedSeconds: 0 });
    if (result.state.status !== 'playing') throw new Error('Expected a legal fake-clock hold');
    state = result.state;
  }
  return state;
}

describe('B02 pure module and own-data CS1 plan', () => {
  it('has exactly four runtime exports, no idle session and fresh factory identities', () => {
    expect(Object.keys(api).sort()).toEqual(['createOpeningState', 'getOpeningView', 'reduceOpening', 'validateOpeningPlan']);
    const a = createOpeningState(), b = createOpeningState();
    expect(a).toEqual({ status: 'idle' }); expect(a === b).toBe(false); expect(getOpeningView(a)).toBeNull();
  });
  it.each([20, 24, 25])('accepts inclusive production duration %s with owned canonical windows', duration => {
    const raw = rawPlan(duration), result = validateOpeningPlan(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected valid fixture');
    expect(result.plan.durationSeconds).toBe(duration);
    expect(Object.is(result.plan, raw)).toBe(false); expect(Object.is(result.plan.shots, raw.shots)).toBe(false); expect(Object.is(result.plan.cues, raw.cues)).toBe(false);
    for (let i = 0; i < 3; i++) {
      expect(result.plan.shots[i] === raw.shots[i]).toBe(false); expect(result.plan.cues[i] === raw.cues[i]).toBe(false);
    }
    expect(validateOpeningPlan(result.plan)).toEqual(result);
  });
  it.each([19.999, 25.001, 0, -1, NaN, Infinity, -Infinity])('rejects invalid duration %s', duration => {
    expect(validateOpeningPlan(rawPlan(duration))).toEqual({ ok: false, reason: 'invalid-plan' });
  });
  const mutations: readonly [string, (p: ReturnType<typeof rawPlan>) => void][] = [
    ['foreign intro', p => { p.introId = 'cs2'; }],
    ['wrong shot order', p => { p.shots[0]!.id = 'B'; }],
    ['shot gap', p => { p.shots[1]!.startSeconds += .1; }],
    ['shot overlap', p => { p.shots[0]!.endSeconds += .1; }],
    ['first shot not zero', p => { p.shots[0]!.startSeconds = .1; }],
    ['last shot does not end at duration', p => { p.shots[2]!.endSeconds -= .1; }],
    ['zero window', p => { p.cues[0]!.endSeconds = 0; }],
    ['negative start', p => { p.cues[0]!.startSeconds = -.1; }],
    ['window outside duration', p => { p.cues[2]!.endSeconds = 25; }],
    ['nonfinite window', p => { p.shots[1]!.endSeconds = NaN; }],
    ['VO overlap', p => { p.cues[0]!.endSeconds = 9; }],
    ['fourth shot', p => { p.shots.push({ id: 'D', startSeconds: 24, endSeconds: 25 }); }],
    ['missing cue', p => { p.cues.pop(); }],
  ];
  it.each(mutations)('rejects malformed plan: %s', (_name, mutate) => {
    const raw = rawPlan(); mutate(raw); expect(validateOpeningPlan(raw)).toEqual({ ok: false, reason: 'invalid-plan' });
  });
  it.each(['cs-text-01-opening-c', 'cs-text-01-c', 'cs-text-04-a'])('keeps legacy C exact and rejects alias/future ID %s', id => {
    const raw = rawPlan(); raw.cues[2]!.id = id; expect(validateOpeningPlan(raw).ok).toBe(false);
  });
  it('keeps the legacy C ID, strips unknowns and never queries input array methods or iterators', () => {
    const raw = rawPlan(); let hooks = 0;
    Object.defineProperty(raw, 'unknown', { get() { hooks++; throw new Error('Unknown getter'); } });
    for (const array of [raw.shots, raw.cues]) {
      for (const key of ['every', 'includes', Symbol.iterator]) Object.defineProperty(array, key, { get() { hooks++; throw new Error('Input method'); } });
    }
    const result = validateOpeningPlan(raw); expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected own dense arrays');
    expect(result.plan.cues[2].id).toBe('cs-text-01-a'); expect(Object.keys(result.plan).sort()).toEqual(['cues', 'durationSeconds', 'introId', 'shots']);
    expect(hooks).toBe(0);
  });
  it('accepts own nonenumerable values and null-prototype records without aliases', () => {
    const raw = rawPlan(); Object.setPrototypeOf(raw, null); Object.setPrototypeOf(raw.shots[0]!, null);
    Object.defineProperty(raw, 'durationSeconds', { value: 24, enumerable: false });
    expect(validateOpeningPlan(raw).ok).toBe(true);
  });
  it('rejects own array index getters without invoking them', () => {
    const raw = rawPlan(); let calls = 0;
    Object.defineProperty(raw.cues, '1', { get() { calls++; return {}; } });
    expect(validateOpeningPlan(raw).ok).toBe(false); expect(calls).toBe(0);
  });
  it('rejects inherited array holes and custom array prototypes without inherited progress', () => {
    const raw = rawPlan(); let calls = 0; delete raw.shots[1];
    const prototype = Object.create(Array.prototype);
    Object.defineProperty(prototype, '1', { get() { calls++; return { id: 'B', startSeconds: 8, endSeconds: 16 }; } });
    Object.setPrototypeOf(raw.shots, prototype);
    expect(validateOpeningPlan(raw).ok).toBe(false); expect(calls).toBe(0);
  });
  it('rejects a plain array hole and required-record accessors without invoking getters', () => {
    const sparse = rawPlan(); delete sparse.cues[1]; expect(validateOpeningPlan(sparse).ok).toBe(false);
    const raw = rawPlan(); let calls = 0;
    Object.defineProperty(raw.shots[0]!, 'startSeconds', { get() { calls++; return 0; } });
    expect(validateOpeningPlan(raw).ok).toBe(false); expect(calls).toBe(0);
  });
  it.each([null, undefined, [], {}, 'cs1', 24])('rejects raw non-plan case %#', value => {
    expect(validateOpeningPlan(value)).toEqual({ ok: false, reason: 'invalid-plan' });
  });
});

describe('R0–R12 routing, issue precedence and no-op ownership', () => {
  it.each([null, 5, [], 'request', {}, { type: 'future' }, new Date(0)])('R0 rejects an invalid envelope case %#', raw => {
    noOp(createOpeningState(), raw, 'invalid-event');
  });
  it('R0 never invokes type getters or inherited type and catches envelope reflection failure', () => {
    let calls = 0; const getter = { get type() { calls++; return 'request'; } };
    noOp(playing(), getter, 'invalid-event');
    noOp(playing(), Object.create({ type: 'tick', sessionId }), 'invalid-event');
    noOp(playing(), new Proxy({}, { getPrototypeOf() { throw new Error('Reflection'); } }), 'invalid-event');
    expect(calls).toBe(0);
  });
  it('R1 returns busy before reading malformed request body in all non-idle phases', () => {
    let calls = 0; const raw = { type: 'request', get context() { calls++; throw new Error('Body'); }, get plan() { calls++; throw new Error('Plan'); } };
    for (const state of [preparing(), playing(), returning()]) noOp(state, raw, 'busy');
    expect(calls).toBe(0);
  });
  const invalidRequests: readonly [string, Record<string, unknown>][] = [
    ['empty token', { sessionId: '' }], ['non-string token', { sessionId: 1 }],
    ['bad context', { context: { origin: 'new-run', phase: 'paused', focus: 'canvas' } }],
    ['bad focus', { context: { origin: 'replay-paused', phase: 'paused', focus: 'canvas' } }],
    ['nonfinite request', { requestedAtMs: NaN }], ['nonfinite now', { nowMs: Infinity }],
    ['string now', { nowMs: '0' }], ['backward request', { requestedAtMs: 1, nowMs: 0 }],
    ['late request', { requestedAtMs: 0, nowMs: 5000.001 }],
  ];
  it.each(invalidRequests)('R2 invalid-request: %s', (_name, override) => {
    noOp(createOpeningState(), { ...request(), ...override, plan: null }, 'invalid-request');
  });
  it('R2 rejects required request getters and inherited context fields without invoking them', () => {
    let calls = 0; const raw = request();
    Object.defineProperty(raw, 'sessionId', { get() { calls++; return sessionId; } });
    noOp(createOpeningState(), raw, 'invalid-request');
    noOp(createOpeningState(), { ...request(), context: Object.create(newRun) }, 'invalid-request');
    expect(calls).toBe(0);
  });
  it('R3 validates plan only after request metadata and never invokes a plan getter', () => {
    noOp(createOpeningState(), request({ plan: null }), 'invalid-plan');
    const raw = { ...request() }; let calls = 0;
    Object.defineProperty(raw, 'plan', { get() { calls++; return rawPlan(); } });
    noOp(createOpeningState(), raw, 'invalid-plan'); expect(calls).toBe(0);
  });
  it('R4 accepts equality and finite negative wall origins with canonical owned request data', () => {
    const raw = request({ requestedAtMs: -10, nowMs: -10 }); const result = step(createOpeningState(), raw);
    expect(result.issue).toBeNull();
    if (result.state.status !== 'preparing') throw new Error('Expected preparing');
    expect(result.state.lastNowMs).toBe(-10); expect(result.state.context === raw.context).toBe(false); expect(result.state.plan === raw.plan).toBe(false);
  });
  it.each(['media-ready', 'tick', 'skip', 'abort', 'cancel', 'restored'])('R5/R6 distinguish missing token from idle-stale %s', type => {
    noOp(createOpeningState(), { type }, 'invalid-event'); noOp(createOpeningState(), { type, sessionId }, 'stale');
    noOp(playing(), { type, sessionId: '' }, 'invalid-event');
  });
  it('R7 token mismatch beats invalid clock/reason and never reads their getters in any active phase', () => {
    let calls = 0;
    for (const state of [preparing(), playing(), returning()]) for (const type of ['media-ready', 'tick', 'skip', 'abort', 'cancel', 'restored']) {
      noOp(state, { type, sessionId: 'old-session', get nowMs() { calls++; return NaN; }, get reason() { calls++; return 'bad'; } }, 'stale');
    }
    expect(calls).toBe(0);
  });
  it('R8 ACK alone releases returning hold and a repeated ACK becomes stale', () => {
    const pending = returning(); expect(getOpeningView(pending)).toBeNull();
    const ack = step(pending, { type: 'restored', sessionId }); expect(ack).toEqual({ state: { status: 'idle' }, effects: [], issue: null });
    noOp(ack.state, { type: 'restored', sessionId }, 'stale');
  });
  it('R9 ignores duplicate ends/ticks/ready with corrupt payload without changing return reason', () => {
    const pending = returning(); let calls = 0;
    for (const type of ['media-ready', 'tick', 'skip', 'abort', 'cancel']) {
      noOp(pending, { type, sessionId, get nowMs() { calls++; return NaN; }, get reason() { calls++; return 'bad'; } }, null);
    }
    expect(calls).toBe(0);
  });
  it('R10 ignores duplicate ready, does not rebase lastNowMs, and later gap is still detected', () => {
    const state = playing(); let calls = 0;
    noOp(state, { type: 'media-ready', sessionId, get nowMs() { calls++; return 9000; } }, null);
    returned(step(state, { type: 'tick', sessionId, nowMs: 1001, mediaElapsedSeconds: 1 }), 'frame-gap'); expect(calls).toBe(0);
  });
  it('R11 rejects early restore in both active phases with no release effect', () => {
    for (const state of [preparing(), playing()]) noOp(state, { type: 'restored', sessionId }, 'invalid-event');
  });
  it('allows a new request after ACK without claiming to prove token freshness across sessions', () => {
    const idle = step(returning(), { type: 'restored', sessionId }).state;
    const next = step(idle, request()); expect(next.issue).toBeNull(); expect(next.effects).toEqual([{ type: 'prepare-media', sessionId }]);
  });
  it('returns independent effects arrays for repeated no-ops and independent returning exits', () => {
    const state = returning(), a = noOp(state, { type: 'skip', sessionId }, null), b = noOp(state, { type: 'skip', sessionId }, null);
    expect(a.effects === b.effects).toBe(false);
    const result = step(playing(), { type: 'skip', sessionId, nowMs: 0 });
    const pending = returned(result, 'skipped', 'playing'); const effect = result.effects[0];
    if (!effect || effect.type !== 'return') throw new Error('Expected return effect');
    Object.defineProperty(effect.exit, 'reason', { value: 'stop' }); expect(pending.exit.reason).toBe('skipped');
  });
});

describe('C0–C11 explicit actions, clock faults, budgets and return targets', () => {
  it.each(['abort', 'cancel'])('C0 invalid %s reason is no-op before examining clock', type => {
    let calls = 0;
    noOp(playing(), { type, sessionId, reason: 'future-reason', get nowMs() { calls++; return NaN; } }, 'invalid-event');
    expect(calls).toBe(0);
  });
  it.each(['menu', 'superseded', 'stop'] as const)('C1 cancel %s takes caller-owned exit without clock', reason => {
    const result = step(playing(), { type: 'cancel', sessionId, reason }); const pending = returned(result, reason, 'caller-owned');
    expect(pending.exit).toMatchObject({ focus: 'none', actualStarted: true, watchedToEnd: false });
  });
  it.each([NaN, Infinity, -Infinity, '0', undefined])('C2 malformed matching wall clock %# returns one clock-error safety effect', nowMs => {
    for (const payload of [{ type: 'tick', mediaElapsedSeconds: 0 }, { type: 'skip' }, { type: 'abort', reason: 'blur' }]) {
      returned(rawStep(playing(), { ...payload, sessionId, nowMs }), 'clock-error', 'paused', 'invalid-event');
    }
    returned(rawStep(preparing(), { type: 'media-ready', sessionId, nowMs }), 'clock-error', 'paused', 'invalid-event');
  });
  it('C2 rejects backward time and required clock accessors without invoking them', () => {
    returned(step(playing({ nowMs: 10 }), { type: 'tick', sessionId, nowMs: 9, mediaElapsedSeconds: 0 }), 'clock-error', 'paused', 'invalid-event');
    let calls = 0;
    returned(rawStep(playing(), { type: 'tick', sessionId, get nowMs() { calls++; return 0; }, mediaElapsedSeconds: 0 }), 'clock-error', 'paused', 'invalid-event');
    returned(rawStep(playing(), { type: 'tick', sessionId, nowMs: 0, get mediaElapsedSeconds() { calls++; return 0; } }), 'clock-error', 'paused', 'invalid-event');
    expect(calls).toBe(0);
  });
  it.each([null, -1, NaN, Infinity, '0', undefined])('C2 playing rejects media scalar %#', mediaElapsedSeconds => {
    returned(rawStep(playing(), { type: 'tick', sessionId, nowMs: 0, mediaElapsedSeconds }), 'clock-error', 'paused', 'invalid-event');
  });
  it('C2 preparing requires null and playing rejects backward media before budget/gap', () => {
    returned(step(preparing(), { type: 'tick', sessionId, nowMs: 0, mediaElapsedSeconds: 0 }), 'clock-error', 'paused', 'invalid-event');
    const state = atElapsed(.5);
    returned(step(state, { type: 'tick', sessionId, nowMs: 31000, mediaElapsedSeconds: .4 }), 'clock-error', 'paused', 'invalid-event');
  });
  it.each(['blur', 'hidden', 'media-error', 'clock-error'] as const)('C3 explicit abort %s wins over elapsed budgets and frame gaps', reason => {
    for (const context of contexts) for (const state of [preparing({ context }), playing({ context })]) {
      const result = step(state, { type: 'abort', sessionId, nowMs: 60000, reason }); const pending = returned(result, reason);
      expect(pending.exit.focus).toBe('resume'); expect(pending.exit.watchedToEnd).toBe(false);
    }
  });
  it('C4 Skip before ready remains immediate, including accepted request at preparation deadline', () => {
    const pending = returned(step(preparing({ nowMs: 5000 }), { type: 'skip', sessionId, nowMs: 60000 }), 'skipped', 'playing');
    expect(pending.exit).toMatchObject({ actualStarted: false, watchedToEnd: false, focus: 'canvas' });
  });
  it.each(contexts)('C4 skip return respects context $origin/$focus and never claims watched-to-end', context => {
    for (const state of [preparing({ context }), playing({ context })]) {
      const pending = returned(step(state, { type: 'skip', sessionId, nowMs: 60000 }), 'skipped', context.phase);
      expect(pending.exit.focus).toBe(context.focus); expect(pending.exit.actualStarted).toBe(state.status === 'playing'); expect(pending.exit.watchedToEnd).toBe(false);
    }
  });
  it.each(['tick', 'media-ready'] as const)('C5 precedes C6: preparing %s at age30000 vs30000.001', type => {
    const initial = preparing();
    const exact = rawStep(initial, { type, sessionId, nowMs: 30000, mediaElapsedSeconds: null }); returned(exact, 'prepare-timeout');
    const over = rawStep(initial, { type, sessionId, nowMs: 30000.001, mediaElapsedSeconds: null }); returned(over, 'start-budget-exceeded');
  });
  it('C5 age30000 equality can remain playing or complete; over30s beats completion/gap', () => {
    const state = atWall(29900);
    expect(step(state, { type: 'tick', sessionId, nowMs: 30000, mediaElapsedSeconds: 0 }).state.status).toBe('playing');
    const finished = returned(step(state, { type: 'tick', sessionId, nowMs: 30000, mediaElapsedSeconds: 24 }), 'completed', 'playing');
    expect(finished.exit.watchedToEnd).toBe(true);
    returned(step(state, { type: 'tick', sessionId, nowMs: 30000.001, mediaElapsedSeconds: 24 }), 'start-budget-exceeded');
  });
  it.each([5000, 5000.001])('C6 tick at age%s uses >=5000, including exact boundary', nowMs => {
    returned(step(preparing({ nowMs: 4000 }), { type: 'tick', sessionId, nowMs, mediaElapsedSeconds: null }), 'prepare-timeout');
  });
  it.each([5000, 5000.001])('C6 ready at age%s uses >5000, intentionally unlike tick', nowMs => {
    const result = step(preparing({ nowMs: 4000 }), { type: 'media-ready', sessionId, nowMs });
    if (nowMs === 5000) { expect(result.issue).toBeNull(); expect(result.state.status).toBe('playing'); expect(result.effects).toEqual([{ type: 'started', sessionId }]); }
    else returned(result, 'prepare-timeout');
  });
  it('R2/C6: accepted exactly at age5000 is already expired for the same-now tick, by design', () => {
    const state = preparing({ requestedAtMs: 0, nowMs: 5000 }); expect(state.lastNowMs).toBe(5000);
    returned(step(state, { type: 'tick', sessionId, nowMs: 5000, mediaElapsedSeconds: null }), 'prepare-timeout');
  });
  it('C6 ready-before-tick and tick-before-ready at5000 have intentional queue-order semantics', () => {
    const initial = preparing({ nowMs: 4000 });
    const ready = step(initial, { type: 'media-ready', sessionId, nowMs: 5000 });
    expect(step(ready.state, { type: 'tick', sessionId, nowMs: 5000, mediaElapsedSeconds: 0 }).state.status).toBe('playing');
    const timeout = step(initial, { type: 'tick', sessionId, nowMs: 5000, mediaElapsedSeconds: null });
    noOp(timeout.state, { type: 'media-ready', sessionId, nowMs: 5000 }, null);
  });
  it.each([1000, 1001])('C7 preparing ready/tick and playing tick distinguish gap%s', nowMs => {
    const a = step(preparing(), { type: 'media-ready', sessionId, nowMs });
    const b = step(preparing(), { type: 'tick', sessionId, nowMs, mediaElapsedSeconds: null });
    const c = step(playing(), { type: 'tick', sessionId, nowMs, mediaElapsedSeconds: nowMs / 1000 });
    if (nowMs === 1000) { expect(a.state.status).toBe('playing'); expect(b.state.status).toBe('preparing'); expect(c.state.status).toBe('playing'); }
    else for (const result of [a, b, c]) returned(result, 'frame-gap');
  });
  it('C7 wins over completion and C6 wins over simultaneous preparing frame-gap', () => {
    const pending = returned(step(playing(), { type: 'tick', sessionId, nowMs: 1001, mediaElapsedSeconds: 24 }), 'frame-gap');
    expect(pending.exit.watchedToEnd).toBe(false);
    returned(step(preparing(), { type: 'tick', sessionId, nowMs: 5000, mediaElapsedSeconds: null }), 'prepare-timeout');
  });
  it('C8/C9 seed lastNowMs from request.nowMs and update only accepted foreground time events', () => {
    const initial = preparing({ requestedAtMs: 0, nowMs: 4000 }); expect(initial.lastNowMs).toBe(4000);
    const tick = step(initial, { type: 'tick', sessionId, nowMs: 4500, mediaElapsedSeconds: null });
    expect(tick.state).toMatchObject({ status: 'preparing', lastNowMs: 4500, requestedAtMs: 0 });
    const ready = step(tick.state, { type: 'media-ready', sessionId, nowMs: 4500 });
    expect(ready.state).toMatchObject({ status: 'playing', lastNowMs: 4500, elapsedSeconds: 0 });
  });
  it.each(contexts)('C10 completion uses origin target $origin/$focus and holds until ACK', context => {
    let state: OpeningState = playing({ context });
    for (let nowMs = 1000; nowMs < 24000; nowMs += 1000) state = step(state, { type: 'tick', sessionId, nowMs, mediaElapsedSeconds: nowMs / 1000 }).state;
    const result = step(state, { type: 'tick', sessionId, nowMs: 24000, mediaElapsedSeconds: 24 });
    const pending = returned(result, 'completed', context.phase);
    expect(pending.exit).toMatchObject({ focus: context.focus, actualStarted: true, watchedToEnd: true });
    expect(Object.keys(pending).sort()).toEqual(['exit', 'sessionId', 'status']);
    noOp(pending, { type: 'tick', sessionId, nowMs: NaN }, null);
  });
  it('C11 projects a legal0.5s media jump fully and accepts equal clock samples without catch-up', () => {
    const state = playing(), tick = step(state, { type: 'tick', sessionId, nowMs: 500, mediaElapsedSeconds: .5 });
    expect(tick.state).toMatchObject({ status: 'playing', elapsedSeconds: .5, lastNowMs: 500 });
    expect(getOpeningView(tick.state)).toMatchObject({ shotId: 'A', shotProgress: .0625, cueId: 'cs-text-01-opening-a' });
    const equal = step(tick.state, { type: 'tick', sessionId, nowMs: 500, mediaElapsedSeconds: .5 }); expect(equal.effects).toEqual([]); expect(equal.issue).toBeNull();
  });
});

describe('pure current projection, cue windows and no queued history', () => {
  it('preparing projects no cue at0, while playing at0 projects cue A if its start is0', () => {
    const before = preparing(); expect(getOpeningView(before)).toEqual({ sessionId, shotId: 'A', shotProgress: 0, cueId: null });
    expect(getOpeningView(playing())).toEqual({ sessionId, shotId: 'A', shotProgress: 0, cueId: 'cs-text-01-opening-a' });
    const later = rawPlan(); later.cues[0]!.startSeconds = 1;
    expect(getOpeningView(playing({ plan: later }))?.cueId).toBeNull();
  });
  it.each([
    [0, 'cs-text-01-opening-a'], [1.999, 'cs-text-01-opening-a'], [2, null],
    [8, 'cs-text-01-opening-b'], [10, null], [16, 'cs-text-01-a'], [18, null],
  ] as const)('projects half-open cue at%s seconds', (seconds, expected) => {
    expect(getOpeningView(atElapsed(seconds))?.cueId).toBe(expected);
  });
  it('chooses next cue at touching boundary and never returns more than one current cue', () => {
    const raw = rawPlan(); raw.cues[1]!.startSeconds = 2; raw.cues[1]!.endSeconds = 4;
    const view = getOpeningView(atElapsed(2, raw)); expect(view?.cueId).toBe('cs-text-01-opening-b');
    expect(view && Object.keys(view).sort()).toEqual(['cueId', 'sessionId', 'shotId', 'shotProgress']);
  });
  it.each([[8, 'B'], [16, 'C']] as const)('cuts to exact shot boundary%s with progress0', (seconds, shotId) => {
    expect(getOpeningView(atElapsed(seconds))).toMatchObject({ shotId, shotProgress: 0 });
  });
  it('returns no view after duration and new projection objects without exposing plan', () => {
    expect(getOpeningView(atElapsed(24))).toBeNull();
    const state = playing(), a = getOpeningView(state), b = getOpeningView(state); expect(a === b).toBe(false);
    expect(JSON.stringify(a)).not.toContain('durationSeconds');
  });
});

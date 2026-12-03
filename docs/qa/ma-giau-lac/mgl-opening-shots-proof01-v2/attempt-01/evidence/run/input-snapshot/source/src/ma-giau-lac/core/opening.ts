export type OpeningShotId = 'A' | 'B' | 'C';
export type OpeningCueId = 'cs-text-01-opening-a' | 'cs-text-01-opening-b' | 'cs-text-01-a';

type TimedWindow<Id extends string> = {
  readonly id: Id;
  readonly startSeconds: number;
  readonly endSeconds: number;
};

export interface OpeningPlan {
  readonly introId: 'cs1';
  readonly durationSeconds: number;
  readonly shots: readonly [TimedWindow<'A'>, TimedWindow<'B'>, TimedWindow<'C'>];
  readonly cues: readonly [TimedWindow<'cs-text-01-opening-a'>, TimedWindow<'cs-text-01-opening-b'>, TimedWindow<'cs-text-01-a'>];
}

export type OpeningPlanValidation =
  | { readonly ok: true; readonly plan: OpeningPlan }
  | { readonly ok: false; readonly reason: 'invalid-plan' };

export type OpeningReturnContext =
  | { readonly origin: 'new-run'; readonly phase: 'playing'; readonly focus: 'canvas' }
  | { readonly origin: 'replay-paused'; readonly phase: 'paused'; readonly focus: 'replay-opening' | 'resume' };

export type OpeningEndReason =
  | 'completed' | 'skipped' | 'blur' | 'hidden' | 'media-error' | 'clock-error'
  | 'prepare-timeout' | 'frame-gap' | 'start-budget-exceeded' | 'menu' | 'superseded' | 'stop';

type AbortReason = 'blur' | 'hidden' | 'media-error' | 'clock-error';
type CancelReason = 'menu' | 'superseded' | 'stop';

export interface OpeningExit {
  readonly reason: OpeningEndReason;
  readonly target: 'playing' | 'paused' | 'caller-owned';
  readonly focus: 'canvas' | 'replay-opening' | 'resume' | 'none';
  readonly actualStarted: boolean;
  readonly watchedToEnd: boolean;
}

type ActiveFields = {
  readonly sessionId: string;
  readonly context: OpeningReturnContext;
  readonly plan: OpeningPlan;
  readonly requestedAtMs: number;
  readonly lastNowMs: number;
};

export type OpeningState =
  | { readonly status: 'idle' }
  | (ActiveFields & { readonly status: 'preparing' })
  | (ActiveFields & { readonly status: 'playing'; readonly elapsedSeconds: number })
  | { readonly status: 'returning'; readonly sessionId: string; readonly exit: OpeningExit };

type ActiveState = Extract<OpeningState, { status: 'preparing' | 'playing' }>;

export type OpeningEvent =
  | { readonly type: 'request'; readonly sessionId: string; readonly context: OpeningReturnContext; readonly plan: unknown; readonly requestedAtMs: number; readonly nowMs: number }
  | { readonly type: 'media-ready'; readonly sessionId: string; readonly nowMs: number }
  | { readonly type: 'tick'; readonly sessionId: string; readonly nowMs: number; readonly mediaElapsedSeconds: number | null }
  | { readonly type: 'skip'; readonly sessionId: string; readonly nowMs: number }
  | { readonly type: 'abort'; readonly sessionId: string; readonly nowMs: number; readonly reason: AbortReason }
  | { readonly type: 'cancel'; readonly sessionId: string; readonly reason: CancelReason }
  | { readonly type: 'restored'; readonly sessionId: string };

export type OpeningEffect =
  | { readonly type: 'prepare-media'; readonly sessionId: string }
  | { readonly type: 'started'; readonly sessionId: string }
  | { readonly type: 'return'; readonly sessionId: string; readonly exit: OpeningExit };

export type OpeningIssue = null | 'invalid-request' | 'invalid-plan' | 'busy' | 'stale' | 'invalid-event';

export interface OpeningStep {
  readonly state: OpeningState;
  readonly effects: readonly OpeningEffect[];
  readonly issue: OpeningIssue;
}

export interface OpeningView {
  readonly sessionId: string;
  readonly shotId: OpeningShotId;
  readonly shotProgress: number;
  readonly cueId: OpeningCueId | null;
}

function plainRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  try {
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch { return false; }
}

function own(value: object, key: string): unknown {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    return descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value') ? descriptor.value : undefined;
  } catch { return undefined; }
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function token(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function denseTriple(value: unknown): value is unknown[] {
  try {
    return Array.isArray(value) && Object.getPrototypeOf(value) === Array.prototype
      && own(value, 'length') === 3
      && ['0', '1', '2'].every(key => {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        return descriptor !== undefined && Object.prototype.hasOwnProperty.call(descriptor, 'value');
      });
  } catch { return false; }
}

function windowValue<Id extends string>(value: unknown, id: Id, duration: number): TimedWindow<Id> | null {
  if (!plainRecord(value) || own(value, 'id') !== id) return null;
  const startSeconds = own(value, 'startSeconds'), endSeconds = own(value, 'endSeconds');
  if (!finite(startSeconds) || !finite(endSeconds) || startSeconds < 0
    || endSeconds <= startSeconds || endSeconds > duration) return null;
  return { id, startSeconds, endSeconds };
}

export function validateOpeningPlan(value: unknown): OpeningPlanValidation {
  const invalid: OpeningPlanValidation = { ok: false, reason: 'invalid-plan' };
  if (!plainRecord(value) || own(value, 'introId') !== 'cs1') return invalid;
  const durationSeconds = own(value, 'durationSeconds');
  if (!finite(durationSeconds) || durationSeconds < 20 || durationSeconds > 25) return invalid;
  const shots = own(value, 'shots'), cues = own(value, 'cues');
  if (!denseTriple(shots) || !denseTriple(cues)) return invalid;
  const a = windowValue(own(shots, '0'), 'A', durationSeconds);
  const b = windowValue(own(shots, '1'), 'B', durationSeconds);
  const c = windowValue(own(shots, '2'), 'C', durationSeconds);
  const first = windowValue(own(cues, '0'), 'cs-text-01-opening-a', durationSeconds);
  const second = windowValue(own(cues, '1'), 'cs-text-01-opening-b', durationSeconds);
  const third = windowValue(own(cues, '2'), 'cs-text-01-a', durationSeconds);
  if (!a || !b || !c || !first || !second || !third || a.startSeconds !== 0
    || a.endSeconds !== b.startSeconds || b.endSeconds !== c.startSeconds
    || c.endSeconds !== durationSeconds || first.endSeconds > second.startSeconds
    || second.endSeconds > third.startSeconds) return invalid;
  return { ok: true, plan: { introId: 'cs1', durationSeconds, shots: [a, b, c], cues: [first, second, third] } };
}

function copyPlan(plan: OpeningPlan): OpeningPlan {
  return {
    introId: 'cs1', durationSeconds: plan.durationSeconds,
    shots: [{ ...plan.shots[0] }, { ...plan.shots[1] }, { ...plan.shots[2] }],
    cues: [{ ...plan.cues[0] }, { ...plan.cues[1] }, { ...plan.cues[2] }],
  };
}

function copyContext(context: OpeningReturnContext): OpeningReturnContext {
  return context.origin === 'new-run'
    ? { origin: 'new-run', phase: 'playing', focus: 'canvas' }
    : { origin: 'replay-paused', phase: 'paused', focus: context.focus };
}

function contextValue(value: unknown): OpeningReturnContext | null {
  if (!plainRecord(value)) return null;
  const origin = own(value, 'origin'), phase = own(value, 'phase'), focus = own(value, 'focus');
  if (origin === 'new-run' && phase === 'playing' && focus === 'canvas') return { origin, phase, focus };
  if (origin === 'replay-paused' && phase === 'paused' && (focus === 'replay-opening' || focus === 'resume')) return { origin, phase, focus };
  return null;
}

function copyFields(state: ActiveState): ActiveFields {
  return { sessionId: state.sessionId, context: copyContext(state.context), plan: copyPlan(state.plan), requestedAtMs: state.requestedAtMs, lastNowMs: state.lastNowMs };
}

function copyExit(exit: OpeningExit): OpeningExit {
  return { reason: exit.reason, target: exit.target, focus: exit.focus, actualStarted: exit.actualStarted, watchedToEnd: exit.watchedToEnd };
}

function copyState(state: OpeningState): OpeningState {
  switch (state.status) {
    case 'idle': return { status: 'idle' };
    case 'preparing': return { status: 'preparing', ...copyFields(state) };
    case 'playing': return { status: 'playing', ...copyFields(state), elapsedSeconds: state.elapsedSeconds };
    case 'returning': return { status: 'returning', sessionId: state.sessionId, exit: copyExit(state.exit) };
  }
}

function unchanged(state: OpeningState, issue: OpeningIssue): OpeningStep {
  return { state: copyState(state), effects: [], issue };
}

function end(state: ActiveState, reason: OpeningEndReason, issue: OpeningIssue = null): OpeningStep {
  const normal = reason === 'completed' || reason === 'skipped';
  const cancelled = reason === 'menu' || reason === 'superseded' || reason === 'stop';
  const exit: OpeningExit = {
    reason,
    target: cancelled ? 'caller-owned' : normal ? state.context.phase : 'paused',
    focus: cancelled ? 'none' : normal ? state.context.focus : 'resume',
    actualStarted: state.status === 'playing',
    watchedToEnd: reason === 'completed' && state.status === 'playing',
  };
  return {
    state: { status: 'returning', sessionId: state.sessionId, exit: copyExit(exit) },
    effects: [{ type: 'return', sessionId: state.sessionId, exit: copyExit(exit) }], issue,
  };
}

function eventType(value: unknown): OpeningEvent['type'] | null {
  switch (value) {
    case 'request': case 'media-ready': case 'tick': case 'skip': case 'abort': case 'cancel': case 'restored': return value;
    default: return null;
  }
}

function cancelReason(value: unknown): value is CancelReason {
  return value === 'menu' || value === 'superseded' || value === 'stop';
}

function abortReason(value: unknown): value is AbortReason {
  return value === 'blur' || value === 'hidden' || value === 'media-error' || value === 'clock-error';
}

export function createOpeningState(): OpeningState {
  return { status: 'idle' };
}

export function reduceOpening(state: OpeningState, event: OpeningEvent): OpeningStep {
  const raw: unknown = event;
  if (!plainRecord(raw)) return unchanged(state, 'invalid-event');
  const type = eventType(own(raw, 'type'));
  if (type === null) return unchanged(state, 'invalid-event');
  if (type === 'request') {
    if (state.status !== 'idle') return unchanged(state, 'busy');
    const sessionId = own(raw, 'sessionId'), context = contextValue(own(raw, 'context'));
    const requestedAtMs = own(raw, 'requestedAtMs'), nowMs = own(raw, 'nowMs');
    if (!token(sessionId) || !context || !finite(requestedAtMs) || !finite(nowMs)
      || requestedAtMs > nowMs || nowMs - requestedAtMs > 5000) return unchanged(state, 'invalid-request');
    const validated = validateOpeningPlan(own(raw, 'plan'));
    if (!validated.ok) return unchanged(state, 'invalid-plan');
    return {
      state: { status: 'preparing', sessionId, context, plan: validated.plan, requestedAtMs, lastNowMs: nowMs },
      effects: [{ type: 'prepare-media', sessionId }], issue: null,
    };
  }
  const sessionId = own(raw, 'sessionId');
  if (!token(sessionId)) return unchanged(state, 'invalid-event');
  if (state.status === 'idle') return unchanged(state, 'stale');
  if (sessionId !== state.sessionId) return unchanged(state, 'stale');
  if (state.status === 'returning') return type === 'restored'
    ? { state: { status: 'idle' }, effects: [], issue: null } : unchanged(state, null);
  if (state.status === 'playing' && type === 'media-ready') return unchanged(state, null);
  if (type === 'restored') return unchanged(state, 'invalid-event');
  const reason = type === 'cancel' || type === 'abort' ? own(raw, 'reason') : undefined;
  if (type === 'cancel') return cancelReason(reason) ? end(state, reason) : unchanged(state, 'invalid-event');
  let explicitAbort: AbortReason | undefined;
  if (type === 'abort') {
    if (!abortReason(reason)) return unchanged(state, 'invalid-event');
    explicitAbort = reason;
  }
  const nowMs = own(raw, 'nowMs');
  if (!finite(nowMs) || nowMs < state.lastNowMs) return end(state, 'clock-error', 'invalid-event');
  let elapsedSeconds = 0;
  if (type === 'tick') {
    const media = own(raw, 'mediaElapsedSeconds');
    if (state.status === 'preparing') {
      if (media !== null) return end(state, 'clock-error', 'invalid-event');
    } else {
      if (!finite(media) || media < 0 || media < state.elapsedSeconds) return end(state, 'clock-error', 'invalid-event');
      elapsedSeconds = media;
    }
  }
  if (explicitAbort !== undefined) return end(state, explicitAbort);
  if (type === 'skip') return end(state, 'skipped');
  const age = nowMs - state.requestedAtMs;
  if (age > 30000) return end(state, 'start-budget-exceeded');
  if (state.status === 'preparing' && (type === 'tick' ? age >= 5000 : age > 5000)) return end(state, 'prepare-timeout');
  if (nowMs - state.lastNowMs > 1000) return end(state, 'frame-gap');
  if (type === 'media-ready') return {
    state: { status: 'playing', ...copyFields(state), lastNowMs: nowMs, elapsedSeconds: 0 },
    effects: [{ type: 'started', sessionId }], issue: null,
  };
  if (state.status === 'preparing') return {
    state: { status: 'preparing', ...copyFields(state), lastNowMs: nowMs }, effects: [], issue: null,
  };
  if (elapsedSeconds >= state.plan.durationSeconds) return end(state, 'completed');
  return {
    state: { status: 'playing', ...copyFields(state), lastNowMs: nowMs, elapsedSeconds }, effects: [], issue: null,
  };
}

export function getOpeningView(state: OpeningState): OpeningView | null {
  if (state.status === 'idle' || state.status === 'returning') return null;
  if (state.status === 'preparing') return { sessionId: state.sessionId, shotId: 'A', shotProgress: 0, cueId: null };
  const elapsed = state.elapsedSeconds, shots = state.plan.shots;
  const shot = elapsed < shots[0].endSeconds ? shots[0] : elapsed < shots[1].endSeconds ? shots[1] : shots[2];
  let cueId: OpeningCueId | null = null;
  for (const cue of state.plan.cues) {
    if (elapsed >= cue.startSeconds && elapsed < cue.endSeconds) { cueId = cue.id; break; }
  }
  return { sessionId: state.sessionId, shotId: shot.id, shotProgress: (elapsed - shot.startSeconds) / (shot.endSeconds - shot.startSeconds), cueId };
}

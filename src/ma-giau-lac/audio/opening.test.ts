import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameAudio } from '../contracts';
import { createAudio } from './index';
import { createOpeningMedia, type ApprovedOpeningBundle, type OpeningBridge, type OpeningMediaController } from './opening';

const fixture = vi.hoisted(() => ({ bundle: null as unknown }));
vi.mock('./opening-bundle', () => ({ get openingBundle() { return fixture.bundle; } }));

type Fault = { operation: string; at: number };
class Param {
  value = 0;
  constructor(readonly context: Context) {}
  cancelScheduledValues() {}
  setValueAtTime(value: number) { this.context.hit('param'); this.value = value; }
  linearRampToValueAtTime(value: number) { this.value = value; }
}
class Node {
  disconnected = false;
  connections: Node[] = [];
  constructor(readonly context: Context) { context.nodes.push(this); }
  connect(node: Node) { this.context.hit('connect'); this.connections.push(node); return node; }
  disconnect() { this.context.hit('disconnect'); this.disconnected = true; this.connections.length = 0; }
}
class Gain extends Node { readonly gain = new Param(this.context); }
class Filter extends Node { type = ''; readonly frequency = new Param(this.context); readonly Q = new Param(this.context); }
class Compressor extends Node { readonly threshold = new Param(this.context); readonly knee = new Param(this.context); readonly ratio = new Param(this.context); readonly attack = new Param(this.context); readonly release = new Param(this.context); }
class Shaper extends Node { curve: Float32Array | null = null; oversample = 'none'; }
class Panner extends Node {
  panningModel = ''; distanceModel = ''; refDistance = 1; maxDistance = 1; rolloffFactor = 1;
  readonly positionX = new Param(this.context); readonly positionY = new Param(this.context); readonly positionZ = new Param(this.context);
}
class BufferData {
  readonly duration: number;
  readonly numberOfChannels = 1;
  readonly samples: Float32Array;
  constructor(readonly length: number, readonly sampleRate: number, value = .125) { this.duration = length / sampleRate; this.samples = new Float32Array(length).fill(value); }
  getChannelData() { return this.samples; }
}
class Source extends Node {
  buffer: BufferData | null = null; loop = false; started = false; stopped = false; startTime = -1;
  readonly playbackRate = new Param(this.context); readonly detune = new Param(this.context);
  onended: (() => void) | null = null;
  start(at = this.context.currentTime) { this.context.hit('start'); this.started = true; this.startTime = at; this.context.onStart?.(); }
  stop() { this.context.hit('stop'); this.stopped = true; }
}
class Context {
  static instances: Context[] = [];
  readonly nodes: Node[] = []; readonly sources: Source[] = []; readonly gains: Gain[] = [];
  readonly destination = new Node(this);
  readonly counts = new Map<string, number>(); fault?: Fault;
  sampleRate = 8000; currentTime = 12.5; state = 'suspended';
  onStart?: () => void;
  decodeOverride?: (data: ArrayBuffer) => Promise<BufferData>;
  readonly resume = vi.fn(async () => { this.state = 'running'; });
  readonly suspend = vi.fn(async () => { this.state = 'suspended'; });
  readonly close = vi.fn(async () => { this.state = 'closed'; });
  readonly decodeAudioData = vi.fn(async (data: ArrayBuffer) => {
    this.hit('decode');
    if (this.decodeOverride) return this.decodeOverride(data);
    const frames = new DataView(data).getUint32(40, true) / 4;
    return new BufferData(Math.round(frames * this.sampleRate / 48000), this.sampleRate);
  });
  constructor() { Context.instances.push(this); }
  hit(operation: string) {
    const at = (this.counts.get(operation) ?? 0) + 1; this.counts.set(operation, at);
    if (this.fault?.operation === operation && this.fault.at === at) { this.fault = undefined; throw new Error(operation); }
  }
  fail(operation: string, offset = 1) { this.fault = { operation, at: (this.counts.get(operation) ?? 0) + offset }; }
  createGain() { this.hit('gain'); const node = new Gain(this); this.gains.push(node); return node; }
  createBufferSource() { this.hit('source'); const node = new Source(this); this.sources.push(node); return node; }
  createBiquadFilter() { return new Filter(this); }
  createDynamicsCompressor() { return new Compressor(this); }
  createWaveShaper() { return new Shaper(this); }
  createPanner() { return new Panner(this); }
  createBuffer(_channels: number, length: number, rate: number) { return new BufferData(length, rate, 0); }
}
function deferred<T>() { let resolve!: (value: T) => void, reject!: (reason: Error) => void; const promise = new Promise<T>((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; }
function wav(frames = 4800) {
  const data = new ArrayBuffer(44 + frames * 4), v = new DataView(data), bytes = new Uint8Array(data);
  for (const [at, text] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']] as const) for (let i = 0; i < text.length; i++) bytes[at + i] = text.charCodeAt(i);
  v.setUint32(4, data.byteLength - 8, true); v.setUint32(16, 16, true); v.setUint16(20, 3, true); v.setUint16(22, 1, true);
  v.setUint32(24, 48000, true); v.setUint32(28, 192000, true); v.setUint16(32, 4, true); v.setUint16(34, 32, true); v.setUint32(40, frames * 4, true);
  for (let i = 0; i < frames; i++) v.setFloat32(44 + i * 4, .125, true);
  return data;
}
function clip(id: 'an-a' | 'an-b' | 'child-count' | 'an-c', data = wav()) {
  return { id, frames: new DataView(data).getUint32(40, true) / 4, base64: Buffer.from(data).toString('base64'), byteLength: data.byteLength, sha256: createHash('sha256').update(new Uint8Array(data)).digest('hex') };
}
function bundle(): ApprovedOpeningBundle {
  return { version: 'cs1-audio-v1', approvalRef: 'unit-fixture-only', timeline: { durationSeconds: 20, cues: [
    { id: 'cs-text-01-opening-a', startSeconds: 1, endSeconds: 1.1 },
    { id: 'cs-text-01-opening-b', startSeconds: 4, endSeconds: 4.1 },
    { id: 'cs-text-01-a', startSeconds: 10, endSeconds: 10.1 },
  ], child: { startSeconds: 8, endSeconds: 8.1 } }, clips: [clip('an-a'), clip('an-b'), clip('child-count'), clip('an-c')] };
}
let wallNowMs = 100000;
const controllers: OpeningMediaController[] = [], sounds: GameAudio[] = [];
function setup() {
  fixture.bundle = bundle();
  const context = new Context(); context.state = 'running';
  const flags = { paused: false, ready: true, generation: 1 };
  const bridge: OpeningBridge = {
    start: vi.fn(() => Promise.resolve()),
    graph: () => ({ context: context as unknown as AudioContext, generation: flags.generation, input: context.destination as unknown as AudioNode, ready: flags.ready }),
    paused: () => flags.paused,
    pauseForPreparation: vi.fn(() => { flags.paused = true; }), retireLegacy: vi.fn(),
  };
  const controller = createOpeningMedia(bridge); controllers.push(controller);
  return { context, flags, bridge, controller, api: controller.api };
}
async function ready(s: ReturnType<typeof setup>, token = 'a', requestedAtMs = wallNowMs) {
  expect(await s.api.prepare(token, requestedAtMs)).toEqual({ status: 'ready' });
  s.flags.paused = false;
}
async function flush() { for (let i = 0; i < 30; i++) await Promise.resolve(); }
function retired(source: Source) { expect(source.disconnected).toBe(true); expect(source.buffer).toBeNull(); expect(source.onended).toBeNull(); }

beforeEach(() => {
  vi.useFakeTimers(); Context.instances = []; fixture.bundle = null; wallNowMs = 100000;
  vi.spyOn(performance, 'now').mockImplementation(() => wallNowMs);
  vi.stubGlobal('AudioContext', Context);
  vi.stubGlobal('crypto', { subtle: { digest: vi.fn(async (_name: string, data: ArrayBuffer) => Uint8Array.from(createHash('sha256').update(new Uint8Array(data)).digest()).buffer) } });
});
afterEach(() => { for (const x of controllers.splice(0)) x.dispose(); for (const x of sounds.splice(0)) x.dispose(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('CS1 bounded local media mechanism, fixture audio only', () => {
  it('keeps the real null bundle unavailable without context, timer or resources', async () => {
    const sound = createAudio(); sounds.push(sound);
    expect(sound.opening?.getTimeline()).toBeNull();
    expect(await sound.opening!.prepare('a', wallNowMs)).toEqual({ status: 'unavailable' });
    expect(Context.instances).toHaveLength(0); expect(vi.getTimerCount()).toBe(0);
  });
  it('returns an owned exact three-cue timeline without readiness or audio work', () => {
    const s = setup(), one = s.api.getTimeline()!, two = s.api.getTimeline()!;
    expect(one).toEqual(two); expect(one).not.toBe(two); expect(one.cues[0]).not.toBe(two.cues[0]);
    (one.cues[0] as { startSeconds: number }).startSeconds = 19;
    expect(s.api.getTimeline()!.cues[0].startSeconds).toBe(1); expect(s.bridge.start).not.toHaveBeenCalled();
    expect(s.api.sample('a')).toBeNull();
  });
  it.each([
    ['duration-short', (b: any) => { b.timeline.durationSeconds = 19.999; }],
    ['duration-long', (b: any) => { b.timeline.durationSeconds = 25.001; }],
    ['future-cue', (b: any) => { b.timeline.cues[0].id = 'cs-text-04-a'; }],
    ['missing-cue', (b: any) => { b.timeline.cues.pop(); }],
    ['wrong-clip', (b: any) => { b.clips[2].id = 'an-a'; }],
    ['missing-clip', (b: any) => { b.clips.pop(); }],
    ['first-lead', (b: any) => { b.timeline.cues[0].startSeconds = .049; b.timeline.cues[0].endSeconds = .149; }],
    ['overlap', (b: any) => { b.timeline.child.startSeconds = 4; b.timeline.child.endSeconds = 4.1; }],
    ['child-silence', (b: any) => { b.timeline.cues[2].startSeconds = 8.1; b.timeline.cues[2].endSeconds = 8.2; }],
    ['bad-base64', (b: any) => { b.clips[0].base64 = '*'.repeat(b.clips[0].base64.length); }],
    ['byte-cap', (b: any) => { b.clips[0].byteLength = 1024 * 1024 + 1; }],
    ['frame-mismatch', (b: any) => { b.clips[0].frames++; b.clips[0].frames++; }],
  ] as const)('rejects trusted-bundle metadata defect %s', async (_name, mutate) => {
    const b = JSON.parse(JSON.stringify(bundle())); mutate(b); fixture.bundle = b;
    const s = setup(); fixture.bundle = b;
    const c = createOpeningMedia(s.bridge); controllers.push(c);
    expect(c.api.getTimeline()).toBeNull(); expect(await c.api.prepare('a', wallNowMs)).toEqual({ status: 'unavailable' }); expect(s.bridge.start).not.toHaveBeenCalled();
  });
  it('calls resume/start within the gesture stack and waits for actual running readiness', async () => {
    const s = setup(), d = deferred<void>(); vi.mocked(s.bridge.start).mockReturnValue(d.promise); s.context.state = 'suspended';
    const p = s.api.prepare('a', wallNowMs); expect(s.bridge.start).toHaveBeenCalledTimes(1); expect(s.context.decodeAudioData).not.toHaveBeenCalled();
    d.resolve(); expect(await p).toEqual({ status: 'error', reason: 'media-error' }); expect(s.context.decodeAudioData).not.toHaveBeenCalled();
  });
  it('deduplicates matching prepares without renewing deadline or allocating a second pipeline', async () => {
    const s = setup(), d = deferred<void>(); vi.mocked(s.bridge.start).mockReturnValue(d.promise);
    const a = s.api.prepare('a', wallNowMs), duplicate = s.api.prepare('a', wallNowMs + 1);
    expect(s.bridge.start).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(1);
    expect(await s.api.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' });
    d.resolve(); expect(await a).toEqual({ status: 'ready' }); expect(await duplicate).toEqual({ status: 'ready' }); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(4);
  });
  it('keeps an unresolved native slot after logical cancellation, with immediate no-work busy recovery', async () => {
    const s = setup(), d = deferred<BufferData>(); s.context.decodeOverride = () => d.promise;
    const a = s.api.prepare('a', wallNowMs); await flush(); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(1);
    s.api.cancel('a'); expect(await a).toEqual({ status: 'cancelled' }); expect(s.controller.holds()).toBe(false); expect(vi.getTimerCount()).toBe(0);
    const starts = vi.mocked(s.bridge.start).mock.calls.length;
    expect(await s.api.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' }); expect(s.bridge.start).toHaveBeenCalledTimes(starts);
    s.context.decodeOverride = undefined; d.resolve(new BufferData(800, 8000)); await flush();
    expect(s.api.sample('a')).toBeNull(); expect(s.flags.paused).toBe(true);
    await ready(s, 'c'); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(5); expect(s.api.arm('c')).toEqual({ status: 'started' });
  });
  it('times out the public result while the native resume promise remains unresolved', async () => {
    const s = setup(), d = deferred<void>(); vi.mocked(s.bridge.start).mockReturnValue(d.promise);
    const p = s.api.prepare('a', wallNowMs); wallNowMs += 5000; await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toEqual({ status: 'timeout' }); expect(await s.api.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' });
    expect(s.bridge.start).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0); expect(s.context.sources).toHaveLength(0);
    d.resolve(); await flush(); expect(s.api.sample('a')).toBeNull();
  });
  it.each([4999, 5000] as const)('accepts readiness processed before timeout at gesture age %sms', async age => {
    const s = setup(); wallNowMs += age; await ready(s, 'a', 100000); expect(s.api.arm('a')).toEqual({ status: 'started' });
  });
  it('rejects already-expired input without start and never substitutes audio time for wall time', async () => {
    const s = setup(); wallNowMs += 5000.001;
    expect(await s.api.prepare('a', 100000)).toEqual({ status: 'timeout' }); expect(s.bridge.start).not.toHaveBeenCalled();
    expect(await s.api.prepare('a', wallNowMs + 1)).toEqual({ status: 'error', reason: 'clock-error' });
  });
  it('invalidates backward wall time after a pending resume', async () => {
    const s = setup(), d = deferred<void>(); vi.mocked(s.bridge.start).mockReturnValue(d.promise); const p = s.api.prepare('a', wallNowMs);
    wallNowMs--; d.resolve(); expect(await p).toEqual({ status: 'error', reason: 'clock-error' });
  });
  it('hashes all four encoded clips and decodes at the actual context rate before ready', async () => {
    const s = setup(); await ready(s); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(4);
    expect(globalThis.crypto.subtle.digest).toHaveBeenCalledTimes(4); expect(s.api.sample('a')).toBeNull();
    expect(s.api.arm('a')).toEqual({ status: 'started' }); expect(s.context.sources.map(x => x.startTime)).toEqual([13.5, 16.5, 20.5, 22.5]);
    expect(s.context.sources.every(x => x.playbackRate.value === 1 && x.detune.value === 0 && !x.loop)).toBe(true);
  });
  it('keeps wall milliseconds separate from audio seconds and samples without wall-clock substitution', async () => {
    const s = setup(); await ready(s); expect(s.api.arm('a').status).toBe('started');
    s.context.currentTime = 13; wallNowMs = NaN;
    expect(s.api.sample('a')).toEqual({ status: 'playing', elapsedSeconds: .5, childActive: false });
  });
  it('projects the real scheduled child event at half-open audio boundaries', async () => {
    const s = setup(); await ready(s); s.api.arm('a');
    s.context.currentTime = 20.499; expect(s.api.sample('a')?.status).toBe('playing'); expect(s.api.sample('a')).toMatchObject({ childActive: false });
    s.context.currentTime = 20.5; expect(s.api.sample('a')).toMatchObject({ childActive: true });
    s.context.currentTime = 20.6; expect(s.api.sample('a')).toMatchObject({ childActive: false });
    s.api.cancel('a'); expect(s.api.sample('a')).toBeNull();
  });
  it.each(['suspended', 'closed', 'backward', 'NaN', 'graph', 'bed'] as const)('fails safely on active clock failure %s', async kind => {
    const s = setup(); await ready(s); s.api.arm('a');
    if (kind === 'suspended' || kind === 'closed') s.context.state = kind;
    if (kind === 'backward') s.context.currentTime--;
    if (kind === 'NaN') s.context.currentTime = NaN;
    if (kind === 'graph') s.flags.generation++;
    if (kind === 'bed') s.flags.ready = false;
    expect(s.api.sample('a')).toEqual({ status: 'error', reason: kind === 'bed' ? 'media-error' : 'clock-error' }); s.context.sources.forEach(retired); expect(vi.getTimerCount()).toBe(0);
  });
  it('completes only by the full media clock and keeps duplicate arm idempotent', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); const count = s.context.sources.length;
    expect(s.api.arm('a')).toEqual({ status: 'started' }); expect(s.context.sources).toHaveLength(count);
    s.context.currentTime = 32.5; expect(s.api.sample('a')).toEqual({ status: 'ended', elapsedSeconds: 20, childActive: false }); s.context.sources.forEach(retired);
    expect(s.api.arm('a')).toEqual({ status: 'started' }); expect(s.context.sources).toHaveLength(count);
  });
  it('reuses only a complete same-graph cache and drops it on graph invalidation', async () => {
    const s = setup(); await ready(s); s.api.cancel('a'); await ready(s, 'b'); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(4);
    s.controller.invalidate(); s.flags.generation++; await ready(s, 'c'); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(8);
  });
  it('cleans natural-end callbacks and ignores saved stale handlers after cancellation', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); const saved = s.context.sources.map(x => x.onended!);
    s.context.currentTime = 13.6; s.context.sources[0]!.onended!(); retired(s.context.sources[0]!);
    s.api.cancel('a'); saved.forEach(fn => fn()); expect(s.api.sample('a')).toBeNull(); s.context.sources.forEach(retired);
  });
  it('treats an unexpected early source end as a media error', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); s.context.sources[0]!.onended!();
    expect(s.api.sample('a')).toEqual({ status: 'error', reason: 'media-error' }); s.context.sources.forEach(retired);
  });
  it.each([['gain', 1], ['source', 1], ['source', 2], ['source', 3], ['source', 4], ['connect', 1], ['connect', 3], ['connect', 5], ['start', 1], ['start', 2], ['start', 3], ['start', 4], ['param', 1]] as const)('rolls back local arm fault %s/%s before opening gain', async (operation, at) => {
    const s = setup(); await ready(s); s.context.fail(operation, at); expect(s.api.arm('a').status).toBe('error');
    s.context.sources.forEach(retired); expect(s.context.gains.every(x => x.disconnected && x.gain.value === 0)).toBe(true);
    expect(s.api.sample('a')).toEqual({ status: 'error', reason: 'media-error' }); expect(vi.getTimerCount()).toBe(0);
  });
  it('rejects a missed local lead while gain is still zero, without rearming', async () => {
    const s = setup(); await ready(s); s.context.onStart = () => { s.context.currentTime += 2; };
    expect(s.api.arm('a').status).toBe('error'); expect(s.context.gains.every(x => x.gain.value === 0)).toBe(true); s.context.sources.forEach(retired);
  });
  it('contains stop/disconnect failures while continuing cleanup and making disposal idempotent', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); s.context.fail('stop'); expect(() => s.api.cancel('a')).not.toThrow();
    s.context.sources.forEach(retired); s.controller.dispose(); s.controller.dispose(); expect(s.api.getTimeline()).toBeNull(); expect(await s.api.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' });
  });
  it('does not cancel preparing solely because its output policy is paused', async () => {
    const s = setup(), d = deferred<void>(); vi.mocked(s.bridge.start).mockReturnValue(d.promise); const p = s.api.prepare('a', wallNowMs);
    s.controller.cancelArmedOrPlaying(); expect(s.controller.holds()).toBe(true); d.resolve(); expect(await p).toEqual({ status: 'ready' });
    expect(s.api.arm('a')).toEqual({ status: 'not-ready' }); s.flags.paused = false; s.api.arm('a'); s.controller.cancelArmedOrPlaying(); s.context.sources.forEach(retired);
  });
  it('retires 16 legacy groups before four media, keeps three bed loops and does not stop clocks for mute', async () => {
    fixture.bundle = bundle(); const sound = createAudio(); sounds.push(sound); await sound.start(); const ctx = Context.instances.at(-1)!;
    const bedCount = ctx.sources.filter(x => !x.disconnected).length;
    for (let i = 0; i < 14; i++) sound.cue('footstep'); sound.cue('map-found'); sound.cue('torch-toggle');
    expect(ctx.sources.length).toBeGreaterThan(bedCount);
    expect(await sound.opening!.prepare('a', wallNowMs)).toEqual({ status: 'ready' });
    expect(ctx.sources.filter(x => !x.disconnected)).toHaveLength(0);
    sound.cue('interact'); expect(ctx.sources.filter(x => !x.disconnected)).toHaveLength(0);
    sound.setPaused(false); expect(sound.opening!.arm('a')).toEqual({ status: 'started' }); expect(ctx.sources.filter(x => !x.disconnected)).toHaveLength(4);
    sound.setVolume(0, true); ctx.currentTime += .5; expect(sound.opening!.sample('a')).toMatchObject({ elapsedSeconds: .5, childActive: false }); expect(ctx.suspend).not.toHaveBeenCalled();
    sound.setPaused(true); expect(ctx.sources.filter(x => !x.disconnected)).toHaveLength(0); expect(sound.opening!.sample('a')).toBeNull();
  });

  it.each(['checksum', 'RIFF', 'format', 'channels', 'rate', 'data-size', 'NaN', 'Infinity', 'full-scale'] as const)('rejects actual encoded corruption %s before scheduling and stops the remaining decode batch', async defect => {
    const s = setup(), b = JSON.parse(JSON.stringify(bundle()));
    if (defect === 'checksum') b.clips[0].sha256 = '0'.repeat(64);
    else {
      const data = wav(), view = new DataView(data);
      if (defect === 'RIFF') view.setUint8(0, 0);
      if (defect === 'format') view.setUint16(20, 1, true);
      if (defect === 'channels') view.setUint16(22, 2, true);
      if (defect === 'rate') view.setUint32(24, 44100, true);
      if (defect === 'data-size') view.setUint32(40, 4, true);
      if (defect === 'NaN') view.setFloat32(44, NaN, true);
      if (defect === 'Infinity') view.setFloat32(44, Infinity, true);
      if (defect === 'full-scale') view.setFloat32(44, 1, true);
      b.clips[0] = { ...clip('an-a', data), frames: 4800 };
    }
    fixture.bundle = b; const c = createOpeningMedia(s.bridge); controllers.push(c);
    expect(await c.api.prepare('bad', wallNowMs)).toEqual({ status: 'error', reason: 'media-error' });
    expect(s.context.decodeAudioData).not.toHaveBeenCalled(); expect(s.context.sources).toHaveLength(0); expect(vi.getTimerCount()).toBe(0);
  });
  it.each(['reject', 'channels', 'rate', 'duration', 'NaN', 'full-scale'] as const)('rejects actual decoded failure %s with no partial ready cache', async defect => {
    const s = setup();
    s.context.decodeOverride = async () => {
      if (defect === 'reject') throw new Error('device decode');
      const data = new BufferData(defect === 'duration' ? 797 : 800, 8000);
      if (defect === 'channels') Object.defineProperty(data, 'numberOfChannels', { value: 2 });
      if (defect === 'rate') Object.defineProperty(data, 'sampleRate', { value: 44100 });
      if (defect === 'NaN') data.samples[0] = NaN;
      if (defect === 'full-scale') data.samples[0] = -1;
      return data;
    };
    expect(await s.api.prepare('a', wallNowMs)).toEqual({ status: 'error', reason: 'media-error' }); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(1);
    s.context.decodeOverride = undefined; await ready(s, 'b'); expect(s.context.decodeAudioData).toHaveBeenCalledTimes(5);
  });
  it.each(['atob', 'crypto'] as const)('reports unsupported %s without touching start or a native pipeline', async api => {
    const s = setup(); vi.stubGlobal(api, undefined);
    expect(await s.api.prepare('a', wallNowMs)).toEqual({ status: 'unavailable' }); expect(s.bridge.start).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
  it('preserves timeout if the wall deadline expires during local arm setup', async () => {
    const s = setup(); await ready(s); s.context.onStart = () => { wallNowMs += 2000; };
    expect(s.api.arm('a')).toEqual({ status: 'timeout' }); s.context.sources.forEach(retired); expect(s.context.gains.every(x => x.gain.value === 0)).toBe(true);
  });
  it.each([NaN, -1] as const)('reports invalid audio epoch %s as clock-error and retires all unscheduled nodes', async epoch => {
    const s = setup(); await ready(s); s.context.currentTime = epoch;
    expect(s.api.arm('a')).toEqual({ status: 'error', reason: 'clock-error' }); s.context.sources.forEach(retired);
  });
  it('disposes pending native work logically without later cache, timer, ready or resources', async () => {
    const s = setup(), d = deferred<BufferData>(); s.context.decodeOverride = () => d.promise; const p = s.api.prepare('a', wallNowMs); await flush();
    s.controller.dispose(); expect(await p).toEqual({ status: 'cancelled' }); expect(vi.getTimerCount()).toBe(0);
    d.resolve(new BufferData(800, 8000)); await flush();
    expect(s.api.getTimeline()).toBeNull(); expect(await s.api.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' }); expect(s.context.sources).toHaveLength(0);
  });
  it('keeps stale cancel and late callbacks from changing the replacement owner or epoch', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); const late = s.context.sources.map(x => x.onended!); s.api.cancel('a');
    await ready(s, 'b'); s.api.arm('b'); s.api.cancel('a'); late.forEach(fn => fn());
    expect(s.api.arm('a')).toEqual({ status: 'stale' }); expect(s.api.sample('a')).toBeNull(); expect(s.api.sample('b')).toMatchObject({ status: 'playing', elapsedSeconds: 0 });
  });
  it('continues cleaning the other sources and disconnects the gain if one disconnect throws', async () => {
    const s = setup(); await ready(s); s.api.arm('a'); s.context.fail('disconnect'); s.api.cancel('a');
    expect(s.context.sources.every(x => x.buffer === null && x.onended === null)).toBe(true);
    s.context.sources.slice(1).forEach(retired); expect(s.context.gains.every(x => x.disconnected && x.gain.value === 0)).toBe(true);
  });
  it('permits legacy cues after logical cancel even while the single native decode slot is hung', async () => {
    fixture.bundle = bundle(); const sound = createAudio(); sounds.push(sound); await sound.start(); const ctx = Context.instances.at(-1)!, d = deferred<BufferData>();
    ctx.decodeOverride = () => d.promise; const p = sound.opening!.prepare('a', wallNowMs); await flush(); sound.opening!.cancel('a'); expect(await p).toEqual({ status: 'cancelled' });
    sound.setPaused(false); const before = ctx.sources.length; sound.cue('footstep'); expect(ctx.sources).toHaveLength(before + 1);
    expect(await sound.opening!.prepare('b', wallNowMs)).toEqual({ status: 'unavailable' }); expect(ctx.sources).toHaveLength(before + 1); expect(ctx.decodeAudioData).toHaveBeenCalledTimes(1);
    sound.dispose(); d.resolve(new BufferData(800, 8000)); await flush(); expect(ctx.state).toBe('closed');
  });

  it.each([798, 799, 800, 801, 802])('accepts decoded resampling length %s within the approved two-sample tolerance', async frames => {
    const s = setup(); s.context.decodeOverride = async () => new BufferData(frames, 8000);
    await ready(s); expect(s.api.arm('a')).toEqual({ status: 'started' });
  });

  it('retains the matching media error when an actual output setter fault clears the shared graph', async () => {
    fixture.bundle = bundle(); const sound = createAudio(); sounds.push(sound);
    expect(await sound.opening!.prepare('a', wallNowMs)).toEqual({ status: 'ready' }); sound.setPaused(false); sound.opening!.arm('a');
    const ctx = Context.instances.at(-1)!, output = ctx.gains[0]!;
    vi.spyOn(output.gain, 'value', 'set').mockImplementation(() => { throw new Error('output device'); });
    sound.setVolume(.8, false);
    expect(sound.opening!.sample('a')).toEqual({ status: 'error', reason: 'media-error' });
    expect(ctx.state).toBe('closed'); expect(ctx.sources.every(x => x.buffer === null && x.onended === null)).toBe(true);
    sound.dispose(); expect(sound.opening!.sample('a')).toBeNull();
  });

  it('whitelists exact cue and child keys when trusted fixture windows carry extra scalar and nested data', () => {
    const s = setup(), raw = bundle();
    for (const [i, cue] of raw.timeline.cues.entries()) Object.assign(cue, { extraScalar: `cue-${i}`, extraNested: { value: i + 1 } });
    Object.assign(raw.timeline.child, { extraScalar: 'child', extraNested: { value: 4 } });
    fixture.bundle = raw;
    const c = createOpeningMedia(s.bridge); controllers.push(c);
    const first = c.api.getTimeline()!;
    expect(Object.keys(first).sort()).toEqual(['child', 'cues', 'durationSeconds']);
    for (const [i, cue] of first.cues.entries()) {
      expect(Object.keys(cue).sort()).toEqual(['endSeconds', 'id', 'startSeconds']);
      expect(cue).toEqual(bundle().timeline.cues[i]);
    }
    expect(Object.keys(first.child).sort()).toEqual(['endSeconds', 'startSeconds']);
    expect(first.child).toEqual(bundle().timeline.child);
    expect(s.bridge.start).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });

  it('isolates returned timeline mutations from fixture extras and all subsequent public reads', () => {
    const s = setup(), raw = bundle();
    for (const [i, cue] of raw.timeline.cues.entries()) Object.assign(cue, { extraScalar: `cue-${i}`, extraNested: { value: i + 1 } });
    Object.assign(raw.timeline.child, { extraScalar: 'child', extraNested: { value: 4 } });
    const original = createHash('sha256').update(JSON.stringify(raw)).digest('hex');
    fixture.bundle = raw;
    const c = createOpeningMedia(s.bridge); controllers.push(c);
    type MutableWindow = { startSeconds: number; endSeconds: number; id?: string; extraScalar?: string; extraNested?: { value: number } };
    const first = c.api.getTimeline()!;
    for (const cue of first.cues) {
      const mutable = cue as unknown as MutableWindow;
      if (mutable.extraNested) mutable.extraNested.value = 999;
      mutable.id = 'foreign-cue'; mutable.startSeconds = 19; mutable.endSeconds = 20;
      mutable.extraScalar = 'changed-return'; mutable.extraNested = { value: 888 };
    }
    const child = first.child as unknown as MutableWindow;
    if (child.extraNested) child.extraNested.value = 999;
    child.startSeconds = 0; child.endSeconds = 1; child.extraScalar = 'changed-child'; child.extraNested = { value: 888 };
    (first as { durationSeconds: number }).durationSeconds = 25;
    expect(createHash('sha256').update(JSON.stringify(raw)).digest('hex')).toBe(original);
    const later = c.api.getTimeline()!;
    expect(later).toEqual(bundle().timeline);
    expect(later).not.toBe(first); expect(later.cues).not.toBe(first.cues); expect(later.child).not.toBe(first.child);
    for (let i = 0; i < 3; i++) expect(later.cues[i]).not.toBe(first.cues[i]);
  });
});

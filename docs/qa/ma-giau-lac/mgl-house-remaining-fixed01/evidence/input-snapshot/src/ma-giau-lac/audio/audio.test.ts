import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioCueId, GameAudio } from '../contracts';
import { createAudio } from './index';

const openingProbe = vi.hoisted(() => ({ armed: false, cancellations: 0 }));
vi.mock('./opening', async importOriginal => {
  const actual = await importOriginal<typeof import('./opening')>();
  return { ...actual, createOpeningMedia: (...args: Parameters<typeof actual.createOpeningMedia>) => {
    const controller = actual.createOpeningMedia(...args);
    return { ...controller, cancelArmedOrPlaying() {
      if (openingProbe.armed) { openingProbe.armed = false; openingProbe.cancellations++; }
      controller.cancelArmedOrPlaying();
    } };
  } };
});

type ParamEvent = { method: 'set' | 'linear'; value: number; time: number };
type Fault = { operation: string; at: number };

class FakeParam {
  private initial = 0;
  private events: ParamEvent[] = [];
  readonly history: (ParamEvent | { method: 'cancel'; time: number })[] = [];
  constructor(readonly context: FakeContext) {}
  get value() { return this.at(this.context.currentTime); }
  set value(value: number) { this.initial = value; }
  at(time: number): number {
    let previous = { value: this.initial, time: 0 };
    for (const event of [...this.events].sort((a, b) => a.time - b.time)) {
      if (event.time > time) {
        if (event.method === 'linear' && event.time > previous.time) {
          return previous.value + (event.value - previous.value) * Math.max(0, (time - previous.time) / (event.time - previous.time));
        }
        return previous.value;
      }
      previous = event;
    }
    return previous.value;
  }
  setValueAtTime(value: number, time: number) {
    this.context.hit('setValueAtTime');
    const event: ParamEvent = { method: 'set', value, time };
    this.events.push(event); this.history.push(event);
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.context.hit('linearRampToValueAtTime');
    const event: ParamEvent = { method: 'linear', value, time };
    this.events.push(event); this.history.push(event);
  }
  cancelScheduledValues(time: number) {
    this.context.hit('cancelScheduledValues');
    this.events = this.events.filter(event => event.time < time);
    this.history.push({ method: 'cancel', time });
  }
}

class FakeNode {
  readonly connections: FakeNode[] = [];
  disconnected = false;
  constructor(readonly context: FakeContext, readonly kind: string) { context.nodes.push(this); }
  connect(node: FakeNode) {
    this.context.hit('connect');
    this.connections.push(node); this.disconnected = false;
    return node;
  }
  disconnect() {
    this.context.hit('disconnect');
    this.connections.length = 0; this.disconnected = true;
  }
}

class FakeGain extends FakeNode {
  readonly gain = new FakeParam(this.context);
  constructor(context: FakeContext) { super(context, 'gain'); }
}
class FakeFilter extends FakeNode {
  type: BiquadFilterType = 'lowpass';
  readonly frequency = new FakeParam(this.context);
  readonly Q = new FakeParam(this.context);
  constructor(context: FakeContext) { super(context, 'filter'); }
}
class FakeCompressor extends FakeNode {
  readonly threshold = new FakeParam(this.context);
  readonly knee = new FakeParam(this.context);
  readonly ratio = new FakeParam(this.context);
  readonly attack = new FakeParam(this.context);
  readonly release = new FakeParam(this.context);
  constructor(context: FakeContext) { super(context, 'compressor'); }
}
class FakeShaper extends FakeNode {
  curve: Float32Array | null = null;
  oversample: OverSampleType = 'none';
  constructor(context: FakeContext) { super(context, 'shaper'); }
}
class FakePanner extends FakeNode {
  panningModel: PanningModelType = 'equalpower';
  distanceModel: DistanceModelType = 'inverse';
  refDistance = 1;
  maxDistance = 1;
  rolloffFactor = 1;
  readonly positionX = new FakeParam(this.context);
  readonly positionY = new FakeParam(this.context);
  readonly positionZ = new FakeParam(this.context);
  constructor(context: FakeContext) { super(context, 'panner'); }
}
class FakeBuffer {
  readonly samples: Float32Array;
  readonly duration: number;
  constructor(readonly length: number, readonly sampleRate: number) {
    this.samples = new Float32Array(length); this.duration = length / sampleRate;
  }
  getChannelData() { return this.samples; }
}
class FakeSource extends FakeNode {
  buffer: FakeBuffer | null = null;
  loop = false;
  started = false;
  stopped = false;
  finished = false;
  startTime = 0;
  readonly stopTimes: number[] = [];
  onended: (() => void) | null = null;
  constructor(context: FakeContext) { super(context, 'source'); }
  start(time = this.context.currentTime) {
    this.started = true; this.startTime = time;
    this.context.hit('start');
  }
  stop(time = this.context.currentTime) {
    this.stopTimes.push(time);
    this.context.hit('stop');
    if (time <= this.context.currentTime) this.stopped = true;
  }
  endNaturally() {
    if (this.finished) return;
    this.finished = true;
    this.onended?.();
  }
}

class FakeContext {
  static instances: FakeContext[] = [];
  static initialFault: Fault | undefined;
  static deferResume = false;
  static rejectResume = false;
  static rate = 8000;
  readonly nodes: FakeNode[] = [];
  readonly gains: FakeGain[] = [];
  readonly filters: FakeFilter[] = [];
  readonly compressors: FakeCompressor[] = [];
  readonly shapers: FakeShaper[] = [];
  readonly panners: FakePanner[] = [];
  readonly sources: FakeSource[] = [];
  readonly buffers: FakeBuffer[] = [];
  readonly destination: FakeNode;
  readonly sampleRate = FakeContext.rate;
  readonly operations = new Map<string, number>();
  readonly faults = new Map<string, number>();
  state: AudioContextState = 'suspended';
  currentTime = 0;
  private resumeCompletion: (() => void) | undefined;
  readonly resume = vi.fn(async () => {
    if (FakeContext.rejectResume) { FakeContext.rejectResume = false; throw new Error('resume unavailable'); }
    if (FakeContext.deferResume) {
      await new Promise<void>(resolve => { this.resumeCompletion = resolve; });
    }
    if (this.state !== 'closed') this.state = 'running';
  });
  readonly suspend = vi.fn(async () => { this.state = 'suspended'; });
  readonly close = vi.fn(async () => { this.state = 'closed'; });
  constructor() {
    this.destination = new FakeNode(this, 'destination');
    if (FakeContext.initialFault) {
      this.faults.set(FakeContext.initialFault.operation, FakeContext.initialFault.at);
      FakeContext.initialFault = undefined;
    }
    FakeContext.instances.push(this);
  }
  hit(operation: string) {
    const count = (this.operations.get(operation) ?? 0) + 1;
    this.operations.set(operation, count);
    if (this.faults.get(operation) === count) {
      this.faults.delete(operation);
      throw new Error(`audio fault: ${operation}`);
    }
  }
  failNext(operation: string, offset = 1) { this.faults.set(operation, (this.operations.get(operation) ?? 0) + offset); }
  completeResume() { this.resumeCompletion?.(); this.resumeCompletion = undefined; }
  advance(seconds: number) {
    this.currentTime += seconds;
    for (const source of this.sources) {
      if (!source.started || source.finished || source.stopped || source.loop || !source.buffer) continue;
      if (this.currentTime >= source.startTime + source.buffer.duration) source.endNaturally();
    }
  }
  createGain() { this.hit('createGain'); const node = new FakeGain(this); this.gains.push(node); return node; }
  createBiquadFilter() { this.hit('createBiquadFilter'); const node = new FakeFilter(this); this.filters.push(node); return node; }
  createDynamicsCompressor() { this.hit('createDynamicsCompressor'); const node = new FakeCompressor(this); this.compressors.push(node); return node; }
  createWaveShaper() { this.hit('createWaveShaper'); const node = new FakeShaper(this); this.shapers.push(node); return node; }
  createPanner() { this.hit('createPanner'); const node = new FakePanner(this); this.panners.push(node); return node; }
  createBufferSource() { this.hit('createBufferSource'); const node = new FakeSource(this); this.sources.push(node); return node; }
  createBuffer(_channels: number, length: number, rate: number) {
    this.hit('createBuffer');
    const buffer = new FakeBuffer(length, rate); this.buffers.push(buffer); return buffer;
  }
}

const sounds: GameAudio[] = [];
function audio(): GameAudio { const sound = createAudio(); sounds.push(sound); return sound; }
function context(): FakeContext { const active = FakeContext.instances.at(-1); expect(active).toBeDefined(); return active!; }
function activeOneShots(ctx: FakeContext) { return ctx.sources.filter(source => source.started && !source.loop && !source.disconnected); }
function activeLoops(ctx: FakeContext) { return ctx.sources.filter(source => source.started && source.loop && !source.disconnected); }
function route(node: FakeNode, destination: FakeNode, seen = new Set<FakeNode>()): FakeNode[] | undefined {
  if (node === destination) return [node];
  if (seen.has(node)) return;
  seen.add(node);
  for (const next of node.connections) {
    const rest = route(next, destination, seen);
    if (rest) return [node, ...rest];
  }
}
function path(source: FakeSource): FakeNode[] {
  const nodes = route(source, source.context.destination);
  expect(nodes, 'each audible source must reach the actual destination').toBeDefined();
  return nodes ?? [];
}
function stages(ctx: FakeContext) {
  const output = ctx.gains.find(node => node.connections.includes(ctx.destination));
  expect(output).toBeDefined();
  const pause = ctx.gains.find(node => node.connections.includes(output!));
  expect(pause).toBeDefined();
  const headroom = ctx.gains.find(node => node.connections.includes(pause!));
  expect(headroom).toBeDefined();
  return { output: output!, pause: pause!, headroom: headroom! };
}
function outputProduct(ctx: FakeContext, time = ctx.currentTime): number {
  const { output, pause, headroom } = stages(ctx);
  return output.gain.at(time) * pause.gain.at(time) * headroom.gain.at(time);
}
function play(sound: GameAudio, ctx: FakeContext, id: AudioCueId, position?: [number, number, number]): FakeSource | undefined {
  const before = ctx.sources.length;
  sound.cue(id, position);
  return ctx.sources.slice(before).find(source => !source.loop);
}
function assertRetired(source: FakeSource) {
  expect(source.disconnected).toBe(true);
  expect(source.connections).toHaveLength(0);
  expect(source.onended).toBeNull();
  expect(source.buffer).toBeNull();
}

beforeEach(() => {
  openingProbe.armed = false; openingProbe.cancellations = 0;
  FakeContext.instances = []; FakeContext.initialFault = undefined;
  FakeContext.deferResume = false; FakeContext.rejectResume = false; FakeContext.rate = 8000;
  vi.stubGlobal('AudioContext', FakeContext);
});
afterEach(() => {
  for (const sound of sounds.splice(0)) sound.dispose();
  vi.unstubAllGlobals();
});

describe('MA GIẤU — LẠC offline soundscape', () => {
  it('waits for explicit start and reuses exactly one committed three-layer bed', async () => {
    const sound = audio();
    for (const id of ['night-ambience', 'footstep', 'engine-stall'] as const) sound.cue(id);
    expect(FakeContext.instances).toHaveLength(0);
    const first = sound.start(), second = sound.start();
    expect(second).toBe(first);
    await first;
    const ctx = context();
    expect(ctx.state).toBe('running');
    expect(activeLoops(ctx)).toHaveLength(3);
    expect(activeLoops(ctx).every(source => source.buffer !== null)).toBe(true);
    await sound.start(); sound.cue('night-ambience');
    expect(FakeContext.instances).toHaveLength(1);
    expect(ctx.sources).toHaveLength(3);
  });

  it('keeps all six cue IDs explicit and leaves the obsolete motor cue silent', async () => {
    const sound = audio(); await sound.start();
    const ctx = context(), before = ctx.sources.length;
    sound.cue('engine-stall', [0, 0, 0]);
    sound.cue('night-ambience');
    sound.cue('foreign-cue' as AudioCueId);
    expect(ctx.sources).toHaveLength(before);
    for (const id of ['footstep', 'interact', 'torch-toggle', 'map-found'] as const) {
      expect(play(sound, ctx, id)?.started).toBe(true);
    }
  });

  it.each(['footstep', 'interact', 'torch-toggle', 'map-found'] as const)('connects cue(%s) when position is completely omitted', async id => {
    const sound = audio(); await sound.start();
    const ctx = context(), before = ctx.sources.length;
    sound.cue(id);
    const source = ctx.sources[before]!;
    expect(source.started).toBe(true);
    expect(path(source).some(node => node.kind === 'panner')).toBe(false);
    expect(path(source)).toContain(stages(ctx).output);
  });

  it.each(['footstep', 'torch-toggle'] as const)('keeps %s centered even when a world position is supplied', async id => {
    const sound = audio(); await sound.start();
    const ctx = context(), before = ctx.panners.length;
    const source = play(sound, ctx, id, [4, 1, -3])!;
    expect(ctx.panners).toHaveLength(before);
    expect(path(source).some(node => node.kind === 'panner')).toBe(false);
  });

  it.each(['interact', 'map-found'] as const)('routes %s through its supplied world position, including the origin', async id => {
    const sound = audio(); await sound.start();
    const ctx = context();
    for (const position of [[4, 1, -3], [0, 0, 0]] as [number, number, number][]) {
      const source = play(sound, ctx, id, position)!;
      const panner = path(source).find(node => node.kind === 'panner') as FakePanner;
      expect(panner).toBeDefined();
      expect([panner.positionX.value, panner.positionY.value, panner.positionZ.value]).toEqual(position);
      expect(panner.panningModel).toBe('HRTF');
      source.endNaturally();
    }
  });

  it('connects invalid positions to the center instead of leaving a silent orphan', async () => {
    const sound = audio(); await sound.start();
    const ctx = context();
    for (const bad of [[NaN, 0, 0], [0, Infinity, 0], [], [1, 2], [1, 2, 3, 4]]) {
      const source = play(sound, ctx, 'interact', bad as [number, number, number])!;
      expect(path(source).some(node => node.kind === 'panner')).toBe(false);
      source.endNaturally();
    }
  });

  it('routes every connected source through protection and all three independent gain stages', async () => {
    const sound = audio(); await sound.start();
    const ctx = context(), gains = stages(ctx);
    for (const id of ['footstep', 'interact', 'torch-toggle', 'map-found'] as const) play(sound, ctx, id, [0, 0, 0]);
    const compressor = ctx.compressors[0]!, shaper = ctx.shapers[0]!;
    expect(ctx.compressors).toHaveLength(1); expect(ctx.shapers).toHaveLength(1);
    expect(compressor.threshold.value).toBe(-20); expect(compressor.ratio.value).toBe(4);
    expect(gains.headroom.gain.value).toBe(.75);
    for (const source of [...activeLoops(ctx), ...activeOneShots(ctx)]) {
      const chain = path(source);
      const indices = [compressor, shaper, gains.headroom, gains.pause, gains.output].map(node => chain.indexOf(node));
      expect(indices.every(index => index >= 0)).toBe(true);
      expect(indices).toEqual([...indices].sort((a, b) => a - b));
    }
    const curve = shaper.curve!;
    expect(curve.length % 2).toBe(1); expect(curve[Math.floor(curve.length / 2)]).toBe(0);
    for (let i = 0; i < curve.length; i++) {
      expect(Number.isFinite(curve[i])).toBe(true);
      expect(curve[i]).toBeCloseTo(-curve[curve.length - i - 1]!, 6);
      if (i > 0) expect(curve[i]!).toBeGreaterThanOrEqual(curve[i - 1]!);
    }
  });

  it('generates finite balanced buffers with quiet wildlife gaps and bounded seams', async () => {
    const sound = audio(); await sound.start();
    const ctx = context(), loops = activeLoops(ctx).map(source => source.buffer!);
    expect(loops.map(buffer => buffer.duration)).toEqual([7, 11, 13]);
    for (const buffer of loops) {
      const samples = buffer.samples;
      let sum = 0, maxDifference = 0, positive = false, negative = false, finite = true;
      for (let i = 0; i < samples.length; i++) {
        const sample = samples[i]!;
        finite &&= Number.isFinite(sample);
        sum += sample; positive ||= sample > 0; negative ||= sample < 0;
        if (i > 0) maxDifference = Math.max(maxDifference, Math.abs(sample - samples[i - 1]!));
      }
      expect(finite && positive && negative).toBe(true);
      expect(Math.abs(sum / samples.length)).toBeLessThan(.001);
      expect(Math.abs(samples[0]! - samples[samples.length - 1]!)).toBeLessThanOrEqual(maxDifference * 1.05);
    }
    expect(loops[1]!.samples.slice(0, 1600).every(value => value === 0)).toBe(true);
    expect(loops[2]!.samples.slice(0, 4800).every(value => value === 0)).toBe(true);
    for (const id of ['footstep', 'interact', 'torch-toggle', 'map-found'] as const) {
      const source = play(sound, ctx, id)!, samples = source.buffer!.samples;
      let sum = 0, finite = true;
      for (const value of samples) { finite &&= Number.isFinite(value); sum += value; }
      expect(finite).toBe(true);
      expect(Math.abs(sum / samples.length)).toBeLessThan(.00001);
      expect(samples[0]).toBe(0); expect(samples[samples.length - 1]).toBe(0);
      source.endNaturally();
    }
  });

  it('keeps synthesis deterministic while alternating two footstep variants', async () => {
    const first = audio(); await first.start(); const a = context();
    const firstStep = play(first, a, 'footstep')!.buffer!.samples;
    const secondStep = play(first, a, 'footstep')!.buffer!.samples;
    const repeatStep = play(first, a, 'footstep')!.buffer!.samples;
    expect(firstStep).toBe(repeatStep); expect(firstStep).not.toBe(secondStep);
    expect(firstStep.some((sample, i) => sample !== secondStep[i])).toBe(true);
    const second = audio(); await second.start(); const b = context();
    const sameStep = play(second, b, 'footstep')!.buffer!.samples;
    expect(firstStep.every((sample, i) => sample === sameStep[i])).toBe(true);
    expect(activeLoops(a).every((source, i) => source.buffer!.samples.every((sample, j) => sample === activeLoops(b)[i]!.buffer!.samples[j]))).toBe(true);
  });

  it('caps generated loop buffers at 24 kHz even when the device runs at 96 kHz', async () => {
    FakeContext.rate = 96000;
    const sound = audio(); await sound.start();
    const loops = activeLoops(context()).map(source => source.buffer!);
    expect(loops.every(buffer => buffer.sampleRate === 24000)).toBe(true);
    expect(loops.reduce((bytes, buffer) => bytes + buffer.samples.byteLength, 0)).toBeLessThan(3_000_000);
  });

  it.each([[false, false], [false, true], [true, false], [true, true]] as const)('multiplies pause=%s and mute=%s with volume and headroom', async (paused, muted) => {
    const sound = audio(); sound.setPaused(paused); sound.setVolume(.4, muted);
    await sound.start(); const ctx = context();
    expect(outputProduct(ctx)).toBeCloseTo(paused || muted ? 0 : .75 * .4);
    sound.setVolume(.8, muted); ctx.advance(.04);
    expect(outputProduct(ctx)).toBeCloseTo(paused || muted ? 0 : .75 * .8);
    expect(stages(ctx).pause.gain.value).toBe(paused ? 0 : 1);
    expect(ctx.suspend).not.toHaveBeenCalled();
  });

  it('silences pause by 20 ms, mutes immediately, and does not replay blocked cues', async () => {
    const sound = audio(); await sound.start(); const ctx = context(), before = ctx.sources.length;
    sound.setPaused(true);
    expect(stages(ctx).pause.gain.at(.019)).toBeGreaterThan(0);
    expect(outputProduct(ctx, .02)).toBe(0); expect(outputProduct(ctx, .04)).toBe(0);
    for (const id of ['footstep', 'interact', 'torch-toggle', 'map-found'] as const) sound.cue(id);
    expect(ctx.sources).toHaveLength(before);
    sound.setVolume(.9, false);
    expect(outputProduct(ctx, .04)).toBe(0);
    ctx.advance(.04); sound.setPaused(false); ctx.advance(.02);
    expect(outputProduct(ctx)).toBeCloseTo(.75 * .9);
    expect(ctx.sources).toHaveLength(before);
    sound.setVolume(.8, true);
    expect(outputProduct(ctx)).toBe(0);
    sound.setVolume(.2, false); ctx.advance(.008);
    expect(outputProduct(ctx)).toBeCloseTo(.75 * .2);
  });

  it('holds current gain through rapid pause, volume and mute transitions', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    sound.setPaused(true); ctx.advance(.005);
    expect(stages(ctx).pause.gain.value).toBeCloseTo(.75);
    sound.setPaused(false);
    expect(stages(ctx).pause.gain.value).toBeCloseTo(.75);
    sound.setVolume(.9, false); ctx.advance(.004);
    sound.setVolume(.1, true); expect(outputProduct(ctx)).toBe(0);
    sound.setPaused(true); sound.setVolume(1, false); ctx.advance(.04);
    expect(outputProduct(ctx)).toBe(0);
    sound.setPaused(false); ctx.advance(.02);
    expect(outputProduct(ctx)).toBeCloseTo(.75);
  });

  it('clamps volume and applies finite fallbacks without overriding pause', async () => {
    const sound = audio(); sound.setVolume(2, false); await sound.start(); const ctx = context();
    expect(outputProduct(ctx)).toBeCloseTo(.75);
    sound.setVolume(-1, false); expect(outputProduct(ctx)).toBe(0);
    for (const value of [NaN, Infinity, -Infinity]) {
      sound.setVolume(value, false); ctx.advance(.008);
      expect(outputProduct(ctx)).toBeCloseTo(.75 * .55);
    }
    sound.setPaused(true); sound.setVolume(1, false); ctx.advance(.04);
    expect(outputProduct(ctx)).toBe(0);
  });

  it('drops excess regular footsteps, protects map/toggle slots and refreshes protected feedback', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    const regular: FakeSource[] = [];
    for (let i = 0; i < 32; i++) {
      const source = play(sound, ctx, 'footstep'); if (source) regular.push(source);
      expect(activeOneShots(ctx).length).toBeLessThanOrEqual(14);
    }
    expect(regular).toHaveLength(14);
    const map = play(sound, ctx, 'map-found')!, toggle = play(sound, ctx, 'torch-toggle')!;
    expect(activeOneShots(ctx)).toHaveLength(16);
    expect(play(sound, ctx, 'footstep')).toBeUndefined();
    const replacementMap = play(sound, ctx, 'map-found')!, replacementToggle = play(sound, ctx, 'torch-toggle')!;
    expect(activeOneShots(ctx)).toHaveLength(16);
    assertRetired(map); assertRetired(toggle);
    expect(map.stopped && toggle.stopped).toBe(true);
    expect(activeOneShots(ctx)).toContain(replacementMap); expect(activeOneShots(ctx)).toContain(replacementToggle);
    expect(activeLoops(ctx)).toHaveLength(3);
  });

  it('evicts the oldest footstep for interaction but drops excess interactions with no eligible victim', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    const steps = Array.from({ length: 14 }, () => play(sound, ctx, 'footstep')!);
    const savedLateEnd = steps[0]!.onended!;
    for (let i = 0; i < 14; i++) {
      expect(play(sound, ctx, 'interact')).toBeDefined();
      assertRetired(steps[i]!);
      expect(activeOneShots(ctx)).toHaveLength(14);
    }
    savedLateEnd(); expect(activeOneShots(ctx)).toHaveLength(14);
    for (let i = 0; i < 32; i++) expect(play(sound, ctx, 'interact')).toBeUndefined();
    expect(play(sound, ctx, 'map-found')).toBeDefined(); expect(play(sound, ctx, 'torch-toggle')).toBeDefined();
    expect(activeOneShots(ctx)).toHaveLength(16);
  });

  it.each(['map-found', 'torch-toggle'] as const)('keeps 32-burst %s bounded and accepts the newest group', async id => {
    const sound = audio(); await sound.start(); const ctx = context();
    let previous: FakeSource | undefined;
    for (let i = 0; i < 32; i++) {
      const current = play(sound, ctx, id)!;
      expect(current).toBeDefined();
      if (previous) assertRetired(previous);
      expect(activeOneShots(ctx)).toEqual([current]);
      previous = current;
    }
  });

  it('cleans mixed 32-burst cycles without retaining ended sources, panners or queue tails', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    const ids = ['footstep', 'interact', 'map-found', 'torch-toggle'] as const;
    for (let cycle = 0; cycle < 3; cycle++) {
      const before = ctx.sources.length;
      for (let i = 0; i < 32; i++) {
        play(sound, ctx, ids[i % ids.length]!, [2, 1, -1]);
        expect(activeOneShots(ctx).length).toBeLessThanOrEqual(16);
      }
      ctx.advance(1);
      expect(activeOneShots(ctx)).toHaveLength(0);
      for (const source of ctx.sources.slice(before)) assertRetired(source);
      expect(ctx.panners.every(node => node.disconnected)).toBe(true);
      expect(activeLoops(ctx)).toHaveLength(3);
    }
    sound.dispose();
    expect(ctx.sources.every(source => source.onended === null && source.buffer === null && source.disconnected)).toBe(true);
  });

  it.each([
    { operation: 'createBufferSource', at: 2 }, { operation: 'createBuffer', at: 2 },
    { operation: 'createBiquadFilter', at: 4 }, { operation: 'createGain', at: 7 },
    { operation: 'connect', at: 13 }, { operation: 'start', at: 2 },
  ])('rolls back partial ambience on $operation and retries without duplicate loops', async fault => {
    FakeContext.initialFault = fault;
    const sound = audio(); await sound.start(); const ctx = context();
    expect(activeLoops(ctx)).toHaveLength(0);
    for (const source of ctx.sources) { assertRetired(source); expect(source.stopTimes).not.toHaveLength(0); }
    await sound.start(); sound.cue('night-ambience');
    expect(FakeContext.instances).toHaveLength(1); expect(activeLoops(ctx)).toHaveLength(3);
  });

  it.each(['createBufferSource', 'createBuffer', 'createBiquadFilter', 'createGain', 'createPanner', 'connect', 'start', 'stop'])('cleans a failed cue at %s and keeps later cues playable', async operation => {
    const sound = audio(); await sound.start(); const ctx = context(), before = ctx.nodes.length, sourceCount = ctx.sources.length;
    ctx.failNext(operation);
    expect(() => sound.cue('interact', [1, 0, 1])).not.toThrow();
    for (const node of ctx.nodes.slice(before)) expect(node.disconnected).toBe(true);
    for (const source of ctx.sources.slice(sourceCount)) assertRetired(source);
    expect(activeLoops(ctx)).toHaveLength(3);
    const next = play(sound, ctx, 'interact', [1, 0, 1])!;
    expect(next.started).toBe(true); expect(path(next)).toContain(stages(ctx).output);
  });

  it.each(['createGain', 'createDynamicsCompressor', 'createWaveShaper', 'connect'])('fails silently and closes an incomplete master graph on %s', async operation => {
    FakeContext.initialFault = { operation, at: 1 };
    const sound = audio(); await expect(sound.start()).resolves.toBeUndefined(); const failed = context();
    expect(failed.close).toHaveBeenCalledTimes(1); expect(failed.sources).toHaveLength(0);
    expect(failed.nodes.filter(node => node !== failed.destination).every(node => node.disconnected)).toBe(true);
    await sound.start(); expect(activeLoops(context())).toHaveLength(3);
  });

  it('rolls back a rejected resume and retries with a clean context', async () => {
    FakeContext.rejectResume = true;
    const sound = audio(); await expect(sound.start()).resolves.toBeUndefined(); const failed = context();
    expect(failed.close).toHaveBeenCalledTimes(1); expect(failed.sources).toHaveLength(0);
    await sound.start(); expect(context()).not.toBe(failed); expect(activeLoops(context())).toHaveLength(3);
  });

  it('does not allocate late sources when disposed during an outstanding resume', async () => {
    FakeContext.deferResume = true;
    const sound = audio(), first = sound.start(), second = sound.start(); const ctx = context();
    expect(second).toBe(first); expect(ctx.resume).toHaveBeenCalledTimes(1);
    sound.setPaused(true); sound.setVolume(.4, true); sound.dispose(); ctx.completeResume();
    await first;
    expect(ctx.sources).toHaveLength(0); expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(ctx.nodes.filter(node => node !== ctx.destination).every(node => node.disconnected)).toBe(true);
    await sound.start(); expect(FakeContext.instances).toHaveLength(1);
  });

  it('retains mute and pause changes made while start awaits the user-device resume', async () => {
    FakeContext.deferResume = true;
    const sound = audio(), pending = sound.start(); const ctx = context();
    sound.setPaused(true); sound.setVolume(.9, true); ctx.completeResume(); await pending;
    expect(outputProduct(ctx, .04)).toBe(0); expect(activeLoops(ctx)).toHaveLength(3);
    sound.setPaused(false); ctx.advance(.04); expect(outputProduct(ctx)).toBe(0);
    sound.setVolume(.9, false); ctx.advance(.008); expect(outputProduct(ctx)).toBeCloseTo(.75 * .9);
  });

  it('cleans the whole loop batch if an unexpected loop end invalidates it', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    const old = [...activeLoops(ctx)]; old[1]!.endNaturally();
    expect(activeLoops(ctx)).toHaveLength(0); old.forEach(assertRetired);
    sound.cue('night-ambience'); expect(activeLoops(ctx)).toHaveLength(3);
  });

  it('uses an immediate safe gain value when a scheduled fade is unavailable', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    ctx.failNext('linearRampToValueAtTime');
    expect(() => sound.setPaused(true)).not.toThrow();
    expect(outputProduct(ctx)).toBe(0); expect(ctx.close).not.toHaveBeenCalled();
    sound.setPaused(false); ctx.advance(.04);
    expect(outputProduct(ctx)).toBeCloseTo(.75 * .55);
  });

  it('does not create resources when disposed before the first start', async () => {
    const sound = audio(); sound.dispose(); sound.dispose();
    sound.setVolume(1, false); sound.setPaused(true); sound.cue('night-ambience'); await sound.start();
    expect(FakeContext.instances).toHaveLength(0);
  });

  it('closes the graph instead of leaking sound when gain automation cannot be written', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    const gain = stages(ctx).pause.gain;
    vi.spyOn(gain, 'cancelScheduledValues').mockImplementation(() => { throw new Error('unavailable gain'); });
    expect(() => sound.setPaused(true)).not.toThrow();
    expect(ctx.close).toHaveBeenCalledTimes(1); expect(activeLoops(ctx)).toHaveLength(0);
    expect(ctx.nodes.filter(node => node !== ctx.destination).every(node => node.disconnected)).toBe(true);
  });

  it('survives absent or failing WebAudio and never requests external resources', async () => {
    const fetch = vi.fn(() => { throw new Error('network forbidden'); });
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('AudioContext', undefined);
    const missing = audio(); await expect(missing.start()).resolves.toBeUndefined();
    expect(() => { missing.cue('map-found'); missing.setPaused(true); missing.setVolume(.5, true); missing.dispose(); }).not.toThrow();
    vi.stubGlobal('AudioContext', class { constructor() { throw new Error('no device'); } });
    const broken = audio(); await expect(broken.start()).resolves.toBeUndefined();
    expect(() => broken.dispose()).not.toThrow(); expect(fetch).not.toHaveBeenCalled();
    expect(FakeContext.instances).toHaveLength(0);
  });

  it('disposes every owned source, graph node, panner and callback exactly once', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    for (const id of ['footstep', 'interact', 'torch-toggle', 'map-found'] as const) play(sound, ctx, id, [3, 1, -2]);
    const late = ctx.sources.map(source => source.onended).filter((callback): callback is () => void => callback !== null);
    sound.dispose(); sound.dispose();
    expect(ctx.close).toHaveBeenCalledTimes(1);
    for (const source of ctx.sources) {
      assertRetired(source);
      expect(source.stopped).toBe(true);
      expect(source.stopTimes.some(time => time <= ctx.currentTime)).toBe(true);
    }
    expect(ctx.nodes.filter(node => node !== ctx.destination).every(node => node.disconnected)).toBe(true);
    late.forEach(callback => callback());
    const before = ctx.nodes.length;
    sound.cue('interact'); sound.setVolume(1, false); sound.setPaused(false); await sound.start();
    expect(FakeContext.instances).toHaveLength(1); expect(ctx.nodes).toHaveLength(before);
  });

  it('contains teardown device errors without rejecting or reopening disposed audio', async () => {
    const sound = audio(); await sound.start(); const ctx = context();
    ctx.close.mockRejectedValueOnce(new Error('device closed externally'));
    ctx.failNext('stop');
    expect(() => { sound.dispose(); sound.dispose(); }).not.toThrow();
    await sound.start();
    expect(ctx.close).toHaveBeenCalledTimes(1);
    expect(ctx.nodes.filter(node => node !== ctx.destination).every(node => node.disconnected)).toBe(true);
    expect(FakeContext.instances).toHaveLength(1);
  });

  it('cancels an injected active worker before cached paused=true can early-return', () => {
    const sound = audio(); sound.setPaused(true);
    openingProbe.armed = true;
    sound.setPaused(true);
    expect(openingProbe.cancellations).toBe(1);
    expect(openingProbe.armed).toBe(false);
    expect(FakeContext.instances).toHaveLength(0);
    sound.setPaused(true); expect(openingProbe.cancellations).toBe(1);
  });

  it('keeps production-null opening unavailable without starting audio or gaining playback rights', async () => {
    const sound = audio();
    expect(sound.opening?.getTimeline()).toBeNull();
    expect(await sound.opening!.prepare('opening-test', performance.now())).toEqual({ status: 'unavailable' });
    expect(sound.opening!.sample('opening-test')).toBeNull();
    expect(FakeContext.instances).toHaveLength(0);
  });
});

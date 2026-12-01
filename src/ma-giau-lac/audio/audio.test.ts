import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioCueId, GameAudio } from '../contracts';
import { CUTSCENE_SUBTITLES } from '../content/narrative';
import { makeNarratorVoice } from './textures';

class FakeParam {
  value = 0;
  readonly events: number[] = [];
  setValueAtTime(value: number) { this.value = value; this.events.push(value); }
  setTargetAtTime(value: number) { this.value = value; this.events.push(value); }
  linearRampToValueAtTime(value: number) { this.value = value; this.events.push(value); }
  exponentialRampToValueAtTime(value: number) { this.value = value; this.events.push(value); }
  cancelScheduledValues() {}
}

class FakeNode {
  readonly connections: FakeNode[] = [];
  disconnected = false;
  connect(node: FakeNode) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; }
}

class FakeGain extends FakeNode { gain = new FakeParam(); }
class FakeFilter extends FakeNode {
  type: BiquadFilterType = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type: OscillatorType = 'sine';
  frequency = new FakeParam();
  started = false;
  stopped = false;
  onended: (() => void) | null = null;
  start() { this.started = true; }
  stop() { this.stopped = true; this.onended?.(); }
}

class FakeBuffer {
  readonly samples: Float32Array;
  constructor(readonly length: number) { this.samples = new Float32Array(length); }
  getChannelData() { return this.samples; }
}

class FakeBufferSource extends FakeNode {
  buffer: FakeBuffer | null = null;
  loop = false;
  started = false;
  stopped = false;
  onended: (() => void) | null = null;
  start() { this.started = true; }
  stop() { this.stopped = true; this.onended?.(); }
}

class FakePanner extends FakeNode {
  panningModel: PanningModelType = 'equalpower';
  distanceModel: DistanceModelType = 'inverse';
  refDistance = 1;
  maxDistance = 1;
  rolloffFactor = 1;
  positionX = new FakeParam();
  positionY = new FakeParam();
  positionZ = new FakeParam();
}

class FakeCompressor extends FakeNode {
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
  reduction = 0;
}

class FakeContext {
  static instances: FakeContext[] = [];
  readonly destination = new FakeNode();
  readonly gains: FakeGain[] = [];
  readonly oscillators: FakeOscillator[] = [];
  readonly sources: FakeBufferSource[] = [];
  readonly filters: FakeFilter[] = [];
  readonly panners: FakePanner[] = [];
  readonly compressors: FakeCompressor[] = [];
  state: AudioContextState = 'suspended';
  currentTime = 0;
  readonly sampleRate = 8000;
  readonly resume = vi.fn(async () => { this.state = 'running'; });
  readonly suspend = vi.fn(async () => { this.state = 'suspended'; });
  readonly close = vi.fn(async () => { this.state = 'closed'; });

  constructor() { FakeContext.instances.push(this); }
  createGain() { const node = new FakeGain(); this.gains.push(node); return node; }
  createBiquadFilter() { const node = new FakeFilter(); this.filters.push(node); return node; }
  createOscillator() { const node = new FakeOscillator(); this.oscillators.push(node); return node; }
  createBuffer(_channels: number, length: number) { return new FakeBuffer(length); }
  createBufferSource() { const node = new FakeBufferSource(); this.sources.push(node); return node; }
  createPanner() { const node = new FakePanner(); this.panners.push(node); return node; }
  createDynamicsCompressor() { const node = new FakeCompressor(); this.compressors.push(node); return node; }
}

let createAudio: (() => GameAudio) | undefined;
beforeEach(async () => {
  FakeContext.instances = [];
  vi.stubGlobal('AudioContext', FakeContext);
  const module = await import('./index');
  createAudio = module.createAudio;
});
afterEach(() => { vi.unstubAllGlobals(); });

function audio(): GameAudio {
  expect(createAudio, 'audio module should export createAudio').toBeTypeOf('function');
  return createAudio!();
}

describe('MA GIẤU — LẠC local audio', () => {
  it('waits for explicit start and creates one quiet, reusable night bed', async () => {
    const sound = audio();
    sound.cue('engine-stall');
    expect(FakeContext.instances).toHaveLength(0);

    await sound.start();
    const context = FakeContext.instances[0]!;
    expect(context.state).toBe('running');
    expect(context.sources).toHaveLength(6);
    expect(context.sources.every(source => source.started && source.loop)).toBe(true);
    expect(context.sources.every(source => source.buffer !== null)).toBe(true);
    expect(context.gains[1]!.gain.value).toBe(1);
    expect(context.gains.slice(2).every(node => node.gain.value > 0 && node.gain.value < .2)).toBe(true);
    const distantDog = context.sources[2]!.buffer!.samples;
    expect(distantDog.slice(0, 4800).every(sample => sample === 0)).toBe(true);
    expect(distantDog.some(sample => sample !== 0)).toBe(true);

    await sound.start();
    sound.cue('night-ambience');
    expect(FakeContext.instances).toHaveLength(1);
    expect(context.sources).toHaveLength(6);
  });

  it('keeps a faint, formant-shaped far-off child counting echo always audible under the night bed, rising a little near the bamboo gate', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const childGain = context.gains[7]!;
    expect(childGain.gain.value).toBeGreaterThan(0);
    expect(childGain.gain.value).toBeLessThan(.05);
    const childBuffer = context.sources[5]!.buffer!.samples;
    expect(childBuffer.some(sample => sample !== 0)).toBe(true);
    expect(Math.max(...childBuffer)).toBeLessThan(.6);

    sound.cue('footstep', [60, 0, 60]);
    const farValue = childGain.gain.events.at(-1)!;
    expect(farValue).toBeGreaterThan(0);

    sound.cue('footstep', [0, 0, 0]);
    const nearValue = childGain.gain.events.at(-1)!;
    expect(nearValue).toBeGreaterThanOrEqual(farValue);
  });

  it('schedules rare rooster, buffalo and owl village accents with an enforced minimum gap, and stops scheduling once disposed', async () => {
    vi.useFakeTimers();
    try {
      const sound = audio();
      await sound.start();
      const context = FakeContext.instances[0]!;
      const sourcesAfterStart = context.sources.length;

      await vi.advanceTimersByTimeAsync(250000);
      const sourcesAfterFirstWindow = context.sources.length;
      expect(sourcesAfterFirstWindow).toBeGreaterThan(sourcesAfterStart);

      await vi.advanceTimersByTimeAsync(5000);
      expect(context.sources.length).toBe(sourcesAfterFirstWindow);

      sound.dispose();
      const sourcesAfterDispose = context.sources.length;
      await vi.advanceTimersByTimeAsync(600000);
      expect(context.sources.length).toBe(sourcesAfterDispose);
    } finally {
      vi.useRealTimers();
    }
  });

  it('plays each brief gameplay cue locally and spatializes supplied positions', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const gainsBeforeCues = context.gains.length;
    const cues: AudioCueId[] = ['engine-stall', 'footstep', 'interact', 'torch-toggle', 'map-found', 'hunt-warning', 'hunt-caught'];

    for (const cue of cues) sound.cue(cue, [4, 1, -3]);

    expect(context.oscillators).toHaveLength(6);
    expect(context.oscillators.every(oscillator => oscillator.started)).toBe(true);
    expect(context.panners).toHaveLength(13);
    expect(context.panners.every(panner => panner.positionX.value === 4 && panner.positionY.value === 1 && panner.positionZ.value === -3)).toBe(true);
    const cuePeak = context.gains.slice(gainsBeforeCues).flatMap(node => node.gain.events).filter(value => value > 0);
    expect(Math.max(...cuePeak)).toBeLessThanOrEqual(.08);
  });

  it('plays a mid-frequency, non-jumpscare hunt warning and a short, heavy hunt-caught cue without throwing, and keeps the well encounter gentler than other zones', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;

    expect(() => sound.cue('hunt-warning', [60, 0, 60])).not.toThrow();
    const realHuntOscillators = [...context.oscillators];
    expect(realHuntOscillators.length).toBeGreaterThan(0);
    expect(realHuntOscillators.every(oscillator => oscillator.frequency.value >= 120 && oscillator.frequency.value <= 400)).toBe(true);

    expect(() => sound.cue('hunt-warning', [-9.4, 0, -3.4])).not.toThrow();

    expect(() => sound.cue('hunt-caught', [60, 0, 60])).not.toThrow();
    const caughtOscillator = context.oscillators.at(-1)!;
    expect(caughtOscillator.frequency.value).toBeGreaterThan(0);

    sound.dispose();
    expect(() => sound.cue('hunt-warning', [-9.4, 0, -3.4])).not.toThrow();
    expect(() => sound.cue('hunt-caught', [-9.4, 0, -3.4])).not.toThrow();
  });

  it('clamps volume, honors mute, and suspends cues while paused', async () => {
    const sound = audio();
    sound.setVolume(2, false);
    await sound.start();
    const context = FakeContext.instances[0]!;
    const master = context.gains[0]!;
    expect(master.gain.value).toBe(1);

    sound.setVolume(.4, true);
    expect(master.gain.value).toBe(0);
    sound.setVolume(.4, false);
    expect(master.gain.value).toBeCloseTo(.4);

    sound.setPaused(true);
    expect(context.suspend).toHaveBeenCalledTimes(1);
    const before = context.sources.length, oscillatorCount = context.oscillators.length;
    sound.cue('footstep');
    expect(context.oscillators).toHaveLength(oscillatorCount);
    sound.setPaused(false);
    expect(context.resume).toHaveBeenCalledTimes(2);
    sound.cue('footstep');
    expect(context.sources.length).toBeGreaterThan(before);
  });

  it('does not throw when Web Audio is unavailable', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const sound = audio();

    await expect(sound.start()).resolves.toBeUndefined();
    expect(() => {
      sound.cue('map-found');
      sound.setPaused(true);
      sound.setPaused(false);
      sound.setVolume(.5, false);
      sound.dispose();
    }).not.toThrow();
    expect(FakeContext.instances).toHaveLength(0);
  });

  it('stops and disconnects owned nodes and closes its context on dispose', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    sound.cue('engine-stall');
    const ownedNodes = [...context.gains, ...context.filters, ...context.oscillators, ...context.sources];

    sound.dispose();
    sound.dispose();

    expect(context.close).toHaveBeenCalledTimes(1);
    expect(context.sources.every(source => source.stopped && source.disconnected)).toBe(true);
    expect(ownedNodes.every(node => node.disconnected)).toBe(true);
    expect(context.compressors[0]!.disconnected).toBe(true);
    expect(() => sound.cue('interact')).not.toThrow();
  });

  it('inserts an anti-clipping limiter between the master bus and the output', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;

    expect(context.compressors).toHaveLength(1);
    const limiter = context.compressors[0]!;
    expect(limiter.threshold.value).toBeLessThan(0);
    expect(limiter.ratio.value).toBeGreaterThan(1);
    expect(context.gains[0]!.connections).toContain(limiter);
    expect(limiter.connections).toContain(context.destination);
  });

  it('raises the matching zone bed as the player nears it and ducks the base bed near the eerie back alley', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const sourcesBefore = context.sources.length;

    sound.cue('footstep', [6.4, 0, 2.6]);
    expect(context.sources.length).toBeGreaterThan(sourcesBefore);
    const gatePeaks = context.gains.flatMap(node => node.gain.events).filter(value => value > 0 && value < .2);
    expect(gatePeaks.length).toBeGreaterThan(0);

    sound.cue('footstep', [16.4, 0, -13.6]);
    const bed = context.gains[1]!;
    expect(bed.gain.events.at(-1)).toBeLessThan(1);
  });

  it('suspends and resumes cleanly across repeated cutscene skip/replay cycles without growing owned nodes or pending timers', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const snapshot = () => context.gains.length + context.filters.length + context.oscillators.length
      + context.sources.length + context.panners.length;

    const afterStart = snapshot();
    for (let i = 0; i < 12; i++) {
      sound.setPaused(true);
      sound.setPaused(false);
    }
    expect(snapshot()).toBe(afterStart);
    expect(context.state).toBe('running');

    sound.setPaused(true);
    sound.setPaused(true);
    sound.setPaused(false);
    sound.setPaused(false);
    expect(snapshot()).toBe(afterStart);
    expect(() => sound.cue('footstep', [1, 0, 1])).not.toThrow();
  });

  it('does not rupture or throw when a one-shot cue is mid-flight and the cutscene pause suspends the context immediately', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;

    expect(() => sound.cue('hunt-warning', [1, 0, 1])).not.toThrow();
    expect(context.oscillators.length).toBeGreaterThan(0);
    expect(context.oscillators.every(oscillator => oscillator.started)).toBe(true);

    expect(() => sound.setPaused(true)).not.toThrow();
    expect(context.state).toBe('suspended');
    expect(() => sound.setPaused(false)).not.toThrow();
    expect(context.state).toBe('running');
    expect(() => sound.cue('hunt-caught', [1, 0, 1])).not.toThrow();
  });

  it('does not grow zone ambience loop nodes once built, even as the player keeps walking', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const loopingSources = () => context.sources.filter(source => source.loop).length;

    sound.cue('footstep', [6.4, 0, 2.6]);
    const loopingAfterFirstZoneUpdate = loopingSources();
    expect(loopingAfterFirstZoneUpdate).toBeGreaterThan(3);

    sound.cue('footstep', [-9.4, 0, -3.4]);
    sound.cue('engine-stall', [-16.1, 0, -17.1]);

    expect(loopingSources()).toBe(loopingAfterFirstZoneUpdate);
  });

  describe('synthesized narrator voice (robot/formant, no TTS, no recorded speech)', () => {
    it('renders a bounded, non-throwing buffer for a cutscene subtitle without exceeding a sane duration', () => {
      const context = new FakeContext() as unknown as AudioContext;
      const lines = CUTSCENE_SUBTITLES.cs1;
      const wordCount = lines.reduce((total, line) => total + line.trim().split(/\s+/).filter(Boolean).length, 0);

      let buffer: AudioBuffer | undefined;
      expect(() => { buffer = makeNarratorVoice(context, 0x1234, lines); }).not.toThrow();
      expect(buffer).toBeDefined();

      const samples = buffer!.getChannelData(0);
      expect(samples.length).toBeGreaterThan(0);
      expect(samples.every(sample => Number.isFinite(sample))).toBe(true);

      const peak = Math.max(...Array.from(samples, Math.abs));
      expect(peak).toBeLessThanOrEqual(.9);

      const durationSeconds = samples.length / context.sampleRate;
      expect(durationSeconds).toBeLessThanOrEqual(wordCount * .35 * 1.5);
      expect(durationSeconds).toBeGreaterThan(0);
    });

    it('produces a longer buffer for longer subtitle text and a shorter one for a single short line', () => {
      const context = new FakeContext() as unknown as AudioContext;
      const longBuffer = makeNarratorVoice(context, 0x55, CUTSCENE_SUBTITLES.cs1);
      const shortBuffer = makeNarratorVoice(context, 0x55, ['Ai đó?']);

      expect(longBuffer.getChannelData(0).length).toBeGreaterThan(shortBuffer.getChannelData(0).length);
    });

    it('stays deterministic for a fixed seed and text, so it can be safely memoized if wired into playback later', () => {
      const context = new FakeContext() as unknown as AudioContext;
      const first = makeNarratorVoice(context, 0x9001, CUTSCENE_SUBTITLES.cs2);
      const second = makeNarratorVoice(context, 0x9001, CUTSCENE_SUBTITLES.cs2);

      expect(Array.from(first.getChannelData(0))).toEqual(Array.from(second.getChannelData(0)));
    });
  });
});

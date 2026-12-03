import type { AudioCueId, GameAudio } from '../contracts';
import { createOpeningMedia, type OpeningMediaController } from './opening';

type CueId = Exclude<AudioCueId, 'night-ambience' | 'engine-stall'>;
type Position = [number, number, number];
type Ramp = { from: number; to: number; start: number; end: number };
type Voice = {
  id: CueId | 'night-ambience';
  order: number;
  nodes: AudioNode[];
  source?: AudioBufferSourceNode;
  envelope?: GainNode;
  closed: boolean;
};
type Graph = {
  context: AudioContext;
  nodes: AudioNode[];
  ambience: GainNode;
  cues: GainNode;
  pause: GainNode;
  output: GainNode;
  pauseRamp: Ramp;
  volumeRamp: Ramp;
};

const QUIET_VOLUME = .55;
const HEADROOM = .75;
const REGULAR_VOICES = 14;
const CUES: Record<CueId, { seconds: number; level: number; cutoff: number; seed: number }> = {
  footstep: { seconds: .14, level: .19, cutoff: 1450, seed: 0x53a71 },
  interact: { seconds: .12, level: .25, cutoff: 1800, seed: 0x2b473 },
  'torch-toggle': { seconds: .055, level: .29, cutoff: 3400, seed: 0x74813 },
  'map-found': { seconds: .38, level: .24, cutoff: 2200, seed: 0x8a317 },
};

function randomFrom(seed: number): () => number {
  let value = (seed >>> 0) || 1;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296 * 2 - 1;
  };
}

function allocate(context: AudioContext, seconds: number): AudioBuffer {
  const rate = Math.min(context.sampleRate, 24000);
  return context.createBuffer(1, Math.max(1, Math.floor(rate * seconds)), rate);
}

function balance(samples: Float32Array, edge = 0) {
  const weight = (i: number) => edge > 0 ? Math.max(0, Math.min(1, i / edge, (samples.length - 1 - i) / edge)) : 1;
  let sum = 0, total = 0;
  for (let i = 0; i < samples.length; i++) {
    const w = weight(i);
    sum += samples[i]! * w;
    total += w;
  }
  const mean = total > 0 ? sum / total : 0;
  for (let i = 0; i < samples.length; i++) {
    const w = weight(i);
    samples[i] = w === 0 ? 0 : (samples[i]! - mean) * w;
  }
}

function makeWind(context: AudioContext): AudioBuffer {
  const buffer = allocate(context, 7);
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate;
  const overlap = Math.max(1, Math.floor(rate * .2));
  const noise = new Float32Array(samples.length + overlap);
  const random = randomFrom(0x71a93);
  let low = 0, broad = 0;
  for (let i = 0; i < noise.length; i++) {
    const white = random(), t = i / rate;
    low += (white - low) * .035;
    broad += (white - broad) * .25;
    const swell = .6 + .16 * Math.sin(2 * Math.PI * .13 * t) + .09 * Math.sin(2 * Math.PI * .071 * t + 1.1);
    noise[i] = (.78 * low + .22 * (broad - low)) * swell;
  }
  samples.set(noise.subarray(0, samples.length));
  for (let i = 0; i < overlap; i++) {
    const blend = i / overlap;
    samples[i] = noise[samples.length + i]! * (1 - blend) + noise[i]! * blend;
  }
  balance(samples);
  return buffer;
}

function makeCrickets(context: AudioContext): AudioBuffer {
  const buffer = allocate(context, 11);
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate;
  const random = randomFrom(0x438b9);
  for (let colony = 0; colony < 2; colony++) {
    let phrase = .28 + colony * .61;
    while (phrase < buffer.duration - .45) {
      const count = 2 + Math.floor((random() + 1) * 2);
      const frequency = Math.min(rate * .38, 2360 + colony * 460 + random() * 120);
      for (let chirp = 0; chirp < count; chirp++) {
        const start = phrase + chirp * .087, duration = .036 + (random() + 1) * .004;
        for (let i = Math.floor(start * rate); i < Math.min(samples.length, (start + duration) * rate); i++) {
          const t = i / rate - start;
          const envelope = Math.sin(Math.PI * t / duration) ** 2;
          samples[i] = samples[i]! + Math.sin(2 * Math.PI * frequency * t) * envelope * (colony === 0 ? .34 : .2);
        }
      }
      phrase += .78 + (random() + 1) * .62;
    }
  }
  return buffer;
}

function makeFrogs(context: AudioContext): AudioBuffer {
  const buffer = allocate(context, 13);
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate;
  const random = randomFrom(0x34851);
  let phrase = .85;
  while (phrase < buffer.duration - 1.1) {
    const count = 2 + Math.floor((random() + 1) * 1.4);
    const pitch = 175 + random() * 30;
    for (let call = 0; call < count; call++) {
      const start = phrase + call * .31, duration = .19;
      for (let i = Math.floor(start * rate); i < Math.min(samples.length, (start + duration) * rate); i++) {
        const t = i / rate - start;
        const envelope = Math.sin(Math.PI * t / duration) ** 2;
        const phase = 2 * Math.PI * (pitch * t - 35 * t * t);
        samples[i] = samples[i]! + envelope * (.4 * Math.sin(phase) + .12 * Math.sin(phase * 3));
      }
    }
    phrase += 2.4 + (random() + 1) * 1.1;
  }
  return buffer;
}

function makeCue(context: AudioContext, id: CueId, variant: number): AudioBuffer {
  const config = CUES[id], buffer = allocate(context, config.seconds);
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate;
  const random = randomFrom(config.seed + variant * 0x731);
  let low = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate, white = random();
    low += (white - low) * .22;
    if (id === 'footstep') {
      samples[i] = .58 * Math.sin(2 * Math.PI * (88 + variant * 9) * t) * Math.exp(-t * 29)
        + (.8 * low + .06 * white) * Math.exp(-t * 38);
    } else if (id === 'interact') {
      samples[i] = (.65 * low + .13 * Math.sin(2 * Math.PI * (310 + variant * 37) * t)) * Math.exp(-t * 38);
    } else if (id === 'torch-toggle') {
      samples[i] = .65 * white * (Math.exp(-t * 150) - Math.exp(-t * 700))
        + .06 * Math.sin(2 * Math.PI * 950 * t) * Math.exp(-t * 130);
    } else {
      let rustle = 0;
      for (const start of [.012, .12, .245]) {
        const local = (t - start) / .105;
        if (local >= 0 && local <= 1) rustle += Math.sin(Math.PI * local) ** 2;
      }
      samples[i] = (.44 * white + .5 * low) * rustle;
    }
  }
  balance(samples, Math.max(1, Math.floor(rate * .005)));
  return buffer;
}

function rampValue(ramp: Ramp, time: number): number {
  if (time >= ramp.end || ramp.end <= ramp.start) return ramp.to;
  if (time <= ramp.start) return ramp.from;
  return ramp.from + (ramp.to - ramp.from) * (time - ramp.start) / (ramp.end - ramp.start);
}

function writeGain(param: AudioParam, ramp: Ramp, value: number, now: number, seconds: number): boolean {
  const current = rampValue(ramp, now);
  try {
    param.cancelScheduledValues(now);
    param.setValueAtTime(seconds > 0 ? current : value, now);
    if (seconds > 0) param.linearRampToValueAtTime(value, now + seconds);
    ramp.from = current; ramp.to = value; ramp.start = now; ramp.end = now + seconds;
    return true;
  } catch {
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(value, now);
      ramp.from = value; ramp.to = value; ramp.start = now; ramp.end = now;
      return true;
    } catch {
      return false;
    }
  }
}

function disconnect(nodes: AudioNode[]) {
  for (const node of nodes) {
    try { node.disconnect(); } catch {}
  }
  nodes.length = 0;
}

export function createAudio(): GameAudio {
  let graph: Graph | undefined, startPromise: Promise<void> | undefined;
  let openingControl: OpeningMediaController | undefined, graphGeneration = 0;
  let started = false, disposed = false, paused = false, ambienceReady = false;
  let volume = QUIET_VOLUME, muted = false, sequence = 0, stepVariant = 0, touchVariant = 0;
  const voices = new Set<Voice>(), ambience = new Set<Voice>();
  const buffers = new Map<string, AudioBuffer>();
  const closing = new WeakSet<AudioContext>();

  function close(context: AudioContext) {
    if (closing.has(context)) return;
    closing.add(context);
    try { if (context.state !== 'closed') void context.close().catch(() => {}); } catch {}
  }

  function retire(voice: Voice, stop = true) {
    if (voice.closed) return;
    voice.closed = true;
    voices.delete(voice); ambience.delete(voice);
    const source = voice.source;
    if (source) {
      source.onended = null;
      if (stop) {
        if (voice.envelope) {
          try {
            voice.envelope.gain.cancelScheduledValues(source.context.currentTime);
            voice.envelope.gain.setValueAtTime(0, source.context.currentTime);
          } catch {}
        }
        try { source.stop(); } catch {}
      }
    }
    disconnect(voice.nodes);
    if (source) { try { source.buffer = null; } catch {} }
    voice.source = undefined; voice.envelope = undefined;
  }

  function clearGraph() {
    openingControl?.invalidate('media-error');
    graphGeneration++;
    started = false; ambienceReady = false;
    for (const voice of [...voices, ...ambience]) retire(voice);
    buffers.clear();
    const old = graph;
    graph = undefined;
    if (old) { disconnect(old.nodes); close(old.context); }
  }

  function createGraph(context: AudioContext): Graph {
    const nodes: AudioNode[] = [];
    function own<T extends AudioNode>(node: T): T { nodes.push(node); return node; }
    try {
      const ambientBus = own(context.createGain()), cueBus = own(context.createGain());
      const dc = own(context.createBiquadFilter()), compressor = own(context.createDynamicsCompressor());
      const safety = own(context.createWaveShaper()), headroom = own(context.createGain());
      const pause = own(context.createGain()), output = own(context.createGain());
      ambientBus.gain.value = .63; cueBus.gain.value = 1;
      dc.type = 'highpass'; dc.frequency.value = 35; dc.Q.value = .7;
      compressor.threshold.value = -20; compressor.knee.value = 12; compressor.ratio.value = 4;
      compressor.attack.value = .005; compressor.release.value = .18;
      const curve = new Float32Array(2049);
      for (let i = 0; i < curve.length; i++) {
        const x = i / (curve.length - 1) * 2 - 1, magnitude = Math.abs(x);
        curve[i] = magnitude <= .5 ? x : Math.sign(x) * (.5 + .38 * Math.tanh((magnitude - .5) / .38));
      }
      safety.curve = curve;
      try { safety.oversample = '4x'; } catch { safety.oversample = 'none'; }
      headroom.gain.value = HEADROOM;
      pause.gain.value = paused ? 0 : 1;
      output.gain.value = muted ? 0 : volume;
      ambientBus.connect(dc); cueBus.connect(dc); dc.connect(compressor); compressor.connect(safety);
      safety.connect(headroom); headroom.connect(pause); pause.connect(output); output.connect(context.destination);
      const now = context.currentTime;
      return {
        context, nodes, ambience: ambientBus, cues: cueBus, pause, output,
        pauseRamp: { from: paused ? 0 : 1, to: paused ? 0 : 1, start: now, end: now },
        volumeRamp: { from: muted ? 0 : volume, to: muted ? 0 : volume, start: now, end: now },
      };
    } catch (error) {
      disconnect(nodes); close(context);
      throw error;
    }
  }

  function makeVoice(active: Graph, id: Voice['id'], factory: () => AudioBuffer, level: number, cutoff: number, position?: Position, highpass = 0): Voice {
    const voice: Voice = { id, order: sequence++, nodes: [], closed: false };
    function own<T extends AudioNode>(node: T): T { voice.nodes.push(node); return node; }
    const context = active.context, now = context.currentTime;
    try {
      const source = own(context.createBufferSource()); voice.source = source;
      source.buffer = factory(); source.loop = id === 'night-ambience';
      const filter = own(context.createBiquadFilter());
      filter.type = 'lowpass'; filter.frequency.value = Math.min(cutoff, context.sampleRate * .4); filter.Q.value = .6;
      const envelope = own(context.createGain()); voice.envelope = envelope;
      const bus = source.loop ? active.ambience : active.cues;
      if (source.loop) envelope.gain.value = level;
      else {
        envelope.gain.setValueAtTime(0, now);
        envelope.gain.linearRampToValueAtTime(level, now + .006);
        envelope.gain.linearRampToValueAtTime(0, now + source.buffer.duration);
      }
      if (highpass > 0) {
        const high = own(context.createBiquadFilter());
        high.type = 'highpass'; high.frequency.value = highpass; high.Q.value = .7;
        source.connect(high); high.connect(filter);
      } else source.connect(filter);
      filter.connect(envelope);
      if (position && Array.isArray(position) && position.length === 3 && position.every(Number.isFinite)) {
        const panner = own(context.createPanner());
        panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse';
        panner.refDistance = 2; panner.maxDistance = 32; panner.rolloffFactor = .7;
        panner.positionX.value = position[0]; panner.positionY.value = position[1]; panner.positionZ.value = position[2];
        envelope.connect(panner); panner.connect(bus);
      } else envelope.connect(bus);
      source.onended = () => {
        if (voice.closed) return;
        retire(voice, false);
        if (id === 'night-ambience') {
          ambienceReady = false;
          for (const remaining of [...ambience]) retire(remaining);
        }
      };
      source.start();
      if (!source.loop) source.stop(now + source.buffer.duration + .01);
      return voice;
    } catch (error) {
      retire(voice);
      throw error;
    }
  }

  function startAmbience(active: Graph) {
    if (ambienceReady || disposed || graph !== active) return;
    const pending: Voice[] = [];
    try {
      pending.push(makeVoice(active, 'night-ambience', () => makeWind(active.context), .24, 1500, undefined, 55));
      pending.push(makeVoice(active, 'night-ambience', () => makeCrickets(active.context), .12, 3800));
      pending.push(makeVoice(active, 'night-ambience', () => makeFrogs(active.context), .12, 750));
      for (const voice of pending) ambience.add(voice);
      ambienceReady = true;
    } catch {
      for (const voice of pending) retire(voice);
    }
  }

  function admit(id: CueId): boolean {
    if (id === 'map-found' || id === 'torch-toggle') {
      for (const voice of voices) if (voice.id === id) retire(voice);
      return true;
    }
    const regular = [...voices].filter(voice => voice.id === 'footstep' || voice.id === 'interact');
    if (regular.length < REGULAR_VOICES) return true;
    if (id === 'footstep') return false;
    let oldest: Voice | undefined;
    for (const voice of regular) {
      if (voice.id === 'footstep' && (!oldest || voice.order < oldest.order)) oldest = voice;
    }
    if (!oldest) return false;
    retire(oldest);
    return true;
  }

  const audio: GameAudio = {
    start() {
      if (disposed) return Promise.resolve();
      if (startPromise) return startPromise;
      const attempt = (async () => {
        let active: Graph | undefined;
        try {
          if (graph?.context.state === 'closed') clearGraph();
          if (!graph) {
            const Context = globalThis.AudioContext;
            if (typeof Context !== 'function') return;
            graph = createGraph(new Context());
            graphGeneration++;
          }
          active = graph;
          if (active.context.state !== 'running') await active.context.resume();
          if (disposed || graph !== active || active.context.state !== 'running') return;
          started = true;
          startAmbience(active);
        } catch {
          if (active && graph === active) clearGraph();
        }
      })();
      startPromise = attempt;
      void attempt.then(() => { if (startPromise === attempt) startPromise = undefined; });
      return attempt;
    },
    cue(id, position) {
      if (openingControl?.holds()) return;
      const active = graph;
      if (!started || disposed || paused || !active || active.context.state !== 'running') return;
      if (id === 'night-ambience') { startAmbience(active); return; }
      if (id === 'engine-stall' || !Object.prototype.hasOwnProperty.call(CUES, id)) return;
      if (!admit(id)) return;
      try {
        const variant = id === 'footstep' ? stepVariant++ % 2 : id === 'interact' ? touchVariant++ % 2 : 0;
        const key = `${id}:${variant}`, config = CUES[id];
        const factory = () => {
          let buffer = buffers.get(key);
          if (!buffer) { buffer = makeCue(active.context, id, variant); buffers.set(key, buffer); }
          return buffer;
        };
        const center = id === 'footstep' || id === 'torch-toggle';
        const voice = makeVoice(active, id, factory, config.level, config.cutoff, center ? undefined : position);
        voices.add(voice);
      } catch {}
    },
    setPaused(value) {
      if (value === true) openingControl?.cancelArmedOrPlaying();
      if (paused === value) return;
      paused = value;
      const active = graph;
      if (!active || disposed || active.context.state === 'closed') return;
      if (!writeGain(active.pause.gain, active.pauseRamp, value ? 0 : 1, active.context.currentTime, .02)) clearGraph();
    },
    setVolume(value, mute) {
      volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : QUIET_VOLUME;
      muted = mute;
      const active = graph;
      if (!active || disposed || active.context.state === 'closed') return;
      const target = muted ? 0 : volume;
      if (!writeGain(active.output.gain, active.volumeRamp, target, active.context.currentTime, target === 0 ? 0 : .008)) clearGraph();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      openingControl?.dispose();
      clearGraph();
    },
  };
  openingControl = createOpeningMedia({
    start: () => audio.start(),
    graph: () => graph ? { context: graph.context, generation: graphGeneration, input: graph.cues, ready: started && ambienceReady && ambience.size === 3 } : null,
    paused: () => paused,
    pauseForPreparation: () => audio.setPaused(true),
    retireLegacy: () => { for (const voice of [...voices]) retire(voice); },
  });
  return { ...audio, opening: openingControl.api };
}

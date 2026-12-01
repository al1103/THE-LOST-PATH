import type { AudioCueId, GameAudio } from '../contracts';
import type { LevelId } from '../world/levels/layout';
import { ZONE_ACOUSTICS, buildZoneLayer } from './zones';
import { makeCicadas, makeDistantDog, makeNoise } from './textures';

type Tone = {
  frequency: number;
  endFrequency?: number;
  duration: number;
  level: number;
  type?: OscillatorType;
  offset?: number;
};

const QUIET_VOLUME = .55;
const TINY_GAIN = .0001;

function contextIsClosed(context: AudioContext): boolean {
  return context.state === 'closed';
}

export function createAudio(): GameAudio {
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let started = false, ambienceStarted = false, paused = false, disposed = false;
  let volume = QUIET_VOLUME, muted = false;
  let burstSeed = 0;
  let nightBedGain: GainNode | undefined;
  let zoneAmbienceStarted = false;
  const sources = new Set<AudioScheduledSourceNode>();
  const nodes = new Set<AudioNode>();
  const zoneLayers = new Map<LevelId, GainNode>();

  function own<T extends AudioNode>(node: T): T { nodes.add(node); return node; }

  function disconnect(owned: AudioNode[]) {
    for (const node of owned) {
      nodes.delete(node);
      try { node.disconnect(); } catch { /* A closed context may already have disconnected it. */ }
    }
  }

  function finishWhenEnded(source: AudioScheduledSourceNode, owned: AudioNode[]) {
    sources.add(source);
    source.onended = () => { sources.delete(source); disconnect(owned); };
  }

  function target(node: AudioNode, position?: [number, number, number]): AudioNode {
    if (!position || !position.every(Number.isFinite) || !context || !master) return master!;
    const panner = own(context.createPanner());
    panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse';
    panner.refDistance = 2; panner.maxDistance = 32; panner.rolloffFactor = .7;
    panner.positionX.value = position[0]; panner.positionY.value = position[1]; panner.positionZ.value = position[2];
    node.connect(panner); panner.connect(master);
    return panner;
  }

  function startAmbience() {
    if (!context || !master || ambienceStarted || disposed) return;
    try {
      const bed = own(context.createGain());
      bed.gain.value = 1;
      bed.connect(master);
      nightBedGain = bed;

      const wind = own(context.createBufferSource());
      const windFilter = own(context.createBiquadFilter());
      const windGain = own(context.createGain());
      wind.buffer = makeNoise(context, 4, 0x71a93);
      wind.loop = true; windFilter.type = 'lowpass'; windFilter.frequency.value = 420;
      windGain.gain.value = .12;
      wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(bed);
      finishWhenEnded(wind, [wind, windFilter, windGain]);
      wind.start();

      const cicadas = own(context.createBufferSource());
      const cricketGain = own(context.createGain());
      cicadas.buffer = makeCicadas(context); cicadas.loop = true;
      cricketGain.gain.value = .045;
      cicadas.connect(cricketGain); cricketGain.connect(bed);
      finishWhenEnded(cicadas, [cicadas, cricketGain]);
      cicadas.start();

      const dog = own(context.createBufferSource());
      const dogFilter = own(context.createBiquadFilter());
      const dogGain = own(context.createGain());
      dog.buffer = makeDistantDog(context); dog.loop = true;
      dogFilter.type = 'lowpass'; dogFilter.frequency.value = 680;
      dogGain.gain.value = .014;
      dog.connect(dogFilter); dogFilter.connect(dogGain); dogGain.connect(bed);
      finishWhenEnded(dog, [dog, dogFilter, dogGain]);
      dog.start();
      ambienceStarted = true;
    } catch {
      // Ambience is optional; a failed node must not stop the game or later cues.
    }
  }

  function startZoneAmbience() {
    if (!context || !master || zoneAmbienceStarted || disposed) return;
    try {
      for (const zone of ZONE_ACOUSTICS) {
        const gain = buildZoneLayer(context, { own, finishWhenEnded }, zone.id);
        gain.connect(master);
        zoneLayers.set(zone.id, gain);
      }
      zoneAmbienceStarted = true;
    } catch { /* Zone ambience layers are optional and must not stop the game or later cues. */ }
  }

  function updateZoneMix(position: [number, number, number]) {
    if (!context || !master || disposed) return;
    startZoneAmbience();
    const now = context.currentTime;
    let hushFactor = 0;
    for (const zone of ZONE_ACOUSTICS) {
      const gainNode = zoneLayers.get(zone.id);
      if (!gainNode) continue;
      const dx = position[0] - zone.origin[0];
      const dz = position[2] - zone.origin[2];
      const distance = Math.hypot(dx, dz);
      const influence = Math.max(0, Math.min(1, 1 - distance / zone.radius));
      const eased = influence * influence * (3 - 2 * influence);
      const value = eased * zone.peak;
      try { gainNode.gain.setTargetAtTime(value, now, .8); } catch { gainNode.gain.value = value; }
      if (zone.hush) hushFactor = Math.max(hushFactor, eased);
    }
    if (nightBedGain) {
      const target = 1 - hushFactor * .72;
      try { nightBedGain.gain.setTargetAtTime(target, now, .8); } catch { nightBedGain.gain.value = target; }
    }
  }

  function tone({ frequency, endFrequency, duration, level, type = 'triangle', offset = 0 }: Tone, position?: [number, number, number]) {
    if (!started || paused || disposed || !context || !master) return;
    const ctx = context, now = ctx.currentTime + offset;
    const owned: AudioNode[] = [];
    try {
      const oscillator = own(ctx.createOscillator()); owned.push(oscillator);
      const envelope = own(ctx.createGain()); owned.push(envelope);
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
      envelope.gain.setValueAtTime(TINY_GAIN, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + Math.min(.012, duration * .3));
      envelope.gain.exponentialRampToValueAtTime(TINY_GAIN, now + duration);
      oscillator.connect(envelope);
      const pannerBefore = nodes.size;
      target(envelope, position);
      const added = [...nodes].slice(pannerBefore);
      owned.push(...added);
      finishWhenEnded(oscillator, owned);
      oscillator.start(now); oscillator.stop(now + duration + .01);
    } catch {
      disconnect(owned);
    }
  }

  function noiseBurst(duration: number, level: number, position?: [number, number, number], cutoff = 900) {
    if (!started || paused || disposed || !context || !master) return;
    const ctx = context, owned: AudioNode[] = [];
    try {
      const source = own(ctx.createBufferSource()); owned.push(source);
      const filter = own(ctx.createBiquadFilter()); owned.push(filter);
      const envelope = own(ctx.createGain()); owned.push(envelope);
      source.buffer = makeNoise(ctx, duration, 0x53a71 + burstSeed++);
      filter.type = 'lowpass'; filter.frequency.value = cutoff;
      envelope.gain.setValueAtTime(TINY_GAIN, ctx.currentTime);
      envelope.gain.exponentialRampToValueAtTime(level, ctx.currentTime + Math.min(.008, duration * .25));
      envelope.gain.exponentialRampToValueAtTime(TINY_GAIN, ctx.currentTime + duration);
      source.connect(filter); filter.connect(envelope);
      const pannerBefore = nodes.size;
      target(envelope, position);
      owned.push(...[...nodes].slice(pannerBefore));
      finishWhenEnded(source, owned);
      source.start(); source.stop(ctx.currentTime + duration + .01);
    } catch {
      disconnect(owned);
    }
  }

  function playCue(id: Exclude<AudioCueId, 'night-ambience'>, position?: [number, number, number]) {
    switch (id) {
      case 'engine-stall':
        tone({ frequency: 92, endFrequency: 42, duration: .46, level: .032, type: 'triangle' }, position);
        noiseBurst(.28, .014, position, 320);
        break;
      case 'footstep':
        noiseBurst(.075, .024, position, 260);
        break;
      case 'interact':
        noiseBurst(.055, .018, position, 720);
        break;
      case 'torch-toggle':
        noiseBurst(.035, .018, position, 1700);
        break;
      case 'map-found':
        noiseBurst(.13, .015, position, 1100);
        tone({ frequency: 587.33, duration: .19, level: .018, type: 'sine' }, position);
        tone({ frequency: 784, duration: .23, level: .016, type: 'sine', offset: .15 }, position);
        break;
    }
  }

  function setMasterVolume() {
    if (!master || !context || context.state === 'closed') return;
    const value = muted ? 0 : volume;
    try { master.gain.setTargetAtTime(value, context.currentTime, .04); } catch { master.gain.value = value; }
  }

  return {
    async start() {
      if (disposed) return;
      if (!context) {
        const Context = globalThis.AudioContext;
        if (typeof Context !== 'function') return;
        let nextContext: AudioContext;
        try {
          nextContext = new Context();
        } catch {
          return;
        }
        try {
          const nextMaster = nextContext.createGain();
          nextMaster.gain.value = muted ? 0 : volume;
          const limiter = nextContext.createDynamicsCompressor();
          limiter.threshold.setValueAtTime(-24, nextContext.currentTime);
          limiter.knee.setValueAtTime(24, nextContext.currentTime);
          limiter.ratio.setValueAtTime(3, nextContext.currentTime);
          limiter.attack.setValueAtTime(.01, nextContext.currentTime);
          limiter.release.setValueAtTime(.25, nextContext.currentTime);
          nextMaster.connect(limiter);
          limiter.connect(nextContext.destination);
          context = nextContext; master = own(nextMaster); own(limiter);
        } catch {
          try { void nextContext.close().catch(() => {}); } catch { /* A broken audio graph must not block play. */ }
          return;
        }
      }
      if (context.state === 'closed') return;
      try { if (context.state !== 'running') await context.resume(); } catch { return; }
      if (disposed || !context || contextIsClosed(context)) return;
      started = true;
      startAmbience();
      setMasterVolume();
      if (paused) {
        try { await context.suspend(); } catch { /* Pause state is retained if suspension is unsupported. */ }
      }
    },
    cue(id, position) {
      if (!started || disposed || paused) return;
      if (id === 'night-ambience') { startAmbience(); return; }
      if ((id === 'footstep' || id === 'engine-stall') && position && position.every(Number.isFinite)) {
        try { updateZoneMix(position); } catch { /* Zone ambience is optional and must not interrupt gameplay. */ }
      }
      try { playCue(id, position); } catch { /* Audio is optional and must not interrupt gameplay. */ }
    },
    setPaused(value) {
      if (paused === value) return;
      paused = value;
      if (!started || !context || context.state === 'closed') return;
      try {
        const operation = value ? context.suspend() : context.resume();
        void operation.catch(() => { /* Browser audio availability may change while the game is open. */ });
      } catch { /* Browsers without a working audio device remain playable. */ }
    },
    setVolume(value, mute) {
      volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : QUIET_VOLUME;
      muted = mute;
      setMasterVolume();
    },
    dispose() {
      if (disposed) return;
      disposed = true; started = false;
      for (const source of sources) {
        try { source.stop(); } catch { /* It may already have ended or the context may be closed. */ }
      }
      sources.clear();
      disconnect([...nodes]);
      zoneLayers.clear();
      nightBedGain = undefined;
      if (context && context.state !== 'closed') {
        try { void context.close().catch(() => {}); } catch { /* Teardown must stay safe on unsupported devices. */ }
      }
    },
  };
}

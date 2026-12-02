import type { AudioCueId, GameAudio } from '../contracts';
import type { LevelId } from '../world/levels/layout';
import { createOpeningMedia, type OpeningMediaController } from './opening';
import { ZONE_ACOUSTICS, buildZoneLayer } from './zones';
import {
  createSeededRandom, makeBambooClapper, makeBuffaloLow, makeChildCounting,
  makeCicadas, makeDistantDog, makeFrogPond, makeNoise, makeOwlHoot, makeRoosterCrow,
} from './textures';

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
  let openingControl: OpeningMediaController | undefined;
  let graphGeneration = 0;
  let started = false, ambienceStarted = false, paused = false, disposed = false;
  let volume = QUIET_VOLUME, muted = false;
  let burstSeed = 0;
  let nightBedGain: GainNode | undefined;
  let childCountingGain: GainNode | undefined;
  let zoneAmbienceStarted = false;
  const sources = new Set<AudioScheduledSourceNode>();
  const nodes = new Set<AudioNode>();
  const zoneLayers = new Map<LevelId, GainNode>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const scheduleRandom = createSeededRandom(0x9f2c61);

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

  function scheduleRareSound(buffer: AudioBuffer, gainValue: number, filterFreq: number, minGapMs: number, maxGapMs: number) {
    const playOnce = () => {
      if (disposed || paused || !context || !master) return;
      const owned: AudioNode[] = [];
      try {
        const source = own(context.createBufferSource()); owned.push(source);
        const filter = own(context.createBiquadFilter()); owned.push(filter);
        const envelope = own(context.createGain()); owned.push(envelope);
        source.buffer = buffer;
        filter.type = 'lowpass'; filter.frequency.value = filterFreq;
        envelope.gain.value = gainValue;
        source.connect(filter); filter.connect(envelope); envelope.connect(nightBedGain ?? master);
        finishWhenEnded(source, owned);
        source.start();
      } catch {
        disconnect(owned);
      }
    };
    const scheduleNext = () => {
      if (disposed) return;
      const gap = minGapMs + scheduleRandom() * (maxGapMs - minGapMs);
      const timer = setTimeout(() => {
        timers.delete(timer);
        playOnce();
        scheduleNext();
      }, gap);
      timers.add(timer);
    };
    scheduleNext();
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

      const frogs = own(context.createBufferSource());
      const frogGain = own(context.createGain());
      frogs.buffer = makeFrogPond(context, 0x4a91c2); frogs.loop = true;
      frogGain.gain.value = .03;
      frogs.connect(frogGain); frogGain.connect(bed);
      finishWhenEnded(frogs, [frogs, frogGain]);
      frogs.start();

      const clapper = own(context.createBufferSource());
      const clapperFilter = own(context.createBiquadFilter());
      const clapperGain = own(context.createGain());
      clapper.buffer = makeBambooClapper(context, 0x5b02d3); clapper.loop = true;
      clapperFilter.type = 'highpass'; clapperFilter.frequency.value = 900;
      clapperGain.gain.value = .024;
      clapper.connect(clapperFilter); clapperFilter.connect(clapperGain); clapperGain.connect(bed);
      finishWhenEnded(clapper, [clapper, clapperFilter, clapperGain]);
      clapper.start();

      const child = own(context.createBufferSource());
      const childFilter = own(context.createBiquadFilter());
      const childGain = own(context.createGain());
      child.buffer = makeChildCounting(context, 0x6c73e4); child.loop = true;
      childFilter.type = 'lowpass'; childFilter.frequency.value = 1050;
      childGain.gain.value = .012;
      child.connect(childFilter); childFilter.connect(childGain); childGain.connect(bed);
      finishWhenEnded(child, [child, childFilter, childGain]);
      child.start();
      childCountingGain = childGain;

      scheduleRareSound(makeRoosterCrow(context, 0x1c5e2a), .02, 1100, 150000, 320000);
      scheduleRareSound(makeBuffaloLow(context, 0x2d7f31), .018, 700, 180000, 360000);
      scheduleRareSound(makeOwlHoot(context, 0x3ea142), .024, 1400, 90000, 240000);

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
    const gateZone = ZONE_ACOUSTICS.find(zone => zone.id === 'level-01');
    if (childCountingGain && gateZone) {
      const dx = position[0] - gateZone.origin[0];
      const dz = position[2] - gateZone.origin[2];
      const distance = Math.hypot(dx, dz);
      const influence = Math.max(0, Math.min(1, 1 - distance / (gateZone.radius * 2.2)));
      const eased = influence * influence * (3 - 2 * influence);
      const childValue = .012 + eased * .022;
      try { childCountingGain.gain.setTargetAtTime(childValue, now, .9); } catch { childCountingGain.gain.value = childValue; }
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
      case 'hunt-warning': {
        const wellZone = ZONE_ACOUSTICS.find(zone => zone.id === 'level-02');
        let gentle = false;
        if (wellZone && position) {
          const dx = position[0] - wellZone.origin[0];
          const dz = position[2] - wellZone.origin[2];
          gentle = Math.hypot(dx, dz) <= wellZone.radius;
        }
        if (gentle) {
          noiseBurst(.09, .018, position, 760);
          tone({ frequency: 260, endFrequency: 215, duration: .22, level: .018, type: 'sine' }, position);
        } else {
          noiseBurst(.07, .03, position, 260);
          tone({ frequency: 190, endFrequency: 148, duration: .16, level: .026, type: 'triangle' }, position);
          tone({ frequency: 232, endFrequency: 188, duration: .13, level: .022, type: 'triangle', offset: .22 }, position);
        }
        break;
      }
      case 'hunt-caught':
        noiseBurst(.24, .052, position, 220);
        tone({ frequency: 220, endFrequency: 38, duration: .28, level: .036, type: 'sawtooth' }, position);
        break;
    }
  }

  function setMasterVolume() {
    if (!master || !context || context.state === 'closed') return;
    const value = muted ? 0 : volume;
    try {
      master.gain.setTargetAtTime(value, context.currentTime, .04);
    } catch {
      try {
        master.gain.value = value;
      } catch {
        openingControl?.invalidate('media-error');
        for (const timer of timers) clearTimeout(timer);
        timers.clear();
        for (const source of sources) {
          try { source.stop(); } catch {}
          try { source.disconnect(); } catch {}
          try { if ('buffer' in source) source.buffer = null; } catch {}
          source.onended = null;
        }
        sources.clear();
        disconnect([...nodes]);
        zoneLayers.clear();
        const active = context;
        context = undefined;
        master = undefined;
        started = false;
        ambienceStarted = false;
        if (active.state !== 'closed') {
          try { void active.close().catch(() => {}); } catch {}
        }
      }
    }
  }

  const audioBase: Omit<GameAudio, 'opening'> = {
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
          graphGeneration++;
        } catch {
          openingControl?.invalidate('media-error');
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
      if (openingControl?.holds()) return;
      if (!started || disposed || paused) return;
      if (id === 'night-ambience') { startAmbience(); return; }
      if ((id === 'footstep' || id === 'engine-stall') && position && position.every(Number.isFinite)) {
        try { updateZoneMix(position); } catch { /* Zone ambience is optional and must not interrupt gameplay. */ }
      }
      try { playCue(id, position); } catch { /* Audio is optional and must not interrupt gameplay. */ }
    },
    setPaused(value) {
      if (value === true) openingControl?.cancelArmedOrPlaying();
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
      openingControl?.dispose();
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      for (const source of sources) {
        try { source.stop(); } catch { /* It may already have ended or the context may be closed. */ }
      }
      sources.clear();
      disconnect([...nodes]);
      zoneLayers.clear();
      nightBedGain = undefined;
      childCountingGain = undefined;
      if (context && context.state !== 'closed') {
        try { void context.close().catch(() => {}); } catch { /* Teardown must stay safe on unsupported devices. */ }
      }
    },
  };
  openingControl = createOpeningMedia({
    start: () => audio.start(),
    graph: () => context && master && !contextIsClosed(context)
      ? { context, generation: graphGeneration, input: master, ready: started && ambienceStarted }
      : null,
    paused: () => paused,
    pauseForPreparation() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      for (const source of sources) {
        try { source.stop(); } catch {}
        try { source.disconnect(); } catch {}
      }
      sources.clear();
    },
    retireLegacy() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      for (const source of sources) {
        try { source.stop(); } catch {}
        try { source.disconnect(); } catch {}
      }
      sources.clear();
    },
  });
  const audio: GameAudio = {
    ...audioBase,
    opening: openingControl.api,
  };
  return audio;
}

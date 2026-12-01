function prng(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return state / 0x80000000;
  };
}

function makeBuffer(context: AudioContext, seconds: number): { buffer: AudioBuffer; samples: Float32Array; sampleRate: number; length: number } {
  const sampleRate = context.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = context.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);
  return { buffer, samples, sampleRate, length };
}

export function makeNoise(context: AudioContext, seconds: number, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, seconds);
  const next = prng(seed);
  let low = 0;
  const edge = Math.max(1, Math.floor(sampleRate * .025));
  for (let i = 0; i < length; i++) {
    const white = (next() * 2 - 1) * .7;
    low += (white - low) * .012;
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = low * Math.max(0, fade);
  }
  return buffer;
}

export function makeCicadas(context: AudioContext): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 4);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const pulse = time % .09;
    const chirp = pulse < .046 ? Math.sin(Math.PI * pulse / .046) ** 2 : 0;
    const phrase = time % 1.15;
    const phraseFade = Math.min(1, phrase / .045, (.91 - phrase) / .14);
    samples[i] = Math.sin(2 * Math.PI * (5450 + 110 * Math.sin(2 * Math.PI * .7 * time)) * time)
      * chirp * Math.max(0, phraseFade) * .085;
  }
  return buffer;
}

export function makeDistantDog(context: AudioContext): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 8);
  const next = prng(0x34851);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const phraseTime = time % 8;
    const first = phraseTime - .65, second = phraseTime - .98;
    const barkTime = first >= 0 && first < .2 ? first : second >= 0 && second < .2 ? second : -1;
    if (barkTime < 0) continue;
    const envelope = Math.sin(Math.PI * barkTime / .2) ** 1.5;
    const pitch = 138 - 76 * barkTime / .2;
    const rasp = next() * 2 - 1;
    samples[i] = envelope * (.56 * Math.sin(2 * Math.PI * pitch * barkTime)
      + .2 * Math.sin(4 * Math.PI * pitch * barkTime) + .12 * rasp) * .24;
  }
  return buffer;
}

export function makeBambooCreak(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 5.2);
  const next = prng(seed);
  let rustleLow = 0;
  const creakStart = .021 * length, creakDuration = .45;
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const white = (next() * 2 - 1) * .5;
    rustleLow += (white - rustleLow) * .05;
    const rustle = rustleLow * .34;
    const creakTime = time - creakStart / sampleRate;
    let creak = 0;
    if (creakTime >= 0 && creakTime < creakDuration) {
      const envelope = Math.sin(Math.PI * creakTime / creakDuration) ** 1.6;
      const pitch = 150 - 55 * (creakTime / creakDuration);
      creak = Math.sin(2 * Math.PI * pitch * creakTime) * envelope * .6;
    }
    const edge = Math.min(1, i / (sampleRate * .03), (length - 1 - i) / (sampleRate * .03));
    samples[i] = (rustle + creak) * Math.max(0, edge) * .3;
  }
  return buffer;
}

export function makeWaterDrip(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 5.4);
  const next = prng(seed);
  const dripTimes = [1.4 + next() * 1.1, 3.1 + next() * 1.6];
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const dripAt of dripTimes) {
      const dripTime = time - dripAt;
      if (dripTime >= 0 && dripTime < .34) {
        const pingEnvelope = Math.exp(-dripTime * 22);
        const pingPitch = 1000 + 950 * Math.exp(-dripTime * 70);
        const plonkEnvelope = dripTime < .09 ? Math.sin(Math.PI * dripTime / .09) : 0;
        value += Math.sin(2 * Math.PI * pingPitch * dripTime) * pingEnvelope * .5
          + Math.sin(2 * Math.PI * 170 * dripTime) * plonkEnvelope * .35;
      }
    }
    const edge = Math.min(1, i / (sampleRate * .02), (length - 1 - i) / (sampleRate * .02));
    samples[i] = value * Math.max(0, edge) * .4;
  }
  return buffer;
}

export function makeRoofWindGust(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 6);
  const next = prng(seed);
  let low = 0;
  const edge = Math.max(1, Math.floor(sampleRate * .03));
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const white = (next() * 2 - 1) * .7;
    low += (white - low) * .018;
    const gust = .55 + .45 * Math.sin(2 * Math.PI * .15 * time + Math.sin(time * .37));
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = low * gust * Math.max(0, fade) * .5;
  }
  return buffer;
}

export function makeEerieDrone(context: AudioContext): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 9);
  const tickTime = .69 * 9;
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const drone = .62 * Math.sin(2 * Math.PI * 42 * time) + .38 * Math.sin(2 * Math.PI * 63 * time + 1.1);
    const tickDelta = time - tickTime;
    let tick = 0;
    if (tickDelta >= 0 && tickDelta < .18) {
      tick = Math.sin(2 * Math.PI * 3200 * tickDelta) * Math.exp(-tickDelta * 28) * .35;
    }
    const edge = Math.min(1, i / (sampleRate * .05), (length - 1 - i) / (sampleRate * .05));
    samples[i] = (drone * .22 + tick) * Math.max(0, edge);
  }
  return buffer;
}

export function makePondLap(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 7);
  const next = prng(seed);
  let low = 0;
  const edge = Math.max(1, Math.floor(sampleRate * .03));
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const white = (next() * 2 - 1) * .6;
    low += (white - low) * .009;
    const lap = .5 + .5 * Math.sin(2 * Math.PI * .22 * time);
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = low * lap * Math.max(0, fade) * .55;
  }
  return buffer;
}

export function makeWoodCreak(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 8);
  const next = prng(seed);
  const creakAt = 1.6 + next() * 4.6, creakDuration = .62;
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const creakTime = time - creakAt;
    let value = 0;
    if (creakTime >= 0 && creakTime < creakDuration) {
      const envelope = Math.sin(Math.PI * creakTime / creakDuration) ** 1.4;
      const pitch = 95 - 37 * (creakTime / creakDuration);
      const rasp = (next() * 2 - 1) * .25;
      value = (Math.sin(2 * Math.PI * pitch * creakTime) * .75 + rasp) * envelope;
    }
    const edge = Math.min(1, i / (sampleRate * .02), (length - 1 - i) / (sampleRate * .02));
    samples[i] = value * Math.max(0, edge) * .4;
  }
  return buffer;
}

export function makeIncenseCrackle(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 6);
  const next = prng(seed);
  const crackleCount = 6;
  const crackleTimes: number[] = [];
  for (let c = 0; c < crackleCount; c++) crackleTimes.push(.3 + next() * 5.3);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const crackleAt of crackleTimes) {
      const crackleTime = time - crackleAt;
      if (crackleTime >= 0 && crackleTime < .025) {
        value += (next() * 2 - 1) * Math.exp(-crackleTime * 180);
      }
    }
    const edge = Math.min(1, i / (sampleRate * .02), (length - 1 - i) / (sampleRate * .02));
    samples[i] = value * Math.max(0, edge) * .22;
  }
  return buffer;
}

export function makeTempleBell(context: AudioContext): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 11);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const envelope = Math.exp(-time * .95);
    const strike = (
      Math.sin(2 * Math.PI * 196 * time) * .6
      + Math.sin(2 * Math.PI * 294 * time) * .32
      + Math.sin(2 * Math.PI * 588 * time) * .12
    ) * envelope;
    const edge = Math.min(1, i / (sampleRate * .01), (length - 1 - i) / (sampleRate * .01));
    samples[i] = strike * Math.max(0, edge) * .4;
  }
  return buffer;
}

export function createSeededRandom(seed: number): () => number {
  return prng(seed);
}

export function makeChildCounting(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 9.4);
  const next = prng(seed);
  type Syllable = { start: number; duration: number; f0: number; f1: number; f2: number };
  const syllables: Syllable[] = [];
  let cursor = .5;
  const syllableCount = 7;
  for (let index = 0; index < syllableCount; index++) {
    const syllableDuration = .12 + next() * .09;
    syllables.push({
      start: cursor,
      duration: syllableDuration,
      f0: 300 + next() * 140,
      f1: 650 + next() * 450,
      f2: 1750 + next() * 900,
    });
    cursor += syllableDuration + (index === syllableCount - 1 ? 0 : .5 + next() * .3);
  }
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const syllable of syllables) {
      const local = time - syllable.start;
      if (local < 0 || local > syllable.duration) continue;
      const envelope = Math.sin(Math.PI * Math.min(1, local / syllable.duration));
      const wobble = 1 + .02 * Math.sin(2 * Math.PI * 5.5 * local);
      let partial = 0;
      for (let harmonic = 1; harmonic <= 11; harmonic++) {
        const freq = syllable.f0 * harmonic * wobble;
        if (freq > 3800) break;
        const formant = Math.exp(-((freq - syllable.f1) ** 2) / (2 * 230 * 230))
          + .55 * Math.exp(-((freq - syllable.f2) ** 2) / (2 * 380 * 380));
        partial += Math.sin(2 * Math.PI * freq * local) * formant / harmonic;
      }
      value += partial * envelope;
    }
    samples[i] = value * .11;
  }
  const dry = Float32Array.from(samples);
  const taps: Array<[number, number]> = [[.21, .22], [.44, .11]];
  for (const [delaySeconds, amount] of taps) {
    const offset = Math.floor(sampleRate * delaySeconds);
    for (let i = offset; i < length; i++) samples[i] += dry[i - offset] * amount;
  }
  const edge = Math.max(1, Math.floor(sampleRate * .08));
  for (let i = 0; i < length; i++) {
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] *= Math.max(0, fade);
  }
  return buffer;
}

export function makeFrogPond(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 4.2);
  const next = prng(seed);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const pulse = time % .52;
    const croak = pulse < .09 ? Math.sin(Math.PI * pulse / .09) ** 2 : 0;
    const rasp = (next() * 2 - 1) * .4;
    samples[i] = (Math.sin(2 * Math.PI * 185 * time) * .5 + rasp) * croak * .14;
  }
  return buffer;
}

export function makeBambooClapper(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 6.4);
  const next = prng(seed);
  const clackCount = 6;
  const clackTimes: number[] = [];
  for (let c = 0; c < clackCount; c++) clackTimes.push(next() * 6.1);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const clackAt of clackTimes) {
      const local = time - clackAt;
      if (local >= 0 && local < .05) value += (next() * 2 - 1) * Math.exp(-local * 120);
    }
    const edge = Math.min(1, i / (sampleRate * .02), (length - 1 - i) / (sampleRate * .02));
    samples[i] = value * Math.max(0, edge) * .2;
  }
  return buffer;
}

export function makeRoosterCrow(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 2.3);
  const next = prng(seed);
  const notes: Array<[number, number, number]> = [[0, .3, 760], [.32, .22, 900], [.58, .55, 640]];
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const [start, duration, pitch] of notes) {
      const local = time - start;
      if (local < 0 || local > duration) continue;
      const envelope = Math.sin(Math.PI * Math.min(1, local / duration)) ** 1.3;
      const rasp = (next() * 2 - 1) * .08;
      value += (Math.sin(2 * Math.PI * pitch * local) * .6 + Math.sin(4 * Math.PI * pitch * local) * .25 + rasp) * envelope;
    }
    const edge = Math.min(1, i / (sampleRate * .02), (length - 1 - i) / (sampleRate * .02));
    samples[i] = value * Math.max(0, edge) * .3;
  }
  return buffer;
}

export function makeBuffaloLow(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 2.6);
  const next = prng(seed);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const envelope = time < 1.9 ? Math.sin(Math.PI * Math.min(1, time / 1.9)) ** .6 : Math.max(0, 1 - (time - 1.9) / .5);
    const rasp = (next() * 2 - 1) * .05;
    const pitch = 72 + 4 * Math.sin(2 * Math.PI * .6 * time);
    samples[i] = (Math.sin(2 * Math.PI * pitch * time) * .7 + Math.sin(4 * Math.PI * pitch * time) * .2 + rasp) * envelope * .32;
  }
  return buffer;
}

export function makeOwlHoot(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 2.6);
  const next = prng(seed);
  const hoots: Array<[number, number, number]> = [[.15, .42, 520], [.85, .5, 460]];
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const [start, duration, pitch] of hoots) {
      const local = time - start;
      if (local < 0 || local > duration) continue;
      const envelope = Math.sin(Math.PI * Math.min(1, local / duration)) ** 1.4;
      const rasp = (next() * 2 - 1) * .04;
      value += (Math.sin(2 * Math.PI * pitch * local) + rasp) * envelope;
    }
    samples[i] = value * .22;
  }
  return buffer;
}

function quantizeStep(value: number, levels: number): number {
  return Math.round(value * levels) / levels;
}

export function makeNarratorVoice(context: AudioContext, seed: number, lines: readonly string[]): AudioBuffer {
  const next = prng(seed);
  type Syllable = { start: number; duration: number; f0: number; f1: number; f2: number };
  const syllables: Syllable[] = [];
  let cursor = .3;
  for (const line of lines) {
    const words = line.trim().split(/\s+/).filter(Boolean);
    const count = Math.max(1, words.length);
    for (let index = 0; index < count; index++) {
      const duration = .2 + next() * .09;
      syllables.push({
        start: cursor,
        duration,
        f0: 95 + next() * 55,
        f1: 500 + next() * 260,
        f2: 1250 + next() * 550,
      });
      cursor += duration + .07 + next() * .04;
    }
    cursor += .45 + next() * .2;
  }
  const totalSeconds = cursor + .4;
  const { buffer, samples, sampleRate, length } = makeBuffer(context, totalSeconds);
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;
    for (const syllable of syllables) {
      const local = time - syllable.start;
      if (local < 0 || local > syllable.duration) continue;
      const envelope = Math.sin(Math.PI * Math.min(1, local / syllable.duration));
      const wobble = 1 + .008 * Math.sin(2 * Math.PI * 3.2 * local);
      let partial = 0;
      for (let harmonic = 1; harmonic <= 9; harmonic++) {
        const freq = syllable.f0 * harmonic * wobble;
        if (freq > 3200) break;
        const formant = Math.exp(-((freq - syllable.f1) ** 2) / (2 * 190 * 190))
          + .5 * Math.exp(-((freq - syllable.f2) ** 2) / (2 * 320 * 320));
        partial += Math.sin(2 * Math.PI * freq * local) * formant / harmonic;
      }
      value += partial * envelope;
    }
    samples[i] = value * .16;
  }
  const crushLevels = 10;
  for (let i = 0; i < length; i++) samples[i] = quantizeStep(Math.max(-1, Math.min(1, samples[i])), crushLevels);
  let muffled = 0;
  for (let i = 0; i < length; i++) {
    muffled += (samples[i] - muffled) * .35;
    samples[i] = muffled;
  }
  const dry = Float32Array.from(samples);
  const taps: Array<[number, number]> = [[.09, .22], [.19, .12], [.33, .06]];
  for (const [delaySeconds, amount] of taps) {
    const offset = Math.floor(sampleRate * delaySeconds);
    for (let i = offset; i < length; i++) samples[i] += dry[i - offset] * amount;
  }
  const edge = Math.max(1, Math.floor(sampleRate * .06));
  for (let i = 0; i < length; i++) {
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = Math.max(-.9, Math.min(.9, samples[i] * Math.max(0, fade) * .5));
  }
  return buffer;
}

export function makeLightBreeze(context: AudioContext, seed: number): AudioBuffer {
  const { buffer, samples, sampleRate, length } = makeBuffer(context, 5);
  const next = prng(seed);
  let low = 0;
  const edge = Math.max(1, Math.floor(sampleRate * .025));
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const white = (next() * 2 - 1) * .7;
    low += (white - low) * .05;
    const airy = white - low;
    const swell = .6 + .4 * Math.sin(2 * Math.PI * .19 * time);
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = airy * swell * Math.max(0, fade) * .45;
  }
  return buffer;
}

import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/package.json');
const { chromium } = require('@playwright/test');
const output = '/tmp/mgl-audio01-pilot-pcm';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const [sampleRate, recipe] of [[44100, 'bed'], [44100, 'controls-stress'], [44100, 'near-cues'], [48000, 'bed'], [48000, 'controls-stress'], [48000, 'near-cues']]) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    const channels = [[], []];
    let traceWrites = Promise.resolve();
    page.on('console', message => { if (message.text().startsWith('PCM_TRACE')) traceWrites = traceWrites.then(() => fs.appendFile(path.join(output, 'trace.log'), message.text() + '\n')); });
    await page.exposeFunction('persistPCMChunk', (channel, base64) => {
      if (!Number.isInteger(channel) || channel < 0 || channel > 1) throw Error('invalid channel');
      channels[channel].push(Buffer.from(base64, 'base64'));
    });
    await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle' });
    const evaluation = page.evaluate(async ({ sampleRate, recipe }) => {
      const { createAudio } = await import('/src/ma-giau-lac/audio/index.ts');
      const seconds = recipe === 'bed' ? 60 : recipe === 'near-cues' ? 23 : 8;
      const off = new OfflineAudioContext(2, Math.ceil(sampleRate * seconds), sampleRate);
      const nativeResume = off.resume.bind(off);
      const original = globalThis.AudioContext;
      let closed = false;
      const adapter = new Proxy(off, { get(target, key) {
        if (key === 'state') return closed ? 'closed' : 'running';
        if (key === 'resume') return async () => {};
        if (key === 'close') return async () => { closed = true; };
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      } });
      const trace = stage => console.log('PCM_TRACE ' + JSON.stringify({ sampleRate, recipe, stage, time: off.currentTime, state: off.state }));
      globalThis.AudioContext = function OfflineAdapter() { return adapter; };
      let audio;
      try {
        audio = createAudio(); audio.setVolume(1, false); await audio.start();
        if (recipe !== 'bed') { audio.cue('interact', [0, 0, 0]); trace('warmup:interact:origin'); }
        const controls = [];
        const at = (time, action) => controls.push(off.suspend(time).then(async () => { trace('suspended:' + time); action(); trace('action:' + time); await nativeResume(); trace('resumed:' + time); }));
        if (recipe === 'controls-stress') {
          at(.5, () => audio.cue('footstep'));
          at(1, () => audio.cue('torch-toggle'));
          at(1.5, () => audio.cue('interact', [4, 1, -3]));
          at(2, () => audio.cue('map-found', [4, 1, -3]));
          at(2.5, () => audio.cue('engine-stall'));
          at(3, () => { for (let n = 0; n < 32; n++) for (const id of ['footstep', 'interact', 'map-found', 'torch-toggle']) audio.cue(id); });
          at(4, () => audio.setPaused(true));
          at(4.1, () => audio.cue('torch-toggle'));
          at(4.4, () => audio.setPaused(false));
          at(5, () => audio.setVolume(1, true));
          at(5.1, () => audio.cue('map-found'));
          at(5.4, () => audio.setVolume(1, false));
          at(6, () => audio.setVolume(0, false));
          at(6.4, () => audio.setVolume(1, false));
        }
        if (recipe === 'near-cues') {
          const fixtures = [ [.5, 'interact', 'missing'], [1.2, 'map-found', 'missing'], [2, 'interact', 'origin'], [2.7, 'map-found', 'origin'], [3.5, 'interact', 'one-metre'], [4.2, 'map-found', 'one-metre'], [5, 'interact', 'reach'], [5.7, 'map-found', 'reach'], [7, 'torch-toggle', 'phase-a'], [9, 'torch-toggle', 'phase-b'] ];
          const positions = { origin: [0, 0, 0], 'one-metre': [0, 0, -1], reach: [0, 0, -2.2] };
          for (const [offset, volume] of [[0, 1], [12, .55]]) for (const [time, id, fixture] of fixtures) at(time + offset, () => { trace('cue:' + id + ':' + fixture + ':volume' + volume); audio.cue(id, positions[fixture]); });
          at(12, () => { trace('volume:0.55'); audio.setVolume(.55, false); });
        }
        trace('render-start'); const rendered = await off.startRendering(); trace('render-done'); await Promise.all(controls);
        const stats = (buffer, start = 0, end = buffer.duration) => {
          let peak = 0, sum = 0, mean = 0, count = 0, nonFinite = 0;
          const first = Math.ceil(start * buffer.sampleRate), last = Math.min(buffer.length, Math.floor(end * buffer.sampleRate));
          for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
            const data = buffer.getChannelData(channel);
            for (let i = first; i < last; i++) { const value = data[i]; if (!Number.isFinite(value)) nonFinite++; peak = Math.max(peak, Math.abs(value)); sum += value * value; mean += value; count++; }
          }
          return { peak, peakDbFS: peak ? 20 * Math.log10(peak) : null, rms: Math.sqrt(sum / count), rmsDbFS: sum ? 10 * Math.log10(sum / count) : null, mean: mean / count, count, nonFinite };
        };
        const resampler = new OfflineAudioContext(2, rendered.length * 4, sampleRate * 4);
        const source = resampler.createBufferSource(); source.buffer = rendered; source.connect(resampler.destination); source.start();
        const oversampled = await resampler.startRendering();
        const result = { sampleRate, recipe, duration: seconds, entire: stats(rendered), steady: stats(rendered, .25, seconds), oversampled4x: stats(oversampled), silence: recipe === 'controls-stress' ? { paused: stats(rendered, 4.04, 4.39), muted: stats(rendered, 5.04, 5.39), zeroVolume: stats(rendered, 6.04, 6.39) } : null };
        for (let channel = 0; channel < rendered.numberOfChannels; channel++) {
          const bytes = new Uint8Array(rendered.getChannelData(channel).buffer);
          for (let start = 0; start < bytes.length; start += 32768) {
            const chunk = bytes.subarray(start, start + 32768);
            let text = ''; for (const byte of chunk) text += String.fromCharCode(byte);
            await globalThis.persistPCMChunk(channel, btoa(text));
          }
        }
        return result;
      } finally { audio?.dispose(); globalThis.AudioContext = original; }
    }, { sampleRate, recipe });
    let deadline;
    const result = await Promise.race([evaluation, new Promise((_, reject) => { deadline = setTimeout(() => reject(Error('Native PCM recipe deadline 45s: ' + sampleRate + ':' + recipe)), 45000); })]).finally(() => clearTimeout(deadline));
    await traceWrites;
    for (let channel = 0; channel < 2; channel++) await fs.writeFile(path.join(output, `${sampleRate}-${recipe}-ch${channel}.f32le`), Buffer.concat(channels[channel]));
    const pcm = channels.map(parts => Buffer.concat(parts));
    const frames = pcm[0].length / 4;
    const wave = Buffer.alloc(44 + frames * 4);
    wave.write('RIFF', 0); wave.writeUInt32LE(wave.length - 8, 4); wave.write('WAVEfmt ', 8); wave.writeUInt32LE(16, 16); wave.writeUInt16LE(1, 20); wave.writeUInt16LE(2, 22); wave.writeUInt32LE(sampleRate, 24); wave.writeUInt32LE(sampleRate * 4, 28); wave.writeUInt16LE(4, 32); wave.writeUInt16LE(16, 34); wave.write('data', 36); wave.writeUInt32LE(wave.length - 44, 40);
    for (let i = 0; i < frames; i++) for (let ch = 0; ch < 2; ch++) wave.writeInt16LE(Math.round(Math.max(-1, Math.min(1, pcm[ch].readFloatLE(i * 4))) * 32767), 44 + i * 4 + ch * 2);
    await fs.writeFile(path.join(output, `${sampleRate}-${recipe}.wav`), wave);
    result.pageErrors = errors; results.push(result);
    await fs.writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(result)); await page.close();
  }
} finally { await browser.close(); }
const failed = results.some(result => result.pageErrors.length || result.entire.nonFinite || result.entire.peak > 10 ** (-3 / 20) || result.oversampled4x.peak > 10 ** (-1 / 20) || (result.recipe === 'bed' && (result.steady.rmsDbFS === null || result.steady.rmsDbFS < -42 || result.steady.rmsDbFS > -30)) || (result.silence && Object.values(result.silence).some(value => value.peak > 10 ** (-90 / 20))));
process.exitCode = failed ? 1 : 0;

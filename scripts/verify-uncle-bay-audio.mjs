import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const output = path.resolve('test-results/uncle-bay/audio-module');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  const failures = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && response.url().includes('/uncle-bay/')) failures.push({ url: response.url(), status: response.status() }); });
  await page.route('**/__uncle-bay-audio-check', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><button id="start">Start audio check</button>' }));
  await page.addInitScript(() => {
    const Base = window.AudioContext;
    window.__contexts = [];
    window.AudioContext = class extends Base {
      constructor(...args) { super(...args); this.__gains = []; this.__sources = []; window.__contexts.push(this); }
      createGain() { const node = super.createGain(); this.__gains.push(node); return node; }
      createBufferSource() { const node = super.createBufferSource(); this.__sources.push(node); return node; }
    };
  });
  await page.goto('http://127.0.0.1:5174/__uncle-bay-audio-check');
  const moduleExists = await page.evaluate(async () => {
    const module = await import('/src/uncle-bay/audio.ts').catch(() => null);
    if (typeof module?.createAudio !== 'function') return false;
    window.__audio = module.createAudio();
    document.querySelector('#start').onclick = async () => { await window.__audio.start(); window.__started = true; };
    return true;
  });
  expect(moduleExists, 'Actual audio module must export createAudio').toBe(true);
  await page.locator('#start').click();
  await page.waitForFunction(() => window.__started === true);
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    window.__audio.update({ position: [0, 1.6, 3.8], yaw: Math.PI, pitch: 0, crouching: false });
    window.__audio.cue('torch-click');
    window.__audio.setVolume(.23, false);
  });
  const requestedVoice = await page.evaluate(async () => {
    const manifest = await fetch('/uncle-bay/audio/voice-manifest.json').then(response => response.json());
    const id = Object.keys(manifest)[0];
    window.__audio.voice(id, [0, 1.2, 7.5]);
    return manifest[id];
  });
  await page.waitForTimeout(800);
  const playing = await page.evaluate(() => {
    const ctx = window.__contexts[0];
    return { state: ctx?.state, sourceCount: ctx?.__sources.length, durations: ctx?.__sources.map(source => source.buffer?.duration), masterGain: ctx?.__gains[0]?.gain.value, listener: [ctx.listener.positionX.value, ctx.listener.positionY.value, ctx.listener.positionZ.value] };
  });
  expect(playing.state).toBe('running');
  expect(playing.sourceCount).toBeGreaterThanOrEqual(6);
  expect(playing.durations.some(duration => Math.abs(duration - .16) < .002)).toBe(true);
  expect(playing.durations.some(duration => Math.abs(duration - requestedVoice.seconds) < .002)).toBe(true);
  expect(playing.masterGain).toBeCloseTo(.23, 2);
  [0, 1.6, 3.8].forEach((value, index) => expect(playing.listener[index]).toBeCloseTo(value, 6));
  await page.evaluate(() => window.__audio.setVolume(1, true));
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__contexts[0].__gains[0].gain.value)).toBeLessThan(.001);
  await page.evaluate(() => window.__audio.setPaused(true));
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__contexts[0].state)).toBe('suspended');
  await page.evaluate(() => window.__audio.setPaused(false));
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__contexts[0].state)).toBe('running');
  await page.evaluate(() => window.__audio.dispose());
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__contexts[0].state)).toBe('closed');
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
  const report = { scope: 'Real Chrome WebAudio component, local decoded assets and gesture start; not integrated game events or human voice-quality review', playing, errors, failures, checked: ['gesture start', 'local WAV decode/source creation', 'listener pose', 'volume/mute', 'suspend/resume', 'dispose closes context'] };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); }

import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const fixture = `<!doctype html><html><body><canvas width="320" height="180"></canvas><script type="module">
import {GameplayRecording} from '/src/core/recording.ts';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const recording=new GameplayRecording(),created=[],revoked=[];
const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
URL.createObjectURL=blob=>{const url=create(blob);created.push(url);return url;};
URL.revokeObjectURL=url=>{revoked.push(url);return revoke(url);};
let color='rgb(220,40,40)',frame=0;
function draw(){ctx.fillStyle=color;ctx.fillRect(0,0,320,180);ctx.fillStyle='white';ctx.font='20px sans-serif';ctx.fillText('Actual local frame '+frame++,20,100);requestAnimationFrame(draw);}draw();
window.fixture={start(chapter){color=['rgb(220,40,40)','rgb(40,190,40)','rgb(40,40,220)','rgb(220,190,40)'][chapter-1]||'black';recording.start(canvas,chapter);},stop(){recording.stop();},dispose(){recording.dispose();},state(){return {chapters:[...recording.chapters],url:recording.url,created:[...created],revoked:[...revoked]};}};
</script></body></html>`;
interface RecordingFixture { start(chapter: number): void; stop(): void; dispose(): void; state(): { chapters: number[]; url?: string; created: string[]; revoked: string[] } }
declare global { interface Window { fixture: RecordingFixture } }

test.beforeEach(async ({ page }) => {
  await page.route('**/__qa-recording', route => route.fulfill({ contentType: 'text/html', body: fixture }));
  await page.goto('/__qa-recording');
  await expect.poll(() => page.evaluate(() => !!window.fixture)).toBe(true);
});

test('native recording contains actual canvas slices from chapters 1–4 and disposes its blob', async ({ page }) => {
  const source = readFileSync('src/core/recording.ts', 'utf8');
  await page.evaluate(() => window.fixture.start(5));
  expect(await page.evaluate(() => window.fixture.state().chapters)).toEqual([]);
  for (let chapter = 1; chapter <= 4; chapter++) {
    await page.evaluate(chapter => window.fixture.start(chapter), chapter);
    await page.waitForTimeout(6250); // Real MediaRecorder's six-second slices, without mocked clocks.
  }
  await expect.poll(() => page.evaluate(() => window.fixture.state().url)).toMatch(/^blob:/);
  const captured = await page.evaluate(async () => {
    const state = window.fixture.state(), blob = await (await fetch(state.url!)).blob();
    const video = document.createElement('video'); video.muted = true; video.src = state.url!; document.body.append(video);
    await new Promise<void>((resolve, reject) => { video.onloadeddata = () => resolve(); video.onerror = () => reject(Error('Recorded video cannot be decoded')); });
    video.currentTime = 1e6;
    await new Promise<void>(resolve => video.addEventListener('seeked', () => resolve(), { once: true }));
    const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 180; const ctx = canvas.getContext('2d')!;
    const colors: number[][] = [];
    for (const time of [1, 7, 13, 19]) {
      video.currentTime = time;
      await new Promise<void>(resolve => video.addEventListener('seeked', () => resolve(), { once: true }));
      ctx.drawImage(video, 0, 0); colors.push([...ctx.getImageData(4, 4, 1, 1).data].slice(0, 3));
    }
    return { ...state, bytes: blob.size, type: blob.type, width: video.videoWidth, height: video.videoHeight, colors };
  });
  expect(captured.chapters).toEqual([1, 2, 3, 4]);
  expect(captured.bytes).toBeGreaterThan(1000); expect(captured.bytes).toBeLessThanOrEqual(8_000_000);
  expect(captured.type).toContain('video/webm'); expect([captured.width, captured.height]).toEqual([320, 180]);
  for (const [index, rgb] of [[220, 40, 40], [40, 190, 40], [40, 40, 220], [220, 190, 40]].entries()) {
    for (let channel = 0; channel < 3; channel++) expect(Math.abs(captured.colors[index][channel] - rgb[channel]), `Actual chapter ${index + 1} pixels`).toBeLessThan(35);
  }
  await page.evaluate(() => window.fixture.dispose());
  expect(await page.evaluate(() => window.fixture.state().revoked)).toContain(captured.url);
  expect(readFileSync('src/core/recording.ts', 'utf8'), 'Source changed while validating native recording').toBe(source);
});

test('disposing during native asynchronous stop cannot create a late unowned blob URL', async ({ page }) => {
  await page.evaluate(() => window.fixture.start(1)); await page.waitForTimeout(650);
  await page.evaluate(() => window.fixture.dispose()); await page.waitForTimeout(400);
  const state = await page.evaluate(() => window.fixture.state());
  expect(state.url).toBeUndefined(); expect(state.created).toEqual([]);
});

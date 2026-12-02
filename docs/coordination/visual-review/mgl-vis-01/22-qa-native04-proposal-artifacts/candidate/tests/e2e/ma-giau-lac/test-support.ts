import { expect, test as base, type Page } from '@playwright/test';

const graphicsFailure = /GL_INVALID|INVALID_FRAMEBUFFER|framebuffer.*(?:incomplete|not complete|same size)|context (?:lost|creation failed)|WebGL: too many errors|cloneUniforms|Textures of render targets cannot be cloned/i;
const graphicsWarning = /WebGL|GL Driver Message|THREE\./i;
const harmlessGraphicsWarnings = [
  /GL Driver Message.*GPU stall due to ReadPixels/i,
  /Automatic fallback to software WebGL has been deprecated/i,
];

export const test = base.extend<{ runtimeFaults: string[] }>({
  runtimeFaults: [async ({ page, baseURL }, use) => {
    const faults: string[] = [];
    const allowedOrigin = baseURL ? new URL(baseURL).origin : null;
    page.on('pageerror', error => faults.push(`pageerror: ${error.message}`));
    page.on('console', message => {
      const text = message.text();
      if (message.type() === 'error' || graphicsFailure.test(text)) {
        faults.push(`console.${message.type()}: ${text}`);
      } else if (message.type() === 'warning' && graphicsWarning.test(text)
        && !harmlessGraphicsWarnings.some(pattern => pattern.test(text))) {
        faults.push(`graphics warning: ${text}`);
      }
    });
    page.on('requestfailed', request => faults.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ''}`));
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.protocol === 'blob:' || url.protocol === 'data:') return;
      if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== allowedOrigin) {
        faults.push(`external request: ${url.href}`);
      }
    });
    await use(faults);
    expect(faults, 'Runtime, WebGL and offline-network checks').toEqual([]);
  }, { auto: true }],
});

export { expect };

export async function settleRendering(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  await page.waitForTimeout(200);
}

export async function sampleLitScene(page: Page) {
  return page.locator('canvas').evaluate(async element => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('Gameplay canvas missing');
    const gl = element.getContext('webgl2');
    if (!gl) throw new Error('WebGL2 context unavailable');
    return new Promise<{ contextLost: boolean; width: number; height: number; mean: number; peak: number; brightSamples: number; sampleCount: number }>(resolve => {
      requestAnimationFrame(() => {
        const width = gl.drawingBufferWidth;
        const height = gl.drawingBufferHeight;
        let total = 0;
        let peak = 0;
        let brightSamples = 0;
        let sampleCount = 0;
        const pixel = new Uint8Array(4);
        for (const y of [0.35, 0.43, 0.51, 0.59]) {
          for (const x of [0.36, 0.40, 0.44, 0.48, 0.52, 0.56, 0.60, 0.64]) {
            gl.readPixels(Math.floor(width * x), Math.floor(height * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            const luma = pixel[0] * 0.2126 + pixel[1] * 0.7152 + pixel[2] * 0.0722;
            total += luma;
            peak = Math.max(peak, luma);
            brightSamples += Number(luma >= 64);
            sampleCount++;
          }
        }
        resolve({ contextLost: gl.isContextLost(), width, height, mean: total / sampleCount, peak, brightSamples, sampleCount });
      });
    });
  });
}

export async function readEarnedSave(page: Page) {
  return page.evaluate(() => {
    const value = localStorage.getItem('ma-giau-lac-save-v1');
    return value ? JSON.parse(value) : null;
  });
}

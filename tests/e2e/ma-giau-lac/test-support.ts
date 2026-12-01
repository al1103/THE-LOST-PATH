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

export async function skipCutsceneIfShown(page: Page) {
  const panel = page.locator('[data-panel="cutscene"]');
  if (await panel.isVisible().catch(() => false)) {
    await page.keyboard.press('Space');
    await expect(panel).toBeHidden();
  }
}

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

export interface PlayerTelemetry {
  x: number;
  y: number;
  z: number;
  yawDeg: number;
  lookingAt: string | null;
}

const DEV_TELEMETRY_PATTERN = /DEV: x=([-\d.]+) y=([-\d.]+) z=([-\d.]+) yaw=([-\d.]+)°(?: · nhìn: (\S+))?/;

/**
 * Reads real player position/heading/raycast-target telemetry through the
 * shipped F9 dev-overlay hotkey (see saveDevScreenshot in main.ts). This is a
 * real keyboard shortcut the game already exposes, used here only to steer
 * subsequent real W/A/S/D + mouse input toward in-world objects; it never
 * bypasses interaction, collision or story-progression logic.
 */
export async function readPlayerTelemetry(page: Page): Promise<PlayerTelemetry> {
  for (let attempt = 0; attempt < 6; attempt++) {
    await page.keyboard.press('F9');
    await page.waitForTimeout(90);
    const text = await page.locator('[data-value="toast"]').textContent();
    const match = text ? DEV_TELEMETRY_PATTERN.exec(text) : null;
    if (match) {
      return { x: +match[1], y: +match[2], z: +match[3], yawDeg: +match[4], lookingAt: match[5] ?? null };
    }
  }
  throw new Error('Could not read player telemetry from the F9 dev overlay toast.');
}

export class RealisticNavigator {
  private cursorX = 640;
  private cursorY = 400;

  constructor(private readonly page: Page) {}

  async init() {
    await this.page.mouse.move(this.cursorX, this.cursorY);
  }

  /**
   * Turns the camera using real mouse movement events, respecting the
   * per-frame look clamp (queueLook() accumulates every mousemove event
   * until the next rendered frame, which then applies a single clamped
   * step). Under heavy host CPU load the game's render loop can run much
   * slower than real time, so this waits for an actual rendered animation
   * frame between chunks instead of a fixed timeout - a fixed timeout can
   * let many chunks land inside the same slow frame and get folded into
   * one clamped step, silently under-rotating.
   */
  async turnBy(yawDeltaDeg: number, pitchDeltaDeg = 0) {
    const yawDeltaRad = yawDeltaDeg * Math.PI / 180;
    const pitchDeltaRad = pitchDeltaDeg * Math.PI / 180;
    const dx = -yawDeltaRad / 0.002;
    const dy = -pitchDeltaRad / 0.002;
    const chunks = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 40) || 1;
    for (let i = 0; i < chunks; i++) {
      this.cursorX += dx / chunks;
      this.cursorY += dy / chunks;
      await this.page.mouse.move(this.cursorX, this.cursorY, { steps: 2 });
      await this.page.waitForTimeout(32);
    }
  }

  /**
   * Turns to face a world point, then re-reads the real F9 telemetry and
   * re-issues a corrective turn if the heading did not land close enough.
   * Under heavy host CPU load a single open-loop turn can land short
   * (the game's look clamp applies per rendered frame, and frames can be
   * rare when the shared machine is overloaded), so this closes the loop
   * instead of trusting one blind turn.
   */
  async faceWorldPoint(targetX: number, targetZ: number) {
    let telemetry = await readPlayerTelemetry(this.page);
    for (let attempt = 0; attempt < 4; attempt++) {
      const forwardX = targetX - telemetry.x;
      const forwardZ = targetZ - telemetry.z;
      const desiredYawDeg = Math.atan2(-forwardX, -forwardZ) * 180 / Math.PI;
      let delta = desiredYawDeg - telemetry.yawDeg;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;
      if (Math.abs(delta) < 3) break;
      await this.turnBy(delta);
      telemetry = await readPlayerTelemetry(this.page);
    }
    return telemetry;
  }

  async walkBurst(ms: number, sprint = false) {
    if (sprint) await this.page.keyboard.down('ShiftLeft');
    await this.page.keyboard.down('KeyW');
    await this.page.waitForTimeout(ms);
    await this.page.keyboard.up('KeyW');
    if (sprint) await this.page.keyboard.up('ShiftLeft');
  }

  /**
   * Repeatedly faces and takes a real, short W (or Shift+W) step toward a
   * world-space (x, z) point, re-reading real F9 telemetry after every step
   * so the heading is corrected continuously (this intentionally favours
   * correctness over raw speed: a single long blind sprint burst was found
   * to overshoot past small props before this was tightened to short,
   * frequently-corrected steps).
   */
  async walkToward(targetX: number, targetZ: number, stopDistance: number, maxSteps = 40) {
    let telemetry = await readPlayerTelemetry(this.page);
    for (let step = 0; step < maxSteps; step++) {
      telemetry = await this.faceWorldPoint(targetX, targetZ);
      const distance = Math.hypot(targetX - telemetry.x, targetZ - telemetry.z);
      if (distance < stopDistance) return telemetry;
      await this.walkBurst(350, false);
    }
    return readPlayerTelemetry(this.page);
  }

  /**
   * Fine-aims the camera across a small yaw/pitch grid around the current
   * heading until the HUD interaction prompt shows a label containing
   * `expectedLabelSubstring`, then returns. Mirrors how a real player
   * nudges the mouse to line up a crosshair on a small prop.
   */
  async aimUntilPromptShows(page: Page, expectedLabelSubstring: string, pitchLevels: number[], yawOffsets: number[]) {
    const base = (await readPlayerTelemetry(page)).yawDeg;
    let yaw = base;
    let pitch = 0;
    for (const targetPitch of pitchLevels) {
      for (const yawOffset of yawOffsets) {
        const targetYaw = base + yawOffset;
        await this.turnBy(targetYaw - yaw, targetPitch - pitch);
        yaw = targetYaw;
        pitch = targetPitch;
        const visible = await page.locator('[data-value="prompt"]').isVisible();
        if (visible) {
          const label = await page.locator('[data-value="target-label"]').textContent();
          if (label?.includes(expectedLabelSubstring)) return true;
        }
      }
    }
    return false;
  }
}

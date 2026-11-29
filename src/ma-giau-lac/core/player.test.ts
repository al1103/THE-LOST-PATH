import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlayerController } from './player';

const settings = { volume: 0.5, muted: false, sensitivity: 1, reducedMotion: false };

function event(type: string, values: Record<string, unknown> = {}) {
  const value = new Event(type);
  for (const [key, property] of Object.entries(values)) Object.defineProperty(value, key, { value: property });
  return value;
}

function attachPlayer(pointerLock: () => Promise<void>) {
  const windowTarget = new EventTarget();
  const documentTarget = new EventTarget();
  const canvas = new EventTarget() as HTMLCanvasElement & { requestPointerLock: () => Promise<void> };
  canvas.requestPointerLock = pointerLock;
  vi.stubGlobal('window', windowTarget);
  vi.stubGlobal('document', documentTarget);
  const player = new PlayerController();
  const detach = player.attach(canvas, () => settings, () => true);
  return { canvas, player, windowTarget, detach };
}

afterEach(() => vi.unstubAllGlobals());

describe('first-person player input', () => {
  it('keeps mouse-look available without holding the button after pointer lock is rejected', async () => {
    const { canvas, player, windowTarget, detach } = attachPlayer(() => Promise.reject(new Error('pointer lock denied')));
    try {
      canvas.dispatchEvent(event('pointerdown', { clientX: 100, clientY: 100 }));
      await Promise.resolve();
      windowTarget.dispatchEvent(event('pointerup'));
      windowTarget.dispatchEvent(event('mousemove', { clientX: 140, clientY: 100, movementX: 0, movementY: 0 }));
      player.update(1 / 60, [], false);

      expect(player.yaw).toBeCloseTo(-0.08, 5);
    } finally {
      detach();
    }
  });

  it('limits one oversized mouse delta while preserving normal sensitivity', () => {
    const player = new PlayerController();
    player.queueLook(5000, -5000, 1);
    player.update(1 / 60, [], false);
    expect(player.yaw).toBeGreaterThan(-0.3);
    expect(player.yaw).toBeCloseTo(-0.25, 5);
    expect(player.pitch).toBeCloseTo(0.25, 5);

    const ordinary = new PlayerController();
    ordinary.queueLook(10, 0, 0.8);
    ordinary.update(1 / 60, [], false);
    expect(ordinary.yaw).toBeCloseTo(-0.016, 6);
  });

  it('preserves a short W tap that starts and ends between movement frames', () => {
    const { player, windowTarget, detach } = attachPlayer(() => Promise.resolve());
    try {
      windowTarget.dispatchEvent(event('keydown', { code: 'KeyW', repeat: false }));
      windowTarget.dispatchEvent(event('keyup', { code: 'KeyW' }));
      player.update(1 / 60, [], false);

      expect(player.camera.position.z).toBeLessThan(-0.02);
    } finally {
      detach();
    }
  });
});

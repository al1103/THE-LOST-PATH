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


type NativePointerRequest = () => Promise<void> | void;
type ListenerEntry = { action: 'add' | 'remove'; target: string; type: string; listener: EventListenerOrEventListenerObject | null };

function deferredRequest() {
  let resolve!: () => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<void>((accept, decline) => { resolve = accept; reject = decline; });
  return { promise, resolve, reject };
}

function lifecyclePlayer(native: NativePointerRequest | null = () => undefined) {
  const windowTarget = new EventTarget();
  const documentTarget = new EventTarget();
  const canvasTarget = new EventTarget();
  const canvas = canvasTarget as HTMLCanvasElement;
  const listeners: ListenerEntry[] = [];
  for (const [name, target] of [['window', windowTarget], ['document', documentTarget], ['canvas', canvasTarget]] as const) {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((type, listener, options) => {
      listeners.push({ action: 'add', target: name, type, listener });
      add(type, listener, options);
    });
    vi.spyOn(target, 'removeEventListener').mockImplementation((type, listener, options) => {
      listeners.push({ action: 'remove', target: name, type, listener });
      remove(type, listener, options);
    });
  }
  Object.defineProperty(documentTarget, 'pointerLockElement', { value: null, writable: true });
  const nativeCall = vi.fn(native ?? (() => undefined));
  Object.defineProperty(canvas, 'requestPointerLock', { value: native === null ? undefined : nativeCall });
  vi.stubGlobal('window', windowTarget);
  vi.stubGlobal('document', documentTarget);
  const player = new PlayerController();
  player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false });
  let enabled = true;
  const disposers: (() => void)[] = [];
  const attach = () => {
    const detach = player.attach(canvas, () => settings, () => enabled);
    disposers.push(detach);
    return detach;
  };
  const detach = attach();
  const move = (x: number, y = 100, movementX = 0, movementY = 0) =>
    windowTarget.dispatchEvent(event('mousemove', { clientX: x, clientY: y, movementX, movementY }));
  const twoMoves = () => { move(100); move(140); player.update(1 / 60, [], false); };
  return {
    player, canvas, windowTarget, documentTarget, nativeCall, listeners, detach, attach, move, twoMoves,
    setEnabled: (value: boolean) => { enabled = value; },
    setLocked: (value: HTMLCanvasElement | null) => { Reflect.set(documentTarget, 'pointerLockElement', value); },
    cleanup: () => { for (const dispose of disposers.slice().reverse()) dispose(); },
  };
}

function mainLikeRequest(player: PlayerController) {
  let outerCaught = 0;
  try {
    const result = player.requestPointerLock();
    if (result) void result.catch(() => {});
  } catch { outerCaught++; }
  return outerCaught;
}

async function settleRequests() {
  await Promise.resolve();
  await Promise.resolve();
}

afterEach(() => vi.restoreAllMocks());

describe('player input attachment lifecycle', () => {
  it.each(['held', 'tap'] as const)('OLDAPI RED clears a %s W input when detached', mode => {
    const f = lifecyclePlayer();
    try {
      f.windowTarget.dispatchEvent(event('keydown', { code: 'KeyW', repeat: false }));
      if (mode === 'tap') f.windowTarget.dispatchEvent(event('keyup', { code: 'KeyW' }));
      f.detach();
      f.player.update(1 / 60, [], false);
      expect(f.player.camera.position.z).toBe(0);
      expect(f.player.moving).toBe(false);
      expect(f.player.keys.size).toBe(0);
    } finally { f.cleanup(); }
  });

  it('OLDAPI RED drops queued mouse-look when detached', () => {
    const f = lifecyclePlayer();
    try {
      f.canvas.dispatchEvent(event('pointerdown', { clientX: 100, clientY: 100 }));
      f.move(140);
      f.detach();
      f.player.update(1 / 60, [], false);
      expect(f.player.yaw).toBe(0);
    } finally { f.cleanup(); }
  });

  it('OLDAPI RED retires denied-pointer fallback on blur', async () => {
    const f = lifecyclePlayer(() => Promise.reject(new Error('denied')));
    try {
      f.canvas.dispatchEvent(event('pointerdown', { clientX: 100, clientY: 100 }));
      await settleRequests();
      f.windowTarget.dispatchEvent(event('pointerup'));
      f.move(140);
      f.player.update(1 / 60, [], false);
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      f.windowTarget.dispatchEvent(event('blur'));
      f.move(200); f.move(240);
      f.player.update(1 / 60, [], false);
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
    } finally { f.cleanup(); }
  });

  it('keeps the actual main try/if guard around the one owned callee', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    expect(source).toContain('try {\n      const result = player.requestPointerLock();\n      if (result) void result.catch(() => {});\n    } catch { /* Mouse-look fallback remains available without pointer lock. */ }');
    expect(source).not.toContain('canvas.requestPointerLock(');
  });

  it.each(['raw-promise', 'void-error', 'sync-throw', 'unsupported'] as const)('main-like guarded Start keeps fallback usable for %s without a canvas click', async mode => {
    const request = deferredRequest();
    const native = mode === 'raw-promise' ? () => request.promise
      : mode === 'void-error' ? () => undefined
        : mode === 'sync-throw' ? () => { throw new Error('denied synchronously'); }
          : null;
    const f = lifecyclePlayer(native);
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => { unhandled.push(reason); };
    process.on('unhandledRejection', onUnhandled);
    const timeout = vi.spyOn(globalThis, 'setTimeout');
    const interval = vi.spyOn(globalThis, 'setInterval');
    try {
      expect(mainLikeRequest(f.player)).toBe(0);
      if (mode === 'raw-promise') request.reject(new Error('denied'));
      if (mode === 'void-error') f.documentTarget.dispatchEvent(event('pointerlockerror'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(mode === 'unsupported' ? 0 : 1);
      expect(timeout).not.toHaveBeenCalled();
      expect(interval).not.toHaveBeenCalled();
      expect(f.listeners.filter(entry => entry.action === 'add')).toHaveLength(9);
      await new Promise<void>(resolve => setImmediate(resolve));
      expect(unhandled).toEqual([]);
      expect(f.nativeCall).toHaveBeenCalledTimes(mode === 'unsupported' ? 0 : 1);
    } finally {
      timeout.mockRestore(); interval.mockRestore();
      process.removeListener('unhandledRejection', onUnhandled);
      f.cleanup();
    }
  });

  it('returns the exact native Promise and handles rejection alongside the main caller catch', async () => {
    const request = deferredRequest();
    const f = lifecyclePlayer(() => request.promise);
    try {
      const result = f.player.requestPointerLock();
      expect(result).toBe(request.promise);
      if (result) void result.catch(() => {});
      request.reject(new Error('owned denial'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(1);
    } finally { f.cleanup(); }
  });

  it('does not arm fallback from Promise fulfillment without actual canvas lock', async () => {
    const request = deferredRequest();
    const f = lifecyclePlayer(() => request.promise);
    try {
      f.player.requestPointerLock();
      request.resolve();
      await settleRequests();
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      expect(f.nativeCall).toHaveBeenCalledTimes(1);
    } finally { f.cleanup(); }
  });

  it('keeps void requests pending through microtasks until an event-only denial', async () => {
    const f = lifecyclePlayer();
    try {
      expect(f.player.requestPointerLock()).toBeUndefined();
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      f.windowTarget.dispatchEvent(event('blur'));
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(1);
    } finally { f.cleanup(); }
  });

  it('ignores global errors for a Promise request until its own rejection', async () => {
    const request = deferredRequest();
    const f = lifecyclePlayer(() => request.promise);
    try {
      f.player.requestPointerLock();
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      request.reject(new Error('owned'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
    } finally { f.cleanup(); }
  });

  it.each(['resolve', 'reject'] as const)('ignores a superseded request %s while the current request can still deny', async outcome => {
    const a = deferredRequest(); const b = deferredRequest();
    let calls = 0;
    const f = lifecyclePlayer(() => calls++ === 0 ? a.promise : b.promise);
    try {
      f.player.requestPointerLock(); f.player.requestPointerLock();
      if (outcome === 'resolve') a.resolve(); else a.reject(new Error('stale A'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      b.reject(new Error('current B'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(2);
    } finally { f.cleanup(); }
  });

  it.each(['blur', 'disabled', 'detach'] as const)('invalidates pending results at an observed %s boundary and allows a fresh request', async boundary => {
    const a = deferredRequest(); const b = deferredRequest();
    let calls = 0;
    const f = lifecyclePlayer(() => calls++ === 0 ? a.promise : b.promise);
    try {
      f.player.requestPointerLock();
      if (boundary === 'blur') f.windowTarget.dispatchEvent(event('blur'));
      if (boundary === 'disabled') { f.setEnabled(false); f.move(50); }
      if (boundary === 'detach') { f.detach(); f.attach(); }
      f.setEnabled(true);
      a.reject(new Error('retired A'));
      await settleRequests();
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      f.player.requestPointerLock(); b.reject(new Error('fresh B'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(2);
    } finally { f.cleanup(); }
  });

  it('does not let an old disposer clear new attachment input after B has received it', () => {
    const f = lifecyclePlayer();
    try {
      const disposeA = f.detach;
      const disposeB = f.attach();
      expect(f.listeners.slice(0, 27).map(entry => entry.action)).toEqual([
        ...Array(9).fill('add'), ...Array(9).fill('remove'), ...Array(9).fill('add'),
      ]);
      const oldAdds = f.listeners.slice(0, 9);
      const oldRemoves = f.listeners.slice(9, 18);
      for (let i = 0; i < 9; i++) {
        expect(oldRemoves[i]).toEqual({ ...oldAdds[i], action: 'remove' });
      }
      f.windowTarget.dispatchEvent(event('keydown', { code: 'KeyW', repeat: false }));
      f.canvas.dispatchEvent(event('pointerdown', { clientX: 100, clientY: 100 }));
      f.move(140);
      disposeA();
      expect(f.listeners).toHaveLength(27);
      f.player.update(1 / 60, [], false);
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.player.camera.position.z).toBeLessThan(-0.02);
      expect(f.player.keys.has('KeyW')).toBe(true);
      disposeB(); disposeB(); disposeA();
      expect(f.listeners).toHaveLength(36);
      const newAdds = f.listeners.slice(18, 27);
      const newRemoves = f.listeners.slice(27, 36);
      for (let i = 0; i < 9; i++) {
        expect(newRemoves[i]).toEqual({ ...newAdds[i], action: 'remove' });
      }
    } finally { f.cleanup(); }
  });

  it('ignores old attachment completion and unsolicited errors until B makes its own request', async () => {
    const a = deferredRequest(); const b = deferredRequest();
    let calls = 0;
    const f = lifecyclePlayer(() => calls++ === 0 ? a.promise : b.promise);
    try {
      f.player.requestPointerLock();
      f.attach();
      a.reject(new Error('old attachment'));
      await settleRequests();
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBe(0);
      expect(mainLikeRequest(f.player)).toBe(0);
      b.reject(new Error('fresh B'));
      await settleRequests();
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      expect(f.nativeCall).toHaveBeenCalledTimes(2);
    } finally { f.cleanup(); }
  });

  it('makes no native request before attach, when disabled, or after detach', () => {
    expect(new PlayerController().requestPointerLock()).toBeUndefined();
    const f = lifecyclePlayer();
    try {
      f.setEnabled(false);
      expect(f.player.requestPointerLock()).toBeUndefined();
      f.setEnabled(true); f.detach();
      expect(f.player.requestPointerLock()).toBeUndefined();
      expect(f.nativeCall).not.toHaveBeenCalled();
      f.attach(); f.player.requestPointerLock();
      expect(f.nativeCall).toHaveBeenCalledTimes(1);
    } finally { f.cleanup(); }
  });

  it('clears held keys, short taps and queued look on blur without changing the pose immediately', () => {
    const f = lifecyclePlayer();
    try {
      f.player.reset({ position: [2, 0.95, 3], yaw: 0.4, pitch: -0.2, crouching: true });
      const before = f.player.pose(); const fov = f.player.camera.fov;
      f.windowTarget.dispatchEvent(event('keydown', { code: 'KeyW', repeat: false }));
      f.windowTarget.dispatchEvent(event('keyup', { code: 'KeyW' }));
      f.windowTarget.dispatchEvent(event('keydown', { code: 'ShiftLeft', repeat: false }));
      f.canvas.dispatchEvent(event('pointerdown', { clientX: 100, clientY: 100 }));
      f.move(140);
      f.windowTarget.dispatchEvent(event('blur'));
      expect(f.player.pose()).toEqual(before);
      expect(f.player.camera.fov).toBe(fov);
      expect(f.player.keys.size).toBe(0);
      expect(f.player.moving).toBe(false); expect(f.player.sprinting).toBe(false);
      f.player.update(1 / 60, [], false);
      expect(f.player.camera.position.x).toBe(2); expect(f.player.camera.position.z).toBe(3);
      expect(f.player.yaw).toBe(0.4); expect(f.player.pitch).toBe(-0.2);
    } finally { f.cleanup(); }
  });

  it('keeps actual canvas-locked movement deltas and clears the fallback coordinate baseline on change', () => {
    const f = lifecyclePlayer();
    try {
      f.player.requestPointerLock();
      f.documentTarget.dispatchEvent(event('pointerlockerror'));
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.08, 6);
      f.setLocked(f.canvas); f.documentTarget.dispatchEvent(event('pointerlockchange'));
      f.move(1000, 1000, 10, -5); f.player.update(1 / 60, [], false);
      expect(f.player.yaw).toBeCloseTo(-0.1, 6);
      expect(f.player.pitch).toBeCloseTo(0.01, 6);
      f.setLocked(null); f.documentTarget.dispatchEvent(event('pointerlockchange'));
      f.twoMoves();
      expect(f.player.yaw).toBeCloseTo(-0.1, 6);
    } finally { f.cleanup(); }
  });
});

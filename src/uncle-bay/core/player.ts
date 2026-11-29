import * as THREE from 'three';
import type { PlayerPose, Settings } from '../contracts';

const PLAYER_STEP = .05;
const MAX_CATCH_UP = .5;
const MOVEMENT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyC', 'ControlLeft', 'ControlRight']);

/** UI controls may keep focus after Begin, but movement must still start immediately. */
export function shouldCaptureGameplayKey(code: string, focusedControl: boolean): boolean {
  return !focusedControl || MOVEMENT_KEYS.has(code);
}

/** Advance movement in short collision-safe slices so a long frame does not discard walking time. */
export function advancePlayer(player: PlayerController, elapsed: number, colliders: THREE.Box3[], reducedMotion: boolean): number {
  let remaining = Number.isFinite(elapsed) ? Math.min(MAX_CATCH_UP, Math.max(0, elapsed)) : 0;
  let steps = 0;
  while (remaining > Number.EPSILON) {
    const step = Math.min(PLAYER_STEP, remaining);
    player.update(step, colliders, reducedMotion);
    remaining -= step;
    steps++;
  }
  // A zero-duration frame still flushes an accumulated mouse look without moving the player.
  if (steps === 0) player.update(0, colliders, reducedMotion);
  return steps;
}

export class PlayerController {
  readonly camera = new THREE.PerspectiveCamera(68, 1, .035, 90);
  readonly keys = new Set<string>();
  moving = false; sprinting = false; crouching = false; yaw = 0; pitch = 0;
  private walkTime = 0;
  private pendingLookX = 0;
  private pendingLookY = 0;
  constructor() { this.camera.rotation.order = 'YXZ'; }
  reset(pose: PlayerPose) { this.camera.position.set(...pose.position); this.yaw = pose.yaw; this.pitch = pose.pitch; this.crouching = pose.crouching; this.camera.rotation.set(this.pitch, this.yaw, 0); this.clear(); }
  clear = () => { this.keys.clear(); this.moving = false; this.sprinting = false; this.pendingLookX = 0; this.pendingLookY = 0; };
  look(dx: number, dy: number, sensitivity: number) { this.yaw -= dx * .002 * sensitivity; this.pitch = THREE.MathUtils.clamp(this.pitch - dy * .002 * sensitivity, -1.4, 1.4); this.camera.rotation.set(this.pitch, this.yaw, 0); }
  queueLook(dx: number, dy: number, sensitivity: number) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(sensitivity)) return;
    this.pendingLookX += dx * sensitivity;
    this.pendingLookY += dy * sensitivity;
  }
  pose(): PlayerPose { return { position: this.camera.position.toArray() as PlayerPose['position'], yaw: this.yaw, pitch: this.pitch, crouching: this.crouching }; }
  update(dt: number, colliders: THREE.Box3[], reducedMotion: boolean) {
    const safeDt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    if (this.pendingLookX || this.pendingLookY) {
      const lookX = this.pendingLookX, lookY = this.pendingLookY;
      this.pendingLookX = 0; this.pendingLookY = 0;
      this.look(lookX, lookY, 1);
    }
    const p = this.camera.position, ox = p.x, oz = p.z;
    this.crouching = this.keys.has('KeyC') || this.keys.has('ControlLeft');
    let x = Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) - Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft'));
    let z = Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) - Number(this.keys.has('KeyW') || this.keys.has('ArrowUp'));
    this.sprinting = !!(x || z) && !this.crouching && this.keys.has('ShiftLeft');
    const speed = this.crouching ? .95 : this.sprinting ? 3.2 : 1.8, length = Math.hypot(x, z) || 1;
    x /= length; z /= length;
    const dx = (x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * speed * safeDt;
    const dz = (z * Math.cos(this.yaw) - x * Math.sin(this.yaw)) * speed * safeDt;
    const height = this.crouching ? .95 : 1.6;
    const penetration = (c: THREE.Box3, px: number, pz: number) => Math.min(px - c.min.x + .23, c.max.x + .23 - px, pz - c.min.z + .23, c.max.z + .23 - pz);
    const blocked = (px: number, pz: number) => colliders.some(c => {
      if (c.max.y <= .12 || c.min.y >= height) return false;
      const next = penetration(c, px, pz), current = penetration(c, p.x, p.z);
      // A moving door may overlap the body: allow escape, never deeper entry.
      return next > 0 && !(current > 0 && next < current - .00001);
    });
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .06));
    for (let i = 0; i < steps; i++) { if (!blocked(p.x + dx / steps, p.z)) p.x += dx / steps; if (!blocked(p.x, p.z + dz / steps)) p.z += dz / steps; }
    this.moving = Math.hypot(p.x - ox, p.z - oz) > .0001;
    this.walkTime += this.moving ? safeDt * (this.sprinting ? 11 : 7) : 0;
    const eye = height + (!reducedMotion && this.moving ? Math.sin(this.walkTime) * .009 : 0);
    p.y += (eye - p.y) * Math.min(1, safeDt * 14);
    this.camera.rotation.set(this.pitch, this.yaw, 0); this.camera.updateMatrixWorld(true);
  }
  attach(canvas: HTMLCanvasElement, settings: () => Settings, enabled: () => boolean) {
    let dragging = false;
    let lastX: number | undefined, lastY: number | undefined;
    const up = (e: KeyboardEvent) => this.keys.delete(e.code);
    const clear = () => { dragging = false; lastX = undefined; lastY = undefined; this.clear(); };
    const pointer = (e: PointerEvent) => { if (!enabled()) return; dragging = true; lastX = e.clientX; lastY = e.clientY; try { const result = canvas.requestPointerLock(); if (result) void result.catch(() => {}); } catch {} };
    const release = () => { dragging = false; lastX = undefined; lastY = undefined; };
    const move = (e: MouseEvent) => {
      if (!enabled() || (!dragging && document.pointerLockElement !== canvas)) return;
      let dx = Number.isFinite(e.movementX) ? e.movementX : 0, dy = Number.isFinite(e.movementY) ? e.movementY : 0;
      if (document.pointerLockElement !== canvas && dx === 0 && dy === 0 && lastX !== undefined && lastY !== undefined) { dx = e.clientX - lastX; dy = e.clientY - lastY; }
      lastX = e.clientX; lastY = e.clientY;
      if (dx || dy) this.queueLook(dx, dy, settings().sensitivity);
    };
    const contextMenu = (e: MouseEvent) => { if (enabled()) e.preventDefault(); };
    const focusedControl = (target: EventTarget | null) => typeof HTMLElement !== 'undefined' && target instanceof HTMLElement && !!target.closest('button,input,select,textarea');
    const captureKey = (e: KeyboardEvent) => { if (!enabled() || !shouldCaptureGameplayKey(e.code, focusedControl(e.target))) return; this.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); };
    window.addEventListener('keydown', captureKey); window.addEventListener('keyup', up); window.addEventListener('blur', clear);
    canvas.addEventListener('pointerdown', pointer); window.addEventListener('pointerup', release); window.addEventListener('mousemove', move); canvas.addEventListener('contextmenu', contextMenu);
    return () => { window.removeEventListener('keydown', captureKey); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); canvas.removeEventListener('pointerdown', pointer); window.removeEventListener('pointerup', release); window.removeEventListener('mousemove', move); canvas.removeEventListener('contextmenu', contextMenu); };
  }
}

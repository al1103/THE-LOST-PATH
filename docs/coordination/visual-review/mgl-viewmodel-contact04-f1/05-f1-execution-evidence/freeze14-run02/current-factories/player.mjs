import * as THREE from "file:///Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/three/build/three.module.js";
                                                              

const PLAYER_STEP = 0.05;
const MAX_CATCH_UP = 0.5;
const MAX_LOOK_STEP = 0.25;
const MOVEMENT_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'KeyC',
  'ControlLeft',
  'ControlRight',
]);

export function shouldCaptureGameplayKey(code        , focusedControl         )          {
  return !focusedControl || MOVEMENT_KEYS.has(code);
}

export function advancePlayer(
  player                  ,
  elapsed        ,
  colliders              ,
  reducedMotion         ,
)         {
  let remaining = Number.isFinite(elapsed) ? Math.min(MAX_CATCH_UP, Math.max(0, elapsed)) : 0;
  let steps = 0;
  while (remaining > Number.EPSILON) {
    const step = Math.min(PLAYER_STEP, remaining);
    player.update(step, colliders, reducedMotion);
    remaining -= step;
    steps++;
  }
  if (steps === 0) player.update(0, colliders, reducedMotion);
  return steps;
}

export class PlayerController {
           camera = new THREE.PerspectiveCamera(68, 1, 0.035, 90);
           keys = new Set        ();
                   tappedKeys = new Set        ();
  moving = false;
  sprinting = false;
  crouching = false;
  yaw = 0;
  pitch = 0;
          walkTime = 0;
          pendingLookX = 0;
          pendingLookY = 0;
          inputAttachment   
                                                   
                       
           = null;

  constructor() {
    this.camera.rotation.order = 'YXZ';
  }

  reset(pose             ) {
    this.camera.position.set(...pose.position);
    this.yaw = pose.yaw;
    this.pitch = pose.pitch;
    this.crouching = pose.crouching;
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.clear();
  }

  clear = () => {
    this.keys.clear();
    this.tappedKeys.clear();
    this.moving = false;
    this.sprinting = false;
    this.pendingLookX = 0;
    this.pendingLookY = 0;
  };

  look(dx        , dy        , sensitivity        ) {
    const yawStep = THREE.MathUtils.clamp(dx * 0.002 * sensitivity, -MAX_LOOK_STEP, MAX_LOOK_STEP);
    const pitchStep = THREE.MathUtils.clamp(dy * 0.002 * sensitivity, -MAX_LOOK_STEP, MAX_LOOK_STEP);
    this.yaw -= yawStep;
    this.pitch = THREE.MathUtils.clamp(this.pitch - pitchStep, -1.4, 1.4);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  queueLook(dx        , dy        , sensitivity        ) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(sensitivity)) return;
    this.pendingLookX += dx * sensitivity;
    this.pendingLookY += dy * sensitivity;
  }

  pose()              {
    return {
      position: this.camera.position.toArray()                           ,
      yaw: this.yaw,
      pitch: this.pitch,
      crouching: this.crouching,
    };
  }

  update(dt        , colliders              , reducedMotion         ) {
    const safeDt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    if (this.pendingLookX || this.pendingLookY) {
      const lookX = this.pendingLookX;
      const lookY = this.pendingLookY;
      this.pendingLookX = 0;
      this.pendingLookY = 0;
      this.look(lookX, lookY, 1);
    }
    const p = this.camera.position;
    const ox = p.x;
    const oz = p.z;
    const hasKey = (code        ) => this.keys.has(code) || (safeDt > 0 && this.tappedKeys.has(code));
    this.crouching = hasKey('KeyC') || hasKey('ControlLeft');
    let x = Number(hasKey('KeyD') || hasKey('ArrowRight')) - Number(hasKey('KeyA') || hasKey('ArrowLeft'));
    let z = Number(hasKey('KeyS') || hasKey('ArrowDown')) - Number(hasKey('KeyW') || hasKey('ArrowUp'));
    this.sprinting = !!(x || z) && !this.crouching && hasKey('ShiftLeft');
    if (safeDt > 0) this.tappedKeys.clear();
    const speed = this.crouching ? 0.95 : this.sprinting ? 3.2 : 1.8;
    const length = Math.hypot(x, z) || 1;
    x /= length;
    z /= length;
    const dx = (x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * speed * safeDt;
    const dz = (z * Math.cos(this.yaw) - x * Math.sin(this.yaw)) * speed * safeDt;
    const height = this.crouching ? 0.95 : 1.6;
    const penetration = (c            , px        , pz        ) =>
      Math.min(px - c.min.x + 0.23, c.max.x + 0.23 - px, pz - c.min.z + 0.23, c.max.z + 0.23 - pz);
    const blocked = (px        , pz        ) =>
      colliders.some(c => {
        if (c.max.y <= 0.12 || c.min.y >= height) return false;
        const next = penetration(c, px, pz);
        const current = penetration(c, p.x, p.z);
        return next > 0 && !(current > 0 && next < current - 0.00001);
      });
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06));
    for (let i = 0; i < steps; i++) {
      if (!blocked(p.x + dx / steps, p.z)) p.x += dx / steps;
      if (!blocked(p.x, p.z + dz / steps)) p.z += dz / steps;
    }
    this.moving = Math.hypot(p.x - ox, p.z - oz) > 0.0001;
    this.walkTime += this.moving ? safeDt * (this.sprinting ? 11 : 7) : 0;
    const eye = height + (!reducedMotion && this.moving ? Math.sin(this.walkTime) * 0.009 : 0);
    p.y += (eye - p.y) * Math.min(1, safeDt * 14);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.camera.updateMatrixWorld(true);
  }

  requestPointerLock()                       {
    return this.inputAttachment?.requestPointerLock();
  }

  attach(canvas                   , settings                    , enabled               ) {
    this.inputAttachment?.detach();
    let active = true;
    let epoch = {};
                                                                                                     
    let pending                 = null;
    let dragging = false;
    let fallbackLook = false;
    let lastX                    ;
    let lastY                    ;
    const isCurrent = () => active && this.inputAttachment === owner;
    const resetLocal = () => {
      epoch = {};
      pending = null;
      dragging = false;
      fallbackLook = false;
      lastX = undefined;
      lastY = undefined;
    };
    const clear = () => {
      if (!isCurrent()) return;
      resetLocal();
      this.clear();
    };
    const canUse = () => {
      if (!isCurrent()) return false;
      const allowed = enabled();
      if (!isCurrent()) return false;
      if (!allowed) { clear(); return false; }
      return true;
    };
    const matches = (request         ) => isCurrent() && request.attachment === owner && pending === request && request.epoch === epoch;
    const fail = (request         ) => {
      if (!matches(request) || !canUse() || !matches(request)) return;
      fallbackLook = true;
      pending = null;
    };
    const requestPointerLock = ()                       => {
      if (!canUse()) return;
      dragging = false;
      lastX = undefined;
      lastY = undefined;
      const request          = { attachment: owner, epoch, kind: 'calling' };
      pending = request;
      try {
        const result = canvas.requestPointerLock();
        if (result) {
          if (matches(request)) request.kind = 'promise';
          void result.then(() => {
            if (matches(request) && canUse() && matches(request)) pending = null;
          }, () => fail(request));
        } else if (matches(request)) request.kind = 'event-only';
        return result;
      } catch { fail(request); }
    };
    const up = (e               ) => {
      if (isCurrent()) this.keys.delete(e.code);
    };
    const pointer = (e              ) => {
      if (!canUse()) return;
      void this.requestPointerLock();
      if (!canUse()) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const release = () => {
      if (canUse()) dragging = false;
    };
    const move = (e            ) => {
      if (!canUse()) return;
      const locked = document.pointerLockElement === canvas;
      if (!dragging && !locked && !fallbackLook) return;
      let dx = 0;
      let dy = 0;
      if (locked) {
        dx = Number.isFinite(e.movementX) ? e.movementX : 0;
        dy = Number.isFinite(e.movementY) ? e.movementY : 0;
      } else if (lastX !== undefined && lastY !== undefined) {
        dx = e.clientX - lastX;
        dy = e.clientY - lastY;
      }
      lastX = e.clientX;
      lastY = e.clientY;
      if (dx || dy) {
        const sensitivity = settings().sensitivity;
        if (canUse()) this.queueLook(dx, dy, sensitivity);
      }
    };
    const lockChanged = () => {
      if (!canUse()) return;
      if (document.pointerLockElement === canvas) {
        if (pending?.kind === 'event-only' && pending.epoch === epoch) pending = null;
        fallbackLook = false;
        lastX = undefined;
        lastY = undefined;
      } else if (fallbackLook) {
        lastX = undefined;
        lastY = undefined;
      }
    };
    const lockFailed = () => {
      if (!canUse()) return;
      const request = pending;
      if (request?.kind === 'event-only') fail(request);
    };
    const contextMenu = (e            ) => {
      if (canUse()) e.preventDefault();
    };
    const focusedControl = (target                    ) =>
      typeof HTMLElement !== 'undefined' && target instanceof HTMLElement && !!target.closest('button,input,select,textarea');
    const captureKey = (e               ) => {
      if (!canUse() || !shouldCaptureGameplayKey(e.code, focusedControl(e.target))) return;
      if (!e.repeat && !this.keys.has(e.code) && MOVEMENT_KEYS.has(e.code)) this.tappedKeys.add(e.code);
      this.keys.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    };
    const detach = () => {
      if (!active) return;
      const owned = this.inputAttachment === owner;
      active = false;
      resetLocal();
      if (owned) this.clear();
      window.removeEventListener('keydown', captureKey);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      canvas.removeEventListener('pointerdown', pointer);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('mousemove', move);
      document.removeEventListener('pointerlockchange', lockChanged);
      document.removeEventListener('pointerlockerror', lockFailed);
      canvas.removeEventListener('contextmenu', contextMenu);
      if (this.inputAttachment === owner) this.inputAttachment = null;
    };
    const owner = { requestPointerLock, detach };
    this.inputAttachment = owner;
    try {
      window.addEventListener('keydown', captureKey);
      window.addEventListener('keyup', up);
      window.addEventListener('blur', clear);
      canvas.addEventListener('pointerdown', pointer);
      window.addEventListener('pointerup', release);
      window.addEventListener('mousemove', move);
      document.addEventListener('pointerlockchange', lockChanged);
      document.addEventListener('pointerlockerror', lockFailed);
      canvas.addEventListener('contextmenu', contextMenu);
    } catch (error) { detach(); throw error; }
    return detach;
  }
}


//# sourceURL=/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/src/ma-giau-lac/core/player.ts
import * as THREE from 'three';
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js';
import { createAudio } from './audio';
import type { DoorId, GameAudio, GameSettings, GameUI, InteractionAction, InteractionTarget, RunState, UISnapshot } from './contracts';
import { retryFromCheckpoint, createRunState, loadRunSave, storeRunSave } from './core/state';
import { advancePlayer, PlayerController } from './core/player';
import { createFlashlight } from './flashlight';
import { createUI } from './ui';
import { createWorld } from './world';

const SETTINGS_KEY = 'ma-giau-lac-settings-v1';
const START_OBJECTIVE = 'Xem tờ họa đồ giấy dó trên chiếc xe kéo gỗ gãy bên cổng tre rồi lần theo đèn dầu vào xóm.';
const LANE_OBJECTIVE = 'Lần theo những ngọn đèn dầu tới giếng làng. Đừng rời lối mòn có dải vải buộc.';

function isControl(target: EventTarget | null): boolean {
  return typeof HTMLElement !== 'undefined' && target instanceof HTMLElement
    && !!target.closest('button,input,select,textarea');
}

function findTarget(camera: THREE.Camera, targets: InteractionTarget[]): InteractionTarget | undefined {
  camera.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  raycaster.far = 2.5;
  const visible = targets.filter(target => target.object.visible);
  for (const hit of raycaster.intersectObjects(visible.map(target => target.object), true)) {
    const target = visible.find(candidate => candidate.object === hit.object || candidate.object.getObjectById(hit.object.id) === hit.object);
    if (target && hit.distance <= (target.reach ?? 2.2)) return target;
  }
  return undefined;
}

function isDoorId(id: string): id is DoorId {
  return id === 'village-gate' || id === 'house-front' || id === 'inner-room';
}

export function startGame(container: HTMLElement = document.getElementById('app') ?? document.body): { stop(): void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'mgl-canvas';
  canvas.tabIndex = 0;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', display: 'block' });
  const overlay = document.createElement('div');
  overlay.className = 'mgl-overlay';
  container.append(canvas, overlay);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const effect = new OutlineEffect(renderer, {
    defaultThickness: 0.0034,
    defaultColor: [0.03, 0.024, 0.018],
    defaultAlpha: 1,
    defaultKeepAlive: false,
  });

  const world = createWorld();
  const player = new PlayerController();
  player.reset(world.spawn);
  world.scene.add(player.camera);
  const flashlight = createFlashlight(player.camera, world.scene);
  const audio: GameAudio = createAudio();
  const torch = { on: false, charge: 1, cells: 0, toggledAt: 0, replacedAt: 0 };
  const settings: GameSettings & { subtitles: boolean } = {
    volume: .55, muted: false, sensitivity: 1, reducedMotion: false, subtitles: true,
  };
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    if (stored && typeof stored === 'object') {
      const values = stored as Partial<GameSettings>;
      if (Number.isFinite(values.volume)) settings.volume = THREE.MathUtils.clamp(values.volume!, 0, 1);
      if (Number.isFinite(values.sensitivity)) settings.sensitivity = THREE.MathUtils.clamp(values.sensitivity!, .2, 3);
      if (typeof values.muted === 'boolean') settings.muted = values.muted;
      if (typeof values.reducedMotion === 'boolean') settings.reducedMotion = values.reducedMotion;
    }
  } catch { /* Corrupt settings must not prevent starting a new run. */ }

  let state: RunState = createRunState();
  let canContinue = !!loadRunSave();
  let running = true, frameId = 0, previous = performance.now(), time = 0, stepTime = 0;
  let promptTarget: InteractionTarget | undefined;
  let peekingDoorId: DoorId | null = null;
  let ui!: GameUI;

  const isPlaying = () => state.phase === 'playing';
  const releaseInput = () => {
    player.clear();
    peekingDoorId = null;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
  const save = () => {
    canContinue = storeRunSave(state) || !!loadRunSave();
    if (!canContinue) ui.toast('Chưa lưu được lượt chơi trên thiết bị này.');
  };
  const begin = (nextState: RunState) => {
    state = nextState;
    state.phase = 'playing';
    canvas.focus({ preventScroll: true });
    player.reset(world.spawn);
    torch.on = false;
    torch.charge = 1;
    torch.toggledAt = 0;
    time = 0;
    stepTime = 0;
    const audioStarted = audio.start();
    if (audioStarted && typeof (audioStarted as Promise<void>).then === 'function') {
      void (audioStarted as Promise<void>).then(() => {
        audio.setPaused(false);
        audio.cue('engine-stall', world.spawn.position);
      });
    } else {
      audio.setPaused(false);
      audio.cue('engine-stall', world.spawn.position);
    }
    peekingDoorId = null;
    world.update(0, { state, time, peekingDoorId });
    world.scene.updateMatrixWorld(true);
    save();
    try {
      const result = canvas.requestPointerLock();
      if (result) void result.catch(() => {});
    } catch { /* Mouse-look fallback remains available without pointer lock. */ }
  };

  const callbacks = {
    onStart() {
      const fresh = createRunState();
      fresh.phase = 'playing';
      begin(fresh);
    },
    onContinue() {
      const saved = loadRunSave();
      if (!saved) { ui.toast('Chưa có điểm kiểm tra hợp lệ để tiếp tục.'); return; }
      begin(structuredClone(saved.state));
    },
    onResume() { if (state.phase === 'paused') { state.phase = 'playing'; player.clear(); canvas.focus({ preventScroll: true }); audio.setPaused(false); } },
    onPause() { if (isPlaying()) { state.phase = 'paused'; releaseInput(); audio.setPaused(true); save(); } },
    onInteract(action?: InteractionAction) {
      if (!isPlaying() || !promptTarget || !action || !promptTarget.actions.includes(action)) return;
      if (isDoorId(promptTarget.id) && (action === 'open' || action === 'close')) {
        state.doors[promptTarget.id].open = action === 'open';
        peekingDoorId = null;
        audio.cue('interact', promptTarget.position.toArray() as [number, number, number]);
        save();
      } else if (promptTarget.id === 'map-note' && action === 'inspect' && !state.clues.includes('paper-map')) {
        state.clues.push('paper-map');
        audio.cue('map-found', promptTarget.position.toArray() as [number, number, number]);
        ui.toast('Tờ họa đồ giấy dó nhắc đến giếng đá cổ ở cuối xóm tranh.');
        save();
      } else {
        audio.cue('interact', promptTarget.position.toArray() as [number, number, number]);
      }
    },
    onRetry() {
      if (state.phase !== 'dead') return;
      begin(retryFromCheckpoint(state));
    },
    onMenu() {
      if (state.phase !== 'menu') save();
      state.phase = 'menu';
      promptTarget = undefined;
      releaseInput();
      audio.setPaused(true);
    },
  };

  ui = createUI(overlay, callbacks);
  const detachPlayer = player.attach(canvas, () => settings, isPlaying);

  function onKeyDown(event: KeyboardEvent) {
    if (event.repeat) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (state.phase === 'paused') callbacks.onResume();
      else if (isPlaying()) callbacks.onPause();
      return;
    }
    if (!isPlaying() || isControl(event.target)) return;
    if (event.code === 'KeyE') {
      event.preventDefault();
      if (promptTarget?.actions[0]) callbacks.onInteract(promptTarget.actions[0]);
    } else if (event.code === 'KeyQ') {
      event.preventDefault();
      if (promptTarget && isDoorId(promptTarget.id) && !state.doors[promptTarget.id].open) peekingDoorId = promptTarget.id;
    } else if (event.code === 'KeyF') {
      event.preventDefault();
      torch.on = !torch.on;
      torch.toggledAt = time;
      audio.cue('torch-toggle');
    } else if (event.code === 'KeyJ') {
      event.preventDefault();
      ui.toast(state.clues.includes('paper-map') ? LANE_OBJECTIVE : START_OBJECTIVE);
    }
  }

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.code === 'KeyQ') peekingDoorId = null;
  };

  const blur = () => { if (isPlaying()) callbacks.onPause(); else releaseInput(); };
  const resize = () => {
    effect.setSize(globalThis.innerWidth, globalThis.innerHeight, false);
    player.camera.aspect = globalThis.innerWidth / Math.max(1, globalThis.innerHeight);
    player.camera.updateProjectionMatrix();
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', blur);
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
  resize();
  audio.setVolume(settings.volume, settings.muted);

  function snapshot(): UISnapshot {
    return {
      state,
      settings,
      canContinue,
      title: 'MA GIẤU — LẠC',
      objective: state.clues.includes('paper-map') ? LANE_OBJECTIVE : START_OBJECTIVE,
      prompt: promptTarget ? { target: promptTarget.id, label: promptTarget.label, actions: promptTarget.actions } : undefined,
    };
  }

  function frame(now: number) {
    if (!running) return;
    const elapsed = Math.max(0, (now - previous) / 1000);
    previous = now;
    const dt = Math.min(.05, elapsed);
    if (isPlaying()) time += dt;

    world.update(isPlaying() ? dt : 0, { state, time, peekingDoorId });
    world.scene.updateMatrixWorld(true);
    if (isPlaying()) {
      advancePlayer(player, elapsed, world.colliders, settings.reducedMotion);
      if (player.moving) {
        stepTime += dt;
        if (stepTime >= (player.sprinting ? .34 : .55)) {
          stepTime = 0;
          audio.cue('footstep', player.pose().position);
        }
      } else stepTime = 0;
    } else player.clear();

    flashlight.update(isPlaying() ? dt : 0, {
      torch,
      phase: state.phase === 'dead' ? 'ending' : state.phase,
      time,
      walking: player.moving,
      sprinting: player.sprinting,
      crouching: player.crouching,
      reducedMotion: settings.reducedMotion,
      occluders: world.occluders,
    });
    world.scene.updateMatrixWorld(true);

    if (isPlaying()) {
      promptTarget = findTarget(player.camera, world.targets.filter(target => target.id !== 'map-note' || !state.clues.includes('paper-map')));
    } else promptTarget = undefined;
    audio.setPaused(['menu', 'paused', 'dead', 'ending'].includes(state.phase));
    ui.update(snapshot());
    effect.render(world.scene, player.camera);
    frameId = requestAnimationFrame(frame);
  }

  frameId = requestAnimationFrame(frame);
  return {
    stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frameId);
      detachPlayer();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', blur);
      window.removeEventListener('resize', resize);
      releaseInput();
      flashlight.dispose();
      world.dispose();
      audio.dispose();
      ui.dispose();
      renderer.dispose();
      canvas.remove();
      overlay.remove();
    },
  };
}

if (typeof document !== 'undefined' && document.getElementById('app')) {
  const game = startGame();
  if (import.meta.hot) import.meta.hot.dispose(() => game.stop());
}

import * as THREE from 'three';
import { createGameRenderPipeline } from './core/render-pipeline';
import { createAudio } from './audio';
import type { DoorId, GameAudio, GameSettings, GameUI, InteractionAction, InteractionTarget, RunState, UISnapshot } from './contracts';
import { retryFromCheckpoint, createRunState, loadRunSave, storeRunSave } from './core/state';
import { advancePlayer, PlayerController } from './core/player';
import { resolvePeekTarget, type PeekIntent } from './core/door-input';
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
  return id === 'village-gate' || id === 'house-front';
}

export function startGame(container: HTMLElement = document.getElementById('app') ?? document.body): { stop(): void } {
  const canvas = document.createElement('canvas');
  canvas.className = 'mgl-canvas';
  canvas.tabIndex = 0;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', display: 'block' });
  const overlay = document.createElement('div');
  overlay.className = 'mgl-overlay';
  container.append(canvas, overlay);

  const pixelRatio = globalThis.devicePixelRatio || 1;
  const renderSize = () => ({
    cssWidth: Math.max(1, globalThis.innerWidth),
    cssHeight: Math.max(1, globalThis.innerHeight),
    devicePixelRatio: pixelRatio,
  });
  const { world, player, flashlight, pipeline } = (() => {
    let world: ReturnType<typeof createWorld> | undefined;
    let flashlight: ReturnType<typeof createFlashlight> | undefined;
    try {
      world = createWorld();
      const player = new PlayerController();
      player.reset(world.spawn);
      world.scene.add(player.camera);
      flashlight = createFlashlight(player.camera, world.scene);
      const pipeline = createGameRenderPipeline({ canvas, scene: world.scene, camera: player.camera, size: renderSize() });
      return { world, player, flashlight, pipeline };
    } catch (error) {
      for (const cleanup of [() => flashlight?.dispose(), () => world?.dispose(), () => canvas.remove(), () => overlay.remove()]) {
        try { cleanup(); } catch {}
      }
      throw error;
    }
  })();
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
  let peekIntent: PeekIntent | null = null;
  let qHeld = false;
  let ui!: GameUI;

  const isPlaying = () => state.phase === 'playing';
  const clearPeek = () => {
    peekIntent = null;
    peekingDoorId = null;
  };
  const releaseInput = () => {
    player.clear();
    qHeld = false;
    clearPeek();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
  const activePeekTarget = () => {
    const target = resolvePeekTarget(peekIntent, {
      state,
      qHeld,
      eye: player.camera.getWorldPosition(new THREE.Vector3()),
      targets: world.targets,
      occluders: world.occluders,
      scene: world.scene,
    });
    if (!target) clearPeek();
    else peekingDoorId = peekIntent!.id;
    return target;
  };
  const currentTarget = () => activePeekTarget() ?? findTarget(player.camera,
    world.targets.filter(target => target.id !== 'map-note' || !state.clues.includes('paper-map')));
  const save = () => {
    canContinue = storeRunSave(state) || !!loadRunSave();
    if (!canContinue) ui.toast('Chưa lưu được lượt chơi trên thiết bị này.');
  };
  const begin = (nextState: RunState) => {
    qHeld = false;
    clearPeek();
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
      if (!isPlaying()) return;
      promptTarget = currentTarget();
      if (!promptTarget || !action || !promptTarget.actions.includes(action)) return;
      if (isDoorId(promptTarget.id) && (action === 'open' || action === 'close')) {
        state.doors[promptTarget.id].open = action === 'open';
        clearPeek();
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
      if (state.phase === 'dead' || state.phase === 'paused') begin(retryFromCheckpoint(state));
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
      promptTarget = currentTarget();
      if (promptTarget?.actions[0]) callbacks.onInteract(promptTarget.actions[0]);
    } else if (event.code === 'KeyQ') {
      event.preventDefault();
      qHeld = true;
      promptTarget = findTarget(player.camera,
        world.targets.filter(target => target.id !== 'map-note' || !state.clues.includes('paper-map')));
      if (promptTarget && isDoorId(promptTarget.id) && !state.doors[promptTarget.id].open) {
        peekIntent = { id: promptTarget.id, target: promptTarget, object: promptTarget.object };
        activePeekTarget();
      }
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
    if (event.code === 'KeyQ') { qHeld = false; clearPeek(); }
  };

  const blur = () => { if (isPlaying()) callbacks.onPause(); else releaseInput(); };
  const resize = () => { pipeline.resize(renderSize()); };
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
      message: promptTarget && isDoorId(promptTarget.id) && !state.doors[promptTarget.id].open
        ? 'Giữ Q để hé cửa, nhấn E để mở.'
        : undefined,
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
      promptTarget = currentTarget();
    } else {
      qHeld = false;
      clearPeek();
      promptTarget = undefined;
    }
    audio.setPaused(['menu', 'paused', 'dead', 'ending'].includes(state.phase));
    ui.update(snapshot());
    pipeline.render(player.camera);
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
      pipeline.dispose();
      canvas.remove();
      overlay.remove();
    },
  };
}

if (typeof document !== 'undefined' && document.getElementById('app')) {
  const game = startGame();
  if (import.meta.hot) import.meta.hot.dispose(() => game.stop());
}

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { createAudio } from './audio';
import { DOOR_IDS, type CutsceneId, type DoorId, type GameAudio, type GameSettings, type GameUI, type HidingGraph, type InteractionAction, type InteractionTarget, type RunState, type StoryClueId, type UISnapshot } from './contracts';
import { retryFromCheckpoint, createRunState, loadRunSave, storeRunSave } from './core/state';
import { collectStoryClue } from './core/progression';
import { advancePlayer, PlayerController } from './core/player';
import { resolvePeekTarget, type PeekIntent } from './core/door-input';
import { createGhostRuntime, stepGhost, type GhostRuntimeState } from './core/ghost';
import { sampleGhostVision } from './core/ghost-vision';
import { COMMUNAL_YARD_HIDING_GRAPH, POND_HIDING_GRAPH, WELL_HIDING_GRAPH } from './core/ghost-graphs';
import {
  advanceCutscenePlayback,
  beginCutscenePlayback,
  canReplayCutscene,
  createPendingCutscenes,
  eligibleCutsceneForState,
  requestCutsceneSkip,
  shouldAdvanceGameplayClocks,
  type CutscenePlaybackState,
} from './core/cutscenes';
import { CLUES, LEVEL_INTROS, NARRATIVE_COPY } from './content/narrative';
import { createFlashlight } from './flashlight';
import { createUI } from './ui';
import { createWorld } from './world';
import { LEVEL_ZONES, levelZoneRect, type LevelId } from './world/levels/layout';

const SETTINGS_KEY = 'ma-giau-lac-settings-v1';

const CLUE_TARGET_IDS: Readonly<Record<string, StoryClueId>> = {
  'level02-well-paper': 'clue-well-youngest',
  'level03-yard-notice': 'clue-yard-household',
  'level05-pond-house-letter': 'clue-pond-brothers',
};

function objectiveText(state: RunState): string {
  if (state.completedLandmarks.includes('pond')) return NARRATIVE_COPY.hud.afterPond;
  if (state.completedLandmarks.includes('communal-yard')) return NARRATIVE_COPY.hud.afterYard;
  if (state.completedLandmarks.includes('well')) return NARRATIVE_COPY.hud.afterWell;
  if (state.clues.includes('paper-map')) return NARRATIVE_COPY.hud.afterMap;
  return NARRATIVE_COPY.hud.beforeMap;
}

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
  return (DOOR_IDS as readonly string[]).includes(id);
}

function levelIdAtPosition(x: number, z: number): LevelId | null {
  for (const zone of LEVEL_ZONES) {
    const rect = levelZoneRect(zone);
    if (x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ) return zone.id;
  }
  return null;
}

interface HuntConfig {
  graph: HidingGraph;
  appearanceId: string;
  nonlethal: boolean;
  active: boolean;
}

function selectHuntConfig(runState: RunState, wellEncounterResolved: boolean): HuntConfig | null {
  if (runState.completedLandmarks.includes('pond')) return null;
  if (runState.completedLandmarks.includes('communal-yard')) {
    return { graph: POND_HIDING_GRAPH, appearanceId: 'pond-house-hunt-start', nonlethal: false, active: true };
  }
  if (runState.completedLandmarks.includes('well')) {
    return { graph: COMMUNAL_YARD_HIDING_GRAPH, appearanceId: 'yard-hunt-start', nonlethal: false, active: true };
  }
  return { graph: WELL_HIDING_GRAPH, appearanceId: 'well-first-encounter', nonlethal: true, active: !wellEncounterResolved };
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
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1;

  const world = createWorld();
  const player = new PlayerController();
  player.reset(world.spawn);
  world.scene.add(player.camera);
  const flashlight = createFlashlight(player.camera, world.scene);

  const drawingSize = new THREE.Vector2();
  renderer.setSize(globalThis.innerWidth, globalThis.innerHeight, false);
  renderer.getDrawingBufferSize(drawingSize);
  const initialW = Math.max(1, drawingSize.x);
  const initialH = Math.max(1, drawingSize.y);

  const beautyDepth = new THREE.DepthTexture(initialW, initialH, THREE.UnsignedIntType);
  beautyDepth.minFilter = THREE.NearestFilter;
  beautyDepth.magFilter = THREE.NearestFilter;
  const beautyTarget = new THREE.WebGLRenderTarget(initialW, initialH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthTexture: beautyDepth,
  });
  const composer = new EffectComposer(renderer, beautyTarget);
  const beautyDepths = [composer.renderTarget1.depthTexture!, composer.renderTarget2.depthTexture!];
  composer.setPixelRatio(1);
  composer.setSize(initialW, initialH);
  const renderPass = new RenderPass(world.scene, player.camera);
  composer.addPass(renderPass);

  const inkSepiaPass = new ShaderPass(new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: composer.readBuffer.depthTexture },
      uTexelSize: { value: new THREE.Vector2(1 / initialW, 1 / initialH) },
      uProjectionInverse: { value: new THREE.Matrix4().copy(player.camera.projectionMatrixInverse) },
      uOutlineThickness: { value: 2.6 },
      uNormalThreshold: { value: 0.3 },
      uDepthThreshold: { value: 0.012 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform vec2 uTexelSize;
      uniform mat4 uProjectionInverse;
      uniform float uOutlineThickness;
      uniform float uNormalThreshold;
      uniform float uDepthThreshold;
      varying vec2 vUv;

      vec3 viewPosFromDepth(vec2 uv, float rawZ) {
        vec4 ndc = vec4(uv * 2.0 - 1.0, rawZ * 2.0 - 1.0, 1.0);
        vec4 viewPos = uProjectionInverse * ndc;
        return viewPos.xyz / viewPos.w;
      }

      vec3 viewPosAt(vec2 uv) {
        return viewPosFromDepth(uv, texture2D(tDepth, uv).x);
      }

      vec3 reconstructNormal(vec2 uv, vec2 texel) {
        vec3 pC = viewPosAt(uv);
        vec3 pL = viewPosAt(uv - vec2(texel.x, 0.0));
        vec3 pR = viewPosAt(uv + vec2(texel.x, 0.0));
        vec3 pD = viewPosAt(uv - vec2(0.0, texel.y));
        vec3 pU = viewPosAt(uv + vec2(0.0, texel.y));

        vec3 l = pC - pL;
        vec3 r = pR - pC;
        vec3 d = pC - pD;
        vec3 u = pU - pC;

        vec3 hDeriv = abs(l.z) < abs(r.z) ? l : r;
        vec3 vDeriv = abs(d.z) < abs(u.z) ? d : u;

        return normalize(cross(hDeriv, vDeriv));
      }

      float linearDepthAt(vec2 uv) {
        return -viewPosAt(uv).z;
      }

      void main() {
        vec4 beauty = texture2D(tDiffuse, vUv);
        vec2 stepUv = uTexelSize * uOutlineThickness;
        vec2 normalTexel = uTexelSize;

        vec3 nC = reconstructNormal(vUv, normalTexel);
        vec3 nL = reconstructNormal(vUv - vec2(stepUv.x, 0.0), normalTexel);
        vec3 nR = reconstructNormal(vUv + vec2(stepUv.x, 0.0), normalTexel);
        vec3 nD = reconstructNormal(vUv - vec2(0.0, stepUv.y), normalTexel);
        vec3 nU = reconstructNormal(vUv + vec2(0.0, stepUv.y), normalTexel);
        float normalDiff = max(
          max(length(nR - nL), length(nU - nD)) * 0.5,
          max(max(length(nC - nL), length(nC - nR)), max(length(nC - nD), length(nC - nU)))
        );

        float dC = linearDepthAt(vUv);
        float dL = linearDepthAt(vUv - vec2(stepUv.x, 0.0));
        float dR = linearDepthAt(vUv + vec2(stepUv.x, 0.0));
        float dD = linearDepthAt(vUv - vec2(0.0, stepUv.y));
        float dU = linearDepthAt(vUv + vec2(0.0, stepUv.y));
        float depthDiff = max(
          max(abs(dC - dL), abs(dC - dR)),
          max(abs(dC - dD), abs(dC - dU))
        ) / max(dC, 0.35);

        float edge = step(uNormalThreshold, normalDiff) + step(uDepthThreshold, depthDiff);
        edge = clamp(edge, 0.0, 1.0);

        vec3 col = max(beauty.rgb, vec3(0.0));
        col = col / (vec3(1.0) + col * 0.35);
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        vec3 desat = mix(col, vec3(luma), 0.18);
        vec3 sepiaTone = desat * vec3(1.06, 0.96, 0.84);
        vec3 graded = mix(desat * 0.95, sepiaTone, smoothstep(0.04, 0.55, luma));

        vec2 centered = vUv - 0.5;
        float vignette = smoothstep(0.98, 0.28, dot(centered, centered) * 1.15);
        graded *= mix(0.78, 1.0, vignette);

        float gradedLuma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
        float celLuma = 0.0012;
        celLuma = mix(celLuma, 0.032, step(0.009, gradedLuma));
        celLuma = mix(celLuma, 0.16, step(0.075, gradedLuma));
        celLuma = mix(celLuma, 0.48, step(0.27, gradedLuma));
        vec3 celChroma = mix(
          vec3(1.17, 0.98, 0.73),
          clamp(graded / max(gradedLuma, 0.00001), vec3(0.45), vec3(1.65)),
          0.30
        );
        celChroma /= dot(celChroma, vec3(0.2126, 0.7152, 0.0722));
        graded = celChroma * celLuma;

        vec3 srgb = pow(clamp(graded, 0.0, 1.0), vec3(1.0 / 2.2));
        gl_FragColor = vec4(mix(srgb, vec3(0.0), edge), 1.0);
      }
    `,
  }));
  composer.addPass(inkSepiaPass);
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
  let devScreenshotRequested = false;
  let ghostRuntime: GhostRuntimeState | null = null;
  let activeHuntKey: string | null = null;
  let wellEncounterResolved = false;
  let huntWarningCueAt = -Infinity;
  let currentLevelId: LevelId | null = null;
  let isNewRunSession = false;
  let activeCutscene: CutsceneId | null = null;
  let cutscenePlayback: CutscenePlaybackState | null = null;
  const pendingAuto = createPendingCutscenes();
  const profileEnabled = typeof location !== 'undefined' && /[?&]profile=1(&|$)/.test(location.search);
  const profileSamples: Array<{ composerPassMs: number; composerCalls: number; composerTriangles: number }> = [];

  function saveDevScreenshot() {
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.href = canvas.toDataURL('image/png');
    link.download = `ma-giau-lac-dev-${stamp}.png`;
    link.click();
    const pos = player.camera.getWorldPosition(new THREE.Vector3());
    const raycastHit = findTarget(player.camera, world.targets);
    const yawDeg = THREE.MathUtils.radToDeg(player.yaw).toFixed(0);
    ui.toast(
      `DEV: x=${pos.x.toFixed(2)} y=${pos.y.toFixed(2)} z=${pos.z.toFixed(2)} yaw=${yawDeg}°`
      + (raycastHit ? ` · nhìn: ${raycastHit.id}` : ''),
    );
  }

  const isPlaying = () => state.phase === 'playing';
  const isGameplayActive = () => isPlaying() && shouldAdvanceGameplayClocks(activeCutscene);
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
  const save = (rearmPending = false) => {
    canContinue = storeRunSave(state) || !!loadRunSave();
    if (!canContinue) ui.toast('Chưa lưu được lượt chơi trên thiết bị này.');
    if (rearmPending) pendingAuto.rearm();
  };
  const checkLevelIntro = (position: [number, number, number]) => {
    const nextLevelId = levelIdAtPosition(position[0], position[2]);
    if (nextLevelId === currentLevelId) return;
    currentLevelId = nextLevelId;
    if (nextLevelId) ui.toast(LEVEL_INTROS[nextLevelId]);
  };
  const tryTriggerCutscene = (previousZoneId: LevelId | null) => {
    if (activeCutscene || !isPlaying()) return;
    const candidate = eligibleCutsceneForState({
      state,
      zoneId: currentLevelId,
      previousZoneId,
      isNewRun: isNewRunSession,
      pendingIds: pendingAuto.ids,
    });
    if (candidate) pendingAuto.enqueue(candidate);
    const claim = pendingAuto.claim(state, storeRunSave);
    if (!claim) return;
    if (claim.status === 'failed') {
      canContinue = !!loadRunSave();
      ui.toast('Chưa lưu được đoạn phim trên thiết bị này.');
      return;
    }
    if (claim.status === 'duplicate') return;
    state = claim.state;
    canContinue = true;
    beginCutscene(claim.id, false);
  };

  const beginCutscene = (id: CutsceneId, isReplay: boolean) => {
    const pose = player.pose();
    activeCutscene = id;
    cutscenePlayback = beginCutscenePlayback(id, pose, isReplay, state.phase === 'paused' ? 'paused' : 'playing');
    releaseInput();
    promptTarget = undefined;
    try {
      if (world.cutscenes) world.cutscenes.begin({ id, pose, reducedMotion: settings.reducedMotion });
      else endCutscene();
    } catch {
      endCutscene();
    }
  };

  const endCutscene = () => {
    const playback = cutscenePlayback;
    cutscenePlayback = null;
    activeCutscene = null;
    if (!playback) return;
    try { world.cutscenes?.skip(); } catch {}
    state.phase = playback.returnPhase;
    player.reset(playback.pose);
    qHeld = false;
    clearPeek();
    promptTarget = undefined;
    previous = performance.now();
    if (isPlaying()) canvas.focus({ preventScroll: true });
  };

  const begin = (nextState: RunState, origin: 'new' | 'continue' | 'retry') => {
    qHeld = false;
    clearPeek();
    state = nextState;
    state.phase = 'playing';
    isNewRunSession = origin === 'new';
    activeCutscene = null;
    cutscenePlayback = null;
    pendingAuto.reset();
    canvas.focus({ preventScroll: true });
    player.reset(world.spawn);
    torch.on = false;
    torch.charge = 1;
    torch.toggledAt = 0;
    time = 0;
    stepTime = 0;
    ghostRuntime = null;
    activeHuntKey = null;
    wellEncounterResolved = false;
    huntWarningCueAt = -Infinity;
    currentLevelId = null;
    checkLevelIntro(player.pose().position);
    tryTriggerCutscene(null);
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
    world.update(0, { state, time, peekingDoorId, playerPosition: player.pose().position });
    world.scene.updateMatrixWorld(true);
    save();
    if (!activeCutscene) {
      try {
        const result = canvas.requestPointerLock();
        if (result) void result.catch(() => {});
      } catch { /* Mouse-look fallback remains available without pointer lock. */ }
    }
  };

  const callbacks = {
    onStart() {
      if (activeCutscene) return;
      const fresh = createRunState();
      fresh.phase = 'playing';
      begin(fresh, 'new');
    },
    onContinue() {
      if (activeCutscene) return;
      const saved = loadRunSave();
      if (!saved) { ui.toast('Chưa có điểm kiểm tra hợp lệ để tiếp tục.'); return; }
      begin(structuredClone(saved.state), 'continue');
    },
    onResume() { if (state.phase === 'paused' && !activeCutscene) { state.phase = 'playing'; player.clear(); canvas.focus({ preventScroll: true }); audio.setPaused(false); } },
    onPause() { if (isPlaying() && !activeCutscene) { state.phase = 'paused'; releaseInput(); audio.setPaused(true); save(true); } },
    onSkipCutscene() {
      if (!activeCutscene) return;
      if (cutscenePlayback) cutscenePlayback = requestCutsceneSkip(cutscenePlayback);
      endCutscene();
    },
    onReplayCutscene(id: CutsceneId) {
      if (activeCutscene || !canReplayCutscene(state, id)) return;
      beginCutscene(id, true);
    },
    onInteract(action?: InteractionAction) {
      if (!isPlaying() || activeCutscene) return;
      promptTarget = currentTarget();
      if (!promptTarget || !action || !promptTarget.actions.includes(action)) return;
      if (isDoorId(promptTarget.id) && (action === 'open' || action === 'close')) {
        state.doors[promptTarget.id].open = action === 'open';
        clearPeek();
        audio.cue('interact', promptTarget.position.toArray() as [number, number, number]);
        save(true);
      } else if (promptTarget.id === 'map-note' && action === 'inspect' && !state.clues.includes('paper-map')) {
        state.clues.push('paper-map');
        audio.cue('map-found', promptTarget.position.toArray() as [number, number, number]);
        ui.toast('Tờ họa đồ giấy dó nhắc đến giếng đá cổ ở cuối xóm tranh.');
        save(true);
      } else if (promptTarget.id in CLUE_TARGET_IDS && action === 'inspect') {
        const clueId = CLUE_TARGET_IDS[promptTarget.id];
        const result = collectStoryClue(state, clueId);
        state = result.state;
        if (result.status === 'collected') {
          audio.cue('map-found', promptTarget.position.toArray() as [number, number, number]);
          ui.toast(CLUES[clueId].journal);
        } else if (result.status === 'repeat') {
          ui.toast(NARRATIVE_COPY.feedback.clueRepeated);
        } else if (result.status === 'out-of-order') {
          ui.toast(clueId === 'clue-pond-brothers' ? NARRATIVE_COPY.feedback.pondTooEarly : NARRATIVE_COPY.feedback.yardTooEarly);
        }
        save(true);
      } else {
        audio.cue('interact', promptTarget.position.toArray() as [number, number, number]);
      }
    },
    onRetry() {
      if (activeCutscene) return;
      if (state.phase === 'dead' || state.phase === 'paused') begin(retryFromCheckpoint(state), 'retry');
    },
    onMenu() {
      if (activeCutscene) return;
      pendingAuto.reset();
      if (state.phase !== 'menu') save();
      state.phase = 'menu';
      activeCutscene = null;
      cutscenePlayback = null;
      promptTarget = undefined;
      releaseInput();
      audio.setPaused(true);
    },
  };

  ui = createUI(overlay, callbacks);
  const detachPlayer = player.attach(canvas, () => settings, isGameplayActive);

  function onKeyDown(event: KeyboardEvent) {
    if (event.repeat) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (activeCutscene) return;
      if (state.phase === 'paused') callbacks.onResume();
      else if (isPlaying()) callbacks.onPause();
      return;
    }
    if (event.code === 'F9') {
      event.preventDefault();
      devScreenshotRequested = true;
      return;
    }
    if (activeCutscene) {
      if (!isControl(event.target) && (event.code === 'Space' || event.code === 'Enter')) {
        event.preventDefault();
        callbacks.onSkipCutscene();
      }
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
      ui.toast(objectiveText(state));
    }
  }

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.code === 'KeyQ') { qHeld = false; clearPeek(); }
  };

  const blur = () => { if (isPlaying() && !activeCutscene) callbacks.onPause(); else releaseInput(); };
  const resize = () => {
    renderer.setSize(globalThis.innerWidth, globalThis.innerHeight, false);
    renderer.getDrawingBufferSize(drawingSize);
    const w = Math.max(1, drawingSize.x);
    const h = Math.max(1, drawingSize.y);
    composer.setSize(w, h);
    for (const depth of beautyDepths) {
      if (depth.image.width !== w || depth.image.height !== h) {
        depth.image.width = w;
        depth.image.height = h;
        depth.needsUpdate = true;
      }
    }
    inkSepiaPass.uniforms.uTexelSize.value.set(1 / w, 1 / h);
    player.camera.aspect = globalThis.innerWidth / Math.max(1, globalThis.innerHeight);
    player.camera.updateProjectionMatrix();
    inkSepiaPass.uniforms.uProjectionInverse.value.copy(player.camera.projectionMatrixInverse);
  };
  const onPointerDown = () => canvas.focus({ preventScroll: true });
  const onPointerLockChange = () => {
    if (activeCutscene && document.pointerLockElement === canvas) document.exitPointerLock();
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', blur);
  window.addEventListener('resize', resize);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  canvas.addEventListener('pointerdown', onPointerDown);
  resize();
  audio.setVolume(settings.volume, settings.muted);

  function snapshot(): UISnapshot {
    return {
      state,
      settings,
      canContinue,
      title: 'MA GIẤU — LẠC',
      objective: objectiveText(state),
      prompt: promptTarget ? { target: promptTarget.id, label: promptTarget.label, actions: promptTarget.actions } : undefined,
      message: promptTarget && isDoorId(promptTarget.id) && !state.doors[promptTarget.id].open
        ? 'Giữ Q để hé cửa, nhấn E để mở.'
        : undefined,
      activeCutscene,
    };
  }

  function frame(now: number) {
    if (!running) return;
    const elapsed = Math.max(0, (now - previous) / 1000);
    previous = now;
    const dt = Math.min(.05, elapsed);
    const gameplayActive = isGameplayActive();
    if (gameplayActive) time += dt;

    world.update(gameplayActive ? dt : 0, { state, time, peekingDoorId, playerPosition: player.pose().position });
    world.scene.updateMatrixWorld(true);
    const previousLevelId = currentLevelId;
    if (gameplayActive) {
      advancePlayer(player, elapsed, world.colliders, settings.reducedMotion);
      checkLevelIntro(player.pose().position);
      if (player.moving) {
        stepTime += dt;
        if (stepTime >= (player.sprinting ? .34 : .55)) {
          stepTime = 0;
          audio.cue('footstep', player.pose().position);
        }
      } else stepTime = 0;
    } else if (!isPlaying()) player.clear();

    tryTriggerCutscene(previousLevelId);

    if (activeCutscene) {
      const presenter = world.cutscenes;
      let presentationFinished = cutscenePlayback?.skipRequested ?? false;
      if (presenter) {
        try {
          presentationFinished = presentationFinished || presenter.update(dt);
        } catch {
          presentationFinished = true;
        }
      } else {
        presentationFinished = true;
      }
      if (cutscenePlayback) cutscenePlayback = advanceCutscenePlayback(cutscenePlayback, dt);
      if (presentationFinished) endCutscene();
    }

    if (isGameplayActive()) {
      const huntConfig = selectHuntConfig(state, wellEncounterResolved);
      if (!huntConfig) {
        ghostRuntime = null;
        activeHuntKey = null;
        state.ghost = { phase: 'hidden', anchorId: null };
      } else {
        if (!ghostRuntime || activeHuntKey !== huntConfig.appearanceId) {
          ghostRuntime = createGhostRuntime(huntConfig.graph, huntConfig.appearanceId);
          activeHuntKey = huntConfig.appearanceId;
        }
        const playerPosition = player.camera.getWorldPosition(new THREE.Vector3()).toArray() as [number, number, number];
        const vision = sampleGhostVision(player.camera, ghostRuntime.position, world.occluders);
        const stepResult = stepGhost(ghostRuntime, {
          dt,
          graph: huntConfig.graph,
          doors: state.doors,
          playerPosition,
          vision,
          huntEnabled: huntConfig.active,
          nonlethal: huntConfig.nonlethal,
        });
        ghostRuntime = stepResult.state;
        state.ghost = { phase: ghostRuntime.phase, anchorId: ghostRuntime.anchorId };
        if (stepResult.scriptedEncounterResolved) wellEncounterResolved = true;
        if (ghostRuntime.warningElapsed !== null && time - huntWarningCueAt >= 1) {
          huntWarningCueAt = time;
          audio.cue('hunt-warning', ghostRuntime.position as [number, number, number]);
        }
        if (stepResult.caught) {
          pendingAuto.reset();
          state.deathReason = 'Con ma tóm được An khi nó khuất trong bóng tối.';
          state.phase = 'dead';
          audio.cue('hunt-caught', ghostRuntime.position as [number, number, number]);
          releaseInput();
          save();
        }
      }
    } else if (state.phase === 'menu' && ghostRuntime) {
      ghostRuntime = null;
      activeHuntKey = null;
    }

    flashlight.update(isGameplayActive() ? dt : 0, {
      torch,
      phase: state.phase === 'dead' ? 'ending' : state.phase,
      time,
      walking: player.moving,
      sprinting: player.sprinting,
      crouching: player.crouching,
      reducedMotion: settings.reducedMotion,
      occluders: world.occluders,
      presentingCutscene: !!activeCutscene,
    });
    world.scene.updateMatrixWorld(true);

    if (isGameplayActive()) {
      promptTarget = currentTarget();
    } else {
      qHeld = false;
      clearPeek();
      promptTarget = undefined;
    }
    audio.setPaused(['menu', 'paused', 'dead', 'ending'].includes(state.phase) || !!activeCutscene);
    ui.update(snapshot());
    inkSepiaPass.uniforms.tDepth.value = composer.readBuffer.depthTexture;
    const renderCamera: THREE.Camera = (activeCutscene ? world.cutscenes?.camera : undefined) ?? player.camera;
    renderPass.camera = renderCamera;
    inkSepiaPass.uniforms.uProjectionInverse.value.copy(renderCamera.projectionMatrixInverse);
    const composerPassStart = profileEnabled ? performance.now() : 0;
    composer.render();
    if (profileEnabled) {
      const composerPassMs = performance.now() - composerPassStart;
      profileSamples.push({
        composerPassMs,
        composerCalls: renderer.info.render.calls,
        composerTriangles: renderer.info.render.triangles,
      });
    }
    if (devScreenshotRequested) {
      devScreenshotRequested = false;
      saveDevScreenshot();
    }
    frameId = requestAnimationFrame(frame);
  }

  if (profileEnabled) {
    (globalThis as Record<string, unknown>).__mglProfile = {
      renderer, composer, camera: player.camera, scene: world.scene, samples: profileSamples,
    };
  }

  frameId = requestAnimationFrame(frame);
  return {
    stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frameId);
      pendingAuto.reset();
      endCutscene();
      detachPlayer();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', blur);
      window.removeEventListener('resize', resize);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      releaseInput();
      flashlight.dispose();
      world.dispose();
      audio.dispose();
      ui.dispose();
      inkSepiaPass.dispose();
      composer.dispose();
      for (const depth of beautyDepths) depth.dispose();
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

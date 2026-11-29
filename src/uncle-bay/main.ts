import * as THREE from 'three';
import { createWorld } from './world';
import { createFlashlight } from './flashlight';
import { createUI } from './ui';
import { createAudio, getVoiceDuration } from './audio';
import { NIGHTS, EVIDENCE, VOICE_LINES } from './content';
import { DOOR_KEYS, type ActionId, type ActionOutcome, type DoorId, type GameState, type InteractionDef, type Settings, type UICallbacks, type UISnapshot } from './contracts';
import { advanceNight, createState, drainTorch, loadSave, replaceCell, retryFrom, SETTINGS_KEY, storeSave, toggleTorch } from './core/state';
import { Rules } from './core/rules';
import { advancePlayer, PlayerController } from './core/player';
import { chooseTarget, createPerception } from './core/perception';
import { beginNightAudio, defaultAction, snapshotState } from './core/session';

export function startGame(container: HTMLElement = document.getElementById('app') ?? document.body) {
  const canvas = document.createElement('canvas'); canvas.className = 'ub-canvas'; canvas.tabIndex = 0;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', display: 'block' });
  const overlay = document.createElement('div'); overlay.className = 'ub-overlay'; container.append(canvas, overlay);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const world = createWorld(), player = new PlayerController(); player.reset(world.spawn);
  world.scene.add(player.camera); const rig = createFlashlight(player.camera, world.scene), audio = createAudio();
  let state = createState(), checkpoint = structuredClone(state), rules = new Rules(state, NIGHTS, EVIDENCE);
  let settings: Settings = { volume: .65, muted: false, sensitivity: 1, reducedMotion: false, subtitles: true };
  try { const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    for (const key of ['muted', 'reducedMotion', 'subtitles'] as const) if (typeof saved[key] === 'boolean') settings[key] = saved[key];
    if (Number.isFinite(saved.volume)) settings.volume = THREE.MathUtils.clamp(saved.volume, 0, 1);
    if (Number.isFinite(saved.sensitivity)) settings.sensitivity = THREE.MathUtils.clamp(saved.sensitivity, .2, 3);
  } catch {}
  let time = 0, previous = performance.now(), running = true, frameId = 0, saveTimer = 0, stepTimer = 0;
  let inspection: UISnapshot['inspection'], subtitle: UISnapshot['subtitle'], subtitleUntil = 0;
  let canContinue = !!loadSave();
  const voices: string[] = []; let target: InteractionDef | undefined, hadPointerLock = false;
  const perception = createPerception(player.camera, rig, world);
  const isPlaying = () => state.phase === 'playing';
  function releaseInput() { player.clear(); if (document.pointerLockElement === canvas) document.exitPointerLock(); }
  function persist() { if (storeSave(state)) canContinue = true; else ui.toast('Chưa lưu được trên thiết bị này. Tiến độ vẫn còn trong phiên chơi.'); }
  function commit() { checkpoint = structuredClone(state); persist(); saveTimer = 0; }
  function showVoice() {
    if (time < subtitleUntil || !voices.length) return;
    const id = voices.shift()!, line = VOICE_LINES.find(v => v.id === id);
    audio.voice(id); if (line) { subtitle = { speaker: line.speaker, text: line.text }; subtitleUntil = time + (getVoiceDuration(id) ?? Math.max(3, line.text.length / 13 + 1)) + .2; }
  }
  function apply(out: ActionOutcome) {
    for (const sound of out.sounds) audio.cue(sound.id, sound.position);
    voices.push(...out.voices); if (out.message) ui.toast(out.message);
    if (out.ok && state.phase !== 'dead') commit();
    if (out.inspect && state.phase === 'playing') { inspection = out.inspect; state.phase = 'inspect'; releaseInput(); }
    if (!isPlaying()) releaseInput(); showVoice();
  }
  function startNight(fresh: boolean) {
    rules = new Rules(state, NIGHTS, EVIDENCE); inspection = undefined; subtitle = undefined; voices.length = 0; subtitleUntil = 0;
    player.reset(world.spawn); releaseInput(); state.phase = 'playing';
    audio.setVolume(settings.volume, settings.muted); beginNightAudio(audio, () => { if (fresh) apply(rules.start()); });
    world.update(0, { state, time }); world.scene.updateMatrixWorld(true); commit();
  }
  function interact(action?: ActionId) {
    if (!isPlaying() || !target) return;
    const id = target.id, selected = action ?? defaultAction(target, state, rules.step);
    if (!selected || !target.actions.includes(selected)) return;
    apply(rules.act(id, selected, perception));
  }
  const callbacks: UICallbacks = {
    onStart() { state = createState(); startNight(true); },
    onContinue() {
      const saved = loadSave(); if (!saved) { ui.toast('Chưa có bản lưu hợp lệ.'); return; }
      const night = NIGHTS.find(n => n.id === saved.checkpoint.night);
      if (!night || saved.checkpoint.stage > night.steps.length) { ui.toast('Bản lưu không khớp câu chuyện hiện tại.'); return; }
      state = { ...structuredClone(saved.checkpoint), phase: 'playing' }; startNight(false);
      if (state.ending) state.phase = 'ending'; else if (state.stage === night.steps.length) state.phase = 'night-complete';
    },
    onResume() { if (state.phase === 'paused') { state.phase = 'playing'; player.clear(); } },
    onRetry() { if (state.phase !== 'dead') return; state = retryFrom(checkpoint); startNight(false); },
    onInteract: interact,
    onNextNight() { if (advanceNight(state)) { if (state.phase === 'playing') startNight(true); else commit(); } },
    onClose() { if (state.phase === 'inspect' || state.phase === 'journal') { state.phase = 'playing'; inspection = undefined; player.clear(); } },
    onJournal() { if (!isPlaying()) return; state.phase = 'journal'; releaseInput(); },
    onPause() { if (!isPlaying()) return; state.phase = 'paused'; releaseInput(); },
    onMenu() { if (state.phase !== 'menu' && state.phase !== 'dead') persist(); state.phase = 'menu'; voices.length = 0; subtitle = undefined; releaseInput(); },
    onSettings(patch) {
      settings = { ...settings, ...patch, volume: THREE.MathUtils.clamp(patch.volume ?? settings.volume, 0, 1), sensitivity: THREE.MathUtils.clamp(patch.sensitivity ?? settings.sensitivity, .2, 3) };
      audio.setVolume(settings.volume, settings.muted); try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    },
  };
  const ui = createUI(overlay, callbacks);
  const detachPlayer = player.attach(canvas, () => settings, isPlaying);
  function keydown(e: KeyboardEvent) {
    if (e.repeat) return;
    if (e.code === 'Escape') { if (state.phase === 'paused') callbacks.onResume(); else if (state.phase === 'journal' || state.phase === 'inspect') callbacks.onClose(); else callbacks.onPause(); return; }
    if (e.target instanceof HTMLElement && e.target.closest('button,input,select,textarea')) return;
    if (!isPlaying()) return;
    if (e.code === 'KeyE') { e.preventDefault(); interact(); }
    if (e.code === 'KeyF') { e.preventDefault(); if (toggleTorch(state, time)) audio.cue('torch-click'); else ui.toast('Đèn đã hết pin. Nhặt pin dự phòng rồi nhấn R.'); }
    if (e.code === 'KeyR') { e.preventDefault(); if (replaceCell(state, time)) { audio.cue('battery-replace'); commit(); } else ui.toast(state.torch.cells ? 'Pin vẫn còn đầy.' : 'Chưa có pin dự phòng. Tìm trên bàn, phòng ngủ hoặc trong bếp.'); }
    if (e.code === 'KeyJ') { e.preventDefault(); callbacks.onJournal(); }
  }
  const blur = () => { if (isPlaying()) callbacks.onPause(); else releaseInput(); };
  const lockChanged = () => { const locked = document.pointerLockElement === canvas; if (hadPointerLock && !locked && isPlaying()) callbacks.onPause(); hadPointerLock = locked; };
  const focusCanvas = () => canvas.focus({ preventScroll: true });
  window.addEventListener('keydown', keydown); window.addEventListener('blur', blur);
  document.addEventListener('pointerlockchange', lockChanged); canvas.addEventListener('pointerdown', focusCanvas);
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); player.camera.aspect = innerWidth / innerHeight; player.camera.updateProjectionMatrix(); };
  window.addEventListener('resize', resize); resize(); audio.setVolume(settings.volume, settings.muted);
  function frame(now: number) {
    if (!running) return;
    const elapsed = Math.max(0, (now - previous) / 1000); previous = now;
    // Keep world/rules stable at a bounded frame step, but catch up player movement
    // separately so a single slow frame does not make walking feel sticky.
    const dt = Math.min(.05, elapsed);
    const presentation = !['paused', 'inspect', 'journal', 'dead', 'menu'].includes(state.phase); if (presentation) time += dt;
    const playing = isPlaying(), worldDt = playing ? dt : 0;
    world.update(worldDt, { state, time }); world.scene.updateMatrixWorld(true);
    if (playing) { advancePlayer(player, elapsed, world.colliders, settings.reducedMotion); drainTorch(state, dt); }
    else player.clear();
    rig.update(worldDt, { torch: state.torch, phase: state.phase, time, walking: player.moving, sprinting: player.sprinting, crouching: player.crouching, reducedMotion: settings.reducedMotion, occluders: world.occluders });
    world.scene.updateMatrixWorld(true);
    if (playing) {
      const out = rules.tick(dt, { ...perception, illuminated: id => state.torch.on && state.torch.charge > 0 && perception.illuminated(id) });
      if (out.ok || out.message || out.voices.length || out.sounds.length) apply(out);
      saveTimer += dt; if (saveTimer >= 30) { persist(); saveTimer = 0; }
      if (player.moving) { stepTimer += dt; if (stepTimer >= (player.sprinting ? .32 : .53)) { stepTimer = 0; audio.cue('footstep', player.pose().position); } } else stepTimer = 0;
    }
    target = isPlaying() ? chooseTarget(player.camera, world.targets.filter(t => {
      if (t.id.startsWith('battery-') && state.flags[`picked:${state.night}:${t.id}`]) return false;
      if (t.id.endsWith('-key') && state.inventory.includes(t.id)) return false;
      return true;
    }), perception) : undefined;
    audio.setPaused(['paused', 'inspect', 'journal', 'dead', 'menu'].includes(state.phase)); audio.update(player.pose());
    showVoice(); if (time >= subtitleUntil && !voices.length) subtitle = undefined;
    const night = rules.night, prompt = target ? { target: target.id, label: target.label, actions: target.actions.filter(action => action !== 'lock' || !!DOOR_KEYS[target!.id as DoorId] && state.inventory.includes(DOOR_KEYS[target!.id as DoorId]!)) } : undefined;
    ui.update({ state: snapshotState(state), settings, canContinue, title: night?.title ?? 'CHÚ BẢY — MƯỜI HAI ĐÊM', objective: state.phase === 'night-complete' || state.phase === 'ending' ? night?.conclusion ?? '' : rules.step?.objective ?? night?.introduction ?? '', prompt, inspection, journal: EVIDENCE.filter(e => state.evidence.includes(e.id)), subtitle: settings.subtitles ? subtitle : undefined, controlsHint: 'WASD: đi · Chuột: nhìn · Shift: chạy · C: cúi · E: tương tác · F: đèn · R: thay pin · J: nhật ký · Esc: tạm dừng' });
    renderer.render(world.scene, player.camera); frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
  return { stop() { if (!running) return; running = false; cancelAnimationFrame(frameId); detachPlayer(); window.removeEventListener('keydown', keydown); window.removeEventListener('blur', blur); window.removeEventListener('resize', resize); document.removeEventListener('pointerlockchange', lockChanged); canvas.removeEventListener('pointerdown', focusCanvas); rig.dispose(); world.dispose(); audio.dispose(); ui.dispose(); renderer.dispose(); canvas.remove(); overlay.remove(); } };
}

if (typeof document !== 'undefined' && document.getElementById('app')) {
  const game = startGame(); if (import.meta.hot) import.meta.hot.dispose(() => game.stop());
}

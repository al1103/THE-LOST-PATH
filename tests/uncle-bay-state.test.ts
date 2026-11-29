import { describe, expect, it } from 'vitest';
import { advanceNight, createState, die, drainTorch, makeSave, parseSave, replaceCell, retryFrom, setDoor, toggleTorch } from '../src/uncle-bay/core/state';
import { Rules } from '../src/uncle-bay/core/rules';
import { PlayerController } from '../src/uncle-bay/core/player';
import { canSee, chooseTarget } from '../src/uncle-bay/core/perception';
import * as THREE from 'three';
import type { NightDefinition } from '../src/uncle-bay/contracts';
import { TARGET_ACTIONS } from '../src/uncle-bay/contracts';
import type { GameAudio } from '../src/uncle-bay/contracts';
import { beginNightAudio, snapshotState } from '../src/uncle-bay/core/session';
import { NIGHTS, EVIDENCE } from '../src/uncle-bay/content';

describe('Chú Bảy authoritative state', () => {
  it('starts and unpauses audio before the authored opening knock and voice', () => {
    const calls: string[] = [];
    const audio: GameAudio = { start: () => { calls.push('start'); }, setPaused: value => calls.push(`paused:${value}`), setVolume: () => {}, cue: id => calls.push(id), voice: id => calls.push(id), update() {}, dispose() {} };
    beginNightAudio(audio, () => { audio.cue('knock'); audio.voice('ub-n01-bay-arrival'); });
    expect(calls).toEqual(['paused:false', 'start', 'night-start', 'knock', 'ub-n01-bay-arrival']);
  });
  it('keeps previous UI snapshots stable while live core phase and battery change', () => {
    const s = createState(); s.phase = 'playing'; const before = snapshotState(s);
    s.phase = 'paused'; s.torch.charge = .1;
    expect(before.phase).toBe('playing'); expect(before.torch.charge).toBe(1);
    expect(snapshotState(s).phase).toBe('paused');
  });
  it('drains only playing seconds and empty cells cannot light', () => {
    const s = createState(); s.phase = 'playing'; toggleTorch(s, 1);
    const charge = s.torch.charge; drainTorch(s, 10); expect(s.torch.charge).toBeLessThan(charge);
    s.phase = 'paused'; const paused = s.torch.charge; drainTorch(s, 1000); expect(s.torch.charge).toBe(paused);
    s.phase = 'playing'; drainTorch(s, 1e6); expect(s.torch.charge).toBe(0); expect(s.torch.on).toBe(false);
    expect(toggleTorch(s, 100)).toBe(false); expect(s.torch.on).toBe(false);
  });
  it('replacement consumes one earned cell and preserves independent house lights', () => {
    const s = createState(); s.phase = 'playing'; s.torch.charge = .1;
    expect(replaceCell(s, 2)).toBe(false); s.torch.cells = 1;
    const lights = { ...s.lights }; expect(replaceCell(s, 3)).toBe(true);
    expect(s.torch).toMatchObject({ cells: 0, charge: 1, replacedAt: 3 });
    toggleTorch(s, 4); expect(s.lights).toEqual(lights);
  });
  it('locked doors require and retain their matching key for repeated locking', () => {
    const s = createState(); s.phase = 'playing';
    expect(setDoor(s, 'storage-door', 'open')).toBe(false);
    s.inventory.push('front-key'); expect(setDoor(s, 'storage-door', 'unlock')).toBe(false);
    s.inventory.push('storage-key'); expect(setDoor(s, 'storage-door', 'unlock')).toBe(true);
    expect(s.inventory).toEqual(['front-key', 'storage-key']); expect(setDoor(s, 'storage-door', 'open')).toBe(true);
    expect(setDoor(s, 'storage-door', 'lock')).toBe(false);
    expect(setDoor(s, 'storage-door', 'close')).toBe(true);
    for (let i = 0; i < 2; i++) {
      expect(setDoor(s, 'storage-door', 'lock')).toBe(true);
      expect(setDoor(s, 'storage-door', 'unlock')).toBe(true);
    }
    expect(s.inventory).toContain('storage-key');
  });
  it('advances earned nights in order, refills safe resources without fabricating evidence', () => {
    const s = createState(); s.phase = 'playing'; expect(advanceNight(s)).toBe(false);
    s.phase = 'night-complete'; expect(advanceNight(s)).toBe(true);
    expect(s.night).toBe(2); expect(s.completedNights).toEqual([1]); expect(s.stage).toBe(0);
    expect(s.evidence).toEqual([]); expect(s.phase).toBe('playing');
  });
  it('isolates saves, rejects unearned progress and restores actual checkpoint on retry', () => {
    const s = createState(); s.phase = 'playing'; s.evidence.push('family-photo');
    const save = makeSave(s); expect(parseSave(JSON.stringify(save))).toEqual(save);
    expect(parseSave(JSON.stringify({ ...save, product: 'elias', version: 2 }))).toBeNull();
    const invalid = structuredClone(save); invalid.checkpoint.night = 9; expect(parseSave(JSON.stringify(invalid))).toBeNull();
    const checkpoint = structuredClone(s); s.inventory.push('unearned-key'); die(s, 'Không mở cửa khi chưa biết ai ở ngoài.');
    const retry = retryFrom(checkpoint); expect(retry.phase).toBe('playing'); expect(retry.evidence).toEqual(['family-photo']);
    expect(retry.inventory).not.toContain('unearned-key'); expect(checkpoint).toEqual({ ...checkpoint, phase: 'playing' });
  });
});

describe('physical authored progression', () => {
  it('shows the currently earned evidence rather than an older document on the same prop', () => {
    const s = createState(); s.phase = 'playing';
    const r = new Rules(s, [{ id: 1, title: '', introduction: '', conclusion: '', steps: [{ id: 'truth', target: 'old-letter', action: 'inspect', objective: '', effects: [{ kind: 'evidence', id: 'truth' }] }] }], [
      { id: 'cover', target: 'old-letter', title: 'Bìa', text: 'Bìa ngoài' },
      { id: 'truth', target: 'old-letter', title: 'Mặt trong', text: 'Lời chứng đã kiếm được' },
    ]);
    const out = r.act('old-letter', 'inspect', { looking: () => true, near: () => true, illuminated: () => true });
    expect(out.inspect?.id).toBe('truth');
  });
  it('does not disclose a later authored testimony just by inspecting its prop early', () => {
    const s = createState(); s.phase = 'playing';
    const r = new Rules(s, [], [{ id: 'late-truth', target: 'death-record', title: 'Lời chứng', text: 'Sự thật cuối truyện' }]);
    const out = r.act('death-record', 'inspect', { looking: () => true, near: () => true, illuminated: () => true });
    expect(s.evidence).not.toContain('late-truth'); expect(out.inspect).toBeUndefined();
  });
  const night: NightDefinition = { id: 1, title: 'Đêm', introduction: '', conclusion: '', steps: [
    { id: 'lit-gap', objective: 'Chiếu khe cửa', target: 'door-gap', action: 'shine', trigger: 'observe', requires: [{ kind: 'illuminated', target: 'door-gap', seconds: 1 }], effects: [{ kind: 'figure', value: { place: 'gap', visible: true } }] },
    { id: 'off', objective: 'Tắt đèn', target: 'door-gap', action: 'extinguish', trigger: 'observe', requires: [{ kind: 'torch-off' }], effects: [{ kind: 'figure', value: { place: 'hidden', visible: false } }] },
    { id: 'photo', objective: 'Đọc ảnh', target: 'family-photo', action: 'inspect', effects: [{ kind: 'evidence', id: 'photo' }] },
  ] };
  it('requires real continuous lit gaze, freezes on pause and preserves action order', () => {
    const s = createState(); s.phase = 'playing'; let lit = false;
    const r = new Rules(s, [night], []), p = { looking: () => true, illuminated: () => lit, near: () => true };
    expect(r.act('family-photo', 'inspect', p).ok).toBe(true); expect(s.stage).toBe(0);
    r.tick(2, p); expect(s.figure.visible).toBe(false); lit = true;
    r.tick(.6, p); lit = false; r.tick(.1, p); lit = true; r.tick(.6, p); expect(s.stage).toBe(0);
    s.phase = 'paused'; r.tick(9, p); expect(s.stage).toBe(0);
    s.phase = 'playing'; r.tick(.5, p); expect(s.stage).toBe(1); expect(s.figure.place).toBe('gap');
    s.torch.on = false; r.tick(.1, p); expect(s.stage).toBe(2); expect(s.figure.visible).toBe(false);
    r.act('family-photo', 'inspect', p); expect(s.evidence).toContain('photo'); expect(s.phase).toBe('night-complete');
  });
  it('warns before an unsafe exterior opening and retry retains earned nights', () => {
    const s = createState(); s.phase = 'playing'; const r = new Rules(s, [night], []), p = { looking: () => true, illuminated: () => false, near: () => true };
    expect(r.act('front-door', 'open', p).message).toBeTruthy(); expect(s.phase).toBe('playing'); expect(s.doors['front-door'].open).toBe(false);
    r.act('front-door', 'open', p); expect(s.phase).toBe('dead');
  });
  it('does not bypass authored dwell or light prerequisites by pressing E early', () => {
    const s = createState(); s.phase = 'playing'; let lit = true;
    const n: NightDefinition = { ...night, steps: [{ id: 'read', objective: '', target: 'old-letter', action: 'inspect', requires: [{ kind: 'illuminated', target: 'old-letter', seconds: 2 }] }] };
    const r = new Rules(s, [n], []), p = { looking: () => true, near: () => true, illuminated: () => lit };
    expect(r.act('old-letter', 'inspect', p).ok).toBe(false);
    r.tick(1, p); lit = false; r.tick(.1, p); lit = true; r.tick(1, p);
    expect(r.act('old-letter', 'inspect', p).ok).toBe(false);
    r.tick(1, p); expect(r.act('old-letter', 'inspect', p).ok).toBe(true);
  });
  it('awards a physical cell once and recognizes a legitimately collected future pickup', () => {
    const s = createState(); s.phase = 'playing';
    const n: NightDefinition = { ...night, steps: [
      { id: 'photo-first', objective: '', target: 'family-photo', action: 'inspect' },
      { id: 'cell', objective: '', target: 'battery-living', action: 'take', effects: [{ kind: 'cells', count: 1 }] },
    ] };
    const p = { looking: () => true, near: () => true, illuminated: () => true }, r = new Rules(s, [n], []);
    r.act('battery-living', 'take', p); expect(s.torch.cells).toBe(1); expect(s.flags['picked:1:battery-living']).toBe(true);
    r.act('family-photo', 'inspect', p); r.tick(.1, p);
    expect(s.stage).toBe(2); expect(s.torch.cells).toBe(1);
    const another = createState(); another.phase = 'playing'; const single = new Rules(another, [{ ...n, steps: [n.steps[1]!] }], []);
    single.act('battery-living', 'take', p); expect(another.torch.cells).toBe(1);
    single.act('battery-living', 'take', p); expect(another.torch.cells).toBe(1);
  });
  it('opaque geometry blocks sight and collision stops movement at domestic walls', () => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 3, .2), new THREE.MeshBasicMaterial()); wall.position.set(0, 1, -1); wall.updateMatrixWorld(true);
    expect(canSee(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 1.6, -2), [wall])).toBe(false);
    expect(canSee(new THREE.Vector3(3, 1.6, 0), new THREE.Vector3(3, 1.6, -2), [wall])).toBe(true);
    const player = new PlayerController(); player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false }); player.keys.add('KeyW');
    player.update(1, [new THREE.Box3(new THREE.Vector3(-2, 0, -1.1), new THREE.Vector3(2, 3, -.9))], false);
    expect(player.camera.position.z).toBeGreaterThan(-.7);
    player.clear(); const z = player.camera.position.z; player.update(1, [], false); expect(player.camera.position.z).toBe(z);
  });
  it('selects the actual aimed door gap rather than the first nearby door in array order', () => {
    const camera = new THREE.PerspectiveCamera(); camera.position.set(0, 1.6, 5); camera.lookAt(.43, 1.35, 6.92); camera.updateMatrixWorld(true);
    const door = new THREE.Object3D(), gap = new THREE.Object3D(); door.position.set(0, 1.05, 7); gap.position.set(.43, 1.35, 6.92);
    const targets = [{ id: 'front-door' as const, object: door, position: [0, 1.05, 7] as [number, number, number], actions: ['open' as const], label: 'Cửa' }, { id: 'door-gap' as const, object: gap, position: [.43, 1.35, 6.92] as [number, number, number], actions: ['peek' as const], label: 'Khe cửa' }];
    const p = { near: () => true, looking: () => true, illuminated: () => true };
    expect(chooseTarget(camera, targets, p)?.id).toBe('door-gap');
    gap.visible = false; expect(chooseTarget(camera, targets, p)?.id).toBe('front-door');
  });
  it('lets a player step out if an animated door collider closes around them', () => {
    const player = new PlayerController(); player.reset({ position: [.18, 1.6, 0], yaw: 0, pitch: 0, crouching: false }); player.keys.add('KeyD');
    player.update(.2, [new THREE.Box3(new THREE.Vector3(-.05, 0, -.5), new THREE.Vector3(.05, 2, .5))], true);
    expect(player.camera.position.x).toBeGreaterThan(.3);
  });
});

describe('authored twelve-night rules component preflight — not rendered route acceptance', () => {
  it('offers every authored direct interaction under the shared target contract', () => {
    for (const night of NIGHTS) for (const step of night.steps) if (step.trigger !== 'observe') expect(TARGET_ACTIONS[step.target], step.id).toContain(step.action);
  });
  it('can earn all authored stages with real rule actions and retains accumulated truth', () => {
    const s = createState(); s.phase = 'playing';
    for (const night of NIGHTS) {
      expect(s.night).toBe(night.id); const r = new Rules(s, NIGHTS, EVIDENCE); r.start();
      let watchdog = 0;
      while (s.phase === 'playing' && watchdog++ < 100) {
        const step = r.step!; expect(step).toBeDefined();
        const p = { near: () => true, illuminated: () => s.torch.on, looking: (id: string) => !(step.requires ?? []).some(c => c.kind === 'away' && c.target === id) };
        for (const c of step.requires ?? []) {
          if (c.kind === 'torch-on' && !s.torch.on || c.kind === 'torch-off' && s.torch.on) toggleTorch(s, s.playtime);
        }
        if ((step.action === 'unlock' || step.action === 'lock') && !s.inventory.includes(step.target === 'front-door' ? 'front-key' : 'storage-key')) r.act(step.target === 'front-door' ? 'front-key' : 'storage-key', 'take', p);
        if (step.action === 'take' || step.trigger === 'observe' && step.action === 'switch') r.act(step.target, step.action, p);
        const stage = s.stage;
        r.tick(Math.max(0, ...(step.requires ?? []).map(c => 'seconds' in c ? c.seconds ?? 0 : 0)) + .1, p);
        if (s.stage === stage && step.trigger !== 'observe') r.act(step.target, step.action, p);
        expect(s.stage, `${step.id}: action did not earn progression`).toBeGreaterThan(stage);
      }
      expect(watchdog).toBeLessThan(100);
      if (night.id < 12) { expect(s.phase).toBe('night-complete'); expect(advanceNight(s)).toBe(true); }
    }
    expect(s.phase).toBe('ending'); expect(s.ending).toBe('ngu-yen'); expect(s.evidence).toContain('ub-ev-truth');
    expect(s.completedNights).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
  });
});

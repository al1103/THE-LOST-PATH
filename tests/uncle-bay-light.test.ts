import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import * as THREE from 'three';
import type { FlashlightContext, FlashlightRig, GameState } from '../src/uncle-bay/contracts';
import { NIGHTS } from '../src/uncle-bay/content';
import { createState } from '../src/uncle-bay/core/state';
import { createPerception } from '../src/uncle-bay/core/perception';
import { createFlashlight } from '../src/uncle-bay/flashlight';
import { createWorld } from '../src/uncle-bay/world';

// Narrow component fixture, NOT earned gameplay or visual approval of the hand.
async function fixture() {
  expect(existsSync('src/uncle-bay/flashlight/index.ts'), '04 flashlight module has not been published yet').toBe(true);
  const path = '../src/uncle-bay/flashlight/index.ts';
  const module = await import(path) as { createFlashlight(camera: THREE.PerspectiveCamera, scene: THREE.Scene): FlashlightRig };
  expect(typeof module.createFlashlight).toBe('function');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(65, 16 / 9, .05, 100);
  camera.position.set(2, 1.6, -1); scene.add(camera);
  const rig = module.createFlashlight(camera, scene);
  const context: FlashlightContext = { torch: { on: true, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 }, phase: 'playing', time: 1, walking: false, sprinting: false, crouching: false, reducedMotion: false, occluders: [] };
  const update = () => { rig.update(1 / 60, context); scene.updateMatrixWorld(true); };
  return { scene, camera, rig, context, update };
}

describe('Uncle Bay physical torch contract — component evidence only', () => {
  it('illuminates the authored N7 kitchen scorch from the earned near-door view without breaking lens aim', () => {
    // Captured from native earned run 2026-11-29T12-11-07.688Z; this is a
    // component fixture only and never loads/writes localStorage or a save.
    const state: GameState = createState();
    state.phase = 'playing'; state.night = 7; state.stage = 4; state.completedNights = [1, 2, 3, 4, 5, 6];
    state.torch = { on: true, charge: 0.9560609722222085, cells: 1, toggledAt: 41.9864000000007, replacedAt: -10 };
    state.doors = {
      'front-door': { open: true, locked: false }, 'bedroom-door': { open: true, locked: false },
      'storage-door': { open: true, locked: false }, 'kitchen-door': { open: true, locked: false }, 'side-gate': { open: false, locked: false },
    };
    state.lights = { 'living-light': true, 'bedroom-light': true, 'storage-light': false, 'kitchen-light': true, 'porch-light': false };
    state.drawers = { cabinet: true, drawer: true }; state.inventory = ['storage-key'];
    state.evidence = ['ub-ev-clock', 'ub-ev-tea', 'ub-ev-letter-cover', 'ub-ev-radio-label', 'ub-ev-photo-front', 'ub-ev-photo-back', 'ub-ev-altar-name', 'ub-ev-radio-memory', 'ub-ev-porch'];
    state.flags = {
      'exterior-safe': true, 'ub-gap-checked': true, 'ub-saw-outside': true, 'ub-gap-dark': true, 'ub-empty-porch': true,
      'ub-saw-inside': true, 'ub-cup-found': true, 'ub-cup-placed': true, 'ub-chair-shifted': true, 'ub-drawer-open': true,
      'picked:3:storage-key': true, 'picked:3:battery-bedroom': true, 'ub-cell-found': true, 'ub-radio-on': true,
      'ub-phone-heard': true, 'ub-porch-listened': true, 'ub-photo-returned': true, 'ub-photo-inspected': true,
      'ub-side-route-known': true, 'ub-house-light-tested': true, 'ub-independent-light-seen': true, 'ub-kitchen-switch-tested': true,
    };
    state.figure = { place: 'hidden', visible: false, pose: 'standing' }; state.playtime = 761.0592000001326;

    const scorch = NIGHTS.find(night => night.id === 7)!.steps.find(step => step.id === 'ub-n07-scorch')!;
    expect(scorch.target).toBe('kitchen-switch'); expect(scorch.action).toBe('shine'); expect(scorch.trigger).toBe('observe');
    const requires = scorch.requires ?? [];
    expect(requires).toEqual(expect.arrayContaining([
      { kind: 'torch-on' },
      { kind: 'illuminated', target: 'kitchen-switch', seconds: 1 },
      { kind: 'looking', target: 'kitchen-switch', seconds: .5 },
    ]));

    const world = createWorld(), camera = new THREE.PerspectiveCamera(68, 16 / 9, .035, 90);
    world.update(0, { state, time: state.playtime }); world.scene.add(camera);
    const cameraPosition = new THREE.Vector3(2.5632085549, 1.6, -8.5157379213);
    const recordedForward = new THREE.Vector3(.697791362, -.206503422, .685888877).normalize();
    camera.position.copy(cameraPosition); camera.lookAt(cameraPosition.clone().add(recordedForward)); camera.updateMatrixWorld(true);
    const rig = createFlashlight(camera, world.scene);
    try {
      rig.update(0, { torch: state.torch, phase: state.phase, time: state.playtime, walking: false, sprinting: false, crouching: false, reducedMotion: false, occluders: world.occluders });
      world.scene.updateMatrixWorld(true);
      const perception = createPerception(camera, rig, world);
      const lens = rig.getLensPose(), lensDirection = new THREE.Vector3(...lens.direction).normalize();
      const cameraForward = camera.getWorldDirection(new THREE.Vector3()).normalize();
      const spotlightOrigin = rig.light.getWorldPosition(new THREE.Vector3());
      const spotlightAim = rig.light.target.getWorldPosition(new THREE.Vector3()).sub(spotlightOrigin).normalize();
      const measured = {
        targetNear: perception.near('kitchen-switch'),
        targetVisibleInView: perception.looking('kitchen-switch'),
        flashlightOn: rig.light.visible && rig.light.intensity > 0,
        illuminatesScorchTarget: perception.illuminated('kitchen-switch'),
        lensWithinBeamConeOfRecordedView: lensDirection.dot(cameraForward) > Math.cos(rig.light.angle),
        spotlightTracksPhysicalLens: spotlightAim.dot(lensDirection) > .999,
      };
      expect(measured, `Real N7 kitchen-switch perception at saved view: ${JSON.stringify({ measured, lens, cameraForward: cameraForward.toArray() })}`).toEqual({
        targetNear: true,
        targetVisibleInView: true,
        flashlightOn: true,
        illuminatesScorchTarget: true,
        lensWithinBeamConeOfRecordedView: true,
        spotlightTracksPhysicalLens: true,
      });
    } finally { rig.dispose(); world.dispose(); }
  });

  it('mounts a real shadow-casting spotlight at the moving model lens rather than the camera origin', async () => {
    const f = await fixture();
    try {
      expect(f.rig.light).toBeInstanceOf(THREE.SpotLight);
      expect(f.camera.getObjectById(f.rig.group.id)).toBe(f.rig.group);
      expect(f.rig.light.castShadow).toBe(true);
      for (const [yaw, pitch] of [[0, 0], [.8, -.55], [-1.2, .7]]) {
        f.camera.rotation.set(pitch, yaw, 0, 'YXZ'); f.context.time += .1; f.update();
        const pose = f.rig.getLensPose(), lens = f.rig.lens.getWorldPosition(new THREE.Vector3()), source = f.rig.light.getWorldPosition(new THREE.Vector3());
        expect(new THREE.Vector3(...pose.position).distanceTo(lens)).toBeLessThan(.001);
        expect(source.distanceTo(lens), 'Emitter must belong to the visible lamp head').toBeLessThan(.04);
        expect(lens.distanceTo(f.camera.getWorldPosition(new THREE.Vector3())), 'A camera-origin proxy does not certify a physical torch').toBeGreaterThan(.05);
        const aim = f.rig.light.target.getWorldPosition(new THREE.Vector3()).sub(source).normalize();
        expect(aim.dot(new THREE.Vector3(...pose.direction).normalize())).toBeGreaterThan(.99);
      }
    } finally { f.rig.dispose(); }
  });

  it('weakens at low charge and cannot emit phantom light at zero even if stale on=true is supplied', async () => {
    const f = await fixture();
    try {
      f.update(); const full = f.rig.light.intensity;
      expect(f.rig.light.visible && full > 0).toBe(true);
      f.context.torch = { ...f.context.torch, charge: .05 }; f.update();
      expect(f.rig.light.intensity).toBeLessThan(full);
      f.context.torch = { ...f.context.torch, charge: 0, on: true };
      for (let frame = 0; frame < 10; frame++) { f.context.time += 1 / 60; f.update(); expect(f.rig.light.visible && f.rig.light.intensity > 0).toBe(false); }
    } finally { f.rig.dispose(); }
  });

  it('reads the authoritative torch without mutating it or brightening ambient and household lights', async () => {
    const f = await fixture(), ambient = new THREE.AmbientLight(0x6688aa, .14), room = new THREE.PointLight(0xffcc88, .8);
    f.scene.add(ambient, room); f.scene.background = new THREE.Color(0x12151a);
    try {
      for (const on of [false, true, false, true]) {
        f.context.torch = { ...f.context.torch, on, toggledAt: f.context.time }; const before = structuredClone(f.context.torch);
        f.update(); expect(f.context.torch).toEqual(before);
        expect(ambient.intensity).toBe(.14); expect(room.intensity).toBe(.8); expect((f.scene.background as THREE.Color).getHex()).toBe(0x12151a);
      }
    } finally { f.rig.dispose(); }
  });

  it('reuses rig resources during movement and releases its scene objects on dispose', async () => {
    const f = await fixture();
    const resources = () => { const ids = new Set<string>(); f.rig.group.traverse(object => { if (object instanceof THREE.Mesh) { ids.add(object.geometry.uuid); for (const material of Array.isArray(object.material) ? object.material : [object.material]) ids.add(material.uuid); } }); return [...ids].sort(); };
    try {
      f.update(); const before = resources(); expect(before.length).toBeGreaterThan(0);
      for (let frame = 0; frame < 120; frame++) { f.context.walking = true; f.context.sprinting = frame > 60; f.context.time += 1 / 60; f.update(); }
      expect(resources()).toEqual(before);
    } finally { f.rig.dispose(); }
    expect(f.scene.getObjectById(f.rig.group.id)).toBeUndefined();
    expect(f.scene.getObjectById(f.rig.light.id)).toBeUndefined();
  });
});

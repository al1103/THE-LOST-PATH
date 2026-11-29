import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { NIGHTS, EVIDENCE } from '../content';
import { createState } from '../core/state';
import { Rules } from '../core/rules';
import { createPerception } from '../core/perception';
import { createFlashlight } from '../flashlight';
import { createWorld } from '../world';
import { defaultAction } from '../core/session';
import type { UISnapshot } from '../contracts';
import { interactionFeedback } from './interaction';

// Explicit component fixtures; no browser, earned checkpoint or native journey is changed.
describe('interaction feedback physical contract', () => {
  it('keeps the physical lens and spotlight parallel to camera aim through turning, pitch and sprint sway', () => {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 16 / 9, .035, 90);
    camera.position.set(0, 1.6, 0); scene.add(camera); const rig = createFlashlight(camera, scene);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 3, .13), new THREE.MeshStandardMaterial()); scene.add(wall);
    try {
      for (const yaw of [-3.05, -1.5, 0, 1.5, 3.05]) for (const pitch of [-1.1, 0, 1.1]) {
        camera.rotation.set(pitch, yaw, 0, 'YXZ'); camera.updateMatrixWorld(true);
        wall.position.copy(camera.position).addScaledVector(camera.getWorldDirection(new THREE.Vector3()), .39); wall.quaternion.copy(camera.quaternion); wall.updateMatrixWorld(true);
        for (const occluders of [[], [wall]]) {
          rig.update(.016, { torch: { on: true, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 }, phase: 'playing', time: 12.3, walking: true, sprinting: true, crouching: false, reducedMotion: false, occluders });
          scene.updateMatrixWorld(true); const pose = rig.getLensPose(), axis = new THREE.Vector3(...pose.direction);
          const lightPosition = rig.light.getWorldPosition(new THREE.Vector3()), aim = rig.light.target.getWorldPosition(new THREE.Vector3()).sub(lightPosition).normalize();
          expect(axis.dot(camera.getWorldDirection(new THREE.Vector3())), `camera/lens aim at yaw=${yaw}, pitch=${pitch}, contact=${!!occluders.length}`).toBeGreaterThan(.999999);
          expect(aim.dot(axis)).toBeGreaterThan(.999999); expect(lightPosition.distanceTo(new THREE.Vector3(...pose.position))).toBeLessThan(1e-6);
          expect(lightPosition.distanceTo(camera.position)).toBeGreaterThan(.05); expect(rig.group.visible).toBe(true);
        }
      }
    } finally { rig.dispose(); wall.geometry.dispose(); wall.material.dispose(); }
  });

  it('earns the authored door-gap reveal and voice with the real physical beam and perception', () => {
    const state = createState(); state.phase = 'playing';
    const rules = new Rules(state, NIGHTS, EVIDENCE); rules.start();
    state.stage = NIGHTS[0]!.steps.findIndex(step => step.id === 'ub-n01-shine');
    state.flags['ub-gap-checked'] = true; state.torch.on = true;
    const world = createWorld(); world.update(0, { state, time: 10 });
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, .035, 90);
    const gap = world.targets.find(target => target.id === 'door-gap')!.object.getWorldPosition(new THREE.Vector3());
    camera.position.set(gap.x, 1.6, gap.z - 2.16); camera.lookAt(gap); world.scene.add(camera);
    const rig = createFlashlight(camera, world.scene);
    try {
      rig.update(.016, { torch: state.torch, phase: state.phase, time: 10, walking: false, sprinting: false, crouching: false, reducedMotion: true, occluders: world.occluders }); world.scene.updateMatrixWorld(true);
      const perception = createPerception(camera, rig, world);
      expect(perception.near('door-gap')).toBe(true); expect(perception.looking('door-gap')).toBe(true); expect(perception.illuminated('door-gap')).toBe(true);
      const output = rules.tick(1.01, perception);
      expect(output.ok).toBe(true); expect(state.flags['ub-saw-outside']).toBe(true); expect(output.voices).toContain('ub-n01-bay-torch');
      expect(state.figure).toMatchObject({ visible: true, place: 'gap' });
      world.update(0, { state, time: 11.01 });
      const figure = world.scene.getObjectByName('uncle-bay-figure');
      expect(figure?.visible).toBe(true); let meshes = 0; figure?.traverse(object => { if (object instanceof THREE.Mesh) meshes++; }); expect(meshes).toBeGreaterThan(0);
      expect(rules.step?.id).toBe('ub-n01-off');
    } finally { rig.dispose(); world.dispose(); }
  });

  it('describes the same E action as core for authored rest/use/peek without mutating state', () => {
    for (const action of ['rest', 'use', 'peek'] as const) {
      const night = NIGHTS.find(item => item.steps.some(step => step.action === action && step.trigger !== 'observe'))!;
      const stage = night.steps.findIndex(step => step.action === action && step.trigger !== 'observe'), step = night.steps[stage]!;
      const state = createState(); state.phase = 'playing'; state.night = night.id; state.stage = stage;
      const actions = action === 'use' ? ['inspect', 'use'] as const : [action];
      const target = { id: step.target, label: 'Vật trong nhiệm vụ', actions: [...actions], object: new THREE.Object3D(), position: [0, 0, 0] as [number, number, number] };
      const snapshot: UISnapshot = { state, settings: { volume: .65, muted: false, sensitivity: 1, reducedMotion: false, subtitles: true }, canContinue: false, title: night.title, objective: step.objective, journal: [], prompt: { target: target.id, label: target.label, actions: target.actions } };
      const before = JSON.stringify(state), feedback = interactionFeedback(snapshot);
      expect(feedback.primary).toBe(defaultAction(target, state, step)); expect(feedback.primary).toBe(action); expect(feedback.observation).toBe(''); expect(JSON.stringify(state)).toBe(before);
    }
  });
});

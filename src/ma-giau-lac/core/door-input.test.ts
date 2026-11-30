import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { DoorId, GamePhase, InteractionTarget } from '../contracts';
import { createDoor } from '../world/doors';
import { createWorld } from '../world';
import { createRunState } from './state';
import { resolvePeekTarget, type PeekContext, type PeekIntent } from './door-input';

function fixture(id: DoorId = 'house-front') {
  const scene = new THREE.Scene();
  const parent = new THREE.Group();
  scene.add(parent);
  const material = new THREE.MeshBasicMaterial();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const door = createDoor({ parent, id, position: [0, 0, 0], width: 1.2, height: 2.4, thickness: 0.07,
    swingDirection: 1, hinge: 'left', material, handleMaterial: material, colliders, occluders });
  const target: InteractionTarget = { id, object: door.group, label: 'Cửa', actions: ['open'], position: new THREE.Vector3() };
  const intent: PeekIntent = { id, target, object: target.object };
  const state = createRunState();
  state.phase = 'playing';
  const context: PeekContext = { state, qHeld: true, eye: new THREE.Vector3(0, 1.6, 1), targets: [target], occluders, scene };
  scene.updateMatrixWorld(true);
  return { scene, parent, material, door, target, intent, state, context, colliders, occluders,
    dispose() { door.dispose(); material.dispose(); } };
}

describe('held Q door intent', () => {
  it.each(['village-gate', 'house-front'] as const)('keeps only the acquired %s target', id => {
    const f = fixture(id);
    try {
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
      expect(resolvePeekTarget(null, f.context)).toBeUndefined();
      expect(resolvePeekTarget({ ...f.intent, id: 'map-note' as DoorId }, f.context)).toBeUndefined();
    } finally { f.dispose(); }
  });

  it.each(['menu', 'paused', 'dead', 'ending'] as GamePhase[])('rejects %s even when Q and the target are still present', phase => {
    const f = fixture();
    try {
      f.state.phase = phase;
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
    } finally { f.dispose(); }
  });

  it.each(['released', 'open', 'removed', 'replaced-target', 'replaced-object', 'changed-id', 'stale-action',
    'hidden-target', 'hidden-parent', 'hidden-scene', 'hidden-leaf', 'hidden-material', 'detached-target',
    'detached-leaf', 'missing-occluder', 'foreign-occluder', 'non-mesh-occluder', 'empty-bounds', 'non-finite-bounds'] as const)(
    'cancels %s without finding a different door', kind => {
      const f = fixture();
      let context = f.context;
      let extraGeometry: THREE.BufferGeometry | undefined;
      try {
        if (kind === 'released') context = { ...context, qHeld: false };
        if (kind === 'open') f.state.doors['house-front'].open = true;
        if (kind === 'removed') context = { ...context, targets: [] };
        if (kind === 'replaced-target') context = { ...context, targets: [{ ...f.target }] };
        if (kind === 'replaced-object') f.target.object = new THREE.Group();
        if (kind === 'changed-id') f.target.id = 'village-gate';
        if (kind === 'stale-action') f.target.actions = ['close'];
        if (kind === 'hidden-target') f.target.object.visible = false;
        if (kind === 'hidden-parent') f.parent.visible = false;
        if (kind === 'hidden-scene') f.scene.visible = false;
        if (kind === 'hidden-leaf') f.door.leaf.visible = false;
        if (kind === 'hidden-material') f.material.visible = false;
        if (kind === 'detached-target') f.door.group.removeFromParent();
        if (kind === 'detached-leaf') f.door.leaf.removeFromParent();
        if (kind === 'missing-occluder') context = { ...context, occluders: [] };
        if (kind === 'foreign-occluder') context = { ...context, occluders: [new THREE.Mesh(f.door.leaf.geometry, f.material)] };
        if (kind === 'non-mesh-occluder') context = { ...context, occluders: [f.door.group] };
        if (kind === 'empty-bounds') { extraGeometry = new THREE.BufferGeometry(); f.door.leaf.geometry = extraGeometry; }
        if (kind === 'non-finite-bounds') f.door.leaf.position.x = NaN;
        expect(resolvePeekTarget(f.intent, context)).toBeUndefined();
        expect(f.state.doors['house-front'].open).toBe(kind === 'open');
      } finally { extraGeometry?.dispose(); f.dispose(); }
    },
  );

  it.each([NaN, Infinity, -Infinity])('rejects non-finite eye component %s', value => {
    const f = fixture();
    try {
      for (const axis of ['x', 'y', 'z'] as const) {
        const eye = f.context.eye.clone(); eye[axis] = value;
        expect(resolvePeekTarget(f.intent, { ...f.context, eye })).toBeUndefined();
      }
    } finally { f.dispose(); }
  });

  it.each([0, -1, NaN])('rejects invalid reach %s', reach => {
    const f = fixture();
    try { f.target.reach = reach; expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined(); }
    finally { f.dispose(); }
  });

  it.each([undefined, 2.45, 10])('uses exact per-leaf distance at reach %s with the unchanged 2.5 m ceiling', reach => {
    const f = fixture();
    try {
      f.target.reach = reach;
      const limit = Math.min(2.5, reach ?? 2.2);
      const bounds = new THREE.Box3().setFromObject(f.door.leaf, true);
      for (const delta of [-1e-6, 0, 1e-6]) {
        const eye = new THREE.Vector3(0, 1.6, bounds.max.z + limit + delta);
        expect(resolvePeekTarget(f.intent, { ...f.context, eye })).toBe(delta <= 0 ? f.target : undefined);
      }
    } finally { f.dispose(); }
  });

  it('requires at least one visible material when a leaf has a material array', () => {
    const f = fixture();
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    try {
      f.door.leaf.material = [hidden];
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
      f.door.leaf.material = [hidden, f.material];
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
    } finally { hidden.dispose(); f.dispose(); }
  });

  it('does not fill the empty space between separate leaves with a union bounds', () => {
    const f = fixture('village-gate');
    const other = createDoor({ parent: f.door.group, id: 'far-leaf', position: [8, 0, 0], width: 1.2, height: 2.4, thickness: 0.07,
      swingDirection: -1, hinge: 'right', material: f.material, handleMaterial: f.material, colliders: f.colliders, occluders: f.occluders });
    try {
      f.door.group.position.x -= 4;
      f.scene.updateMatrixWorld(true);
      expect(new THREE.Box3().setFromObject(f.target.object).distanceToPoint(f.context.eye)).toBeLessThan(2.2);
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
    } finally { other.dispose(); f.dispose(); }
  });

  it('preserves state, transforms, geometry, material, bounds and registrations', () => {
    const f = fixture();
    try {
      const state = structuredClone(f.state);
      const matrix = [...f.door.leaf.matrixWorld.elements];
      const positions = [...f.door.leaf.geometry.attributes.position.array];
      const collider = f.door.collider.clone();
      const geometry = f.door.leaf.geometry;
      const occluders = [...f.occluders];
      Object.freeze(f.state.doors['house-front']); Object.freeze(f.state.doors); Object.freeze(f.state);
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
      expect(f.state).toEqual(state);
      expect(f.door.leaf.matrixWorld.elements).toEqual(matrix);
      expect(f.door.leaf.geometry).toBe(geometry);
      expect([...geometry.attributes.position.array]).toEqual(positions);
      expect(f.door.leaf.material).toBe(f.material);
      expect(f.door.collider.equals(collider)).toBe(true);
      expect(f.occluders).toEqual(occluders);
    } finally { f.dispose(); }
  });

  it('retains a real acquired gate through its Q gap until E, release, stale state or lost reach cancels it', () => {
    const world = createWorld();
    try {
      const state = createRunState(); state.phase = 'playing';
      const target = world.targets.find(item => item.id === 'village-gate')!;
      const intent: PeekIntent = { id: 'village-gate', target, object: target.object };
      const camera = new THREE.PerspectiveCamera(68, 1.6, 0.035, 90); camera.position.set(0, 1.6, 0.44);
      camera.updateMatrixWorld(true); world.scene.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(), camera); ray.far = 2.5;
      expect(ray.intersectObject(target.object, true).length).toBeGreaterThan(0);
      const context: PeekContext = { state, qHeld: true, eye: camera.position, targets: world.targets, occluders: world.occluders, scene: world.scene };
      const left = world.scene.getObjectByName('door-village-gate-left')!;
      const before = left.rotation.y;
      expect(resolvePeekTarget(intent, context)).toBe(target);
      expect(left.rotation.y).toBe(before);
      for (let frame = 0; frame < 13; frame++) world.update(0.22 / 13, { state, time: 0, peekingDoorId: 'village-gate' });
      expect(ray.intersectObject(target.object, true)).toHaveLength(0);
      expect(resolvePeekTarget(intent, context)).toBe(target);
      expect(resolvePeekTarget(intent, { ...context, qHeld: false })).toBeUndefined();
      expect(resolvePeekTarget(intent, { ...context, eye: new THREE.Vector3(0, 1.6, 5) })).toBeUndefined();
      const peekAngle = left.rotation.y;
      state.doors['village-gate'].open = true;
      expect(resolvePeekTarget(intent, context)).toBeUndefined();
      expect(left.rotation.y).toBe(peekAngle);
      world.update(0.05, { state, time: 0, peekingDoorId: null });
      expect(left.rotation.y).toBeGreaterThan(peekAngle);
    } finally { world.dispose(); }
  });
});

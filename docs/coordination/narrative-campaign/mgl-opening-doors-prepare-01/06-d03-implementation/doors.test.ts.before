import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createDoor } from './doors';
import { createWorld } from './index';

function makeDoor() {
  const parent = new THREE.Group();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const door = createDoor({
    parent,
    id: 'house-front',
    position: [0, 0, 0],
    width: 1.6,
    height: 2,
    thickness: 0.12,
    swingDirection: 1,
    hinge: 'left',
    material: new THREE.MeshStandardMaterial({ color: 0x4b2818 }),
    handleMaterial: new THREE.MeshStandardMaterial({ color: 0x9a7844 }),
    colliders,
    occluders,
  });

  return { parent, colliders, occluders, door };
}

function settle(door: ReturnType<typeof createDoor>, open: boolean, peeking: boolean) {
  for (let i = 0; i < 600; i++) door.update(open, peeking, 1 / 60);
}

describe('reusable physical door', () => {

  it.each([2, 4, 10, 30, 60, 144])('reaches exact 0/18/90 endpoints for both gate leaves and the house at %i FPS', fps => {
    const world = createWorld();
    try {
      const specs = [
        { name: 'village-gate-left', target: 'village-gate', sign: 1 },
        { name: 'village-gate-right', target: 'village-gate', sign: -1 },
        { name: 'house-front', target: 'house-front', sign: -1 },
      ];
      const panels = specs.map(spec => world.scene.getObjectByName(spec.name === 'house-front' ? 'house-front-door-leaf' : `${spec.name}-door-leaf`)!);
      const pivots = specs.map(spec => world.scene.getObjectByName(`door-${spec.name}`)!);
      const colliders = panels.map(panel => world.colliders.find(collider => collider.equals(new THREE.Box3().setFromObject(panel)))!);
      const colliderRefs = [...world.colliders];
      const occluderRefs = [...world.occluders];
      const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0.44), new THREE.Vector3(0, 0, -1), 0, 2.5);
      for (const id of ['village-gate', 'house-front'] as const) {
        for (const degrees of [0, 18, 90, 0, 18, 0]) {
          const state = { phase: 'playing', doors: {
            'village-gate': { open: id === 'village-gate' && degrees === 90 },
            'house-front': { open: id === 'house-front' && degrees === 90 },
          } } as never;
          let remaining = 1.25;
          while (remaining > Number.EPSILON) {
            const dt = Math.min(1 / fps, remaining);
            world.update(dt, { state, peekingDoorId: degrees === 18 ? id : null, time: 0 });
            remaining -= dt;
          }
          specs.forEach((spec, index) => {
            const target = THREE.MathUtils.degToRad((spec.target === id ? degrees : 0) * spec.sign);
            expect(pivots[index].rotation.y === target).toBe(true);
            expect(colliders[index].equals(new THREE.Box3().setFromObject(panels[index], true))).toBe(true);
            expect(world.occluders.filter(object => object === panels[index])).toHaveLength(1);
          });
          expect(world.colliders).toHaveLength(colliderRefs.length);
          expect(world.occluders).toHaveLength(occluderRefs.length);
          colliderRefs.forEach((collider, index) => expect(world.colliders[index]).toBe(collider));
          occluderRefs.forEach((occluder, index) => expect(world.occluders[index]).toBe(occluder));
          if (id === 'village-gate') {
            const hits = ray.intersectObjects(panels.slice(0, 2));
            if (degrees === 0) {
              expect(new Set(hits.map(hit => hit.object))).toEqual(new Set(panels.slice(0, 2)));
              expect(colliders[0].max.x === 0).toBe(true);
              expect(colliders[1].min.x === 0).toBe(true);
            } else expect(hits).toHaveLength(0);
          }
        }
      }
    } finally { world.dispose(); }
  });

  it.each([0, -0, -0.05, NaN, Infinity, -Infinity])('preserves every pose bit when elapsed time cannot advance: %s', dt => {
    const { door } = makeDoor();
    try {
      for (const angle of [-0, 0.5e-6, THREE.MathUtils.degToRad(18) - 0.5e-6, Math.PI / 2 - 0.5e-6]) {
        door.group.rotation.y = angle;
        door.group.updateWorldMatrix(true, true);
        door.collider.setFromObject(door.leaf);
        const beforeAngle = door.group.rotation.y;
        const quaternion = door.group.quaternion.toArray();
        const matrix = [...door.leaf.matrixWorld.elements];
        const bounds = [...door.collider.min.toArray(), ...door.collider.max.toArray()];
        for (const [open, peeking] of [[false, false], [false, true], [true, false], [true, true]]) {
          door.update(open, peeking, dt);
          expect(Object.is(door.group.rotation.y, beforeAngle)).toBe(true);
          door.group.quaternion.toArray().forEach((value, index) => expect(Object.is(value, quaternion[index])).toBe(true));
          door.leaf.matrixWorld.elements.forEach((value, index) => expect(Object.is(value, matrix[index])).toBe(true));
          [...door.collider.min.toArray(), ...door.collider.max.toArray()].forEach((value, index) => expect(Object.is(value, bounds[index])).toBe(true));
        }
      }
    } finally { door.dispose(); }
  });

  it('snaps only inside the inclusive angular endpoint tolerance after a positive step', () => {
    const { door } = makeDoor();
    try {
      for (const sign of [-1, 1]) {
        for (const residual of [0.99e-6, 1e-6, 1.01e-6]) {
          door.group.rotation.y = sign * residual;
          door.update(false, false, Number.MIN_VALUE);
          if (residual <= 1e-6) expect(door.group.rotation.y === 0).toBe(true);
          else expect(door.group.rotation.y).toBe(sign * residual);
        }
      }
    } finally { door.dispose(); }
  });

  it.each([1 / 144, 1 / 60, 0.05, 0.1, 0.25, 0.5, 2.5])('keeps original damping and open-over-peek before endpoint completion at dt=%s', dt => {
    const { door } = makeDoor();
    try {
      const target = Math.PI / 2;
      const expected = THREE.MathUtils.damp(0, target, 14, dt);
      door.update(true, true, dt);
      expect(door.group.rotation.y).toBe(Math.abs(expected - target) <= 1e-6 ? target : expected);
    } finally { door.dispose(); }
  });

  it('eases to closed, 18-degree peek, and 90-degree open targets', () => {
    const { door } = makeDoor();
    try {
      settle(door, false, false);
      expect(door.group.rotation.y).toBeCloseTo(0, 3);

      settle(door, false, true);
      expect(door.group.rotation.y).toBeCloseTo(THREE.MathUtils.degToRad(18), 3);

      settle(door, true, false);
      expect(door.group.rotation.y).toBeCloseTo(THREE.MathUtils.degToRad(90), 3);
    } finally {
      door.dispose();
    }
  });

  it('updates the live collision bounds so an open door clears the doorway center', () => {
    const { door, colliders } = makeDoor();
    const doorwayCenter = new THREE.Box3(
      new THREE.Vector3(-0.24, 0.1, -0.12),
      new THREE.Vector3(0.24, 1.9, 0.12),
    );
    try {
      expect(colliders).toContain(door.collider);
      settle(door, false, false);
      expect(door.collider.intersectsBox(doorwayCenter)).toBe(true);

      settle(door, true, false);
      expect(door.collider.intersectsBox(doorwayCenter)).toBe(false);
      expect(colliders).toContain(door.collider);
    } finally {
      door.dispose();
    }
  });

  it('keeps the same physical leaf in flashlight occluders through door movement', () => {
    const { door, occluders } = makeDoor();
    try {
      expect(occluders).toContain(door.leaf);
      settle(door, false, true);
      expect(occluders).toContain(door.leaf);
      settle(door, true, false);
      expect(occluders).toContain(door.leaf);
      settle(door, false, false);
      expect(occluders.filter(object => object === door.leaf)).toHaveLength(1);
    } finally {
      door.dispose();
    }
  });

  it('removes itself and disposes each owned geometry exactly once', () => {
    const { parent, colliders, occluders, door } = makeDoor();
    const ownedGeometry = new Set<THREE.BufferGeometry>();
    door.group.traverse(object => {
      if (object instanceof THREE.Mesh) ownedGeometry.add(object.geometry);
    });
    expect(ownedGeometry.size).toBeGreaterThan(0);
    const disposals = [...ownedGeometry].map(geometry => vi.spyOn(geometry, 'dispose'));

    door.dispose();
    door.dispose();

    expect(parent.children).not.toContain(door.group);
    expect(colliders).not.toContain(door.collider);
    expect(occluders).not.toContain(door.leaf);
    expect(disposals.every(dispose => dispose.mock.calls.length === 1)).toBe(true);
  });
});

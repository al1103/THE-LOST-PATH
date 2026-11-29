import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createDoor } from './doors';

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
    handleMaterial: new THREE.MeshStandardMaterial({ color: 0x9a7844, metalness: 0.65 }),
    colliders,
    occluders,
  });

  return { parent, colliders, occluders, door };
}

function settle(door: ReturnType<typeof createDoor>, open: boolean, peeking: boolean) {
  for (let i = 0; i < 600; i++) door.update(open, peeking, 1 / 60);
}

describe('reusable physical door', () => {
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

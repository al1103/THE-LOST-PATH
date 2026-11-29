import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createWorld } from './index';

describe('MA GIẤU 1900s thatched-village world', () => {
  it('spawns behind a clear, walkable bamboo-gate opening facing the mud lane', () => {
    const world = createWorld();
    try {
      expect(world.spawn.position[1]).toBeGreaterThan(1);
      expect(world.spawn.yaw).toBe(0);

      const passage = new THREE.Box3(new THREE.Vector3(-0.8, 0, 2.6), new THREE.Vector3(0.8, 2, 3.4));
      expect(world.colliders.some(collider => collider.intersectsBox(passage))).toBe(false);
      expect(world.colliders.length).toBeGreaterThan(0);
    } finally {
      world.dispose();
    }
  });

  it('places an inspectable yellowed dó-paper map on the broken wooden handcart with no modern vehicles', () => {
    const world = createWorld();
    try {
      const target = world.targets.find(item => item.id === 'map-note');
      expect(target).toBeDefined();
      expect(target!.actions).toContain('inspect');
      expect(target!.reach).toBeCloseTo(2.2, 1);
      expect(target!.object).toBeInstanceOf(THREE.Mesh);
      expect(target!.object.name).toMatch(/map-note/i);

      world.scene.updateMatrixWorld(true);
      const note = target!.object.getWorldPosition(new THREE.Vector3());
      const spawn = new THREE.Vector3(...world.spawn.position);
      expect(note.distanceTo(spawn)).toBeGreaterThan(target!.reach! + 0.25);

      const cart = world.scene.getObjectByName('broken-wooden-cart');
      expect(cart).toBeDefined();
      expect(world.scene.getObjectByName('stalled-motorcycle')).toBeUndefined();
      expect(note.distanceTo(cart!.getWorldPosition(new THREE.Vector3()))).toBeLessThan(1.6);
    } finally {
      world.dispose();
    }
  });

  it('builds an impoverished 1900s thatched-roof earthen cottage with exposed wattle, bamboo shutters, and rustic porch props', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      for (const name of [
        'village-house',
        'house-front-porch',
        'house-thatch-roof',
        'house-thatch-ridge-bundle',
        'house-exposed-wattle-left',
        'house-front-bamboo-shutter--1',
        'house-front-bamboo-shutter-1',
        'house-bamboo-cot',
        'house-firewood-stack',
        'house-front-door-frame-left',
        'house-front-door-frame-right',
        'house-front-door-leaf',
      ]) {
        expect(named.has(name), `missing 1900s cottage feature: ${name}`).toBe(true);
      }
      expect(named.has('house-roof-tiles')).toBe(false);

      const wall = named.get('house-front-wall-left') as THREE.Mesh;
      const wallMat = wall.material as THREE.MeshStandardMaterial;
      expect(wallMat).toBeInstanceOf(THREE.MeshStandardMaterial);
      expect(wallMat.map).toBeInstanceOf(THREE.Texture);
      expect(wallMat.roughness).toBeGreaterThan(0.5);

      world.scene.updateMatrixWorld(true);
      const porch = named.get('house-front-porch')!.getWorldPosition(new THREE.Vector3());
      const spawn = new THREE.Vector3(...world.spawn.position);
      expect(porch.distanceTo(spawn)).toBeGreaterThan(4);
      expect(porch.z).toBeLessThan(spawn.z);
    } finally {
      world.dispose();
    }
  });

  it('uses multi-tiered overhanging thatch bundles lashed down with bamboo hold-down poles', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const eave = named.get('house-eave-fascia-front')!;
      const wall = named.get('house-front-wall-left')!;
      expect(eave.position.z).toBeGreaterThan(wall.position.z + 0.4);
      expect([...named.keys()].filter(name => /^house-thatch-layer-/.test(name)).length).toBeGreaterThanOrEqual(80);
      expect([...named.keys()].filter(name => /^house-thatch-eave-tuft-/.test(name)).length).toBeGreaterThanOrEqual(20);
      expect([...named.keys()].filter(name => /^house-thatch-hold-pole-/.test(name)).length).toBeGreaterThanOrEqual(8);
    } finally {
      world.dispose();
    }
  });

  it('guides the mud lane with an oil lantern and faded cloth strips instead of modern markers', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      expect(named.has('route-marker-well')).toBe(true);
      expect(named.has('pond-water')).toBe(true);
      expect(named.has('yard-old-haystack')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('pond-reed-')).length).toBeGreaterThanOrEqual(4);
      expect(named.has('route-marker-oil-lantern')).toBe(true);
      expect(named.has('route-marker-oil-lantern-glow')).toBe(true);
      const cloth = [...named.entries()].filter(([name]) => name.startsWith('route-marker-cloth-strip-'));
      expect(cloth.length).toBeGreaterThanOrEqual(2);
      for (const [, object] of cloth) {
        const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial;
        expect(material).toBeInstanceOf(THREE.MeshStandardMaterial);
        expect(material.emissive.getHex()).toBe(0x000000);
      }
    } finally {
      world.dispose();
    }
  });

  it('applies procedural weathered daub, wattle, and thatch textures and caged oil lanterns', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const daub = named.get('house-front-wall-left') as THREE.Mesh;
      const thatch = named.get('house-thatch-layer--1-1-0') as THREE.Mesh;
      const wattle = named.get('house-exposed-wattle-left') as THREE.Mesh;
      expect((daub.material as THREE.MeshStandardMaterial).map).toBeInstanceOf(THREE.Texture);
      expect((thatch.material as THREE.MeshStandardMaterial).map).toBeInstanceOf(THREE.Texture);
      expect((wattle.material as THREE.MeshStandardMaterial).map).toBeInstanceOf(THREE.Texture);
      expect(named.has('house-porch-oil-lantern-cage')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glass')).toBe(true);
      expect(named.has('house-porch-oil-lantern-flame')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glow')).toBe(true);
    } finally {
      world.dispose();
    }
  });

  it('publishes usable gate and house door targets whose actions follow the live door state', () => {
    const world = createWorld();
    try {
      const gate = world.targets.find(item => item.id === 'village-gate');
      const front = world.targets.find(item => item.id === 'house-front');
      expect(gate?.actions).toEqual(['open']);
      expect(front?.actions).toEqual(['open']);
      expect(world.scene.getObjectByName('village-gate-wooden-latch')).toBeDefined();
      expect(world.scene.getObjectByName('house-interior-partition-left')).toBeDefined();
      expect(world.targets.some(item => item.id === 'inner-room')).toBe(true);
      world.scene.updateMatrixWorld(true);
      const inspectionCamera = new THREE.PerspectiveCamera(68, 1, 0.035, 90);
      inspectionCamera.position.set(0, 1.6, -0.8);
      inspectionCamera.lookAt(0, 1.6, -2);
      inspectionCamera.updateMatrixWorld(true);
      const latchRay = new THREE.Raycaster();
      latchRay.setFromCamera(new THREE.Vector2(0, 0), inspectionCamera);
      const latchHit = latchRay.intersectObject(gate!.object, true).find(hit => hit.object.name === 'village-gate-wooden-latch');
      expect(latchHit?.distance).toBeLessThan(gate!.reach!);

      const closedGate = { phase: 'playing', doors: {
        'village-gate': { open: false }, 'house-front': { open: false }, 'inner-room': { open: false },
      } } as never;
      world.update(0, { state: closedGate, time: 0 });
      expect(world.scene.getObjectByName('door-village-gate-left')!.rotation.y).toBeCloseTo(0, 3);
      const doorway = new THREE.Box3(new THREE.Vector3(-0.28, 0.2, -1.5), new THREE.Vector3(0.28, 1.7, -1.2));
      expect(world.colliders.some(collider => collider.intersectsBox(doorway))).toBe(true);

      const openGate = { phase: 'playing', doors: {
        'village-gate': { open: true }, 'house-front': { open: false }, 'inner-room': { open: false },
      } } as never;
      for (let i = 0; i < 120; i++) world.update(1 / 60, { state: openGate, time: i / 60 });
      expect(world.scene.getObjectByName('door-village-gate-left')!.rotation.y).toBeGreaterThan(1.2);
      expect(gate?.actions).toEqual(['close']);
      expect(world.colliders.some(collider => collider.intersectsBox(doorway))).toBe(false);
    } finally {
      world.dispose();
    }
  });

  it('publishes finite world-space colliders and mesh occluders for body and flashlight tests', () => {
    const world = createWorld();
    try {
      expect(world.colliders.length).toBeGreaterThanOrEqual(8);
      for (const collider of world.colliders) {
        expect(collider.isEmpty()).toBe(false);
        for (const value of [...collider.min.toArray(), ...collider.max.toArray()]) expect(Number.isFinite(value)).toBe(true);
      }

      expect(world.occluders.length).toBeGreaterThanOrEqual(8);
      expect(world.occluders.every(object => object instanceof THREE.Mesh)).toBe(true);
      world.scene.updateMatrixWorld(true);
      const wall = world.occluders.find(object => object.name === 'house-front-wall-right');
      expect(wall).toBeDefined();
      const ray = new THREE.Raycaster(new THREE.Vector3(5.5, 1.3, -2), new THREE.Vector3(0, 0, -1), 0, 10);
      expect(ray.intersectObject(wall!, true).length).toBeGreaterThan(0);
    } finally {
      world.dispose();
    }
  });

  it('keeps world geometry stable on update and disposes all owned mesh resources', () => {
    const world = createWorld();
    const geometry = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    world.scene.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      geometry.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    });
    expect(geometry.size).toBeGreaterThan(10);
    expect(materials.size).toBeGreaterThan(5);

    const before = world.colliders.map(collider => collider.clone());
    world.update(2, { state: { phase: 'playing' } as never, time: 2 });
    expect(world.colliders).toHaveLength(before.length);
    expect(world.colliders.map(collider => [collider.min.toArray(), collider.max.toArray()])).toEqual(
      before.map(collider => [collider.min.toArray(), collider.max.toArray()]),
    );

    const disposedGeometry = [...geometry].map(item => vi.spyOn(item, 'dispose'));
    const disposedMaterials = [...materials].map(item => vi.spyOn(item, 'dispose'));
    world.dispose();
    world.dispose();
    expect(disposedGeometry.every(spy => spy.mock.calls.length === 1)).toBe(true);
    expect(disposedMaterials.every(spy => spy.mock.calls.length === 1)).toBe(true);
  });
});

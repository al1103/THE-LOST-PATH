import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createWorld } from './index';

describe('MA GIẤU roadside world', () => {
  it('spawns behind a clear, walkable bamboo-gate opening facing the lane', () => {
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

  it('places a real inspectable map note at the stalled bike beyond initial reach', () => {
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
      const bike = world.scene.getObjectByName('stalled-motorcycle');
      expect(bike).toBeDefined();
      expect(note.distanceTo(bike!.getWorldPosition(new THREE.Vector3()))).toBeLessThan(1.6);
    } finally {
      world.dispose();
    }
  });

  it('builds a readable old-style Vietnamese house beside the lane with a porch, tiled gable roof and visible door', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      for (const name of ['village-house', 'house-front-porch', 'house-roof-tiles', 'house-front-gable-fill', 'house-front-door-frame-left', 'house-front-door-frame-right', 'house-front-door-leaf']) {
        expect(named.has(name), `missing modeled feature: ${name}`).toBe(true);
      }
      const house = named.get('village-house')!;
      expect(house).toBeInstanceOf(THREE.Group);
      const door = named.get('house-front-door-leaf') as THREE.Mesh;
      expect(door.material).toBeInstanceOf(THREE.MeshStandardMaterial);

      world.scene.updateMatrixWorld(true);
      const porch = named.get('house-front-porch')!.getWorldPosition(new THREE.Vector3());
      const spawn = new THREE.Vector3(...world.spawn.position);
      expect(porch.distanceTo(spawn)).toBeGreaterThan(4);
      expect(porch.z).toBeLessThan(spawn.z);
    } finally {
      world.dispose();
    }
  });

  it('makes warm lime plaster dominant and keeps the facade free of log-cabin board courses', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const wall = named.get('house-front-wall-left') as THREE.Mesh;
      const plaster = wall.material as THREE.MeshStandardMaterial;
      const color = plaster.color;
      expect(color.g / color.r).toBeGreaterThan(.82);
      expect(color.b / color.r).toBeGreaterThan(.62);
      expect([...named.keys()].filter(name => name.startsWith('house-front-timber-board-'))).toHaveLength(0);
      expect(named.has('house-front-structural-post--1')).toBe(true);
      expect(named.has('house-front-structural-post-1')).toBe(true);
    } finally {
      world.dispose();
    }
  });

  it('uses a lower eave-forward overlapping red tile roof', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const ridge = named.get('house-roof-ridge-cap')!;
      const eave = named.get('house-eave-fascia-front')!;
      const wall = named.get('house-front-wall-left')!;
      expect(ridge.position.y).toBeLessThan(3.4);
      expect(eave.position.z).toBeGreaterThan(wall.position.z + .3);
      expect([...named.keys()].filter(name => /^house-roof-tile-/.test(name)).length).toBeGreaterThan(100);
    } finally {
      world.dispose();
    }
  });

  it('guides the lane with a warm oil lantern and tied cloth strips instead of a reflective traffic sign', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      expect(named.has('route-marker-well')).toBe(true);
      expect(named.has('pond-water')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('pond-reed-')).length).toBeGreaterThanOrEqual(4);
      expect(named.has('route-marker-oil-lantern')).toBe(true);
      expect(named.has('route-marker-oil-lantern-glow')).toBe(true);
      const cloth = [...named.entries()].filter(([name]) => name.startsWith('route-marker-cloth-strip-'));
      expect(cloth.length).toBeGreaterThanOrEqual(2);
      for (const [, object] of cloth) {
        const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial;
        expect(material.metalness).toBe(0);
        expect(material.emissive.getHex()).toBe(0x000000);
      }
      expect(named.has('route-marker-well-sign')).toBe(false);
    } finally {
      world.dispose();
    }
  });

  it('uses worn surface texture and a caged oil lantern instead of a glowing placeholder shape', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const plaster = named.get('house-front-wall-left') as THREE.Mesh;
      const roofTile = named.get('house-roof-tile--1-0-0') as THREE.Mesh;
      expect((plaster.material as THREE.MeshStandardMaterial).map).toBeInstanceOf(THREE.Texture);
      expect((roofTile.material as THREE.MeshStandardMaterial).map).toBeInstanceOf(THREE.Texture);
      expect(named.has('house-porch-oil-lantern-cage')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glass')).toBe(true);
      expect(named.has('house-porch-oil-lantern-flame')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glow')).toBe(true);
      expect(named.has('house-porch-oil-lantern-placeholder')).toBe(false);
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
      const ray = new THREE.Raycaster(new THREE.Vector3(6.5, 1.3, -2), new THREE.Vector3(0, 0, -1), 0, 10);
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
    expect(world.colliders.map(collider => [collider.min.toArray(), collider.max.toArray()])).toEqual(before.map(collider => [collider.min.toArray(), collider.max.toArray()]));

    const disposedGeometry = [...geometry].map(item => vi.spyOn(item, 'dispose'));
    const disposedMaterials = [...materials].map(item => vi.spyOn(item, 'dispose'));
    world.dispose();
    world.dispose();
    expect(disposedGeometry.every(spy => spy.mock.calls.length === 1)).toBe(true);
    expect(disposedMaterials.every(spy => spy.mock.calls.length === 1)).toBe(true);
  });
});

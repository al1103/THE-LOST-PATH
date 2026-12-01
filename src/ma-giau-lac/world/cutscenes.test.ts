import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { CUTSCENE_IDS, type CutsceneId, type PlayerSpawn } from '../contracts';
import { createWorld } from './index';

const pose: PlayerSpawn = { position: [0, 1.6, 4.4], yaw: 0.3, pitch: -0.1, crouching: false };

describe('cutscene presenter', () => {
  it('exposes a dedicated presenter camera distinct from the player camera', () => {
    const world = createWorld();
    try {
      expect(world.cutscenes).toBeDefined();
      expect(world.cutscenes!.camera).toBeInstanceOf(THREE.PerspectiveCamera);
    } finally {
      world.dispose();
    }
  });

  for (const id of CUTSCENE_IDS as readonly CutsceneId[]) {
    it(`plays ${id} to completion and reports finished after its nhịp elapses`, () => {
      const world = createWorld();
      try {
        const presenter = world.cutscenes!;
        presenter.begin({ id, pose, reducedMotion: false });
        let finished = false;
        for (let step = 0; step < 400 && !finished; step++) {
          finished = presenter.update(0.05);
        }
        expect(finished).toBe(true);
        expect(Number.isFinite(presenter.camera!.position.x)).toBe(true);
        expect(Number.isFinite(presenter.camera!.position.y)).toBe(true);
        expect(Number.isFinite(presenter.camera!.position.z)).toBe(true);
      } finally {
        world.dispose();
      }
    });

    it(`honors reduced motion for ${id} with a static-cut camera that still finishes`, () => {
      const world = createWorld();
      try {
        const presenter = world.cutscenes!;
        presenter.begin({ id, pose, reducedMotion: true });
        let finished = false;
        for (let step = 0; step < 400 && !finished; step++) {
          finished = presenter.update(0.05);
        }
        expect(finished).toBe(true);
      } finally {
        world.dispose();
      }
    });
  }

  it('skip() ends the presentation immediately regardless of elapsed time', () => {
    const world = createWorld();
    try {
      const presenter = world.cutscenes!;
      presenter.begin({ id: 'cs1', pose, reducedMotion: false });
      presenter.skip();
      expect(presenter.update(0)).toBe(true);
    } finally {
      world.dispose();
    }
  });

  it('keeps cosmetic flames and incense animated while a cutscene freezes the gameplay clock', () => {
    const world = createWorld();
    try {
      const flame = world.scene.getObjectByName('house-altar-candle-flame--0.5') as THREE.Mesh | null;
      expect(flame).not.toBeNull();
      const before = flame!.scale.y;
      const presenter = world.cutscenes!;
      presenter.begin({ id: 'cs5', pose, reducedMotion: false });
      world.update(0, { state: {} as never, time: 0 });
      for (let step = 0; step < 40; step++) presenter.update(0.1);
      expect(flame!.scale.y).not.toBe(before);
    } finally {
      world.dispose();
    }
  });

  it('begin() does not move the player, mutate doors, or add new geometry to the scene', () => {
    const world = createWorld();
    try {
      const colliderCountBefore = world.colliders.length;
      const occluderCountBefore = world.occluders.length;
      const targetCountBefore = world.targets.length;
      const spawnBefore = [...world.spawn.position];
      world.cutscenes!.begin({ id: 'cs6', pose, reducedMotion: false });
      for (let step = 0; step < 10; step++) world.cutscenes!.update(0.1);
      expect(world.colliders.length).toBe(colliderCountBefore);
      expect(world.occluders.length).toBe(occluderCountBefore);
      expect(world.targets.length).toBe(targetCountBefore);
      expect(world.spawn.position).toEqual(spawnBefore);
    } finally {
      world.dispose();
    }
  });

  it('dispose() while a cutscene is mid-playback leaves no further camera mutation and does not throw', () => {
    const world = createWorld();
    const presenter = world.cutscenes!;
    presenter.begin({ id: 'cs3', pose, reducedMotion: false });
    presenter.update(0.2);
    expect(() => world.dispose()).not.toThrow();
    expect(presenter.update(0.2)).toBe(true);
  });
});


const cs6Objects = {
  A: ['level06-bridge-lever-grip', 'level06-bridge-lever-pawl', 'level06-fold-bridge-leaf'],
  B: [
    'level05-flood-line-front-west',
    'level05-house-front-doorway-jamb--1',
    'level05-house-front-doorway-jamb-1',
    'level05-house-front-doorway-lintel',
    'level05-house-front-doorway-sill',
  ],
} as const;

function namedObject(scene: THREE.Scene, name: string): THREE.Object3D {
  const matches: THREE.Object3D[] = [];
  scene.traverse(object => { if (object.name === name) matches.push(object); });
  expect(matches.length, `${name} must exist exactly once`).toBe(1);
  matches[0].updateWorldMatrix(true, true);
  return matches[0];
}

function namedBox(scene: THREE.Scene, name: string): THREE.Box3 {
  const box = new THREE.Box3().setFromObject(namedObject(scene, name));
  expect(box.isEmpty(), `${name} must have actual geometry`).toBe(false);
  return box;
}

function boxCorners(box: THREE.Box3): THREE.Vector3[] {
  return [box.min.x, box.max.x].flatMap(x =>
    [box.min.y, box.max.y].flatMap(y => [box.min.z, box.max.z].map(z => new THREE.Vector3(x, y, z))));
}

function outerOpeningCorners(scene: THREE.Scene): THREE.Vector3[] {
  const west = namedObject(scene, 'level05-house-wall-front-west') as THREE.Mesh<THREE.BoxGeometry>;
  const east = namedObject(scene, 'level05-house-wall-front-east') as THREE.Mesh<THREE.BoxGeometry>;
  const innerFace = (mesh: THREE.Mesh<THREE.BoxGeometry>, side: number) => {
    mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox!;
    return [box.min.y, box.max.y].flatMap(y => [box.min.z, box.max.z].map(z =>
      new THREE.Vector3(side < 0 ? box.min.x : box.max.x, y, z).applyMatrix4(mesh.matrixWorld)));
  };
  const x0 = Math.min(...innerFace(west, 1).map(point => point.x));
  const x1 = Math.max(...innerFace(east, -1).map(point => point.x));
  const floor = namedBox(scene, 'level05-house-floor-slab').max.y;
  const top = namedBox(scene, 'level05-house-wall-front-header').min.y;
  const z = west.getWorldPosition(new THREE.Vector3()).z + west.geometry.parameters.depth / 2;
  return [new THREE.Vector3(x0, floor, z), new THREE.Vector3(x1, floor, z),
    new THREE.Vector3(x1, top, z), new THREE.Vector3(x0, top, z)];
}

function projectedExtent(points: THREE.Vector3[], camera: THREE.PerspectiveCamera, height: number): THREE.Vector2 {
  const projected = points.map(point => point.clone().project(camera));
  for (const point of projected) {
    expect(Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z)).toBe(true);
    expect(Math.abs(point.x)).toBeLessThanOrEqual(0.9);
    expect(Math.abs(point.y)).toBeLessThanOrEqual(0.9);
    expect(point.z).toBeGreaterThanOrEqual(-1);
    expect(point.z).toBeLessThanOrEqual(1);
  }
  const bounds = new THREE.Box3().setFromPoints(projected);
  return new THREE.Vector2((bounds.max.x - bounds.min.x) * 1280 / 2, (bounds.max.y - bounds.min.y) * height / 2);
}

function expectCamera(camera: THREE.Camera, position: readonly number[], forward: readonly number[]) {
  expect(camera.position.distanceTo(new THREE.Vector3().fromArray(position))).toBeLessThanOrEqual(1e-6);
  expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(new THREE.Vector3().fromArray(forward))).toBeLessThanOrEqual(1e-6);
}

describe('CS6 actual geometry framing', () => {
  it('has unique non-empty geometry for all three A and five B anchors before framing checks', () => {
    const world = createWorld();
    try {
      for (const name of [...cs6Objects.A, ...cs6Objects.B]) namedBox(world.scene, name);
    } finally {
      world.dispose();
    }
  });

  for (const height of [720, 800]) for (const reducedMotion of [false, true]) {
    for (const shot of ['A', 'B'] as const) {
      it(`frames every ${shot} target with a fixed view at 1280x${height}, reducedMotion=${reducedMotion}`, () => {
        vi.stubGlobal('innerWidth', 1280);
        vi.stubGlobal('innerHeight', height);
        const world = createWorld();
        try {
          const boxes = cs6Objects[shot].map(name => namedBox(world.scene, name));
          const opening = shot === 'B' ? outerOpeningCorners(world.scene) : null;
          const position = shot === 'A' ? [-14.825606694, 1.6, -15.688909741] : [-18.610000017, 1.6, -6.85];
          const look = shot === 'A' ? [-16.825606694, 1.338318160, -17.688909741] : [-16.610000017, 1.234934237, -9.1];
          const forward = new THREE.Vector3().fromArray(look).sub(new THREE.Vector3().fromArray(position)).normalize().toArray();
          const presenter = world.cutscenes!;
          const camera = presenter.camera as THREE.PerspectiveCamera;
          for (const u of [0, 0.25, 0.5, 0.75, 1]) {
            const epsilon = 0.0001;
            const time = shot === 'A' ? 5 * u : 5 + epsilon + u * (5 - 2 * epsilon);
            presenter.begin({ id: 'cs6', pose, reducedMotion });
            expect(presenter.update(time)).toBe(false);
            camera.updateMatrixWorld(true);
            expect(camera.fov).toBe(68);
            expect(camera.near).toBe(0.035);
            expect(camera.far).toBe(150);
            expect(camera.aspect).toBe(1280 / height);
            const extents = boxes.map(box => projectedExtent(boxCorners(box), camera, height));
            if (shot === 'A') {
              for (const extent of extents.slice(0, 2)) {
                expect(extent.x).toBeGreaterThanOrEqual(4);
                expect(extent.y).toBeGreaterThanOrEqual(4);
              }
              expect(extents[2].x).toBeGreaterThanOrEqual(120);
              expect(extents[2].y).toBeGreaterThanOrEqual(160);
            }
            if (opening) projectedExtent(opening, camera, height);
            expectCamera(camera, position, forward);
          }
        } finally {
          world.dispose();
          vi.unstubAllGlobals();
        }
      });
    }
  }

  const legacy = {
    A: {
      times: [0, 2.5, 5],
      positions: [[-15.55, 0.655, -16.52], [-15.775, 0.705, -16.67], [-16, 0.755, -16.82]],
      forwards: [
        [-0.6622661785325213, -0.5298129428260172, -0.5298129428260185],
        [-0.5532065382625243, -0.6849223807059819, -0.4741770327964485],
        [-0.3665083330689164, -0.855186110494136, -0.3665083330689164],
      ],
    },
    B: {
      times: [5.0001, 7.5, 9.9999],
      positions: [[-16.405, 1.905, -8], [-15.8275, 2.2325, -7.95], [-15.25, 2.56, -7.9]],
      forwards: [
        [-0.6082287370157647, -0.22808577638091163, -0.7602859212697054],
        [-0.43447387804335097, -0.23698575166000935, -0.8689477560867006],
        [-0.23570226039551642, -0.23570226039551573, -0.9428090415820635],
      ],
    },
  };

  const fallbackBPositions: Record<string, { missing: number[][]; empty: number[][] }> = {
    'level05-flood-line-front-west': {
      missing: [[-15.5, 0.355, -16.12], [-15.375, 1.4575, -12.01], [-15.25, 2.56, -7.9]],
      empty: [[-15.3, 0.3, -9.55], [-15.275, 1.43, -8.725], [-15.25, 2.56, -7.9]],
    },
    'level05-house-front-doorway-lintel': {
      missing: [[-16.405, 1.905, -8], [-16.655, 1.905, -7.9], [-16.905, 1.905, -7.8]],
      empty: [[-16.405, 1.905, -8], [-16.1025, 1.1025, -8.675], [-15.8, 0.3, -9.35]],
    },
  };

  for (const shot of ['A', 'B'] as const) for (const name of cs6Objects[shot]) {
    for (const empty of [false, true]) {
      it(`keeps legacy ${shot} camera when ${name} is ${empty ? 'empty' : 'missing'}`, () => {
        const world = createWorld();
        const original = namedObject(world.scene, name);
        const parent = original.parent!;
        const placeholder = new THREE.Object3D();
        placeholder.name = name;
        original.removeFromParent();
        if (empty) parent.add(placeholder);
        try {
          const presenter = world.cutscenes!;
          const expected = legacy[shot];
          const positions = fallbackBPositions[name]?.[empty ? 'empty' : 'missing'] ?? expected.positions;
          for (const reducedMotion of [false, true]) {
            expected.times.forEach((time, index) => {
              presenter.begin({ id: 'cs6', pose, reducedMotion });
              expect(() => presenter.update(time)).not.toThrow();
              const key = reducedMotion && index === 1 ? 2 : index;
              expectCamera(presenter.camera!, positions[key], expected.forwards[key]);
            });
          }
        } finally {
          placeholder.removeFromParent();
          parent.add(original);
          world.dispose();
        }
      });
    }
  }

  for (const reducedMotion of [false, true]) {
    it(`preserves C and the exact 15-second duration, reducedMotion=${reducedMotion}`, () => {
      const world = createWorld();
      try {
        const presenter = world.cutscenes!;
        presenter.begin({ id: 'cs6', pose, reducedMotion });
        expect(presenter.update(12.5)).toBe(false);
        expectCamera(presenter.camera!,
          reducedMotion ? [-13.22, 2.025, -15.9] : [-12.97, 1.975, -15.75],
          reducedMotion ? [-0.614340327243911, -0.325301735780196, -0.7188635079208264]
            : [-0.6293603888798517, -0.30325326000495667, -0.7155018946203903]);
        presenter.begin({ id: 'cs6', pose, reducedMotion });
        expect(presenter.update(14.9999)).toBe(false);
        expect(presenter.update(0.0001)).toBe(true);
      } finally {
        world.dispose();
      }
    });
  }
});

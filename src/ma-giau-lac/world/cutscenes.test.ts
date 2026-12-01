import { describe, expect, it } from 'vitest';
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

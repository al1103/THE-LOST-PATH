import { expect, test } from '@playwright/test';
import * as THREE from 'three';
import { CHAPTERS } from '../../../src/content/chapters';
import { createWorld } from '../../../src/world';
import { Mechanics, newChapterState } from '../../../src/core/mechanics';
import type { GameWorld, WorldContext } from '../../../src/contracts';

function context(world: GameWorld): WorldContext {
  return { time: 0, memory: false, progress: 0, gravity: false, threat: 0, water: .55, player: world.spawn, gaze: [0, 0, -1], state: newChapterState(), cinematic: null, reducedMotion: false, ending: null, postcredit: -1 };
}
function visible(object: THREE.Object3D): boolean { return object.visible && (!object.parent || visible(object.parent)); }
function meshAtHeight(world: GameWorld, x: number, z: number, height: number) {
  world.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(x, height + .06, z), new THREE.Vector3(0, -1, 0), 0, .12);
  return ray.intersectObjects(world.scene.children, true).some(hit => hit.object instanceof THREE.Mesh && visible(hit.object));
}

test('temple supports match visible islands, with real void and a supported exit', () => {
  const world = createWorld(CHAPTERS[6]);
  try {
    const ctx = context(world); ctx.state.blockMoved = true; ctx.state.gravity = true; ctx.gravity = true;
    world.update(1 / 60, ctx);
    expect(world.surfaces.length).toBeGreaterThan(0);
    for (const surface of world.surfaces.filter(surface => surface.active !== false)) {
      expect(meshAtHeight(world, (surface.minX + surface.maxX) / 2, (surface.minZ + surface.maxZ) / 2, surface.height), `Invisible support ${surface.id}`).toBe(true);
    }
    const b = world.bounds; let unsupported = 0;
    for (let ix = 1; ix < 10; ix++) for (let iz = 1; iz < 10; iz++) {
      const x = b.minX + (b.maxX - b.minX) * ix / 10, z = b.minZ + (b.maxZ - b.minZ) * iz / 10;
      if (!world.surfaces.some(s => s.active !== false && x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ)) unsupported++;
    }
    expect(unsupported).toBeGreaterThan(10);
    const exit = world.targets.find(target => target.definition.kind === 'exit')!;
    expect(exit).toBeDefined();
    const p = exit.object.getWorldPosition(new THREE.Vector3());
    const landing = world.surfaces.find(s => s.active !== false && p.x >= s.minX && p.x <= s.maxX && p.z >= s.minZ && p.z <= s.maxZ)!;
    expect(landing, 'Exit must not hang below an island').toBeDefined();
    expect(p.y - landing.height).toBeGreaterThan(.4);
    expect(p.y - landing.height).toBeLessThan(2.1);
    expect(meshAtHeight(world, p.x, p.z, landing.height)).toBe(true);
  } finally { world.dispose(); }
});

test('house water actions change metres, visible water/raft and basement collision together', () => {
  const world = createWorld(CHAPTERS[2]);
  try {
    const mechanic = new Mechanics('water'), ctx = context(world);
    const action = { memory: false, crouching: false, documents: 0, flashlight: true, near: true, looking: true, grounded: true, feetY: 0 };
    mechanic.tick(3.1, action);
    expect(mechanic.act('house-album', 'gaze', action).ok).toBe(true);
    const water = world.scene.getObjectByName('rising-water')!, raft = world.scene.getObjectByName('house-raft')!;
    expect(water).toBeDefined(); expect(raft).toBeDefined();
    const apply = () => { ctx.state = mechanic.state; ctx.progress = mechanic.progress; ctx.water = mechanic.state.water; world.update(1 / 60, ctx); world.scene.updateMatrixWorld(true); };
    apply();
    expect(water.getWorldPosition(new THREE.Vector3()).y).toBeCloseTo(.55, 2);
    expect(new THREE.Box3().setFromObject(raft).max.y, 'The visible deck top, not the mesh centre, follows the water').toBeCloseTo(.55, 2);
    const closed = world.colliders.map(box => box.clone());
    expect(mechanic.act('water-low', 'lower', action).ok).toBe(true); apply();
    expect(water.getWorldPosition(new THREE.Vector3()).y).toBeCloseTo(.15, 2);
    expect(mechanic.act('basement-key', 'take', action).ok).toBe(true);
    expect(world.colliders.length, 'Low water must remove the basement barrier').toBeLessThan(closed.length);
    expect(mechanic.act('water-high', 'raise', action).ok).toBe(true); apply();
    expect(water.getWorldPosition(new THREE.Vector3()).y).toBeCloseTo(2, 2);
    expect(new THREE.Box3().setFromObject(raft).max.y).toBeCloseTo(2, 2);
    const support = world.surfaces.find(surface => surface.id === raft.name)!;
    expect(support).toBeDefined(); expect(support.height).toBeCloseTo(2, 2);
    expect(meshAtHeight(world, (support.minX + support.maxX) / 2, (support.minZ + support.maxZ) / 2, support.height)).toBe(true);
  } finally { world.dispose(); }
});

test('reflection changes the visible bridge and support while the ordinary gap stays unsupported', () => {
  const world = createWorld(CHAPTERS[8]);
  try {
    const ctx = context(world); world.update(1 / 60, ctx);
    const bridge = world.surfaces.find(surface => surface.mode === 'mirror')!;
    expect(bridge).toBeDefined();
    const x = (bridge.minX + bridge.maxX) / 2, z = (bridge.minZ + bridge.maxZ) / 2;
    expect(world.surfaces.some(s => s.active !== false && s.mode !== 'mirror' && x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ), 'Permanent floor defeats the reflected route').toBe(false);
    expect(bridge.active).toBe(false);
    const mesh = world.scene.getObjectByName(bridge.id)!;
    expect(mesh).toBeDefined(); expect(visible(mesh)).toBe(false);
    ctx.memory = true; ctx.state.mirror = true; world.setMemoryMode(true); world.update(1 / 60, ctx);
    expect(bridge.active).not.toBe(false); expect(visible(mesh)).toBe(true);
    expect(meshAtHeight(world, x, z, bridge.height)).toBe(true);
  } finally { world.dispose(); }
});

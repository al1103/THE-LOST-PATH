import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PlayerController, advancePlayer } from '../core/player';
import type { FlashlightContext } from '../contracts';
import { createFlashlight } from './index';

const distances = [0.23, 0.24, 0.25, 0.3, 0.325, 0.4];
const context: FlashlightContext = {
  torch: { on: true, charge: 1, cells: 0, replacedAt: 0, toggledAt: 0 },
  phase: 'playing', time: 0, walking: false, sprinting: false, crouching: false,
  reducedMotion: true, occluders: [],
};

function vertices(object: THREE.Object3D, visit: (point: THREE.Vector3, name: string) => void) {
  object.updateWorldMatrix(true, true);
  object.traverse(child => {
    if (!(child instanceof THREE.Mesh) || child.name === 'torch-dust-beam') return;
    const positions = child.geometry.getAttribute('position');
    for (let index = 0; index < positions.count; index++) {
      visit(new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(child.matrixWorld), child.name);
    }
  });
}

function wallAt(distance: number, yaw = 0, pitch = 0) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 0.07), new THREE.MeshBasicMaterial());
  wall.rotation.set(pitch, yaw, 0);
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(wall.quaternion);
  wall.position.copy(normal.multiplyScalar(-distance - 0.035));
  wall.position.y += 1.6;
  wall.updateMatrixWorld(true);
  return wall;
}

function assertClear(wall: THREE.Mesh, point: THREE.Vector3, margin = 0) {
  const local = wall.worldToLocal(point.clone());
  expect(local.z, `wall clearance ${local.z - 0.035}`).toBeGreaterThanOrEqual(0.035 + margin - 0.00001);
}

describe('physical flashlight contact and dust clipping', () => {
  for (const [label, yaw, pitch] of [['straight', 0, 0], ['left tilted', 0.35, 0.12], ['right tilted', -0.35, -0.12]] as const) {
    for (const distance of distances) {
      it(`keeps real rig hull clear at ${distance}m from ${label} wall`, () => {
        const scene = new THREE.Scene();
        const player = new PlayerController();
        player.camera.aspect = 16 / 9;
        player.camera.updateProjectionMatrix();
        player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false });
        const wall = wallAt(distance, yaw, pitch);
        scene.add(wall);
        const rig = createFlashlight(player.camera, scene);
        try {
          rig.update(0, { ...context, occluders: [wall] });
          assertClear(wall, rig.lens.getWorldPosition(new THREE.Vector3()), 0.018);
          const counts = new Map<string, number>();
          vertices(rig.group, (point, name) => {
            assertClear(wall, point);
            if (/right-(palm|index-finger|middle-finger|ring-finger|little-finger)/.test(name)) {
              const projected = point.clone().project(player.camera);
              if (Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1 && projected.z > -1 && projected.z < 1) {
                counts.set(name, (counts.get(name) ?? 0) + 1);
              }
            }
          });
          for (const name of ['right-palm-forearm', 'right-index-finger', 'right-middle-finger', 'right-ring-finger', 'right-little-finger']) {
            expect(counts.get(name) ?? 0, `${distance} ${label} ${name} visible pose=${rig.group.position.toArray()} rot=${rig.group.rotation.toArray()}`).toBeGreaterThan(0);
          }
          expect(rig.group.visible).toBe(true);
          expect(rig.light.getWorldPosition(new THREE.Vector3()).distanceTo(rig.lens.getWorldPosition(new THREE.Vector3()))).toBeLessThan(0.000001);
          const beam = rig.group.getObjectByName('torch-dust-beam') as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
          const lensPose = rig.getLensPose();
          const ray = new THREE.Raycaster(new THREE.Vector3(...lensPose.position), new THREE.Vector3(...lensPose.direction), 0.000001, 12);
          const hit = ray.intersectObject(wall)[0];
          if (hit) expect(beam.material.uniforms.uLength.value).toBeLessThanOrEqual(Math.max(0, hit.distance - 0.03) + 0.00001);
        } finally {
          rig.dispose(); wall.geometry.dispose(); (wall.material as THREE.Material).dispose();
        }
      });
    }
  }

  for (const sideYaw of [-Math.PI / 2, Math.PI / 2]) it(`retracts safely in a real two-wall corner ${sideYaw} after body collision stops the player`, () => {
    const scene = new THREE.Scene();
    const player = new PlayerController();
    player.reset({ position: [0, 1.6, 0.6], yaw: 0, pitch: 0, crouching: false });
    const front = wallAt(0.23);
    const side = wallAt(0.23, sideYaw);
    scene.add(front, side);
    const colliders = [front, side].map(wall => new THREE.Box3().setFromObject(wall));
    player.keys.add('KeyW');
    for (let step = 0; step < 40; step++) advancePlayer(player, 0.05, colliders, true);
    expect(player.camera.position.z).toBeGreaterThanOrEqual(-0.00001);
    const rig = createFlashlight(player.camera, scene);
    try {
      rig.update(0, { ...context, occluders: [front, side] });
      vertices(rig.group, point => { assertClear(front, point); assertClear(side, point); });
      for (const wall of [front, side]) assertClear(wall, rig.lens.getWorldPosition(new THREE.Vector3()), 0.018);
    } finally {
      rig.dispose();
      for (const wall of [front, side]) { wall.geometry.dispose(); (wall.material as THREE.Material).dispose(); }
    }
  });

  it('finds a verified full-size tuck inside four walls at the player collision clearance', () => {
    const scene = new THREE.Scene();
    const player = new PlayerController();
    player.camera.aspect = 16 / 9;
    player.camera.updateProjectionMatrix();
    player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false });
    const walls = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(yaw => wallAt(0.23, yaw));
    scene.add(...walls);
    const rig = createFlashlight(player.camera, scene);
    try {
      rig.update(0, { ...context, occluders: walls });
      vertices(rig.group, point => { for (const wall of walls) assertClear(wall, point); });
      for (const wall of walls) assertClear(wall, rig.lens.getWorldPosition(new THREE.Vector3()), 0.018);
      expect(rig.group.scale.toArray()).toEqual([1, 1, 1]);
    } finally {
      rig.dispose();
      for (const wall of walls) { wall.geometry.dispose(); (wall.material as THREE.Material).dispose(); }
    }
  });

  it('clips dust against a face only 14mm from the lens without a minimum-length leak', () => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.035, 90);
    const rig = createFlashlight(camera, scene);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.07), new THREE.MeshBasicMaterial());
    try {
      rig.update(0, context);
      const pose = rig.getLensPose();
      wall.position.set(...pose.position).addScaledVector(new THREE.Vector3(...pose.direction), 0.014 + 0.035);
      wall.quaternion.copy(rig.lens.getWorldQuaternion(new THREE.Quaternion()));
      scene.add(wall);
      rig.update(0, { ...context, phase: 'paused', occluders: [wall] });
      const beam = rig.group.getObjectByName('torch-dust-beam') as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
      expect(beam.material.uniforms.uLength.value).toBe(0);
      expect(beam.visible).toBe(false);
    } finally { rig.dispose(); wall.geometry.dispose(); (wall.material as THREE.Material).dispose(); }
  });

  it('preserves far pose, charge intensity, toggles, crouch and resource disposal', () => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.035, 90);
    const rig = createFlashlight(camera, scene);
    rig.update(0, context);
    expect(rig.group.position.toArray()).toEqual([0.285, -0.235, -0.53]);
    expect(rig.group.scale.toArray()).toEqual([1, 1, 1]);
    expect(rig.light.intensity).toBe(420);
    rig.update(0, { ...context, crouching: true, torch: { ...context.torch, charge: 0.25 } });
    expect(rig.group.position.y).toBeCloseTo(-0.253);
    expect(rig.light.intensity).toBeCloseTo(420 * Math.pow(0.25, 0.65));
    rig.update(0, { ...context, torch: { ...context.torch, on: false } });
    expect(rig.light.visible).toBe(false);
    const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
    rig.group.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      resources.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        resources.add(material);
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) resources.add(value);
      }
    });
    let disposed = 0;
    for (const resource of resources) resource.addEventListener('dispose', () => disposed++);
    rig.dispose(); rig.dispose();
    expect(disposed).toBe(resources.size);
    expect(rig.group.parent).toBeNull();
  });
});

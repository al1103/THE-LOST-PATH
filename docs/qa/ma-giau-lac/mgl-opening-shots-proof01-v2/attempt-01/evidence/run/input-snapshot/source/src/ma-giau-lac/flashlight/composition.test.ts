import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PlayerController } from '../core/player';
import { createFlashlight } from './index';

const viewport = { width: 1280, height: 800 };
const baseline04A = [
  { cameraWallDistanceMeters: 0.23, clippedVertexBoundsAreaRatio: 0.7847385428212235, maximumRelativeArea: 0.7 },
  { cameraWallDistanceMeters: 0.325, clippedVertexBoundsAreaRatio: 0.4554455536026254, maximumRelativeArea: 1 },
];

function projectedVertexBounds(group: THREE.Group, camera: THREE.PerspectiveCamera) {
  const bounds = new THREE.Box2();
  const meshBounds = new Map<string, THREE.Box2>();
  const visibleVertexCounts = new Map<string, number>();
  group.updateWorldMatrix(true, true);
  camera.updateMatrixWorld(true);
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    if (!/right-(palm|.*finger)|torch-(aged-metal-barrel|head-shoulder|head-rim|head-protective-lip)/.test(object.name)) return;
    const positions = object.geometry.getAttribute('position');
    const ownBounds = new THREE.Box2();
    meshBounds.set(object.name, ownBounds);
    for (let index = 0; index < positions.count; index++) {
      const point = new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(object.matrixWorld);
      if (point.clone().applyMatrix4(camera.matrixWorldInverse).z >= -camera.near) continue;
      point.project(camera);
      if (point.z < -1 || point.z > 1) continue;
      const clipped = new THREE.Vector2(THREE.MathUtils.clamp(point.x, -1, 1), THREE.MathUtils.clamp(point.y, -1, 1));
      bounds.expandByPoint(clipped);
      ownBounds.expandByPoint(clipped);
      if (Math.abs(point.x) < 1 && Math.abs(point.y) < 1) {
        visibleVertexCounts.set(object.name, (visibleVertexCounts.get(object.name) ?? 0) + 1);
      }
    }
  });
  const size = bounds.getSize(new THREE.Vector2());
  return { areaRatio: size.x * size.y / 4, visibleVertexCounts, meshBounds };
}

describe('near-wall full-size flashlight composition at the gameplay viewport', () => {
  for (const baseline of baseline04A) {
    it(`limits projected coverage with camera ${baseline.cameraWallDistanceMeters} metres from the wall face`, () => {
      const player = new PlayerController();
      player.camera.aspect = viewport.width / viewport.height;
      player.camera.updateProjectionMatrix();
      player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false });
      const scene = new THREE.Scene();
      const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 0.07), new THREE.MeshBasicMaterial());
      wall.position.set(0, 1.6, -baseline.cameraWallDistanceMeters - 0.035);
      scene.add(wall);
      const rig = createFlashlight(player.camera, scene);
      try {
        rig.update(0, {
          torch: { on: true, charge: 1, cells: 0, replacedAt: 0, toggledAt: 0 },
          phase: 'playing', time: 0, walking: false, sprinting: false, crouching: false,
          reducedMotion: true, occluders: [wall],
        });
        const score = projectedVertexBounds(rig.group, player.camera);
        expect(score.areaRatio).toBeLessThanOrEqual(baseline.clippedVertexBoundsAreaRatio * baseline.maximumRelativeArea);
        expect(score.visibleVertexCounts.get('right-palm-forearm') ?? 0).toBeGreaterThanOrEqual(8);
        for (const name of ['right-index-finger', 'right-middle-finger', 'right-ring-finger', 'right-little-finger']) {
          expect(score.visibleVertexCounts.get(name) ?? 0, name).toBeGreaterThanOrEqual(100);
          const size = score.meshBounds.get(name)!.getSize(new THREE.Vector2());
          expect(size.x * size.y / 4 * viewport.width * viewport.height, name).toBeGreaterThanOrEqual(1024);
        }
        expect(rig.group.scale.toArray()).toEqual([1, 1, 1]);
      } finally {
        rig.dispose(); wall.geometry.dispose(); (wall.material as THREE.Material).dispose();
      }
    });
  }
});

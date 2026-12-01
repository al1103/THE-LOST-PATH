import * as THREE from 'three';
import type { GhostSamplePointId } from '../contracts';
import { GHOST_FRUSTUM_BUFFER_DEGREES, GHOST_SAMPLE_POINT_IDS, type GhostVisionInput } from './ghost';

export const GHOST_SAMPLE_OFFSETS: Readonly<Record<GhostSamplePointId, THREE.Vector3>> = {
  head: new THREE.Vector3(0, 1.55, 0),
  chest: new THREE.Vector3(0, 1.1, 0),
  'shoulder-left': new THREE.Vector3(-0.22, 1.3, 0),
  'shoulder-right': new THREE.Vector3(0.22, 1.3, 0),
};

function samplePointVisible(camera: THREE.Camera, frustum: THREE.Frustum, point: THREE.Vector3, occluders: readonly THREE.Object3D[]): boolean {
  if (!frustum.containsPoint(point)) return false;
  const origin = camera.getWorldPosition(new THREE.Vector3());
  const toPoint = point.clone().sub(origin);
  const distance = toPoint.length();
  if (!(distance > 1e-6)) return true;
  const direction = toPoint.clone().divideScalar(distance);
  const raycaster = new THREE.Raycaster(origin, direction, 0, distance - 1e-3);
  const hits = raycaster.intersectObjects(occluders.filter(object => object.visible), true);
  return hits.length === 0;
}

function angleToForwardDegrees(camera: THREE.Camera, point: THREE.Vector3): number {
  const origin = camera.getWorldPosition(new THREE.Vector3());
  const forward = camera.getWorldDirection(new THREE.Vector3());
  const toPoint = point.clone().sub(origin);
  if (toPoint.lengthSq() < 1e-9) return 0;
  toPoint.normalize();
  const cos = THREE.MathUtils.clamp(forward.dot(toPoint), -1, 1);
  return THREE.MathUtils.radToDeg(Math.acos(cos));
}

export function isOutsideFrustumWithBuffer(
  camera: THREE.PerspectiveCamera,
  point: readonly [number, number, number],
  bufferDegrees: number = GHOST_FRUSTUM_BUFFER_DEGREES,
): boolean {
  const target = new THREE.Vector3(point[0], point[1], point[2]);
  const angle = angleToForwardDegrees(camera, target);
  const verticalHalfFov = camera.fov / 2;
  const horizontalHalfFov = THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(verticalHalfFov)) * camera.aspect));
  const halfFov = Math.max(verticalHalfFov, horizontalHalfFov);
  return angle > halfFov + bufferDegrees;
}

export function sampleGhostVision(
  camera: THREE.PerspectiveCamera,
  ghostPosition: readonly [number, number, number],
  occluders: readonly THREE.Object3D[],
): GhostVisionInput {
  camera.updateMatrixWorld(true);
  const projectionViewMatrix = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(projectionViewMatrix);
  const origin = new THREE.Vector3(ghostPosition[0], ghostPosition[1], ghostPosition[2]);

  const samplesVisible = GHOST_SAMPLE_POINT_IDS.map(id => {
    const point = origin.clone().add(GHOST_SAMPLE_OFFSETS[id]);
    return samplePointVisible(camera, frustum, point, occluders);
  });

  return {
    samplesVisible,
    outsideFrustumBuffer: isOutsideFrustumWithBuffer(camera, ghostPosition),
  };
}

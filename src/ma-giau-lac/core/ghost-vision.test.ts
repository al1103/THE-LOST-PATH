import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { isOutsideFrustumWithBuffer, sampleGhostVision } from './ghost-vision';

function camera(): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 100);
  cam.position.set(0, 1.6, 0);
  cam.lookAt(0, 1.6, -10);
  cam.updateMatrixWorld(true);
  return cam;
}

describe('ghost line-of-sight and frustum-buffer sampling', () => {
  it('reports every sample point visible for an unoccluded ghost directly ahead', () => {
    const cam = camera();
    const vision = sampleGhostVision(cam, [0, 0, -5], []);
    expect(vision.samplesVisible.every(Boolean)).toBe(true);
    expect(vision.outsideFrustumBuffer).toBe(false);
  });

  it('reports every sample point hidden when a solid wall stands between the camera and the ghost', () => {
    const cam = camera();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.2));
    wall.position.set(0, 1.6, -2.5);
    wall.updateMatrixWorld(true);
    const vision = sampleGhostVision(cam, [0, 0, -5], [wall]);
    expect(vision.samplesVisible.every(visible => !visible)).toBe(true);
  });

  it('ignores invisible occluders when testing line of sight', () => {
    const cam = camera();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.2));
    wall.position.set(0, 1.6, -2.5);
    wall.visible = false;
    wall.updateMatrixWorld(true);
    const vision = sampleGhostVision(cam, [0, 0, -5], [wall]);
    expect(vision.samplesVisible.every(Boolean)).toBe(true);
  });

  it('treats a ghost directly behind the camera as outside the frustum and its buffer', () => {
    const cam = camera();
    const vision = sampleGhostVision(cam, [0, 0, 5], []);
    expect(vision.samplesVisible.every(visible => !visible)).toBe(true);
    expect(vision.outsideFrustumBuffer).toBe(true);
  });

  it('keeps a point just past the field of view inside the fairness buffer until it clears 12 degrees past the edge', () => {
    const cam = camera();
    const verticalHalfFov = cam.fov / 2;
    const horizontalHalfFov = THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(verticalHalfFov)) * cam.aspect));
    const justInsideBuffer = THREE.MathUtils.degToRad(horizontalHalfFov + 6);
    const distance = 10;
    const point: [number, number, number] = [Math.sin(justInsideBuffer) * distance, 1.6, -Math.cos(justInsideBuffer) * distance];
    expect(isOutsideFrustumWithBuffer(cam, point)).toBe(false);

    const justOutsideBuffer = THREE.MathUtils.degToRad(horizontalHalfFov + 18);
    const outsidePoint: [number, number, number] = [Math.sin(justOutsideBuffer) * distance, 1.6, -Math.cos(justOutsideBuffer) * distance];
    expect(isOutsideFrustumWithBuffer(cam, outsidePoint)).toBe(true);
  });
});

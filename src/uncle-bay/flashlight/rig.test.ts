import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { FlashlightContext, FlashlightRig } from '../contracts';

let create: ((camera: THREE.PerspectiveCamera, scene: THREE.Scene) => FlashlightRig) | undefined;
beforeAll(async () => { const module = await import('./' + 'index.ts').catch(() => null); create = module?.createFlashlight; });
const context = (patch: Partial<FlashlightContext> = {}): FlashlightContext => ({ torch: { on: true, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 }, phase: 'playing', time: 10, walking: false, sprinting: false, crouching: false, reducedMotion: true, occluders: [], ...patch });
function setup() {
  expect(create, 'the published flashlight factory must be available').toBeTypeOf('function');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(67, 16 / 9, .06, 40);
  camera.position.set(0, 1.6, 0); scene.add(camera);
  const rig = create!(camera, scene);
  return { scene, camera, rig };
}
function beamExtent(rig: FlashlightRig) {
  const beam = rig.group.getObjectByName('torch-dust-beam') as THREE.Mesh;
  expect(beam?.isMesh).toBe(true);
  beam.updateWorldMatrix(true, false);
  const origin = new THREE.Vector3(...rig.getLensPose().position), direction = new THREE.Vector3(...rig.getLensPose().direction);
  const positions = beam.geometry.getAttribute('position'); const point = new THREE.Vector3(); let extent = 0;
  for (let i = 0; i < positions.count; i++) { point.fromBufferAttribute(positions, i).applyMatrix4(beam.matrixWorld).sub(origin); extent = Math.max(extent, point.dot(direction)); }
  return extent;
}

describe('UB physical flashlight contract', () => {
  it('retracts the whole joined rig before a closed door at 0.325m clearance, including pitched views', () => {
    const { scene, camera, rig } = setup(); camera.position.set(0, 1.6, -2.85);
    const door = new THREE.Mesh(new THREE.BoxGeometry(.95, 2.1, .13), new THREE.MeshStandardMaterial()); door.position.set(0, 1.05, -3.24); scene.add(door); door.updateMatrixWorld(true);
    const point = new THREE.Vector3();
    for (const pitch of [0, .6, -.65]) {
      camera.rotation.x = pitch; camera.updateMatrixWorld(true); const cameraPosition = camera.position.clone(), rotation = camera.quaternion.clone();
      rig.update(.016, context({ occluders: [door] }));
      const lens = new THREE.Vector3(...rig.getLensPose().position);
      expect(lens.z, `lens must stay in front of the closed door at pitch ${pitch}`).toBeGreaterThan(-3.175 + .01);
      expect(rig.light.getWorldPosition(new THREE.Vector3()).distanceTo(lens)).toBeLessThan(1e-6);
      expect(rig.group.visible).toBe(true); expect(rig.group.scale.toArray()).toEqual([1, 1, 1]);
      expect(camera.position.distanceTo(cameraPosition)).toBe(0); expect(camera.quaternion.angleTo(rotation)).toBeLessThan(1e-6);
      let handVisible = 0;
      rig.group.updateWorldMatrix(true, true);
      rig.group.traverse(object => {
        if (!(object instanceof THREE.Mesh) || object.name === 'torch-dust-beam') return;
        const positions = object.geometry.getAttribute('position');
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
          if (Math.abs(point.x) < .475 && point.y > 0 && point.y < 2.1) expect(point.z, `${object.name} must not pass through the door`).toBeGreaterThan(-3.175 + .003);
          if (object.name.startsWith('right-')) { point.project(camera); if (Math.abs(point.x) < .98 && Math.abs(point.y) < .98 && point.z > -1 && point.z < 1) handVisible++; }
        }
      });
      expect(handVisible, 'the contact pose must keep the hand in view').toBeGreaterThan(6);
    }
    rig.dispose(); door.geometry.dispose(); (door.material as THREE.Material).dispose();
  });
  it('keeps finger skin outward-facing and leaves the optical head open to its reflector', () => {
    const { rig } = setup(); rig.update(.016, context());
    const finger = rig.group.getObjectByName('right-index-finger') as THREE.Mesh;
    const position = new THREE.Vector3().fromBufferAttribute(finger.geometry.getAttribute('position'), 0);
    const normal = new THREE.Vector3().fromBufferAttribute(finger.geometry.getAttribute('normal'), 0);
    expect(normal.dot(position.clone().setZ(0).normalize())).toBeGreaterThan(.5);
    rig.group.updateWorldMatrix(true, true);
    const origin = rig.group.localToWorld(new THREE.Vector3(.025, 0, -.25));
    const direction = new THREE.Vector3(0, 0, 1).transformDirection(rig.group.matrixWorld);
    const hits = new THREE.Raycaster(origin, direction).intersectObject(rig.group, true).filter(hit => !['torch-glass-lens', 'torch-dust-beam'].includes(hit.object.name));
    expect(hits[0]?.object.name).toBe('torch-reflector');
    rig.dispose();
  });
  it('mounts a physical lens away from the camera, and light origin/direction match that lens under pitch', () => {
    const { camera, rig } = setup(); rig.update(.016, context());
    const lens = new THREE.Vector3(...rig.getLensPose().position), light = rig.light.getWorldPosition(new THREE.Vector3());
    expect(lens.distanceTo(camera.position)).toBeGreaterThan(.25);
    expect(light.distanceTo(lens)).toBeLessThan(1e-6);
    const direction = new THREE.Vector3(...rig.getLensPose().direction);
    const target = rig.light.target.getWorldPosition(new THREE.Vector3()).sub(light).normalize();
    expect(direction.dot(target)).toBeGreaterThan(.99999);
    camera.rotation.x = .6; camera.updateMatrixWorld(true); rig.update(.016, context());
    const pitched = new THREE.Vector3(...rig.getLensPose().direction);
    expect(pitched.angleTo(direction)).toBeGreaterThan(.5);
    expect(rig.light.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...rig.getLensPose().position))).toBeLessThan(1e-6);
    rig.dispose();
  });

  it('follows low/empty battery without changing any authoritative torch or room light state', () => {
    const { scene, rig } = setup(), room = new THREE.PointLight(0xffcc99, 2), ambient = new THREE.AmbientLight(0x8899aa, .12);
    scene.add(room, ambient); const full = context(); const original = JSON.stringify(full.torch);
    rig.update(.016, full); const intensity = rig.light.intensity;
    expect(intensity).toBeGreaterThan(0); expect(rig.light.castShadow).toBe(true);
    rig.update(.016, context({ torch: { ...full.torch, charge: .08 } }));
    expect(rig.light.intensity).toBeLessThan(intensity * .5);
    rig.update(.016, context({ torch: { ...full.torch, charge: 0, on: true } }));
    expect(rig.light.visible).toBe(false); expect(rig.light.intensity).toBe(0);
    expect(rig.group.getObjectByName('torch-dust-beam')!.visible).toBe(false);
    expect(room.intensity).toBe(2); expect(ambient.intensity).toBe(.12); expect(JSON.stringify(full.torch)).toBe(original);
    rig.dispose();
  });

  it('clips the actual beam geometry before opaque wall geometry and ignores its own rig', () => {
    const { scene, rig } = setup(); rig.update(.016, context());
    const pose = rig.getLensPose(), direction = new THREE.Vector3(...pose.direction);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, .1), new THREE.MeshStandardMaterial());
    wall.position.set(...pose.position).addScaledVector(direction, 2);
    wall.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction); scene.add(wall); wall.updateMatrixWorld(true);
    rig.update(.016, context({ occluders: [wall, rig.group] }));
    expect(beamExtent(rig)).toBeGreaterThan(.2); expect(beamExtent(rig)).toBeLessThanOrEqual(1.96);
    rig.update(.016, context({ occluders: [rig.group] }));
    expect(beamExtent(rig)).toBeGreaterThan(5);
    rig.dispose(); wall.geometry.dispose(); (wall.material as THREE.Material).dispose();
  });

  it('animates the thumb/switch together while retaining finger grip and freezes presentation on pause', () => {
    const { rig } = setup(); rig.update(.016, context({ time: 5 }));
    const thumb = rig.group.getObjectByName('right-thumb')!, button = rig.group.getObjectByName('torch-switch')!, finger = rig.group.getObjectByName('right-index-finger')!;
    expect(thumb).toBeDefined(); expect(button).toBeDefined(); expect(finger).toBeDefined();
    const rest = thumb.quaternion.clone(), switchY = button.position.y, grip = finger.position.clone();
    rig.update(.016, context({ time: 5.08, torch: { on: false, charge: 1, cells: 0, toggledAt: 5, replacedAt: -10 } }));
    expect(thumb.quaternion.angleTo(rest)).toBeGreaterThan(.025); expect(button.position.y).toBeLessThan(switchY); expect(finger.position.distanceTo(grip)).toBe(0);
    const paused = thumb.quaternion.clone(); rig.update(0, context({ phase: 'paused', time: 20, torch: { on: false, charge: 1, cells: 0, toggledAt: 5, replacedAt: -10 } }));
    expect(thumb.quaternion.angleTo(paused)).toBeLessThan(1e-6); rig.dispose();
  });

  it('seats distal nails on finger skin and retains thumb-to-switch contact through the press', () => {
    const { rig } = setup(); rig.update(.016, context()); rig.group.updateWorldMatrix(true, true);
    for (const digit of ['index', 'middle', 'ring', 'little']) {
      const nail = rig.group.getObjectByName(`right-${digit}-nail`) as THREE.Mesh;
      const finger = rig.group.getObjectByName(`right-${digit}-finger`) as THREE.Mesh;
      const point = new THREE.Vector3().fromBufferAttribute(nail.geometry.getAttribute('position'), 0).applyMatrix4(nail.matrixWorld);
      const normal = new THREE.Vector3().fromBufferAttribute(nail.geometry.getAttribute('normal'), 0).transformDirection(nail.matrixWorld);
      const hits = new THREE.Raycaster(point.clone().addScaledVector(normal, .005), normal.negate(), 0, .01).intersectObject(finger);
      expect(hits.length, `${digit} nail must have skin directly beneath it`).toBeGreaterThan(0);
      expect(hits[0]!.distance, `${digit} nail must not float above the pad`).toBeGreaterThan(.004);
      expect(hits[0]!.distance).toBeLessThan(.006);
    }
    const pad = rig.group.getObjectByName('right-thumb-pad') as THREE.Mesh, button = rig.group.getObjectByName('torch-switch') as THREE.Mesh;
    for (const time of [5, 5.09]) {
      rig.update(.016, context({ time, torch: { on: true, charge: 1, cells: 0, toggledAt: 5, replacedAt: -10 } })); rig.group.updateWorldMatrix(true, true);
      const inverse = rig.group.matrixWorld.clone().invert(), positions = pad.geometry.getAttribute('position'), point = new THREE.Vector3(); let bottom = Infinity;
      for (let i = 0; i < positions.count; i++) { point.fromBufferAttribute(positions, i).applyMatrix4(pad.matrixWorld).applyMatrix4(inverse); bottom = Math.min(bottom, point.y); }
      expect(Math.abs(bottom - (button.position.y + .0025)), 'thumb should rest on and follow the switch, within soft-pad compression').toBeLessThan(.0015);
    }
    rig.dispose();
  });

  it('reuses model resources and unmounts cleanly on repeated disposal', () => {
    const { camera, rig } = setup(); const objects: string[] = []; rig.group.traverse(object => objects.push(object.uuid));
    for (let i = 0; i < 120; i++) rig.update(.016, context({ time: 10 + i / 60, walking: true, reducedMotion: false }));
    const after: string[] = []; rig.group.traverse(object => after.push(object.uuid)); expect(after).toEqual(objects);
    expect(camera.children).toContain(rig.group); rig.dispose(); rig.dispose(); expect(camera.children).not.toContain(rig.group);
    expect(rig.light.visible).toBe(false);
  });
});

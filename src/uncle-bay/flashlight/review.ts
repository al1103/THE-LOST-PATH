import * as THREE from 'three';
import type { FlashlightContext } from '../contracts';
import { createFlashlight } from './index';

// Explicit component receiver fixture, never imported by the actual product entry.
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x172019); scene.fog = new THREE.Fog(0x172019, 6, 16);
const camera = new THREE.PerspectiveCamera(67, innerWidth / innerHeight, .045, 30); camera.position.set(0, 1.6, 1.5); scene.add(camera);
scene.add(new THREE.HemisphereLight(0xb8c8cb, 0x766044, .65));
const roomLight = new THREE.PointLight(0xffd19c, 7, 8, 2); roomLight.position.set(-1.3, 2.5, .6); scene.add(roomLight);
const occluders: THREE.Object3D[] = [];
function box(size: [number, number, number], position: [number, number, number], color: number) {
  const object = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness: .82 })); object.position.set(...position); object.castShadow = true; object.receiveShadow = true; scene.add(object); occluders.push(object); return object;
}
box([10, .1, 10], [0, -.05, -1], 0x71604b); box([10, 4, .12], [0, 2, -3.12], 0x9a8554);
box([1, 2.08, .08], [0, 1.04, -3], 0x4b3324);
for (let i = 0; i < 5; i++) box([.012, 2.08, .013], [-.4 + i * .2, 1.04, -2.95], 0x31291d);
box([.09, .045, .06], [.34, .94, -2.9], 0x9c9674);
box([1.2, .08, .65], [1.35, .72, -2.3], 0x5a402b);
const vase = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.1, 0), new THREE.Vector2(.16, .08), new THREE.Vector2(.18, .22), new THREE.Vector2(.1, .35), new THREE.Vector2(.08, .4)], 16), new THREE.MeshStandardMaterial({ color: 0xb4c2ae, roughness: .28 })); vase.position.set(1.35, .76, -2.3); vase.castShadow = true; vase.receiveShadow = true; scene.add(vase); occluders.push(vase);
const rig = createFlashlight(camera, scene);
let context: FlashlightContext = { torch: { on: true, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 }, phase: 'playing', time: 10, walking: false, sprinting: false, crouching: false, reducedMotion: false, occluders };
const inspectionCamera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .02, 30);
function draw(patch: Partial<FlashlightContext> & { pitch?: number; yaw?: number; cameraZ?: number; view?: string } = {}) {
  const { pitch, yaw, view, cameraZ, ...next } = patch; context = { ...context, ...next };
  if (cameraZ !== undefined) camera.position.z = cameraZ;
  if (pitch !== undefined) camera.rotation.x = pitch; if (yaw !== undefined) camera.rotation.y = yaw;
  rig.update(.016, context); scene.updateMatrixWorld(true);
  let viewCamera = camera;
  if (view === 'oblique') {
    const position = rig.group.getWorldPosition(new THREE.Vector3()); inspectionCamera.position.copy(position).add(new THREE.Vector3(-.38, .21, -.43)); inspectionCamera.lookAt(position.clone().add(new THREE.Vector3(.035, -.035, .025))); viewCamera = inspectionCamera;
  }
  renderer.render(scene, viewCamera);
  return { lens: rig.getLensPose(), intensity: rig.light.intensity, exposure: renderer.toneMappingExposure, roomIntensity: roomLight.intensity };
}
Object.assign(window, { __ubRigReview: { draw, ready: true } }); draw();

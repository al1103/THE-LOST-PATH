import * as THREE from 'three';
import type { DoorId, GameWorld, InteractionTarget, WorldContext } from '../contracts';
import { createDoor, type DoorRuntime } from './doors';

const H = Math.PI;
const clampSegment = (a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, name: string, parent: THREE.Object3D, own: (geometry: THREE.BufferGeometry) => THREE.BufferGeometry) => {
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(own(new THREE.CylinderGeometry(radius, radius, direction.length(), 7)), material);
  mesh.name = name;
  mesh.position.copy(a).add(b).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

export function createWorld(): GameWorld {
  const scene = new THREE.Scene();
  scene.name = 'ma-giau-lac-vietnamese-roadside';
  scene.background = new THREE.Color(0x101a28);
  scene.fog = new THREE.FogExp2(0x111c26, .018);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const boxGeometries = new Map<string, THREE.BoxGeometry>();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const targets: InteractionTarget[] = [];
  const doorRuntimes: Partial<Record<DoorId, DoorRuntime>> = {};
  const doorTargets = new Map<DoorId, InteractionTarget>();
  let disposed = false;

  function own<T extends THREE.BufferGeometry>(geometry: T): T {
    geometries.add(geometry);
    return geometry;
  }
  function boxGeometry(width: number, height: number, depth: number) {
    const key = `${width.toFixed(4)}:${height.toFixed(4)}:${depth.toFixed(4)}`;
    let geometry = boxGeometries.get(key);
    if (!geometry) {
      geometry = own(new THREE.BoxGeometry(width, height, depth));
      boxGeometries.set(key, geometry);
    }
    return geometry;
  }
  function standard(color: number, options: THREE.MeshStandardMaterialParameters = {}) {
    const material = new THREE.MeshStandardMaterial({ color, roughness: .88, metalness: 0, ...options });
    materials.add(material);
    return material;
  }
  function surfaceTexture(name: string, size: number, pattern: 'plaster' | 'timber' | 'clay' | 'earth', repeat: [number, number]) {
    const pixels = new Uint8Array(size * size * 4);
    let seed = name.split('').reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, 2166136261);
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let value = 239 + (random() - .5) * (pattern === 'earth' ? 50 : 18);
      if (pattern === 'plaster') {
        const crack = (x % 47 === 4 && y % 41 > 12 && y % 41 < 33) || (y % 53 === 18 && x % 47 > 4 && x % 47 < 15);
        if (crack) value -= 28;
        if ((x + 3 * y) % 71 === 0) value -= 34;
      } else if (pattern === 'timber') {
        value += Math.sin(x * .73) * 5 + Math.sin(x * .21 + y * .06) * 3;
        if (x % 39 === 2 && y % 97 > 20 && y % 97 < 68) value -= 28;
      } else if (pattern === 'clay') {
        const edge = x < 2 || x >= size - 2 || y < 2 || y >= size - 3;
        const rib = x % 16 === 0 || x % 16 === 1;
        if (edge) value -= 34;
        else if (rib) value -= 19;
        else value += Math.sin(y * .36) * 5;
      } else if (random() > .997) value -= 58;
      const shade = Math.round(THREE.MathUtils.clamp(value, 0, 255));
      const i = (y * size + x) * 4;
      pixels[i] = shade; pixels[i + 1] = shade; pixels[i + 2] = shade; pixels[i + 3] = 255;
    }
    const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
    texture.name = `${name}-wear`;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat); texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true; texture.anisotropy = 4; texture.needsUpdate = true;
    textures.add(texture);
    return texture;
  }
  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = scene, opaque = true) {
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    if (opaque) occluders.push(object);
    return object;
  }
  function box(name: string, size: [number, number, number], position: [number, number, number], material: THREE.Material, parent: THREE.Object3D = scene, collider = false) {
    const object = mesh(name, boxGeometry(...size), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }
  function cylinder(name: string, radiusTop: number, radiusBottom: number, height: number, position: [number, number, number], material: THREE.Material, parent: THREE.Object3D = scene, radialSegments = 8, collider = false) {
    const object = mesh(name, own(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments)), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }

  function buildOilLantern(name: string, position: [number, number, number], parent: THREE.Object3D) {
    const lantern = new THREE.Group();
    lantern.name = `${name}-cage`;
    lantern.position.set(...position);
    parent.add(lantern);
    cylinder(`${name}-base`, .12, .13, .065, [0, -.15, 0], iron, lantern, 8);
    cylinder(`${name}-upper-cap`, .08, .13, .07, [0, .15, 0], iron, lantern, 8);
    const glass = box(`${name}-glass`, [.16, .22, .16], [0, 0, 0], lanternPane, lantern);
    glass.castShadow = false; glass.receiveShadow = false;
    for (const x of [-.085, .085]) for (const z of [-.085, .085]) {
      box(`${name}-cage-post-${x}-${z}`, [.018, .25, .018], [x, 0, z], dullChrome, lantern);
    }
    const flame = mesh(`${name}-flame`, own(new THREE.ConeGeometry(.036, .12, 5)), lanternGlass, lantern);
    flame.position.set(0, -.01, 0); flame.castShadow = false;
    const handle = mesh(`${name}-handle`, own(new THREE.TorusGeometry(.105, .012, 5, 14, Math.PI)), dullChrome, lantern);
    handle.rotation.z = Math.PI; handle.position.y = .205;
    return lantern;
  }

  const ground = standard(0x26342e, { roughness: 1, map: surfaceTexture('village-ground', 64, 'earth', [5, 5]) });
  const lane = standard(0x524b3d, { roughness: 1, map: surfaceTexture('packed-earth-lane', 96, 'earth', [5, 8]) });
  const packedEarth = standard(0x655641, { roughness: 1, map: surfaceTexture('packed-earth-verge', 64, 'earth', [4, 4]) });
  const plaster = standard(0xb5ad93, { roughness: .98, map: surfaceTexture('limewashed-plaster', 96, 'plaster', [2, 1]) });
  const plasterShadow = standard(0x82745d, { roughness: 1 });
  const wood = standard(0x4b3022, { roughness: .92, map: surfaceTexture('aged-timber-dark', 96, 'timber', [1, 3]) });
  const woodLight = standard(0x806044, { roughness: .9, map: surfaceTexture('aged-timber-light', 96, 'timber', [1, 3]) });
  const bamboo = standard(0x607246, { roughness: .9 });
  const bambooLight = standard(0x8b9661, { roughness: .84 });
  const roof = standard(0x753d31, { roughness: .9, map: surfaceTexture('old-clay-roof', 64, 'clay', [1, 1]) });
  const roofLight = standard(0x9d5940, { roughness: .83, map: surfaceTexture('old-clay-roof-light', 64, 'clay', [1, 1]) });
  const iron = standard(0x303d3d, { roughness: .58, metalness: .66 });
  const dullChrome = standard(0x9b8c63, { roughness: .34, metalness: .77 });
  const bikePaint = standard(0x637352, { roughness: .48, metalness: .36 });
  const rubber = standard(0x181d1c, { roughness: .95 });
  const parchment = standard(0xb5a179, { roughness: .95, side: THREE.DoubleSide });
  const ink = standard(0x453a2b, { roughness: 1 });
  const fadedRedCloth = standard(0x87453a, { roughness: 1, side: THREE.DoubleSide });
  const fadedBlueCloth = standard(0x4c5960, { roughness: 1, side: THREE.DoubleSide });
  const lanternGlass = standard(0xffc56e, { color: 0xffbf5d, emissive: 0xff9d3a, emissiveIntensity: 1.5, roughness: .32 });
  const lanternPane = standard(0xe5bf79, { roughness: .28, transparent: true, opacity: .38, side: THREE.DoubleSide });
  const foliage = standard(0x273e32, { roughness: 1 });
  const foliageLight = standard(0x435b3b, { roughness: 1 });
  const bananaLeaf = standard(0x526b42, { roughness: .96, side: THREE.DoubleSide });
  const clayJar = standard(0x744633, { roughness: .91, map: surfaceTexture('unglazed-clay-jar', 64, 'timber', [1, 2]) });
  const waterMaterial = standard(0x173c48, { color: 0x173c48, roughness: .34, metalness: .24, transparent: true, opacity: .78, side: THREE.DoubleSide });
  const reedMaterial = standard(0x758052, { roughness: 1 });

  scene.add(new THREE.HemisphereLight(0x7892b3, 0x2c2c23, 1.05));
  const moon = new THREE.DirectionalLight(0x98b2db, 1.45);
  moon.name = 'cool-moonlight';
  moon.position.set(-8, 14, 6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -18;
  moon.shadow.camera.right = 18;
  moon.shadow.camera.top = 18;
  moon.shadow.camera.bottom = -18;
  scene.add(moon);

  const spawn = { position: [0, 1.6, 4.4] as [number, number, number], yaw: 0, pitch: 0, crouching: false };
  const lawn = mesh('village-ground', own(new THREE.PlaneGeometry(46, 44)), ground);
  lawn.rotation.x = -H / 2;
  lawn.position.set(0, -.065, -7);

  box('lane-packed-earth', [4.1, .12, 32], [0, -.005, -10], lane);
  box('lane-left-verge', [.26, .08, 25], [-2.18, .015, -10.5], packedEarth);
  box('lane-right-verge', [.26, .08, 25], [2.18, .015, -10.5], packedEarth);
  for (let row = 0; row < 8; row++) {
    const z = -4.3 - row * 2.5;
    box(`lane-worn-wheel-track-${row}`, [.08, .008, 1.05], [-.63, .061, z], standard(0x70634a, { roughness: 1 }));
    box(`lane-worn-wheel-track-${row}-b`, [.08, .008, 1.05], [.63, .061, z], packedEarth);
  }

  const gate = new THREE.Group();
  gate.name = 'open-bamboo-village-gate';
  scene.add(gate);
  for (const side of [-1, 1]) {
    const x = side * 1.42;
    cylinder(`gate-post-${side}`, .12, .16, 2.55, [x, 1.27, -1.35], bambooLight, gate, 9, true);
    box(`gate-post-cap-${side}`, [.34, .13, .34], [x, 2.6, -1.35], woodLight, gate);
    for (let rail = 0; rail < 2; rail++) {
      box(`gate-open-wing-${side}-${rail}`, [.11, .10, 1.38], [side * (1.78 + rail * .15), .7 + rail * .58, -1.35 - side * .53], bamboo, gate);
    }
    for (let section = 0; section < 3; section++) {
      const z = -2.9 - section * 1.25;
      cylinder(`bamboo-fence-post-${side}-${section}`, .05, .07, 1.25, [side * 1.62, .63, z], bamboo, gate, 7, true);
    }
    for (let rail = 0; rail < 2; rail++) {
      box(`bamboo-fence-rail-${side}-${rail}`, [.09, .09, 3.5], [side * 1.62, .44 + rail * .57, -4.0], bambooLight, gate, true);
    }
    for (let slat = 0; slat < 9; slat++) {
      const z = -2.55 - slat * .42;
      cylinder(`bamboo-fence-slat-${side}-${slat}`, .025, .045, 1.22, [side * 1.62, .62, z], bamboo, gate, 6, true);
    }
  }
  // The open center is 2.84 m wide; only the gate wings and fence sit outside the road.
  box('gate-crossbar-lantern-hanger', [3.7, .085, .08], [0, 2.83, -1.35], bamboo, gate);
  const gateLamp = buildOilLantern('gate-warm-lantern', [0, 2.52, -1.35], gate);
  const gateGlow = new THREE.PointLight(0xffb45d, 11, 7, 2);
  gateGlow.name = 'gate-lantern-glow';
  gateLamp.add(gateGlow);

  const gateDoors = new THREE.Group();
  gateDoors.name = 'village-gate-hinged-panels';
  gateDoors.position.set(0, 0, -1.35);
  scene.add(gateDoors);
  const gateLeaves = [
    createDoor({ parent: gateDoors, id: 'village-gate-left', position: [-.71, 0, 0], width: 1.42, height: 1.92, thickness: .075, swingDirection: 1, hinge: 'left', material: bambooLight, handleMaterial: iron, colliders, occluders }),
    createDoor({ parent: gateDoors, id: 'village-gate-right', position: [.71, 0, 0], width: 1.42, height: 1.92, thickness: .075, swingDirection: -1, hinge: 'right', material: bambooLight, handleMaterial: iron, colliders, occluders }),
  ];
  doorRuntimes['village-gate'] = {
    group: gateDoors,
    leaf: gateLeaves[0]!.leaf,
    collider: gateLeaves[0]!.collider,
    update(open, peeking, dt) { for (const leaf of gateLeaves) leaf.update(open, peeking, dt); },
    dispose() { for (const leaf of gateLeaves) leaf.dispose(); },
  };
  const gateTarget: InteractionTarget = {
    id: 'village-gate', label: 'Cổng tre làng', actions: ['open'], object: gateDoors,
    position: new THREE.Vector3(0, 1, -1.35), reach: 2.45,
  };
  targets.push(gateTarget); doorTargets.set('village-gate', gateTarget);

  const bike = new THREE.Group();
  bike.name = 'stalled-motorcycle';
  bike.position.set(-1.02, 0, .92);
  bike.rotation.y = -.12;
  scene.add(bike);
  const wheelGeo = own(new THREE.TorusGeometry(.31, .055, 7, 14));
  for (const [axle, z] of [['rear', .59], ['front', -.61]] as const) {
    const wheel = mesh(`motorcycle-${axle}-tire`, wheelGeo, rubber, bike);
    wheel.rotation.y = H / 2;
    wheel.position.set(0, .36, z);
    const hub = cylinder(`motorcycle-${axle}-hub`, .095, .095, .14, [0, .36, z], dullChrome, bike, 10);
    hub.rotation.z = H / 2;
    box(`motorcycle-${axle}-mudguard`, [.48, .075, .72], [0, .64, z * .72], iron, bike);
  }
  box('motorcycle-engine', [.38, .43, .55], [0, .68, .02], iron, bike);
  const tank = mesh('motorcycle-fuel-tank', own(new THREE.SphereGeometry(.32, 10, 7)), bikePaint, bike);
  tank.scale.set(.84, .72, 1.18);
  tank.position.set(0, 1.08, -.19);
  box('motorcycle-seat', [.48, .15, .63], [0, 1.03, .36], wood, bike);
  box('motorcycle-rear-rack', [.42, .08, .42], [0, 1.14, .79], dullChrome, bike);
  const headlamp = mesh('motorcycle-round-headlamp', own(new THREE.SphereGeometry(.15, 10, 8)), lanternGlass, bike);
  headlamp.scale.set(1, .82, .45);
  headlamp.position.set(0, 1.18, -.78);
  for (const side of [-1, 1]) {
    clampSegment(new THREE.Vector3(0, .56, .59), new THREE.Vector3(side * .20, 1.0, -.48), .035, dullChrome, `motorcycle-frame-${side}`, bike, own);
    clampSegment(new THREE.Vector3(side * .22, .79, -.34), new THREE.Vector3(side * .23, 1.28, -.6), .025, iron, `motorcycle-fork-${side}`, bike, own);
    const mirror = mesh(`motorcycle-mirror-${side}`, own(new THREE.SphereGeometry(.085, 8, 6)), dullChrome, bike);
    mirror.position.set(side * .32, 1.52, -.53);
    mirror.scale.set(.85, .7, .23);
  }
  box('motorcycle-handlebar', [.76, .055, .07], [0, 1.37, -.6], iron, bike);
  box('motorcycle-left-side-cover', [.055, .27, .4], [-.225, .72, .22], bikePaint, bike);
  box('motorcycle-right-side-cover', [.055, .27, .4], [.225, .72, .22], bikePaint, bike);
  const note = mesh('map-note', own(new THREE.BoxGeometry(.32, .23, .018)), parchment, bike);
  note.position.set(-.10, 1.255, -.03);
  note.rotation.z = -.08;
  for (let mark = 0; mark < 3; mark++) {
    const line = box(`map-note-handwriting-${mark}`, [.19 - mark * .025, .009, .006], [-.10, 1.30 - mark * .052, -.016], ink, bike);
    line.rotation.z = -.08;
  }
  const mapPosition = new THREE.Vector3();
  note.updateWorldMatrix(true, false);
  note.getWorldPosition(mapPosition);
  targets.push({ id: 'map-note', label: 'Tấm bản đồ nhàu', actions: ['inspect'], object: note, position: mapPosition, reach: 2.2 });
  bike.updateWorldMatrix(true, true);
  colliders.push(new THREE.Box3().setFromObject(bike));

  const house = new THREE.Group();
  house.name = 'village-house';
  house.position.set(3.8, 0, -7.7);
  scene.add(house);
  const houseCenter = house.position.clone();
  const wallHeight = 2.5, wallWidth = 5.8, houseDepth = 4.8;
  const houseFrontZ = 2.4, houseBackZ = -2.4, doorWidth = 1.12, doorHeight = 1.96;
  const leftWidth = (wallWidth - doorWidth) / 2;
  box('house-front-wall-left', [leftWidth, wallHeight, .24], [-doorWidth / 2 - leftWidth / 2, wallHeight / 2, houseFrontZ], plaster, house, true);
  box('house-front-wall-right', [leftWidth, wallHeight, .24], [doorWidth / 2 + leftWidth / 2, wallHeight / 2, houseFrontZ], plaster, house, true);
  box('house-front-wall-lintel', [doorWidth, wallHeight - doorHeight, .24], [0, (doorHeight + wallHeight) / 2, houseFrontZ], plasterShadow, house, true);
  box('house-back-wall', [wallWidth, wallHeight, .24], [0, wallHeight / 2, houseBackZ], plaster, house, true);
  for (const side of [-1, 1]) box(`house-side-wall-${side}`, [.24, wallHeight, houseDepth,], [side * (wallWidth / 2 - .12), wallHeight / 2, 0], plaster, house, true);

  const porch = new THREE.Group();
  porch.name = 'house-front-porch';
  porch.position.set(0, 0, houseFrontZ + .65);
  house.add(porch);
  box('house-porch-earth-stone-step', [3.8, .16, 1.35], [0, .08, 0], plasterShadow, porch, true);
  box('house-porch-wood-planks', [3.72, .08, 1.23], [0, .19, 0], woodLight, porch);
  for (const side of [-1, 1]) {
    cylinder(`house-porch-post-${side}`, .085, .10, 2.25, [side * 1.58, 1.31, -.12], wood, porch, 7, true);
    box(`house-porch-post-cap-${side}`, [.24, .10, .24], [side * 1.58, 2.48, -.12], woodLight, porch);
  }
  box('house-porch-beam', [3.55, .14, .16], [0, 2.45, -.12], wood, porch);
  box('house-porch-awning-roof', [4.1, .13, 1.55], [0, 2.56, .1], roof, porch);
  for (let tile = 0; tile < 6; tile++) box(`house-porch-awning-tile-${tile}`, [.64, .07, 1.42], [-1.6 + tile * .64, 2.67, .1], tile % 2 ? roofLight : roof, porch);

  for (const side of [-1, 1]) {
    const width = leftWidth;
    box(`house-front-structural-post-${side}`, [.15, 2.5, .16], [side * (doorWidth / 2 + width), 1.25, houseFrontZ + .04], wood, house);
  }
  box('house-front-structural-beam', [wallWidth - .18, .13, .16], [0, wallHeight - .06, houseFrontZ + .04], wood, house);
  box('house-front-door-frame-left', [.10, doorHeight, .20], [-doorWidth / 2 - .055, doorHeight / 2, houseFrontZ + .06], wood, house);
  box('house-front-door-frame-right', [.10, doorHeight, .20], [doorWidth / 2 + .055, doorHeight / 2, houseFrontZ + .06], wood, house);
  box('house-front-door-frame-header', [doorWidth + .20, .13, .22], [0, doorHeight + .065, houseFrontZ + .06], woodLight, house);
  box('house-front-door-leaf', [doorWidth - .12, doorHeight - .14, .12], [0, (doorHeight - .14) / 2, houseFrontZ + .10], woodLight, house, true);
  for (let plank = 0; plank < 4; plank++) box(`house-front-door-plank-${plank}`, [.19, doorHeight - .24, .025], [-.32 + plank * .21, (doorHeight - .14) / 2, houseFrontZ + .17], plank % 2 ? wood : woodLight, house);
  cylinder('house-front-door-ring-handle', .045, .045, .05, [.37, 1.03, houseFrontZ + .20], dullChrome, house, 8);
  for (const side of [-1, 1]) {
    const windowX = side * 2.02;
    box(`house-front-window-recess-${side}`, [.78, .82, .035], [windowX, 1.42, houseFrontZ + .14], wood, house);
    box(`house-front-window-shutter-${side}`, [.58, .62, .05], [windowX, 1.43, houseFrontZ + .19], wood, house);
    for (const edge of [-1, 1]) box(`house-front-window-frame-${side}-${edge}`, [.055, .73, .09], [windowX + edge * .34, 1.43, houseFrontZ + .22], woodLight, house);
    for (let slat = 0; slat < 4; slat++) box(`house-front-window-slat-${side}-${slat}`, [.56, .055, .025], [windowX, 1.18 + slat * .16, houseFrontZ + .225], woodLight, house);
  }
  for (const side of [-1, 1]) {
    const windowZ = side * 1.38;
    box(`house-side-window-recess-${side}`, [.035, .8, .96], [side * (wallWidth / 2 - .015), 1.43, windowZ], wood, house);
    box(`house-side-window-shutter-${side}`, [.05, .6, .72], [side * (wallWidth / 2 + .035), 1.43, windowZ], woodLight, house);
  }
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-wallWidth / 2, 0);
  gableShape.lineTo(wallWidth / 2, 0);
  gableShape.lineTo(0, .85);
  gableShape.closePath();
  const gableGeometry = own(new THREE.ShapeGeometry(gableShape));
  const frontGable = mesh('house-front-gable-fill', gableGeometry, plaster, house);
  frontGable.position.set(0, wallHeight, houseFrontZ + .13);
  const backGable = mesh('house-back-gable-fill', gableGeometry, plasterShadow, house);
  backGable.position.set(0, wallHeight, houseBackZ - .13);
  backGable.rotation.y = H;

  const roofGroup = new THREE.Group();
  roofGroup.name = 'house-roof-tiles';
  house.add(roofGroup);
  const angle = Math.atan(1 / 2.75), ridgeY = 3.30, ridgeX = 0, roofDepth = 6.05, roofCenterZ = 0;
  for (const side of [-1, 1]) {
    const half = box(`house-roof-underlay-${side}`, [3.0, .16, roofDepth], [side * 1.35, 2.79, roofCenterZ], roof, roofGroup);
    half.rotation.z = -side * angle;
    for (let row = 0; row < 7; row++) {
      const downSlope = .25 + row * .41;
      const x = ridgeX + side * Math.cos(angle) * downSlope;
      const y = ridgeY - Math.sin(angle) * downSlope;
      const stagger = row % 2 ? roofDepth / 18 : 0;
      for (let col = 0; col < 9; col++) {
        const z = roofCenterZ - roofDepth / 2 + stagger + (col + .5) * (roofDepth / 9);
        const tile = box(`house-roof-tile-${side}-${row}-${col}`, [.43, .075, roofDepth / 9 - .035], [x, y, z], (row + col) % 3 ? roof : roofLight, roofGroup);
        tile.rotation.z = -side * angle;
      }
    }
  }
  const ridgeCap = cylinder('house-roof-ridge-cap', .095, .095, roofDepth + .18, [0, ridgeY + .04, roofCenterZ], roofLight, roofGroup, 8);
  ridgeCap.rotation.x = H / 2;
  box('house-eave-fascia-front', [5.95, .13, .14], [0, 2.32, houseFrontZ + .51], wood, house);
  box('house-eave-fascia-back', [5.95, .13, .14], [0, 2.32, houseBackZ - .51], wood, house);
  for (const side of [-1, 1]) {
    for (let rafter = 0; rafter < 8; rafter++) {
      const z = houseFrontZ + .48 - rafter * .86;
      clampSegment(new THREE.Vector3(0, ridgeY - .18, z), new THREE.Vector3(side * 2.95, 2.24, z), .035, wood, `house-roof-exposed-rafter-${side}-${rafter}`, house, own);
    }
    clampSegment(new THREE.Vector3(0, wallHeight + .78, houseFrontZ + .22), new THREE.Vector3(side * (wallWidth / 2 + .04), wallHeight + .04, houseFrontZ + .22), .055, wood, `house-gable-rake-front-${side}`, house, own);
    const sideFascia = box(`house-roof-side-fascia-${side}`, [.13, .14, roofDepth], [side * 2.98, 2.28, 0], wood, house);
    sideFascia.rotation.z = -side * angle;
  }

  const porchLamp = buildOilLantern('house-porch-oil-lantern', [0, 2.04, houseFrontZ + .25], house);
  const porchLight = new THREE.PointLight(0xffa94f, 15, 8, 2);
  porchLight.name = 'house-porch-oil-lantern-glow';
  porchLamp.add(porchLight);
  const jarProfile = [
    new THREE.Vector2(.12, .015), new THREE.Vector2(.20, .04), new THREE.Vector2(.25, .12),
    new THREE.Vector2(.27, .27), new THREE.Vector2(.245, .41), new THREE.Vector2(.18, .54),
    new THREE.Vector2(.125, .60), new THREE.Vector2(.14, .64), new THREE.Vector2(.16, .66),
    new THREE.Vector2(.145, .69), new THREE.Vector2(.115, .67), new THREE.Vector2(.11, .62),
  ];
  const jar = mesh('house-clay-water-jar', own(new THREE.LatheGeometry(jarProfile, 12)), clayJar, house);
  jar.position.set(-1.35, 0, houseFrontZ + .72);
  const jarWater = mesh('house-water-jar-water', own(new THREE.CircleGeometry(.115, 10)), waterMaterial, house, false);
  jarWater.rotation.x = -H / 2;
  jarWater.position.set(-1.35, .625, houseFrontZ + .72);
  const jarRim = mesh('house-water-jar-rim', own(new THREE.TorusGeometry(.14, .018, 5, 14)), woodLight, house);
  jarRim.rotation.x = H / 2;
  jarRim.position.set(-1.35, .67, houseFrontZ + .72);
  box('house-low-stool-seat', [.48, .11, .42], [1.28, .36, houseFrontZ + .70], woodLight, house);
  for (let leg = 0; leg < 4; leg++) {
    const x = 1.28 + (leg % 2 ? .16 : -.16), z = houseFrontZ + .70 + (leg > 1 ? .14 : -.14);
    box(`house-stool-leg-${leg}`, [.055, .32, .055], [x, .16, z], wood, house);
  }
  box('house-foundation-front-left', [leftWidth + .12, .3, .16], [-doorWidth / 2 - leftWidth / 2, .15, houseFrontZ], plasterShadow, house, true);
  box('house-foundation-front-right', [leftWidth + .12, .3, .16], [doorWidth / 2 + leftWidth / 2, .15, houseFrontZ], plasterShadow, house, true);
  box('house-foundation-back', [wallWidth + .12, .3, .16], [0, .15, houseBackZ], plasterShadow, house, true);
  for (const side of [-1, 1]) box(`house-foundation-side-${side}`, [.16, .3, houseDepth], [side * wallWidth / 2, .15, 0], plasterShadow, house, true);

  const marker = new THREE.Group();
  marker.name = 'route-marker-well';
  marker.position.set(.25, 0, -10.0);
  scene.add(marker);
  cylinder('route-marker-well-post', .055, .085, 1.65, [0, .83, 0], wood, marker, 7, true);
  box('route-marker-well-crossbar', [.84, .075, .075], [0, 1.48, .02], woodLight, marker);
  const clothShape = new THREE.Shape();
  clothShape.moveTo(-.075, .24);
  clothShape.lineTo(.075, .24);
  clothShape.lineTo(.070, -.17);
  clothShape.lineTo(.018, -.25);
  clothShape.lineTo(-.026, -.18);
  clothShape.lineTo(-.075, -.23);
  clothShape.closePath();
  const clothGeometry = own(new THREE.ShapeGeometry(clothShape));
  for (const [side, material, name] of [[-1, fadedRedCloth, 'red'], [1, fadedBlueCloth, 'blue']] as const) {
    const strip = mesh(`route-marker-cloth-strip-${name}`, clothGeometry, material, marker);
    strip.position.set(side * .20, 1.23, .09);
    strip.rotation.z = side * .035;
    const knot = mesh(`route-marker-cloth-knot-${name}`, own(new THREE.SphereGeometry(.045, 6, 5)), material, marker);
    knot.position.set(side * .20, 1.46, .12);
  }
  const markerLantern = new THREE.Group();
  markerLantern.name = 'route-marker-oil-lantern';
  markerLantern.position.set(0, .96, .17);
  marker.add(markerLantern);
  const oilLantern = buildOilLantern('route-marker-oil-lantern', [0, 0, 0], markerLantern);
  const markerGlow = new THREE.PointLight(0xffa64c, 9, 6, 2);
  markerGlow.name = 'route-marker-oil-lantern-glow';
  oilLantern.add(markerGlow);
  for (const side of [-1, 1]) cylinder(`route-marker-well-stone-${side}`, .24, .27, .20, [side * .68, .10, .2], plasterShadow, marker, 7);

  const pond = new THREE.Group();
  pond.name = 'pond-side-verge';
  pond.position.set(-7.4, 0, -10.2);
  scene.add(pond);
  const bank = box('pond-earth-bank', [5.7, .20, 5.0], [0, -.02, 0], packedEarth, pond);
  bank.rotation.y = -.12;
  const water = mesh('pond-water', own(new THREE.PlaneGeometry(3.65, 2.9)), waterMaterial, pond, false);
  water.rotation.x = -H / 2;
  water.rotation.z = .08;
  water.position.set(.15, .09, -.1);
  for (let reed = 0; reed < 14; reed++) {
    const a = reed / 14 * H * 2;
    const x = Math.cos(a) * (2.02 + (reed % 3) * .11);
    const z = Math.sin(a) * (1.65 + (reed % 2) * .18);
    const stem = cylinder(`pond-reed-${reed}`, .024, .043, .62 + (reed % 4) * .1, [x, .31, z], reedMaterial, pond, 5);
    stem.rotation.z = Math.sin(a) * -.19;
  }
  for (let lily = 0; lily < 4; lily++) {
    const pad = mesh(`pond-lily-pad-${lily}`, own(new THREE.CircleGeometry(.25 + lily * .018, 7)), foliageLight, pond, false);
    pad.rotation.x = -H / 2;
    pad.position.set(-.75 + lily * .48, .12, -.48 + (lily % 2) * .62);
  }

  function tree(name: string, x: number, z: number, height: number, broad = false) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, 0, z);
    scene.add(group);
    cylinder(`${name}-trunk`, .16, .29, height * .58, [0, height * .29, 0], standard(0x4a3829, { roughness: 1 }), group, 7, true);
    const crown = new THREE.Group();
    crown.name = `${name}-leaf-crown`;
    crown.position.y = height * .55;
    group.add(crown);
    const crownGeo = own(new THREE.IcosahedronGeometry(broad ? 1.15 : .91, 1));
    for (let puff = 0; puff < 5; puff++) {
      const angle = puff / 5 * H * 2;
      const leaf = mesh(`${name}-canopy-${puff}`, crownGeo, puff % 2 ? foliageLight : foliage, crown);
      leaf.position.set(Math.cos(angle) * .47, (puff % 2) * .25, Math.sin(angle) * .42);
      leaf.scale.set(broad ? 1.0 : .84, .7, broad ? .82 : .76);
    }
    return group;
  }
  const bananaLeafShape = new THREE.Shape();
  bananaLeafShape.moveTo(0, 0);
  bananaLeafShape.bezierCurveTo(.34, .20, 1.0, .14, 1.48, 0);
  bananaLeafShape.bezierCurveTo(1.0, -.14, .34, -.20, 0, 0);
  const bananaLeafGeometry = own(new THREE.ShapeGeometry(bananaLeafShape, 6));
  function bananaPlant(name: string, x: number, z: number, height: number) {
    const plant = new THREE.Group();
    plant.name = name;
    plant.position.set(x, 0, z);
    scene.add(plant);
    cylinder(`${name}-trunk`, .14, .22, height * .72, [0, height * .36, 0], foliageLight, plant, 8);
    for (let leaf = 0; leaf < 8; leaf++) {
      const blade = mesh(`${name}-blade-${leaf}`, bananaLeafGeometry, leaf % 2 ? foliageLight : bananaLeaf, plant, false);
      blade.position.set(0, height * .68 + (leaf % 3) * .045, 0);
      blade.rotation.y = leaf / 8 * H * 2;
      blade.rotation.z = -.12 - (leaf % 3) * .10;
      blade.scale.setScalar(.82 + (leaf % 3) * .1);
    }
    return plant;
  }
  for (let stone = 0; stone < 5; stone++) {
    const step = cylinder(`house-yard-stepping-stone-${stone}`, .22, .28, .08,
      [2.32 + stone * .27, .035, -2.7 - stone * .68], plasterShadow, scene, 7);
    step.rotation.y = stone * .18;
  }
  tree('pond-banyan-silhouette', -10.5, -12.7, 5.2, true);
  tree('lane-left-fruit-tree', -4.4, -6.4, 4.2, true);
  tree('lane-right-fruit-tree', 8.8, -5.8, 4.7, true);
  tree('distant-bamboo-shadow', -5.5, -18.3, 5.6);
  bananaPlant('banana-by-house', 7.4, -9.5, 3.1);
  bananaPlant('banana-by-pond', -5.5, -9.4, 2.7);

  for (let distant = 0; distant < 3; distant++) {
    const x = distant === 1 ? -10 : 10 + distant * .7;
    const z = -19 - distant * 2.2;
    const hut = new THREE.Group();
    hut.name = `distant-village-hut-${distant}`;
    hut.position.set(x, 0, z);
    scene.add(hut);
    box(`distant-village-hut-wall-${distant}`, [3.8, 1.8, 3.0], [0, .9, 0], plasterShadow, hut);
    const cap = mesh(`distant-village-hut-roof-${distant}`, own(new THREE.ConeGeometry(2.85, 1.2, 4)), roof, hut);
    cap.position.set(0, 2.25, 0);
    cap.rotation.y = H / 4;
  }

  function update() {
    if (disposed) return;
    scene.updateMatrixWorld(true);
  }

  return {
    scene,
    spawn,
    targets,
    colliders,
    occluders,
    update,
    dispose() {
      if (disposed) return;
      disposed = true;
      scene.clear();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      for (const texture of textures) texture.dispose();
      geometries.clear();
      materials.clear();
      textures.clear();
      boxGeometries.clear();
      colliders.length = 0;
      occluders.length = 0;
      targets.length = 0;
    },
  };
}

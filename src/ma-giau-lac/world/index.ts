import * as THREE from 'three';
import type { DoorId, GameWorld, InteractionTarget, WorldContext } from '../contracts';
import { createDoor, type DoorRuntime } from './doors';

const H = Math.PI;

const clampSegment = (
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  material: THREE.Material,
  name: string,
  parent: THREE.Object3D,
  own: (geometry: THREE.BufferGeometry) => THREE.BufferGeometry,
  opaque = true,
  occluders?: THREE.Object3D[],
) => {
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(own(new THREE.CylinderGeometry(radiusTop, radiusBottom, direction.length(), 7)), material);
  mesh.name = name;
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (opaque && occluders) occluders.push(mesh);
  return mesh;
};

export function createWorld(): GameWorld {
  const scene = new THREE.Scene();
  scene.name = 'ma-giau-lac-1900s-thatched-hamlet';
  scene.background = new THREE.Color(0x111513);
  scene.fog = new THREE.FogExp2(0x161a15, 0.021);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const boxGeometries = new Map<string, THREE.BoxGeometry>();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const targets: InteractionTarget[] = [];
  const doorRuntimes: Partial<Record<DoorId, DoorRuntime>> = {};
  const doorTargets: Partial<Record<DoorId, InteractionTarget>> = {};
  const lanternLights: Array<{ light: THREE.PointLight; base: number; phase: number }> = [];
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

  function createToonGradient() {
    const shades = new Uint8Array([
      32, 30, 28, 255,
      118, 114, 108, 255,
      235, 230, 220, 255,
    ]);
    const gradient = new THREE.DataTexture(shades, 3, 1, THREE.RGBAFormat);
    gradient.colorSpace = THREE.SRGBColorSpace;
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
    textures.add(gradient);
    return gradient;
  }

  const toonGradient = createToonGradient();

  function toon(color: number, options: THREE.MeshToonMaterialParameters = {}) {
    const material = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient, ...options });
    materials.add(material);
    return material;
  }

  function surfaceTexture(
    name: string,
    size: number,
    pattern: 'daub' | 'thatch' | 'wattle' | 'timber' | 'earth',
    repeat: [number, number],
  ) {
    const pixels = new Uint8Array(size * size * 4);
    let seed = name.split('').reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, 2166136261);
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let r = 212;
        let g = 198;
        let b = 172;
        const grain = (random() - 0.5) * 38;

        if (pattern === 'daub') {
          const damp = Math.max(0, (y - size * 0.62) / (size * 0.38));
          const stain = Math.sin(x * 0.14) * Math.cos(y * 0.09) * 18;
          const straw = ((x * 7 + y * 3) % 29 === 0 && random() > 0.42) || ((x * 3 - y * 5 + 500) % 31 === 0 && random() > 0.48);
          const crack =
            (Math.abs(((x + Math.floor(Math.sin(y * 0.22) * 3)) % 43) - 11) === 0 && y > 14 && y < size - 10) ||
            (Math.abs(((y + Math.floor(Math.cos(x * 0.19) * 2)) % 51) - 23) === 0 && x % 43 > 8 && x % 43 < 24);
          let v = 204 + grain * 0.75 + stain - damp * 58;
          if (straw) v += 34;
          if (crack) v -= 62;
          r = v * 1.03;
          g = v * 0.95 - damp * 8;
          b = v * 0.82 - damp * 14;
        } else if (pattern === 'thatch') {
          const streak = Math.sin(x * 1.65 + random() * 0.9) * 26 + Math.sin(x * 0.47 + y * 0.08) * 14;
          const tierShadow = (y % 24 < 4 ? -44 : 0) + (y % 24 > 20 ? 12 : 0);
          const soot = y < size * 0.22 ? -22 : 0;
          const rotSpot = Math.sin(x * 0.19 + 1.3) * Math.sin(y * 0.21 + 0.7) > 0.72 ? -32 : 0;
          const v = 196 + streak + tierShadow + soot + rotSpot + grain * 0.55;
          r = v * 1.04;
          g = v * 0.94;
          b = v * 0.74;
        } else if (pattern === 'wattle') {
          const slatX = x % 16;
          const slatY = y % 16;
          const over = ((Math.floor(x / 16) + Math.floor(y / 16)) & 1) === 0;
          const gap = slatX < 2 || slatY < 2;
          let v = gap ? 78 : over ? 196 + Math.sin(y * 0.5) * 14 : 164 + Math.sin(x * 0.5) * 14;
          v += grain * 0.45;
          r = v * 1.04;
          g = v * 0.92;
          b = v * 0.71;
        } else if (pattern === 'timber') {
          const plankEdge = x % 24 === 0 || x % 24 === 1;
          const ring = Math.sin(x * 0.85 + Math.sin(y * 0.08) * 2.4) * 16;
          const rot = y > size * 0.78 ? -(y - size * 0.78) * 1.6 : 0;
          const v = 188 + ring + rot + (plankEdge ? -48 : 0) + grain * 0.5;
          r = v * 1.02;
          g = v * 0.9;
          b = v * 0.76;
        } else {
          const puddle = Math.sin(x * 0.13) * Math.cos(y * 0.15) > 0.66 ? -36 : 0;
          const pebble = random() > 0.985 ? 36 : random() < 0.015 ? -44 : 0;
          const v = 184 + grain + puddle + pebble;
          r = v * 1.01;
          g = v * 0.93;
          b = v * 0.8;
        }

        const i = (y * size + x) * 4;
        pixels[i] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
        pixels[i + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
        pixels[i + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
        pixels[i + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
    texture.name = `${name}-wear`;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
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

  function box(
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D = scene,
    collider = false,
  ) {
    const object = mesh(name, boxGeometry(...size), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }

  function cylinder(
    name: string,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D = scene,
    radialSegments = 8,
    collider = false,
  ) {
    const object = mesh(name, own(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments)), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }

  const ground = toon(0x2b3326, { map: surfaceTexture('village-ground', 64, 'earth', [6, 6]) });
  const lane = toon(0x554736, { map: surfaceTexture('mud-earth-lane', 96, 'earth', [5, 9]) });
  const packedEarth = toon(0x68563f, { map: surfaceTexture('packed-earth-verge', 64, 'earth', [4, 4]) });
  const mudWall = toon(0x887255, { map: surfaceTexture('mud-straw-daub', 128, 'daub', [2, 1]) });
  const mudWallDark = toon(0x63513c, { map: surfaceTexture('mud-straw-damp', 96, 'daub', [2, 1]) });
  const mossyBase = toon(0x423e2e, { map: surfaceTexture('moss-earth-plinth', 64, 'earth', [3, 1]) });
  const wattleMat = toon(0x786142, { map: surfaceTexture('woven-bamboo-wattle', 64, 'wattle', [2, 2]) });
  const wood = toon(0x4c3727, { map: surfaceTexture('rotted-timber-dark', 96, 'timber', [1, 3]) });
  const woodLight = toon(0x745940, { map: surfaceTexture('weathered-timber-light', 96, 'timber', [1, 3]) });
  const bamboo = toon(0x626642, { map: surfaceTexture('aged-bamboo-culm', 64, 'timber', [1, 2]) });
  const bambooDry = toon(0x887d56, { map: surfaceTexture('dried-bamboo-pole', 64, 'timber', [1, 2]) });
  const thatchMain = toon(0x786648, { map: surfaceTexture('dried-palm-thatch', 128, 'thatch', [3, 2]) });
  const thatchDark = toon(0x5a4d37, { map: surfaceTexture('soot-rotted-thatch', 128, 'thatch', [3, 2]) });
  const thatchDry = toon(0x8e7b57, { map: surfaceTexture('sun-bleached-straw', 96, 'thatch', [2, 2]) });
  const rustedIron = toon(0x43352c);
  const tarnishedBrass = toon(0x756042);
  const hempRope = toon(0x7f6c4d);
  const parchment = toon(0xb59e72, { side: THREE.DoubleSide, map: surfaceTexture('do-paper', 64, 'daub', [1, 1]) });
  const ink = toon(0x2e251c);
  const fadedRedCloth = toon(0x7b4035, { side: THREE.DoubleSide });
  const fadedIndigoCloth = toon(0x41484d, { side: THREE.DoubleSide });
  const lanternFlameMat = toon(0xffba5c, { color: 0xffb34f, emissive: 0xff8a24, emissiveIntensity: 1.55 });
  const lanternPane = toon(0xc9a165, { transparent: true, opacity: 0.34, side: THREE.DoubleSide });
  const foliage = toon(0x293b2c);
  const foliageLight = toon(0x425538);
  const bananaLeaf = toon(0x4f633e, { side: THREE.DoubleSide });
  const clayJar = toon(0x694231, { map: surfaceTexture('cracked-earthen-jar', 64, 'daub', [1, 2]) });
  const sootStone = toon(0x312e29);
  const waterMaterial = toon(0x1d3a3e, {
    color: 0x1d3a3e,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const reedMaterial = toon(0x70744b);

  function buildOilLantern(name: string, position: [number, number, number], parent: THREE.Object3D) {
    const lantern = new THREE.Group();
    lantern.name = `${name}-cage`;
    lantern.position.set(...position);
    parent.add(lantern);
    cylinder(`${name}-base`, 0.11, 0.13, 0.065, [0, -0.15, 0], rustedIron, lantern, 8);
    cylinder(`${name}-upper-cap`, 0.075, 0.13, 0.075, [0, 0.15, 0], rustedIron, lantern, 8);
    const glass = box(`${name}-glass`, [0.15, 0.22, 0.15], [0, 0, 0], lanternPane, lantern);
    glass.castShadow = false;
    glass.receiveShadow = false;
    glass.userData.outlineParameters = { visible: false };
    for (const x of [-0.082, 0.082]) {
      for (const z of [-0.082, 0.082]) {
        box(`${name}-cage-post-${x}-${z}`, [0.016, 0.25, 0.016], [x, 0, z], rustedIron, lantern);
      }
    }
    const flame = mesh(`${name}-flame`, own(new THREE.ConeGeometry(0.036, 0.12, 5)), lanternFlameMat, lantern, false);
    flame.position.set(0, -0.01, 0);
    flame.castShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const handle = mesh(`${name}-handle`, own(new THREE.TorusGeometry(0.105, 0.011, 5, 12, Math.PI)), tarnishedBrass, lantern, false);
    handle.rotation.z = Math.PI;
    handle.position.y = 0.205;
    return lantern;
  }

  scene.add(new THREE.HemisphereLight(0x7c8d9c, 0x332a1d, 1.08));
  const moon = new THREE.DirectionalLight(0x9fb2c7, 1.38);
  moon.name = 'pale-1900s-moonlight';
  moon.position.set(-6, 13.5, 9);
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
  lawn.position.set(0, -0.065, -7);

  box('lane-packed-earth', [3.9, 0.12, 32], [0, -0.005, -10], lane);
  box('lane-left-verge', [0.32, 0.08, 25], [-2.1, 0.015, -10.5], packedEarth);
  box('lane-right-verge', [0.32, 0.08, 25], [2.1, 0.015, -10.5], packedEarth);
  for (let row = 0; row < 9; row++) {
    const z = -3.8 - row * 2.4;
    const rutLeft = box(`lane-cart-rut-left-${row}`, [0.11, 0.012, 1.25], [-0.58 + (row % 2) * 0.03, 0.058, z], mudWallDark);
    rutLeft.rotation.y = (row % 3 - 1) * 0.03;
    const rutRight = box(`lane-cart-rut-right-${row}`, [0.11, 0.012, 1.25], [0.58 - (row % 2) * 0.03, 0.058, z], packedEarth);
    rutRight.rotation.y = (row % 3 - 1) * -0.025;
  }

  const gate = new THREE.Group();
  gate.name = 'weathered-bamboo-village-gate';
  scene.add(gate);
  for (const side of [-1, 1]) {
    const x = side * 1.42;
    const post = cylinder(`gate-post-${side}`, 0.11, 0.155, 2.52, [x, 1.26, -1.35], bambooDry, gate, 8, true);
    post.rotation.z = side * -0.018;
    for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
      const nodeRing = mesh(
        `gate-post-node-${side}-${ringIdx}`,
        own(new THREE.TorusGeometry(0.135 - ringIdx * 0.006, 0.014, 5, 10)),
        hempRope,
        gate,
        false,
      );
      nodeRing.rotation.x = H / 2;
      nodeRing.position.set(x, 0.48 + ringIdx * 0.54, -1.35);
    }
    for (let section = 0; section < 3; section++) {
      const z = -2.9 - section * 1.25;
      const fPost = cylinder(`bamboo-fence-post-${side}-${section}`, 0.05, 0.07, 1.22, [side * 1.62, 0.61, z], bamboo, gate, 7, true);
      fPost.rotation.z = (section % 2 ? 1 : -1) * 0.035;
    }
    for (let rail = 0; rail < 2; rail++) {
      box(`bamboo-fence-rail-${side}-${rail}`, [0.08, 0.08, 3.5], [side * 1.62, 0.42 + rail * 0.54, -4.0], bambooDry, gate, true);
    }
    for (let slat = 0; slat < 9; slat++) {
      const z = -2.55 - slat * 0.42;
      const picket = cylinder(`bamboo-fence-slat-${side}-${slat}`, 0.024, 0.04, 1.18, [side * 1.62, 0.59, z], bamboo, gate, 6, true);
      picket.rotation.x = ((slat % 3) - 1) * 0.03;
    }
  }
  box('gate-crossbar-lantern-hanger', [3.55, 0.09, 0.09], [0, 2.56, -1.35], bambooDry, gate);
  const gateThatchHood = box('gate-thatch-hood', [3.75, 0.16, 0.72], [0, 2.72, -1.35], thatchDark, gate);
  gateThatchHood.rotation.x = 0.08;
  const gateLamp = buildOilLantern('gate-warm-lantern', [0, 2.24, -1.35], gate);
  const gateGlow = new THREE.PointLight(0xffa447, 9.5, 6.8, 2);
  gateGlow.name = 'gate-lantern-glow';
  gateLamp.add(gateGlow);
  lanternLights.push({ light: gateGlow, base: 9.5, phase: 0.4 });

  const gateDoors = new THREE.Group();
  gateDoors.name = 'village-gate-hinged-panels';
  gateDoors.position.set(0, 0, -1.35);
  scene.add(gateDoors);
  const gateLeaves = [
    createDoor({
      parent: gateDoors,
      id: 'village-gate-left',
      position: [-0.71, 0, 0],
      width: 1.42,
      height: 1.88,
      thickness: 0.07,
      swingDirection: 1,
      hinge: 'left',
      material: wattleMat,
      handleMaterial: rustedIron,
      colliders,
      occluders,
    }),
    createDoor({
      parent: gateDoors,
      id: 'village-gate-right',
      position: [0.71, 0, 0],
      width: 1.42,
      height: 1.88,
      thickness: 0.07,
      swingDirection: -1,
      hinge: 'right',
      material: wattleMat,
      handleMaterial: rustedIron,
      colliders,
      occluders,
    }),
  ];
  doorRuntimes['village-gate'] = {
    group: gateDoors,
    leaf: gateLeaves[0]!.leaf,
    collider: gateLeaves[0]!.collider,
    update(open, peeking, dt) {
      for (const leaf of gateLeaves) leaf.update(open, peeking, dt);
    },
    dispose() {
      for (const leaf of gateLeaves) leaf.dispose();
    },
  };
  const addDoorTarget = (id: DoorId, label: string, object: THREE.Object3D, position: THREE.Vector3, reach: number) => {
    const target: InteractionTarget = { id, label, actions: ['open'], object, position, reach };
    targets.push(target);
    doorTargets[id] = target;
    return target;
  };
  addDoorTarget('village-gate', 'Cổng phên tre đầu xóm', gateDoors, new THREE.Vector3(0, 1, -1.35), 2.45);

  const cart = new THREE.Group();
  cart.name = 'broken-wooden-cart';
  cart.position.set(-1.04, 0, 0.94);
  cart.rotation.set(0.05, -0.16, -0.07);
  scene.add(cart);
  box('cart-bed-frame', [0.84, 0.09, 1.34], [0, 0.52, 0.08], wood, cart);
  for (let plank = 0; plank < 4; plank++) {
    box(
      `cart-bed-plank-${plank}`,
      [0.18, 0.035, 1.28],
      [-0.285 + plank * 0.19, 0.575, 0.08],
      plank % 2 ? woodLight : wood,
      cart,
    );
  }
  for (const side of [-1, 1]) {
    box(`cart-side-rail-${side}`, [0.055, 0.24, 1.26], [side * 0.41, 0.69, 0.08], wattleMat, cart);
    clampSegment(
      new THREE.Vector3(side * 0.36, 0.51, -0.52),
      new THREE.Vector3(side * 0.29, 0.16, -1.28),
      0.032,
      0.04,
      bambooDry,
      `cart-pull-shaft-${side}`,
      cart,
      own,
      true,
      occluders,
    );
  }
  box('cart-pull-crossbar', [0.66, 0.05, 0.05], [0, 0.17, -1.26], woodLight, cart);

  const wheelRimGeo = own(new THREE.TorusGeometry(0.36, 0.042, 6, 14));
  const leftWheel = new THREE.Group();
  leftWheel.name = 'cart-wooden-wheel-left';
  leftWheel.position.set(-0.48, 0.38, 0.12);
  cart.add(leftWheel);
  const leftRim = mesh('cart-wheel-rim-left', wheelRimGeo, wood, leftWheel);
  leftRim.rotation.y = H / 2;
  const leftHub = cylinder('cart-wheel-hub-left', 0.075, 0.075, 0.14, [0, 0, 0], rustedIron, leftWheel, 8);
  leftHub.rotation.z = H / 2;
  for (let spoke = 0; spoke < 6; spoke++) {
    const sp = box(`cart-wheel-spoke-left-${spoke}`, [0.03, 0.68, 0.035], [0, 0, 0], woodLight, leftWheel);
    sp.rotation.x = (spoke / 6) * H;
  }

  const fallenWheel = new THREE.Group();
  fallenWheel.name = 'cart-broken-wheel-right';
  fallenWheel.position.set(0.62, 0.08, 0.22);
  fallenWheel.rotation.set(0.12, 0.3, 1.38);
  cart.add(fallenWheel);
  const rightRim = mesh('cart-wheel-rim-right', wheelRimGeo, wood, fallenWheel);
  rightRim.rotation.y = H / 2;
  for (let spoke = 0; spoke < 4; spoke++) {
    const sp = box(`cart-wheel-spoke-right-${spoke}`, [0.03, 0.64, 0.035], [0, 0, 0], woodLight, fallenWheel);
    sp.rotation.x = (spoke / 4) * H;
  }

  const basket = cylinder('cart-woven-bamboo-basket', 0.26, 0.19, 0.32, [0.14, 0.74, 0.38], wattleMat, cart, 9);
  basket.rotation.z = -0.14;
  const strawBundle = cylinder('cart-straw-sheaf', 0.16, 0.19, 0.56, [-0.16, 0.72, 0.34], thatchDry, cart, 7);
  strawBundle.rotation.x = H / 2 - 0.2;
  strawBundle.rotation.z = 0.28;

  const note = mesh('map-note', own(new THREE.BoxGeometry(0.33, 0.24, 0.014)), parchment, cart);
  note.position.set(-0.08, 0.61, -0.26);
  note.rotation.set(-H / 2 + 0.06, 0.12, -0.09);
  for (let mark = 0; mark < 3; mark++) {
    const line = box(`map-note-handwriting-${mark}`, [0.2 - mark * 0.03, 0.006, 0.008], [-0.08, 0.621, -0.31 + mark * 0.055], ink, cart);
    line.rotation.y = 0.12;
  }
  const mapPosition = new THREE.Vector3();
  note.updateWorldMatrix(true, false);
  note.getWorldPosition(mapPosition);
  targets.push({
    id: 'map-note',
    label: 'Tờ họa đồ giấy dó ố vàng',
    actions: ['inspect'],
    object: note,
    position: mapPosition,
    reach: 2.2,
  });
  cart.updateWorldMatrix(true, true);
  colliders.push(new THREE.Box3().setFromObject(cart));

  const house = new THREE.Group();
  house.name = 'village-house';
  house.position.set(3.8, 0, -7.7);
  scene.add(house);
  const wallHeight = 2.18;
  const wallWidth = 5.8;
  const houseDepth = 4.8;
  const houseFrontZ = 2.4;
  const houseBackZ = -2.4;
  const doorWidth = 1.08;
  const doorHeight = 1.84;
  const leftWidth = (wallWidth - doorWidth) / 2;

  box('house-earthen-mound-plinth', [wallWidth + 0.46, 0.22, houseDepth + 0.46], [0, 0.09, 0], mossyBase, house, true);
  box('house-front-wall-left', [leftWidth, wallHeight, 0.22], [-doorWidth / 2 - leftWidth / 2, wallHeight / 2 + 0.12, houseFrontZ], mudWall, house, true);
  box('house-front-wall-right', [leftWidth, wallHeight, 0.22], [doorWidth / 2 + leftWidth / 2, wallHeight / 2 + 0.12, houseFrontZ], mudWall, house, true);
  box('house-front-wall-lintel', [doorWidth, wallHeight - doorHeight, 0.22], [0, (doorHeight + wallHeight) / 2 + 0.12, houseFrontZ], mudWallDark, house, true);
  box('house-back-wall', [wallWidth, wallHeight, 0.22], [0, wallHeight / 2 + 0.12, houseBackZ], mudWallDark, house, true);
  for (const side of [-1, 1]) {
    box(`house-side-wall-${side}`, [0.22, wallHeight, houseDepth], [side * (wallWidth / 2 - 0.11), wallHeight / 2 + 0.12, 0], mudWall, house, true);
  }

  box('house-exposed-wattle-left', [0.88, 0.56, 0.03], [-1.72, 0.78, houseFrontZ + 0.105], wattleMat, house);
  box('house-exposed-wattle-right', [0.74, 0.48, 0.03], [1.56, 0.64, houseFrontZ + 0.105], wattleMat, house);
  box('house-damp-stain-left', [leftWidth - 0.1, 0.34, 0.025], [-doorWidth / 2 - leftWidth / 2, 0.32, houseFrontZ + 0.102], mossyBase, house);
  box('house-damp-stain-right', [leftWidth - 0.1, 0.34, 0.025], [doorWidth / 2 + leftWidth / 2, 0.32, houseFrontZ + 0.102], mossyBase, house);

  const porch = new THREE.Group();
  porch.name = 'house-front-porch';
  porch.position.set(0, 0, houseFrontZ + 0.68);
  house.add(porch);
  box('house-porch-rammed-earth-step', [4.2, 0.16, 1.42], [0, 0.08, 0], packedEarth, porch, true);
  for (let cobble = 0; cobble < 9; cobble++) {
    cylinder(
      `house-porch-curb-stone-${cobble}`,
      0.16,
      0.2,
      0.17,
      [-1.84 + cobble * 0.46, 0.085, 0.68],
      mossyBase,
      porch,
      6,
    );
  }
  for (const side of [-1, 1]) {
    const post = cylinder(`house-porch-post-${side}`, 0.075, 0.095, 1.98, [side * 1.66, 1.09, 0.14], wood, porch, 7, true);
    post.rotation.z = side * 0.022;
    cylinder(`house-porch-foot-stone-${side}`, 0.15, 0.18, 0.14, [side * 1.66, 0.18, 0.14], sootStone, porch, 6);
  }
  box('house-porch-bamboo-purlin', [3.78, 0.095, 0.1], [0, 2.02, 0.14], bambooDry, porch);
  const porchThatch = box('house-porch-thatch-canopy', [4.45, 0.22, 1.58], [0, 2.16, 0.02], thatchDark, porch);
  porchThatch.rotation.x = 0.21;
  for (let tuft = 0; tuft < 14; tuft++) {
    const fringe = box(
      `house-porch-thatch-fringe-${tuft}`,
      [0.29, 0.09, 0.34],
      [-1.95 + tuft * 0.3, 1.97 - (tuft % 3) * 0.02, 0.78],
      tuft % 2 ? thatchMain : thatchDry,
      porch,
    );
    fringe.rotation.x = 0.34;
    fringe.rotation.z = ((tuft % 3) - 1) * 0.05;
  }

  for (const side of [-1, 1]) {
    cylinder(`house-front-structural-post-${side}`, 0.085, 0.105, wallHeight + 0.08, [side * (doorWidth / 2 + leftWidth - 0.06), wallHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house, 7);
    cylinder(`house-door-post-${side}`, 0.065, 0.08, wallHeight, [side * (doorWidth / 2 + 0.05), wallHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house, 7);
  }
  box('house-front-structural-beam', [wallWidth - 0.12, 0.12, 0.14], [0, wallHeight + 0.14, houseFrontZ + 0.05], wood, house);
  box('house-front-door-frame-left', [0.09, doorHeight, 0.18], [-doorWidth / 2 - 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-right', [0.09, doorHeight, 0.18], [doorWidth / 2 + 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-header', [doorWidth + 0.22, 0.11, 0.2], [0, doorHeight + 0.17, houseFrontZ + 0.06], wood, house);
  box('house-front-door-threshold', [doorWidth + 0.14, 0.12, 0.22], [0, 0.18, houseFrontZ + 0.06], wood, house);
  const frontDoor = createDoor({
    parent: house,
    id: 'house-front',
    position: [0, 0.18, houseFrontZ + 0.09],
    width: doorWidth - 0.1,
    height: doorHeight - 0.12,
    thickness: 0.08,
    swingDirection: -1,
    hinge: 'left',
    material: woodLight,
    handleMaterial: rustedIron,
    colliders,
    occluders,
  });
  doorRuntimes['house-front'] = frontDoor;
  house.updateWorldMatrix(true, false);
  addDoorTarget(
    'house-front',
    'Cửa gỗ trước nhà',
    frontDoor.group,
    house.localToWorld(new THREE.Vector3(0, 1.04, houseFrontZ + 0.02)),
    2.25,
  );

  const interiorPartitionZ = -0.62;
  const interiorDoorWidth = 0.98;
  const interiorLeftWidth = (wallWidth - interiorDoorWidth) / 2;
  box('house-interior-partition-left', [interiorLeftWidth, 1.86, 0.16], [-interiorDoorWidth / 2 - interiorLeftWidth / 2, 1.02, interiorPartitionZ], mudWallDark, house, true);
  box('house-interior-partition-right', [interiorLeftWidth, 1.86, 0.16], [interiorDoorWidth / 2 + interiorLeftWidth / 2, 1.02, interiorPartitionZ], mudWallDark, house, true);
  box('house-interior-partition-lintel', [interiorDoorWidth, 0.46, 0.16], [0, 1.72, interiorPartitionZ], mudWallDark, house, true);
  const innerDoor = createDoor({
    parent: house,
    id: 'inner-room',
    position: [0, 0.12, interiorPartitionZ],
    width: interiorDoorWidth - 0.08,
    height: 1.58,
    thickness: 0.07,
    swingDirection: 1,
    hinge: 'right',
    material: wood,
    handleMaterial: rustedIron,
    colliders,
    occluders,
  });
  doorRuntimes['inner-room'] = innerDoor;
  house.updateWorldMatrix(true, false);
  addDoorTarget(
    'inner-room',
    'Cửa ngăn phòng trong',
    innerDoor.group,
    house.localToWorld(new THREE.Vector3(0, 0.92, interiorPartitionZ + 0.05)),
    2.15,
  );

  for (const side of [-1, 1]) {
    const windowX = side * 1.98;
    box(`house-front-window-opening-${side}`, [0.74, 0.72, 0.06], [windowX, 1.34, houseFrontZ + 0.11], sootStone, house);
    for (let bar = 0; bar < 5; bar++) {
      cylinder(`house-front-window-bamboo-bar-${side}-${bar}`, 0.014, 0.016, 0.68, [windowX - 0.24 + bar * 0.12, 1.34, houseFrontZ + 0.13], bamboo, house, 5);
    }
    const shutter = box(`house-front-bamboo-shutter-${side}`, [0.78, 0.74, 0.04], [windowX, 1.56, houseFrontZ + 0.28], wattleMat, house);
    shutter.rotation.x = -0.48;
    clampSegment(
      new THREE.Vector3(windowX + side * 0.24, 1.02, houseFrontZ + 0.13),
      new THREE.Vector3(windowX + side * 0.24, 1.42, houseFrontZ + 0.42),
      0.015,
      0.018,
      bambooDry,
      `house-window-prop-stick-${side}`,
      house,
      own,
      false,
    );
  }

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-houseDepth / 2, 0);
  gableShape.lineTo(houseDepth / 2, 0);
  gableShape.lineTo(0, 1.26);
  gableShape.closePath();
  const gableGeometry = own(new THREE.ShapeGeometry(gableShape));
  const frontGable = mesh('house-front-gable-fill', gableGeometry, wattleMat, house);
  frontGable.rotation.y = -H / 2;
  frontGable.position.set(-wallWidth / 2 - 0.02, wallHeight + 0.12, 0);
  const backGable = mesh('house-back-gable-fill', gableGeometry, wattleMat, house);
  backGable.rotation.y = H / 2;
  backGable.position.set(wallWidth / 2 + 0.02, wallHeight + 0.12, 0);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'house-thatch-roof';
  house.add(roofGroup);
  const slopeAngle = 0.54;
  const ridgeY = 3.62;
  const roofSpanX = 6.65;
  for (const side of [-1, 1]) {
    const baseDeck = box(`house-thatch-base-${side}`, [roofSpanX, 0.26, 3.55], [0, 2.74, side * 1.46], thatchDark, roofGroup);
    baseDeck.rotation.x = side * slopeAngle;
    for (let tier = 0; tier < 7; tier++) {
      const along = 0.28 + tier * 0.52;
      const z = side * Math.cos(slopeAngle) * along;
      const y = ridgeY - Math.sin(slopeAngle) * along + 0.08;
      const mat = tier === 0 ? thatchDark : tier % 2 ? thatchDry : thatchMain;
      for (let seg = 0; seg < 8; seg++) {
        const x = -roofSpanX / 2 + (seg + 0.5) * (roofSpanX / 8);
        const jitterY = (((tier + seg) % 3) - 1) * 0.024;
        const jitterZ = (((tier * 3 + seg) % 3) - 1) * 0.02;
        const bundle = box(
          `house-thatch-layer-${side}-${tier}-${seg}`,
          [roofSpanX / 8 + 0.09, 0.19 + (tier >= 5 ? 0.05 : 0), 0.78],
          [x, y + jitterY, z + jitterZ],
          mat,
          roofGroup,
        );
        bundle.rotation.x = side * (slopeAngle + (((seg + tier) % 3) - 1) * 0.03);
        bundle.rotation.z = (((seg * 5 + tier) % 3) - 1) * 0.025;
      }
    }
    for (let eaveIdx = 0; eaveIdx < 15; eaveIdx++) {
      const x = -roofSpanX / 2 + 0.24 + eaveIdx * 0.44;
      const eaveTuft = box(
        `house-thatch-eave-tuft-${side}-${eaveIdx}`,
        [0.36, 0.1, 0.46],
        [x, 1.78 - (eaveIdx % 3) * 0.03, side * 3.18],
        eaveIdx % 3 === 0 ? thatchDark : thatchDry,
        roofGroup,
      );
      eaveTuft.rotation.x = side * (slopeAngle + 0.16);
      eaveTuft.rotation.z = ((eaveIdx % 3) - 1) * 0.06;
    }
    for (let binder = 0; binder < 5; binder++) {
      const x = -2.4 + binder * 1.2;
      clampSegment(
        new THREE.Vector3(x, ridgeY + 0.18, side * 0.1),
        new THREE.Vector3(x + (binder % 2 ? 0.18 : -0.18), 1.88, side * 3.08),
        0.032,
        0.04,
        bambooDry,
        `house-thatch-hold-pole-${side}-${binder}`,
        roofGroup,
        own,
        false,
      );
    }
    const crossPole = box(`house-thatch-cross-pole-${side}`, [roofSpanX - 0.3, 0.055, 0.055], [0, 2.38, side * 2.32], bambooDry, roofGroup);
    crossPole.rotation.x = side * slopeAngle;
  }
  for (const endSide of [-1, 1]) {
    const hip = mesh(`house-thatch-hip-end-${endSide}`, own(new THREE.ConeGeometry(2.15, 1.55, 4)), thatchMain, roofGroup);
    hip.position.set(endSide * (wallWidth / 2 - 0.18), 2.68, 0);
    hip.scale.set(0.62, 1, 1.48);
    hip.rotation.y = H / 4;
    hip.rotation.z = -endSide * 0.28;
  }
  const ridgeBundle = cylinder('house-thatch-ridge-bundle', 0.22, 0.24, roofSpanX - 1.1, [0, ridgeY + 0.12, 0], thatchDry, roofGroup, 9);
  ridgeBundle.rotation.z = H / 2;
  for (let tie = 0; tie < 6; tie++) {
    const x = -2.25 + tie * 0.9;
    clampSegment(
      new THREE.Vector3(x, ridgeY + 0.34, -0.28),
      new THREE.Vector3(x, ridgeY - 0.06, 0.34),
      0.025,
      0.028,
      bambooDry,
      `house-ridge-cross-pin-${tie}`,
      roofGroup,
      own,
      false,
    );
    clampSegment(
      new THREE.Vector3(x + 0.04, ridgeY + 0.34, 0.28),
      new THREE.Vector3(x + 0.04, ridgeY - 0.06, -0.34),
      0.025,
      0.028,
      bambooDry,
      `house-ridge-cross-pin-b-${tie}`,
      roofGroup,
      own,
      false,
    );
  }
  box('house-eave-fascia-front', [6.1, 0.11, 0.12], [0, 2.02, houseFrontZ + 0.62], bamboo, house);
  box('house-eave-fascia-back', [6.1, 0.11, 0.12], [0, 2.02, houseBackZ - 0.62], bamboo, house);

  const porchLamp = buildOilLantern('house-porch-oil-lantern', [0.62, 1.78, houseFrontZ + 0.34], house);
  const porchLight = new THREE.PointLight(0xff9c3f, 12.5, 7.5, 2);
  porchLight.name = 'house-porch-oil-lantern-glow';
  porchLamp.add(porchLight);
  lanternLights.push({ light: porchLight, base: 12.5, phase: 1.9 });

  const jarProfile = [
    new THREE.Vector2(0.13, 0.01),
    new THREE.Vector2(0.22, 0.05),
    new THREE.Vector2(0.28, 0.16),
    new THREE.Vector2(0.3, 0.31),
    new THREE.Vector2(0.26, 0.46),
    new THREE.Vector2(0.19, 0.57),
    new THREE.Vector2(0.15, 0.63),
    new THREE.Vector2(0.175, 0.67),
    new THREE.Vector2(0.14, 0.68),
  ];
  const jar = mesh('house-clay-water-jar', own(new THREE.LatheGeometry(jarProfile, 12)), clayJar, house);
  jar.position.set(-1.52, 0.16, houseFrontZ + 0.72);
  const jarWater = mesh('house-water-jar-water', own(new THREE.CircleGeometry(0.13, 10)), waterMaterial, house, false);
  jarWater.rotation.x = -H / 2;
  jarWater.position.set(-1.52, 0.76, houseFrontZ + 0.72);
  const ladleCup = mesh('house-coconut-ladle', own(new THREE.SphereGeometry(0.075, 8, 6, 0, H * 2, 0, H * 0.6)), wood, house);
  ladleCup.position.set(-1.42, 0.84, houseFrontZ + 0.72);
  ladleCup.rotation.z = 0.4;
  clampSegment(
    new THREE.Vector3(-1.42, 0.85, houseFrontZ + 0.72),
    new THREE.Vector3(-1.12, 0.96, houseFrontZ + 0.82),
    0.01,
    0.012,
    bambooDry,
    'house-coconut-ladle-handle',
    house,
    own,
    false,
  );

  const cot = new THREE.Group();
  cot.name = 'house-bamboo-cot';
  cot.position.set(1.26, 0.16, houseFrontZ + 0.64);
  cot.rotation.y = -0.04;
  house.add(cot);
  for (let slat = 0; slat < 6; slat++) {
    box(`house-cot-slat-${slat}`, [1.14, 0.032, 0.075], [0, 0.34, -0.2 + slat * 0.082], bambooDry, cot);
  }
  for (const lx of [-0.48, 0.48]) {
    for (const lz of [-0.2, 0.2]) {
      cylinder(`house-cot-leg-${lx}-${lz}`, 0.035, 0.04, 0.34, [lx, 0.17, lz], bamboo, cot, 6);
    }
  }

  const firewood = new THREE.Group();
  firewood.name = 'house-firewood-stack';
  firewood.position.set(-2.35, 0.16, houseFrontZ + 0.34);
  house.add(firewood);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const log = cylinder(
        `house-firewood-log-${row}-${col}`,
        0.045,
        0.052,
        0.58,
        [-0.18 + col * 0.11 + row * 0.055, 0.05 + row * 0.085, 0],
        (row + col) % 2 ? wood : woodLight,
        firewood,
        6,
      );
      log.rotation.z = H / 2;
      log.rotation.y = 0.08 * ((col % 2) - 0.5);
    }
  }

  const marker = new THREE.Group();
  marker.name = 'route-marker-well';
  marker.position.set(0.25, 0, -10.0);
  scene.add(marker);
  const markerPost = cylinder('route-marker-well-post', 0.055, 0.085, 1.65, [0, 0.83, 0], bambooDry, marker, 7, true);
  markerPost.rotation.z = 0.04;
  box('route-marker-well-crossbar', [0.84, 0.065, 0.065], [0, 1.48, 0.02], bamboo, marker);
  const clothShape = new THREE.Shape();
  clothShape.moveTo(-0.075, 0.24);
  clothShape.lineTo(0.075, 0.24);
  clothShape.lineTo(0.068, -0.17);
  clothShape.lineTo(0.015, -0.27);
  clothShape.lineTo(-0.028, -0.18);
  clothShape.lineTo(-0.075, -0.24);
  clothShape.closePath();
  const clothGeometry = own(new THREE.ShapeGeometry(clothShape));
  for (const [side, material, name] of [
    [-1, fadedRedCloth, 'red'],
    [1, fadedIndigoCloth, 'indigo'],
  ] as const) {
    const strip = mesh(`route-marker-cloth-strip-${name}`, clothGeometry, material, marker);
    strip.position.set(side * 0.2, 1.23, 0.09);
    strip.rotation.z = side * 0.055;
    const knot = mesh(`route-marker-cloth-knot-${name}`, own(new THREE.SphereGeometry(0.045, 6, 5)), material, marker);
    knot.position.set(side * 0.2, 1.46, 0.11);
  }
  const markerLantern = new THREE.Group();
  markerLantern.name = 'route-marker-oil-lantern';
  markerLantern.position.set(0, 0.96, 0.17);
  marker.add(markerLantern);
  const oilLantern = buildOilLantern('route-marker-oil-lantern', [0, 0, 0], markerLantern);
  const markerGlow = new THREE.PointLight(0xff9b3d, 8.5, 6, 2);
  markerGlow.name = 'route-marker-oil-lantern-glow';
  oilLantern.add(markerGlow);
  lanternLights.push({ light: markerGlow, base: 8.5, phase: 3.1 });
  for (const side of [-1, 1]) {
    cylinder(`route-marker-well-stone-${side}`, 0.22, 0.27, 0.18, [side * 0.64, 0.09, 0.18], mossyBase, marker, 7);
  }

  const pond = new THREE.Group();
  pond.name = 'pond-side-verge';
  pond.position.set(-7.4, 0, -10.2);
  scene.add(pond);
  const bank = box('pond-earth-bank', [5.7, 0.2, 5.0], [0, -0.02, 0], packedEarth, pond);
  bank.rotation.y = -0.12;
  const water = mesh('pond-water', own(new THREE.PlaneGeometry(3.65, 2.9)), waterMaterial, pond, false);
  water.rotation.x = -H / 2;
  water.rotation.z = 0.08;
  water.position.set(0.15, 0.09, -0.1);
  for (let reed = 0; reed < 14; reed++) {
    const a = (reed / 14) * H * 2;
    const x = Math.cos(a) * (2.02 + (reed % 3) * 0.11);
    const z = Math.sin(a) * (1.65 + (reed % 2) * 0.18);
    const stem = cylinder(`pond-reed-${reed}`, 0.022, 0.04, 0.62 + (reed % 4) * 0.1, [x, 0.31, z], reedMaterial, pond, 5);
    stem.rotation.z = Math.sin(a) * -0.19;
  }
  for (let lily = 0; lily < 4; lily++) {
    const pad = mesh(`pond-lily-pad-${lily}`, own(new THREE.CircleGeometry(0.25 + lily * 0.018, 7)), foliageLight, pond, false);
    pad.rotation.x = -H / 2;
    pad.position.set(-0.75 + lily * 0.48, 0.12, -0.48 + (lily % 2) * 0.62);
  }

  function haystack(name: string, x: number, z: number) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, 0, z);
    scene.add(group);
    cylinder(`${name}-pole`, 0.055, 0.07, 2.45, [0, 1.22, 0], bambooDry, group, 6, true);
    cylinder(`${name}-lower`, 0.92, 0.78, 0.95, [0, 0.48, 0], thatchDark, group, 10, true);
    cylinder(`${name}-middle`, 0.72, 0.95, 0.88, [0, 1.22, 0], thatchMain, group, 10);
    const cap = mesh(`${name}-cap`, own(new THREE.ConeGeometry(0.76, 0.78, 10)), thatchDry, group);
    cap.position.set(0, 1.92, 0);
    return group;
  }
  haystack('yard-old-haystack', 8.1, -6.2);

  function tree(name: string, x: number, z: number, height: number, broad = false) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, 0, z);
    scene.add(group);
    cylinder(`${name}-trunk`, 0.16, 0.29, height * 0.58, [0, height * 0.29, 0], wood, group, 7, true);
    const crown = new THREE.Group();
    crown.name = `${name}-leaf-crown`;
    crown.position.y = height * 0.55;
    group.add(crown);
    const crownGeo = own(new THREE.IcosahedronGeometry(broad ? 1.15 : 0.91, 1));
    for (let puff = 0; puff < 5; puff++) {
      const angle = (puff / 5) * H * 2;
      const leaf = mesh(`${name}-canopy-${puff}`, crownGeo, puff % 2 ? foliageLight : foliage, crown);
      leaf.position.set(Math.cos(angle) * 0.47, (puff % 2) * 0.25, Math.sin(angle) * 0.42);
      leaf.scale.set(broad ? 1.0 : 0.84, 0.7, broad ? 0.82 : 0.76);
    }
    return group;
  }

  const bananaLeafShape = new THREE.Shape();
  bananaLeafShape.moveTo(0, 0);
  bananaLeafShape.bezierCurveTo(0.34, 0.2, 1.0, 0.14, 1.48, 0);
  bananaLeafShape.bezierCurveTo(1.0, -0.14, 0.34, -0.2, 0, 0);
  const bananaLeafGeometry = own(new THREE.ShapeGeometry(bananaLeafShape, 6));
  function bananaPlant(name: string, x: number, z: number, height: number) {
    const plant = new THREE.Group();
    plant.name = name;
    plant.position.set(x, 0, z);
    scene.add(plant);
    cylinder(`${name}-trunk`, 0.14, 0.22, height * 0.72, [0, height * 0.36, 0], foliageLight, plant, 8);
    for (let leaf = 0; leaf < 8; leaf++) {
      const blade = mesh(`${name}-blade-${leaf}`, bananaLeafGeometry, leaf % 2 ? foliageLight : bananaLeaf, plant, false);
      blade.position.set(0, height * 0.68 + (leaf % 3) * 0.045, 0);
      blade.rotation.y = (leaf / 8) * H * 2;
      blade.rotation.z = -0.12 - (leaf % 3) * 0.1;
      blade.scale.setScalar(0.82 + (leaf % 3) * 0.1);
    }
    return plant;
  }

  for (let stone = 0; stone < 5; stone++) {
    const step = cylinder(
      `house-yard-stepping-stone-${stone}`,
      0.22,
      0.28,
      0.08,
      [2.32 + stone * 0.27, 0.035, -2.7 - stone * 0.68],
      mossyBase,
      scene,
      7,
    );
    step.rotation.y = stone * 0.18;
  }

  tree('pond-banyan-silhouette', -10.5, -12.7, 5.2, true);
  tree('lane-left-fruit-tree', -4.4, -6.4, 4.2, true);
  tree('lane-right-fruit-tree', 9.4, -9.8, 4.5, true);
  tree('distant-bamboo-shadow', -5.5, -18.3, 5.6);
  bananaPlant('banana-by-house', 7.4, -9.5, 3.1);
  bananaPlant('banana-by-pond', -5.5, -9.4, 2.7);

  for (let distant = 0; distant < 3; distant++) {
    const x = distant === 1 ? -9.8 : 9.8 + distant * 0.8;
    const z = -18.8 - distant * 2.3;
    const hut = new THREE.Group();
    hut.name = `distant-village-hut-${distant}`;
    hut.position.set(x, 0, z);
    hut.rotation.y = (distant - 1) * 0.22;
    scene.add(hut);
    box(`distant-village-hut-wall-${distant}`, [3.6, 1.55, 2.8], [0, 0.78, 0], mudWallDark, hut);
    const lowerCap = mesh(`distant-village-hut-thatch-lower-${distant}`, own(new THREE.ConeGeometry(2.85, 0.95, 4)), thatchDark, hut);
    lowerCap.position.set(0, 1.78, 0);
    lowerCap.rotation.y = H / 4;
    const upperCap = mesh(`distant-village-hut-thatch-upper-${distant}`, own(new THREE.ConeGeometry(2.15, 0.85, 4)), thatchMain, hut);
    upperCap.position.set(0, 2.22, 0);
    upperCap.rotation.y = H / 4;
  }

  function update(_dt: number, context?: WorldContext) {
    if (disposed) return;
    const t = context?.time ?? 0;
    for (const id of ['village-gate', 'house-front', 'inner-room'] as const) {
      const runtime = doorRuntimes[id];
      if (!runtime) continue;
      runtime.update(Boolean(context?.state?.doors?.[id]?.open), context?.peekingDoorId === id, _dt);
      const target = doorTargets[id];
      if (target) target.actions = context?.state?.doors?.[id]?.open ? ['close'] : ['open'];
    }
    for (const item of lanternLights) {
      item.light.intensity = item.base + Math.sin(t * 6.3 + item.phase) * 0.45 + Math.sin(t * 13.7 + item.phase * 1.7) * 0.22;
    }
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
      for (const door of Object.values(doorRuntimes)) door?.dispose();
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

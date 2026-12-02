import * as THREE from 'three';
import type { DoorId, DoorState, GameWorld, InteractionTarget, WorldContext } from '../contracts';
import { createCutscenePresenter } from './cutscenes';
import { createDoor, type DoorRuntime } from './doors';
import type { LevelContext, LevelPalette, LevelZone } from './levels';
import {
  CAMPAIGN_LEVELS_ROOT_NAME,
  HAMLET_GROUND_TOP_Y,
  LEVEL_BUILDERS,
  LEVEL_ZONES,
  buildLevelApron,
  levelZoneRect,
  type GroundRect,
} from './levels';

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
  scene.background = new THREE.Color(0x040302);
  scene.fog = new THREE.FogExp2(0x080604, 0.028);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const boxGeometries = new Map<string, THREE.BoxGeometry>();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const targets: InteractionTarget[] = [];
  const doorRuntimes: Partial<Record<DoorId, DoorRuntime>> = {};
  const doorTargets: Partial<Record<DoorId, InteractionTarget>> = {};
  const lanternLights: Array<{ light: THREE.PointLight; base: number; phase: number; flicker?: 'erratic' }> = [];
  const candleFlames: Array<{ flame: THREE.Mesh; core: THREE.Mesh; halo: THREE.Mesh; phase: number }> = [];
  const incenseEmbers: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const incenseSmoke: Array<{ mesh: THREE.Mesh; phase: number; speed: number; baseX: number; baseZ: number }> = [];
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

  const toonSteps = new Uint8Array([85, 165, 240]);
  const toonRamp = new THREE.DataTexture(toonSteps, toonSteps.length, 1, THREE.RedFormat);
  toonRamp.minFilter = THREE.NearestFilter;
  toonRamp.magFilter = THREE.NearestFilter;
  toonRamp.needsUpdate = true;
  textures.add(toonRamp);

  function matte(color: number, options: THREE.MeshStandardMaterialParameters = {}) {
    const { roughness: _r, metalness: _m, ...toonOptions } = options;
    const material = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, ...toonOptions });
    materials.add(material);
    return material;
  }

  function surfaceTexture(
    name: string,
    size: number,
    pattern: 'daub' | 'thatch' | 'wattle' | 'timber' | 'earth' | 'concrete',
    repeat: [number, number],
  ) {
    const pixels = new Uint8Array(size * size * 4);
    let seed = name.split('').reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, 2166136261);
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const concreteLayers = pattern === 'concrete'
      ? [3, 6, 12].map(cells => ({ cells, values: Array.from({ length: cells * cells }, random) }))
      : [];
    const period = size - 1;
    const wrap = (value: number, length: number) => ((value % length) + length) % length;
    const concreteNoise = (x: number, y: number) => {
      let total = 0;
      for (let octave = 0; octave < concreteLayers.length; octave++) {
        const { cells, values } = concreteLayers[octave];
        const u = wrap(x / period * cells, cells);
        const v = wrap(y / period * cells, cells);
        const ix = Math.floor(u);
        const iy = Math.floor(v);
        const tx = u - ix;
        const ty = v - iy;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const at = (dx: number, dy: number) => values[wrap(iy + dy, cells) * cells + wrap(ix + dx, cells)];
        total += THREE.MathUtils.lerp(THREE.MathUtils.lerp(at(0, 0), at(1, 0), sx), THREE.MathUtils.lerp(at(0, 1), at(1, 1), sx), sy) * 0.5 ** octave;
      }
      return total / 1.75;
    };
    const cracks = pattern === 'concrete' ? new Float32Array(size * size) : undefined;
    const wetStreaks = pattern === 'concrete'
      ? Array.from({ length: 3 }, () => ({ x: random() * period, y: random() * period, width: size * (0.012 + random() * 0.018) }))
      : [];
    if (cracks) {
      const mark = (x: number, y: number) => {
        const px = wrap(Math.round(x), period);
        const py = wrap(Math.round(y), period);
        cracks[py * size + px] = 1;
      };
      const walk = (startX: number, startY: number, initialAngle: number, steps: number, branch: boolean) => {
        let x = startX;
        let y = startY;
        let angle = initialAngle;
        for (let step = 0; step < steps; step++) {
          angle += (random() - 0.5) * 0.9;
          const length = size * (0.018 + random() * 0.026);
          const dx = Math.cos(angle) * length;
          const dy = Math.sin(angle) * length;
          const samples = Math.ceil(length * 2);
          for (let sample = 0; sample <= samples; sample++) mark(x + dx * sample / samples, y + dy * sample / samples);
          x += dx;
          y += dy;
          if (branch && (step === 5 || step === 10)) walk(x, y, angle + (random() > 0.5 ? 0.8 : -0.8), 5, false);
        }
      };
      for (let line = 0; line < 2; line++) walk(random() * period, random() * period, 0.8 + random() * 1.5, 17, true);
    }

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
        } else if (pattern === 'concrete') {
          const noise = concreteNoise(x, y);
          const mold = THREE.MathUtils.smoothstep(noise, 0.38, 0.7);
          let wet = 0;
          for (const streak of wetStreaks) {
            const offset = (concreteNoise(x + 17, y + 31) - 0.5) * size * 0.06;
            const distance = Math.abs(wrap(x - streak.x - offset + period / 2, period) - period / 2);
            const vertical = Math.abs(wrap(y - streak.y + period / 2, period) - period / 2) / period;
            wet += Math.exp(-((distance / streak.width) ** 2)) * THREE.MathUtils.smoothstep(0.38 - vertical, 0, 0.25);
          }
          const v = 199 + (noise - 0.5) * 30 + grain * 0.12 - mold * 91 - wet * 22 - cracks![wrap(y, period) * size + wrap(x, period)] * 48;
          r = v * 0.96;
          g = v * 0.94;
          b = v * 0.88 - mold * 3;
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

    if (pattern === 'concrete') {
      for (let index = 0; index < size; index++) {
        for (let channel = 0; channel < 4; channel++) {
          pixels[(index * size + period) * 4 + channel] = pixels[index * size * 4 + channel];
          pixels[(period * size + index) * 4 + channel] = pixels[index * 4 + channel];
        }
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

  const ground = matte(0x11110f, { map: surfaceTexture('village-ground', 64, 'earth', [6, 6]) });
  const lane = matte(0x1c1915, { map: surfaceTexture('mud-earth-lane', 96, 'earth', [5, 9]) });
  const packedEarth = matte(0x28241e, { map: surfaceTexture('packed-earth-verge', 64, 'earth', [4, 4]) });
  const mudWall = matte(0x887255, { map: surfaceTexture('mud-straw-daub', 128, 'daub', [2, 1]) });
  const mudWallDark = matte(0x63513c, { map: surfaceTexture('mud-straw-damp', 96, 'daub', [2, 1]) });
  const mossyBase = matte(0x423e2e, { map: surfaceTexture('moss-earth-plinth', 64, 'earth', [3, 1]) });
  const concreteWall = matte(0x9b9487, { map: surfaceTexture('aged-moldy-concrete', 256, 'concrete', [1, 1]) });
  const concreteDark = matte(0x5d5950, { map: surfaceTexture('damp-moldy-concrete', 256, 'concrete', [1, 1]) });
  const concreteMold = matte(0x3a3731, { map: surfaceTexture('moss-stained-concrete', 128, 'concrete', [1, 1]) });
  const concretePillar = matte(0x595349, { map: surfaceTexture('concrete-column-weather', 128, 'concrete', [1, 1]) });
  const wattleMat = matte(0x786142, { map: surfaceTexture('woven-bamboo-wattle', 64, 'wattle', [2, 2]) });
  const wood = matte(0x4c3727, { map: surfaceTexture('rotted-timber-dark', 96, 'timber', [1, 3]) });
  const woodLight = matte(0x745940, { map: surfaceTexture('weathered-timber-light', 96, 'timber', [1, 3]) });
  const bamboo = matte(0x626642, { map: surfaceTexture('aged-bamboo-culm', 64, 'timber', [1, 2]) });
  const bambooDry = matte(0x887d56, { map: surfaceTexture('dried-bamboo-pole', 64, 'timber', [1, 2]) });
  const thatchMain = matte(0x786648, { map: surfaceTexture('dried-palm-thatch', 128, 'thatch', [3, 2]) });
  const thatchDark = matte(0x5a4d37, { map: surfaceTexture('soot-rotted-thatch', 128, 'thatch', [3, 2]) });
  const thatchDry = matte(0x8e7b57, { map: surfaceTexture('sun-bleached-straw', 96, 'thatch', [2, 2]) });
  const rustedIron = matte(0x43352c);
  const tarnishedBrass = matte(0x756042);
  const hempRope = matte(0x7f6c4d);
  const parchment = matte(0xb59e72, { side: THREE.DoubleSide, map: surfaceTexture('do-paper', 64, 'daub', [1, 1]) });
  const ink = matte(0x2e251c);
  const fadedRedCloth = matte(0x7b4035, { side: THREE.DoubleSide });
  const fadedIndigoCloth = matte(0x41484d, { side: THREE.DoubleSide });
  const lanternFlameMat = matte(0xffba5c, { color: 0xffb34f, emissive: 0xff8a24, emissiveIntensity: 1.55, depthWrite: false });
  const altarFlameMat = matte(0xffe49e, { color: 0xffe49e, emissive: 0xffae34, emissiveIntensity: 4.8, depthWrite: false });
  const candleWaxMat = matte(0xf0ead8);
  function softRadialTexture(innerHex: string, outerHex: string) {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    const cIn = new THREE.Color(innerHex);
    const cOut = new THREE.Color(outerHex);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x + 0.5) / size * 2 - 1;
        const dy = (y + 0.5) / size * 2 - 1;
        const dist = Math.min(1, Math.hypot(dx, dy));
        const alpha = Math.pow(1 - dist, 2.1);
        const i = (y * size + x) * 4;
        data[i] = Math.round(THREE.MathUtils.lerp(cIn.r, cOut.r, dist) * 255);
        data[i + 1] = Math.round(THREE.MathUtils.lerp(cIn.g, cOut.g, dist) * 255);
        data[i + 2] = Math.round(THREE.MathUtils.lerp(cIn.b, cOut.b, dist) * 255);
        data[i + 3] = Math.round(alpha * 255);
      }
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    textures.add(tex);
    return tex;
  }

  const flameGlowTex = softRadialTexture('#fff3b0', '#ff6a00');
  const smokeSoftTex = softRadialTexture('#e8e2d5', '#8e887e');

  const candleCoreMat = new THREE.MeshBasicMaterial({ color: 0xffeb85, depthWrite: false });
  materials.add(candleCoreMat);
  const candleHaloMat = new THREE.MeshBasicMaterial({
    map: flameGlowTex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  materials.add(candleHaloMat);
  const altarGoldTrim = matte(0xc49547);
  const altarRedCloth = matte(0x822c22, { side: THREE.DoubleSide });
  const altarMirrorGlass = matte(0x4d564f, { color: 0x4d564f, emissive: 0x2a3a34, emissiveIntensity: 0.6 });
  const incenseEmberMat = new THREE.MeshBasicMaterial({ color: 0xff3b0a, depthWrite: false });
  materials.add(incenseEmberMat);
  const incenseSmokeMat = new THREE.MeshBasicMaterial({
    map: smokeSoftTex,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  materials.add(incenseSmokeMat);
  const lanternPane = matte(0xc9a165, { transparent: true, opacity: 0.34, side: THREE.DoubleSide });
  const foliage = matte(0x293b2c);
  const foliageLight = matte(0x425538);
  const bananaLeaf = matte(0x4f633e, { side: THREE.DoubleSide });
  const clayJar = matte(0x694231, { map: surfaceTexture('cracked-earthen-jar', 64, 'daub', [1, 2]) });
  const sootStone = matte(0x3d3933);
  const waterMaterial = matte(0x1d3a3e, {
    color: 0x1d3a3e,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const reedMaterial = matte(0x70744b);
  const charScar = matte(0x46423c, { map: surfaceTexture('fire-charred-scar', 96, 'concrete', [1, 1]), roughness: 1 });
  const deadVine = matte(0x383226);
  const cobweb = matte(0xd7dbd1, { transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const shroudCloth = matte(0x45433e, { side: THREE.DoubleSide, map: surfaceTexture('torn-burial-shroud', 64, 'daub', [1, 2]) });
  const boardedPlankMat = matte(0x3a3026, { map: surfaceTexture('nailed-boarded-plank', 64, 'timber', [1, 1]) });
  const ashPile = matte(0x191713);
  const haunterGlint = matte(0x8fffc4, { color: 0x274436, emissive: 0x3fffa0, emissiveIntensity: 2.1, depthWrite: false });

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
    flame.receiveShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const handle = mesh(`${name}-handle`, own(new THREE.TorusGeometry(0.105, 0.011, 5, 12, Math.PI)), tarnishedBrass, lantern, false);
    handle.rotation.z = Math.PI;
    handle.position.y = 0.205;
    return lantern;
  }

  const hemiLight = new THREE.HemisphereLight(0x8899ad, 0x3b3022, 0.52);
  scene.add(hemiLight);
  const moon = new THREE.DirectionalLight(0xb2c4dc, 0.63);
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
  const gatePostZ = -1.35;
  const fenceSpineZ = gatePostZ - 0.8;
  for (const side of [-1, 1]) {
    const x = side * 1.42;
    const post = cylinder(`gate-post-${side}`, 0.11, 0.155, 3.28, [x, 1.64, gatePostZ], bambooDry, gate, 8, true);
    post.rotation.z = side * -0.018;
    cylinder(`gate-post-footing-stone-${side}`, 0.19, 0.24, 0.14, [x, 0.07, gatePostZ], sootStone, gate, 8);
    cylinder(`gate-post-footing-stone-inner-${side}`, 0.15, 0.19, 0.1, [x, 0.17, gatePostZ], mossyBase, gate, 7);
    for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
      const nodeRing = mesh(
        `gate-post-node-${side}-${ringIdx}`,
        own(new THREE.TorusGeometry(0.135 - ringIdx * 0.006, 0.014, 5, 10)),
        hempRope,
        gate,
        false,
      );
      nodeRing.rotation.x = H / 2;
      nodeRing.position.set(x, 0.624 + ringIdx * 0.702, -1.35);
    }
    const fenceSectionCount = 3;
    const fenceSlatCount = 9;
    const fenceRailLength = 3.5;
    const fenceRailCenterX = side * 3.15;
    for (let section = 0; section < fenceSectionCount; section++) {
      const fx = side * (1.55 + section * 1.25);
      const fPost = cylinder(`bamboo-fence-post-${side}-${section}`, 0.05, 0.07, 1.29, [fx, 0.58, gatePostZ], bamboo, gate, 7, true);
      fPost.rotation.z = (section % 2 ? 1 : -1) * 0.035;
    }
    for (let rail = 0; rail < 2; rail++) {
      box(`bamboo-fence-rail-${side}-${rail}`, [fenceRailLength, 0.08, 0.08], [fenceRailCenterX, 0.42 + rail * 0.54, gatePostZ], bambooDry, gate, true);
    }
    for (let slat = 0; slat < fenceSlatCount; slat++) {
      const sx = side * (1.65 + slat * 0.375);
      const picket = cylinder(`bamboo-fence-slat-${side}-${slat}`, 0.024, 0.04, 1.25, [sx, 0.56, gatePostZ], bamboo, gate, 6, true);
      picket.rotation.z = ((slat % 3) - 1) * 0.03;
    }
  }
  box('gate-crossbar-lantern-hanger', [3.55, 0.09, 0.09], [0, 3.33, -1.35], bambooDry, gate);
  const gateThatchHood = box('gate-thatch-hood', [3.75, 0.16, 0.72], [0, 3.54, -1.35], thatchDark, gate);
  gateThatchHood.rotation.x = 0.08;
  const gateLamp = buildOilLantern('gate-warm-lantern', [0, 2.91, -1.35], gate);
  cylinder('gate-warm-lantern-hanger', 0.008, 0.008, 0.18, [0, 3.23, -1.35], rustedIron, gate, 6);
  const gateGlow = new THREE.PointLight(0xffa447, 5.0, 5.8, 2);
  gateGlow.name = 'gate-lantern-glow';
  gateLamp.add(gateGlow);
  lanternLights.push({ light: gateGlow, base: 12.0, phase: 0.4 });
  for (let tassel = 0; tassel < 7; tassel++) {
    const tx = -1.55 + tassel * 0.52;
    const strand = cylinder(
      `gate-straw-tassel-${tassel}`,
      0.012,
      0.02,
      0.26 + (tassel % 3) * 0.05,
      [tx, 3.09, -1.33],
      thatchDry,
      gate,
      5,
    );
    strand.rotation.z = ((tassel % 3) - 1) * 0.06;
  }
  const talisman = mesh('gate-paper-talisman-strip', own(new THREE.PlaneGeometry(0.16, 0.42)), parchment, gate);
  talisman.position.set(0.62, 2.73, -1.31);
  talisman.rotation.y = 0.1;
  for (let mark = 0; mark < 2; mark++) {
    box(`gate-paper-talisman-mark-${mark}`, [0.09, 0.05, 0.006], [0.62, 2.89 - mark * 0.18, -1.304], ink, gate);
  }

  const gateDoors = new THREE.Group();
  gateDoors.name = 'village-gate-hinged-panels';
  gateDoors.position.set(0, 0, -1.35);
  scene.add(gateDoors);
  const gateLeafWidth = Math.fround(1.42);
  const gateLeaves = [
    createDoor({
      parent: gateDoors,
      id: 'village-gate-left',
      position: [-gateLeafWidth / 2, 0, 0],
      width: gateLeafWidth,
      height: 2.44,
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
      position: [gateLeafWidth / 2, 0, 0],
      width: gateLeafWidth,
      height: 2.44,
      thickness: 0.07,
      swingDirection: -1,
      hinge: 'right',
      material: wattleMat,
      handleMaterial: rustedIron,
      colliders,
      occluders,
    }),
  ];
  const leftGateLeaf = gateLeaves[0]!;
  const gateLatchParent = leftGateLeaf.group.getObjectByName('door-village-gate-left-leaf-pivot');
  if (gateLatchParent) box('village-gate-wooden-latch', [0.07, 0.16, 0.075], [1.42, 1.6, 0.06], wood, gateLatchParent);
  let gateDisposed = false;
  const gateRuntime: DoorRuntime = {
    group: gateDoors,
    leaf: gateLeaves[0]!.leaf,
    collider: gateLeaves[0]!.collider,
    rightLeaf: gateLeaves[1]!.leaf,
    rightCollider: gateLeaves[1]!.collider,
    canPrepareRunPose(open) {
      return !gateDisposed && gateDoors.parent === scene && gateRuntime.group === gateDoors
        && gateRuntime.leaf === gateLeaves[0]!.leaf && gateRuntime.collider === gateLeaves[0]!.collider
        && gateRuntime.rightLeaf === gateLeaves[1]!.leaf && gateRuntime.rightCollider === gateLeaves[1]!.collider
        && gateLeaves.every(leaf => typeof leaf.canPrepareRunPose === 'function' && typeof leaf.prepareRunPose === 'function' && leaf.canPrepareRunPose(open));
    },
    prepareRunPose(open) {
      if (!gateRuntime.canPrepareRunPose(open)) throw new Error('Gate cannot prepare a run pose.');
      for (const leaf of gateLeaves) leaf.prepareRunPose(open);
    },
    update(open, peeking, dt) {
      for (const leaf of gateLeaves) leaf.update(open, peeking, dt);
    },
    dispose() {
      if (gateDisposed) return;
      gateDisposed = true;
      for (const leaf of gateLeaves) leaf.dispose();
    },
  };
  doorRuntimes['village-gate'] = gateRuntime;
  const addDoorTarget = (id: DoorId, label: string, object: THREE.Object3D, position: THREE.Vector3, reach: number) => {
    const target: InteractionTarget = { id, label, actions: ['open'], object, position, reach };
    targets.push(target);
    doorTargets[id] = target;
    return target;
  };
  const gateTarget = addDoorTarget('village-gate', 'Cổng phên tre đầu xóm', gateDoors, new THREE.Vector3(0, 1, -1.35), 2.45);

  const cart = new THREE.Group();
  cart.name = 'broken-wooden-cart';
  cart.position.set(-1.5, 0, 0.94);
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

  const cartGroundY = 0.055;
  cart.updateWorldMatrix(true, true);
  cart.position.y += cartGroundY - new THREE.Box3().setFromObject(leftWheel, true).min.y;
  cart.updateWorldMatrix(true, true);
  const fallenWheelPosition = fallenWheel.getWorldPosition(new THREE.Vector3());
  fallenWheelPosition.y += cartGroundY - new THREE.Box3().setFromObject(fallenWheel, true).min.y;
  fallenWheel.position.copy(cart.worldToLocal(fallenWheelPosition));
  clampSegment(
    new THREE.Vector3(-0.51, 0.38, 0.12),
    new THREE.Vector3(0.34, 0.38, 0.12),
    0.04,
    0.04,
    wood,
    'cart-broken-axle',
    cart,
    own,
    true,
    occluders,
  );
  box('cart-axle-bearing', [0.13, 0.14, 0.12], [-0.36, 0.43, 0.12], wood, cart);
  const supportTop = cart.localToWorld(new THREE.Vector3(0.34, 0.48, 0.12));
  const supportHeight = supportTop.y - cartGroundY;
  const support = box('cart-broken-frame-rest', [0.1, supportHeight, 0.12], [0, 0, 0], woodLight, cart);
  support.position.copy(cart.worldToLocal(new THREE.Vector3(supportTop.x, cartGroundY + supportHeight / 2, supportTop.z)));
  support.quaternion.copy(cart.quaternion).invert();

  const basket = cylinder('cart-woven-bamboo-basket', 0.26, 0.19, 0.32, [0.14, 0.74, 0.38], wattleMat, cart, 9);
  basket.rotation.z = -0.14;
  const strawBundle = cylinder('cart-straw-sheaf', 0.16, 0.19, 0.56, [-0.16, 0.72, 0.34], thatchDry, cart, 7);
  strawBundle.rotation.x = H / 2 - 0.2;
  strawBundle.rotation.z = 0.28;

  const note = mesh('map-note', own(new THREE.BoxGeometry(0.33, 0.24, 0.014)), parchment, cart);
  note.position.set(-0.08, 0.61, -0.26);
  note.rotation.set(-H / 2 + 0.06, 0.12, -0.09);
  const cartDeckVertex = new THREE.Vector3();
  for (const object of [basket, strawBundle, note]) {
    object.updateMatrix();
    const vertices = object.geometry.getAttribute('position');
    let lowestPoint = Infinity;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      lowestPoint = Math.min(lowestPoint, cartDeckVertex.fromBufferAttribute(vertices, vertex).applyMatrix4(object.matrix).y);
    }
    object.position.y += 0.5925 - lowestPoint;
  }
  for (let mark = 0; mark < 3; mark++) {
    box(`map-note-handwriting-${mark}`, [0.2 - mark * 0.03, 0.008, 0.002], [0, 0.06 - mark * 0.055, 0.008], ink, note);
  }
  const mapPosition = new THREE.Vector3();
  cart.updateWorldMatrix(true, true);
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
  house.rotation.set(0.012, 0, -0.026);
  scene.add(house);
  const wallHeight = 3.05;
  const wallWidth = 7.4;
  const houseDepth = 6.6;
  const houseFrontZ = 2.4;
  const houseBackZ = houseFrontZ - houseDepth;
  const houseCenterZ = (houseFrontZ + houseBackZ) / 2;
  const floorTop = 0.2;
  const porchTop = 0.16;
  const wallThickness = 0.22;
  const roofOverhang = 0.55;
  const roofEaveY = 3.08;
  const roofPeakY = 4.55;
  const roofHalfRun = wallWidth / 2 + roofOverhang;
  const roofRise = roofPeakY - roofEaveY;
  const gableSlopeAngle = Math.atan2(roofRise, roofHalfRun);
  const roofSlopeLength = Math.hypot(roofHalfRun, roofRise);
  const roofLengthZ = houseDepth + wallThickness + roofOverhang * 2;
  const roofFrontZ = houseCenterZ + roofLengthZ / 2;
  const roofBackZ = houseCenterZ - roofLengthZ / 2;
  const porchBeamY = roofEaveY + 0.04;
  const doorWidth = 1.08;
  const doorHeight = 2.42;
  const leftWidth = (wallWidth - doorWidth) / 2;
  const porchColumnOuterX = wallWidth * 0.4696;
  const porchColumnInnerX = wallWidth * 0.1811;

  box('house-earthen-mound-plinth', [wallWidth + 0.46, 0.5, houseDepth + 0.46], [0, floorTop - 0.25, houseCenterZ], concreteDark, house);
  box('house-back-wall', [wallWidth, wallHeight, 0.22], [0, wallHeight / 2 + 0.12, houseBackZ], concreteWall, house, true);
  for (const side of [-1, 1]) {
    box(`house-side-wall-${side}`, [wallThickness, wallHeight, houseDepth], [side * (wallWidth / 2 - wallThickness / 2), wallHeight / 2 + 0.12, houseCenterZ], concreteWall, house, true);
  }
  const frontWallOuterX = wallWidth / 2 - 0.27;
  const frontWallInnerX = doorWidth / 2 + 0.13;
  const frontWallSpan = frontWallOuterX - frontWallInnerX;
  const frontWallCenterX = (frontWallOuterX + frontWallInnerX) / 2;
  box('house-front-wall-left', [frontWallSpan, wallHeight, 0.22], [-frontWallCenterX, wallHeight / 2 + 0.12, houseFrontZ], concreteWall, house, true);
  box('house-front-wall-right', [frontWallSpan, wallHeight, 0.22], [frontWallCenterX, wallHeight / 2 + 0.12, houseFrontZ], concreteWall, house, true);
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-roofHalfRun, 0);
  gableShape.lineTo(roofHalfRun, 0);
  gableShape.lineTo(0, roofRise);
  gableShape.closePath();
  const gableGeometry = own(new THREE.ExtrudeGeometry(gableShape, { depth: wallThickness, bevelEnabled: false, curveSegments: 1 }));
  gableGeometry.translate(0, 0, -wallThickness / 2);
  for (const [gableName, gableZ] of [
    ['house-gable-end-back', houseBackZ],
    ['house-gable-end-front', houseFrontZ],
  ] as const) {
    const gableEnd = mesh(gableName, gableGeometry, concreteWall, house);
    gableEnd.position.set(0, roofEaveY, gableZ);
  }
  box('house-exposed-wattle-left', [0.78, 0.68, 0.03], [-1.72, 1.12, houseBackZ + 0.12], concreteMold, house);
  box('house-exposed-wattle-right', [0.72, 0.62, 0.03], [1.56, 0.96, houseBackZ + 0.12], concreteMold, house);

  box('house-fire-scorch-scar-back', [1.9, 2.1, 0.015], [-0.4, 1.3, houseBackZ + 0.135], charScar, house, false);
  box('house-fire-scorch-scar-side', [0.015, 1.5, 2.2], [wallWidth / 2 - 0.1, 0.95, -0.4], charScar, house, false);
  for (let strand = 0; strand < 6; strand++) {
    const vx = -wallWidth / 2 + 0.3 + strand * 0.42;
    const vine = clampSegment(
      new THREE.Vector3(vx, 0.12, houseBackZ + 0.14),
      new THREE.Vector3(vx + (strand % 2 ? 0.22 : -0.18), 2.4 - (strand % 3) * 0.3, houseBackZ + 0.13),
      0.012,
      0.022,
      deadVine,
      `house-dead-vine-${strand}`,
      house,
      own,
      false,
    );
    vine.castShadow = false;
  }
  for (const [cx, cz, rot] of [
    [-wallWidth / 2 + 0.22, houseBackZ + 0.16, 0.2],
    [wallWidth / 2 - 0.22, houseFrontZ + 0.08, -0.35],
  ] as const) {
    const web = mesh(`house-cobweb-${cx}`, own(new THREE.CircleGeometry(0.34, 7)), cobweb, house, false);
    web.position.set(cx, wallHeight + 0.02, cz);
    web.rotation.set(-H / 2, 0, rot);
    web.castShadow = false;
  }

  const porch = new THREE.Group();
  porch.name = 'house-front-porch';
  porch.position.set(0, 0, houseFrontZ + 0.52);
  house.add(porch);
  box('house-porch-rammed-earth-step', [wallWidth + 0.46, 0.42, 1.15], [0, porchTop - 0.21, 0], concreteDark, porch);
  const porchPostBottom = porchTop + 0.02;
  const porchCapitalY = porchBeamY - 0.08;
  const porchPostTop = porchCapitalY + 0.02;
  for (const colX of [-porchColumnOuterX, -porchColumnInnerX, porchColumnInnerX, porchColumnOuterX]) {
    box(`house-porch-post-${colX}`, [0.22, porchPostTop - porchPostBottom, 0.22], [colX, (porchPostBottom + porchPostTop) / 2, 0.06], concretePillar, porch, true);
    cylinder(`house-porch-foot-stone-${colX}`, 0.14, 0.23, 0.26, [colX, porchTop + 0.11, 0.06], concreteWall, porch, 8);
    box(`house-porch-capital-${colX}`, [0.3, 0.12, 0.3], [colX, porchCapitalY, 0.06], concreteDark, porch);
  }
  box('house-porch-bamboo-purlin', [wallWidth + 0.2, 0.18, 0.22], [0, porchBeamY, 0.06], concreteDark, porch);
  box('house-eave-fascia-front', [wallWidth + 0.5, 0.14, 0.16], [0, porchBeamY, roofFrontZ + 0.08 - porch.position.z], concreteMold, porch);

  const altar = new THREE.Group();
  altar.name = 'house-ancestral-altar-shelf';
  altar.position.set(0, floorTop, houseBackZ + 0.52);
  house.add(altar);
  const shelfTopY = 0.95;
  const shelfThickness = 0.06;
  const altarLegHeight = shelfTopY - shelfThickness;
  const altarVertex = new THREE.Vector3();
  function restOnAltar(object: THREE.Mesh, surfaceY: number) {
    object.updateMatrix();
    const vertices = object.geometry.getAttribute('position');
    let lowestPoint = Infinity;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      lowestPoint = Math.min(lowestPoint, altarVertex.fromBufferAttribute(vertices, vertex).applyMatrix4(object.matrix).y);
    }
    object.position.y += surfaceY - lowestPoint;
  }
  const altarTop = box('house-altar-shelf-top', [1.42, shelfThickness, 0.6], [0, shelfTopY - shelfThickness / 2, 0], woodLight, altar, true);
  altarTop.receiveShadow = false;
  box('house-altar-front-trim', [1.38, 0.04, 0.03], [0, shelfTopY - 0.08, 0.285], altarGoldTrim, altar);
  for (const lx of [-0.6, 0.6]) {
    for (const lz of [-0.22, 0.22]) {
      box(`house-altar-leg-${lx}-${lz}`, [0.06, altarLegHeight, 0.06], [lx, altarLegHeight / 2, lz], wood, altar);
    }
  }
  const altarCloth = mesh('house-altar-shelf-cloth', own(new THREE.PlaneGeometry(1.3, 0.32)), altarRedCloth, altar);
  altarCloth.rotation.x = -0.32;
  altarCloth.position.set(0, shelfTopY - 0.16 * Math.cos(0.32), 0.3 + 0.16 * Math.sin(0.32));
  box('house-altar-cloth-trim', [1.3, 0.025, 0.008], [0, shelfTopY - 0.29, 0.39], altarGoldTrim, altar);
  const mirrorFrame = box('house-altar-mirror-frame', [0.46, 0.6, 0.06], [-0.3, 1.26, -0.17], wood, altar);
  mirrorFrame.rotation.z = 0.05;
  restOnAltar(mirrorFrame, shelfTopY);
  const mirrorFace = mesh('house-altar-mirror-face', own(new THREE.PlaneGeometry(0.36, 0.5)), altarMirrorGlass, mirrorFrame);
  mirrorFace.position.z = 0.045;
  mirrorFace.receiveShadow = false;
  box('house-altar-mirror-trim', [0.4, 0.03, 0.015], [0, -0.26, 0.032], altarGoldTrim, mirrorFrame);
  const mirrorArchShape = new THREE.Shape();
  mirrorArchShape.moveTo(-0.23, 0);
  mirrorArchShape.absarc(0, 0, 0.23, H, 0, true);
  mirrorArchShape.closePath();
  const mirrorArchGeometry = own(new THREE.ExtrudeGeometry(mirrorArchShape, { depth: 0.06, bevelEnabled: false, curveSegments: 10 }));
  mirrorArchGeometry.translate(0, 0, -0.03);
  const mirrorArch = mesh('house-altar-mirror-arch', mirrorArchGeometry, wood, mirrorFrame);
  mirrorArch.position.y = 0.3;
  const tabletBaseHeight = 0.045;
  box('house-altar-tablet-base', [0.38, tabletBaseHeight, 0.16], [0.32, shelfTopY + tabletBaseHeight / 2, -0.18], altarGoldTrim, altar);
  const ancestorTablet = mesh('house-altar-ancestor-tablet', own(new THREE.PlaneGeometry(0.3, 0.46)), parchment, altar);
  ancestorTablet.position.set(0.32, 1.22, -0.18);
  ancestorTablet.rotation.set(0, 0, -0.07);
  restOnAltar(ancestorTablet, shelfTopY + tabletBaseHeight - 0.005);
  box('house-altar-ancestor-tablet-back', [0.34, 0.44, 0.03], [0, 0.01, -0.018], wood, ancestorTablet);
  for (let line = 0; line < 4; line++) {
    box(`house-altar-ancestor-tablet-glyph-${line}`, [0.02, 0.2, 0.004], [(line - 1.5) * 0.055, 0, 0.002], ink, ancestorTablet);
  }
  const trayHeight = 0.035;
  box('house-altar-offering-tray', [0.3, trayHeight, 0.18], [0, shelfTopY + trayHeight / 2, 0.2], woodLight, altar);
  for (const fruit of [-0.09, 0, 0.09]) {
    const fruitMesh = mesh(`house-altar-offering-fruit-${fruit}`, own(new THREE.SphereGeometry(0.045, 7, 6)), clayJar, altar, false);
    fruitMesh.position.set(fruit, 1.045, 0.17 + (fruit === 0 ? 0.05 : 0));
    restOnAltar(fruitMesh, shelfTopY + trayHeight);
  }
  cylinder('house-altar-incense-bowl', 0.09, 0.1, 0.08, [0, shelfTopY + 0.04, 0.0], sootStone, altar, 10);
  cylinder('house-altar-incense-bowl-rim', 0.096, 0.096, 0.016, [0, shelfTopY + 0.08, 0.0], altarGoldTrim, altar, 10);
  for (let stick = 0; stick < 5; stick++) {
    const angle = (stick / 5) * H * 2;
    const incenseStick = cylinder(
      `house-altar-incense-stick-${stick}`,
      0.004,
      0.004,
      0.26,
      [Math.cos(angle) * 0.03, 1.12, Math.sin(angle) * 0.03],
      bambooDry,
      altar,
      4,
      false,
    );
    incenseStick.rotation.z = Math.sin(angle) * 0.1;
    incenseStick.rotation.x = Math.cos(angle) * 0.1;
    restOnAltar(incenseStick, shelfTopY + 0.025);
    const ember = mesh(`house-altar-incense-ember-${stick}`, own(new THREE.SphereGeometry(0.015, 6, 5)), incenseEmberMat, incenseStick, false);
    ember.position.set(0, 0.132, 0);
    ember.castShadow = false;
    ember.receiveShadow = false;
    ember.userData.outlineParameters = { visible: false };
    incenseEmbers.push({ mesh: ember, phase: stick * 1.3 });
  }
  for (let puff = 0; puff < 10; puff++) {
    const baseX = ((puff % 3) - 1) * 0.028;
    const baseZ = ((puff % 2) - 0.5) * 0.022;
    const smoke = mesh(`house-altar-incense-smoke-${puff}`, own(new THREE.PlaneGeometry(0.14, 0.18)), incenseSmokeMat, altar, false);
    smoke.position.set(baseX, shelfTopY + 0.3 + puff * 0.085, baseZ);
    smoke.castShadow = false;
    smoke.receiveShadow = false;
    smoke.userData.outlineParameters = { visible: false };
    incenseSmoke.push({ mesh: smoke, phase: puff * 0.72, speed: 0.24 + (puff % 3) * 0.04, baseX, baseZ });
  }
  const candleHolderHeight = 0.22;
  const candleHeight = 0.14;
  const candleFlameHeight = 0.09;
  const candleFlameBaseY = shelfTopY + candleHolderHeight + candleHeight;
  for (const chanDenX of [-0.5, 0.5]) {
    const holder = cylinder(`house-altar-candle-holder-${chanDenX}`, 0.03, 0.04, candleHolderHeight, [chanDenX, shelfTopY + candleHolderHeight / 2, -0.04], tarnishedBrass, altar, 8);
    holder.receiveShadow = false;
  }
  for (const candleX of [-0.5, 0.5]) {
    const candle = mesh(`house-altar-candle-${candleX}`, own(new THREE.CylinderGeometry(0.026, 0.03, candleHeight, 8)), candleWaxMat, altar);
    candle.position.set(candleX, shelfTopY + candleHolderHeight + candleHeight / 2, -0.04);
    candle.receiveShadow = false;
    const waxCollar = mesh(`house-altar-candle-collar-${candleX}`, own(new THREE.CylinderGeometry(0.032, 0.028, 0.016, 8)), candleWaxMat, altar);
    waxCollar.position.set(candleX, candleFlameBaseY - 0.008, -0.04);
    waxCollar.receiveShadow = false;
    const wick = mesh(`house-altar-candle-wick-${candleX}`, own(new THREE.CylinderGeometry(0.003, 0.003, 0.016, 4)), ink, altar, false);
    wick.position.set(candleX, candleFlameBaseY + 0.006, -0.04);
    wick.userData.outlineParameters = { visible: false };
    const candleFlame = mesh(`house-altar-candle-flame-${candleX}`, own(new THREE.ConeGeometry(0.034, candleFlameHeight, 5)), altarFlameMat, altar, false);
    candleFlame.position.set(candleX, candleFlameBaseY + candleFlameHeight / 2, -0.04);
    candleFlame.castShadow = false;
    candleFlame.receiveShadow = false;
    candleFlame.userData.outlineParameters = { visible: false };
    const flameCore = mesh(`house-altar-candle-core-${candleX}`, own(new THREE.ConeGeometry(0.024, candleFlameHeight * 0.72, 5)), candleCoreMat, altar, false);
    flameCore.position.set(candleX, candleFlameBaseY + candleFlameHeight * 0.42, -0.04);
    flameCore.castShadow = false;
    flameCore.receiveShadow = false;
    flameCore.userData.outlineParameters = { visible: false };
    const flameHalo = mesh(`house-altar-candle-halo-${candleX}`, own(new THREE.PlaneGeometry(0.26, 0.3)), candleHaloMat, altar, false);
    flameHalo.position.set(candleX, candleFlameBaseY + candleFlameHeight * 0.5, -0.035);
    flameHalo.castShadow = false;
    flameHalo.receiveShadow = false;
    flameHalo.userData.outlineParameters = { visible: false };
    candleFlames.push({ flame: candleFlame, core: flameCore, halo: flameHalo, phase: candleX < 0 ? 0.7 : 2.9 });
  }
  const altarGlow = new THREE.PointLight(0xffad58, 14.5, 6.5, 1.4);
  altarGlow.name = 'house-altar-candle-glow';
  altarGlow.position.set(0, 1.42, 0.25);
  altar.add(altarGlow);
  lanternLights.push({ light: altarGlow, base: 14.5, phase: 2.6 });

  box('house-altar-ash-pile', [0.26, 0.015, 0.16], [-0.3, shelfTopY + 0.015 / 2, 0.1], ashPile, altar);
  const tippedUrn = cylinder('house-altar-fallen-urn', 0.055, 0.07, 0.1, [0.32, 0.965, 0.14], clayJar, altar, 8);
  tippedUrn.rotation.z = 1.25;
  restOnAltar(tippedUrn, shelfTopY);
  const shroudShape = new THREE.Shape();
  shroudShape.moveTo(-0.32, 0);
  shroudShape.lineTo(0.32, 0);
  shroudShape.lineTo(0.27, -0.58);
  shroudShape.lineTo(0.14, -0.46);
  shroudShape.lineTo(0.03, -0.64);
  shroudShape.lineTo(-0.11, -0.44);
  shroudShape.lineTo(-0.24, -0.6);
  shroudShape.closePath();
  const altarShroud = mesh('house-altar-torn-shroud', own(new THREE.ShapeGeometry(shroudShape, 4)), shroudCloth, altar);
  altarShroud.position.set(0.02, 1.7, -0.29);
  box('house-altar-shroud-rail', [0.68, 0.016, 0.025], [0.02, 1.7, -0.29], wood, altar);
  for (const hookX of [-0.25, 0.25]) {
    box(`house-altar-shroud-hook-${hookX}`, [0.018, 0.018, 0.14], [hookX, 1.7, -0.35], rustedIron, altar);
  }

  const interiorGlow = new THREE.PointLight(0xffb46b, 13.0, 10.0, 1.4);
  interiorGlow.name = 'house-interior-ambient-glow';
  interiorGlow.position.set(0, 2.45, -0.4);
  house.add(interiorGlow);
  lanternLights.push({ light: interiorGlow, base: 13.0, phase: 1.1 });

  const hauntedAlcove = new THREE.Group();
  hauntedAlcove.name = 'house-haunted-alcove';
  hauntedAlcove.position.set(2.6, 1.3, houseBackZ + 0.3);
  house.add(hauntedAlcove);
  box('house-haunted-alcove-recess', [0.68, 1.0, 0.3], [0, 0, 0], charScar, hauntedAlcove, false);
  for (const gx of [-0.065, 0.065]) {
    const glint = mesh(`house-watching-glint-${gx}`, own(new THREE.SphereGeometry(0.018, 6, 5)), haunterGlint, hauntedAlcove, false);
    glint.position.set(gx, 0.08, 0.1);
    glint.castShadow = false;
    glint.receiveShadow = false;
    glint.userData.outlineParameters = { visible: false };
  }
  const watchingGlow = new THREE.PointLight(0x3fffa0, 0.55, 1.4, 2);
  watchingGlow.name = 'house-watching-eyes-glow';
  watchingGlow.position.set(0, 0.08, 0.12);
  hauntedAlcove.add(watchingGlow);
  lanternLights.push({ light: watchingGlow, base: 0.45, phase: 5.8, flicker: 'erratic' });

  for (const side of [-1, 1]) {
    box(`house-front-structural-post-${side}`, [0.22, wallHeight + 0.08, 0.22], [side * (wallWidth / 2 - 0.16), wallHeight / 2 + 0.12, houseFrontZ + 0.06], concretePillar, house);
    box(`house-door-post-${side}`, [0.16, wallHeight, 0.18], [side * (doorWidth / 2 + 0.17), wallHeight / 2 + 0.12, houseFrontZ + 0.06], concretePillar, house);
  }
  box('house-front-structural-beam', [wallWidth - 0.08, 0.18, 0.2], [0, wallHeight + 0.14, houseFrontZ + 0.05], concreteDark, house);
  box('house-front-door-frame-left', [0.09, doorHeight, 0.18], [-doorWidth / 2 - 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-right', [0.09, doorHeight, 0.18], [doorWidth / 2 + 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-header', [doorWidth + 0.22, 0.11, 0.2], [0, doorHeight + 0.17, houseFrontZ + 0.06], wood, house);
  box('house-front-door-threshold', [doorWidth + 0.14, 0.12, 0.22], [0, 0.18, houseFrontZ + 0.06], wood, house);

  const boardedWindow = new THREE.Group();
  boardedWindow.name = 'house-boarded-window';
  boardedWindow.position.set(-2.6, 1.65, houseBackZ + 0.13);
  house.add(boardedWindow);
  box('house-boarded-window-void', [0.6, 0.62, 0.05], [0, 0, -0.02], charScar, boardedWindow);
  for (let plank = 0; plank < 4; plank++) {
    const windowPlank = box(
      `house-boarded-window-plank-${plank}`,
      [0.72, 0.13, 0.04],
      [0, -0.3 + plank * 0.2, 0.01],
      boardedPlankMat,
      boardedWindow,
    );
    windowPlank.rotation.z = (plank % 2 ? 1 : -1) * 0.03;
    for (const nx of [-0.28, 0.28]) {
      cylinder(`house-boarded-window-nail-${plank}-${nx}`, 0.01, 0.012, 0.03, [nx, -0.3 + plank * 0.2, 0.035], rustedIron, boardedWindow, 6);
    }
  }
  const crossPlank = box('house-boarded-window-crossbar', [0.14, 0.9, 0.045], [0.18, 0, 0.012], boardedPlankMat, boardedWindow);
  crossPlank.rotation.z = -0.5;
  const frontDoor = createDoor({
    parent: house,
    id: 'house-front',
    position: [0, 0.18, houseFrontZ + 0.09],
    width: doorWidth,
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
  const doorShroudShape = new THREE.Shape();
  doorShroudShape.moveTo(-0.26, 0);
  doorShroudShape.lineTo(0.26, 0);
  doorShroudShape.lineTo(0.2, -0.82);
  doorShroudShape.lineTo(0.08, -0.6);
  doorShroudShape.lineTo(-0.05, -0.9);
  doorShroudShape.lineTo(-0.18, -0.58);
  doorShroudShape.closePath();
  const doorShroud = mesh('house-door-hanging-shroud', own(new THREE.ShapeGeometry(doorShroudShape, 4)), shroudCloth, house, false);
  doorShroud.position.set(doorWidth / 2 + 0.44, doorHeight + 0.1, houseFrontZ + 0.19);
  doorShroud.rotation.y = 0.06;
  house.updateWorldMatrix(true, false);
  const houseTarget = addDoorTarget(
    'house-front',
    'Cửa gỗ trước nhà',
    frontDoor.group,
    house.localToWorld(new THREE.Vector3(0, 1.04, houseFrontZ + 0.02)),
    2.25,
  );

  const roofGroup = new THREE.Group();
  roofGroup.name = 'house-thatch-roof';
  house.add(roofGroup);
  const ridgeOverlap = 0.04;
  const roofThickness = 0.14;
  const rafterThickness = 0.11;
  const rafterInset = (roofThickness + rafterThickness) / 2 - 0.02;
  const roofCenterY = (roofPeakY + roofEaveY) / 2;
  for (const side of [-1, 1]) {
    const slope = box(`house-thatch-base-${side}`, [roofSlopeLength + ridgeOverlap, roofThickness, roofLengthZ], [side * roofHalfRun / 2, roofCenterY, houseCenterZ], concreteMold, roofGroup);
    slope.rotation.z = -side * gableSlopeAngle;
    for (let rafter = -2; rafter <= 2; rafter++) {
      const rMesh = box(
        `house-roof-rafter-${side}-${rafter}`,
        [roofSlopeLength + ridgeOverlap, rafterThickness, 0.1],
        [side * (roofHalfRun / 2 - Math.sin(gableSlopeAngle) * rafterInset), roofCenterY - Math.cos(gableSlopeAngle) * rafterInset, houseCenterZ + rafter * (roofLengthZ - 0.24) / 4],
        wood,
        roofGroup,
      );
      rMesh.rotation.z = -side * gableSlopeAngle;
    }
  }
  box('house-thatch-ridge-bundle', [0.24, 0.22, roofLengthZ + 0.12], [0, roofPeakY, houseCenterZ], concreteDark, roofGroup);
  clampSegment(
    new THREE.Vector3(2.7, roofPeakY - roofRise * 2.7 / roofHalfRun - 0.14, houseCenterZ + (roofLengthZ - 0.24) / 4),
    new THREE.Vector3(3.35, roofPeakY - roofRise * 3.35 / roofHalfRun - 0.38, houseCenterZ + (roofLengthZ - 0.24) / 4 + 0.06),
    0.035,
    0.045,
    wood,
    'house-roof-sag-splinter',
    roofGroup,
    own,
  );
  const collapseHole = mesh('house-roof-collapse-hole', own(new THREE.CircleGeometry(0.42, 7)), charScar, roofGroup, false);
  const roofNormal = new THREE.Vector3(Math.sin(gableSlopeAngle), Math.cos(gableSlopeAngle), 0);
  collapseHole.position.set(1.4, roofPeakY - roofRise * 1.4 / roofHalfRun, houseCenterZ + 0.8).addScaledVector(roofNormal, roofThickness / 2 + 0.002);
  collapseHole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), roofNormal);
  collapseHole.castShadow = false;
  box('house-eave-fascia-timber-front', [wallWidth + 0.3, 0.11, 0.12], [0, porchBeamY, roofFrontZ - 0.08], bamboo, house);
  box('house-eave-fascia-back', [wallWidth + 0.3, 0.11, 0.12], [0, porchBeamY, roofBackZ - 0.02], bamboo, house);

  const porchLampX = porchColumnInnerX + 0.36;
  const porchLampZ = houseFrontZ + 0.58;
  const porchLamp = buildOilLantern('house-porch-oil-lantern', [porchLampX, porchBeamY - 0.36, porchLampZ], house);
  cylinder('house-porch-oil-lantern-hanger', 0.008, 0.008, 0.18, [porchLampX, porchBeamY - 0.12, porchLampZ], rustedIron, house, 6);
  const porchLight = new THREE.PointLight(0xff9c3f, 9.5, 7.2, 1.5);
  porchLight.name = 'house-porch-oil-lantern-glow';
  porchLamp.add(porchLight);
  lanternLights.push({ light: porchLight, base: 9.5, phase: 1.9 });

  const jarProfile = [
    new THREE.Vector2(0.13, 0),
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
  jar.position.set(-2.85, 0.16, houseFrontZ + 0.72);
  const jarWater = mesh('house-water-jar-water', own(new THREE.CircleGeometry(0.13, 10)), waterMaterial, house, false);
  jarWater.rotation.x = -H / 2;
  jarWater.position.set(-2.85, 0.76, houseFrontZ + 0.72);
  const ladleCup = mesh('house-coconut-ladle', own(new THREE.SphereGeometry(0.075, 8, 6, 0, H * 2, 0, H * 0.6)), wood, house);
  ladleCup.position.set(-2.75, 0.84, houseFrontZ + 0.72);
  ladleCup.rotation.z = 0.4;
  clampSegment(
    new THREE.Vector3(-2.75, 0.85, houseFrontZ + 0.72),
    new THREE.Vector3(-2.45, 0.96, houseFrontZ + 0.82),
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
  cot.position.set(2.4, 0.16, houseFrontZ + 0.64);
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
  firewood.position.set(-2.2, 0.16, 2.68);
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
  marker.position.set(0.25, 0, -12.6);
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
  clampSegment(
    new THREE.Vector3(0, 1.48, 0.02),
    new THREE.Vector3(0, 1.21, 0.17),
    0.008,
    0.008,
    rustedIron,
    'route-marker-oil-lantern-hanger',
    marker,
    own,
    false,
  );
  const markerGlow = new THREE.PointLight(0xff9b3d, 4.5, 5.4, 2);
  markerGlow.name = 'route-marker-oil-lantern-glow';
  oilLantern.add(markerGlow);
  lanternLights.push({ light: markerGlow, base: 10.5, phase: 3.1 });
  for (const side of [-1, 1]) {
    cylinder(`route-marker-well-stone-${side}`, 0.22, 0.27, 0.18, [side * 0.48, 0.09, 0.18], mossyBase, marker, 7);
  }

  const pond = new THREE.Group();
  pond.name = 'pond-side-verge';
  pond.position.set(-7.4, 0, -10.2);
  scene.add(pond);
  const bank = box('pond-earth-bank', [5.7, 0.2, 5.0], [0, -0.08, 0], packedEarth, pond);
  bank.rotation.y = -0.12;
  const water = mesh('pond-water', own(new THREE.PlaneGeometry(3.65, 2.9)), waterMaterial, pond, false);
  water.rotation.x = -H / 2;
  water.rotation.z = 0.08;
  water.position.set(0.15, 0.025, -0.1);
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
    pad.position.set(-0.75 + lily * 0.48, 0.03, -0.48 + (lily % 2) * 0.62);
  }

  function haystack(name: string, x: number, z: number) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, -0.065, z);
    scene.add(group);
    cylinder(`${name}-pole`, 0.055, 0.07, 2.45, [0, 1.22, 0], bambooDry, group, 6, true);
    cylinder(`${name}-lower`, 0.92, 0.78, 0.95, [0, 0.48, 0], thatchDark, group, 10, true);
    cylinder(`${name}-middle`, 0.72, 0.95, 0.88, [0, 1.22, 0], thatchMain, group, 10);
    const cap = mesh(`${name}-cap`, own(new THREE.ConeGeometry(0.76, 0.78, 10)), thatchDry, group);
    cap.position.set(0, 1.92, 0);
    return group;
  }
  haystack('yard-old-haystack', 9.4, -5.4);

  function tree(name: string, x: number, z: number, height: number, broad = false) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, -0.065, z);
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
    plant.position.set(x, -0.065, z);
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
      [2.32 + stone * 0.22, -0.025, -2.05 - stone * 0.44],
      mossyBase,
      scene,
      7,
    );
    step.rotation.y = stone * 0.18;
  }

  tree('pond-banyan-silhouette', -10.5, -12.7, 5.2, true);
  tree('lane-left-fruit-tree', -4.4, -6.4, 4.2, true);
  tree('lane-right-fruit-tree', 10.5, -12.3, 4.5, true);
  tree('distant-bamboo-shadow', -5.5, -18.3, 5.6);
  bananaPlant('banana-by-house', 10.3, -9.5, 3.1);
  bananaPlant('banana-by-pond', -5.5, -9.4, 2.7);

  const distantFootGeometry = own(new THREE.CylinderGeometry(0.15, 0.23, 0.26, 4));
  const distantWallWidth = 3.4;
  const distantWallDepth = 2.4;
  const distantWallHeight = 2.85;
  const distantPostX = distantWallWidth / 2 - 0.1;
  const distantPostZ = distantWallDepth / 2 + 0.08;
  const distantRoofRun = distantWallWidth / 2 + 0.45;
  const distantRoofLengthZ = distantWallDepth + 0.9;
  const distantEaveY = 2.98;
  const distantRidgeY = 3.85;
  const distantRoofRise = distantRidgeY - distantEaveY;
  const distantRoofAngle = Math.atan2(distantRoofRise, distantRoofRun);
  const distantSlopeLength = Math.hypot(distantRoofRun, distantRoofRise) + 0.04;
  const distantRoofCenterY = (distantRidgeY + distantEaveY) / 2;
  for (let distant = 0; distant < 3; distant++) {
    const x = distant === 1 ? -9.8 : 9.8 + distant * 0.8;
    const z = -18.8 - distant * 2.3;
    const hut = new THREE.Group();
    hut.name = `distant-village-hut-${distant}`;
    hut.position.set(x, -0.065, z);
    hut.rotation.y = (distant - 1) * 0.22;
    scene.add(hut);
    box(`distant-village-hut-foundation-${distant}`, [distantWallWidth + 0.4, 0.22, distantWallDepth + 0.64], [0, -0.11, 0], concreteDark, hut);
    const wall = box(`distant-village-hut-wall-${distant}`, [distantWallWidth, distantWallHeight, distantWallDepth], [0, distantWallHeight / 2, 0], concreteWall, hut);
    const solids: THREE.Object3D[] = [wall];
    for (const sideX of [-1, 1]) {
      for (const sideZ of [-1, 1]) {
        const foot = mesh(`distant-village-hut-foot-${distant}-${sideX}-${sideZ}`, distantFootGeometry, concreteDark, hut);
        foot.position.set(sideX * distantPostX, 0.13, sideZ * distantPostZ);
        foot.rotation.y = H / 4;
        const post = box(`distant-village-hut-post-${distant}-${sideX}-${sideZ}`, [0.16, 2.8, 0.16], [sideX * distantPostX, 1.54, sideZ * distantPostZ], concretePillar, hut);
        solids.push(foot, post);
      }
    }
    for (const side of [-1, 1]) {
      box(`distant-village-hut-header-${distant}-${side}`, [distantWallWidth + 0.08, 0.22, 0.18], [0, 2.99, side * distantPostZ], wood, hut);
      const slope = box(`distant-village-hut-roof-${distant}-${side}`, [distantSlopeLength, 0.12, distantRoofLengthZ], [side * distantRoofRun / 2, distantRoofCenterY, 0], concreteMold, hut);
      slope.rotation.z = -side * distantRoofAngle;
      for (const end of [-1, 1]) {
        const rafter = box(`distant-village-hut-rafter-${distant}-${side}-${end}`, [distantSlopeLength, 0.1, 0.1], [side * (distantRoofRun / 2 - Math.sin(distantRoofAngle) * 0.09), distantRoofCenterY - Math.cos(distantRoofAngle) * 0.09, end * distantPostZ], wood, hut);
        rafter.rotation.z = -side * distantRoofAngle;
      }
    }
    box(`distant-village-hut-ridge-${distant}`, [0.2, 0.18, distantRoofLengthZ + 0.08], [0, distantRidgeY, 0], concreteDark, hut);
    const closedDoor = box(`distant-village-hut-closed-door-${distant}`, [0.8, 2.1, 0.055], [0.4, 1.05, distantWallDepth / 2 + 0.0275], wood, hut);
    solids.push(closedDoor);
    box(`distant-village-hut-boarded-window-${distant}`, [0.65, 0.68, 0.045], [-0.8, 1.5, distantWallDepth / 2 + 0.03], charScar, hut);
    for (const board of [-1, 1]) {
      const plank = box(`distant-village-hut-window-board-${distant}-${board}`, [0.72, 0.1, 0.04], [-0.8, 1.5 + board * 0.23, distantWallDepth / 2 + 0.065], woodLight, hut);
      plank.rotation.z = board * 0.07;
    }
    hut.updateWorldMatrix(true, true);
    for (const solid of solids) colliders.push(new THREE.Box3().setFromObject(solid));
  }

  const campaignLevels = new THREE.Group();
  campaignLevels.name = CAMPAIGN_LEVELS_ROOT_NAME;
  scene.add(campaignLevels);

  const levelPalette: LevelPalette = {
    ground,
    lane,
    packedEarth,
    mudWall,
    mudWallDark,
    mossyBase,
    concreteWall,
    concreteDark,
    concreteMold,
    concretePillar,
    wattle: wattleMat,
    wood,
    woodLight,
    bamboo,
    bambooDry,
    thatchMain,
    thatchDark,
    thatchDry,
    rustedIron,
    tarnishedBrass,
    hempRope,
    parchment,
    ink,
    fadedRedCloth,
    fadedIndigoCloth,
    lanternPane,
    lanternFlame: lanternFlameMat,
    altarFlame: altarFlameMat,
    candleWax: candleWaxMat,
    altarGoldTrim,
    altarRedCloth,
    foliage,
    foliageLight,
    bananaLeaf,
    clayJar,
    sootStone,
    water: waterMaterial,
    reed: reedMaterial,
    charScar,
    deadVine,
    cobweb,
    shroudCloth,
    boardedPlank: boardedPlankMat,
    ashPile,
    haunterGlint,
    candleCore: candleCoreMat,
    candleHalo: candleHaloMat,
    incenseEmber: incenseEmberMat,
    incenseSmoke: incenseSmokeMat,
  };

  function createLevelContext(zone: LevelZone): LevelContext {
    const root = new THREE.Group();
    root.name = zone.rootName;
    root.position.set(zone.origin[0], zone.origin[1], zone.origin[2]);
    campaignLevels.add(root);
    root.updateWorldMatrix(true, false);
    return {
      scene,
      root,
      zone,
      origin: zone.origin,
      halfExtentX: zone.halfExtentX,
      halfExtentZ: zone.halfExtentZ,
      groundTopY: HAMLET_GROUND_TOP_Y,
      H,
      palette: levelPalette,
      own,
      boxGeometry,
      matte,
      surfaceTexture,
      group(name, position = [0, 0, 0], parent = root) {
        const nested = new THREE.Group();
        nested.name = name;
        nested.position.set(position[0], position[1], position[2]);
        parent.add(nested);
        return nested;
      },
      mesh: (name, geometry, material, parent = root, opaque = true) => mesh(name, geometry, material, parent, opaque),
      box: (name, size, position, material, parent = root, collider = false) =>
        box(name, size, position, material, parent, collider),
      cylinder: (name, radiusTop, radiusBottom, height, position, material, parent = root, radialSegments = 8, collider = false) =>
        cylinder(name, radiusTop, radiusBottom, height, position, material, parent, radialSegments, collider),
      clampSegment: (from, to, radiusTop, radiusBottom, material, name, parent = root, opaque = true) =>
        clampSegment(from, to, radiusTop, radiusBottom, material, name, parent, own, opaque, occluders),
      buildOilLantern: (name, position, parent = root) => buildOilLantern(name, position, parent),
      toWorld: (x, y, z) => new THREE.Vector3(x + zone.origin[0], y + zone.origin[1], z + zone.origin[2]),
      worldPositionOf: object => {
        object.updateWorldMatrix(true, false);
        return object.getWorldPosition(new THREE.Vector3());
      },
      addCollider: bounds => {
        colliders.push(bounds);
        return bounds;
      },
      addColliderFrom: object => {
        object.updateWorldMatrix(true, true);
        const bounds = new THREE.Box3().setFromObject(object);
        colliders.push(bounds);
        return bounds;
      },
      addOccluder: object => {
        occluders.push(object);
        return object;
      },
      addTarget: target => {
        targets.push(target);
        return target;
      },
      addLanternLight: (light, base, phase, flicker) => {
        lanternLights.push(flicker ? { light, base, phase, flicker } : { light, base, phase });
        return light;
      },
      addCandleFlame: (flame, core, halo, phase) => {
        candleFlames.push({ flame, core, halo, phase });
      },
      addIncenseEmber: (ember, phase) => {
        incenseEmbers.push({ mesh: ember, phase });
      },
      addIncenseSmoke: (smoke, phase, speed, baseX, baseZ) => {
        incenseSmoke.push({ mesh: smoke, phase, speed, baseX, baseZ });
      },
    };
  }

  const levelCullZones: Array<{ root: THREE.Object3D; rect: GroundRect }> = [];
  const LEVEL_CULL_MARGIN = 10;

  for (const zone of LEVEL_ZONES) {
    const levelContext = createLevelContext(zone);
    LEVEL_BUILDERS[zone.id](levelContext);
    buildLevelApron(levelContext);
    levelCullZones.push({ root: levelContext.root, rect: levelZoneRect(zone) });
  }

  const cutscenePresenter = createCutscenePresenter(scene, targets, animateCosmetics);

  function rectDistanceXZ(px: number, pz: number, rect: GroundRect) {
    const dx = Math.max(rect.minX - px, 0, px - rect.maxX);
    const dz = Math.max(rect.minZ - pz, 0, pz - rect.maxZ);
    return Math.hypot(dx, dz);
  }

  function animateCosmetics(t: number) {
    for (const item of lanternLights) {
      if (item.flicker === 'erratic') {
        const pulse = Math.sin(t * 2.1 + item.phase) * Math.sin(t * 9.3 + item.phase * 2.3);
        const surge = pulse > 0.72 ? 1 : 0;
        item.light.intensity = item.base * surge * (0.6 + Math.sin(t * 31.0 + item.phase) * 0.4);
      } else {
        item.light.intensity = item.base + Math.sin(t * 6.3 + item.phase) * 0.45 + Math.sin(t * 13.7 + item.phase * 1.7) * 0.22;
      }
    }
    for (const item of candleFlames) {
      const sy = 0.9 + Math.sin(t * 9.5 + item.phase) * 0.12 + Math.sin(t * 17.3 + item.phase * 1.4) * 0.06;
      const sx = 0.95 + Math.cos(t * 11.2 + item.phase) * 0.07;
      item.flame.scale.set(sx, sy, sx);
      item.flame.rotation.z = Math.sin(t * 7.8 + item.phase) * 0.08;
      item.core.scale.set(sx, sy, sx);
      item.core.rotation.z = item.flame.rotation.z;
      const haloScale = 0.92 + Math.sin(t * 8.4 + item.phase) * 0.14;
      item.halo.scale.setScalar(haloScale);
    }
    for (const ember of incenseEmbers) {
      const s = 0.85 + Math.sin(t * 7.2 + ember.phase) * 0.25;
      ember.mesh.scale.setScalar(s);
    }
    for (const puff of incenseSmoke) {
      const cycle = (t * puff.speed + puff.phase) % 1;
      puff.mesh.position.y = 1.24 + cycle * 0.92;
      puff.mesh.position.x = puff.baseX + Math.sin(t * 1.5 + puff.phase * 3) * (0.04 + cycle * 0.08);
      puff.mesh.position.z = puff.baseZ + Math.cos(t * 1.2 + puff.phase * 2) * (0.03 + cycle * 0.05);
      const scale = 0.65 + cycle * 1.85;
      puff.mesh.scale.set(scale, scale * 1.15, scale);
    }
  }

  function update(_dt: number, context?: WorldContext) {
    if (disposed) return;
    const t = context?.time ?? 0;
    const playerPosition = context?.playerPosition;
    if (playerPosition) {
      const [px, , pz] = playerPosition;
      for (const zoneCull of levelCullZones) {
        zoneCull.root.visible = rectDistanceXZ(px, pz, zoneCull.rect) <= LEVEL_CULL_MARGIN;
      }
    } else {
      for (const zoneCull of levelCullZones) zoneCull.root.visible = true;
    }
    for (const id of ['village-gate', 'house-front'] as const) {
      const runtime = doorRuntimes[id];
      if (!runtime) continue;
      runtime.update(Boolean(context?.state?.doors?.[id]?.open), context?.peekingDoorId === id, _dt);
      const target = doorTargets[id];
      if (target) target.actions = context?.state?.doors?.[id]?.open ? ['close'] : ['open'];
    }
    animateCosmetics(t);
    scene.updateMatrixWorld(true);
  }

  const colliderRefs = [...colliders], occluderRefs = [...occluders], targetRefs = [...targets];
  const gateTargetPosition = gateTarget.position, houseTargetPosition = houseTarget.position;
  const sameMembers = <T>(array: T[], refs: T[]) => array.length === refs.length && array.every((item, index) => refs[index] === item);
  const ownValue = (value: object, key: string): unknown => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    return descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value') ? descriptor.value : undefined;
  };
  const plainRecord = (value: unknown): value is Record<string, unknown> => {
    if (value === null || typeof value !== 'object') return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  };
  const doorFlag = (value: unknown): boolean | undefined => {
    if (!plainRecord(value)) return undefined;
    const open = ownValue(value, 'open');
    return typeof open === 'boolean' ? open : undefined;
  };
  const readyActions = (target: InteractionTarget, id: DoorId, object: THREE.Object3D, position: THREE.Vector3, reach: number): InteractionTarget['actions'] | null => {
    if (doorTargets[id] !== target || target.id !== id || target.object !== object
      || target.position !== position || target.reach !== reach
      || ![position.x, position.y, position.z].every(Number.isFinite)) return null;
    const actions = ownValue(target, 'actions');
    if (!Array.isArray(actions) || Object.getPrototypeOf(actions) !== Array.prototype || ownValue(actions, 'length') !== 1) return null;
    const action = Object.getOwnPropertyDescriptor(actions, '0'), length = Object.getOwnPropertyDescriptor(actions, 'length');
    return action && Object.prototype.hasOwnProperty.call(action, 'value') && action.writable === true
      && (action.value === 'open' || action.value === 'close') && length?.writable === true ? actions : null;
  };
  function prepareRunDoors(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean {
    let prepared: { gateOpen: boolean; houseOpen: boolean; gateActions: InteractionTarget['actions']; houseActions: InteractionTarget['actions'] };
    try {
      if (disposed || !plainRecord(doors) || world.scene !== scene || world.colliders !== colliders
        || world.occluders !== occluders || world.targets !== targets
        || !sameMembers(colliders, colliderRefs) || !sameMembers(occluders, occluderRefs) || !sameMembers(targets, targetRefs)) return false;
      const gateOpen = doorFlag(ownValue(doors, 'village-gate')), houseOpen = doorFlag(ownValue(doors, 'house-front'));
      if (gateOpen === undefined || houseOpen === undefined || doorRuntimes['village-gate'] !== gateRuntime || doorRuntimes['house-front'] !== frontDoor
        || typeof gateRuntime.canPrepareRunPose !== 'function' || typeof gateRuntime.prepareRunPose !== 'function'
        || typeof frontDoor.canPrepareRunPose !== 'function' || typeof frontDoor.prepareRunPose !== 'function'
        || !gateRuntime.canPrepareRunPose(gateOpen) || !frontDoor.canPrepareRunPose(houseOpen)) return false;
      const gateActions = readyActions(gateTarget, 'village-gate', gateDoors, gateTargetPosition, 2.45);
      const houseActions = readyActions(houseTarget, 'house-front', frontDoor.group, houseTargetPosition, 2.25);
      if (!gateActions || !houseActions) return false;
      prepared = { gateOpen, houseOpen, gateActions, houseActions };
    } catch { return false; }
    gateRuntime.prepareRunPose(prepared.gateOpen);
    frontDoor.prepareRunPose(prepared.houseOpen);
    prepared.gateActions[0] = prepared.gateOpen ? 'close' : 'open';
    prepared.houseActions[0] = prepared.houseOpen ? 'close' : 'open';
    return true;
  }

  const world: GameWorld = {
    scene,
    spawn,
    targets,
    colliders,
    occluders,
    cutscenes: cutscenePresenter,
    prepareRunDoors,
    update,
    dispose() {
      if (disposed) return;
      disposed = true;
      cutscenePresenter.skip();
      for (const door of Object.values(doorRuntimes)) door?.dispose();
      moon.dispose();
      hemiLight.dispose();
      for (const item of lanternLights) item.light.dispose();
      lanternLights.length = 0;
      candleFlames.length = 0;
      incenseEmbers.length = 0;
      incenseSmoke.length = 0;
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
  return world;
}

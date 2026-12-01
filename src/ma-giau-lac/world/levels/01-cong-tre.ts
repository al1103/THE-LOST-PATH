import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

interface FencePostSpec {
  x: number;
  height: number;
  lean: number;
  tilt: number;
}

const SNAPPED_POST_HEIGHT = 0.7;

interface FenceRailSpec {
  fromX: number;
  toX: number;
  fromHeight: number;
  toHeight: number;
  zDrift: number;
  solid: boolean;
}

const FENCE_POST_X = [-1.95, -1.21, -0.47, 0.27, 1.01, 1.75, 2.49] as const;
const MARKER_PILLAR_X = -2.55;
const SOUTH_FENCE_Z = -1.75;
const NORTH_FENCE_Z = 0.75;

const SOUTH_POSTS: readonly FencePostSpec[] = [
  { x: FENCE_POST_X[0], height: 1.14, lean: 0.04, tilt: -0.03 },
  { x: FENCE_POST_X[1], height: 1.08, lean: -0.07, tilt: 0.04 },
  { x: FENCE_POST_X[2], height: 0.52, lean: 0.23, tilt: 0.07 },
  { x: FENCE_POST_X[3], height: 1.11, lean: 0.05, tilt: -0.02 },
  { x: FENCE_POST_X[4], height: 1.05, lean: -0.06, tilt: 0.03 },
  { x: FENCE_POST_X[5], height: 0.44, lean: -0.26, tilt: 0.05 },
  { x: FENCE_POST_X[6], height: 1.0, lean: 0.12, tilt: 0.04 },
];

const NORTH_POSTS: readonly FencePostSpec[] = [
  { x: FENCE_POST_X[0], height: 1.18, lean: -0.04, tilt: 0.02 },
  { x: FENCE_POST_X[1], height: 1.1, lean: 0.06, tilt: -0.03 },
  { x: FENCE_POST_X[2], height: 1.06, lean: -0.05, tilt: 0.04 },
  { x: FENCE_POST_X[3], height: 0.3, lean: 0.14, tilt: 0.05 },
  { x: FENCE_POST_X[5], height: 0.26, lean: -0.17, tilt: 0.04 },
  { x: FENCE_POST_X[6], height: 1.03, lean: 0.08, tilt: -0.03 },
];

const SOUTH_RAILS: readonly FenceRailSpec[] = [
  { fromX: -2.42, toX: -1.95, fromHeight: 0.42, toHeight: 0.4, zDrift: 0.01, solid: true },
  { fromX: -1.95, toX: -1.21, fromHeight: 0.4, toHeight: 0.37, zDrift: -0.02, solid: true },
  { fromX: -1.21, toX: -0.47, fromHeight: 0.37, toHeight: 0.3, zDrift: 0.03, solid: true },
  { fromX: -0.47, toX: 0.27, fromHeight: 0.3, toHeight: 0.38, zDrift: 0.06, solid: true },
  { fromX: 0.27, toX: 1.01, fromHeight: 0.41, toHeight: 0.39, zDrift: -0.02, solid: true },
  { fromX: 1.01, toX: 1.75, fromHeight: 0.39, toHeight: 0.26, zDrift: 0.02, solid: true },
  { fromX: 1.75, toX: 2.49, fromHeight: 0.22, toHeight: 0.11, zDrift: -0.08, solid: true },
  { fromX: -2.42, toX: -1.95, fromHeight: 0.86, toHeight: 0.84, zDrift: 0.01, solid: false },
  { fromX: -1.95, toX: -1.21, fromHeight: 0.84, toHeight: 0.8, zDrift: -0.02, solid: false },
  { fromX: -0.2, toX: 0.4, fromHeight: 0.44, toHeight: 0.08, zDrift: -0.2, solid: false },
  { fromX: 0.27, toX: 1.01, fromHeight: 0.85, toHeight: 0.82, zDrift: -0.01, solid: false },
];

const NORTH_RAILS: readonly FenceRailSpec[] = [
  { fromX: -2.42, toX: -1.95, fromHeight: 0.43, toHeight: 0.41, zDrift: -0.01, solid: true },
  { fromX: -1.95, toX: -1.21, fromHeight: 0.41, toHeight: 0.4, zDrift: 0.02, solid: true },
  { fromX: -1.21, toX: -0.47, fromHeight: 0.4, toHeight: 0.38, zDrift: -0.02, solid: true },
  { fromX: 1.75, toX: 2.49, fromHeight: 0.3, toHeight: 0.4, zDrift: 0.03, solid: true },
  { fromX: -2.42, toX: -1.95, fromHeight: 0.87, toHeight: 0.85, zDrift: -0.01, solid: false },
  { fromX: -1.95, toX: -1.21, fromHeight: 0.85, toHeight: 0.83, zDrift: 0.02, solid: false },
  { fromX: -1.21, toX: -0.47, fromHeight: 0.83, toHeight: 0.58, zDrift: 0.05, solid: false },
];

export function buildLevel01(ctx: LevelContext): void {
  const palette = ctx.palette;
  const prefix = ctx.zone.rootName;
  const H = ctx.H;
  const surfaceY = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;

  const pad = ctx.box(
    `${prefix}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const track = ctx.box(`${prefix}-approach-track`, [6.3, 0.03, 1.92], [-0.05, surfaceY + 0.015, -0.5], palette.lane);
  track.castShadow = false;

  [-1.58, 0.6].forEach((vergeZ, index) => {
    const verge = ctx.box(`${prefix}-track-verge-${index}`, [6.3, 0.026, 0.3], [-0.05, surfaceY + 0.013, vergeZ], palette.packedEarth);
    verge.castShadow = false;
  });

  [-2.4, -1.0, 0.45, 1.85].forEach((rutX, index) => {
    const near = ctx.box(`${prefix}-cart-rut-near-${index}`, [1.22, 0.012, 0.1], [rutX, surfaceY + 0.036, -0.88 + (index % 2) * 0.04], palette.mudWallDark);
    near.rotation.y = ((index % 3) - 1) * 0.04;
    near.castShadow = false;
    const far = ctx.box(`${prefix}-cart-rut-far-${index}`, [1.22, 0.012, 0.1], [rutX + 0.14, surfaceY + 0.036, -0.12 - (index % 2) * 0.04], palette.packedEarth);
    far.rotation.y = ((index % 3) - 1) * -0.03;
    far.castShadow = false;
  });

  const lashingGeometry = ctx.own(new THREE.TorusGeometry(0.052, 0.012, 5, 9));
  const coilGeometry = ctx.own(new THREE.TorusGeometry(0.105, 0.016, 5, 12));
  const basketRimGeometry = ctx.own(new THREE.TorusGeometry(0.265, 0.018, 5, 14));
  const basketBandGeometry = ctx.own(new THREE.TorusGeometry(0.235, 0.012, 5, 12));
  const weedBladeGeometry = ctx.own(new THREE.ConeGeometry(0.042, 0.46, 4));
  const splinterGeometry = ctx.own(new THREE.ConeGeometry(0.034, 0.17, 4));

  const lashing = (name: string, x: number, y: number, z: number, roll: number, parent?: THREE.Object3D) => {
    const ring = ctx.mesh(name, lashingGeometry, palette.hempRope, parent ?? ctx.root, false);
    ring.position.set(x, y, z);
    ring.rotation.set(H / 2, 0, roll);
    return ring;
  };

  const danglingCord = (name: string, x: number, y: number, z: number, drift: number) =>
    ctx.clampSegment(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(x + drift, y - 0.24 - Math.abs(drift), z + drift * 0.6),
      0.007,
      0.009,
      palette.hempRope,
      name,
      ctx.root,
      false,
    );

  const splinter = (name: string, parent: THREE.Object3D, x: number, y: number, z: number, lean: number, spin: number) => {
    const shard = ctx.mesh(name, splinterGeometry, palette.bambooDry, parent, false);
    shard.position.set(x, y, z);
    shard.rotation.set(lean, spin, lean * 0.6);
    return shard;
  };

  const buildMarkerPillar = (name: string, x: number, z: number, shaftHeight: number, capped: boolean, lean: number, yaw: number) => {
    const pillar = ctx.group(name, [x, 0, z]);
    pillar.rotation.y = yaw;
    ctx.cylinder(`${name}-flared-stone-footing`, 0.3, 0.44, 0.2, [0, surfaceY + 0.07, 0], palette.sootStone, pillar, 9);
    ctx.cylinder(`${name}-mossy-plinth`, 0.24, 0.31, 0.11, [0, surfaceY + 0.205, 0], palette.mossyBase, pillar, 9);
    const shaft = ctx.box(`${name}-concrete-shaft`, [0.29, shaftHeight, 0.29], [0, surfaceY + 0.24 + shaftHeight / 2, 0], palette.concretePillar, pillar);
    shaft.rotation.z = lean;
    ctx.addColliderFrom(shaft);
    const damp = ctx.box(`${name}-damp-mold-front`, [0.21, shaftHeight * 0.58, 0.016], [0, surfaceY + 0.3 + shaftHeight * 0.28, 0.151], palette.concreteMold, pillar);
    damp.rotation.z = lean;
    const streak = ctx.box(`${name}-damp-mold-side`, [0.016, shaftHeight * 0.46, 0.17], [0.151, surfaceY + 0.34 + shaftHeight * 0.22, -0.03], palette.concreteDark, pillar);
    streak.rotation.z = lean;
    const crack = ctx.box(`${name}-hairline-crack`, [0.016, shaftHeight * 0.52, 0.013], [0.07, surfaceY + 0.3 + shaftHeight * 0.4, 0.15], palette.concreteDark, pillar);
    crack.rotation.z = 0.24;
    const crackBranch = ctx.box(`${name}-hairline-crack-branch`, [0.013, shaftHeight * 0.25, 0.012], [-0.04, surfaceY + 0.28 + shaftHeight * 0.22, 0.15], palette.concreteDark, pillar);
    crackBranch.rotation.z = -0.44;
    const shaftTopY = surfaceY + 0.24 + shaftHeight;
    if (capped) {
      const cap = ctx.box(`${name}-chipped-cap`, [0.37, 0.085, 0.37], [0, shaftTopY + 0.04, 0], palette.concreteDark, pillar);
      cap.rotation.z = lean - 0.06;
      cap.rotation.y = 0.07;
      const chip = ctx.box(`${name}-cap-broken-corner`, [0.1, 0.06, 0.1], [0.16, shaftTopY + 0.015, -0.15], palette.concreteWall, pillar);
      chip.rotation.set(0.3, 0.5, 0.24);
    } else {
      [[-0.07, 0.04, 0.3], [0.06, -0.05, -0.5], [0.0, 0.09, 1.1]].forEach(([sx, sz, spin], index) => {
        const shard = ctx.box(`${name}-broken-crown-shard-${index}`, [0.12, 0.11, 0.1], [sx, shaftTopY + 0.03 + index * 0.012, sz], index === 1 ? palette.concreteWall : palette.concreteDark, pillar);
        shard.rotation.set(0.22 - index * 0.14, spin, 0.3 - index * 0.2);
      });
      const rebar = ctx.clampSegment(
        new THREE.Vector3(0.03, shaftTopY - 0.02, 0.05),
        new THREE.Vector3(0.11, shaftTopY + 0.19, -0.02),
        0.009,
        0.011,
        palette.rustedIron,
        `${name}-exposed-rebar`,
        pillar,
        false,
      );
      rebar.castShadow = false;
    }
    return pillar;
  };

  buildMarkerPillar(`${prefix}-marker-pillar-north`, MARKER_PILLAR_X, NORTH_FENCE_Z + 0.03, 1.02, true, 0.035, -0.12);
  const southPillar = buildMarkerPillar(`${prefix}-marker-pillar-south`, MARKER_PILLAR_X, SOUTH_FENCE_Z - 0.03, 0.74, false, -0.07, 0.26);

  const pillarWeb = ctx.box(`${prefix}-marker-pillar-north-cobweb`, [0.3, 0.26, 0.01], [MARKER_PILLAR_X + 0.2, surfaceY + 1.02, NORTH_FENCE_Z + 0.21], palette.cobweb);
  pillarWeb.rotation.set(0.1, -0.78, 0.4);
  pillarWeb.castShadow = false;
  pillarWeb.receiveShadow = false;
  pillarWeb.userData.outlineParameters = { visible: false };

  const buildFencePost = (name: string, spec: FencePostSpec, z: number) => {
    const post = ctx.cylinder(name, 0.044, 0.064, spec.height, [spec.x, surfaceY + spec.height / 2 - 0.05, z], palette.bamboo, ctx.root, 7);
    post.rotation.z = spec.lean;
    post.rotation.x = spec.tilt;
    ctx.addCollider(new THREE.Box3(
      ctx.toWorld(spec.x - 0.08, surfaceY - 0.02, z - 0.08),
      ctx.toWorld(spec.x + 0.08, surfaceY + spec.height - 0.05, z + 0.08),
    ));
    return post;
  };

  const buildFenceRail = (name: string, spec: FenceRailSpec, z: number) => {
    const rail = ctx.clampSegment(
      new THREE.Vector3(spec.fromX, surfaceY + spec.fromHeight, z),
      new THREE.Vector3(spec.toX, surfaceY + spec.toHeight, z + spec.zDrift),
      0.033,
      0.039,
      palette.bambooDry,
      name,
    );
    if (spec.solid) ctx.addColliderFrom(rail);
    return rail;
  };

  SOUTH_POSTS.forEach((spec, index) => {
    const post = buildFencePost(`${prefix}-south-fence-post-${index}`, spec, SOUTH_FENCE_Z);
    if (spec.height < SNAPPED_POST_HEIGHT) {
      splinter(`${prefix}-south-fence-post-${index}-splinter-a`, ctx.root, spec.x + 0.02, surfaceY + spec.height - 0.01, SOUTH_FENCE_Z + 0.01, 0.4, 0.6);
      splinter(`${prefix}-south-fence-post-${index}-splinter-b`, ctx.root, spec.x - 0.03, surfaceY + spec.height - 0.04, SOUTH_FENCE_Z - 0.02, -0.5, 2.1);
    }
    if (index % 2 === 0) lashing(`${prefix}-south-fence-lashing-${index}`, spec.x, surfaceY + Math.min(0.41, spec.height - 0.08), SOUTH_FENCE_Z, spec.lean);
    return post;
  });
  SOUTH_RAILS.forEach((spec, index) => buildFenceRail(`${prefix}-south-fence-rail-${index}`, spec, SOUTH_FENCE_Z));

  NORTH_POSTS.forEach((spec, index) => {
    buildFencePost(`${prefix}-north-fence-post-${index}`, spec, NORTH_FENCE_Z);
    if (spec.height < SNAPPED_POST_HEIGHT) {
      splinter(`${prefix}-north-fence-post-${index}-splinter-a`, ctx.root, spec.x - 0.02, surfaceY + spec.height + 0.01, NORTH_FENCE_Z + 0.02, -0.35, 1.2);
      splinter(`${prefix}-north-fence-post-${index}-splinter-b`, ctx.root, spec.x + 0.03, surfaceY + spec.height - 0.03, NORTH_FENCE_Z - 0.02, 0.55, 2.8);
    }
    if (index % 2 === 1) lashing(`${prefix}-north-fence-lashing-${index}`, spec.x, surfaceY + Math.min(0.42, spec.height - 0.08), NORTH_FENCE_Z, spec.lean);
  });
  NORTH_RAILS.forEach((spec, index) => buildFenceRail(`${prefix}-north-fence-rail-${index}`, spec, NORTH_FENCE_Z));

  danglingCord(`${prefix}-south-fence-cut-cord-0`, -1.21, surfaceY + 0.8, SOUTH_FENCE_Z + 0.02, 0.05);
  danglingCord(`${prefix}-south-fence-cut-cord-1`, 1.01, surfaceY + 0.78, SOUTH_FENCE_Z - 0.03, -0.07);
  danglingCord(`${prefix}-north-fence-cut-cord-0`, -0.47, surfaceY + 0.58, NORTH_FENCE_Z + 0.03, 0.06);
  danglingCord(`${prefix}-north-fence-cut-cord-1`, 2.49, surfaceY + 0.72, NORTH_FENCE_Z - 0.02, -0.05);

  const vineAnchors: readonly [number, number, number][] = [
    [-2.3, 0.88, SOUTH_FENCE_Z + 0.04],
    [-1.86, 0.74, SOUTH_FENCE_Z - 0.03],
    [-1.52, 0.86, SOUTH_FENCE_Z + 0.02],
    [-1.18, 0.66, SOUTH_FENCE_Z - 0.04],
  ];
  for (let index = 0; index < vineAnchors.length - 1; index++) {
    const [ax, ay, az] = vineAnchors[index];
    const [bx, by, bz] = vineAnchors[index + 1];
    ctx.clampSegment(
      new THREE.Vector3(ax, surfaceY + ay, az),
      new THREE.Vector3(bx, surfaceY + by, bz),
      0.012,
      0.016,
      palette.deadVine,
      `${prefix}-south-fence-dead-vine-${index}`,
      ctx.root,
      false,
    );
  }
  [[-2.08, 0.8], [-1.35, 0.74]].forEach(([tendrilX, tendrilY], index) => {
    ctx.clampSegment(
      new THREE.Vector3(tendrilX, surfaceY + tendrilY, SOUTH_FENCE_Z),
      new THREE.Vector3(tendrilX + 0.06, surfaceY + tendrilY - 0.46, SOUTH_FENCE_Z - 0.09),
      0.008,
      0.012,
      palette.deadVine,
      `${prefix}-south-fence-dead-vine-tendril-${index}`,
      ctx.root,
      false,
    );
  });

  const collapse = ctx.group(`${prefix}-collapsed-fence-run`, [0, 0, 0]);
  const fallenPost = ctx.clampSegment(
    new THREE.Vector3(-0.02, surfaceY + 0.075, 1.28),
    new THREE.Vector3(0.67, surfaceY + 0.06, 1.63),
    0.05,
    0.064,
    palette.bamboo,
    `${prefix}-collapsed-fence-fallen-post`,
    collapse,
  );
  ctx.addColliderFrom(fallenPost);
  const fallenRail = ctx.clampSegment(
    new THREE.Vector3(-0.09, surfaceY + 0.12, 1.58),
    new THREE.Vector3(0.79, surfaceY + 0.07, 1.3),
    0.033,
    0.039,
    palette.bambooDry,
    `${prefix}-collapsed-fence-fallen-rail-0`,
    collapse,
  );
  ctx.addColliderFrom(fallenRail);
  ctx.clampSegment(
    new THREE.Vector3(0.07, surfaceY + 0.21, 1.18),
    new THREE.Vector3(0.61, surfaceY + 0.06, 1.8),
    0.031,
    0.037,
    palette.bambooDry,
    `${prefix}-collapsed-fence-fallen-rail-1`,
    collapse,
  );
  ctx.clampSegment(
    new THREE.Vector3(0.27, surfaceY + 0.3, NORTH_FENCE_Z - 0.02),
    new THREE.Vector3(-0.02, surfaceY + 0.06, 1.12),
    0.03,
    0.036,
    palette.bambooDry,
    `${prefix}-collapsed-fence-leaning-rail`,
    collapse,
  );
  const ropeCoil = ctx.mesh(`${prefix}-collapsed-fence-rope-coil`, coilGeometry, palette.hempRope, collapse, false);
  ropeCoil.position.set(0.91, surfaceY + 0.022, 1.44);
  ropeCoil.rotation.set(H / 2, 0, 0.3);
  [[0.23, 1.12, 0.5], [0.83, 1.68, -0.8]].forEach(([shardX, shardZ, spin], index) => {
    const shard = ctx.box(`${prefix}-collapsed-fence-split-slat-${index}`, [0.26, 0.03, 0.055], [shardX, surfaceY + 0.03, shardZ], palette.bambooDry, collapse);
    shard.rotation.set(0.08, spin, 0.05);
  });

  const buildBananaClump = (name: string, x: number, z: number, trunkHeight: number, scale: number, leafAngles: readonly number[]) => {
    const clump = ctx.group(name, [x, 0, z]);
    const trunk = ctx.cylinder(`${name}-trunk`, 0.082 * scale, 0.15 * scale, trunkHeight, [0, surfaceY + trunkHeight / 2 - 0.04, 0], palette.foliage, clump, 8);
    trunk.rotation.z = 0.05;
    const trunkHalfWidth = 0.17 * scale;
    ctx.addCollider(new THREE.Box3(
      ctx.toWorld(x - trunkHalfWidth, surfaceY - 0.02, z - trunkHalfWidth),
      ctx.toWorld(x + trunkHalfWidth, surfaceY + trunkHeight - 0.04, z + trunkHalfWidth),
    ));
    ctx.cylinder(`${name}-dry-sheath`, 0.105 * scale, 0.142 * scale, 0.46, [0, surfaceY + 0.24, 0], palette.thatchDry, clump, 7);
    const crownY = surfaceY + trunkHeight - 0.07;
    leafAngles.forEach((angle, index) => {
      const leaf = ctx.group(`${name}-leaf-${index}`, [0, crownY, 0], clump);
      leaf.rotation.y = angle;
      leaf.rotation.z = -0.4 - (index % 3) * 0.17;
      const length = (0.68 + (index % 3) * 0.09) * scale;
      const bladeMaterial = index % 2 === 0 ? palette.bananaLeaf : palette.thatchDry;
      const rib = ctx.box(`${name}-leaf-${index}-rib`, [length * 1.04, 0.022, 0.024], [length * 0.5, 0.01, 0], palette.foliageLight, leaf);
      rib.rotation.z = 0.04;
      const bladeNear = ctx.box(`${name}-leaf-${index}-blade-near`, [length * 0.92, 0.013, 0.11 * scale], [length * 0.46, -0.004, 0.064 * scale], bladeMaterial, leaf);
      bladeNear.rotation.x = -0.22;
      const bladeFar = ctx.box(`${name}-leaf-${index}-blade-far`, [length * 0.62, 0.013, 0.088 * scale], [length * 0.34, -0.012, -0.058 * scale], bladeMaterial, leaf);
      bladeFar.rotation.x = 0.26;
      const tornFlap = ctx.box(`${name}-leaf-${index}-torn-flap`, [length * 0.26, 0.012, 0.07 * scale], [length * 0.84, -0.05, -0.05 * scale], palette.thatchDry, leaf);
      tornFlap.rotation.set(0.62, 0.18, -0.12);
    });
    return clump;
  };

  buildBananaClump(`${prefix}-banana-clump-north`, -2.15, 2.15, 1.42, 1, [0.32, 1.48, 2.62, 4.02, 5.3]);
  buildBananaClump(`${prefix}-banana-clump-south`, -2.02, -2.75, 1.08, 0.82, [0.9, 2.3, 3.8, 5.4]);

  const buildWeedTuft = (name: string, x: number, z: number, blades: number, scale: number) => {
    const tuft = ctx.group(name, [x, surfaceY, z]);
    for (let index = 0; index < blades; index++) {
      const angle = (index / blades) * Math.PI * 2 + x * 1.7;
      const blade = ctx.mesh(`${name}-blade-${index}`, weedBladeGeometry, index % 3 === 0 ? palette.reed : palette.foliage, tuft, false);
      blade.position.set(Math.cos(angle) * 0.06 * scale, 0.2 * scale, Math.sin(angle) * 0.06 * scale);
      blade.scale.setScalar(scale);
      blade.rotation.set(Math.sin(angle) * 0.38, angle, Math.cos(angle) * 0.38);
      blade.castShadow = false;
    }
    return tuft;
  };

  ([
    [-2.9, 1.95, 5, 1.0],
    [-0.75, 1.18, 4, 0.82],
    [2.1, 1.05, 5, 0.94],
    [2.85, 2.5, 6, 1.12],
    [0.6, 0.86, 4, 0.7],
    [-1.6, -1.62, 4, 0.76],
    [-1.6, -2.1, 5, 0.98],
    [0.95, -2.2, 6, 1.06],
    [2.88, -0.95, 5, 0.9],
  ] as const).forEach(([weedX, weedZ, blades, scale], index) => {
    buildWeedTuft(`${prefix}-weed-tuft-${index}`, weedX, weedZ, blades, scale);
  });

  const slab = ctx.box(`${prefix}-buried-concrete-slab`, [0.72, 0.12, 0.5], [2.45, surfaceY + 0.008, 1.55], palette.concreteDark);
  slab.rotation.set(0.06, 0.42, -0.03);
  const slabMoss = ctx.box(`${prefix}-buried-concrete-slab-moss`, [0.42, 0.012, 0.3], [2.4, surfaceY + 0.07, 1.6], palette.mossyBase);
  slabMoss.rotation.set(0.06, 0.42, -0.03);
  slabMoss.castShadow = false;

  const buildBasket = (name: string, x: number, z: number, yaw: number) => {
    const basket = ctx.group(name, [x, surfaceY, z]);
    basket.rotation.y = yaw;
    ctx.cylinder(`${name}-woven-body`, 0.27, 0.19, 0.32, [0, 0.16, 0], palette.wattle, basket, 10);
    ctx.addCollider(new THREE.Box3(
      ctx.toWorld(x - 0.28, surfaceY, z - 0.28),
      ctx.toWorld(x + 0.28, surfaceY + 0.34, z + 0.28),
    ));
    const rim = ctx.mesh(`${name}-rim`, basketRimGeometry, palette.bambooDry, basket, false);
    rim.position.y = 0.315;
    rim.rotation.x = H / 2;
    const band = ctx.mesh(`${name}-weave-band`, basketBandGeometry, palette.bambooDry, basket, false);
    band.position.y = 0.11;
    band.rotation.x = H / 2;
    [[0.0, 0.26, 0.26], [1.9, -0.22, 0.14], [3.6, 0.1, -0.24]].forEach(([spin, slatX, slatZ], index) => {
      const slat = ctx.box(`${name}-broken-slat-${index}`, [0.03, 0.2, 0.012], [slatX, 0.38, slatZ], palette.bambooDry, basket);
      slat.rotation.set(0.24, spin, 0.3 - index * 0.2);
    });
    return basket;
  };

  const standingBasket = buildBasket(`${prefix}-torn-basket-standing`, -1.25, 1.55, 0.6);

  const tippedBasket = ctx.group(`${prefix}-torn-basket-tipped`, [2.3, surfaceY + 0.24, -2.5]);
  tippedBasket.rotation.set(0.1, -0.7, 1.46);
  ctx.cylinder(`${prefix}-torn-basket-tipped-woven-body`, 0.26, 0.185, 0.33, [0, 0, 0], palette.wattle, tippedBasket, 10);
  const tippedRim = ctx.mesh(`${prefix}-torn-basket-tipped-rim`, basketRimGeometry, palette.bambooDry, tippedBasket, false);
  tippedRim.position.y = 0.165;
  tippedRim.rotation.x = H / 2;
  const tippedBand = ctx.mesh(`${prefix}-torn-basket-tipped-band`, basketBandGeometry, palette.bambooDry, tippedBasket, false);
  tippedBand.position.y = -0.06;
  tippedBand.rotation.x = H / 2;
  const tippedSlat = ctx.box(`${prefix}-torn-basket-tipped-broken-slat`, [0.028, 0.22, 0.012], [0.08, 0.2, 0.1], palette.bambooDry, tippedBasket);
  tippedSlat.rotation.set(0.3, 0.9, 0.5);

  const tray = ctx.group(`${prefix}-torn-winnow-tray`, [-0.62, surfaceY + 0.29, -2.03]);
  tray.rotation.set(-1.08, 0.32, 0.12);
  ctx.cylinder(`${prefix}-torn-winnow-tray-dish`, 0.3, 0.28, 0.05, [0, 0, 0], palette.wattle, tray, 12);
  const trayRim = ctx.mesh(`${prefix}-torn-winnow-tray-rim`, basketRimGeometry, palette.bambooDry, tray, false);
  trayRim.rotation.x = H / 2;
  trayRim.position.y = 0.025;
  trayRim.scale.setScalar(1.1);
  const trayHoleSlat = ctx.box(`${prefix}-torn-winnow-tray-split`, [0.2, 0.014, 0.03], [0.06, 0.035, -0.04], palette.bambooDry, tray);
  trayHoleSlat.rotation.set(0.2, 0.4, 0.1);

  const carryPoleA = ctx.clampSegment(
    new THREE.Vector3(0.55, surfaceY + 0.05, -2.45),
    new THREE.Vector3(1.45, surfaceY + 0.04, -2.72),
    0.026,
    0.031,
    palette.bambooDry,
    `${prefix}-broken-carry-pole-a`,
  );
  carryPoleA.receiveShadow = true;
  ctx.clampSegment(
    new THREE.Vector3(1.5, surfaceY + 0.045, -2.68),
    new THREE.Vector3(2.0, surfaceY + 0.09, -2.98),
    0.024,
    0.03,
    palette.bambooDry,
    `${prefix}-broken-carry-pole-b`,
  );
  splinter(`${prefix}-broken-carry-pole-splinter-a`, ctx.root, 1.47, surfaceY + 0.05, -2.74, 1.4, 0.4);
  splinter(`${prefix}-broken-carry-pole-splinter-b`, ctx.root, 1.53, surfaceY + 0.06, -2.64, -1.5, 0.7);
  const poleLoop = ctx.mesh(`${prefix}-broken-carry-pole-rope-loop`, coilGeometry, palette.hempRope, ctx.root, false);
  poleLoop.position.set(0.68, surfaceY + 0.02, -2.41);
  poleLoop.rotation.set(H / 2, 0, -0.4);
  ctx.clampSegment(
    new THREE.Vector3(0.3, surfaceY + 0.07, -2.05),
    new THREE.Vector3(1.25, surfaceY + 0.05, -2.3),
    0.032,
    0.038,
    palette.bambooDry,
    `${prefix}-fallen-fence-rail-south`,
  );

  const signpost = ctx.group(`${prefix}-leaning-signpost`, [1.5, 0, 2.3]);
  signpost.rotation.y = -0.38;
  const mastLean = 0.13;
  const mastHalfHeight = 0.975;
  const mastCenterY = surfaceY + 0.9;
  const mast = ctx.cylinder(`${prefix}-leaning-signpost-mast`, 0.055, 0.078, mastHalfHeight * 2, [0, mastCenterY, 0], palette.wood, signpost, 8);
  mast.rotation.z = mastLean;
  ctx.addColliderFrom(mast);
  const mastTopX = -Math.sin(mastLean) * mastHalfHeight;
  const mastTopY = mastCenterY + Math.cos(mastLean) * mastHalfHeight;
  const armY = mastTopY - 0.21;
  const armCenterX = mastTopX - 0.19;
  const arm = ctx.box(`${prefix}-leaning-signpost-board`, [0.68, 0.13, 0.028], [armCenterX, armY, 0.02], palette.woodLight, signpost);
  arm.rotation.set(0.04, 0.12, 0.085);
  const armInk = ctx.box(`${prefix}-leaning-signpost-faded-script`, [0.4, 0.05, 0.006], [armCenterX - 0.05, armY + 0.005, 0.038], palette.ink, signpost);
  armInk.rotation.set(0.04, 0.12, 0.085);
  armInk.castShadow = false;
  const armSplit = ctx.box(`${prefix}-leaning-signpost-board-split`, [0.17, 0.045, 0.024], [armCenterX - 0.36, armY - 0.06, 0.01], palette.wood, signpost);
  armSplit.rotation.set(0.1, 0.1, -0.42);
  lashing(`${prefix}-leaning-signpost-lashing`, mastTopX + 0.012, armY + 0.01, 0.0, mastLean, signpost);

  ([
    [armCenterX - 0.29, 0.046, 0.44, palette.fadedRedCloth, 0.07],
    [armCenterX - 0.22, 0.034, 0.3, palette.fadedIndigoCloth, -0.12],
    [armCenterX + 0.26, 0.04, 0.37, palette.fadedRedCloth, 0.15],
  ] as const).forEach(([clothX, clothWidth, clothHeight, clothMaterial, clothLean], index) => {
    const strip = ctx.box(`${prefix}-leaning-signpost-cloth-${index}`, [clothWidth, clothHeight, 0.01], [clothX, armY - 0.07 - clothHeight / 2, 0.03], clothMaterial, signpost);
    strip.rotation.set(0.06, 0.1, clothLean);
    strip.castShadow = false;
  });
  const sash = ctx.box(`${prefix}-leaning-signpost-sash`, [0.14, 0.11, 0.14], [mastTopX * 0.52, surfaceY + 0.96, 0], palette.fadedIndigoCloth, signpost);
  sash.rotation.set(0.05, 0.4, mastLean);
  const sashTail = ctx.box(`${prefix}-leaning-signpost-sash-tail`, [0.045, 0.33, 0.012], [mastTopX * 0.52 + 0.07, surfaceY + 0.8, 0.05], palette.fadedIndigoCloth, signpost);
  sashTail.rotation.set(0.08, 0.4, -0.16);
  sashTail.castShadow = false;

  const lanternHookX = armCenterX + 0.18;
  const lanternY = armY - 0.42;
  ctx.cylinder(`${prefix}-signpost-lantern-hook`, 0.008, 0.008, 0.2, [lanternHookX, armY - 0.115, 0.02], palette.rustedIron, signpost, 6);
  const lantern = ctx.buildOilLantern(`${prefix}-signpost-oil-lantern`, [lanternHookX, lanternY, 0.02], signpost);
  const lanternGlow = new THREE.PointLight(0xffa247, 1.55, 3.4, 2);
  lanternGlow.name = `${prefix}-signpost-lantern-glow`;
  lanternGlow.castShadow = false;
  lantern.add(lanternGlow);
  ctx.addLanternLight(lanternGlow, 1.55, 1.7);
  const lanternFlame = lantern.getObjectByName(`${prefix}-signpost-oil-lantern-flame`);
  if (lanternFlame instanceof THREE.Mesh) {
    const flameCore = ctx.mesh(`${prefix}-signpost-oil-lantern-flame-core`, ctx.own(new THREE.ConeGeometry(0.022, 0.082, 5)), palette.candleCore, lantern, false);
    flameCore.position.set(0, -0.02, 0);
    flameCore.castShadow = false;
    flameCore.receiveShadow = false;
    flameCore.userData.outlineParameters = { visible: false };
    const flameHalo = ctx.mesh(`${prefix}-signpost-oil-lantern-flame-halo`, ctx.own(new THREE.PlaneGeometry(0.19, 0.23)), palette.candleHalo, lantern, false);
    flameHalo.position.set(0, -0.005, 0.006);
    flameHalo.castShadow = false;
    flameHalo.receiveShadow = false;
    flameHalo.userData.outlineParameters = { visible: false };
    ctx.addCandleFlame(lanternFlame, flameCore, flameHalo, 2.15);
  }

  const ashRing = ctx.cylinder(`${prefix}-cold-ash-ring`, 0.26, 0.3, 0.04, [-1.85, surfaceY + 0.012, -2.3], palette.ashPile, ctx.root, 10);
  ashRing.castShadow = false;
  [[-2.0, -2.42, 0.5], [-1.68, -2.2, -0.7]].forEach(([charX, charZ, spin], index) => {
    const char = ctx.box(`${prefix}-cold-ash-charred-stick-${index}`, [0.2, 0.026, 0.03], [charX, surfaceY + 0.03, charZ], palette.charScar, ctx.root);
    char.rotation.set(0.06, spin, 0.04);
    char.castShadow = false;
  });

  ctx.addTarget({
    id: 'level01-coc-chi-duong',
    label: 'Cột chỉ đường buộc vải bạc màu',
    actions: ['inspect'],
    object: signpost,
    position: ctx.worldPositionOf(arm),
    reach: 1.9,
  });
  ctx.addTarget({
    id: 'level01-tru-moc-be-tong',
    label: 'Trụ mốc bê tông nứt mốc',
    actions: ['inspect'],
    object: southPillar,
    position: ctx.toWorld(MARKER_PILLAR_X, surfaceY + 0.78, SOUTH_FENCE_Z - 0.03),
    reach: 1.7,
  });
  ctx.addTarget({
    id: 'level01-rao-tre-sap',
    label: 'Đoạn rào tre sập',
    actions: ['inspect'],
    object: collapse,
    position: ctx.toWorld(0.37, surfaceY + 0.3, 1.46),
    reach: 1.8,
  });
  ctx.addTarget({
    id: 'level01-so-tre-rach',
    label: 'Sọt tre rách bỏ lăn lóc',
    actions: ['inspect'],
    object: standingBasket,
    position: ctx.toWorld(-1.25, surfaceY + 0.26, 1.55),
    reach: 1.6,
  });
}

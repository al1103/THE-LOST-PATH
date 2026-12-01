import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

const WELL_CENTER_X = -0.45;
const WELL_CENTER_Z = 0;
const WELL_BLOCK_COUNT = 10;
const WELL_BLOCK_RADIUS = 0.56;
const WELL_BLOCK_DEPTH = 0.2;
const WELL_BLOCK_WIDTH = 0.4;
const WELL_WALL_HEIGHT = 0.66;
const WELL_RIM_RADIUS = 0.655;
const WELL_RIM_DEPTH = 0.28;
const WELL_RIM_WIDTH = 0.47;
const WELL_RIM_THICKNESS = 0.13;
const WELL_MOUTH_RADIUS = 0.45;
const PAPER_NOOK_ANGLE = 0.35;
const PAPER_NOOK_RADIUS = 0.82;
const PAPER_NOOK_HEIGHT = 0.6;
const WINDLASS_SPAN = 0.95;
const WINDLASS_POST_HEIGHT = 1.42;
const WINDLASS_POST_BASE = 0.18;
const WINDLASS_BEAM_OFFSET = 1.62;
const WINDLASS_DRUM_OFFSET = 1.18;

export function buildLevel02(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const g = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const quarterTurn = ctx.H / 2;
  const p = ctx.palette;

  let noiseSeed = 0x4c7f21a3 >>> 0;
  const random = () => {
    noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
    return noiseSeed / 4294967296;
  };
  const jitter = (amount: number) => (random() - 0.5) * 2 * amount;

  const shaftLining = ctx.matte(0x14110d, {
    side: THREE.BackSide,
    map: ctx.surfaceTexture('level02-well-shaft-damp', 96, 'concrete', [2, 4]),
  });
  const shaftVoid = ctx.matte(0x040403);
  const dampStain = ctx.matte(0x1f1c16, {
    map: ctx.surfaceTexture('level02-well-damp-stain', 64, 'concrete', [1, 1]),
  });

  const apron = ctx.group('level02-stone-apron', [WELL_CENTER_X, 0, WELL_CENTER_Z]);
  const slabMaterials = [p.concreteWall, p.concreteDark, p.concreteWall, p.concreteMold, p.sootStone];
  const slabRings = [
    { radius: 0.96, count: 10, span: 0.52, depth: 0.46 },
    { radius: 1.52, count: 14, span: 0.58, depth: 0.52 },
    { radius: 2.08, count: 17, span: 0.6, depth: 0.5 },
  ];
  let slabIndex = 0;
  for (const ring of slabRings) {
    for (let step = 0; step < ring.count; step++) {
      const angle = (step / ring.count) * Math.PI * 2 + ring.radius;
      const radius = ring.radius + jitter(0.045);
      const slab = ctx.box(
        `level02-apron-slab-${slabIndex}`,
        [ring.depth + jitter(0.05), 0.08, ring.span + jitter(0.05)],
        [Math.cos(angle) * radius, g + 0.012 + random() * 0.018, Math.sin(angle) * radius],
        slabMaterials[slabIndex % slabMaterials.length],
        apron,
      );
      slab.rotation.y = -angle + jitter(0.09);
      slab.rotateX(jitter(0.045));
      slab.rotateZ(jitter(0.05));
      slab.castShadow = false;
      slabIndex++;
    }
  }

  const rubbleSpots: Array<[number, number, number]> = [
    [0.84, -1.2, 0.22],
    [-1.3, 1.04, 0.18],
    [1.56, 1.46, 0.15],
    [-0.94, -1.74, 0.2],
  ];
  rubbleSpots.forEach(([rx, rz, size], index) => {
    const chunk = ctx.box(
      `level02-apron-broken-chunk-${index}`,
      [size, size * 0.52, size * 0.86],
      [rx, g + size * 0.26, rz],
      index % 2 === 0 ? p.sootStone : p.concreteMold,
      apron,
    );
    chunk.rotation.set(jitter(0.2), random() * 3.1, jitter(0.18));
  });

  const puddleGeometry = ctx.own(new THREE.CircleGeometry(0.3, 14));
  const puddleSpots: Array<[number, number, number]> = [
    [1.06, 0.98, 1.0],
    [-1.2, -1.1, 0.74],
    [0.28, -1.64, 0.56],
  ];
  puddleSpots.forEach(([px, pz, scale], index) => {
    const puddle = ctx.mesh(`level02-standing-puddle-${index}`, puddleGeometry, p.water, apron, false);
    puddle.position.set(px, g + 0.056, pz);
    puddle.rotation.x = -quarterTurn;
    puddle.scale.set(scale, scale * 0.82, 1);
    puddle.castShadow = false;
    puddle.receiveShadow = false;
  });

  const ropeCoilGeometry = ctx.own(new THREE.TorusGeometry(0.17, 0.025, 5, 14));
  for (let loop = 0; loop < 2; loop++) {
    const groundCoil = ctx.mesh(`level02-discarded-rope-coil-${loop}`, ropeCoilGeometry, p.hempRope, apron, false);
    groundCoil.position.set(0.92 + loop * 0.03, g + 0.03 + loop * 0.03, -1.08 - loop * 0.04);
    groundCoil.rotation.set(-quarterTurn, 0, loop * 0.4);
    groundCoil.scale.set(1, 0.92 - loop * 0.1, 1);
  }

  const well = ctx.group('level02-well', [WELL_CENTER_X, 0, WELL_CENTER_Z]);
  const blockMaterials = [p.sootStone, p.concreteMold, p.concreteDark, p.mossyBase];
  for (let block = 0; block < WELL_BLOCK_COUNT; block++) {
    const angle = (block / WELL_BLOCK_COUNT) * Math.PI * 2;
    const crumbled = block === 7 ? -0.17 : jitter(0.022);
    const height = WELL_WALL_HEIGHT + crumbled;
    const radius = WELL_BLOCK_RADIUS + jitter(0.01);
    const stone = ctx.box(
      `level02-well-wall-block-${block}`,
      [WELL_BLOCK_DEPTH, height, WELL_BLOCK_WIDTH],
      [Math.cos(angle) * radius, g + height / 2, Math.sin(angle) * radius],
      blockMaterials[block % blockMaterials.length],
      well,
    );
    stone.rotation.y = -angle;
    stone.rotateZ(jitter(0.018));
    ctx.addColliderFrom(stone);

    const stain = ctx.box(
      `level02-well-wall-stain-${block}`,
      [0.03, height * 0.66, WELL_BLOCK_WIDTH * 0.42],
      [Math.cos(angle) * (radius + 0.103), g + height * 0.36, Math.sin(angle) * (radius + 0.103)],
      block % 3 === 0 ? dampStain : p.charScar,
      well,
    );
    stain.rotation.y = -angle;
    stain.castShadow = false;

    const mossFoot = ctx.box(
      `level02-well-wall-moss-foot-${block}`,
      [0.035, 0.17, WELL_BLOCK_WIDTH * 0.78],
      [Math.cos(angle) * (radius + 0.1), g + 0.085, Math.sin(angle) * (radius + 0.1)],
      p.mossyBase,
      well,
    );
    mossFoot.rotation.y = -angle;
    mossFoot.castShadow = false;
  }

  const rimMaterials = [p.concreteMold, p.sootStone, p.concreteDark];
  for (let rim = 0; rim < WELL_BLOCK_COUNT; rim++) {
    if (rim === 7) continue;
    const angle = (rim / WELL_BLOCK_COUNT) * Math.PI * 2 + 0.31;
    const slipped = rim === 2 ? 0.07 : 0;
    const radius = WELL_RIM_RADIUS + slipped + jitter(0.012);
    const ledge = ctx.box(
      `level02-well-rim-ledge-${rim}`,
      [WELL_RIM_DEPTH, WELL_RIM_THICKNESS, WELL_RIM_WIDTH],
      [
        Math.cos(angle) * radius,
        g + WELL_WALL_HEIGHT + WELL_RIM_THICKNESS / 2 - 0.02,
        Math.sin(angle) * radius,
      ],
      rimMaterials[rim % rimMaterials.length],
      well,
    );
    ledge.rotation.y = -angle + (slipped ? 0.1 : jitter(0.03));
    ledge.rotateZ(slipped ? 0.07 : jitter(0.025));
  }

  const fallenLedge = ctx.box(
    'level02-well-rim-fallen-ledge',
    [WELL_RIM_DEPTH, WELL_RIM_THICKNESS, WELL_RIM_WIDTH * 0.8],
    [Math.cos(4.7) * 1.02, g + 0.075, Math.sin(4.7) * 1.02],
    p.concreteMold,
    well,
  );
  fallenLedge.rotation.set(0.1, -1.25, 0.08);

  const mossCapGeometry = ctx.own(new THREE.TorusGeometry(WELL_RIM_RADIUS - 0.03, 0.04, 5, 14, 2.7));
  const rimMoss = ctx.mesh('level02-well-rim-moss-crust', mossCapGeometry, p.mossyBase, well, false);
  rimMoss.position.y = g + WELL_WALL_HEIGHT + WELL_RIM_THICKNESS - 0.045;
  rimMoss.rotation.x = -quarterTurn;
  rimMoss.rotation.z = 2.2;
  rimMoss.castShadow = false;

  const shaftLiningMesh = ctx.mesh(
    'level02-well-shaft-lining',
    ctx.own(new THREE.CylinderGeometry(WELL_MOUTH_RADIUS, WELL_MOUTH_RADIUS + 0.02, 0.66, 14, 1, true)),
    shaftLining,
    well,
    false,
  );
  shaftLiningMesh.position.y = g + 0.34;
  shaftLiningMesh.castShadow = false;
  shaftLiningMesh.receiveShadow = false;

  const shaftDark = ctx.mesh(
    'level02-well-shaft-darkness',
    ctx.own(new THREE.CircleGeometry(WELL_MOUTH_RADIUS + 0.06, 14)),
    shaftVoid,
    well,
    false,
  );
  shaftDark.position.y = g + 0.009;
  shaftDark.rotation.x = -quarterTurn;
  shaftDark.castShadow = false;
  shaftDark.receiveShadow = false;

  const nook = ctx.group('level02-well-paper-nook', [0, 0, 0], well);
  nook.rotation.y = -PAPER_NOOK_ANGLE;
  const crevice = ctx.box('level02-well-rim-crevice', [0.05, 0.17, 0.36], [0.652, g + PAPER_NOOK_HEIGHT - 0.02, 0], shaftVoid, nook);
  crevice.castShadow = false;
  const wedgeStone = ctx.box(
    'level02-well-crevice-wedge-stone',
    [0.17, 0.06, 0.31],
    [0.715, g + PAPER_NOOK_HEIGHT - 0.05, 0.012],
    p.sootStone,
    nook,
  );
  wedgeStone.rotateZ(-0.06);

  const sheetTilt = ctx.group('level02-well-paper-tilt', [PAPER_NOOK_RADIUS, g + PAPER_NOOK_HEIGHT, 0.012], nook);
  sheetTilt.rotation.z = -0.17;
  const paperSheet = ctx.mesh(
    'level02-well-paper-sheet',
    ctx.own(new THREE.PlaneGeometry(0.21, 0.15)),
    p.parchment,
    sheetTilt,
    false,
  );
  paperSheet.rotation.x = -quarterTurn;
  paperSheet.castShadow = false;
  const paperCurl = ctx.mesh(
    'level02-well-paper-curled-corner',
    ctx.own(new THREE.PlaneGeometry(0.075, 0.14)),
    p.parchment,
    sheetTilt,
    false,
  );
  paperCurl.position.set(0.12, 0.016, 0.004);
  paperCurl.rotation.set(-quarterTurn, 0, 0);
  paperCurl.rotateX(0.62);
  paperCurl.castShadow = false;
  for (let mark = 0; mark < 3; mark++) {
    const ink = ctx.mesh(
      `level02-well-paper-ink-${mark}`,
      ctx.boxGeometry(0.098 - mark * 0.019, 0.003, 0.011),
      p.ink,
      sheetTilt,
      false,
    );
    ink.position.set(0.012 - mark * 0.013, 0.005, -0.039 + mark * 0.037);
    ink.castShadow = false;
  }

  for (let vine = 0; vine < 3; vine++) {
    const baseAngle = 2.15 + vine * 1.12;
    const sway = vine % 2 === 0 ? 1 : -1;
    let from = new THREE.Vector3(Math.cos(baseAngle) * 0.74, g + 0.015, Math.sin(baseAngle) * 0.74);
    for (let link = 0; link < 3; link++) {
      const angle = baseAngle + (link + 1) * 0.19 * sway;
      const radius = 0.7 - link * 0.028;
      const to = new THREE.Vector3(
        Math.cos(angle) * radius,
        g + 0.06 + (link + 1) * 0.2,
        Math.sin(angle) * radius,
      );
      ctx.clampSegment(from, to, 0.015, 0.019, p.deadVine, `level02-well-dead-vine-${vine}-${link}`, well, false);
      from = to;
    }
  }

  const lanternAngle = 3.05;
  const lanternX = Math.cos(lanternAngle) * 0.68;
  const lanternZ = Math.sin(lanternAngle) * 0.68;
  const lanternPerch = ctx.cylinder(
    'level02-well-lantern-perch-stone',
    0.13,
    0.16,
    0.09,
    [lanternX, g + WELL_WALL_HEIGHT + WELL_RIM_THICKNESS + 0.01, lanternZ],
    p.sootStone,
    well,
    7,
  );
  lanternPerch.rotation.y = 0.4;
  const wellLantern = ctx.buildOilLantern(
    'level02-well-oil-lantern',
    [lanternX, g + WELL_WALL_HEIGHT + WELL_RIM_THICKNESS + 0.24, lanternZ],
    well,
  );
  const wellLanternGlow = new THREE.PointLight(0xff8a2e, 2.2, 3.4, 2);
  wellLanternGlow.name = 'level02-well-oil-lantern-glow';
  wellLantern.add(wellLanternGlow);
  ctx.addLanternLight(wellLanternGlow, 2.2, 1.7);

  const windlass = ctx.group('level02-well-windlass', [WELL_CENTER_X, 0, WELL_CENTER_Z]);
  windlass.rotation.y = quarterTurn;
  for (const side of [-1, 1] as const) {
    const postX = side * WINDLASS_SPAN;
    ctx.cylinder(`level02-windlass-footing-stone-${side}`, 0.17, 0.22, 0.13, [postX, g + 0.065, 0], p.mossyBase, windlass, 8);
    ctx.cylinder(`level02-windlass-footing-cap-${side}`, 0.12, 0.16, 0.08, [postX, g + 0.155, 0], p.sootStone, windlass, 8);
    const post = ctx.box(
      `level02-windlass-post-${side}`,
      [0.15, WINDLASS_POST_HEIGHT, 0.16],
      [postX, g + WINDLASS_POST_BASE + WINDLASS_POST_HEIGHT / 2, 0],
      p.wood,
      windlass,
    );
    post.rotation.z = side * 0.02;
    post.rotation.x = -0.012;
    ctx.addColliderFrom(post);
    const strap = ctx.box(
      `level02-windlass-post-iron-strap-${side}`,
      [0.17, 0.06, 0.18],
      [postX, g + WINDLASS_DRUM_OFFSET + 0.17, 0],
      p.rustedIron,
      windlass,
    );
    strap.castShadow = false;
    const bearing = ctx.box(
      `level02-windlass-drum-bearing-${side}`,
      [0.13, 0.15, 0.17],
      [postX, g + WINDLASS_DRUM_OFFSET, 0],
      p.rustedIron,
      windlass,
    );
    bearing.rotation.z = side * 0.02;
  }

  const beam = ctx.box(
    'level02-windlass-headbeam',
    [WINDLASS_SPAN * 2 + 0.36, 0.12, 0.17],
    [0, g + WINDLASS_BEAM_OFFSET, 0],
    p.wood,
    windlass,
  );
  beam.rotation.z = -0.022;
  const beamRot = ctx.box(
    'level02-windlass-headbeam-rot-patch',
    [0.42, 0.07, 0.18],
    [0.28, g + WINDLASS_BEAM_OFFSET - 0.06, 0.005],
    p.charScar,
    windlass,
  );
  beamRot.rotation.z = -0.022;
  beamRot.castShadow = false;

  const drum = ctx.cylinder(
    'level02-windlass-drum',
    0.085,
    0.085,
    1.64,
    [0, g + WINDLASS_DRUM_OFFSET, 0],
    p.wood,
    windlass,
    9,
  );
  drum.rotation.z = quarterTurn;
  for (const side of [-1, 1] as const) {
    const cap = ctx.cylinder(
      `level02-windlass-drum-cap-${side}`,
      0.112,
      0.112,
      0.045,
      [side * 0.82, g + WINDLASS_DRUM_OFFSET, 0],
      p.rustedIron,
      windlass,
      9,
    );
    cap.rotation.z = quarterTurn;
  }
  const coilGeometry = ctx.own(new THREE.TorusGeometry(0.1, 0.019, 5, 12));
  for (let coil = 0; coil < 4; coil++) {
    const wrap = ctx.mesh(`level02-windlass-rope-coil-${coil}`, coilGeometry, p.hempRope, windlass, false);
    wrap.position.set(-0.32 + coil * 0.14, g + WINDLASS_DRUM_OFFSET, 0);
    wrap.rotation.y = quarterTurn;
  }

  const crank = ctx.group('level02-windlass-crank', [WINDLASS_SPAN, g + WINDLASS_DRUM_OFFSET, 0], windlass);
  const crankAxle = ctx.cylinder('level02-windlass-crank-axle', 0.04, 0.04, 0.3, [0.16, 0, 0], p.rustedIron, crank, 8);
  crankAxle.rotation.z = quarterTurn;
  const crankArm = ctx.box('level02-windlass-crank-arm', [0.06, 0.3, 0.05], [0.3, -0.12, 0], p.woodLight, crank);
  crankArm.rotation.z = 0.06;
  const crankGrip = ctx.cylinder('level02-windlass-crank-grip', 0.033, 0.033, 0.17, [0.38, -0.26, 0], p.wood, crank, 8);
  crankGrip.rotation.z = quarterTurn;
  ctx.addColliderFrom(crank);

  ctx.clampSegment(
    new THREE.Vector3(0.01, g + WINDLASS_DRUM_OFFSET - 0.1, 0.005),
    new THREE.Vector3(0.05, g + 0.56, 0.03),
    0.019,
    0.017,
    p.hempRope,
    'level02-well-draw-rope-upper',
    windlass,
    false,
  );
  ctx.clampSegment(
    new THREE.Vector3(0.05, g + 0.56, 0.03),
    new THREE.Vector3(0.09, g + 0.14, 0.055),
    0.017,
    0.013,
    p.hempRope,
    'level02-well-draw-rope-lower',
    windlass,
    false,
  );

  const bucketHangX = -(WINDLASS_SPAN + 0.11);
  ctx.clampSegment(
    new THREE.Vector3(bucketHangX, g + WINDLASS_BEAM_OFFSET - 0.08, 0.1),
    new THREE.Vector3(bucketHangX, g + 0.98, 0.1),
    0.009,
    0.009,
    p.rustedIron,
    'level02-tin-bucket-hanging-wire',
    windlass,
    false,
  );
  const tinBucket = ctx.cylinder(
    'level02-tin-bucket-hanging-body',
    0.135,
    0.115,
    0.26,
    [bucketHangX, g + 0.85, 0.1],
    p.rustedIron,
    windlass,
    9,
  );
  tinBucket.scale.x = 0.93;
  tinBucket.rotation.z = 0.05;
  ctx.addColliderFrom(tinBucket);
  const tinBucketRim = ctx.mesh(
    'level02-tin-bucket-hanging-rim',
    ctx.own(new THREE.TorusGeometry(0.133, 0.016, 5, 12)),
    p.rustedIron,
    windlass,
    false,
  );
  tinBucketRim.position.set(bucketHangX, g + 0.975, 0.1);
  tinBucketRim.rotation.x = -quarterTurn;
  const tinBucketHandle = ctx.mesh(
    'level02-tin-bucket-hanging-handle',
    ctx.own(new THREE.TorusGeometry(0.128, 0.011, 5, 12, Math.PI)),
    p.rustedIron,
    windlass,
    false,
  );
  tinBucketHandle.position.set(bucketHangX, g + 0.975, 0.1);
  tinBucketHandle.rotation.z = -0.12;
  const tinBucketDent = ctx.box(
    'level02-tin-bucket-hanging-dent',
    [0.07, 0.11, 0.03],
    [bucketHangX - 0.1, g + 0.87, 0.12],
    p.charScar,
    windlass,
  );
  tinBucketDent.rotation.y = 0.3;
  tinBucketDent.castShadow = false;

  const woodBucket = ctx.group('level02-fallen-wooden-pail', [0.88, 0, 1.3]);
  woodBucket.rotation.y = 0.74;
  const pailBody = ctx.cylinder('level02-fallen-wooden-pail-body', 0.155, 0.135, 0.3, [0, g + 0.155, 0], p.wood, woodBucket, 9);
  pailBody.rotation.z = quarterTurn;
  pailBody.rotation.x = 0.1;
  ctx.addColliderFrom(pailBody);
  const pailMouth = ctx.mesh(
    'level02-fallen-wooden-pail-mouth',
    ctx.own(new THREE.CircleGeometry(0.148, 12)),
    shaftVoid,
    woodBucket,
    false,
  );
  pailMouth.position.set(0.152, g + 0.155, 0);
  pailMouth.rotation.y = quarterTurn;
  pailMouth.castShadow = false;
  for (let hoop = 0; hoop < 2; hoop++) {
    const band = ctx.mesh(
      `level02-fallen-wooden-pail-hoop-${hoop}`,
      ctx.own(new THREE.TorusGeometry(0.152 - hoop * 0.012, 0.014, 5, 12)),
      p.rustedIron,
      woodBucket,
      false,
    );
    band.position.set(0.1 - hoop * 0.2, g + 0.155, 0);
    band.rotation.y = quarterTurn;
  }
  ctx.clampSegment(
    new THREE.Vector3(0.14, g + 0.3, 0.02),
    new THREE.Vector3(0.44, g + 0.03, 0.22),
    0.013,
    0.011,
    p.hempRope,
    'level02-fallen-wooden-pail-rope',
    woodBucket,
    false,
  );

  const trough = ctx.group('level02-stone-water-trough', [-2.0, 0, -1.55]);
  trough.rotation.y = 0.3;
  for (const side of [-1, 1] as const) {
    ctx.cylinder(`level02-trough-support-stone-${side}`, 0.17, 0.2, 0.16, [side * 0.42, g + 0.08, 0], p.mossyBase, trough, 7);
  }
  ctx.box('level02-trough-floor-slab', [1.25, 0.11, 0.52], [0, g + 0.21, 0], p.sootStone, trough);
  for (const side of [-1, 1] as const) {
    const wall = ctx.box(
      `level02-trough-long-wall-${side}`,
      [1.25, 0.3, 0.09],
      [0, g + 0.4, side * 0.215],
      p.concreteDark,
      trough,
    );
    wall.rotation.x = side * 0.015;
  }
  const troughEndWest = ctx.box('level02-trough-end-wall-west', [0.09, 0.3, 0.34], [-0.58, g + 0.4, 0], p.concreteDark, trough);
  troughEndWest.rotation.z = 0.03;
  const troughEndEast = ctx.box('level02-trough-end-wall-east', [0.09, 0.22, 0.34], [0.58, g + 0.36, 0], p.concreteMold, trough);
  troughEndEast.rotation.z = -0.07;
  const troughWater = ctx.mesh(
    'level02-trough-stagnant-water',
    ctx.boxGeometry(1.06, 0.02, 0.32),
    p.water,
    trough,
    false,
  );
  troughWater.position.set(0, g + 0.38, 0);
  troughWater.castShadow = false;
  troughWater.receiveShadow = false;
  ctx.addColliderFrom(trough);

  const dipperBowlGeometry = ctx.own(new THREE.SphereGeometry(0.095, 9, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5));
  const dipperOnTrough = ctx.group('level02-coconut-dipper-on-trough', [0.3, g + 0.6, 0.02], trough);
  dipperOnTrough.rotation.set(0.12, 0.6, 2.86);
  ctx.mesh('level02-coconut-dipper-on-trough-bowl', dipperBowlGeometry, p.wood, dipperOnTrough);
  const dipperHandleA = ctx.cylinder(
    'level02-coconut-dipper-on-trough-handle',
    0.016,
    0.019,
    0.24,
    [0, -0.02, -0.16],
    p.bambooDry,
    dipperOnTrough,
    6,
  );
  dipperHandleA.rotation.x = quarterTurn;

  const dipperOnGround = ctx.group('level02-coconut-dipper-on-ground', [0.2, g + 0.075, 1.56]);
  dipperOnGround.rotation.set(0.5, -0.9, 0.2);
  ctx.mesh('level02-coconut-dipper-on-ground-bowl', dipperBowlGeometry, p.wood, dipperOnGround);
  const dipperHandleB = ctx.cylinder(
    'level02-coconut-dipper-on-ground-handle',
    0.016,
    0.019,
    0.23,
    [0, -0.02, -0.16],
    p.bambooDry,
    dipperOnGround,
    6,
  );
  dipperHandleB.rotation.x = quarterTurn;

  const standingJar = ctx.group('level02-clay-jar-standing', [-2.24, 0, 1.36]);
  standingJar.rotation.y = -0.4;
  const standingJarBody = ctx.cylinder('level02-clay-jar-standing-body', 0.175, 0.21, 0.5, [0, g + 0.25, 0], p.clayJar, standingJar, 10);
  const standingJarShoulder = ctx.cylinder(
    'level02-clay-jar-standing-shoulder',
    0.125,
    0.185,
    0.13,
    [0, g + 0.56, 0],
    p.clayJar,
    standingJar,
    10,
  );
  standingJarShoulder.rotation.y = 0.2;
  const standingJarRim = ctx.mesh(
    'level02-clay-jar-standing-chipped-rim',
    ctx.own(new THREE.TorusGeometry(0.128, 0.023, 5, 12, 4.9)),
    p.clayJar,
    standingJar,
    false,
  );
  standingJarRim.position.y = g + 0.625;
  standingJarRim.rotation.x = -quarterTurn;
  standingJarRim.rotation.z = 0.9;
  const standingJarMouth = ctx.mesh(
    'level02-clay-jar-standing-mouth',
    ctx.own(new THREE.CircleGeometry(0.115, 10)),
    shaftVoid,
    standingJar,
    false,
  );
  standingJarMouth.position.y = g + 0.615;
  standingJarMouth.rotation.x = -quarterTurn;
  standingJarMouth.castShadow = false;
  const standingJarCrack = ctx.box('level02-clay-jar-standing-crack', [0.025, 0.34, 0.03], [0.17, g + 0.3, 0.09], shaftVoid, standingJar);
  standingJarCrack.rotation.y = -0.5;
  standingJarCrack.rotateX(0.15);
  standingJarCrack.castShadow = false;
  ctx.addColliderFrom(standingJarBody);

  const brokenJar = ctx.group('level02-clay-jar-broken', [1.28, 0, 1.94]);
  brokenJar.rotation.y = 0.62;
  const brokenJarBody = ctx.cylinder('level02-clay-jar-broken-body', 0.16, 0.19, 0.4, [0, g + 0.175, 0], p.clayJar, brokenJar, 10);
  brokenJarBody.rotation.z = quarterTurn;
  brokenJarBody.rotation.x = 0.07;
  ctx.addColliderFrom(brokenJarBody);
  const brokenJarMouth = ctx.mesh(
    'level02-clay-jar-broken-mouth',
    ctx.own(new THREE.CircleGeometry(0.152, 10)),
    shaftVoid,
    brokenJar,
    false,
  );
  brokenJarMouth.position.set(0.2, g + 0.175, 0);
  brokenJarMouth.rotation.y = quarterTurn;
  brokenJarMouth.castShadow = false;
  const shardSpots: Array<[number, number, number, number]> = [
    [0.36, 0.22, 0.16, 0.6],
    [-0.3, 0.26, 0.13, -1.1],
    [0.08, 0.42, 0.11, 2.2],
  ];
  shardSpots.forEach(([sx, sz, size, spin], index) => {
    const shard = ctx.box(
      `level02-clay-jar-shard-${index}`,
      [size, 0.022, size * 0.72],
      [sx, g + 0.022, sz],
      p.clayJar,
      brokenJar,
    );
    shard.rotation.set(jitter(0.25), spin, jitter(0.22));
    shard.castShadow = false;
  });

  const stakeSpots: Array<[number, number, number, number]> = [
    [-2.48, -2.32, 1.26, 0.17],
    [2.12, -2.54, 1.04, -0.2],
    [2.32, 2.36, 1.34, 0.13],
    [-2.44, 2.56, 0.96, -0.15],
  ];
  stakeSpots.forEach(([sx, sz, height, lean], index) => {
    const stake = ctx.cylinder(
      `level02-bamboo-stake-${index}`,
      0.045,
      0.062,
      height,
      [sx, g + height / 2 - 0.03, sz],
      index % 2 === 0 ? p.bambooDry : p.bamboo,
      undefined,
      7,
    );
    stake.rotation.z = lean;
    stake.rotation.x = lean * 0.6;
    ctx.addColliderFrom(stake);
    for (let node = 0; node < 2; node++) {
      const ring = ctx.mesh(
        `level02-bamboo-stake-node-${index}-${node}`,
        ctx.own(new THREE.TorusGeometry(0.052, 0.012, 5, 10)),
        p.bamboo,
        stake,
        false,
      );
      ring.position.y = -height * 0.2 + node * height * 0.38;
      ring.rotation.x = -quarterTurn;
    }
  });

  const bladeGeometry = ctx.own(new THREE.ConeGeometry(0.035, 0.44, 4));
  const weedSpots: Array<[number, number, number]> = [
    [-2.56, -2.46, 0.92],
    [-1.72, 2.44, 0.84],
    [0.62, 2.58, 0.96],
    [2.26, -2.26, 0.78],
    [2.42, 2.08, 0.9],
    [-2.6, 0.62, 1.02],
    [1.76, -2.62, 0.82],
    [-0.92, -2.48, 0.92],
    [1.94, 1.86, 0.74],
    [0.26, 1.12, 0.42],
    [-1.38, -0.9, 0.46],
    [1.32, -0.74, 0.4],
  ];
  weedSpots.forEach(([wx, wz, scale], index) => {
    const clump = ctx.group(`level02-wild-weed-clump-${index}`, [wx, g - 0.02, wz]);
    for (let blade = 0; blade < 5; blade++) {
      const leaf = ctx.mesh(
        `level02-wild-weed-blade-${index}-${blade}`,
        bladeGeometry,
        blade % 3 === 0 ? p.reed : p.foliage,
        clump,
        false,
      );
      leaf.position.set(jitter(0.09), 0.2 * scale, jitter(0.09));
      leaf.scale.set(0.78 + random() * 0.36, scale, 0.78 + random() * 0.36);
      leaf.rotation.set(jitter(0.32), random() * 3.1, jitter(0.32));
      leaf.castShadow = false;
    }
  });

  for (let creeper = 0; creeper < 3; creeper++) {
    const startX = -2.3 + creeper * 1.55;
    const startZ = 2.32 - creeper * 0.22;
    ctx.clampSegment(
      new THREE.Vector3(startX, g + 0.03, startZ),
      new THREE.Vector3(startX + 0.62, g + 0.05, startZ - 0.46),
      0.018,
      0.014,
      p.deadVine,
      `level02-ground-creeper-${creeper}`,
      undefined,
      false,
    );
  }

  const paperPosition = ctx.worldPositionOf(paperSheet);
  ctx.addTarget({
    id: 'level02-well-paper',
    label: 'Mảnh giấy dó nhét dưới gờ giếng',
    actions: ['inspect'],
    object: paperSheet,
    position: paperPosition,
    reach: 2.4,
  });
}

import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel03(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const P = ctx.palette;
  const groundY = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const noise = (seed: number) => {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };

  const hallX = 1.35;
  const hallZ = 2.55;
  const hallHalfX = 2.25;
  const hallHalfZ = 1.45;
  const hallFloorTop = groundY + 0.24;

  const screenX = 1.15;
  const screenZ = -0.72;
  const censerX = -1.15;
  const censerZ = -2.355;
  const steleX = -2.9;
  const steleZ = 0.4;
  const treeX = 2.7;
  const treeZ = -2.6;

  const paving = ctx.group('level03-yard-stone-paving');
  const slabMaterials = [P.sootStone, P.concreteMold, P.mossyBase];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const seed = row * 8 + col + 1;
      const chance = noise(seed);
      if (chance > 0.87) continue;
      const slabX = -3.42 + col * 0.98;
      const slabZ = -3.72 + row * 0.95;
      const thickness = 0.05 + (seed % 3) * 0.008;
      const slab = ctx.box(
        `level03-yard-slab-${row}-${col}`,
        [0.9 - (seed % 3) * 0.04, thickness, 0.88 + (seed % 2) * 0.06],
        [slabX + (chance - 0.5) * 0.05, groundY + thickness / 2, slabZ + (noise(seed + 41) - 0.5) * 0.05],
        slabMaterials[seed % slabMaterials.length],
        paving,
      );
      slab.rotation.y = (chance - 0.5) * 0.14;
      slab.rotation.x = (noise(seed + 7) - 0.5) * 0.05;
      slab.rotation.z = (noise(seed + 13) - 0.5) * 0.05;
      slab.castShadow = false;
    }
  }

  const footprintBlocked = (x: number, z: number) =>
    (Math.abs(x - censerX) < 1.25 && Math.abs(z - censerZ) < 0.75) ||
    (Math.abs(x - screenX) < 1.4 && Math.abs(z - screenZ) < 0.35) ||
    (Math.abs(x - steleX) < 0.6 && Math.abs(z - steleZ) < 0.5) ||
    (Math.abs(x - treeX) < 0.9 && Math.abs(z - treeZ) < 0.9) ||
    z > 0.35;

  const weeds = ctx.group('level03-yard-crack-weeds');
  for (let clump = 0; clump < 15; clump++) {
    const clumpX = -3.35 + noise(clump * 3 + 2) * 6.7;
    const clumpZ = -3.82 + noise(clump * 5 + 9) * 4.4;
    if (footprintBlocked(clumpX, clumpZ)) continue;
    for (let blade = 0; blade < 3; blade++) {
      const bladeSeed = clump * 10 + blade;
      const height = 0.14 + noise(bladeSeed + 23) * 0.2;
      const stalk = ctx.mesh(
        `level03-yard-weed-${clump}-${blade}`,
        ctx.own(new THREE.ConeGeometry(0.035, height, 4)),
        blade === 1 ? P.foliageLight : P.foliage,
        weeds,
        false,
      );
      stalk.position.set(
        clumpX + (noise(bladeSeed + 31) - 0.5) * 0.18,
        groundY + height / 2,
        clumpZ + (noise(bladeSeed + 37) - 0.5) * 0.18,
      );
      stalk.rotation.z = (noise(bladeSeed + 53) - 0.5) * 0.6;
      stalk.rotation.x = (noise(bladeSeed + 59) - 0.5) * 0.5;
      stalk.castShadow = false;
    }
  }

  const walls = ctx.group('level03-yard-boundary-walls');
  const buildWall = (
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    lean: number,
    along: 'x' | 'z',
    material = P.concreteWall,
  ) => {
    const wall = ctx.box(name, size, [position[0], groundY + size[1] / 2, position[2]], material, walls);
    if (along === 'x') wall.rotation.x = lean;
    else wall.rotation.z = lean;
    ctx.box(
      `${name}-coping`,
      [size[0] + 0.07, 0.07, size[2] + 0.07],
      [0, size[1] / 2 + 0.035, 0],
      P.sootStone,
      wall,
    );
    const moldSpan = along === 'x' ? [size[0] * 0.32, size[1] * 0.68, 0.02] : [0.02, size[1] * 0.68, size[2] * 0.32];
    const mold = ctx.box(
      `${name}-mold-streak`,
      moldSpan as [number, number, number],
      along === 'x'
        ? [size[0] * 0.18, -size[1] * 0.12, size[2] / 2 + 0.012]
        : [size[0] / 2 + 0.012, -size[1] * 0.12, size[2] * 0.18],
      P.concreteMold,
      wall,
    );
    mold.castShadow = false;
    ctx.addColliderFrom(wall);
    return wall;
  };

  buildWall('level03-wall-south-west', [1.1, 0.86, 0.22], [-3.15, 0, -4.0], 0.04, 'x');
  buildWall('level03-wall-south-east', [1.35, 0.82, 0.22], [3.02, 0, -4.0], -0.035, 'x', P.concreteDark);
  buildWall('level03-wall-west-south', [0.22, 0.88, 2.7], [-3.65, 0, -2.65], 0.03, 'z');
  buildWall('level03-wall-west-collapsed', [0.22, 0.46, 1.9], [-3.65, 0, -0.35], -0.05, 'z', P.concreteDark);
  buildWall('level03-wall-west-north', [0.22, 0.84, 1.5], [-3.65, 0, 1.35], 0.045, 'z');
  buildWall('level03-wall-west-gatepost', [0.22, 0.8, 0.6], [-3.65, 0, 3.8], -0.03, 'z', P.concreteDark);
  buildWall('level03-wall-east-south', [0.22, 0.86, 1.8], [3.65, 0, -3.1], -0.03, 'z');
  buildWall('level03-wall-east-collapsed', [0.22, 0.4, 1.6], [3.65, 0, -1.4], 0.06, 'z', P.concreteDark);
  buildWall('level03-wall-east-north', [0.22, 0.84, 1.7], [3.65, 0, 0.25], 0.035, 'z');
  buildWall('level03-wall-north-west', [2.75, 0.8, 0.22], [-2.32, 0, 4.0], -0.04, 'x', P.concreteDark);

  const rubbleSpots: [number, number, number, number][] = [
    [-3.32, -1.42, 0.34, 1],
    [-3.3, 0.78, 0.29, 2],
    [3.34, -3.55, 0.32, 3],
    [3.3, 0.6, 0.27, 4],
    [-3.26, 1.55, 0.24, 5],
  ];
  for (const [rubbleX, rubbleZ, rubbleHeight, index] of rubbleSpots) {
    const heap = ctx.box(
      `level03-wall-rubble-${index}`,
      [0.42, rubbleHeight, 0.52],
      [rubbleX, groundY + rubbleHeight / 2, rubbleZ],
      P.sootStone,
      walls,
    );
    heap.rotation.y = noise(index * 11) * 0.7;
    heap.rotation.z = (noise(index * 17) - 0.5) * 0.2;
    ctx.addColliderFrom(heap);
    for (let chip = 0; chip < 3; chip++) {
      const chipMesh = ctx.mesh(
        `level03-wall-rubble-chip-${index}-${chip}`,
        ctx.own(new THREE.DodecahedronGeometry(0.07 + noise(index * 7 + chip) * 0.05, 0)),
        chip === 1 ? P.concreteMold : P.concreteDark,
        walls,
      );
      chipMesh.position.set(
        rubbleX + (noise(index * 23 + chip) - 0.5) * 0.7,
        groundY + 0.06,
        rubbleZ + (noise(index * 29 + chip) - 0.5) * 0.8,
      );
      chipMesh.rotation.set(noise(index + chip), noise(index * 2 + chip) * 3, noise(index * 3 + chip));
    }
  }

  const hall = ctx.group('level03-dinh-communal-hall', [hallX, 0, hallZ]);
  const plinth = ctx.box(
    'level03-dinh-plinth-stone',
    [hallHalfX * 2 + 0.16, 0.14, hallHalfZ * 2 + 0.16],
    [0, groundY + 0.07, 0],
    P.sootStone,
    hall,
  );
  plinth.castShadow = false;
  const hallFloor = ctx.box(
    'level03-dinh-raised-floor',
    [hallHalfX * 2, 0.24, hallHalfZ * 2],
    [0, groundY + 0.12, 0],
    P.concreteDark,
    hall,
  );
  hallFloor.castShadow = false;
  ctx.box(
    'level03-dinh-front-step-upper',
    [2.7, 0.24, 0.36],
    [0, groundY + 0.12, -hallHalfZ - 0.18],
    P.sootStone,
    hall,
  );
  const lowerStep = ctx.box(
    'level03-dinh-front-step-lower',
    [2.7, 0.12, 0.3],
    [0, groundY + 0.06, -hallHalfZ - 0.51],
    P.sootStone,
    hall,
  );
  lowerStep.rotation.x = 0.02;
  const brokenStep = ctx.box(
    'level03-dinh-front-step-broken-corner',
    [0.46, 0.11, 0.34],
    [-1.52, groundY + 0.05, -hallHalfZ - 0.56],
    P.concreteMold,
    hall,
  );
  brokenStep.rotation.set(0.07, 0.2, 0.05);

  const columnBaseTop = hallFloorTop + 0.2;
  const columnHeight = 2.52;
  const columnTop = columnBaseTop + columnHeight;
  const beamY = columnTop + 0.17;
  const eaveY = beamY + 0.2;
  const ridgeY = eaveY + 0.92;
  const roofOverhang = 0.62;
  const roofRun = hallHalfZ + roofOverhang;
  const roofRise = ridgeY - eaveY;
  const roofAngle = Math.atan2(roofRise, roofRun);
  const roofSlope = Math.hypot(roofRun, roofRise);
  const columnRowZ = -1.1;
  const columnCols = [-1.75, 0, 1.75];
  const benchZ = 0.96;

  for (const columnX of columnCols) {
    const tag = `${columnX < 0 ? 'west' : columnX > 0 ? 'east' : 'center'}-front`;
    ctx.cylinder(
      `level03-dinh-column-base-stone-${tag}`,
      0.19,
      0.33,
      0.2,
      [columnX, columnBaseTop - 0.1, columnRowZ],
      P.sootStone,
      hall,
      8,
    );
    const column = ctx.box(
      `level03-dinh-concrete-column-${tag}`,
      [0.26, columnHeight, 0.26],
      [columnX, columnBaseTop + columnHeight / 2, columnRowZ],
      P.concretePillar,
      hall,
    );
    column.rotation.z = (noise(columnX * 3 + 5) - 0.5) * 0.035;
    ctx.addColliderFrom(column);
    const crack = ctx.box(
      `level03-dinh-column-crack-${tag}`,
      [0.035, columnHeight * 0.42, 0.012],
      [columnX * 0.02, -columnHeight * 0.12, 0.137],
      P.concreteMold,
      column,
    );
    crack.rotation.z = 0.12;
    crack.castShadow = false;
    const moldBand = ctx.box(
      `level03-dinh-column-mold-${tag}`,
      [0.272, 0.52, 0.272],
      [0, -columnHeight / 2 + 0.3, 0],
      P.concreteMold,
      column,
    );
    moldBand.castShadow = false;
    ctx.box(
      `level03-dinh-column-capital-${tag}`,
      [0.36, 0.13, 0.36],
      [columnX, columnTop + 0.065, columnRowZ],
      P.concreteDark,
      hall,
    );
  }

  ctx.box('level03-dinh-tie-beam-front', [hallHalfX * 2 - 0.12, 0.22, 0.24], [0, beamY, columnRowZ], P.wood, hall);
  ctx.box('level03-dinh-tie-beam-back', [hallHalfX * 2, 0.2, 0.24], [0, beamY + 0.1, 1.08], P.wood, hall);
  for (const columnX of columnCols) {
    ctx.box(
      `level03-dinh-cross-beam-${columnX}`,
      [0.2, 0.2, 2.35],
      [columnX, beamY + 0.21, -0.07],
      P.woodLight,
      hall,
    );
  }

  const backWall = ctx.box(
    'level03-dinh-back-wall',
    [hallHalfX * 2, 2.89, 0.24],
    [0, hallFloorTop + 1.445, hallHalfZ - 0.12],
    P.concreteWall,
    hall,
  );
  backWall.rotation.x = -0.012;
  ctx.addColliderFrom(backWall);
  for (let patch = 0; patch < 4; patch++) {
    const stain = ctx.box(
      `level03-dinh-back-wall-mold-${patch}`,
      [0.54 + noise(patch + 3) * 0.5, 1.1 + noise(patch + 11) * 0.8, 0.02],
      [-1.5 + patch * 1.0, -0.35 + noise(patch + 17) * 0.6, -0.13],
      patch % 2 === 0 ? P.concreteMold : P.charScar,
      backWall,
    );
    stain.castShadow = false;
    stain.receiveShadow = false;
  }
  for (const sideX of [-1, 1]) {
    const sideWall = ctx.box(
      `level03-dinh-side-wall-${sideX}`,
      [0.24, 2.89, 1.35],
      [sideX * (hallHalfX - 0.12), hallFloorTop + 1.445, 0.775],
      P.concreteWall,
      hall,
    );
    sideWall.rotation.z = sideX * 0.01;
    ctx.addColliderFrom(sideWall);
    const sideStain = ctx.box(
      `level03-dinh-side-wall-mold-${sideX}`,
      [0.02, 1.4, 0.7],
      [-sideX * 0.13, -0.5, -0.2],
      P.concreteMold,
      sideWall,
    );
    sideStain.castShadow = false;
  }

  const roof = ctx.group('level03-dinh-roof', [0, 0, 0], hall);
  for (const side of [-1, 1]) {
    const slab = ctx.box(
      `level03-dinh-roof-slab-${side}`,
      [hallHalfX * 2 + 0.6, 0.13, roofSlope + 0.05],
      [0, (ridgeY + eaveY) / 2, (side * roofRun) / 2],
      P.concreteDark,
      roof,
    );
    slab.rotation.x = side * roofAngle;
    const dirY = -Math.sin(roofAngle);
    const dirZ = side * Math.cos(roofAngle);
    const normY = Math.cos(roofAngle);
    const normZ = side * Math.sin(roofAngle);
    for (let tileRow = 0; tileRow < 5; tileRow++) {
      if ((side === 1 && tileRow === 2) || (side === -1 && tileRow === 1)) continue;
      const along = 0.3 + tileRow * 0.45;
      const tile = ctx.box(
        `level03-dinh-roof-tile-row-${side}-${tileRow}`,
        [hallHalfX * 2 + 0.5, 0.06, 0.4],
        [0, ridgeY + dirY * along + normY * 0.088, dirZ * along + normZ * 0.088],
        tileRow % 2 === 0 ? P.concreteMold : P.sootStone,
        roof,
      );
      tile.rotation.x = side * roofAngle;
      tile.rotation.z = (noise(side * 13 + tileRow) - 0.5) * 0.02;
    }
    const holeAlong = side === 1 ? 0.3 + 2 * 0.45 : 0.3 + 0.45;
    const hole = ctx.mesh(
      `level03-dinh-roof-hole-${side}`,
      ctx.own(new THREE.CircleGeometry(0.46, 7)),
      P.charScar,
      roof,
      false,
    );
    hole.position.set(
      side * 0.7,
      ridgeY + dirY * holeAlong + normY * 0.085,
      dirZ * holeAlong + normZ * 0.085,
    );
    hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, normY, normZ).normalize());
    hole.castShadow = false;
    for (const rafterX of [-2.0, -1.0, 0, 1.0, 2.0]) {
      const rafter = ctx.box(
        `level03-dinh-roof-rafter-${side}-${rafterX}`,
        [0.08, 0.09, roofSlope * 0.94],
        [
          rafterX,
          ridgeY + dirY * (roofSlope / 2) - normY * 0.12,
          dirZ * (roofSlope / 2) - normZ * 0.12,
        ],
        P.wood,
        roof,
      );
      rafter.rotation.x = side * roofAngle;
    }
    ctx.box(
      `level03-dinh-roof-purlin-${side}`,
      [hallHalfX * 2 + 0.44, 0.14, 0.16],
      [0, eaveY - 0.12, side * (roofRun - 0.12)],
      P.woodLight,
      roof,
    );
    ctx.box(
      `level03-dinh-roof-fascia-${side}`,
      [hallHalfX * 2 + 0.56, 0.12, 0.08],
      [0, eaveY - 0.02, side * (roofRun + 0.02)],
      P.sootStone,
      roof,
    );
  }
  const ridgeWest = ctx.box('level03-dinh-roof-ridge-west', [2.35, 0.26, 0.34], [-1.32, ridgeY + 0.08, 0], P.sootStone, roof);
  ridgeWest.rotation.z = 0.012;
  const ridgeEast = ctx.box('level03-dinh-roof-ridge-east', [1.45, 0.26, 0.34], [1.6, ridgeY + 0.05, 0], P.sootStone, roof);
  ridgeEast.rotation.z = -0.03;
  const ridgeShard = ctx.box('level03-dinh-roof-ridge-broken-shard', [0.42, 0.22, 0.3], [0.42, ridgeY - 0.08, 0.12], P.concreteMold, roof);
  ridgeShard.rotation.set(0.24, 0.3, 0.5);
  ctx.clampSegment(
    new THREE.Vector3(0.74, ridgeY - 0.12, 0.34),
    new THREE.Vector3(1.02, ridgeY - 0.62, 1.1),
    0.035,
    0.05,
    P.wood,
    'level03-dinh-roof-splintered-rafter',
    roof,
  );
  const fallenRidge = ctx.box(
    'level03-dinh-fallen-ridge-block',
    [0.62, 0.24, 0.34],
    [1.9, hallFloorTop + 0.12, -0.55],
    P.sootStone,
    hall,
  );
  fallenRidge.rotation.set(0.05, 0.4, 0.09);
  ctx.addColliderFrom(fallenRidge);

  const offeringBench = ctx.box(
    'level03-dinh-stone-offering-bench',
    [1.9, 0.72, 0.5],
    [0, hallFloorTop + 0.36, benchZ],
    P.concreteWall,
    hall,
  );
  ctx.addColliderFrom(offeringBench);
  ctx.box('level03-dinh-bench-top-slab', [2.04, 0.08, 0.6], [0, hallFloorTop + 0.76, benchZ], P.sootStone, hall);
  ctx.box('level03-dinh-bench-gold-trim', [1.92, 0.05, 0.02], [0, hallFloorTop + 0.6, 0.698], P.altarGoldTrim, hall);
  const benchTopY = hallFloorTop + 0.8;
  const benchCloth = ctx.mesh(
    'level03-dinh-bench-faded-cloth',
    ctx.own(new THREE.PlaneGeometry(1.5, 0.42)),
    P.altarRedCloth,
    hall,
    false,
  );
  benchCloth.position.set(0, hallFloorTop + 0.6, 0.692);
  benchCloth.rotation.x = -0.04;
  benchCloth.castShadow = false;

  ctx.cylinder('level03-dinh-bench-incense-bowl', 0.14, 0.16, 0.12, [0, benchTopY + 0.06, benchZ], P.sootStone, hall, 10);
  ctx.cylinder('level03-dinh-bench-incense-bowl-rim', 0.15, 0.15, 0.02, [0, benchTopY + 0.12, benchZ], P.tarnishedBrass, hall, 10);
  for (let stick = 0; stick < 4; stick++) {
    const angle = (stick / 4) * ctx.H * 2;
    const incense = ctx.cylinder(
      `level03-dinh-bench-incense-stick-${stick}`,
      0.004,
      0.004,
      0.26,
      [Math.cos(angle) * 0.045, benchTopY + 0.24, benchZ + Math.sin(angle) * 0.045],
      P.bambooDry,
      hall,
      4,
    );
    incense.rotation.z = Math.sin(angle) * 0.12;
    incense.rotation.x = Math.cos(angle) * 0.12;
    const ember = ctx.mesh(
      `level03-dinh-bench-incense-ember-${stick}`,
      ctx.own(new THREE.SphereGeometry(0.014, 6, 5)),
      P.incenseEmber,
      incense,
      false,
    );
    ember.position.set(0, 0.132, 0);
    ember.castShadow = false;
    ember.receiveShadow = false;
    ember.userData.outlineParameters = { visible: false };
    ctx.addIncenseEmber(ember, stick * 1.4);
  }
  for (const candleX of [-0.62, 0.62]) {
    const holder = ctx.cylinder(
      `level03-dinh-bench-candle-holder-${candleX}`,
      0.035,
      0.055,
      0.14,
      [candleX, benchTopY + 0.07, benchZ],
      P.tarnishedBrass,
      hall,
      8,
    );
    holder.receiveShadow = false;
    const candle = ctx.mesh(
      `level03-dinh-bench-candle-${candleX}`,
      ctx.own(new THREE.CylinderGeometry(0.026, 0.03, 0.2, 8)),
      P.candleWax,
      hall,
    );
    candle.position.set(candleX, benchTopY + 0.24, benchZ);
    candle.receiveShadow = false;
    const flameBase = benchTopY + 0.34;
    const wick = ctx.mesh(
      `level03-dinh-bench-candle-wick-${candleX}`,
      ctx.own(new THREE.CylinderGeometry(0.003, 0.003, 0.018, 4)),
      P.ink,
      hall,
      false,
    );
    wick.position.set(candleX, flameBase + 0.006, benchZ);
    wick.castShadow = false;
    wick.receiveShadow = false;
    wick.userData.outlineParameters = { visible: false };
    const flame = ctx.mesh(
      `level03-dinh-bench-candle-flame-${candleX}`,
      ctx.own(new THREE.ConeGeometry(0.034, 0.13, 5)),
      P.altarFlame,
      hall,
      false,
    );
    flame.position.set(candleX, flameBase + 0.065, benchZ);
    flame.castShadow = false;
    flame.receiveShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const core = ctx.mesh(
      `level03-dinh-bench-candle-core-${candleX}`,
      ctx.own(new THREE.ConeGeometry(0.023, 0.094, 5)),
      P.candleCore,
      hall,
      false,
    );
    core.position.set(candleX, flameBase + 0.055, benchZ);
    core.castShadow = false;
    core.receiveShadow = false;
    core.userData.outlineParameters = { visible: false };
    const halo = ctx.mesh(
      `level03-dinh-bench-candle-halo-${candleX}`,
      ctx.own(new THREE.PlaneGeometry(0.28, 0.32)),
      P.candleHalo,
      hall,
      false,
    );
    halo.position.set(candleX, flameBase + 0.07, 0.9);
    halo.castShadow = false;
    halo.receiveShadow = false;
    halo.userData.outlineParameters = { visible: false };
    ctx.addCandleFlame(flame, core, halo, candleX < 0 ? 0.9 : 3.4);
  }

  for (const cornerX of [-1, 1]) {
    const web = ctx.mesh(
      `level03-dinh-corner-cobweb-${cornerX}`,
      ctx.own(new THREE.PlaneGeometry(0.72, 0.72)),
      P.cobweb,
      hall,
      false,
    );
    web.position.set(cornerX * (hallHalfX - 0.42), beamY - 0.32, hallHalfZ - 0.42);
    web.rotation.set(-0.5, cornerX * 0.78, 0.2);
    web.castShadow = false;
    web.receiveShadow = false;
  }
  for (const shroudX of [-1.1, 0.95]) {
    const shroud = ctx.mesh(
      `level03-dinh-hanging-shroud-${shroudX}`,
      ctx.own(new THREE.PlaneGeometry(0.3, 0.86)),
      P.shroudCloth,
      hall,
      false,
    );
    shroud.position.set(shroudX, beamY - 0.56, -1.02);
    shroud.rotation.set(0.05, 0.22, (noise(shroudX + 2) - 0.5) * 0.18);
    shroud.castShadow = false;
  }
  for (let vine = 0; vine < 3; vine++) {
    ctx.clampSegment(
      new THREE.Vector3(-1.9 + vine * 1.85, beamY - 0.1, hallHalfZ - 0.2),
      new THREE.Vector3(-1.72 + vine * 1.85, hallFloorTop + 0.55 + vine * 0.22, hallHalfZ - 0.34),
      0.012,
      0.02,
      P.deadVine,
      `level03-dinh-dead-vine-${vine}`,
      hall,
      false,
    );
  }

  const eaveLampX = -1.2;
  const eaveLampZ = -1.42;
  const eaveLamp = ctx.buildOilLantern('level03-dinh-eave-oil-lantern', [eaveLampX, beamY - 0.56, eaveLampZ], hall);
  ctx.cylinder(
    'level03-dinh-eave-oil-lantern-hanger',
    0.008,
    0.008,
    0.34,
    [eaveLampX, beamY - 0.3, eaveLampZ],
    P.rustedIron,
    hall,
    6,
  );
  ctx.box('level03-dinh-eave-lantern-hook-arm', [0.06, 0.05, 0.44], [eaveLampX, beamY - 0.11, eaveLampZ + 0.17], P.rustedIron, hall);
  const eaveLampGlow = new THREE.PointLight(0xff9a3c, 3.4, 6.0, 1.7);
  eaveLampGlow.name = 'level03-dinh-eave-lantern-glow';
  eaveLamp.add(eaveLampGlow);
  ctx.addLanternLight(eaveLampGlow, 3.4, 1.9);

  const noticeZ = -1.1 - 0.142;
  const notice = ctx.mesh(
    'level03-yard-missing-child-notice',
    ctx.own(new THREE.PlaneGeometry(0.3, 0.4)),
    P.parchment,
    hall,
    false,
  );
  notice.position.set(-1.75, 1.46, noticeZ);
  notice.rotation.set(0.05, ctx.H, 0.07);
  notice.castShadow = false;
  const noticeCurl = ctx.mesh(
    'level03-yard-notice-torn-curl',
    ctx.own(new THREE.PlaneGeometry(0.28, 0.12)),
    P.parchment,
    hall,
    false,
  );
  noticeCurl.position.set(-1.74, 1.24, noticeZ - 0.035);
  noticeCurl.rotation.set(0.6, ctx.H, 0.1);
  noticeCurl.castShadow = false;
  for (let line = 0; line < 4; line++) {
    const inkLine = ctx.box(
      `level03-yard-notice-ink-line-${line}`,
      [0.2 - line * 0.03, 0.022, 0.004],
      [-1.75 + line * 0.012, 1.59 - line * 0.085, noticeZ - 0.006],
      P.ink,
      hall,
    );
    inkLine.rotation.z = 0.07;
    inkLine.castShadow = false;
    inkLine.receiveShadow = false;
  }
  ctx.cylinder('level03-yard-notice-nail', 0.008, 0.01, 0.03, [-1.75, 1.63, noticeZ - 0.02], P.rustedIron, hall, 6);
  ctx.addTarget({
    id: 'level03-yard-notice',
    label: 'Tờ tìm trẻ dán dưới hiên đình',
    actions: ['inspect'],
    object: notice,
    position: ctx.worldPositionOf(notice),
    reach: 2.3,
  });
  for (let scrap = 0; scrap < 3; scrap++) {
    const paperScrap = ctx.mesh(
      `level03-yard-paper-scrap-${scrap}`,
      ctx.own(new THREE.PlaneGeometry(0.16, 0.2)),
      P.parchment,
      paving,
      false,
    );
    paperScrap.position.set(
      -0.9 + scrap * 0.62,
      groundY + 0.07,
      0.1 - noise(scrap + 19) * 0.55,
    );
    paperScrap.rotation.set(-ctx.H / 2 + 0.06, 0, noise(scrap * 5) * 2.1);
    paperScrap.castShadow = false;
  }

  const screen = ctx.group('level03-yard-screen-wall', [screenX, 0, screenZ]);
  const screenBody = ctx.box(
    'level03-yard-screen-wall-body',
    [2.4, 1.18, 0.22],
    [0, groundY + 0.59, 0],
    P.concreteWall,
    screen,
  );
  screenBody.rotation.z = 0.035;
  ctx.addColliderFrom(screenBody);
  const screenCrown = ctx.box(
    'level03-yard-screen-wall-crown',
    [1.28, 0.3, 0.26],
    [-0.5, groundY + 1.3, 0],
    P.concreteDark,
    screen,
  );
  screenCrown.rotation.z = 0.04;
  ctx.box('level03-yard-screen-wall-plinth', [2.58, 0.18, 0.36], [0, groundY + 0.09, 0], P.sootStone, screen);
  const screenMold = ctx.box('level03-yard-screen-wall-mold', [1.5, 0.72, 0.02], [-0.3, groundY + 0.5, -0.12], P.concreteMold, screen);
  screenMold.castShadow = false;
  const screenRelief = ctx.mesh(
    'level03-yard-screen-wall-relief-disc',
    ctx.own(new THREE.TorusGeometry(0.28, 0.035, 5, 14)),
    P.sootStone,
    screen,
    false,
  );
  screenRelief.position.set(0.42, groundY + 0.72, -0.12);
  const screenShard = ctx.box(
    'level03-yard-screen-wall-fallen-shard',
    [0.44, 0.16, 0.34],
    [0.92, groundY + 0.08, -0.48],
    P.concreteMold,
    screen,
  );
  screenShard.rotation.set(0.1, 0.5, 0.08);
  for (let vine = 0; vine < 2; vine++) {
    ctx.clampSegment(
      new THREE.Vector3(-0.9 + vine * 1.5, groundY + 1.2, -0.1),
      new THREE.Vector3(-0.78 + vine * 1.5, groundY + 0.24, -0.2),
      0.012,
      0.018,
      P.deadVine,
      `level03-yard-screen-wall-vine-${vine}`,
      screen,
      false,
    );
  }

  const censerIsland = ctx.group('level03-yard-stone-censer', [censerX, 0, censerZ]);
  const censerPlinth = ctx.box(
    'level03-yard-censer-plinth',
    [1.1, 0.26, 0.95],
    [0, groundY + 0.13, 0],
    P.sootStone,
    censerIsland,
  );
  ctx.addColliderFrom(censerPlinth);
  ctx.cylinder('level03-yard-censer-pedestal', 0.34, 0.42, 0.5, [0, groundY + 0.51, 0], P.concreteDark, censerIsland, 10);
  ctx.cylinder('level03-yard-censer-bowl', 0.46, 0.34, 0.34, [0, groundY + 0.93, 0], P.concreteWall, censerIsland, 12);
  const censerRim = ctx.mesh(
    'level03-yard-censer-rim',
    ctx.own(new THREE.TorusGeometry(0.455, 0.035, 6, 16)),
    P.sootStone,
    censerIsland,
  );
  censerRim.position.set(0, groundY + 1.1, 0);
  censerRim.rotation.x = ctx.H / 2;
  const censerAsh = ctx.cylinder('level03-yard-censer-ash-bed', 0.4, 0.4, 0.1, [0, groundY + 1.1, 0], P.concreteMold, censerIsland, 12);
  censerAsh.castShadow = false;
  for (let handle = 0; handle < 2; handle++) {
    const earMesh = ctx.box(
      `level03-yard-censer-ear-${handle}`,
      [0.12, 0.2, 0.08],
      [(handle === 0 ? -1 : 1) * 0.5, groundY + 1.02, 0],
      P.sootStone,
      censerIsland,
    );
    earMesh.rotation.z = (handle === 0 ? 1 : -1) * 0.2;
  }
  for (let stick = 0; stick < 6; stick++) {
    const angle = (stick / 6) * ctx.H * 2 + 0.3;
    const radius = 0.08 + noise(stick + 3) * 0.1;
    const stickMesh = ctx.cylinder(
      `level03-yard-censer-incense-${stick}`,
      0.005,
      0.005,
      0.34,
      [Math.cos(angle) * radius, groundY + 1.3, Math.sin(angle) * radius],
      P.bambooDry,
      censerIsland,
      4,
    );
    stickMesh.rotation.z = Math.sin(angle) * 0.16;
    stickMesh.rotation.x = Math.cos(angle) * 0.16;
    if (stick % 2 === 0) {
      const ember = ctx.mesh(
        `level03-yard-censer-ember-${stick}`,
        ctx.own(new THREE.SphereGeometry(0.016, 6, 5)),
        P.incenseEmber,
        stickMesh,
        false,
      );
      ember.position.set(0, 0.172, 0);
      ember.castShadow = false;
      ember.receiveShadow = false;
      ember.userData.outlineParameters = { visible: false };
      ctx.addIncenseEmber(ember, stick * 1.1);
    }
  }
  const smokeColumn = ctx.group('level03-yard-censer-smoke-column', [censerX, 0.23, censerZ]);
  for (let puff = 0; puff < 8; puff++) {
    const baseX = ((puff % 3) - 1) * 0.03;
    const baseZ = ((puff % 2) - 0.5) * 0.026;
    const smoke = ctx.mesh(
      `level03-yard-censer-smoke-${puff}`,
      ctx.own(new THREE.PlaneGeometry(0.16, 0.2)),
      P.incenseSmoke,
      smokeColumn,
      false,
    );
    smoke.position.set(baseX, 1.24 + puff * 0.1, baseZ);
    smoke.castShadow = false;
    smoke.receiveShadow = false;
    smoke.userData.outlineParameters = { visible: false };
    ctx.addIncenseSmoke(smoke, puff * 0.68, 0.2 + (puff % 3) * 0.035, baseX, baseZ);
  }
  for (let spill = 0; spill < 3; spill++) {
    const ashSpill = ctx.box(
      `level03-yard-censer-ash-spill-${spill}`,
      [0.34 + noise(spill + 7) * 0.2, 0.03, 0.28],
      [(noise(spill + 2) - 0.5) * 1.3, groundY + 0.02, -0.62 - noise(spill + 5) * 0.3],
      P.ashPile,
      censerIsland,
    );
    ashSpill.rotation.y = noise(spill * 3) * 1.4;
    ashSpill.castShadow = false;
  }

  for (const standSide of [-1, 1]) {
    const standX = standSide * 0.78;
    const stand = ctx.group(`level03-yard-candle-stand-${standSide}`, [censerX + standX, 0, censerZ]);
    const standBase = ctx.cylinder('level03-yard-candle-stand-base', 0.17, 0.22, 0.14, [0, groundY + 0.07, 0], P.sootStone, stand, 8);
    const shaft = ctx.cylinder('level03-yard-candle-stand-shaft', 0.1, 0.13, 0.72, [0, groundY + 0.5, 0], P.concreteDark, stand, 8);
    shaft.rotation.z = standSide * 0.03;
    ctx.cylinder('level03-yard-candle-stand-plate', 0.2, 0.15, 0.08, [0, groundY + 0.9, 0], P.sootStone, stand, 10);
    ctx.addColliderFrom(standBase);
    ctx.addColliderFrom(shaft);
    const standTopY = groundY + 0.94;
    if (standSide > 0) {
      const waxStub = ctx.mesh(
        'level03-yard-candle-stand-wax',
        ctx.own(new THREE.CylinderGeometry(0.05, 0.07, 0.18, 8)),
        P.candleWax,
        stand,
      );
      waxStub.position.set(0, standTopY + 0.09, 0);
      waxStub.receiveShadow = false;
      const flameBase = standTopY + 0.2;
      const standFlame = ctx.mesh(
        'level03-yard-candle-stand-flame',
        ctx.own(new THREE.ConeGeometry(0.04, 0.15, 5)),
        P.altarFlame,
        stand,
        false,
      );
      standFlame.position.set(0, flameBase + 0.075, 0);
      standFlame.castShadow = false;
      standFlame.receiveShadow = false;
      standFlame.userData.outlineParameters = { visible: false };
      const standCore = ctx.mesh(
        'level03-yard-candle-stand-core',
        ctx.own(new THREE.ConeGeometry(0.026, 0.108, 5)),
        P.candleCore,
        stand,
        false,
      );
      standCore.position.set(0, flameBase + 0.062, 0);
      standCore.castShadow = false;
      standCore.receiveShadow = false;
      standCore.userData.outlineParameters = { visible: false };
      const standHalo = ctx.mesh(
        'level03-yard-candle-stand-halo',
        ctx.own(new THREE.PlaneGeometry(0.32, 0.36)),
        P.candleHalo,
        stand,
        false,
      );
      standHalo.position.set(0, flameBase + 0.08, -0.04);
      standHalo.castShadow = false;
      standHalo.receiveShadow = false;
      standHalo.userData.outlineParameters = { visible: false };
      ctx.addCandleFlame(standFlame, standCore, standHalo, 2.2);
    } else {
      const guttered = ctx.mesh(
        'level03-yard-candle-stand-guttered-wax',
        ctx.own(new THREE.CylinderGeometry(0.045, 0.085, 0.1, 8)),
        P.candleWax,
        stand,
      );
      guttered.position.set(0.012, standTopY + 0.05, -0.01);
      guttered.rotation.z = 0.12;
      guttered.receiveShadow = false;
      const burntWick = ctx.mesh(
        'level03-yard-candle-stand-burnt-wick',
        ctx.own(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 4)),
        P.ink,
        stand,
        false,
      );
      burntWick.position.set(0.012, standTopY + 0.11, -0.01);
      burntWick.rotation.z = 0.4;
      burntWick.castShadow = false;
    }
  }

  const stele = ctx.group('level03-yard-leaning-stele', [steleX, 0, steleZ]);
  const steleBase = ctx.box('level03-yard-stele-base', [0.72, 0.2, 0.52], [0, groundY + 0.1, 0], P.sootStone, stele);
  steleBase.rotation.y = 0.12;
  ctx.addColliderFrom(steleBase);
  const steleSlab = ctx.box('level03-yard-stele-slab', [0.5, 1.16, 0.16], [0.02, groundY + 0.78, 0], P.concreteWall, stele);
  steleSlab.rotation.set(0.05, 0.12, 0.15);
  ctx.addColliderFrom(steleSlab);
  const steleCap = ctx.box('level03-yard-stele-cap', [0.58, 0.12, 0.22], [-0.08, groundY + 1.38, 0], P.concreteDark, stele);
  steleCap.rotation.set(0.05, 0.12, 0.15);
  for (let glyph = 0; glyph < 4; glyph++) {
    const carved = ctx.box(
      `level03-yard-stele-glyph-${glyph}`,
      [0.16, 0.03, 0.01],
      [0.05 - glyph * 0.04, groundY + 1.12 - glyph * 0.22, -0.085],
      P.ink,
      stele,
    );
    carved.rotation.set(0.05, 0.12, 0.15);
    carved.castShadow = false;
    carved.receiveShadow = false;
  }
  const steleMoss = ctx.box('level03-yard-stele-moss', [0.46, 0.3, 0.02], [0.02, groundY + 0.34, -0.082], P.mossyBase, stele);
  steleMoss.rotation.set(0.05, 0.12, 0.15);
  steleMoss.castShadow = false;

  for (const pillarSide of [-1, 1]) {
    const pillarGroup = ctx.group(`level03-yard-ceremonial-pillar-${pillarSide}`, [pillarSide * 2.72, 0, -4.0]);
    ctx.cylinder('level03-yard-pillar-foot-stone', 0.2, 0.28, 0.22, [0, groundY + 0.11, 0], P.sootStone, pillarGroup, 8);
    const shaftHeight = pillarSide < 0 ? 1.95 : 1.62;
    const pillarShaft = ctx.box(
      'level03-yard-pillar-shaft',
      [0.3, shaftHeight, 0.3],
      [0, groundY + 0.22 + shaftHeight / 2, 0],
      P.concretePillar,
      pillarGroup,
    );
    pillarShaft.rotation.z = pillarSide * 0.05;
    ctx.addColliderFrom(pillarShaft);
    const pillarMold = ctx.box('level03-yard-pillar-mold', [0.312, 0.6, 0.312], [0, -shaftHeight / 2 + 0.34, 0], P.concreteMold, pillarShaft);
    pillarMold.castShadow = false;
    if (pillarSide < 0) {
      ctx.box('level03-yard-pillar-cap', [0.4, 0.14, 0.4], [0, groundY + 0.22 + shaftHeight + 0.07, 0], P.concreteDark, pillarGroup);
    } else {
      const brokenTop = ctx.box(
        'level03-yard-pillar-broken-top',
        [0.3, 0.22, 0.3],
        [0.05, groundY + 0.22 + shaftHeight + 0.09, 0.03],
        P.concreteMold,
        pillarGroup,
      );
      brokenTop.rotation.set(0.18, 0.3, 0.26);
    }
    const banner = ctx.mesh(
      'level03-yard-pillar-banner',
      ctx.own(new THREE.PlaneGeometry(0.2, 0.82)),
      pillarSide < 0 ? P.fadedRedCloth : P.fadedIndigoCloth,
      pillarGroup,
      false,
    );
    banner.position.set(pillarSide * 0.2, groundY + 1.18, 0.02);
    banner.rotation.set(0.06, pillarSide * 0.34, pillarSide * 0.08);
    banner.castShadow = false;
    ctx.clampSegment(
      new THREE.Vector3(pillarSide * 0.08, groundY + 0.26 + shaftHeight, 0.04),
      new THREE.Vector3(pillarSide * 0.22, groundY + 1.6, 0.03),
      0.008,
      0.01,
      P.hempRope,
      'level03-yard-pillar-banner-rope',
      pillarGroup,
      false,
    );
  }

  const tree = ctx.group('level03-yard-dead-ancient-tree', [treeX, 0, treeZ]);
  const trunk = ctx.cylinder('level03-yard-tree-trunk', 0.22, 0.4, 2.7, [0, groundY + 1.35, 0], P.wood, tree, 9);
  trunk.rotation.z = -0.05;
  trunk.rotation.x = 0.03;
  ctx.addColliderFrom(trunk);
  const trunkScar = ctx.box('level03-yard-tree-trunk-scar', [0.1, 0.9, 0.04], [-0.2, groundY + 1.1, 0.18], P.charScar, tree);
  trunkScar.rotation.set(0.06, 0.4, 0.1);
  trunkScar.castShadow = false;
  for (let root = 0; root < 5; root++) {
    const angle = (root / 5) * ctx.H * 2 + 0.4;
    ctx.clampSegment(
      new THREE.Vector3(Math.cos(angle) * 0.18, groundY + 0.22, Math.sin(angle) * 0.18),
      new THREE.Vector3(Math.cos(angle) * 0.86, groundY + 0.03, Math.sin(angle) * 0.86),
      0.09,
      0.04,
      P.wood,
      `level03-yard-tree-root-${root}`,
      tree,
    );
  }
  const branchTips: [number, number, number][] = [
    [-1.12, 2.62, 0.3],
    [0.95, 2.86, -0.42],
    [0.22, 3.22, 0.86],
    [-0.74, 3.05, -0.78],
  ];
  branchTips.forEach((tip, index) => {
    const start = new THREE.Vector3(0, groundY + 1.95 + index * 0.14, 0);
    const mid = new THREE.Vector3(tip[0] * 0.55, groundY + tip[1] * 0.78, tip[2] * 0.55);
    const end = new THREE.Vector3(tip[0], groundY + tip[1], tip[2]);
    ctx.clampSegment(start, mid, 0.07, 0.11, P.wood, `level03-yard-tree-branch-${index}`, tree);
    ctx.clampSegment(mid, end, 0.03, 0.07, P.wood, `level03-yard-tree-branch-tip-${index}`, tree);
    const twig = new THREE.Vector3(tip[0] * 1.25, groundY + tip[1] + 0.26, tip[2] * 1.2);
    ctx.clampSegment(end, twig, 0.014, 0.03, P.wood, `level03-yard-tree-twig-${index}`, tree, false);
  });
  for (let vine = 0; vine < 4; vine++) {
    const anchor = branchTips[vine % branchTips.length];
    ctx.clampSegment(
      new THREE.Vector3(anchor[0] * 0.7, groundY + anchor[1] * 0.92, anchor[2] * 0.7),
      new THREE.Vector3(anchor[0] * 0.78, groundY + 0.9 + vine * 0.18, anchor[2] * 0.8),
      0.01,
      0.018,
      P.deadVine,
      `level03-yard-tree-dead-vine-${vine}`,
      tree,
      false,
    );
  }
  const treeShroud = ctx.mesh(
    'level03-yard-tree-torn-shroud',
    ctx.own(new THREE.PlaneGeometry(0.26, 0.92)),
    P.shroudCloth,
    tree,
    false,
  );
  treeShroud.position.set(-0.82, groundY + 1.96, 0.26);
  treeShroud.rotation.set(0.07, 0.6, 0.12);
  treeShroud.castShadow = false;

  const treeLampX = -0.44;
  const treeLampZ = 0.42;
  const treeLamp = ctx.buildOilLantern('level03-yard-tree-oil-lantern', [treeLampX, groundY + 2.1, treeLampZ], tree);
  ctx.cylinder(
    'level03-yard-tree-oil-lantern-hanger',
    0.008,
    0.008,
    0.3,
    [treeLampX, groundY + 2.4, treeLampZ],
    P.rustedIron,
    tree,
    6,
  );
  ctx.clampSegment(
    new THREE.Vector3(0, groundY + 2.5, 0),
    new THREE.Vector3(treeLampX - 0.08, groundY + 2.56, treeLampZ + 0.08),
    0.035,
    0.06,
    P.wood,
    'level03-yard-tree-lantern-branch',
    tree,
  );
  const treeLampGlow = new THREE.PointLight(0xffa24a, 2.6, 5.2, 1.8);
  treeLampGlow.name = 'level03-yard-tree-lantern-glow';
  treeLamp.add(treeLampGlow);
  ctx.addLanternLight(treeLampGlow, 2.6, 4.3);

  for (let shard = 0; shard < 4; shard++) {
    const shardMesh = ctx.mesh(
      `level03-yard-broken-pottery-${shard}`,
      ctx.own(new THREE.SphereGeometry(0.13, 7, 5, 0, ctx.H, 0, ctx.H / 2)),
      P.clayJar,
      paving,
      false,
    );
    shardMesh.position.set(
      -2.05 + shard * 0.5,
      groundY + 0.04,
      -3.3 + noise(shard * 9 + 4) * 0.5,
    );
    shardMesh.rotation.set(ctx.H + noise(shard) * 0.4, noise(shard * 2) * 3, noise(shard * 3) * 0.5);
    shardMesh.castShadow = false;
  }
}

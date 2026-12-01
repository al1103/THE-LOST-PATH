import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel07(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const p = ctx.palette;
  const H = ctx.H;
  const soil = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const named = (suffix: string) => `${ctx.zone.rootName}-${suffix}`;

  const stoneStep = ctx.matte(0x7b7468, { map: ctx.surfaceTexture('level07-worn-step-stone', 128, 'concrete', [2, 1]) });
  const stoneCarved = ctx.matte(0x6c665b, { map: ctx.surfaceTexture('level07-carved-grey-stone', 96, 'concrete', [1, 1]) });
  const roofTile = ctx.matte(0x332f29, { map: ctx.surfaceTexture('level07-dark-ridge-tile', 128, 'concrete', [3, 1]) });
  const barkDead = ctx.matte(0x3a2f24, { map: ctx.surfaceTexture('level07-dead-banyan-bark', 96, 'timber', [1, 3]) });
  const lacquerRed = ctx.matte(0x6b2a22);
  const lacquerBack = ctx.matte(0x45251c);
  const ashSurface = ctx.matte(0x423d35);

  const groundDecal = (
    suffix: string,
    size: [number, number],
    position: [number, number],
    material: THREE.Material,
    yaw: number,
  ) => {
    const decal = ctx.box(named(suffix), [size[0], 0.02, size[1]], [position[0], soil + 0.011, position[1]], material);
    decal.rotation.y = yaw;
    decal.castShadow = false;
    return decal;
  };

  groundDecal('yard-worn-track-north', [1.5, 2.1], [-0.15, 1.0], p.lane, 0.05);
  groundDecal('yard-worn-track-shrine', [1.8, 1.0], [-1.3, 0.25], p.lane, -0.04);
  groundDecal('yard-worn-track-east-exit', [1.3, 3.4], [1.15, -1.3], p.lane, 0.03);
  groundDecal('yard-worn-track-exit-mouth', [2.2, 1.0], [1.05, -2.35], p.lane, -0.06);
  groundDecal('yard-moss-patch-west', [1.4, 1.2], [-2.75, 0.95], p.mossyBase, 0.4);
  groundDecal('yard-moss-patch-back', [1.1, 0.9], [-2.2, -2.05], p.mossyBase, -0.3);
  groundDecal('yard-ash-scatter-steps', [1.2, 0.5], [-1.35, 0.68], ashSurface, 0.08);
  groundDecal('yard-ash-scatter-gate', [0.7, 0.5], [0.35, 1.25], ashSurface, -0.25);

  const shrine = ctx.group(named('shrine'), [-1.4, soil, -1.42]);

  const wallHalfX = 1.36;
  const wallHalfZ = 0.9;
  const wallThickness = 0.22;
  const floorTop = 0.24;
  const wallHeight = 2.35;
  const wallTop = floorTop + wallHeight;
  const doorHalfWidth = 0.57;
  const doorTop = floorTop + 1.95;
  const pierWidth = wallHalfX - doorHalfWidth;
  const pierCenterX = (wallHalfX + doorHalfWidth) / 2;
  const faceZ = wallHalfZ - wallThickness / 2;

  const plinthLower = ctx.box(named('shrine-plinth-flare'), [3.04, 0.1, 2.06], [0, 0.05, 0], stoneCarved, shrine);
  plinthLower.receiveShadow = true;
  ctx.box(named('shrine-plinth-upper'), [2.86, 0.14, 1.92], [0, 0.17, 0], p.concreteDark, shrine);
  ctx.box(named('shrine-plinth-moss-skirt'), [3.06, 0.05, 2.08], [0, 0.03, 0], p.mossyBase, shrine);

  const shrineFloor = ctx.box(named('shrine-floor-slab'), [2.6, 0.04, 1.66], [0, floorTop - 0.02, 0], stoneStep, shrine);
  shrineFloor.castShadow = false;

  const backWall = ctx.box(
    named('shrine-wall-back'),
    [wallHalfX * 2, wallHeight, wallThickness],
    [0, floorTop + wallHeight / 2, -faceZ],
    p.concreteWall,
    shrine,
    true,
  );
  ctx.addOccluder(backWall);
  const westWall = ctx.box(
    named('shrine-wall-west'),
    [wallThickness, wallHeight, wallHalfZ * 2 - wallThickness],
    [-(wallHalfX - wallThickness / 2), floorTop + wallHeight / 2, 0],
    p.concreteWall,
    shrine,
    true,
  );
  ctx.addOccluder(westWall);
  const eastWall = ctx.box(
    named('shrine-wall-east'),
    [wallThickness, wallHeight, wallHalfZ * 2 - wallThickness],
    [wallHalfX - wallThickness / 2, floorTop + wallHeight / 2, 0],
    p.concreteWall,
    shrine,
    true,
  );
  ctx.addOccluder(eastWall);

  for (const side of [-1, 1]) {
    const pier = ctx.box(
      named(`shrine-door-pier-${side < 0 ? 'west' : 'east'}`),
      [pierWidth, wallHeight, wallThickness],
      [side * pierCenterX, floorTop + wallHeight / 2, faceZ],
      p.concreteWall,
      shrine,
      true,
    );
    ctx.addOccluder(pier);
  }

  ctx.box(
    named('shrine-door-lintel'),
    [doorHalfWidth * 2 + 0.06, wallTop - doorTop, wallThickness + 0.04],
    [0, (wallTop + doorTop) / 2, faceZ],
    p.concreteDark,
    shrine,
  );
  const archRing = ctx.mesh(
    named('shrine-door-arch'),
    ctx.own(new THREE.TorusGeometry(doorHalfWidth, 0.065, 6, 18, H)),
    p.concreteMold,
    shrine,
  );
  archRing.position.set(0, doorTop - doorHalfWidth, faceZ);

  const innerBackPanel = ctx.box(
    named('shrine-inner-back-panel'),
    [2.3, 1.98, 0.05],
    [0, floorTop + 1.03, -(wallHalfZ - wallThickness) + 0.025],
    p.concreteDark,
    shrine,
  );
  innerBackPanel.castShadow = false;
  ctx.box(
    named('shrine-inner-back-mold-band'),
    [2.22, 0.5, 0.03],
    [0, floorTop + 0.42, -(wallHalfZ - wallThickness) + 0.05],
    p.concreteMold,
    shrine,
  ).castShadow = false;

  const crackPlan: Array<[string, number, number, number, number, number]> = [
    ['front-west', -1.0, 1.45, faceZ + 0.115, 0.035, 1.25],
    ['front-east', 1.02, 1.1, faceZ + 0.115, 0.03, 0.95],
    ['west-upper', -(wallHalfX - 0.005), 1.72, 0.36, 0.028, 1.1],
    ['west-lower', -(wallHalfX - 0.005), 0.72, -0.4, 0.026, 0.8],
    ['east-upper', wallHalfX - 0.005, 1.55, -0.2, 0.03, 1.3],
    ['back-mid', 0.5, 1.3, -(wallHalfZ + 0.005), 0.032, 1.5],
  ];
  for (const [suffix, x, y, z, width, height] of crackPlan) {
    const onSide = Math.abs(x) > wallHalfX - 0.02;
    const crack = ctx.box(
      named(`shrine-crack-${suffix}`),
      onSide ? [0.02, height, width] : [width, height, 0.02],
      [x, y, z],
      p.charScar,
      shrine,
    );
    crack.rotation.z = onSide ? 0 : (x > 0 ? -0.09 : 0.12);
    crack.rotation.x = onSide ? (z > 0 ? 0.1 : -0.08) : 0;
    crack.castShadow = false;
  }

  const moldStreaks: Array<[string, number, number, number, number, number]> = [
    ['front-a', -0.78, 1.5, faceZ + 0.112, 0.16, 1.55],
    ['front-b', 0.84, 1.3, faceZ + 0.112, 0.21, 1.95],
    ['west-a', -(wallHalfX + 0.002), 1.25, 0.12, 0.3, 2.0],
    ['east-a', wallHalfX + 0.002, 1.4, 0.3, 0.26, 1.7],
    ['east-b', wallHalfX + 0.002, 0.95, -0.52, 0.2, 1.3],
    ['back-a', -0.62, 1.2, -(wallHalfZ + 0.004), 0.28, 1.9],
  ];
  for (const [suffix, x, y, z, width, height] of moldStreaks) {
    const onSide = Math.abs(x) > wallHalfX;
    const streak = ctx.box(
      named(`shrine-mold-streak-${suffix}`),
      onSide ? [0.015, height, width] : [width, height, 0.015],
      [x, y, z],
      p.concreteMold,
      shrine,
    );
    streak.castShadow = false;
    streak.receiveShadow = false;
  }

  const roof = ctx.group(named('shrine-roof'), [0, wallTop, 0], shrine);
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'north' : 'south';
    const upper = ctx.box(named(`shrine-roof-upper-${tag}`), [3.06, 0.11, 0.8], [0, 0.18, side * 0.37], roofTile, roof);
    upper.rotation.x = side * 0.5;
    const lower = ctx.box(named(`shrine-roof-eave-${tag}`), [3.28, 0.1, 0.74], [0, -0.08, side * 1.02], roofTile, roof);
    lower.rotation.x = side * 0.27;
    for (let rib = 0; rib < 6; rib++) {
      const ribX = -1.3 + rib * 0.52;
      const upperRib = ctx.box(named(`shrine-roof-rib-${tag}-u${rib}`), [0.07, 0.05, 0.78], [ribX, 0.08, 0], p.sootStone, upper);
      upperRib.receiveShadow = false;
      const lowerRib = ctx.box(named(`shrine-roof-rib-${tag}-l${rib}`), [0.07, 0.05, 0.72], [ribX, 0.075, 0], p.sootStone, lower);
      lowerRib.receiveShadow = false;
    }
    const eaveLip = ctx.box(named(`shrine-roof-eave-lip-${tag}`), [3.32, 0.07, 0.1], [0, 0.03, side * 0.35], p.concreteMold, lower);
    eaveLip.rotation.x = side * -0.22;
  }

  ctx.box(named('shrine-ridge-west'), [1.32, 0.18, 0.3], [-0.74, 0.42, 0], p.concreteMold, roof);
  ctx.box(named('shrine-ridge-east'), [1.14, 0.18, 0.3], [0.8, 0.42, 0], p.concreteMold, roof);
  const ridgeBroken = ctx.box(named('shrine-ridge-broken-chunk'), [0.32, 0.16, 0.27], [0.1, 0.24, 0.42], p.concreteMold, roof);
  ridgeBroken.rotation.set(0.42, 0.3, -0.24);
  const ridgeStub = ctx.box(named('shrine-ridge-stub'), [0.18, 0.13, 0.26], [-0.02, 0.38, -0.03], p.sootStone, roof);
  ridgeStub.rotation.z = -0.3;

  const finialPlan: Array<[string, number, number, number, number]> = [
    ['nw', -1.48, -0.1, -1.3, 0.5],
    ['ne', 1.48, -0.1, -1.3, -0.5],
    ['sw', -1.48, -0.1, 1.3, 0.42],
  ];
  for (const [tag, x, y, z, tilt] of finialPlan) {
    const finial = ctx.box(named(`shrine-roof-finial-${tag}`), [0.18, 0.34, 0.2], [x, y + 0.14, z], p.concreteMold, roof);
    finial.rotation.z = tilt * 0.3;
    finial.rotation.x = tilt * 0.2;
  }
  const brokenFinial = ctx.box(named('shrine-roof-finial-fallen'), [0.2, 0.3, 0.18], [1.95, soil + 0.14, -0.62], p.concreteMold);
  brokenFinial.rotation.set(1.3, 0.5, 0.2);
  ctx.addColliderFrom(brokenFinial);

  const stepPlan: Array<[string, number, number, number, number]> = [
    ['upper', 1.52, 0.3, 0.2, 1.08],
    ['middle', 1.74, 0.34, 0.12, 1.38],
    ['lower', 1.92, 0.34, 0.04, 1.72],
  ];
  for (const [tag, width, depth, y, z] of stepPlan) {
    const step = ctx.box(named(`shrine-step-${tag}`), [width, 0.08, depth], [0, y, z], stoneStep, shrine);
    step.rotation.y = tag === 'middle' ? 0.016 : -0.012;
    step.castShadow = false;
  }
  const chippedStep = ctx.box(named('shrine-step-chipped-corner'), [0.26, 0.07, 0.24], [0.78, 0.03, 1.82], stoneStep, shrine);
  chippedStep.rotation.set(0.12, 0.3, 0.06);
  chippedStep.castShadow = false;

  const altarTopY = 1.14;
  const altarBody = ctx.box(named('shrine-altar-stone-body'), [1.62, 0.8, 0.38], [0, 0.64, -0.48], stoneCarved, shrine, true);
  ctx.addOccluder(altarBody);
  ctx.box(named('shrine-altar-base-moulding'), [1.72, 0.09, 0.44], [0, 0.285, -0.48], p.sootStone, shrine);
  ctx.box(named('shrine-altar-top-slab'), [1.76, 0.1, 0.42], [0, altarTopY - 0.05, -0.48], stoneStep, shrine, true);
  ctx.box(named('shrine-altar-carved-band'), [1.5, 0.08, 0.02], [0, 0.78, -0.285], p.altarGoldTrim, shrine).castShadow = false;

  const altarCloth = ctx.mesh(named('shrine-altar-red-cloth'), ctx.own(new THREE.PlaneGeometry(1.46, 0.5)), p.altarRedCloth, shrine, false);
  altarCloth.position.set(0, 0.72, -0.282);
  altarCloth.rotation.x = 0.05;
  altarCloth.castShadow = false;
  for (const [tag, x, width, drop] of [
    ['west', -0.52, 0.26, 0.74],
    ['mid', 0.08, 0.2, 0.62],
    ['east', 0.56, 0.22, 0.8],
  ] as Array<[string, number, number, number]>) {
    const tatter = ctx.mesh(
      named(`shrine-altar-cloth-tatter-${tag}`),
      ctx.own(new THREE.PlaneGeometry(width, drop)),
      p.fadedRedCloth,
      shrine,
      false,
    );
    tatter.position.set(x, 0.97 - drop / 2, -0.278);
    tatter.rotation.z = (x > 0 ? -0.05 : 0.06);
    tatter.castShadow = false;
  }
  ctx.box(named('shrine-altar-cloth-gold-hem'), [1.46, 0.025, 0.012], [0, 0.965, -0.276], p.altarGoldTrim, shrine).castShadow = false;

  const tabletPlan: Array<[string, string, string, number, number, number]> = [
    ['left', 'level07-tablet-left', 'Bài vị bên trái', -0.47, 0.03, -0.05],
    ['middle', 'level07-tablet-middle', 'Bài vị ở giữa', 0, -0.018, 0.02],
    ['right', 'level07-tablet-right', 'Bài vị bên phải', 0.47, -0.035, 0.09],
  ];
  for (const [tag, id, label, x, lean, yaw] of tabletPlan) {
    const tablet = ctx.group(named(`shrine-tablet-${tag}`), [x, altarTopY, -0.62], shrine);
    tablet.rotation.z = lean;
    tablet.rotation.y = yaw;
    ctx.box(named(`shrine-tablet-${tag}-foot`), [0.23, 0.045, 0.14], [0, 0.0225, 0], stoneCarved, tablet);
    ctx.box(named(`shrine-tablet-${tag}-plinth`), [0.18, 0.038, 0.11], [0, 0.064, 0], p.altarGoldTrim, tablet);
    const body = ctx.box(named(`shrine-tablet-${tag}-body`), [0.16, 0.46, 0.028], [0, 0.313, 0], lacquerRed, tablet);
    ctx.box(named(`shrine-tablet-${tag}-body-back`), [0.158, 0.455, 0.012], [0, 0, -0.019], lacquerBack, body).castShadow = false;
    for (const edge of [-1, 1]) {
      ctx.box(named(`shrine-tablet-${tag}-gold-rail-${edge}`), [0.014, 0.44, 0.008], [edge * 0.07, 0, 0.018], p.altarGoldTrim, body).castShadow = false;
    }
    ctx.box(named(`shrine-tablet-${tag}-gold-top`), [0.16, 0.014, 0.008], [0, 0.21, 0.018], p.altarGoldTrim, body).castShadow = false;
    ctx.box(named(`shrine-tablet-${tag}-gold-foot`), [0.16, 0.014, 0.008], [0, -0.21, 0.018], p.altarGoldTrim, body).castShadow = false;
    const crown = ctx.mesh(
      named(`shrine-tablet-${tag}-crown`),
      ctx.own(new THREE.TorusGeometry(0.078, 0.017, 5, 12, H)),
      p.altarGoldTrim,
      tablet,
    );
    crown.position.set(0, 0.543, 0);
    for (const ear of [-1, 1]) {
      const shoulder = ctx.box(named(`shrine-tablet-${tag}-shoulder-${ear}`), [0.05, 0.05, 0.022], [ear * 0.104, 0.527, 0], lacquerRed, tablet);
      shoulder.rotation.z = ear * -0.4;
    }
    ctx.addColliderFrom(tablet);
    ctx.addTarget({
      id,
      label,
      actions: ['inspect'],
      object: tablet,
      position: ctx.worldPositionOf(tablet).add(new THREE.Vector3(0, 0.3, 0)),
      reach: 2.3,
    });
  }

  const censerY = altarTopY;
  const censer = ctx.cylinder(named('shrine-stone-censer'), 0.12, 0.135, 0.13, [0, censerY + 0.065, -0.405], p.sootStone, shrine, 12, true);
  const censerRim = ctx.mesh(
    named('shrine-stone-censer-rim'),
    ctx.own(new THREE.TorusGeometry(0.122, 0.014, 5, 14)),
    p.tarnishedBrass,
    shrine,
  );
  censerRim.position.set(0, censerY + 0.128, -0.405);
  censerRim.rotation.x = H / 2;
  const censerAsh = ctx.cylinder(named('shrine-censer-ash-fill'), 0.112, 0.112, 0.03, [0, censerY + 0.14, -0.405], ashSurface, shrine, 12);
  censerAsh.castShadow = false;
  ctx.addTarget({
    id: 'level07-shrine-censer',
    label: 'Bát hương đầy tro',
    actions: ['inspect'],
    object: censer,
    position: ctx.worldPositionOf(censer),
    reach: 2.2,
  });

  const incenseTilts: Array<[number, number, number, number]> = [
    [-0.045, -0.012, 0.16, -0.08],
    [0.012, 0.03, -0.1, 0.13],
    [0.05, -0.028, 0.05, 0.2],
  ];
  incenseTilts.forEach(([ix, iz, tiltX, tiltZ], index) => {
    const pivot = ctx.group(named(`shrine-incense-pivot-${index}`), [ix, censerY + 0.14, -0.405 + iz], shrine);
    pivot.rotation.x = tiltX;
    pivot.rotation.z = tiltZ;
    const stick = ctx.cylinder(named(`shrine-incense-stick-${index}`), 0.005, 0.006, 0.3, [0, 0.15, 0], p.ink, pivot, 5);
    stick.castShadow = false;
    const ember = ctx.mesh(named(`shrine-incense-ember-${index}`), ctx.own(new THREE.SphereGeometry(0.016, 6, 5)), p.incenseEmber, pivot, false);
    ember.position.set(0, 0.302, 0);
    ember.castShadow = false;
    ember.receiveShadow = false;
    ember.userData.outlineParameters = { visible: false };
    ctx.addIncenseEmber(ember, index * 1.4 + 0.3);
  });

  const smokePivot = ctx.group(named('shrine-incense-smoke-column'), [0, 0.33, 0], shrine);
  for (let puff = 0; puff < 4; puff++) {
    const smoke = ctx.mesh(
      named(`shrine-incense-smoke-${puff}`),
      ctx.own(new THREE.PlaneGeometry(0.16, 0.21)),
      p.incenseSmoke,
      smokePivot,
      false,
    );
    smoke.position.set(0, 1.24 + puff * 0.2, -0.405);
    smoke.castShadow = false;
    smoke.receiveShadow = false;
    smoke.userData.outlineParameters = { visible: false };
    ctx.addIncenseSmoke(smoke, puff * 0.74, 0.2 + (puff % 3) * 0.035, 0, -0.405);
  }

  const buildCandle = (
    tag: string,
    parent: THREE.Object3D,
    base: [number, number, number],
    holderHeight: number,
    candleHeight: number,
    phase: number,
  ) => {
    const [cx, cy, cz] = base;
    if (holderHeight > 0) {
      ctx.cylinder(named(`shrine-candle-holder-${tag}`), 0.032, 0.05, holderHeight, [cx, cy + holderHeight / 2, cz], p.tarnishedBrass, parent, 8);
      ctx.cylinder(named(`shrine-candle-holder-cup-${tag}`), 0.052, 0.034, 0.035, [cx, cy + holderHeight + 0.012, cz], p.tarnishedBrass, parent, 8);
    }
    const waxBaseY = cy + holderHeight;
    const candle = ctx.cylinder(named(`shrine-candle-wax-${tag}`), 0.027, 0.031, candleHeight, [cx, waxBaseY + candleHeight / 2, cz], p.candleWax, parent, 8);
    candle.receiveShadow = false;
    const melt = ctx.cylinder(named(`shrine-candle-melt-${tag}`), 0.034, 0.028, 0.02, [cx, waxBaseY + candleHeight - 0.008, cz], p.candleWax, parent, 8);
    melt.receiveShadow = false;
    const flameBaseY = waxBaseY + candleHeight;
    const wick = ctx.cylinder(named(`shrine-candle-wick-${tag}`), 0.003, 0.003, 0.018, [cx, flameBaseY + 0.008, cz], p.ink, parent, 4);
    wick.castShadow = false;
    wick.receiveShadow = false;
    const flame = ctx.mesh(named(`shrine-candle-flame-${tag}`), ctx.own(new THREE.ConeGeometry(0.033, 0.095, 5)), p.altarFlame, parent, false);
    flame.position.set(cx, flameBaseY + 0.055, cz);
    flame.castShadow = false;
    flame.receiveShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const core = ctx.mesh(named(`shrine-candle-core-${tag}`), ctx.own(new THREE.ConeGeometry(0.022, 0.068, 5)), p.candleCore, parent, false);
    core.position.set(cx, flameBaseY + 0.043, cz);
    core.castShadow = false;
    core.receiveShadow = false;
    core.userData.outlineParameters = { visible: false };
    const halo = ctx.mesh(named(`shrine-candle-halo-${tag}`), ctx.own(new THREE.PlaneGeometry(0.28, 0.32)), p.candleHalo, parent, false);
    halo.position.set(cx, flameBaseY + 0.05, cz + 0.008);
    halo.castShadow = false;
    halo.receiveShadow = false;
    halo.userData.outlineParameters = { visible: false };
    ctx.addCandleFlame(flame, core, halo, phase);
  };

  buildCandle('altar-west', shrine, [-0.66, altarTopY, -0.6], 0.2, 0.15, 0.6);
  buildCandle('altar-east', shrine, [0.66, altarTopY, -0.6], 0.2, 0.13, 2.8);

  const doorwayCandleStone = ctx.box(named('shrine-doorway-candle-stone'), [0.24, 0.1, 0.22], [-0.88, floorTop + 0.05, 0.46], p.sootStone, shrine);
  doorwayCandleStone.rotation.y = 0.24;
  buildCandle('doorway', shrine, [-0.88, floorTop + 0.1, 0.46], 0, 0.11, 4.4);

  const altarGlow = new THREE.PointLight(0xff9a45, 11.8, 5.4, 1.6);
  altarGlow.name = named('shrine-altar-candle-glow');
  altarGlow.position.set(0, altarTopY + 0.5, -0.3);
  shrine.add(altarGlow);
  ctx.addLanternLight(altarGlow, 11.8, 0.85);

  const doorwayGlow = new THREE.PointLight(0xffb259, 3.9, 2.8, 1.8);
  doorwayGlow.name = named('shrine-doorway-candle-glow');
  doorwayGlow.position.set(-0.86, floorTop + 0.3, 0.46);
  shrine.add(doorwayGlow);
  ctx.addLanternLight(doorwayGlow, 3.9, 3.2);

  const offeringTray = ctx.cylinder(named('shrine-rotted-offering-tray'), 0.19, 0.17, 0.07, [-0.9, floorTop + 0.193, 0.02], p.wood, shrine, 10);
  offeringTray.rotation.set(1.42, 0.3, 0.12);
  const trayFoot = ctx.cylinder(named('shrine-rotted-offering-tray-foot'), 0.08, 0.1, 0.09, [0, -0.08, 0], p.woodLight, offeringTray, 8);
  trayFoot.castShadow = false;

  const spilledAsh = ctx.cylinder(named('shrine-spilled-ash-heap'), 0.16, 0.2, 0.035, [-0.6, floorTop + 0.018, 0.2], ashSurface, shrine, 10);
  spilledAsh.castShadow = false;
  for (let stub = 0; stub < 4; stub++) {
    const burnt = ctx.cylinder(
      named(`shrine-burnt-incense-stub-${stub}`),
      0.004,
      0.005,
      0.13 + stub * 0.02,
      [-0.62 + stub * 0.09, floorTop + 0.007, 0.16 + (stub % 2) * 0.1],
      p.ink,
      shrine,
      4,
    );
    burnt.rotation.set(H / 2, stub * 0.7, 0.1);
    burnt.castShadow = false;
  }

  for (const [tag, x, y, z, size, tilt] of [
    ['door-west', -doorHalfWidth + 0.08, doorTop - 0.12, faceZ - 0.02, 0.42, 0.3],
    ['door-east', doorHalfWidth - 0.08, doorTop - 0.16, faceZ - 0.02, 0.36, -0.34],
    ['altar-west', -0.92, floorTop + 1.76, -0.5, 0.5, 0.2],
    ['altar-east', 0.95, floorTop + 1.62, -0.42, 0.44, -0.25],
  ] as Array<[string, number, number, number, number, number]>) {
    const web = ctx.mesh(named(`shrine-cobweb-${tag}`), ctx.own(new THREE.PlaneGeometry(size, size)), p.cobweb, shrine, false);
    web.position.set(x, y, z);
    web.rotation.set(0.2, tilt, tilt * 1.4);
    web.castShadow = false;
    web.receiveShadow = false;
  }

  const eaveBanner = ctx.mesh(named('shrine-eave-red-banner'), ctx.own(new THREE.PlaneGeometry(0.9, 0.34)), p.fadedRedCloth, shrine, false);
  eaveBanner.position.set(0, wallTop - 0.1, faceZ + 0.16);
  eaveBanner.rotation.x = 0.16;
  eaveBanner.castShadow = false;

  const lionPlan: Array<[string, number]> = [
    ['west', -2.5],
    ['east', -0.3],
  ];
  for (const [tag, lionX] of lionPlan) {
    const lion = ctx.group(named(`stone-nghe-${tag}`), [lionX, soil, 0.18]);
    lion.rotation.y = tag === 'west' ? 0.26 : -0.34;
    const pedestal = ctx.box(named(`stone-nghe-${tag}-pedestal`), [0.4, 0.26, 0.46], [0, 0.13, 0], stoneCarved, lion);
    ctx.box(named(`stone-nghe-${tag}-pedestal-cap`), [0.44, 0.05, 0.5], [0, 0.285, 0], p.sootStone, lion);
    const haunch = ctx.box(named(`stone-nghe-${tag}-haunch`), [0.28, 0.3, 0.4], [0, 0.46, -0.03], stoneCarved, lion);
    haunch.rotation.x = -0.08;
    const chest = ctx.box(named(`stone-nghe-${tag}-chest`), [0.24, 0.26, 0.2], [0, 0.6, 0.13], stoneCarved, lion);
    chest.rotation.x = 0.16;
    const head = ctx.mesh(named(`stone-nghe-${tag}-head`), ctx.own(new THREE.SphereGeometry(0.13, 8, 7)), stoneCarved, lion);
    head.position.set(0, 0.78, 0.16);
    head.scale.set(1, 0.92, 1.1);
    const snout = ctx.box(named(`stone-nghe-${tag}-snout`), [0.1, 0.09, 0.12], [0, 0.74, 0.26], stoneCarved, lion);
    snout.rotation.x = 0.2;
    for (const ear of [-1, 1]) {
      ctx.box(named(`stone-nghe-${tag}-ear-${ear}`), [0.05, 0.08, 0.05], [ear * 0.09, 0.87, 0.11], stoneCarved, lion).rotation.z = ear * 0.3;
    }
    for (const paw of [-1, 1]) {
      ctx.box(named(`stone-nghe-${tag}-paw-${paw}`), [0.08, 0.1, 0.17], [paw * 0.08, 0.37, 0.19], stoneCarved, lion);
    }
    const curlTail = ctx.mesh(
      named(`stone-nghe-${tag}-tail`),
      ctx.own(new THREE.TorusGeometry(0.085, 0.028, 5, 10, H * 1.3)),
      stoneCarved,
      lion,
    );
    curlTail.position.set(0, 0.56, -0.22);
    curlTail.rotation.set(0.3, H / 2, 0.4);
    if (tag === 'east') {
      head.rotation.z = 0.22;
      head.position.x = 0.03;
    }
    ctx.box(named(`stone-nghe-${tag}-moss`), [0.42, 0.07, 0.48], [0, 0.05, 0], p.mossyBase, lion).castShadow = false;
    ctx.addColliderFrom(lion);
    ctx.addOccluder(pedestal);
    ctx.addOccluder(haunch);
  }
  const chippedLionEar = ctx.box(named('stone-nghe-chipped-fragment'), [0.07, 0.06, 0.06], [-0.1, soil + 0.03, 0.52], stoneCarved);
  chippedLionEar.rotation.set(0.4, 0.8, 0.3);
  chippedLionEar.castShadow = false;

  const stele = ctx.group(named('worn-stone-stele'), [1.35, soil, 0.95]);
  stele.rotation.y = 0.28;
  stele.rotation.z = 0.11;
  ctx.box(named('worn-stone-stele-base'), [0.64, 0.16, 0.34], [0, 0.08, 0], stoneCarved, stele);
  const steleBody = ctx.box(named('worn-stone-stele-body'), [0.46, 1.08, 0.15], [0, 0.69, 0], stoneStep, stele);
  const steleCrown = ctx.mesh(
    named('worn-stone-stele-crown'),
    ctx.own(new THREE.CylinderGeometry(0.23, 0.23, 0.15, 10, 1, false, 0, H)),
    stoneStep,
    stele,
  );
  steleCrown.position.set(0, 1.23, 0);
  steleCrown.rotation.set(H / 2, 0, 0);
  for (let line = 0; line < 4; line++) {
    const worn = ctx.box(named(`worn-stone-stele-eroded-${line}`), [0.05, 0.62 - line * 0.08, 0.012], [-0.15 + line * 0.1, 0.02, 0.077], p.sootStone, steleBody);
    worn.castShadow = false;
    worn.receiveShadow = false;
  }
  ctx.box(named('worn-stone-stele-moss'), [0.48, 0.3, 0.16], [0, 0.26, 0.004], p.mossyBase, stele).castShadow = false;
  ctx.addColliderFrom(stele);
  ctx.addOccluder(steleBody);
  ctx.addTarget({
    id: 'level07-shrine-stele',
    label: 'Bia đá mòn chữ',
    actions: ['inspect'],
    object: stele,
    position: ctx.worldPositionOf(stele).add(new THREE.Vector3(0, 0.9, 0)),
    reach: 2.2,
  });

  const boundaryWallPlan: Array<[string, number, number, number, number, number, number]> = [
    ['front-west', 2.2, 0.68, 0.22, -2.35, 1.6, 0],
    ['front-east', 1.1, 0.62, 0.22, 1.8, 1.6, 0],
    ['front-east-rubble', 0.72, 0.26, 0.22, 2.96, 1.6, 0],
    ['side-west-north', 0.22, 0.64, 1.5, -3.34, 0.72, 0],
    ['side-west-south', 0.22, 0.52, 1.1, -3.34, -1.55, 0],
    ['back-west', 1.7, 0.5, 0.2, -2.55, -2.56, 0],
    ['side-east-stub', 0.2, 0.52, 1.7, 3.2, -1.45, 0],
  ];
  for (const [tag, sx, sy, sz, cx, cz, yaw] of boundaryWallPlan) {
    const segment = ctx.box(named(`boundary-wall-${tag}`), [sx, sy, sz], [cx, soil + sy / 2, cz], p.concreteWall, ctx.root, true);
    segment.rotation.y = yaw;
    ctx.addOccluder(segment);
    const cap = ctx.box(
      named(`boundary-wall-${tag}-cap`),
      [sx + 0.06, 0.06, sz + 0.06],
      [cx, soil + sy + 0.03, cz],
      p.sootStone,
    );
    cap.castShadow = false;
    const skirt = ctx.box(named(`boundary-wall-${tag}-moss`), [sx + 0.04, 0.16, sz + 0.04], [cx, soil + 0.08, cz], p.mossyBase);
    skirt.castShadow = false;
    skirt.receiveShadow = false;
  }

  const rubblePlan: Array<[string, number, number, number, number, number]> = [
    ['west-gap-a', -3.26, -0.62, 0.3, 0.2, 0.26],
    ['west-gap-b', -3.12, -0.3, 0.22, 0.16, 0.2],
    ['west-gap-c', -3.3, -0.05, 0.26, 0.14, 0.3],
    ['front-collapse-a', 2.4, 1.42, 0.28, 0.18, 0.24],
    ['front-collapse-b', 3.24, 1.3, 0.24, 0.13, 0.22],
    ['back-collapse', -1.5, -2.5, 0.3, 0.17, 0.26],
  ];
  for (const [tag, rx, rz, w, h, d] of rubblePlan) {
    const chunk = ctx.box(named(`collapsed-wall-rubble-${tag}`), [w, h, d], [rx, soil + h / 2, rz], p.concreteDark);
    chunk.rotation.set(0.1, rx * 0.4, 0.08);
    ctx.addColliderFrom(chunk);
  }

  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'west' : 'east';
    const post = ctx.group(named(`shrine-gate-post-${tag}`), [side * 1.12, soil, 1.6]);
    post.rotation.z = side * -0.05;
    ctx.box(named(`shrine-gate-post-${tag}-footing`), [0.44, 0.14, 0.44], [0, 0.07, 0], stoneCarved, post);
    const shaft = ctx.box(named(`shrine-gate-post-${tag}-shaft`), [0.3, 1.4, 0.3], [0, 0.84, 0], p.concreteWall, post);
    ctx.box(named(`shrine-gate-post-${tag}-mold`), [0.32, 0.6, 0.32], [0, 0.46, 0], p.concreteMold, post).castShadow = false;
    ctx.box(named(`shrine-gate-post-${tag}-cap`), [0.4, 0.12, 0.4], [0, 1.6, 0], p.sootStone, post);
    const finial = ctx.box(named(`shrine-gate-post-${tag}-finial`), [0.16, 0.2, 0.16], [0, 1.76, 0], stoneCarved, post);
    finial.rotation.y = 0.5;
    ctx.addColliderFrom(post);
    ctx.addOccluder(shaft);
    const ribbon = ctx.mesh(
      named(`shrine-gate-post-${tag}-red-ribbon`),
      ctx.own(new THREE.PlaneGeometry(0.16, 0.76)),
      p.fadedRedCloth,
      post,
      false,
    );
    ribbon.position.set(side * 0.17, 1.12, 0.06);
    ribbon.rotation.set(0.1, side * 0.5, side * 0.12);
    ribbon.castShadow = false;
    const web = ctx.mesh(named(`shrine-gate-post-${tag}-cobweb`), ctx.own(new THREE.PlaneGeometry(0.4, 0.4)), p.cobweb, post, false);
    web.position.set(side * -0.14, 1.5, 0.14);
    web.rotation.set(0.3, side * 0.6, 0.4);
    web.castShadow = false;
    web.receiveShadow = false;
  }

  const banyan = ctx.group(named('dead-banyan'), [2.55, soil, -1.5]);
  const trunkLower = ctx.clampSegment(
    new THREE.Vector3(0, -0.12, 0),
    new THREE.Vector3(-0.1, 1.48, 0.08),
    0.34,
    0.47,
    barkDead,
    named('dead-banyan-trunk-lower'),
    banyan,
  );
  ctx.addColliderFrom(trunkLower);
  ctx.addOccluder(trunkLower);
  const trunkUpper = ctx.clampSegment(
    new THREE.Vector3(-0.1, 1.44, 0.08),
    new THREE.Vector3(-0.26, 2.86, 0.3),
    0.19,
    0.34,
    barkDead,
    named('dead-banyan-trunk-upper'),
    banyan,
  );
  ctx.addOccluder(trunkUpper);

  const branchPlan: Array<[string, THREE.Vector3, THREE.Vector3, number, number]> = [
    ['over-shrine-a', new THREE.Vector3(-0.26, 2.82, 0.26), new THREE.Vector3(-1.5, 3.42, 0.1), 0.1, 0.19],
    ['over-shrine-b', new THREE.Vector3(-1.5, 3.4, 0.1), new THREE.Vector3(-2.9, 3.28, -0.18), 0.055, 0.1],
    ['over-shrine-c', new THREE.Vector3(-2.88, 3.26, -0.18), new THREE.Vector3(-3.9, 2.96, -0.52), 0.03, 0.055],
    ['over-yard-a', new THREE.Vector3(-0.22, 2.7, 0.3), new THREE.Vector3(-0.7, 3.06, 1.6), 0.08, 0.16],
    ['over-yard-b', new THREE.Vector3(-0.7, 3.04, 1.58), new THREE.Vector3(-1.46, 2.86, 2.64), 0.04, 0.08],
    ['north-arm', new THREE.Vector3(-0.2, 2.62, 0.1), new THREE.Vector3(0.5, 3.18, -1.0), 0.05, 0.13],
    ['twig-a', new THREE.Vector3(-1.5, 3.4, 0.08), new THREE.Vector3(-1.86, 3.74, 0.56), 0.016, 0.04],
    ['twig-b', new THREE.Vector3(-2.3, 3.36, -0.06), new THREE.Vector3(-2.52, 3.8, -0.46), 0.014, 0.036],
    ['twig-c', new THREE.Vector3(-0.68, 3.04, 1.5), new THREE.Vector3(-0.36, 3.44, 1.92), 0.013, 0.034],
  ];
  for (const [tag, from, to, rTop, rBot] of branchPlan) {
    ctx.clampSegment(from, to, rTop, rBot, barkDead, named(`dead-banyan-branch-${tag}`), banyan);
  }

  const rootPlan: Array<[string, THREE.Vector3, THREE.Vector3, number, number]> = [
    ['wall-hug-a', new THREE.Vector3(0.2, 0.05, -0.2), new THREE.Vector3(0.66, 0.0, -0.62), 0.07, 0.14],
    ['wall-hug-b', new THREE.Vector3(0.66, 0.02, -0.62), new THREE.Vector3(0.72, 0.26, -0.05), 0.05, 0.08],
    ['wall-hug-c', new THREE.Vector3(0.7, 0.26, -0.06), new THREE.Vector3(0.6, 0.12, 0.42), 0.04, 0.06],
    ['yard-a', new THREE.Vector3(-0.3, 0.04, 0.26), new THREE.Vector3(-1.08, 0.0, 0.62), 0.06, 0.13],
    ['yard-b', new THREE.Vector3(-1.06, 0.0, 0.62), new THREE.Vector3(-1.72, 0.02, 0.44), 0.04, 0.07],
    ['back-a', new THREE.Vector3(-0.18, 0.02, -0.4), new THREE.Vector3(-0.86, 0.0, -0.86), 0.05, 0.11],
    ['east-a', new THREE.Vector3(0.26, 0.02, 0.3), new THREE.Vector3(0.78, 0.0, 0.72), 0.05, 0.1],
  ];
  for (const [tag, from, to, rTop, rBot] of rootPlan) {
    const root = ctx.clampSegment(from, to, rTop, rBot, barkDead, named(`dead-banyan-root-${tag}`), banyan);
    root.receiveShadow = true;
  }

  for (const [tag, hx, hy, hz, length] of [
    ['a', -0.9, 3.3, 0.6, 0.78],
    ['b', -2.2, 3.16, -0.1, 0.62],
    ['c', -0.5, 2.94, 1.3, 0.54],
  ] as Array<[string, number, number, number, number]>) {
    const aerial = ctx.clampSegment(
      new THREE.Vector3(hx, hy, hz),
      new THREE.Vector3(hx + 0.06, hy - length, hz + 0.04),
      0.012,
      0.022,
      barkDead,
      named(`dead-banyan-aerial-root-${tag}`),
      banyan,
      false,
    );
    aerial.castShadow = false;
  }

  const hangingCloth = ctx.mesh(named('dead-banyan-red-rag'), ctx.own(new THREE.PlaneGeometry(0.2, 0.86)), p.fadedRedCloth, banyan, false);
  hangingCloth.position.set(-1.1, 2.86, 0.72);
  hangingCloth.rotation.set(0.12, 0.6, 0.08);
  hangingCloth.castShadow = false;
  const hangingClothTail = ctx.mesh(named('dead-banyan-red-rag-tail'), ctx.own(new THREE.PlaneGeometry(0.12, 0.42)), p.fadedRedCloth, banyan, false);
  hangingClothTail.position.set(-1.16, 2.3, 0.78);
  hangingClothTail.rotation.set(0.2, 0.75, -0.2);
  hangingClothTail.castShadow = false;
  const canopyWeb = ctx.mesh(named('dead-banyan-canopy-cobweb'), ctx.own(new THREE.PlaneGeometry(1.1, 0.9)), p.cobweb, banyan, false);
  canopyWeb.position.set(-1.4, 3.1, 0.5);
  canopyWeb.rotation.set(0.6, 0.3, 0.2);
  canopyWeb.castShadow = false;
  canopyWeb.receiveShadow = false;

  const lanternAnchorY = soil + 3.0;
  ctx.clampSegment(
    new THREE.Vector3(1.95, lanternAnchorY, 0.36),
    new THREE.Vector3(1.95, soil + 2.52, 0.36),
    0.009,
    0.009,
    p.hempRope,
    named('hanging-lantern-rope'),
    ctx.root,
    false,
  );
  ctx.buildOilLantern(named('hanging-lantern'), [1.95, soil + 2.33, 0.36]);
  const hangingLanternGlow = new THREE.PointLight(0xffa348, 5.5, 4.4, 1.8);
  hangingLanternGlow.name = named('hanging-lantern-glow');
  hangingLanternGlow.position.set(1.95, soil + 2.3, 0.36);
  ctx.root.add(hangingLanternGlow);
  ctx.addLanternLight(hangingLanternGlow, 5.5, 1.9, 'erratic');

  const jar = ctx.cylinder(named('cracked-offering-jar'), 0.17, 0.22, 0.46, [-2.92, soil + 0.23, 0.92], p.clayJar, ctx.root, 10);
  jar.rotation.set(0.14, 0.4, 0.1);
  ctx.addColliderFrom(jar);
  const jarShard = ctx.box(named('cracked-offering-jar-shard'), [0.18, 0.04, 0.14], [-2.6, soil + 0.03, 0.68], p.clayJar);
  jarShard.rotation.set(0.3, 0.9, 0.2);
  jarShard.castShadow = false;
  const toppledJar = ctx.cylinder(named('toppled-ash-jar'), 0.14, 0.17, 0.34, [-2.74, soil + 0.15, -0.5], p.clayJar, ctx.root, 9);
  toppledJar.rotation.set(H / 2 - 0.1, 0.5, 0.3);
  ctx.addColliderFrom(toppledJar);
  const spilledJarAsh = ctx.cylinder(named('toppled-ash-jar-spill'), 0.24, 0.3, 0.025, [-2.5, soil + 0.013, -0.62], ashSurface, ctx.root, 10);
  spilledJarAsh.castShadow = false;

  const leaningPlank = ctx.box(named('rotted-plank-leaning'), [0.26, 1.2, 0.05], [-3.16, soil + 0.56, -0.72], p.boardedPlank);
  leaningPlank.rotation.set(0.24, 0.3, 0.16);
  ctx.addColliderFrom(leaningPlank);

  const deadVinePlan: Array<[string, THREE.Vector3, THREE.Vector3]> = [
    ['gate-west', new THREE.Vector3(-1.28, soil + 1.6, 1.52), new THREE.Vector3(-1.02, soil + 0.3, 1.46)],
    ['wall-front', new THREE.Vector3(-2.9, soil + 0.72, 1.52), new THREE.Vector3(-2.3, soil + 0.08, 1.4)],
    ['shrine-east', new THREE.Vector3(-0.08, soil + 1.9, -0.9), new THREE.Vector3(0.02, soil + 0.16, -1.2)],
    ['wall-east', new THREE.Vector3(3.1, soil + 0.56, -1.0), new THREE.Vector3(2.86, soil + 0.06, -0.72)],
  ];
  for (const [tag, from, to] of deadVinePlan) {
    const vine = ctx.clampSegment(from, to, 0.016, 0.026, p.deadVine, named(`dead-vine-${tag}`), ctx.root, false);
    vine.castShadow = false;
  }

  const shroud = ctx.mesh(named('torn-shroud-on-wall'), ctx.own(new THREE.PlaneGeometry(0.62, 0.56)), p.shroudCloth, ctx.root, false);
  shroud.position.set(-2.9, soil + 0.44, 1.46);
  shroud.rotation.set(0.1, 0.12, -0.06);
  shroud.castShadow = false;
}

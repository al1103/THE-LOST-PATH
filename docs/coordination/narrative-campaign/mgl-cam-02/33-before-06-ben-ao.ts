import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel06(ctx: LevelContext): void {
  const bankTopY = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const waterY = -0.025;
  const siltTopY = -0.045;
  const floodLineY = bankTopY + 0.62;
  const bridgeZ = -1.38;

  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, 2.96],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 1.02],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const siltMaterial = ctx.matte(0x14130f, { map: ctx.surfaceTexture('level06-pond-silt', 96, 'earth', [3, 2]) });
  const hullMaterial = ctx.matte(0x382a1f, {
    side: THREE.DoubleSide,
    map: ctx.surfaceTexture('level06-sampan-hull', 96, 'timber', [2, 1]),
  });
  const basketMaterial = ctx.matte(0x4a3b26, {
    side: THREE.DoubleSide,
    map: ctx.surfaceTexture('level06-basket-weave', 64, 'wattle', [2, 1]),
  });
  const rippleMaterial = ctx.matte(0x24444a);
  const slickMossMaterial = ctx.matte(0x29321f, { map: ctx.surfaceTexture('level06-slick-moss', 64, 'earth', [2, 2]) });
  const floodMarkMaterial = ctx.matte(0x3f382e, { map: ctx.surfaceTexture('level06-flood-mark', 96, 'concrete', [1, 1]) });
  const duckweedMaterial = ctx.matte(0x2c3721);
  const mudPrintMaterial = ctx.matte(0x191712);

  const flat = (
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D = ctx.root,
  ) => {
    const decal = ctx.mesh(name, ctx.boxGeometry(size[0], size[1], size[2]), material, parent, false);
    decal.position.set(position[0], position[1], position[2]);
    decal.castShadow = false;
    return decal;
  };

  const ledge = ctx.box(
    'level06-east-bank-ledge',
    [2.88, LEVEL_GROUND_PAD_THICKNESS, 2.04],
    [2.06, LEVEL_GROUND_PAD_CENTER_Y, -1.48],
    ctx.palette.mossyBase,
  );
  ledge.castShadow = false;
  flat('level06-east-bank-mud-smear', [1.7, 0.012, 1.4], [2.3, bankTopY + 0.006, -1.3], mudPrintMaterial);

  const siltBed = ctx.box('level06-pond-silt-bed', [4.12, 0.06, 2.06], [-1.44, siltTopY - 0.03, -1.47], siltMaterial);
  siltBed.castShadow = false;

  const water = ctx.mesh(
    'level06-pond-water',
    ctx.own(new THREE.PlaneGeometry(4.12, 2.06)),
    ctx.palette.water,
    ctx.root,
    false,
  );
  water.rotation.x = -ctx.H / 2;
  water.position.set(-1.44, waterY, -1.47);
  water.castShadow = false;

  const deepPatch = ctx.mesh(
    'level06-pond-deep-patch',
    ctx.own(new THREE.CircleGeometry(0.88, 11)),
    siltMaterial,
    ctx.root,
    false,
  );
  deepPatch.rotation.x = -ctx.H / 2;
  deepPatch.position.set(-2.1, waterY + 0.004, -1.9);
  deepPatch.castShadow = false;

  for (let ring = 0; ring < 4; ring++) {
    const radius = 0.16 + ring * 0.13;
    const ripple = ctx.mesh(
      `level06-pond-ripple-${ring}`,
      ctx.own(new THREE.RingGeometry(radius, radius + 0.022, 18)),
      rippleMaterial,
      ctx.root,
      false,
    );
    ripple.rotation.x = -ctx.H / 2;
    ripple.position.set(-0.88 + ring * 0.012, waterY + 0.008 + ring * 0.001, -1.84 - ring * 0.01);
    ripple.castShadow = false;
    ripple.receiveShadow = false;
  }

  const quayWall = (name: string, width: number, centerX: number) => {
    const wall = ctx.box(name, [width, 0.38, 0.22], [centerX, 0.11, -0.52], ctx.palette.concreteMold);
    ctx.addColliderFrom(wall);
    flat(`${name}-wet-band`, [width - 0.04, 0.09, 0.235], [centerX, 0.02, -0.52], ctx.palette.concreteDark);
    flat(`${name}-moss-crown`, [width - 0.08, 0.035, 0.24], [centerX, 0.282, -0.52], slickMossMaterial);
    flat(`${name}-flood-stain`, [width - 0.1, 0.055, 0.238], [centerX, 0.21, -0.52], floodMarkMaterial);
  };
  quayWall('level06-quay-wall-west', 1.95, -2.525);
  quayWall('level06-quay-wall-east', 1.08, 0.01);

  for (let stone = 0; stone < 7; stone++) {
    const x = -3.36 + stone * 0.57;
    if (x > -1.62 && x < -0.46) continue;
    const coping = ctx.box(
      `level06-quay-coping-stone-${stone}`,
      [0.5, 0.09, 0.3],
      [x, 0.335, -0.52 + (stone % 2) * 0.012],
      ctx.palette.sootStone,
    );
    coping.rotation.y = (stone % 3 - 1) * 0.035;
    coping.rotation.z = (stone % 2 === 0 ? 1 : -1) * 0.014;
  }

  const quaySpur = ctx.box('level06-quay-spur-north', [0.22, 0.36, 1.1], [0.66, 0.1, -1.07], ctx.palette.concreteMold);
  ctx.addColliderFrom(quaySpur);
  flat('level06-quay-spur-crack', [0.235, 0.26, 0.03], [0.66, 0.1, -0.78], ctx.palette.charScar);
  flat('level06-quay-spur-moss', [0.235, 0.04, 1.02], [0.66, 0.265, -1.07], slickMossMaterial);
  flat('level06-quay-spur-flood-stain', [0.238, 0.05, 1.04], [0.66, 0.2, -1.07], floodMarkMaterial);

  const stepPlan: Array<[number, number, number, number]> = [
    [0.055, -0.3, 0.28, 1.0],
    [0.02, -0.58, 0.28, 0.98],
    [-0.015, -0.84, 0.26, 0.96],
    [-0.05, -1.03, 0.24, 0.94],
  ];
  stepPlan.forEach(([topY, z, depth, width], index) => {
    const thickness = 0.1;
    const tread = ctx.box(
      `level06-landing-step-${index}`,
      [width, thickness, depth],
      [-1.04, topY - thickness / 2, z],
      index > 1 ? ctx.palette.sootStone : ctx.palette.mossyBase,
    );
    tread.rotation.y = (index % 2 === 0 ? 1 : -1) * 0.012;
    tread.castShadow = false;
    flat(
      `level06-landing-step-slick-${index}`,
      [width - 0.12, 0.012, depth - 0.08],
      [-1.04 + (index % 2) * 0.03, topY + 0.006, z],
      index > 1 ? slickMossMaterial : ctx.palette.sootStone,
    );
  });
  flat('level06-landing-step-worn-lip', [1.02, 0.014, 0.07], [-1.04, 0.062, -0.17], ctx.palette.sootStone);

  for (let print = 0; print < 7; print++) {
    const z = -0.92 + print * 0.33;
    const topY = z < -0.72 ? -0.012 : z < -0.44 ? 0.026 : 0.062;
    const mark = flat(
      `level06-wet-footprint-${print}`,
      [0.11, 0.012, 0.21],
      [-1.26 + (print % 2) * 0.36, topY, z],
      mudPrintMaterial,
    );
    mark.rotation.y = (print % 2 === 0 ? 1 : -1) * 0.16;
  }

  const abutment = ctx.box('level06-bridge-abutment', [1.85, 0.3, 0.42], [-1.04, -0.08, bridgeZ], ctx.palette.concreteMold);
  abutment.castShadow = false;
  flat('level06-bridge-abutment-flood-stain', [1.86, 0.07, 0.43], [-1.04, 0.02, bridgeZ], floodMarkMaterial);

  const bridge = ctx.group('level06-fold-bridge', [-1.04, 0.07, bridgeZ]);
  const hingePin = ctx.cylinder(
    'level06-fold-bridge-hinge-pin',
    0.032,
    0.032,
    1.52,
    [0, 0.02, 0],
    ctx.palette.rustedIron,
    bridge,
    7,
  );
  hingePin.rotation.z = ctx.H / 2;
  for (const side of [-1, 1]) {
    const knuckle = ctx.cylinder(
      `level06-fold-bridge-hinge-knuckle-${side}`,
      0.082,
      0.088,
      0.18,
      [side * 0.56, 0.02, 0],
      ctx.palette.rustedIron,
      bridge,
      8,
    );
    knuckle.rotation.z = ctx.H / 2;
  }
  ctx.box('level06-fold-bridge-sill-beam', [1.72, 0.16, 0.22], [0, -0.02, 0.24], ctx.palette.wood, bridge);

  const leaf = ctx.group('level06-fold-bridge-leaf', [0, 0.04, 0], bridge);
  leaf.rotation.x = 0.085;
  for (const side of [-1, 1]) {
    ctx.box(`level06-fold-bridge-stringer-${side}`, [0.11, 2.3, 0.1], [side * 0.6, 1.15, 0], ctx.palette.wood, leaf);
  }
  for (let plank = 0; plank < 9; plank++) {
    if (plank === 4) continue;
    const board = ctx.box(
      `level06-fold-bridge-plank-${plank}`,
      [1.32, 0.15, 0.055],
      [0, 0.2 + plank * 0.26, 0.058],
      plank % 3 === 1 ? ctx.palette.woodLight : ctx.palette.wood,
      leaf,
    );
    board.rotation.z = (plank % 3 - 1) * 0.013;
  }
  const hangingPlank = ctx.box(
    'level06-fold-bridge-plank-hanging',
    [1.18, 0.14, 0.055],
    [-0.22, 1.12, 0.11],
    ctx.palette.woodLight,
    leaf,
  );
  hangingPlank.rotation.z = -1.02;
  hangingPlank.rotation.y = 0.14;
  [0.44, 1.24, 2.04].forEach((strapY, strap) => {
    ctx.box(`level06-fold-bridge-iron-strap-${strap}`, [1.38, 0.05, 0.03], [0, strapY, 0.095], ctx.palette.rustedIron, leaf);
  });
  ctx.box('level06-fold-bridge-head-cap', [1.38, 0.1, 0.16], [0, 2.3, 0.02], ctx.palette.wood, leaf);
  for (const side of [-1, 1]) {
    const eye = ctx.mesh(
      `level06-fold-bridge-lift-eye-${side}`,
      ctx.own(new THREE.TorusGeometry(0.055, 0.014, 5, 10)),
      ctx.palette.rustedIron,
      leaf,
    );
    eye.position.set(side * 0.46, 2.4, 0.02);
    eye.rotation.y = ctx.H / 2;
  }
  flat('level06-fold-bridge-rot-patch', [0.42, 0.6, 0.02], [0.3, 1.74, 0.09], ctx.palette.charScar, leaf);
  flat('level06-fold-bridge-waterline-rot', [1.36, 0.22, 0.022], [0, 0.64, 0.094], ctx.palette.charScar, leaf);
  ctx.addColliderFrom(leaf);

  const lever = ctx.group('level06-bridge-lever', [-0.2, bankTopY, -0.02]);
  ctx.box('level06-bridge-lever-base-plate', [0.36, 0.07, 0.36], [0, 0.035, 0], ctx.palette.rustedIron, lever);
  ctx.cylinder('level06-bridge-lever-post', 0.072, 0.095, 0.96, [0, 0.55, 0], ctx.palette.wood, lever, 7);
  const ratchet = ctx.box(
    'level06-bridge-lever-ratchet-plate',
    [0.045, 0.4, 0.32],
    [-0.085, 0.96, 0.05],
    ctx.palette.rustedIron,
    lever,
  );
  ratchet.rotation.x = 0.1;
  ctx.cylinder('level06-bridge-lever-collar', 0.1, 0.105, 0.13, [0, 1.0, 0], ctx.palette.rustedIron, lever, 8);
  ctx.clampSegment(
    new THREE.Vector3(0, 0.98, 0),
    new THREE.Vector3(0.36, 1.34, 0.2),
    0.036,
    0.05,
    ctx.palette.wood,
    'level06-bridge-lever-arm',
    lever,
  );
  const contactMetal = ctx.matte(0xb39b79);
  const grip = ctx.cylinder(
    'level06-bridge-lever-grip',
    0.052,
    0.052,
    0.15,
    [0.39, 1.37, 0.22],
    contactMetal,
    lever,
    7,
  );
  grip.rotation.z = 0.78;
  const pawl = ctx.cylinder('level06-bridge-lever-pawl', 0.02, 0.02, 0.26, [-0.06, 1.14, 0.12], contactMetal, lever, 6);
  pawl.rotation.x = 1.2;
  ctx.addColliderFrom(lever);

  const hoistSag = new THREE.Vector3(-0.66, 1.46, -0.7);
  ctx.clampSegment(
    new THREE.Vector3(-0.2, 1.06, -0.03),
    hoistSag,
    0.019,
    0.02,
    ctx.palette.hempRope,
    'level06-bridge-hoist-rope-lower',
    ctx.root,
    false,
  );
  ctx.clampSegment(
    hoistSag,
    new THREE.Vector3(-1.04, 2.36, bridgeZ + 0.21),
    0.018,
    0.019,
    ctx.palette.hempRope,
    'level06-bridge-hoist-rope-upper',
    ctx.root,
    false,
  );

  const mooringPost = (name: string, x: number, z: number, height: number, leanX: number, leanZ: number) => {
    const post = ctx.group(name, [x, siltTopY, z]);
    post.rotation.x = leanX;
    post.rotation.z = leanZ;
    ctx.cylinder(`${name}-shaft`, 0.072, 0.098, height, [0, height / 2, 0], ctx.palette.wood, post, 7);
    flat(`${name}-waterline-rot`, [0.185, 0.1, 0.185], [0, 0.1, 0], ctx.palette.charScar, post);
    flat(`${name}-flood-ring`, [0.175, 0.045, 0.175], [0, floodLineY - siltTopY, 0], floodMarkMaterial, post);
    const cap = ctx.cylinder(`${name}-split-cap`, 0.05, 0.082, 0.1, [0, height + 0.02, 0], ctx.palette.wood, post, 6);
    cap.rotation.z = 0.2;
    ctx.addColliderFrom(post);
  };
  mooringPost('level06-mooring-post-outer', -3.3, -1.98, 0.78, 0.07, -0.1);
  mooringPost('level06-mooring-post-inner', -0.9, -1.78, 0.56, -0.09, 0.12);

  const tieRing = ctx.mesh(
    'level06-quay-tie-ring',
    ctx.own(new THREE.TorusGeometry(0.075, 0.016, 5, 12)),
    ctx.palette.rustedIron,
    ctx.root,
  );
  tieRing.position.set(-0.3, 0.2, -0.42);
  tieRing.rotation.x = ctx.H / 2;

  const ropeNodes = [
    new THREE.Vector3(-0.3, 0.2, -0.43),
    new THREE.Vector3(-0.58, 0.02, -0.82),
    new THREE.Vector3(-0.8, waterY - 0.01, -1.3),
    new THREE.Vector3(-0.9, 0.22, -1.74),
    new THREE.Vector3(-1.72, waterY - 0.02, -1.6),
    new THREE.Vector3(-2.68, waterY - 0.03, -1.82),
    new THREE.Vector3(-3.3, 0.24, -1.96),
  ];
  for (let node = 0; node < ropeNodes.length - 1; node++) {
    ctx.clampSegment(
      ropeNodes[node],
      ropeNodes[node + 1],
      0.019,
      0.021,
      ctx.palette.hempRope,
      `level06-mooring-rope-${node}`,
      ctx.root,
      false,
    );
  }
  const ropeCoil = ctx.mesh(
    'level06-quay-rope-coil',
    ctx.own(new THREE.TorusGeometry(0.19, 0.035, 5, 14)),
    ctx.palette.hempRope,
    ctx.root,
  );
  ropeCoil.position.set(0.2, bankTopY + 0.035, -0.18);
  ropeCoil.rotation.x = ctx.H / 2;
  ropeCoil.castShadow = false;

  const sampan = ctx.group('level06-wrecked-sampan', [-2.62, waterY + 0.01, -1.36]);
  sampan.rotation.y = 0.16;
  const hullRoll = ctx.group('level06-sampan-hull-roll', [0, 0.16, 0], sampan);
  hullRoll.rotation.x = 1.08;
  const hullShell = ctx.mesh(
    'level06-sampan-hull-shell',
    ctx.own(new THREE.CylinderGeometry(0.4, 0.3, 1.5, 9, 1, true, 0, ctx.H)),
    hullMaterial,
    hullRoll,
  );
  hullShell.rotation.z = ctx.H / 2;
  for (let rib = 0; rib < 4; rib++) {
    const hoop = ctx.mesh(
      `level06-sampan-rib-${rib}`,
      ctx.own(new THREE.TorusGeometry(0.36 - rib * 0.012, 0.018, 4, 9, ctx.H)),
      ctx.palette.wood,
      hullRoll,
    );
    hoop.position.set(-0.56 + rib * 0.37, 0, 0);
    hoop.rotation.y = ctx.H / 2;
  }
  for (const end of [-1, 1]) {
    const transom = ctx.box(
      `level06-sampan-transom-${end}`,
      [0.07, 0.5, 0.4],
      [end * 0.73, 0.03, 0],
      ctx.palette.wood,
      hullRoll,
    );
    transom.rotation.x = end * 0.08;
  }
  for (let shard = 0; shard < 3; shard++) {
    const splinter = ctx.box(
      `level06-sampan-hull-splinter-${shard}`,
      [0.26, 0.05, 0.09],
      [0.1 + shard * 0.16, 0.26 - shard * 0.05, 0.24],
      ctx.palette.woodLight,
      hullRoll,
    );
    splinter.rotation.set(0.3 + shard * 0.2, shard * 0.4, -0.5 + shard * 0.32);
  }
  flat('level06-sampan-rot-hole', [0.42, 0.04, 0.26], [-0.26, 0.3, 0.18], ctx.palette.charScar, hullRoll);
  ctx.addColliderFrom(sampan);
  ctx.clampSegment(
    new THREE.Vector3(-2.1, waterY + 0.16, -1.12),
    new THREE.Vector3(-1.5, waterY - 0.02, -0.76),
    0.028,
    0.022,
    ctx.palette.woodLight,
    'level06-sampan-broken-oar',
    ctx.root,
  );
  const oarBlade = ctx.box('level06-sampan-oar-blade', [0.1, 0.03, 0.3], [-1.44, waterY - 0.01, -0.68], ctx.palette.woodLight);
  oarBlade.rotation.set(0.2, 0.6, 0.12);
  oarBlade.castShadow = false;

  const floodPillar = (
    name: string,
    x: number,
    z: number,
    height: number,
    lean: number,
    footY: number,
    broken: boolean,
  ) => {
    const pillar = ctx.group(name, [x, footY, z]);
    ctx.cylinder(`${name}-splay-stone`, 0.22, 0.31, 0.15, [0, 0.075, 0], ctx.palette.sootStone, pillar, 8);
    ctx.cylinder(`${name}-splay-cap`, 0.175, 0.225, 0.08, [0, 0.19, 0], ctx.palette.mossyBase, pillar, 8);
    const shaft = ctx.group(`${name}-shaft`, [0, 0.22, 0], pillar);
    shaft.rotation.z = lean;
    ctx.box(`${name}-core`, [0.26, height, 0.26], [0, height / 2, 0], ctx.palette.concretePillar, shaft);
    flat(
      `${name}-mold-foot`,
      [0.272, Math.min(0.42, height * 0.5), 0.272],
      [0, Math.min(0.21, height * 0.25), 0],
      ctx.palette.concreteMold,
      shaft,
    );
    const markY = Math.min(floodLineY - footY - 0.22, height - 0.14);
    flat(`${name}-flood-mark-high`, [0.278, 0.075, 0.278], [0, markY, 0], floodMarkMaterial, shaft);
    flat(`${name}-flood-mark-low`, [0.274, 0.04, 0.274], [0, Math.max(0.07, markY - 0.19), 0], ctx.palette.concreteDark, shaft);
    const crack = flat(`${name}-hair-crack`, [0.02, height * 0.6, 0.285], [0.104, height * 0.46, 0], ctx.palette.charScar, shaft);
    crack.rotation.z = 0.07;
    if (broken) {
      const rubbleCap = ctx.box(`${name}-broken-crown`, [0.27, 0.1, 0.27], [0, height + 0.03, 0], ctx.palette.concreteDark, shaft);
      rubbleCap.rotation.set(0.12, 0.3, 0.09);
      for (let bar = 0; bar < 3; bar++) {
        const rebar = ctx.cylinder(
          `${name}-rebar-${bar}`,
          0.012,
          0.014,
          0.3 + bar * 0.09,
          [-0.07 + bar * 0.07, height + 0.2 + bar * 0.04, -0.05 + bar * 0.06],
          ctx.palette.rustedIron,
          shaft,
          5,
        );
        rebar.rotation.set(0.26 - bar * 0.2, 0, 0.18 - bar * 0.22);
      }
    } else {
      ctx.box(`${name}-weathered-cap`, [0.3, 0.09, 0.3], [0, height + 0.045, 0], ctx.palette.concreteDark, shaft);
    }
    ctx.addColliderFrom(pillar);
  };
  floodPillar('level06-flood-pillar-bank', -3.05, 0.35, 1.94, -0.025, bankTopY, false);
  floodPillar('level06-flood-pillar-water', -2.62, -2.15, 1.42, 0.055, siltTopY, true);
  floodPillar('level06-flood-pillar-stub', 1.12, -0.88, 0.54, -0.07, bankTopY, true);

  const reedClump = (index: number, x: number, z: number, blades: number, scale: number, onBank: boolean) => {
    const name = `level06-reed-clump-${index}`;
    const clump = ctx.group(name, [x, onBank ? bankTopY - 0.02 : siltTopY, z]);
    for (let blade = 0; blade < blades; blade++) {
      const angle = (blade / blades) * ctx.H * 2 + x * 1.7;
      const height = (0.62 + (blade % 3) * 0.24) * scale;
      const stem = ctx.cylinder(
        `${name}-blade-${blade}`,
        0.006,
        0.019,
        height,
        [Math.cos(angle) * 0.08, height / 2, Math.sin(angle) * 0.08],
        blade % 3 === 0 ? ctx.palette.bambooDry : ctx.palette.reed,
        clump,
        4,
      );
      stem.rotation.z = Math.cos(angle) * 0.16;
      stem.rotation.x = Math.sin(angle) * 0.15;
      stem.castShadow = false;
      if (blade % 3 === 0) {
        const plume = ctx.mesh(
          `${name}-plume-${blade}`,
          ctx.own(new THREE.ConeGeometry(0.03, 0.22, 5)),
          ctx.palette.thatchDry,
          clump,
          false,
        );
        plume.position.set(Math.cos(angle) * (0.08 + height * 0.09), height + 0.1, Math.sin(angle) * (0.08 + height * 0.08));
        plume.rotation.z = Math.cos(angle) * 0.2;
        plume.castShadow = false;
      }
    }
  };
  const reedPlan: Array<[number, number, number, number, boolean]> = [
    [-3.14, -0.74, 7, 1.08, false],
    [-3.2, -1.52, 6, 0.92, false],
    [-3.02, -2.14, 7, 1.14, false],
    [-2.3, -2.18, 6, 0.96, false],
    [-1.62, -2.16, 7, 1.06, false],
    [-0.82, -2.12, 6, 0.88, false],
    [0.22, -2.14, 7, 1.02, false],
    [0.46, -1.46, 5, 0.84, false],
    [-3.22, -0.18, 6, 0.9, true],
    [0.84, -2.16, 6, 0.94, true],
    [0.86, -1.3, 5, 0.8, true],
    [3.18, -2.14, 6, 1.0, true],
  ];
  reedPlan.forEach(([x, z, blades, scale, onBank], index) => reedClump(index, x, z, blades, scale, onBank));

  const hyacinth = (name: string, x: number, z: number, radius: number) => {
    const raft = ctx.group(name, [x, waterY + 0.006, z]);
    const padMesh = ctx.mesh(`${name}-raft`, ctx.own(new THREE.CircleGeometry(radius, 9)), duckweedMaterial, raft, false);
    padMesh.rotation.x = -ctx.H / 2;
    padMesh.castShadow = false;
    for (let leafIndex = 0; leafIndex < 3; leafIndex++) {
      const angle = leafIndex * 2.1 + x;
      const blade = ctx.mesh(
        `${name}-leaf-${leafIndex}`,
        ctx.own(new THREE.ConeGeometry(radius * 0.42, radius * 0.95, 5)),
        ctx.palette.foliage,
        raft,
        false,
      );
      blade.position.set(Math.cos(angle) * radius * 0.4, radius * 0.42, Math.sin(angle) * radius * 0.4);
      blade.rotation.z = Math.cos(angle) * 0.34;
      blade.rotation.x = Math.sin(angle) * 0.3;
      blade.castShadow = false;
    }
  };
  hyacinth('level06-hyacinth-raft-a', -1.45, -1.9, 0.3);
  hyacinth('level06-hyacinth-raft-b', -1.9, -2.2, 0.26);
  hyacinth('level06-hyacinth-raft-c', -0.3, -1.72, 0.22);
  hyacinth('level06-hyacinth-raft-d', -3.18, -2.24, 0.24);

  const rootNodes: Array<[THREE.Vector3, THREE.Vector3, number]> = [
    [new THREE.Vector3(3.32, bankTopY - 0.04, 1.5), new THREE.Vector3(2.74, bankTopY + 0.12, 0.94), 0.055],
    [new THREE.Vector3(2.74, bankTopY + 0.12, 0.94), new THREE.Vector3(2.4, bankTopY - 0.02, 0.36), 0.042],
    [new THREE.Vector3(3.38, bankTopY - 0.02, 0.88), new THREE.Vector3(2.88, bankTopY + 0.08, 0.32), 0.038],
    [new THREE.Vector3(2.88, bankTopY + 0.08, 0.32), new THREE.Vector3(2.66, bankTopY - 0.03, -0.22), 0.03],
  ];
  rootNodes.forEach(([from, to, radius], index) => {
    const exposedRoot = ctx.clampSegment(
      from,
      to,
      radius * 0.8,
      radius,
      ctx.palette.deadVine,
      `level06-exposed-root-${index}`,
      ctx.root,
    );
    exposedRoot.castShadow = false;
  });

  const sandalPair = ctx.group('level06-stone-steps-sandals', [-1.38, 0.062, -0.28]);
  sandalPair.rotation.y = 0.34;
  for (const side of [-1, 1]) {
    const sole = ctx.box(`level06-sandal-sole-${side}`, [0.1, 0.022, 0.25], [side * 0.08, 0.011, 0], ctx.palette.wood, sandalPair);
    sole.rotation.y = side * 0.16;
    sole.castShadow = false;
    const strap = ctx.box(
      `level06-sandal-strap-${side}`,
      [0.095, 0.02, 0.028],
      [side * 0.08, 0.03, -0.06],
      ctx.palette.hempRope,
      sandalPair,
    );
    strap.rotation.y = side * 0.16;
    strap.castShadow = false;
  }

  const basket = ctx.mesh(
    'level06-drowned-fish-basket',
    ctx.own(new THREE.CylinderGeometry(0.21, 0.13, 0.3, 9, 1, true)),
    basketMaterial,
    ctx.root,
  );
  basket.position.set(-0.52, waterY + 0.03, -0.9);
  basket.rotation.set(1.32, 0.4, 0.22);
  basket.castShadow = false;

  const lanternPole = ctx.cylinder(
    'level06-landing-lantern-pole',
    0.05,
    0.072,
    2.32,
    [3.05, bankTopY + 1.16, 0.95],
    ctx.palette.bambooDry,
    ctx.root,
    7,
  );
  lanternPole.rotation.z = 0.05;
  ctx.addColliderFrom(lanternPole);
  ctx.clampSegment(
    new THREE.Vector3(3.0, bankTopY + 2.22, 0.95),
    new THREE.Vector3(2.68, bankTopY + 2.14, 0.8),
    0.028,
    0.034,
    ctx.palette.bambooDry,
    'level06-landing-lantern-arm',
    ctx.root,
  );
  ctx.clampSegment(
    new THREE.Vector3(2.68, bankTopY + 2.13, 0.8),
    new THREE.Vector3(2.68, bankTopY + 1.93, 0.8),
    0.012,
    0.012,
    ctx.palette.hempRope,
    'level06-landing-lantern-hook',
    ctx.root,
    false,
  );
  const lantern = ctx.buildOilLantern('level06-landing-oil-lantern', [2.68, bankTopY + 1.67, 0.8]);
  const lanternGlow = new THREE.PointLight(0xffa24e, 0, 6.0, 2);
  lanternGlow.name = 'level06-landing-lantern-glow';
  lanternGlow.position.set(0, -0.01, 0);
  lantern.add(lanternGlow);
  ctx.addLanternLight(lanternGlow, 9.0, 1.7);

  const mist = ctx.group('level06-pond-mist', [0, -1.24, 0]);
  const mistPlan: Array<[number, number, number, number]> = [
    [-2.62, -1.62, 0.072, 0.1],
    [-1.18, -2.02, 0.058, 0.47],
    [-3.04, -0.92, 0.066, 0.78],
    [-0.36, -1.44, 0.051, 0.23],
  ];
  mistPlan.forEach(([x, z, speed, phase], index) => {
    const puff = ctx.mesh(
      `level06-pond-mist-puff-${index}`,
      ctx.own(new THREE.SphereGeometry(0.13, 7, 5)),
      ctx.palette.incenseSmoke,
      mist,
      false,
    );
    puff.position.set(x, 1.24, z);
    puff.castShadow = false;
    puff.receiveShadow = false;
    puff.userData.outlineParameters = { visible: false };
    ctx.addIncenseSmoke(puff, phase, speed, x, z);
  });

  const glintPlan: Array<[number, number, number, number]> = [
    [-2.28, 0.17, -1.92, 0.6],
    [-1.04, 0.12, -2.24, 2.4],
  ];
  glintPlan.forEach(([x, y, z, phase], index) => {
    const glint = ctx.mesh(
      `level06-pond-marsh-glint-${index}`,
      ctx.own(new THREE.SphereGeometry(0.034, 6, 5)),
      ctx.palette.incenseEmber,
      ctx.root,
      false,
    );
    glint.position.set(x, y, z);
    glint.castShadow = false;
    glint.receiveShadow = false;
    glint.userData.outlineParameters = { visible: false };
    ctx.addIncenseEmber(glint, phase);
  });

  ctx.addTarget({
    id: 'level06-bridge-lever',
    label: 'Cần gạt chốt nhịp cầu gỗ',
    actions: ['use'],
    object: lever,
    position: ctx.toWorld(-0.02, bankTopY + 1.3, 0.1),
    reach: 2.1,
  });
  ctx.addTarget({
    id: 'level06-mooring-rope',
    label: 'Dây gai buộc thuyền mục rữa',
    actions: ['inspect'],
    object: tieRing,
    position: ctx.toWorld(-0.3, 0.22, -0.42),
    reach: 2.0,
  });
  ctx.addTarget({
    id: 'level06-stone-steps-sandals',
    label: 'Đôi guốc mộc bỏ lại trên bậc đá',
    actions: ['inspect'],
    object: sandalPair,
    position: ctx.toWorld(-1.38, bankTopY + 0.06, -0.28),
    reach: 1.9,
  });
  ctx.addTarget({
    id: 'level06-wrecked-sampan',
    label: 'Thuyền nan vỡ mắc cạn mép nước',
    actions: ['inspect'],
    object: sampan,
    position: ctx.toWorld(-1.86, waterY + 0.3, -1.08),
    reach: 2.4,
  });
}

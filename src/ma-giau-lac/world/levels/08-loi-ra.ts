import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel08(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const palette = ctx.palette;
  const groundY = LEVEL_GROUND_PAD_CENTER_Y + LEVEL_GROUND_PAD_THICKNESS / 2;
  const gateLineZ = -0.35;
  const pillarOffsetX = 1.05;
  const tuftGeometry = ctx.own(new THREE.ConeGeometry(0.085, 0.32, 4));

  const troddenGround: Array<[string, number, number, number, number, THREE.MeshToonMaterial]> = [
    ['lane-mouth', 0, 0.76, 2.7, 0.84, palette.lane],
    ['gate-threshold', 0, -0.34, 2.2, 0.52, palette.packedEarth],
    ['outer-track', 0, -0.95, 2.0, 0.44, palette.lane],
    ['west-approach', -3.0, 0.3, 3.5, 0.82, palette.lane],
    ['east-verge', 3.2, 0.34, 3.1, 0.7, palette.packedEarth],
    ['gate-ash-drift', -0.72, -0.78, 0.7, 0.4, palette.ashPile],
  ];
  for (const [name, x, z, width, depth, material] of troddenGround) {
    const patch = ctx.box(`level08-ground-${name}`, [width, 0.02, depth], [x, groundY + 0.006, z], material);
    patch.castShadow = false;
  }
  for (const side of [-1, 1]) {
    const rut = ctx.box(
      `level08-cart-rut-${side < 0 ? 'west' : 'east'}`,
      [0.1, 0.014, 2.05],
      [side * 0.5, groundY + 0.016, -0.12],
      palette.mudWallDark,
    );
    rut.castShadow = false;
    rut.rotation.y = side * 0.014;
  }

  const gate = ctx.group('level08-exit-gate', [0, 0, gateLineZ]);

  for (const side of [-1, 1]) {
    const sideKey = side < 0 ? 'west' : 'east';
    const px = side * pillarOffsetX;
    const pillar = ctx.group(`level08-gate-pillar-${sideKey}`, [px, 0, 0], gate);

    ctx.box(`level08-gate-pillar-plinth-lower-${sideKey}`, [0.64, 0.15, 0.64], [0, groundY + 0.075, 0], palette.sootStone, pillar);
    ctx.box(`level08-gate-pillar-plinth-upper-${sideKey}`, [0.5, 0.14, 0.5], [0, groundY + 0.22, 0], palette.mossyBase, pillar);
    const shaft = ctx.box(`level08-gate-pillar-shaft-${sideKey}`, [0.36, 2.9, 0.36], [0, groundY + 1.695, 0], palette.concretePillar, pillar);
    shaft.rotation.z = side * -0.014;
    ctx.box(`level08-gate-pillar-damp-skirt-${sideKey}`, [0.378, 0.58, 0.378], [0, groundY + 0.56, 0], palette.concreteMold, pillar);
    ctx.box(`level08-gate-pillar-damp-band-${sideKey}`, [0.37, 0.3, 0.37], [0, groundY + 1.6, 0], palette.concreteDark, pillar);
    ctx.box(`level08-gate-pillar-cap-${sideKey}`, [0.5, 0.14, 0.5], [0, groundY + 3.215, 0], palette.concreteDark, pillar);
    const capChip = ctx.box(`level08-gate-pillar-cap-chip-${sideKey}`, [0.17, 0.1, 0.17], [side * 0.19, groundY + 3.3, 0.16], palette.concreteWall, pillar);
    capChip.rotation.set(0.24, side * 0.4, side * 0.3);

    for (let crack = 0; crack < 3; crack++) {
      const fissure = ctx.box(
        `level08-gate-pillar-crack-${sideKey}-${crack}`,
        [0.24 + crack * 0.04, 0.022, 0.012],
        [side * (0.02 + crack * 0.03), groundY + 1.05 + crack * 0.72, 0.182],
        palette.concreteDark,
        pillar,
      );
      fissure.rotation.z = (crack % 2 ? 1 : -1) * (0.55 + crack * 0.12);
      fissure.castShadow = false;
    }
    const lateralCrack = ctx.box(
      `level08-gate-pillar-crack-side-${sideKey}`,
      [0.012, 0.028, 0.3],
      [side * 0.182, groundY + 2.18, -0.02],
      palette.concreteDark,
      pillar,
    );
    lateralCrack.rotation.x = 0.48;
    lateralCrack.castShadow = false;

    const rope = ctx.mesh(
      `level08-gate-pillar-rope-${sideKey}`,
      ctx.own(new THREE.TorusGeometry(0.255, 0.018, 5, 12)),
      palette.hempRope,
      pillar,
      false,
    );
    rope.rotation.x = ctx.H / 2;
    rope.position.y = groundY + 2.04;

    const ribbon = ctx.mesh(
      `level08-gate-pillar-ribbon-${sideKey}`,
      ctx.boxGeometry(0.075, 0.66, 0.014),
      side < 0 ? palette.fadedRedCloth : palette.fadedIndigoCloth,
      pillar,
      false,
    );
    ribbon.position.set(side * -0.172, groundY + 1.72, 0.07);
    ribbon.rotation.set(0.07, 0.12 * side, side * 0.16);
    ribbon.castShadow = false;
    const ribbonTail = ctx.mesh(
      `level08-gate-pillar-ribbon-tail-${sideKey}`,
      ctx.boxGeometry(0.06, 0.3, 0.012),
      palette.shroudCloth,
      pillar,
      false,
    );
    ribbonTail.position.set(side * -0.168, groundY + 1.28, 0.045);
    ribbonTail.rotation.set(0.1, 0, side * -0.3);
    ribbonTail.castShadow = false;
    if (side > 0) {
      ctx.addTarget({
        id: 'level08-gate-cloth-ribbon',
        label: 'Dải vải bạc màu trên trụ cổng',
        actions: ['inspect'],
        object: ribbon,
        position: ctx.worldPositionOf(ribbon),
        reach: 2.2,
      });
    }

    ctx.clampSegment(
      new THREE.Vector3(side * 0.18, groundY + 2.66, -0.1),
      new THREE.Vector3(side * 0.2, groundY + 0.92, 0.22),
      0.014,
      0.022,
      palette.deadVine,
      `level08-gate-pillar-vine-${sideKey}`,
      pillar,
      false,
    );

    ctx.addColliderFrom(pillar);
  }

  const lintelWest = ctx.box('level08-gate-lintel-west', [1.4, 0.2, 0.3], [-0.6, groundY + 3.385, 0], palette.concreteWall, gate);
  lintelWest.rotation.z = 0.012;
  const lintelEast = ctx.box('level08-gate-lintel-east', [1.12, 0.2, 0.3], [0.74, groundY + 3.37, 0], palette.concreteWall, gate);
  lintelEast.rotation.z = -0.03;
  ctx.box('level08-gate-lintel-break-stub', [0.14, 0.13, 0.28], [0.13, groundY + 3.33, 0], palette.concreteDark, gate);
  for (let strand = 0; strand < 3; strand++) {
    ctx.clampSegment(
      new THREE.Vector3(0.06 + strand * 0.01, groundY + 3.42 - strand * 0.02, 0.09 - strand * 0.09),
      new THREE.Vector3(0.24 + strand * 0.02, groundY + 3.26 - strand * 0.03, 0.07 - strand * 0.08),
      0.009,
      0.011,
      palette.rustedIron,
      `level08-gate-lintel-rebar-${strand}`,
      gate,
      false,
    );
  }

  const hangerBeam = ctx.box('level08-gate-hanger-beam', [2.46, 0.12, 0.13], [0, groundY + 2.96, -0.24], palette.wood, gate);
  hangerBeam.rotation.z = -0.008;
  for (let rafter = 0; rafter < 5; rafter++) {
    const rx = -1.08 + rafter * 0.54;
    ctx.clampSegment(
      new THREE.Vector3(rx, groundY + 3.52, 0.54),
      new THREE.Vector3(rx, groundY + 3.56, -0.54),
      0.042,
      0.046,
      rafter % 2 ? palette.wood : palette.woodLight,
      `level08-gate-roof-rafter-${rafter}`,
      gate,
    );
  }
  const roofFront = ctx.box('level08-gate-roof-slope-front', [3.24, 0.09, 0.7], [0, groundY + 3.66, 0.3], palette.thatchDark, gate);
  roofFront.rotation.x = 0.34;
  const roofBack = ctx.box('level08-gate-roof-slope-back', [3.24, 0.09, 0.7], [0, groundY + 3.65, -0.3], palette.thatchDark, gate);
  roofBack.rotation.x = -0.36;
  ctx.box('level08-gate-roof-ridge', [3.34, 0.1, 0.17], [0, groundY + 3.76, 0], palette.thatchMain, gate);
  for (let shingle = 0; shingle < 4; shingle++) {
    const plank = ctx.box(
      `level08-gate-roof-plank-${shingle}`,
      [0.66, 0.035, 0.52],
      [-1.14 + shingle * 0.76, groundY + 3.7 - shingle * 0.015, 0.34],
      palette.boardedPlank,
      gate,
    );
    plank.rotation.set(0.34, (shingle % 2 ? 1 : -1) * 0.05, 0);
  }

  for (const side of [-1, 1]) {
    const sideKey = side < 0 ? 'west' : 'east';
    const lantern = ctx.buildOilLantern(`level08-gate-lantern-${sideKey}`, [side * 0.68, groundY + 2.56, -0.24], gate);
    ctx.cylinder(`level08-gate-lantern-rod-${sideKey}`, 0.008, 0.008, 0.17, [side * 0.68, groundY + 2.83, -0.24], palette.rustedIron, gate, 6);
    const glow = new THREE.PointLight(0xffa247, 4.0, 5.6, 2);
    glow.name = `level08-gate-lantern-glow-${sideKey}`;
    glow.castShadow = false;
    lantern.add(glow);
    ctx.addLanternLight(glow, side < 0 ? 9.3 : 7.3, side < 0 ? 0.6 : 2.4);
    if (side < 0) {
      ctx.addTarget({
        id: 'level08-exit-gate-lantern',
        label: 'Đèn dầu đầu cổng còn cháy',
        actions: ['inspect'],
        object: lantern,
        position: ctx.worldPositionOf(lantern),
        reach: 2.6,
      });
    }
  }

  const buildGateLeaf = (sideKey: string, hingeX: number, swing: number, sag: number, outwardZ: number) => {
    const leaf = ctx.group(`level08-exit-gate-leaf-${sideKey}`, [hingeX, 0, 0], gate);
    leaf.rotation.y = swing;
    leaf.rotation.z = sag;
    ctx.cylinder(`level08-gate-leaf-stile-hinge-${sideKey}`, 0.048, 0.056, 1.78, [0.045, groundY + 0.99, 0], palette.bamboo, leaf, 7);
    ctx.cylinder(`level08-gate-leaf-stile-outer-${sideKey}`, 0.04, 0.046, 1.68, [0.7, groundY + 0.95, 0], palette.bambooDry, leaf, 7);
    ctx.box(`level08-gate-leaf-rail-top-${sideKey}`, [0.72, 0.07, 0.055], [0.37, groundY + 1.76, 0], palette.wood, leaf);
    ctx.box(`level08-gate-leaf-rail-mid-${sideKey}`, [0.72, 0.055, 0.05], [0.37, groundY + 0.98, 0], palette.woodLight, leaf);
    ctx.box(`level08-gate-leaf-rail-low-${sideKey}`, [0.72, 0.07, 0.055], [0.37, groundY + 0.28, 0], palette.wood, leaf);
    for (let slat = 0; slat < 7; slat++) {
      if (slat === 4) continue;
      const picket = ctx.cylinder(
        `level08-gate-leaf-slat-${sideKey}-${slat}`,
        0.024,
        0.03,
        1.46,
        [0.11 + slat * 0.1, groundY + 0.98, 0.012],
        slat % 2 ? palette.bamboo : palette.bambooDry,
        leaf,
        6,
      );
      picket.rotation.z = ((slat % 3) - 1) * 0.022;
    }
    const brokenSlat = ctx.clampSegment(
      new THREE.Vector3(0.42, groundY + 1.72, 0.014),
      new THREE.Vector3(0.53, groundY + 0.86, outwardZ),
      0.021,
      0.026,
      palette.bambooDry,
      `level08-gate-leaf-slat-broken-${sideKey}`,
      leaf,
    );
    brokenSlat.castShadow = true;
    const lashing = ctx.mesh(
      `level08-gate-leaf-lashing-${sideKey}`,
      ctx.own(new THREE.TorusGeometry(0.07, 0.013, 5, 10)),
      palette.hempRope,
      leaf,
      false,
    );
    lashing.rotation.y = ctx.H / 2;
    lashing.position.set(0.045, groundY + 1.74, 0);
    const midRail = leaf.getObjectByName(`level08-gate-leaf-rail-mid-${sideKey}`) as THREE.Mesh;
    ctx.addColliderFrom(leaf);
    return { leaf, midRail };
  };

  const westLeaf = buildGateLeaf('west', -0.87, 1.47, -0.03, -0.14);
  buildGateLeaf('east', 0.87, ctx.H - 1.42, 0.022, 0.14);
  ctx.addTarget({
    id: 'level08-exit-gate-leaf',
    label: 'Cánh cổng mục đã mở sẵn',
    actions: ['inspect'],
    object: westLeaf.leaf,
    position: ctx.worldPositionOf(westLeaf.midRail),
    reach: 2.4,
  });

  const fenceLineZ = -0.35;
  const fencePostOffsets = [1.62, 2.52, 3.42, 4.24, 4.78];
  const fencePostHeights = [1.05, 0.92, 1.0, 0.86, 0.95];
  for (const side of [-1, 1]) {
    const sideKey = side < 0 ? 'west' : 'east';
    const fence = ctx.group(`level08-boundary-fence-${sideKey}`, [0, 0, fenceLineZ]);
    fencePostOffsets.forEach((offset, index) => {
      const px = side * offset;
      const height = fencePostHeights[index];
      ctx.cylinder(
        `level08-fence-post-footing-${sideKey}-${index}`,
        0.12,
        0.155,
        0.12,
        [px, groundY + 0.06, 0],
        palette.sootStone,
        fence,
        7,
      );
      const post = ctx.box(
        `level08-fence-post-${sideKey}-${index}`,
        [0.17, height, 0.17],
        [px, groundY + 0.1 + height / 2, 0],
        palette.concretePillar,
        fence,
      );
      post.rotation.z = ((index % 3) - 1) * 0.045;
      ctx.box(
        `level08-fence-post-mold-${sideKey}-${index}`,
        [0.182, 0.3, 0.182],
        [px, groundY + 0.24, 0],
        palette.concreteMold,
        fence,
      );
      ctx.addColliderFrom(post);
    });

    for (let span = 0; span < fencePostOffsets.length - 1; span++) {
      const fromX = side * fencePostOffsets[span];
      const toX = side * fencePostOffsets[span + 1];
      if (span !== 2) {
        const railLow = ctx.box(
          `level08-fence-rail-low-${sideKey}-${span}`,
          [Math.abs(toX - fromX), 0.075, 0.07],
          [(fromX + toX) / 2, groundY + 0.4, 0],
          palette.bambooDry,
          fence,
        );
        railLow.rotation.z = ((span % 2) - 0.5) * 0.04;
        ctx.addColliderFrom(railLow);
      }
      if (span !== 1 && span !== 3) {
        const railHigh = ctx.box(
          `level08-fence-rail-high-${sideKey}-${span}`,
          [Math.abs(toX - fromX), 0.07, 0.065],
          [(fromX + toX) / 2, groundY + 0.76, 0],
          palette.bamboo,
          fence,
        );
        railHigh.rotation.z = ((span % 2) - 0.5) * -0.05;
        ctx.addColliderFrom(railHigh);
      }
      if (span === 0 || span === 2) {
        for (let picket = 0; picket < 5; picket++) {
          const t = (picket + 1) / 6;
          const stake = ctx.cylinder(
            `level08-fence-picket-${sideKey}-${span}-${picket}`,
            0.019,
            0.026,
            0.78 - (picket % 3) * 0.09,
            [fromX + (toX - fromX) * t, groundY + 0.38, -0.02],
            picket % 2 ? palette.bamboo : palette.bambooDry,
            fence,
            6,
          );
          stake.rotation.z = ((picket % 4) - 1.5) * 0.06;
        }
      }
    }

    const lowWall = ctx.box(
      `level08-boundary-low-wall-${sideKey}`,
      [1.24, 0.36, 0.17],
      [side * 3.0, groundY + 0.18, -0.02],
      palette.concreteDark,
      fence,
    );
    ctx.box(
      `level08-boundary-low-wall-mold-${sideKey}`,
      [1.26, 0.16, 0.178],
      [side * 3.0, groundY + 0.1, -0.02],
      palette.concreteMold,
      fence,
    );
    ctx.addColliderFrom(lowWall);
    const wallRubble = ctx.box(
      `level08-boundary-wall-rubble-${sideKey}`,
      [0.4, 0.17, 0.26],
      [side * 3.78, groundY + 0.085, -0.14],
      palette.sootStone,
      fence,
    );
    wallRubble.rotation.set(0.1, side * 0.5, 0.14);

    ctx.clampSegment(
      new THREE.Vector3(side * 2.52, groundY + 0.88, -0.04),
      new THREE.Vector3(side * 3.1, groundY + 0.06, -0.42),
      0.03,
      0.04,
      palette.bambooDry,
      `level08-fence-fallen-pole-${sideKey}`,
      fence,
    );
    ctx.clampSegment(
      new THREE.Vector3(side * 4.18, groundY + 0.05, -0.1),
      new THREE.Vector3(side * 4.82, groundY + 0.07, -0.42),
      0.028,
      0.034,
      palette.bamboo,
      `level08-fence-ground-pole-${sideKey}`,
      fence,
    );
    ctx.clampSegment(
      new THREE.Vector3(side * 1.68, groundY + 0.94, -0.06),
      new THREE.Vector3(side * 1.3, groundY + 0.1, -0.3),
      0.026,
      0.032,
      palette.bambooDry,
      `level08-fence-leaning-pole-${sideKey}`,
      fence,
    );
  }

  const buildMarkerStone = (
    name: string,
    x: number,
    z: number,
    height: number,
    material: THREE.MeshToonMaterial,
    tilt: number,
  ) => {
    const stone = ctx.cylinder(name, 0.1, 0.15, height, [x, groundY + height / 2, z], material, ctx.root, 6);
    stone.rotation.set(tilt * 0.6, tilt * 2.4, tilt);
    ctx.box(`${name}-moss`, [0.2, 0.1, 0.2], [x, groundY + 0.05, z], palette.mossyBase, ctx.root);
    ctx.addColliderFrom(stone);
    return stone;
  };

  const innerMarkerWest = buildMarkerStone('level08-boundary-marker-west', -2.2, 0.92, 0.64, palette.sootStone, -0.04);
  buildMarkerStone('level08-boundary-marker-east', 2.2, 0.9, 0.58, palette.sootStone, 0.05);
  buildMarkerStone('level08-outer-marker-west-near', -2.62, -0.86, 0.52, palette.sootStone, 0.06);
  buildMarkerStone('level08-outer-marker-west-far', -3.56, -0.94, 0.42, palette.concreteMold, -0.07);
  buildMarkerStone('level08-outer-marker-east-near', 2.5, -0.88, 0.47, palette.concreteMold, -0.05);
  buildMarkerStone('level08-outer-marker-east-far', 3.6, -0.96, 0.38, palette.ashPile, 0.08);
  buildMarkerStone('level08-outer-marker-east-last', 4.52, -0.9, 0.3, palette.ashPile, -0.09);
  ctx.addTarget({
    id: 'level08-boundary-marker-stone',
    label: 'Cột mốc đá mòn cuối xóm',
    actions: ['inspect'],
    object: innerMarkerWest,
    position: ctx.worldPositionOf(innerMarkerWest),
    reach: 2.2,
  });

  const buildBambooClump = (
    name: string,
    cx: number,
    cz: number,
    culmCount: number,
    baseHeight: number,
    leanX: number,
    leanZ: number,
  ) => {
    const clump = ctx.group(name, [cx, 0, cz]);
    for (let culm = 0; culm < culmCount; culm++) {
      const angle = (culm / culmCount) * ctx.H * 2;
      const ox = Math.cos(angle) * 0.15;
      const oz = Math.sin(angle) * 0.13;
      const height = baseHeight + ((culm % 3) - 1) * 0.26;
      const spread = 0.6 + (culm % 2) * 0.4;
      ctx.clampSegment(
        new THREE.Vector3(ox, groundY, oz),
        new THREE.Vector3(ox + leanX * spread, groundY + height, oz + leanZ * spread),
        0.026,
        0.052,
        culm % 2 ? palette.bambooDry : palette.bamboo,
        `${name}-culm-${culm}`,
        clump,
      );
      for (let blade = 0; blade < 2; blade++) {
        const frond = ctx.mesh(
          `${name}-frond-${culm}-${blade}`,
          ctx.boxGeometry(0.3, 0.012, 0.07),
          blade % 2 ? palette.foliage : palette.thatchDry,
          clump,
          false,
        );
        const frondMargin = 0.18;
        const frondX = THREE.MathUtils.clamp(
          cx + ox + leanX * 0.8 + (blade ? 0.13 : -0.12),
          -ctx.halfExtentX + frondMargin,
          ctx.halfExtentX - frondMargin,
        );
        const frondZ = THREE.MathUtils.clamp(
          cz + oz + leanZ * 0.8 + (blade ? -0.09 : 0.1),
          -ctx.halfExtentZ + frondMargin,
          ctx.halfExtentZ - frondMargin,
        );
        frond.position.set(
          frondX - cx,
          groundY + height * (0.72 + blade * 0.14),
          frondZ - cz,
        );
        frond.rotation.set((blade ? 0.4 : -0.33) + culm * 0.05, angle + blade * 0.8, blade ? -0.5 : 0.42);
        frond.castShadow = false;
      }
    }
    ctx.addCollider(
      new THREE.Box3(
        ctx.toWorld(cx - 0.21, groundY, cz - 0.19),
        ctx.toWorld(cx + 0.21, groundY + baseHeight * 0.8, cz + 0.19),
      ),
    );
    return clump;
  };

  buildBambooClump('level08-dry-bamboo-clump-inner-west', -3.12, 0.98, 6, 2.55, 0.1, 0.06);
  buildBambooClump('level08-dry-bamboo-clump-inner-east', 2.98, 0.96, 5, 2.3, -0.08, 0.05);
  buildBambooClump('level08-dry-bamboo-clump-outer-east', 4.36, -0.8, 5, 2.15, 0.07, -0.05);
  buildBambooClump('level08-dry-bamboo-clump-outer-west', -4.42, -0.78, 6, 2.42, -0.06, -0.05);

  const weedSpots: Array<[number, number, number]> = [
    [-1.42, -0.62, 1.0],
    [1.38, -0.66, 0.86],
    [-0.92, 0.92, 0.74],
    [0.96, 0.95, 0.8],
    [-2.05, -0.56, 0.92],
    [2.12, -0.58, 0.88],
    [-3.92, -0.5, 1.05],
    [3.94, -0.52, 0.95],
    [-4.72, 0.86, 0.9],
    [4.68, 0.88, 1.0],
    [-1.86, 1.08, 0.7],
    [1.9, 1.06, 0.76],
  ];
  weedSpots.forEach(([x, z, scale], index) => {
    for (let blade = 0; blade < 3; blade++) {
      const tuft = ctx.mesh(
        `level08-weed-tuft-${index}-${blade}`,
        tuftGeometry,
        blade % 2 ? palette.reed : palette.thatchDry,
        ctx.root,
        false,
      );
      tuft.position.set(x + (blade - 1) * 0.08, groundY + 0.16 * scale, z + ((blade % 2) - 0.5) * 0.09);
      tuft.scale.set(scale, scale * (0.8 + blade * 0.18), scale);
      tuft.rotation.set((blade - 1) * 0.16, index * 0.5 + blade, (blade % 2 ? 1 : -1) * 0.14);
      tuft.castShadow = false;
    }
  });

  const driftSpots: Array<[number, number, number, number]> = [
    [-1.58, -0.9, 0.42, 0.5],
    [1.52, -0.92, 0.36, 0.7],
    [-2.9, 0.62, 0.3, -0.4],
    [3.05, 0.6, 0.34, 0.9],
  ];
  driftSpots.forEach(([x, z, radius, spin], index) => {
    const leafDrift = ctx.mesh(
      `level08-leaf-drift-${index}`,
      ctx.boxGeometry(radius, 0.022, radius * 0.72),
      index % 2 ? palette.ashPile : palette.thatchDark,
      ctx.root,
      false,
    );
    leafDrift.position.set(x, groundY + 0.012, z);
    leafDrift.rotation.set(0, spin, 0);
    leafDrift.castShadow = false;
  });
}

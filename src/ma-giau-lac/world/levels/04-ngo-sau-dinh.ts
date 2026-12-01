import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel04(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const groundY = LEVEL_GROUND_PAD_CENTER_Y + LEVEL_GROUND_PAD_THICKNESS / 2;
  const floodMarkY = groundY + 1.56;

  const shell = ctx.group('level04-alley-shell');
  const westRuin = ctx.group('level04-west-ruin');
  const collapse = ctx.group('level04-collapsed-wall');
  const eastRuin = ctx.group('level04-east-ruin');
  const pen = ctx.group('level04-cattle-pen');
  const debris = ctx.group('level04-alley-debris');

  function flatDecal(
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D,
  ): THREE.Mesh {
    const decal = ctx.mesh(name, ctx.boxGeometry(size[0], size[1], size[2]), material, parent, false);
    decal.position.set(position[0], position[1], position[2]);
    decal.castShadow = false;
    return decal;
  }

  function groundPatch(
    name: string,
    size: [number, number],
    position: [number, number],
    material: THREE.Material,
    lift = 0.014,
  ): THREE.Mesh {
    const patch = flatDecal(name, [size[0], 0.022, size[1]], [position[0], groundY + lift, position[1]], material, shell);
    patch.receiveShadow = true;
    return patch;
  }

  function floodMarks(
    name: string,
    width: number,
    depth: number,
    x: number,
    z: number,
    bottomY: number,
    markY: number,
    parent: THREE.Object3D,
  ): void {
    const dampHeight = markY - bottomY;
    flatDecal(
      `${name}-damp-sleeve`,
      [width + 0.028, dampHeight, depth + 0.028],
      [x, bottomY + dampHeight / 2, z],
      ctx.palette.concreteMold,
      parent,
    );
    flatDecal(
      `${name}-tide-residue`,
      [width + 0.046, 0.17, depth + 0.046],
      [x, markY - 0.1, z],
      ctx.palette.sootStone,
      parent,
    );
    flatDecal(
      `${name}-tide-line`,
      [width + 0.064, 0.05, depth + 0.064],
      [x, markY, z],
      ctx.palette.ashPile,
      parent,
    );
  }

  function ruinedPillar(
    name: string,
    x: number,
    z: number,
    shaftHeight: number,
    markY: number,
    parent: THREE.Object3D,
  ): THREE.Mesh {
    const plinth = ctx.cylinder(`${name}-flared-stone-base`, 0.148, 0.17, 0.22, [x, groundY + 0.11, z], ctx.palette.sootStone, parent, 8);
    plinth.castShadow = true;
    const shaftBottom = groundY + 0.2;
    const shaft = ctx.box(
      `${name}-shaft`,
      [0.24, shaftHeight, 0.24],
      [x, shaftBottom + shaftHeight / 2, z],
      ctx.palette.concretePillar,
      parent,
      true,
    );
    floodMarks(`${name}-flood`, 0.24, 0.24, x, z, shaftBottom + 0.02, markY, parent);
    flatDecal(
      `${name}-vertical-crack`,
      [0.026, shaftHeight * 0.44, 0.252],
      [x + 0.126, shaftBottom + shaftHeight * 0.66, z],
      ctx.palette.concreteMold,
      parent,
    );
    flatDecal(
      `${name}-spalled-corner`,
      [0.26, 0.2, 0.028],
      [x, shaftBottom + shaftHeight * 0.86, z - 0.127],
      ctx.palette.concreteDark,
      parent,
    );
    ctx.box(`${name}-capital`, [0.3, 0.12, 0.3], [x, shaftBottom + shaftHeight + 0.06, z], ctx.palette.concreteDark, parent);
    return shaft;
  }

  function corrugatedRoof(
    name: string,
    width: number,
    depth: number,
    position: [number, number, number],
    tiltX: number,
    parent: THREE.Object3D,
  ): THREE.Mesh {
    const sheet = ctx.box(name, [width, 0.08, depth], position, ctx.palette.sootStone, parent);
    sheet.rotation.x = tiltX;
    const ribCount = Math.max(3, Math.round(width / 0.26));
    for (let rib = 0; rib < ribCount; rib++) {
      flatDecal(
        `${name}-rib-${rib}`,
        [0.045, 0.05, depth - 0.04],
        [-width / 2 + 0.1 + (rib * (width - 0.2)) / (ribCount - 1), 0.055, 0],
        ctx.palette.concreteDark,
        sheet,
      );
    }
    flatDecal(`${name}-rot-patch`, [width * 0.32, 0.03, depth * 0.5], [width * 0.22, 0.06, depth * 0.12], ctx.palette.charScar, sheet);
    return sheet;
  }

  function cobwebSheet(
    name: string,
    position: [number, number, number],
    radius: number,
    rotation: [number, number, number],
    parent: THREE.Object3D,
  ): void {
    const web = ctx.mesh(name, ctx.own(new THREE.CircleGeometry(radius, 7)), ctx.palette.cobweb, parent, false);
    web.position.set(position[0], position[1], position[2]);
    web.rotation.set(rotation[0], rotation[1], rotation[2]);
    web.castShadow = false;
    web.receiveShadow = false;
  }

  function deadVineCurtain(
    name: string,
    strands: number,
    originX: number,
    originZ: number,
    spreadX: number,
    spreadZ: number,
    topY: number,
    parent: THREE.Object3D,
  ): void {
    for (let strand = 0; strand < strands; strand++) {
      const span = strands > 1 ? strand / (strands - 1) : 0;
      const x = originX + spreadX * span;
      const z = originZ + spreadZ * span;
      const vine = ctx.clampSegment(
        new THREE.Vector3(x, topY - (strand % 3) * 0.22, z),
        new THREE.Vector3(x + (strand % 2 ? 0.08 : -0.06), groundY + 0.06 + (strand % 4) * 0.12, z + (strand % 2 ? 0.03 : -0.03)),
        0.011,
        0.02,
        ctx.palette.deadVine,
        `${name}-${strand}`,
        parent,
        false,
      );
      vine.castShadow = false;
    }
  }

  function brokenJar(
    name: string,
    x: number,
    z: number,
    radius: number,
    height: number,
    tilt: number,
    parent: THREE.Object3D,
  ): THREE.Group {
    const jar = ctx.group(name, [x, groundY, z], parent);
    jar.rotation.z = tilt;
    ctx.cylinder(`${name}-belly`, radius, radius * 0.74, height * 0.56, [0, height * 0.28, 0], ctx.palette.clayJar, jar, 10);
    ctx.cylinder(`${name}-shoulder`, radius * 0.62, radius * 0.98, height * 0.44, [0, height * 0.78, 0], ctx.palette.clayJar, jar, 10);
    for (let shard = 0; shard < 3; shard++) {
      const angle = shard * 2.1 + 0.4;
      const chip = ctx.box(
        `${name}-rim-shard-${shard}`,
        [radius * 0.42, 0.14 + shard * 0.05, 0.035],
        [Math.cos(angle) * radius * 0.56, height + 0.02 + shard * 0.02, Math.sin(angle) * radius * 0.56],
        ctx.palette.clayJar,
        jar,
      );
      chip.rotation.y = -angle;
      chip.rotation.z = shard % 2 ? 0.26 : -0.21;
    }
    flatDecal(`${name}-inner-sludge`, [radius * 1.3, 0.03, radius * 1.3], [0, height * 0.92, 0], ctx.palette.ashPile, jar);
    floodMarks(`${name}-flood`, radius * 1.9, radius * 1.9, 0, 0, height * 0.12, height * 0.72, jar);
    ctx.addColliderFrom(jar);
    return jar;
  }

  const westBoundary = ctx.box(
    'level04-west-boundary-wall',
    [0.2, 2.15, 3.75],
    [-3.62, groundY + 1.075, 0.925],
    ctx.palette.concreteWall,
    shell,
    true,
  );
  westBoundary.rotation.z = 0.012;
  ctx.box('level04-west-boundary-ragged-cap', [0.22, 0.26, 1.35], [-3.62, groundY + 2.26, 1.95], ctx.palette.concreteDark, shell);
  ctx.box('level04-west-boundary-breach-chunk', [0.24, 0.42, 0.5], [-3.6, groundY + 2.02, -0.6], ctx.palette.concreteMold, shell);
  floodMarks('level04-west-boundary-flood', 0.2, 3.75, -3.6, 0.925, groundY, floodMarkY - 0.03, shell);
  deadVineCurtain('level04-west-boundary-vine', 7, -3.5, 2.5, 0, -2.5, groundY + 2.05, shell);

  const southBoundaryWest = ctx.box(
    'level04-south-boundary-wall-west',
    [2.4, 1.8, 0.2],
    [-2.5, groundY + 0.9, -2.7],
    ctx.palette.concreteWall,
    shell,
    true,
  );
  southBoundaryWest.rotation.x = -0.01;
  const southBoundaryEast = ctx.box(
    'level04-south-boundary-wall-east',
    [2.6, 1.95, 0.2],
    [2.4, groundY + 0.975, -2.7],
    ctx.palette.concreteWall,
    shell,
    true,
  );
  southBoundaryEast.rotation.x = 0.014;
  ctx.box('level04-south-boundary-collapsed-sill', [2.42, 0.56, 0.56], [-0.1, groundY + 0.28, -2.68], ctx.palette.concreteMold, shell, true);
  ctx.box('level04-south-boundary-slump-block', [0.72, 0.34, 0.44], [0.55, groundY + 0.72, -2.66], ctx.palette.concreteDark, shell);
  ctx.box('level04-south-boundary-slump-brick', [0.46, 0.26, 0.38], [-0.78, groundY + 0.68, -2.62], ctx.palette.concreteWall, shell);
  floodMarks('level04-south-boundary-west-flood', 2.4, 0.2, -2.5, -2.62, groundY, floodMarkY - 0.06, shell);
  floodMarks('level04-south-boundary-east-flood', 2.6, 0.2, 2.4, -2.62, groundY, floodMarkY - 0.02, shell);

  const eastBoundary = ctx.box(
    'level04-east-boundary-wall',
    [0.2, 2.05, 5.2],
    [3.62, groundY + 1.025, 0],
    ctx.palette.concreteWall,
    shell,
    true,
  );
  eastBoundary.rotation.z = -0.016;
  ctx.box('level04-east-boundary-ragged-cap', [0.22, 0.3, 1.9], [3.62, groundY + 2.19, -1.3], ctx.palette.concreteDark, shell);
  floodMarks('level04-east-boundary-flood', 0.2, 5.2, 3.6, 0, groundY, floodMarkY + 0.04, shell);
  deadVineCurtain('level04-east-boundary-vine', 6, 3.5, -2.2, 0, 2.0, groundY + 1.95, shell);

  ctx.box('level04-north-boundary-stub', [1.1, 1.9, 0.18], [3.05, groundY + 0.95, 2.71], ctx.palette.concreteWall, shell, true);
  floodMarks('level04-north-boundary-stub-flood', 1.1, 0.18, 3.05, 2.71, groundY, floodMarkY - 0.08, shell);

  groundPatch('level04-track-west-route', [1.0, 3.9], [-3.0, 0.45], ctx.palette.lane);
  groundPatch('level04-track-north-band', [6.4, 0.95], [-0.2, 2.25], ctx.palette.lane, 0.012);
  groundPatch('level04-track-east-route', [1.25, 2.9], [1.2, 0.2], ctx.palette.lane, 0.012);
  groundPatch('level04-track-south-band', [5.2, 1.05], [-0.8, -1.05], ctx.palette.lane);
  groundPatch('level04-silt-crust-west', [1.3, 1.1], [-2.9, -1.6], ctx.palette.ashPile, 0.018);
  groundPatch('level04-silt-crust-east', [1.0, 0.85], [1.55, -0.95], ctx.palette.ashPile, 0.018);
  groundPatch('level04-flood-puddle-alley', [0.78, 0.56], [-3.02, -0.52], ctx.palette.water, 0.024);
  groundPatch('level04-flood-puddle-corridor', [0.62, 0.74], [1.1, -0.92], ctx.palette.water, 0.024);
  groundPatch('level04-moss-skin-north', [1.5, 0.6], [-1.6, 1.78], ctx.palette.foliage, 0.016);

  const westPillarMarks = [floodMarkY - 0.08, floodMarkY + 0.05, floodMarkY - 0.02, floodMarkY + 0.1];
  const westPillarSpots: Array<[number, number]> = [
    [-2.29, 0.67],
    [-2.29, 1.33],
    [-0.74, 0.67],
    [-0.74, 1.33],
  ];
  const westFloodPillar = ruinedPillar('level04-west-ruin-pillar-sw', westPillarSpots[0][0], westPillarSpots[0][1], 2.0, westPillarMarks[0], westRuin);
  ruinedPillar('level04-west-ruin-pillar-nw', westPillarSpots[1][0], westPillarSpots[1][1], 2.0, westPillarMarks[1], westRuin);
  ruinedPillar('level04-west-ruin-pillar-se', westPillarSpots[2][0], westPillarSpots[2][1], 2.0, westPillarMarks[2], westRuin);
  ruinedPillar('level04-west-ruin-pillar-ne', westPillarSpots[3][0], westPillarSpots[3][1], 2.0, westPillarMarks[3], westRuin);

  ctx.box('level04-west-ruin-north-wall-left', [0.64, 2.05, 0.18], [-2.14, groundY + 1.025, 1.36], ctx.palette.concreteWall, westRuin, true);
  ctx.box('level04-west-ruin-north-wall-right', [0.64, 2.05, 0.18], [-0.94, groundY + 1.025, 1.36], ctx.palette.concreteWall, westRuin, true);
  ctx.box('level04-west-ruin-window-sill', [0.56, 0.92, 0.18], [-1.54, groundY + 0.46, 1.36], ctx.palette.concreteWall, westRuin, true);
  ctx.box('level04-west-ruin-window-lintel', [0.56, 0.31, 0.18], [-1.54, groundY + 1.895, 1.36], ctx.palette.concreteDark, westRuin, true);
  ctx.box('level04-west-ruin-window-bar', [0.03, 0.8, 0.03], [-1.54, groundY + 1.33, 1.36], ctx.palette.rustedIron, westRuin);
  floodMarks('level04-west-ruin-north-wall-left-flood', 0.64, 0.18, -2.14, 1.36, groundY, westPillarMarks[1] - 0.04, westRuin);
  floodMarks('level04-west-ruin-north-wall-right-flood', 0.64, 0.18, -0.94, 1.36, groundY, westPillarMarks[3] - 0.06, westRuin);
  floodMarks('level04-west-ruin-window-sill-flood', 0.56, 0.18, -1.54, 1.36, groundY, groundY + 0.9, westRuin);

  ctx.box('level04-west-ruin-east-wall', [0.18, 1.55, 0.72], [-0.71, groundY + 0.775, 0.91], ctx.palette.concreteWall, westRuin, true);
  ctx.box('level04-west-ruin-east-wall-broken-cap', [0.2, 0.22, 0.42], [-0.71, groundY + 1.64, 1.12], ctx.palette.concreteMold, westRuin);
  floodMarks('level04-west-ruin-east-wall-flood', 0.18, 0.72, -0.71, 0.91, groundY, westPillarMarks[2] - 0.05, westRuin);

  const buttress = ctx.box(
    'level04-west-ruin-corner-buttress',
    [0.18, 2.25, 0.35],
    [-2.37, groundY + 1.125, 1.625],
    ctx.palette.concreteWall,
    westRuin,
    true,
  );
  buttress.rotation.z = -0.014;
  ctx.box('level04-west-ruin-buttress-cap', [0.24, 0.14, 0.41], [-2.37, groundY + 2.31, 1.625], ctx.palette.concreteDark, westRuin);
  floodMarks('level04-west-ruin-buttress-flood', 0.18, 0.35, -2.37, 1.625, groundY, westPillarMarks[1], westRuin);
  flatDecal('level04-west-ruin-buttress-scar', [0.026, 1.1, 0.3], [-2.465, groundY + 1.5, 1.62], ctx.palette.concreteMold, westRuin);

  ctx.box('level04-west-ruin-purlin-front', [1.95, 0.12, 0.14], [-1.54, groundY + 2.4, 0.7], ctx.palette.wood, westRuin);
  ctx.box('level04-west-ruin-purlin-back', [1.95, 0.12, 0.14], [-1.54, groundY + 2.4, 1.33], ctx.palette.wood, westRuin);
  corrugatedRoof('level04-west-ruin-roof-sheet', 1.9, 0.75, [-1.54, groundY + 2.55, 1.15], 0.3, westRuin);

  const westFallenRoof = ctx.box(
    'level04-west-ruin-fallen-roof-slab',
    [1.3, 0.09, 1.2],
    [-1.73, groundY + 0.52, 1.0],
    ctx.palette.sootStone,
    westRuin,
  );
  westFallenRoof.rotation.x = -0.85;
  westFallenRoof.rotation.z = 0.06;
  ctx.addColliderFrom(westFallenRoof);
  flatDecal('level04-west-ruin-fallen-roof-rot', [0.7, 0.03, 0.5], [0.2, 0.06, 0.1], ctx.palette.charScar, westFallenRoof);
  cobwebSheet('level04-west-ruin-web-window', [-1.54, groundY + 1.7, 1.3], 0.26, [0, 0, 0.4], westRuin);
  cobwebSheet('level04-west-ruin-web-corner', [-2.2, groundY + 2.16, 0.78], 0.3, [-ctx.H / 2, 0, 0.25], westRuin);
  deadVineCurtain('level04-west-ruin-vine', 5, -2.42, 1.46, 1.7, 0, groundY + 2.0, westRuin);
  brokenJar('level04-jar-ruin-corner', -0.38, 0.95, 0.2, 0.46, 0.14, westRuin);

  const rubbleBerm = ctx.box(
    'level04-collapsed-wall-rubble-berm',
    [2.98, 0.92, 1.02],
    [-0.97, groundY + 0.46, 0.06],
    ctx.palette.concreteMold,
    collapse,
    true,
  );
  rubbleBerm.receiveShadow = true;
  const rubbleStubEast = ctx.box(
    'level04-collapsed-wall-standing-stub-east',
    [0.42, 1.95, 0.82],
    [0.29, groundY + 0.975, 0.1],
    ctx.palette.concreteWall,
    collapse,
    true,
  );
  rubbleStubEast.rotation.z = 0.035;
  const rubbleStubWest = ctx.box(
    'level04-collapsed-wall-standing-stub-west',
    [0.3, 1.45, 0.78],
    [-2.3, groundY + 0.725, 0.12],
    ctx.palette.concreteWall,
    collapse,
    true,
  );
  rubbleStubWest.rotation.z = -0.04;
  floodMarks('level04-collapsed-wall-stub-east-flood', 0.42, 0.82, 0.29, 0.1, groundY, floodMarkY - 0.05, collapse);
  floodMarks('level04-collapsed-wall-stub-west-flood', 0.3, 0.78, -2.3, 0.12, groundY, floodMarkY - 0.11, collapse);

  const heapSpecs: Array<[string, number, number, number, number, number, number, THREE.Material]> = [
    ['heap-west', 0.8, 0.55, 0.7, -1.95, 1.14, 0.18, ctx.palette.concreteDark],
    ['heap-mid-west', 0.74, 0.46, 0.66, -1.18, 1.08, 0.0, ctx.palette.concreteWall],
    ['heap-mid-east', 0.68, 0.62, 0.7, -0.42, 1.2, 0.2, ctx.palette.concreteMold],
    ['heap-east', 0.52, 0.38, 0.58, 0.02, 1.06, -0.1, ctx.palette.concreteDark],
  ];
  heapSpecs.forEach(([name, w, h, d, x, y, z, material], index) => {
    const heap = ctx.box(`level04-collapsed-wall-${name}`, [w, h, d], [x, groundY + y, z], material, collapse);
    heap.rotation.y = index % 2 ? 0.22 : -0.18;
    heap.rotation.z = index % 2 ? -0.1 : 0.12;
  });

  const fallenBeam = ctx.box(
    'level04-collapsed-wall-fallen-beam',
    [2.15, 0.24, 0.28],
    [-1.05, groundY + 1.32, 0.3],
    ctx.palette.concreteDark,
    collapse,
  );
  fallenBeam.rotation.z = 0.16;
  fallenBeam.rotation.y = -0.1;
  flatDecal('level04-collapsed-wall-beam-stain', [1.9, 0.03, 0.24], [0, 0.13, 0], ctx.palette.concreteMold, fallenBeam);
  for (let rod = 0; rod < 5; rod++) {
    const rebar = ctx.clampSegment(
      new THREE.Vector3(-2.02 + rod * 0.05, groundY + 1.3, 0.16 + rod * 0.07),
      new THREE.Vector3(-1.86 + rod * 0.09, groundY + 1.72 + (rod % 3) * 0.14, 0.12 + rod * 0.1),
      0.012,
      0.016,
      ctx.palette.rustedIron,
      `level04-collapsed-wall-rebar-west-${rod}`,
      collapse,
      false,
    );
    rebar.castShadow = true;
  }
  for (let rod = 0; rod < 4; rod++) {
    const rebar = ctx.clampSegment(
      new THREE.Vector3(0.14 + rod * 0.09, groundY + 1.9, -0.18 + rod * 0.14),
      new THREE.Vector3(0.1 + rod * 0.11, groundY + 2.26 + (rod % 2) * 0.12, -0.3 + rod * 0.18),
      0.011,
      0.015,
      ctx.palette.rustedIron,
      `level04-collapsed-wall-rebar-east-${rod}`,
      collapse,
      false,
    );
    rebar.castShadow = true;
  }
  for (let brick = 0; brick < 7; brick++) {
    const spill = brick % 2 ? -0.63 : 0.72;
    const loose = ctx.box(
      `level04-collapsed-wall-loose-brick-${brick}`,
      [0.2, 0.1, 0.11],
      [-2.2 + brick * 0.44, groundY + 0.05, spill - (brick % 3) * 0.04],
      brick % 3 === 0 ? ctx.palette.concreteWall : ctx.palette.concreteDark,
      collapse,
    );
    loose.rotation.y = brick * 0.6;
    loose.castShadow = false;
  }
  deadVineCurtain('level04-collapsed-wall-vine', 4, 0.1, 0.48, 0.34, -0.1, groundY + 1.9, collapse);
  cobwebSheet('level04-collapsed-wall-web', [0.12, groundY + 1.72, 0.52], 0.24, [0, 0.5, 0.3], collapse);

  const eastPillarMarks = [floodMarkY + 0.02, floodMarkY - 0.06, floodMarkY + 0.08, floodMarkY - 0.1];
  ruinedPillar('level04-east-ruin-pillar-nw', 2.12, 1.52, 2.25, eastPillarMarks[0], eastRuin);
  ruinedPillar('level04-east-ruin-pillar-sw', 2.12, -0.84, 2.25, eastPillarMarks[1], eastRuin);
  ruinedPillar('level04-east-ruin-pillar-ne', 3.3, 1.52, 2.25, eastPillarMarks[2], eastRuin);
  ruinedPillar('level04-east-ruin-pillar-se', 3.3, -0.84, 2.25, eastPillarMarks[3], eastRuin);

  const eastNorthWall = ctx.box(
    'level04-east-ruin-north-wall',
    [1.66, 1.8, 0.18],
    [2.69, groundY + 0.9, 1.69],
    ctx.palette.concreteWall,
    eastRuin,
    true,
  );
  eastNorthWall.rotation.x = 0.01;
  ctx.box('level04-east-ruin-north-wall-remnant', [0.85, 0.5, 0.18], [2.3, groundY + 2.05, 1.69], ctx.palette.concreteMold, eastRuin);
  floodMarks('level04-east-ruin-north-wall-flood', 1.66, 0.18, 2.69, 1.69, groundY, eastPillarMarks[0] - 0.03, eastRuin);

  ctx.box('level04-east-ruin-knee-wall', [0.18, 0.95, 0.94], [2.12, groundY + 0.475, 0.57], ctx.palette.concreteWall, eastRuin, true);
  ctx.box('level04-east-ruin-knee-wall-cap', [0.22, 0.09, 0.98], [2.12, groundY + 0.99, 0.57], ctx.palette.concreteDark, eastRuin);
  floodMarks('level04-east-ruin-knee-wall-flood', 0.18, 0.94, 2.12, 0.57, groundY, groundY + 0.92, eastRuin);

  ctx.box('level04-east-ruin-purlin-west', [0.14, 0.12, 2.3], [2.12, groundY + 2.56, 0.34], ctx.palette.wood, eastRuin);
  ctx.box('level04-east-ruin-purlin-east', [0.14, 0.12, 2.3], [3.3, groundY + 2.56, 0.34], ctx.palette.wood, eastRuin);
  corrugatedRoof('level04-east-ruin-roof-sheet', 1.8, 1.45, [2.76, groundY + 2.72, 0.95], -0.32, eastRuin);

  const eastFallenRoof = ctx.box(
    'level04-east-ruin-fallen-roof-slab',
    [1.25, 0.09, 1.45],
    [2.9, groundY + 0.55, -0.15],
    ctx.palette.sootStone,
    eastRuin,
  );
  eastFallenRoof.rotation.x = 0.8;
  eastFallenRoof.rotation.z = -0.07;
  ctx.addColliderFrom(eastFallenRoof);
  flatDecal('level04-east-ruin-fallen-roof-rot', [0.6, 0.03, 0.8], [-0.18, 0.06, 0.1], ctx.palette.charScar, eastFallenRoof);
  cobwebSheet('level04-east-ruin-web-eave', [2.6, groundY + 2.4, 1.46], 0.34, [-ctx.H / 2, 0, 0.3], eastRuin);
  cobwebSheet('level04-east-ruin-web-pillar', [2.2, groundY + 1.62, -0.6], 0.28, [0, -0.5, 0.2], eastRuin);
  deadVineCurtain('level04-east-ruin-vine', 5, 1.95, 1.58, 1.5, 0, groundY + 1.86, eastRuin);
  brokenJar('level04-jar-southeast', 3.15, -1.35, 0.26, 0.56, -0.1, eastRuin);

  const toppledJar = ctx.group('level04-jar-toppled', [1.78, groundY + 0.21, 0.25], eastRuin);
  toppledJar.rotation.x = ctx.H / 2;
  toppledJar.rotation.z = 0.2;
  ctx.cylinder('level04-jar-toppled-belly', 0.21, 0.16, 0.3, [0, 0.02, 0], ctx.palette.clayJar, toppledJar, 10);
  ctx.cylinder('level04-jar-toppled-neck', 0.13, 0.2, 0.22, [0, 0.25, 0], ctx.palette.clayJar, toppledJar, 10);
  ctx.box('level04-jar-toppled-shard', [0.22, 0.03, 0.17], [0.26, -0.1, 0.06], ctx.palette.clayJar, toppledJar);
  ctx.addColliderFrom(toppledJar);

  const brokenWheel = ctx.mesh(
    'level04-broken-cart-wheel',
    ctx.own(new THREE.TorusGeometry(0.33, 0.045, 6, 14, Math.PI * 1.55)),
    ctx.palette.wood,
    eastRuin,
  );
  brokenWheel.position.set(3.2, groundY + 0.34, -2.3);
  brokenWheel.rotation.set(0.22, 0.35, 0.4);
  for (let spoke = 0; spoke < 4; spoke++) {
    const bar = ctx.box(`level04-broken-cart-spoke-${spoke}`, [0.05, 0.3, 0.04], [0, 0, 0], ctx.palette.woodLight, brokenWheel);
    bar.rotation.z = spoke * 0.78;
    bar.castShadow = false;
  }
  ctx.addColliderFrom(brokenWheel);

  const penPosts: Array<[string, number, number, number]> = [
    ['nw', -0.25, -1.74, 1.08],
    ['ne', 1.85, -1.74, 1.02],
    ['mid', 0.82, -1.74, 0.96],
    ['sw', -0.25, -2.5, 0.92],
    ['se', 1.85, -2.5, 0.88],
  ];
  for (const [tag, px, pz, ph] of penPosts) {
    const post = ctx.box(`level04-cattle-pen-post-${tag}`, [0.12, ph, 0.12], [px, groundY + ph / 2, pz], ctx.palette.wood, pen);
    post.rotation.z = tag === 'ne' ? 0.05 : -0.03;
    floodMarks(`level04-cattle-pen-post-${tag}-flood`, 0.12, 0.12, px, pz, groundY, groundY + Math.min(ph - 0.1, 0.84), pen);
  }
  const penRailRows = [0.34, 0.62, 0.88];
  penRailRows.forEach((railY, row) => {
    ctx.clampSegment(
      new THREE.Vector3(-0.25, groundY + railY, -1.74),
      new THREE.Vector3(1.85, groundY + railY - (row === 1 ? 0.07 : 0), -1.74),
      0.034,
      0.038,
      ctx.palette.bambooDry,
      `level04-cattle-pen-rail-north-${row}`,
      pen,
    );
    ctx.clampSegment(
      new THREE.Vector3(-0.25, groundY + railY, -1.74),
      new THREE.Vector3(-0.25, groundY + railY + 0.03, -2.5),
      0.032,
      0.036,
      ctx.palette.bambooDry,
      `level04-cattle-pen-rail-west-${row}`,
      pen,
    );
    if (row < 2) {
      ctx.clampSegment(
        new THREE.Vector3(1.85, groundY + railY, -1.74),
        new THREE.Vector3(1.85, groundY + railY - 0.05, -2.5),
        0.032,
        0.036,
        ctx.palette.bambooDry,
        `level04-cattle-pen-rail-east-${row}`,
        pen,
      );
    }
  });
  const penTrough = ctx.group('level04-cattle-pen-trough', [0.72, groundY, -2.18], pen);
  penTrough.rotation.y = 0.14;
  ctx.box('level04-cattle-pen-trough-floor', [1.05, 0.08, 0.34], [0, 0.18, 0], ctx.palette.wood, penTrough);
  ctx.box('level04-cattle-pen-trough-side-north', [1.05, 0.22, 0.05], [0, 0.29, 0.16], ctx.palette.woodLight, penTrough);
  ctx.box('level04-cattle-pen-trough-side-south', [1.05, 0.22, 0.05], [0, 0.29, -0.16], ctx.palette.woodLight, penTrough);
  ctx.box('level04-cattle-pen-trough-leg-west', [0.08, 0.18, 0.3], [-0.46, 0.09, 0], ctx.palette.wood, penTrough);
  ctx.box('level04-cattle-pen-trough-leg-east', [0.08, 0.18, 0.3], [0.46, 0.09, 0], ctx.palette.wood, penTrough);
  flatDecal('level04-cattle-pen-trough-sludge', [0.95, 0.03, 0.26], [0, 0.23, 0], ctx.palette.ashPile, penTrough);
  const penMat = ctx.box('level04-cattle-pen-bamboo-mat', [0.86, 1.1, 0.05], [1.3, groundY + 0.5, -2.36], ctx.palette.wattle, pen);
  penMat.rotation.x = 0.28;
  penMat.rotation.z = 0.12;
  const penStraw = flatDecal('level04-cattle-pen-straw-rot', [1.5, 0.04, 0.5], [0.35, groundY + 0.02, -2.42], ctx.palette.thatchDark, pen);
  penStraw.receiveShadow = true;
  const penDung = flatDecal('level04-cattle-pen-dung-crust', [0.6, 0.05, 0.4], [-0.6, groundY + 0.025, -2.3], ctx.palette.ashPile, pen);
  penDung.receiveShadow = true;
  deadVineCurtain('level04-cattle-pen-vine', 4, 1.82, -2.46, 0, 0.6, groundY + 0.95, pen);
  ctx.addColliderFrom(pen);

  const firewood = ctx.group('level04-firewood-stack', [-1.95, groundY, -2.3], debris);
  firewood.rotation.y = 0.1;
  for (let row = 0; row < 3; row++) {
    const logsInRow = 3 - (row > 1 ? 1 : 0);
    for (let log = 0; log < logsInRow; log++) {
      const timber = ctx.cylinder(
        `level04-firewood-log-${row}-${log}`,
        0.07,
        0.075,
        0.84,
        [0, 0.08 + row * 0.14, -0.16 + log * 0.16 + (row % 2) * 0.06],
        row % 2 ? ctx.palette.wood : ctx.palette.woodLight,
        firewood,
        7,
      );
      timber.rotation.z = ctx.H / 2;
      timber.rotation.x = log * 0.04;
    }
  }
  flatDecal('level04-firewood-rot-skin', [0.9, 0.05, 0.46], [0, 0.44, -0.04], ctx.palette.ashPile, firewood);
  ctx.addColliderFrom(firewood);

  const gatePostNorth = ctx.cylinder(
    'level04-exit-gate-post-north',
    0.07,
    0.082,
    2.1,
    [-3.42, groundY + 1.05, -1.12],
    ctx.palette.bambooDry,
    debris,
    8,
    true,
  );
  gatePostNorth.rotation.z = 0.03;
  const gatePostSouth = ctx.cylinder(
    'level04-exit-gate-post-south',
    0.07,
    0.082,
    2.1,
    [-3.42, groundY + 1.05, -2.44],
    ctx.palette.bambooDry,
    debris,
    8,
    true,
  );
  gatePostSouth.rotation.z = -0.045;
  ctx.clampSegment(
    new THREE.Vector3(-3.42, groundY + 2.02, -1.12),
    new THREE.Vector3(-3.44, groundY + 1.9, -2.44),
    0.055,
    0.062,
    ctx.palette.bamboo,
    'level04-exit-gate-lintel',
    debris,
  );
  const gateLeaf = ctx.box('level04-exit-gate-broken-leaf', [0.06, 1.2, 0.68], [-3.4, groundY + 0.6, -0.7], ctx.palette.wattle, debris);
  gateLeaf.rotation.z = -0.22;
  gateLeaf.rotation.y = 0.08;
  ctx.addColliderFrom(gateLeaf);
  for (let slat = 0; slat < 4; slat++) {
    const batten = ctx.box(
      `level04-exit-gate-leaf-batten-${slat}`,
      [0.04, 0.07, 0.66],
      [0.04, -0.45 + slat * 0.3, 0],
      ctx.palette.bambooDry,
      gateLeaf,
    );
    batten.castShadow = false;
  }

  const rolledMat = ctx.group('level04-rolled-bamboo-mat', [-2.95, groundY, -2.35], debris);
  rolledMat.rotation.y = 0.12;
  const matRoll = ctx.cylinder('level04-rolled-bamboo-mat-body', 0.12, 0.13, 0.7, [0, 0.13, 0], ctx.palette.wattle, rolledMat, 9);
  matRoll.rotation.z = ctx.H / 2;
  const matBinding = ctx.cylinder('level04-rolled-bamboo-mat-binding', 0.135, 0.135, 0.05, [0.18, 0.13, 0], ctx.palette.hempRope, rolledMat, 9);
  matBinding.rotation.z = ctx.H / 2;
  matBinding.castShadow = false;
  ctx.addColliderFrom(rolledMat);
  floodMarks('level04-exit-gate-post-north-flood', 0.16, 0.16, -3.42, -1.12, groundY, floodMarkY - 0.12, debris);
  floodMarks('level04-exit-gate-post-south-flood', 0.16, 0.16, -3.42, -2.44, groundY, floodMarkY - 0.14, debris);
  deadVineCurtain('level04-exit-gate-vine', 4, -3.4, -1.2, 0.0, -1.1, groundY + 1.98, debris);
  cobwebSheet('level04-exit-gate-web', [-3.42, groundY + 1.78, -1.45], 0.3, [0, ctx.H / 2, 0.35], debris);

  const deadLantern = ctx.group('level04-dead-lantern', [-2.9, groundY + 1.62, -2.42], debris);
  ctx.box('level04-dead-lantern-bracket', [0.07, 0.05, 0.3], [0, 0.3, -0.12], ctx.palette.rustedIron, deadLantern);
  ctx.clampSegment(
    new THREE.Vector3(0, 0.27, 0.01),
    new THREE.Vector3(0, 0.14, 0),
    0.008,
    0.008,
    ctx.palette.rustedIron,
    'level04-dead-lantern-hook',
    deadLantern,
    false,
  );
  ctx.box('level04-dead-lantern-cap', [0.2, 0.04, 0.2], [0, 0.12, 0], ctx.palette.rustedIron, deadLantern);
  ctx.box('level04-dead-lantern-base', [0.17, 0.035, 0.17], [0, -0.14, 0], ctx.palette.rustedIron, deadLantern);
  for (let corner = 0; corner < 4; corner++) {
    const cx = corner % 2 ? 0.075 : -0.075;
    const cz = corner < 2 ? 0.075 : -0.075;
    ctx.box(`level04-dead-lantern-bar-${corner}`, [0.014, 0.26, 0.014], [cx, -0.01, cz], ctx.palette.rustedIron, deadLantern);
  }
  const lanternPanes: Array<[number, number, number]> = [
    [0, 0.082, 0],
    [0, -0.082, 0],
    [0.082, 0, ctx.H / 2],
    [-0.082, 0, ctx.H / 2],
  ];
  lanternPanes.forEach(([px, pz, rot], index) => {
    const pane = ctx.mesh(
      `level04-dead-lantern-pane-${index}`,
      ctx.boxGeometry(0.15, 0.24, 0.006),
      ctx.palette.lanternPane,
      deadLantern,
      false,
    );
    pane.position.set(px, -0.01, pz);
    pane.rotation.y = rot;
    pane.castShadow = false;
  });
  ctx.cylinder('level04-dead-lantern-cold-wick', 0.012, 0.016, 0.07, [0, -0.1, 0], ctx.palette.ashPile, deadLantern, 6);

  ctx.addTarget({
    id: 'level04-collapsed-wall',
    label: 'Tường sập chắn ngang ngõ',
    actions: ['inspect'],
    object: rubbleBerm,
    position: ctx.toWorld(-0.97, groundY + 1.0, 0.62),
    reach: 1.8,
  });
  ctx.addTarget({
    id: 'level04-flood-mark',
    label: 'Vệt nước ố trên cột bê tông',
    actions: ['inspect'],
    object: westFloodPillar,
    position: ctx.toWorld(-2.48, westPillarMarks[0], 0.67),
    reach: 1.5,
  });
  ctx.addTarget({
    id: 'level04-cattle-pen',
    label: 'Chuồng gia súc bỏ trống',
    actions: ['inspect'],
    object: pen,
    position: ctx.toWorld(0.6, groundY + 0.82, -1.68),
    reach: 1.6,
  });
  ctx.addTarget({
    id: 'level04-dead-lantern',
    label: 'Đèn dầu tắt lạnh ngắt',
    actions: ['inspect'],
    object: deadLantern,
    position: ctx.toWorld(-2.9, groundY + 1.62, -2.3),
    reach: 1.5,
  });
  ctx.addTarget({
    id: 'level04-exit-gate-frame',
    label: 'Khung cổng tre mục dẫn ra lối tây',
    actions: ['inspect'],
    object: gatePostNorth,
    position: ctx.toWorld(-3.36, groundY + 1.3, -1.3),
    reach: 1.6,
  });
}

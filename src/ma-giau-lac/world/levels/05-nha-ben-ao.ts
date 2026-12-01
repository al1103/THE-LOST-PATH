import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_CENTER_Y, LEVEL_GROUND_PAD_THICKNESS } from './layout';

export function buildLevel05(ctx: LevelContext): void {
  const pad = ctx.box(
    `${ctx.zone.rootName}-ground-pad`,
    [ctx.halfExtentX * 2, LEVEL_GROUND_PAD_THICKNESS, ctx.halfExtentZ * 2],
    [0, LEVEL_GROUND_PAD_CENTER_Y, 0],
    ctx.palette.packedEarth,
  );
  pad.castShadow = false;

  const palette = ctx.palette;
  const H = ctx.H;
  const groundY = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const floorTopY = groundY + 0.1;
  const porchTopY = groundY + 0.05;
  const wallHeight = 2.6;
  const wallTopY = floorTopY + wallHeight;
  const wallCenterY = floorTopY + wallHeight / 2;
  const wallThickness = 0.18;
  const partitionThickness = 0.16;
  const westWallX = -2.3;
  const eastWallX = 2.3;
  const frontWallZ = 1.45;
  const backWallZ = -1.95;
  const partitionZ = -0.25;
  const innerWestX = westWallX + wallThickness / 2;
  const innerEastX = eastWallX - wallThickness / 2;
  const innerFrontZ = frontWallZ - wallThickness / 2;
  const innerBackZ = backWallZ + wallThickness / 2;
  const frontDoorMinX = 0;
  const frontDoorMaxX = 1.1;
  const rearDoorMinX = 0.75;
  const rearDoorMaxX = 1.85;
  const openingTopY = floorTopY + 2.05;
  const headerHeight = wallTopY - openingTopY;
  const headerCenterY = openingTopY + headerHeight / 2;
  const waterLineY = floorTopY + 1.45;

  const house = ctx.group('level05-pond-house');
  const yard = ctx.group('level05-pond-house-yard');

  const waterStain = ctx.matte(0x514433);
  const mossSkirt = ctx.matte(0x4a4a3b);

  const detail = (
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D,
  ) => {
    const object = ctx.mesh(name, ctx.boxGeometry(size[0], size[1], size[2]), material, parent, false);
    object.position.set(position[0], position[1], position[2]);
    return object;
  };

  const raggedClothGeometry = (width: number, drop: number, teeth: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    for (let index = teeth; index >= 0; index--) {
      const x = -width / 2 + (width * index) / teeth;
      const y = -drop * (index % 2 === 0 ? 0.66 : 1);
      shape.lineTo(x, y);
    }
    shape.closePath();
    return ctx.own(new THREE.ShapeGeometry(shape, 2));
  };

  const cobwebGeometry = (span: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(span, 0);
    shape.lineTo(span * 0.42, -span * 0.38);
    shape.lineTo(0, -span);
    shape.closePath();
    return ctx.own(new THREE.ShapeGeometry(shape, 1));
  };

  const cobweb = (name: string, span: number, position: [number, number, number], yaw: number, parent: THREE.Object3D) => {
    const web = ctx.mesh(name, cobwebGeometry(span), palette.cobweb, parent, false);
    web.position.set(position[0], position[1], position[2]);
    web.rotation.set(-0.42, yaw, 0);
    web.castShadow = false;
    web.receiveShadow = false;
    return web;
  };

  const solidWall = (
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    tiltAxis: 'x' | 'z',
    tilt: number,
  ) => {
    const wall = ctx.box(name, size, position, palette.concreteWall, house);
    if (tiltAxis === 'x') wall.rotation.x = tilt;
    else wall.rotation.z = tilt;
    ctx.addColliderFrom(wall);
    return wall;
  };

  const floorSlab = ctx.box(
    'level05-house-floor-slab',
    [4.9, 0.1, 3.72],
    [0, floorTopY - 0.05, -0.25],
    palette.concreteDark,
    house,
  );
  floorSlab.castShadow = false;

  const porchDeck = ctx.box(
    'level05-house-porch-deck',
    [4.9, 0.05, 1.3],
    [0, porchTopY - 0.025, 2.1],
    palette.concreteWall,
    house,
  );
  porchDeck.castShadow = false;

  const porchStep = ctx.box(
    'level05-house-porch-step-stone',
    [1.72, 0.04, 0.24],
    [0.55, groundY + 0.02, 2.87],
    palette.sootStone,
    house,
  );
  porchStep.castShadow = false;
  const stepCrack = detail('level05-house-porch-step-crack', [1.6, 0.014, 0.04], [0.5, groundY + 0.045, 2.86], palette.concreteMold, house);
  stepCrack.castShadow = false;

  solidWall('level05-house-wall-front-west', [2.21, wallHeight, wallThickness], [-1.105, wallCenterY, frontWallZ], 'z', 0.014);
  solidWall('level05-house-wall-front-east', [1.11, wallHeight, wallThickness], [1.655, wallCenterY, frontWallZ], 'z', -0.012);
  detail(
    'level05-house-wall-front-header',
    [frontDoorMaxX - frontDoorMinX + 0.06, headerHeight, wallThickness],
    [(frontDoorMinX + frontDoorMaxX) / 2, headerCenterY, frontWallZ],
    palette.concreteWall,
    house,
  );

  solidWall('level05-house-wall-west', [wallThickness, wallHeight, 3.58], [westWallX, wallCenterY, partitionZ], 'x', 0.013);
  solidWall('level05-house-wall-east', [wallThickness, wallHeight, 3.58], [eastWallX, wallCenterY, partitionZ], 'x', -0.011);

  solidWall('level05-house-wall-rear-west', [2.96, wallHeight, wallThickness], [-0.73, wallCenterY, backWallZ], 'z', -0.015);
  solidWall('level05-house-wall-rear-east', [0.36, wallHeight, wallThickness], [2.03, wallCenterY, backWallZ], 'z', 0.01);
  detail(
    'level05-house-wall-rear-header',
    [rearDoorMaxX - rearDoorMinX + 0.06, headerHeight, wallThickness],
    [(rearDoorMinX + rearDoorMaxX) / 2, headerCenterY, backWallZ],
    palette.concreteWall,
    house,
  );

  solidWall('level05-house-partition-west', [2.96, wallHeight, partitionThickness], [-0.73, wallCenterY, partitionZ], 'z', 0.008);
  solidWall('level05-house-partition-east', [0.36, wallHeight, partitionThickness], [2.03, wallCenterY, partitionZ], 'z', -0.008);
  detail(
    'level05-house-partition-header',
    [rearDoorMaxX - rearDoorMinX + 0.06, headerHeight, partitionThickness],
    [(rearDoorMinX + rearDoorMaxX) / 2, headerCenterY, partitionZ],
    palette.concreteWall,
    house,
  );

  const doorwayFrame = (
    name: string,
    minX: number,
    maxX: number,
    z: number,
    depth: number,
    parent: THREE.Object3D,
  ) => {
    const jambHeight = openingTopY - floorTopY;
    for (const side of [-1, 1]) {
      const jamb = detail(
        `${name}-jamb-${side}`,
        [0.05, jambHeight, depth + 0.03],
        [side < 0 ? minX + 0.03 : maxX - 0.03, floorTopY + jambHeight / 2, z],
        palette.wood,
        parent,
      );
      jamb.rotation.z = side * 0.006;
    }
    detail(`${name}-lintel`, [maxX - minX + 0.18, 0.11, depth + 0.05], [(minX + maxX) / 2, openingTopY + 0.055, z], palette.wood, parent);
    const sill = detail(
      `${name}-sill`,
      [maxX - minX + 0.1, 0.05, depth + 0.04],
      [(minX + maxX) / 2, floorTopY + 0.025, z],
      palette.woodLight,
      parent,
    );
    sill.castShadow = false;
  };

  doorwayFrame('level05-house-front-doorway', frontDoorMinX, frontDoorMaxX, frontWallZ, wallThickness, house);
  doorwayFrame('level05-house-rear-doorway', rearDoorMinX, rearDoorMaxX, backWallZ, wallThickness, house);
  doorwayFrame('level05-house-inner-doorway', rearDoorMinX, rearDoorMaxX, partitionZ, partitionThickness, house);

  for (const [name, size, position] of [
    ['level05-house-mold-front-low', [1.35, 0.9, 0.03], [-1.5, floorTopY + 0.52, frontWallZ + 0.1]],
    ['level05-house-mold-front-streak', [0.26, 1.7, 0.03], [-0.42, floorTopY + 1.2, frontWallZ + 0.1]],
    ['level05-house-mold-front-upper', [0.75, 0.5, 0.03], [1.9, floorTopY + 1.95, frontWallZ + 0.1]],
    ['level05-house-mold-east-sheet', [0.03, 1.6, 1.5], [eastWallX + 0.105, floorTopY + 0.95, -0.9]],
    ['level05-house-mold-east-streak', [0.03, 2.2, 0.3], [eastWallX + 0.105, floorTopY + 1.3, 0.85]],
    ['level05-house-mold-west-sheet', [0.03, 1.9, 1.8], [westWallX - 0.105, floorTopY + 1.05, 0.4]],
    ['level05-house-mold-rear-sheet', [1.4, 1.25, 0.03], [-0.2, floorTopY + 0.72, backWallZ - 0.1]],
    ['level05-house-mold-inner-west', [1.1, 1.4, 0.03], [-1.85, floorTopY + 0.8, innerFrontZ - 0.01]],
  ] as Array<[string, [number, number, number], [number, number, number]]>) {
    detail(name, size, position, palette.concreteMold, house);
  }

  for (const [name, size, position] of [
    ['level05-house-skirt-front', [4.5, 0.42, 0.04], [0, floorTopY + 0.21, frontWallZ + 0.105]],
    ['level05-house-skirt-east', [0.04, 0.42, 3.5], [eastWallX + 0.105, floorTopY + 0.21, partitionZ]],
    ['level05-house-skirt-west', [0.04, 0.42, 3.5], [westWallX - 0.105, floorTopY + 0.21, partitionZ]],
    ['level05-house-skirt-rear', [4.5, 0.42, 0.04], [0, floorTopY + 0.21, backWallZ - 0.105]],
  ] as Array<[string, [number, number, number], [number, number, number]]>) {
    detail(name, size, position, mossSkirt, house);
  }

  for (const [name, size, position] of [
    ['level05-house-crack-front', [0.05, 1.5, 0.03], [-0.85, floorTopY + 1.3, frontWallZ + 0.1]],
    ['level05-house-crack-front-branch', [0.55, 0.045, 0.03], [-0.95, floorTopY + 1.75, frontWallZ + 0.1]],
    ['level05-house-crack-east', [0.03, 1.15, 0.05], [eastWallX + 0.105, floorTopY + 1.6, -1.5]],
    ['level05-house-crack-rear', [0.045, 1.0, 0.03], [-0.55, floorTopY + 0.9, backWallZ - 0.1]],
    ['level05-house-crack-partition', [0.05, 1.25, 0.03], [1.98, floorTopY + 1.25, partitionZ + 0.09]],
  ] as Array<[string, [number, number, number], [number, number, number]]>) {
    const crack = detail(name, size, position, palette.concreteMold, house);
    crack.rotation.z = 0.08;
    crack.castShadow = false;
  }

  const waterMarks: Array<[string, [number, number, number], [number, number, number]]> = [
    ['level05-flood-line-front-west', [2.21, 0.085, 0.02], [-1.105, waterLineY, frontWallZ + 0.1]],
    ['level05-flood-line-front-east', [1.11, 0.085, 0.02], [1.655, waterLineY, frontWallZ + 0.1]],
    ['level05-flood-line-east-outer', [0.02, 0.085, 3.56], [eastWallX + 0.1, waterLineY, partitionZ]],
    ['level05-flood-line-west-inner', [0.02, 0.085, 3.4], [innerWestX + 0.02, waterLineY, partitionZ]],
    ['level05-flood-line-east-inner', [0.02, 0.085, 3.4], [innerEastX - 0.02, waterLineY, partitionZ]],
    ['level05-flood-line-partition-east', [0.36, 0.085, 0.02], [2.03, waterLineY, partitionZ + 0.09]],
    ['level05-flood-line-rear-west', [2.02, 0.085, 0.02], [-0.24, waterLineY, backWallZ - 0.1]],
  ];
  for (const [name, size, position] of waterMarks) {
    const band = detail(name, size, position, waterStain, house);
    band.castShadow = false;
    const echo = detail(`${name}-echo`, [size[0], 0.035, size[2]], [position[0], position[1] - 0.17, position[2]], waterStain, house);
    echo.castShadow = false;
  }

  const columnBaseTopY = groundY + 0.26;
  const columnTopY = groundY + 2.78;
  for (const [index, spot] of ([
    [-2.42, 1.35],
    [2.42, 1.35],
    [-2.42, partitionZ],
    [2.42, partitionZ],
    [-2.42, -2.05],
    [2.42, -2.05],
  ] as Array<[number, number]>).entries()) {
    const [x, z] = spot;
    const footing = ctx.cylinder(
      `level05-column-footing-${index}`,
      0.17,
      0.28,
      0.26,
      [x, groundY + 0.13, z],
      palette.sootStone,
      house,
      8,
    );
    footing.castShadow = false;
    ctx.cylinder(`level05-column-footing-cap-${index}`, 0.15, 0.175, 0.05, [x, columnBaseTopY + 0.02, z], palette.mossyBase, house, 8);
    const column = ctx.box(
      `level05-concrete-column-${index}`,
      [0.2, columnTopY - columnBaseTopY, 0.2],
      [x, (columnTopY + columnBaseTopY) / 2, z],
      palette.concretePillar,
      house,
    );
    column.rotation.z = (index % 2 === 0 ? 1 : -1) * 0.012;
    ctx.addColliderFrom(column);
    detail(`level05-column-mold-${index}`, [0.215, 0.85, 0.215], [x, columnBaseTopY + 0.5, z], palette.concreteMold, house);
    detail(`level05-column-flood-line-${index}`, [0.225, 0.08, 0.225], [x, waterLineY, z], waterStain, house);
    detail(`level05-column-crack-${index}`, [0.215, 0.5, 0.03], [x, columnBaseTopY + 1.5, z + 0.095], palette.concreteMold, house);
  }

  const porchBeamY = groundY + 2.45;
  const porchColumnTopY = porchBeamY - 0.07;
  const porchColumnBaseTopY = porchTopY + 0.2;
  for (const [index, x] of [-1.55, 1.55].entries()) {
    const footing = ctx.cylinder(
      `level05-porch-column-footing-${index}`,
      0.15,
      0.25,
      0.2,
      [x, porchTopY + 0.1, 2.62],
      palette.sootStone,
      house,
      8,
    );
    footing.castShadow = false;
    const column = ctx.box(
      `level05-porch-column-${index}`,
      [0.18, porchColumnTopY - porchColumnBaseTopY, 0.18],
      [x, (porchColumnTopY + porchColumnBaseTopY) / 2, 2.62],
      palette.concretePillar,
      house,
    );
    column.rotation.z = index === 0 ? 0.016 : -0.01;
    ctx.addColliderFrom(column);
    detail(`level05-porch-column-mold-${index}`, [0.195, 0.7, 0.195], [x, porchTopY + 0.55, 2.62], palette.concreteMold, house);
    detail(`level05-porch-column-flood-${index}`, [0.205, 0.08, 0.205], [x, waterLineY, 2.62], waterStain, house);
  }
  const porchBeam = ctx.box('level05-porch-beam', [4.3, 0.14, 0.16], [0, porchBeamY, 2.62], palette.wood, house);
  porchBeam.rotation.z = 0.008;
  const frontTieBeam = ctx.box('level05-house-tie-beam-front', [4.7, 0.12, 0.16], [0, groundY + 2.72, 1.35], palette.concreteDark, house);
  frontTieBeam.rotation.z = -0.007;
  ctx.box('level05-house-tie-beam-rear', [4.7, 0.12, 0.16], [0, groundY + 2.72, -2.05], palette.concreteDark, house);

  const ridgeY = groundY + 3.4;
  const ridgeZ = partitionZ;
  const frontEaveZ = 2.85;
  const frontEaveY = groundY + 2.45;
  const rearEaveZ = -2.5;
  const rearEaveY = groundY + 2.72;
  const frontRun = frontEaveZ - ridgeZ;
  const frontDrop = ridgeY - frontEaveY;
  const frontSlopeLength = Math.hypot(frontRun, frontDrop);
  const frontPitch = Math.atan2(frontDrop, frontRun);
  const rearRun = ridgeZ - rearEaveZ;
  const rearDrop = ridgeY - rearEaveY;
  const rearSlopeLength = Math.hypot(rearRun, rearDrop);
  const rearPitch = Math.atan2(rearDrop, rearRun);

  const roof = ctx.group('level05-pond-house-roof');
  const slopePoint = (front: boolean, distance: number, lift: number) => {
    const run = front ? frontRun : -rearRun;
    const drop = front ? frontDrop : rearDrop;
    const length = front ? frontSlopeLength : rearSlopeLength;
    return [ridgeZ + (run / length) * distance, ridgeY - (drop / length) * distance + lift] as [number, number];
  };

  for (let strip = 0; strip < 6; strip++) {
    const x = -2.195 + strip * 0.874;
    const [frontZ, frontY] = slopePoint(true, frontSlopeLength / 2, 0);
    const frontPanel = ctx.box(
      `level05-roof-front-sheet-${strip}`,
      [0.85, 0.09, frontSlopeLength],
      [x, frontY, frontZ],
      palette.thatchDark,
      roof,
    );
    frontPanel.rotation.x = frontPitch;
    frontPanel.rotation.z = (strip % 3 - 1) * 0.008;

    const collapsed = strip === 3;
    const rearLength = collapsed ? 1.2 : rearSlopeLength;
    const rearDistance = collapsed ? rearSlopeLength - rearLength / 2 : rearSlopeLength / 2;
    const [rearZ, rearY] = slopePoint(false, rearDistance, 0);
    const rearPanel = ctx.box(
      `level05-roof-rear-sheet-${strip}`,
      [0.85, 0.09, rearLength],
      [x, rearY, rearZ],
      palette.thatchDark,
      roof,
    );
    rearPanel.rotation.x = -rearPitch;
    rearPanel.rotation.z = collapsed ? 0.055 : (strip % 2 === 0 ? 0.006 : -0.01);
    if (collapsed) {
      const [brokenZ, brokenY] = slopePoint(false, rearSlopeLength - rearLength - 0.2, 0);
      const brokenEdge = ctx.box(
        `level05-roof-rear-broken-edge-${strip}`,
        [0.82, 0.08, 0.34],
        [x + 0.05, brokenY + 0.08, brokenZ],
        palette.thatchDark,
        roof,
      );
      brokenEdge.rotation.x = -rearPitch + 0.5;
      brokenEdge.rotation.z = -0.12;
    }
  }

  for (const [index, distance] of [0.85, 1.8, 2.75].entries()) {
    const [z, y] = slopePoint(true, distance, -0.1);
    ctx.box(`level05-roof-front-purlin-${index}`, [5.24, 0.1, 0.12], [0, y, z], palette.wood, roof);
  }
  for (const [index, distance] of [0.8, 1.85].entries()) {
    const [z, y] = slopePoint(false, distance, -0.1);
    ctx.box(`level05-roof-rear-purlin-${index}`, [5.24, 0.1, 0.12], [0, y, z], palette.wood, roof);
  }

  for (const [index, x] of [-2.05, -1.1, -0.15, 0.8, 1.75].entries()) {
    const [frontZ, frontY] = slopePoint(true, frontSlopeLength / 2, -0.105);
    const frontRafter = ctx.box(
      `level05-roof-front-rafter-${index}`,
      [0.07, 0.07, frontSlopeLength],
      [x, frontY, frontZ],
      palette.bambooDry,
      roof,
    );
    frontRafter.rotation.x = frontPitch;
    const [rearZ, rearY] = slopePoint(false, rearSlopeLength / 2, -0.105);
    const rearRafter = ctx.box(
      `level05-roof-rear-rafter-${index}`,
      [0.07, 0.07, rearSlopeLength],
      [x, rearY, rearZ],
      palette.bambooDry,
      roof,
    );
    rearRafter.rotation.x = -rearPitch;
  }

  const ridgeBeam = ctx.box('level05-roof-ridge-beam', [5.3, 0.16, 0.18], [0, ridgeY - 0.13, ridgeZ], palette.wood, roof);
  ridgeBeam.rotation.z = 0.009;
  ctx.box('level05-roof-front-fascia', [5.3, 0.14, 0.05], [0, frontEaveY - 0.08, frontEaveZ], palette.wood, roof);
  ctx.box('level05-roof-rear-fascia', [5.3, 0.14, 0.05], [0, rearEaveY - 0.08, rearEaveZ], palette.wood, roof);

  const gableBaseY = wallTopY - 0.03;
  const gableApexY = groundY + 3.33;
  const gableShape = new THREE.Shape();
  gableShape.moveTo(2.04, gableBaseY);
  gableShape.lineTo(-1.54, gableBaseY);
  gableShape.lineTo(-ridgeZ, gableApexY);
  gableShape.closePath();
  const gableGeometry = ctx.own(new THREE.ExtrudeGeometry(gableShape, { depth: 0.14, bevelEnabled: false }));
  for (const [index, x] of [-2.53, 2.39].entries()) {
    const gable = ctx.mesh(`level05-roof-gable-${index}`, gableGeometry, palette.concreteWall, roof);
    gable.position.set(x, 0, 0);
    gable.rotation.y = H / 2;
  }

  const altar = ctx.group('level05-ancestor-altar', [-1.05, floorTopY, 0.09]);
  const shelfTopY = 1.03;
  const altarBody = ctx.box('level05-altar-body', [1.45, 0.94, 0.52], [0, 0.47, 0], palette.wood, altar);
  ctx.addColliderFrom(altarBody);
  ctx.box('level05-altar-top-slab', [1.62, 0.07, 0.62], [0, 0.975, 0], palette.woodLight, altar);
  detail('level05-altar-apron', [1.52, 0.1, 0.04], [0, 0.88, 0.27], palette.altarGoldTrim, altar);
  for (const [index, x] of [-0.5, 0.5].entries()) {
    detail(`level05-altar-front-plank-${index}`, [0.42, 0.52, 0.03], [x, 0.5, 0.27], palette.woodLight, altar);
  }
  detail('level05-altar-missing-plank-recess', [0.44, 0.54, 0.02], [0, 0.5, 0.245], palette.sootStone, altar);
  for (const x of [-0.62, 0.62]) {
    for (const z of [-0.18, 0.18]) {
      detail(`level05-altar-foot-${x}-${z}`, [0.2, 0.1, 0.2], [x, 0.05, z], palette.wood, altar);
    }
  }

  const altarCloth = ctx.mesh('level05-altar-draped-cloth', ctx.boxGeometry(1.5, 0.02, 0.56), palette.altarRedCloth, altar, false);
  altarCloth.position.set(0, 1.02, 0.02);
  altarCloth.rotation.z = 0.006;
  const altarSkirt = ctx.mesh('level05-altar-cloth-skirt', raggedClothGeometry(1.44, 0.46, 7), palette.altarRedCloth, altar, false);
  altarSkirt.position.set(0, 1.02, 0.305);
  const altarSkirtTrim = detail('level05-altar-cloth-trim', [1.44, 0.035, 0.02], [0, 1.0, 0.308], palette.altarGoldTrim, altar);
  altarSkirtTrim.castShadow = false;

  detail('level05-altar-tablet-plinth', [0.36, 0.05, 0.15], [0, shelfTopY + 0.025, -0.17], palette.altarGoldTrim, altar);
  const ancestorTablet = ctx.mesh('level05-altar-ancestor-tablet', ctx.own(new THREE.PlaneGeometry(0.27, 0.43)), palette.parchment, altar, false);
  ancestorTablet.position.set(0, shelfTopY + 0.05 + 0.215, -0.17);
  ancestorTablet.rotation.z = -0.055;
  detail('level05-altar-tablet-back', [0.31, 0.41, 0.025], [0, 0, -0.02], palette.wood, ancestorTablet);
  detail('level05-altar-tablet-crown', [0.33, 0.06, 0.04], [0, 0.235, -0.01], palette.altarGoldTrim, ancestorTablet);
  for (let glyph = 0; glyph < 4; glyph++) {
    detail(`level05-altar-tablet-glyph-${glyph}`, [0.03, 0.055, 0.005], [0, 0.14 - glyph * 0.075, 0.004], palette.ink, ancestorTablet);
  }
  const fallenTablet = ctx.mesh('level05-altar-fallen-tablet', ctx.own(new THREE.PlaneGeometry(0.2, 0.32)), palette.parchment, altar, false);
  fallenTablet.position.set(0.46, shelfTopY + 0.016, -0.1);
  fallenTablet.rotation.set(-H / 2, 0, 0.6);
  detail('level05-altar-fallen-tablet-back', [0.22, 0.3, 0.02], [0, 0, -0.014], palette.wood, fallenTablet);

  const incenseBowl = ctx.cylinder('level05-altar-incense-bowl', 0.1, 0.085, 0.09, [0, shelfTopY + 0.045, 0.02], palette.sootStone, altar, 10);
  incenseBowl.receiveShadow = false;
  ctx.cylinder('level05-altar-incense-bowl-rim', 0.105, 0.105, 0.018, [0, shelfTopY + 0.088, 0.02], palette.altarGoldTrim, altar, 10);
  const bowlAsh = ctx.cylinder('level05-altar-incense-ash', 0.092, 0.09, 0.035, [0, shelfTopY + 0.1, 0.02], palette.ashPile, altar, 10);
  bowlAsh.castShadow = false;
  for (let stub = 0; stub < 9; stub++) {
    const angle = (stub / 9) * H * 2;
    const burnt = ctx.cylinder(
      `level05-altar-incense-stub-${stub}`,
      0.004,
      0.004,
      0.08,
      [Math.cos(angle) * 0.055, shelfTopY + 0.12, 0.02 + Math.sin(angle) * 0.05],
      palette.ink,
      altar,
      4,
    );
    burnt.rotation.z = Math.sin(angle) * 0.28;
    burnt.rotation.x = Math.cos(angle) * 0.28;
    burnt.castShadow = false;
  }
  for (let stick = 0; stick < 4; stick++) {
    const angle = (stick / 4) * H * 2 + 0.4;
    const incenseStick = ctx.cylinder(
      `level05-altar-incense-stick-${stick}`,
      0.004,
      0.004,
      0.26,
      [Math.cos(angle) * 0.03, shelfTopY + 0.1, 0.02 + Math.sin(angle) * 0.028],
      palette.bambooDry,
      altar,
      4,
    );
    incenseStick.rotation.z = Math.sin(angle) * 0.11;
    incenseStick.rotation.x = Math.cos(angle) * 0.11;
    incenseStick.castShadow = false;
    const ember = ctx.mesh(
      `level05-altar-incense-ember-${stick}`,
      ctx.own(new THREE.SphereGeometry(0.014, 6, 5)),
      palette.incenseEmber,
      incenseStick,
      false,
    );
    ember.position.set(0, 0.132, 0);
    ember.castShadow = false;
    ember.receiveShadow = false;
    ember.userData.outlineParameters = { visible: false };
    ctx.addIncenseEmber(ember, stick * 1.37);
  }
  for (let puff = 0; puff < 9; puff++) {
    const baseX = ((puff % 3) - 1) * 0.03;
    const baseZ = 0.02 + ((puff % 2) - 0.5) * 0.024;
    const smoke = ctx.mesh(
      `level05-altar-incense-smoke-${puff}`,
      ctx.own(new THREE.PlaneGeometry(0.15, 0.2)),
      palette.incenseSmoke,
      altar,
      false,
    );
    smoke.position.set(baseX, 1.24 + puff * 0.09, baseZ);
    smoke.castShadow = false;
    smoke.receiveShadow = false;
    smoke.userData.outlineParameters = { visible: false };
    ctx.addIncenseSmoke(smoke, puff * 0.74, 0.22 + (puff % 3) * 0.045, baseX, baseZ);
  }

  const candleHolderHeight = 0.2;
  const candleHeight = 0.13;
  const candleFlameHeight = 0.09;
  const candleFlameBaseY = shelfTopY + candleHolderHeight + candleHeight;
  for (const [index, candleX] of [-0.52, 0.52].entries()) {
    const holder = ctx.cylinder(
      `level05-altar-candle-holder-${index}`,
      0.032,
      0.05,
      candleHolderHeight,
      [candleX, shelfTopY + candleHolderHeight / 2, -0.06],
      palette.tarnishedBrass,
      altar,
      8,
    );
    holder.receiveShadow = false;
    const candle = ctx.mesh(
      `level05-altar-candle-${index}`,
      ctx.own(new THREE.CylinderGeometry(0.025, 0.029, candleHeight, 8)),
      palette.candleWax,
      altar,
      false,
    );
    candle.position.set(candleX, shelfTopY + candleHolderHeight + candleHeight / 2, -0.06);
    candle.receiveShadow = false;
    const wick = ctx.mesh(
      `level05-altar-candle-wick-${index}`,
      ctx.own(new THREE.CylinderGeometry(0.003, 0.003, 0.016, 4)),
      palette.ink,
      altar,
      false,
    );
    wick.position.set(candleX, candleFlameBaseY + 0.006, -0.06);
    wick.castShadow = false;
    wick.receiveShadow = false;
    wick.userData.outlineParameters = { visible: false };
    const flame = ctx.mesh(
      `level05-altar-candle-flame-${index}`,
      ctx.own(new THREE.ConeGeometry(0.033, candleFlameHeight, 5)),
      palette.altarFlame,
      altar,
      false,
    );
    flame.position.set(candleX, candleFlameBaseY + candleFlameHeight / 2, -0.06);
    flame.castShadow = false;
    flame.receiveShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const core = ctx.mesh(
      `level05-altar-candle-core-${index}`,
      ctx.own(new THREE.ConeGeometry(0.023, candleFlameHeight * 0.7, 5)),
      palette.candleCore,
      altar,
      false,
    );
    core.position.set(candleX, candleFlameBaseY + candleFlameHeight * 0.42, -0.06);
    core.castShadow = false;
    core.receiveShadow = false;
    core.userData.outlineParameters = { visible: false };
    const halo = ctx.mesh(
      `level05-altar-candle-halo-${index}`,
      ctx.own(new THREE.PlaneGeometry(0.26, 0.3)),
      palette.candleHalo,
      altar,
      false,
    );
    halo.position.set(candleX, candleFlameBaseY + candleFlameHeight * 0.5, -0.05);
    halo.castShadow = false;
    halo.receiveShadow = false;
    halo.userData.outlineParameters = { visible: false };
    ctx.addCandleFlame(flame, core, halo, index === 0 ? 0.8 : 3.1);
    const waxDrip = ctx.mesh(
      `level05-altar-candle-drip-${index}`,
      ctx.own(new THREE.CylinderGeometry(0.031, 0.02, 0.07, 6)),
      palette.candleWax,
      altar,
      false,
    );
    waxDrip.position.set(candleX, shelfTopY + 0.035, -0.06);
    waxDrip.castShadow = false;
    waxDrip.receiveShadow = false;
  }

  const offeringTray = ctx.cylinder('level05-altar-offering-tray', 0.17, 0.1, 0.075, [-0.42, shelfTopY + 0.038, 0.1], palette.woodLight, altar, 10);
  offeringTray.receiveShadow = false;
  for (const [index, offset] of [-0.06, 0.02, 0.08].entries()) {
    const fruit = ctx.mesh(
      `level05-altar-shrivelled-fruit-${index}`,
      ctx.own(new THREE.SphereGeometry(0.038, 7, 6)),
      palette.clayJar,
      altar,
      false,
    );
    fruit.position.set(-0.42 + offset, shelfTopY + 0.112, 0.1 + (index === 1 ? 0.05 : -0.02));
  }
  const tippedVase = ctx.cylinder('level05-altar-tipped-flower-vase', 0.055, 0.072, 0.24, [0.52, shelfTopY + 0.072, 0.17], palette.clayJar, altar, 9);
  tippedVase.rotation.z = H / 2;
  tippedVase.rotation.y = 0.3;
  for (const [index, angle] of [0.2, 0.75, 1.3].entries()) {
    const stem = ctx.cylinder(
      `level05-altar-dead-flower-stem-${index}`,
      0.004,
      0.005,
      0.2,
      [0.68 + index * 0.04, shelfTopY + 0.016, 0.17 + (index - 1) * 0.05],
      palette.deadVine,
      altar,
      4,
    );
    stem.rotation.z = H / 2;
    stem.rotation.x = angle;
    stem.castShadow = false;
  }
  const shelfAsh = detail('level05-altar-spilled-ash', [0.26, 0.012, 0.16], [-0.1, shelfTopY + 0.012, 0.21], palette.ashPile, altar);
  shelfAsh.castShadow = false;

  const altarGlow = new THREE.PointLight(0xffa857, 6.5, 5.4, 1.5);
  altarGlow.name = 'level05-altar-candle-glow';
  altarGlow.position.set(0, 1.5, 0.3);
  altar.add(altarGlow);
  ctx.addLanternLight(altarGlow, 6.5, 2.4);

  const altarShroud = ctx.mesh('level05-altar-hanging-shroud', raggedClothGeometry(0.72, 0.34, 5), palette.shroudCloth, house, false);
  altarShroud.position.set(-1.05, floorTopY + 2.0, partitionZ + 0.11);
  const shroudRail = detail('level05-altar-shroud-rail', [0.78, 0.02, 0.03], [-1.05, floorTopY + 2.0, partitionZ + 0.11], palette.wood, house);
  shroudRail.castShadow = false;
  const floorAsh = detail('level05-front-room-floor-ash', [0.52, 0.012, 0.36], [-1.0, floorTopY + 0.006, 0.62], palette.ashPile, house);
  floorAsh.castShadow = false;

  const carryPole = ctx.clampSegment(
    new THREE.Vector3(2.08, floorTopY + 0.09, 0.98),
    new THREE.Vector3(1.84, floorTopY + 1.42, 0.3),
    0.03,
    0.035,
    palette.bamboo,
    'level05-front-room-carry-pole',
    house,
    false,
  );
  carryPole.castShadow = false;
  for (const [index, z] of [0.78, 0.26].entries()) {
    const basket = ctx.cylinder(
      `level05-front-room-carry-basket-${index}`,
      0.25,
      0.17,
      0.14,
      [1.9 - index * 0.04, floorTopY + 0.07, z],
      palette.bambooDry,
      house,
      10,
    );
    basket.rotation.z = index === 0 ? 0.06 : -0.04;
    const rim = ctx.cylinder(
      `level05-front-room-carry-basket-rim-${index}`,
      0.255,
      0.255,
      0.02,
      [1.9 - index * 0.04, floorTopY + 0.14, z],
      palette.hempRope,
      house,
      10,
    );
    rim.castShadow = false;
  }

  cobweb('level05-front-room-cobweb-east', 0.62, [innerEastX - 0.05, wallTopY - 0.08, 1.0], -H / 4, house);
  cobweb('level05-front-room-cobweb-altar', 0.5, [-1.95, wallTopY - 0.12, partitionZ + 0.14], H / 4, house);
  cobweb('level05-front-doorway-cobweb', 0.42, [frontDoorMaxX - 0.08, openingTopY - 0.04, frontWallZ - 0.05], H / 3, house);

  const backRoom = ctx.group('level05-back-room');
  const platformTopY = floorTopY + 0.42;
  const platform = ctx.box('level05-back-room-plank-bed', [1.7, 0.1, 1.4], [-1.3, platformTopY - 0.05, -1.1], palette.wood, backRoom);
  platform.rotation.z = -0.006;
  ctx.addColliderFrom(platform);
  const bedSeamFirst = detail('level05-back-room-plank-bed-seam', [0.02, 0.1, 1.4], [-1.3, platformTopY - 0.05, -1.1], palette.woodLight, backRoom);
  bedSeamFirst.castShadow = false;
  const bedSeamSecond = detail('level05-back-room-plank-bed-seam-2', [0.02, 0.1, 1.4], [-0.86, platformTopY - 0.05, -1.1], palette.woodLight, backRoom);
  bedSeamSecond.castShadow = false;
  for (const x of [-2.0, -0.6]) {
    for (const z of [-1.68, -0.52]) {
      detail(`level05-back-room-plank-bed-leg-${x}-${z}`, [0.14, 0.32, 0.14], [x, floorTopY + 0.16, z], palette.wood, backRoom);
    }
  }
  const strawMat = detail('level05-back-room-torn-mat', [1.34, 0.016, 1.0], [-1.34, platformTopY + 0.008, -1.16], palette.thatchDry, backRoom);
  strawMat.rotation.y = 0.045;
  const matRoll = ctx.cylinder(
    'level05-back-room-mat-roll',
    0.07,
    0.075,
    0.9,
    [-1.92, platformTopY + 0.07, -0.95],
    palette.thatchDry,
    backRoom,
    8,
  );
  matRoll.rotation.x = H / 2;
  matRoll.rotation.z = 0.04;

  const netRail = detail('level05-back-room-net-rail', [1.76, 0.035, 0.035], [-1.3, floorTopY + 1.92, -1.78], palette.bambooDry, backRoom);
  netRail.rotation.z = 0.01;
  for (const [index, x] of [-1.88, -1.3, -0.72].entries()) {
    const netPanel = ctx.mesh(
      `level05-back-room-torn-net-${index}`,
      raggedClothGeometry(0.56, 0.78 + index * 0.1, 5),
      palette.shroudCloth,
      backRoom,
      false,
    );
    netPanel.position.set(x, floorTopY + 1.9, -1.76 + index * 0.02);
    netPanel.rotation.z = (index - 1) * 0.05;
  }
  const sideNet = ctx.mesh('level05-back-room-side-net', raggedClothGeometry(0.62, 0.9, 5), palette.shroudCloth, backRoom, false);
  sideNet.position.set(-2.13, floorTopY + 1.88, -1.1);
  sideNet.rotation.y = H / 2;

  const chest = ctx.box('level05-back-room-broken-chest', [0.72, 0.46, 0.44], [0.28, floorTopY + 0.23, -1.6], palette.wood, backRoom);
  chest.rotation.y = 0.12;
  ctx.addColliderFrom(chest);
  const chestLid = detail('level05-back-room-chest-lid', [0.74, 0.05, 0.46], [0.26, floorTopY + 0.5, -1.72], palette.woodLight, backRoom);
  chestLid.rotation.set(0.42, 0.12, 0);
  detail('level05-back-room-chest-band', [0.76, 0.04, 0.46], [0.28, floorTopY + 0.3, -1.6], palette.rustedIron, backRoom);
  detail('level05-back-room-chest-lock', [0.08, 0.1, 0.04], [0.28, floorTopY + 0.33, -1.38], palette.rustedIron, backRoom);
  detail('level05-back-room-chest-split', [0.05, 0.4, 0.03], [0.03, floorTopY + 0.23, -1.38], palette.sootStone, backRoom);

  const stubCandleBaseY = floorTopY + 0.46;
  const stubCandleTopY = stubCandleBaseY + 0.11;
  const stubHolder = ctx.cylinder(
    'level05-back-room-candle-dish',
    0.07,
    0.08,
    0.025,
    [0.45, stubCandleBaseY + 0.012, -1.52],
    palette.tarnishedBrass,
    backRoom,
    8,
  );
  stubHolder.receiveShadow = false;
  const stubCandle = ctx.mesh(
    'level05-back-room-candle-stub',
    ctx.own(new THREE.CylinderGeometry(0.028, 0.034, 0.085, 8)),
    palette.candleWax,
    backRoom,
    false,
  );
  stubCandle.position.set(0.45, stubCandleBaseY + 0.067, -1.52);
  stubCandle.receiveShadow = false;
  const stubFlame = ctx.mesh(
    'level05-back-room-candle-flame',
    ctx.own(new THREE.ConeGeometry(0.03, 0.08, 5)),
    palette.altarFlame,
    backRoom,
    false,
  );
  stubFlame.position.set(0.45, stubCandleTopY + 0.04, -1.52);
  stubFlame.castShadow = false;
  stubFlame.receiveShadow = false;
  stubFlame.userData.outlineParameters = { visible: false };
  const stubCore = ctx.mesh(
    'level05-back-room-candle-core',
    ctx.own(new THREE.ConeGeometry(0.02, 0.055, 5)),
    palette.candleCore,
    backRoom,
    false,
  );
  stubCore.position.set(0.45, stubCandleTopY + 0.03, -1.52);
  stubCore.castShadow = false;
  stubCore.receiveShadow = false;
  stubCore.userData.outlineParameters = { visible: false };
  const stubHalo = ctx.mesh(
    'level05-back-room-candle-halo',
    ctx.own(new THREE.PlaneGeometry(0.24, 0.28)),
    palette.candleHalo,
    backRoom,
    false,
  );
  stubHalo.position.set(0.45, stubCandleTopY + 0.035, -1.5);
  stubHalo.castShadow = false;
  stubHalo.receiveShadow = false;
  stubHalo.userData.outlineParameters = { visible: false };
  ctx.addCandleFlame(stubFlame, stubCore, stubHalo, 1.9);
  const stubGlow = new THREE.PointLight(0xffb066, 2.4, 3.4, 1.6);
  stubGlow.name = 'level05-back-room-candle-glow';
  stubGlow.position.set(0.45, stubCandleTopY + 0.1, -1.52);
  backRoom.add(stubGlow);
  ctx.addLanternLight(stubGlow, 2.4, 5.1);

  const brokenPot = ctx.cylinder('level05-back-room-broken-pot', 0.15, 0.12, 0.2, [-0.2, floorTopY + 0.12, -0.56], palette.clayJar, backRoom, 9);
  brokenPot.rotation.z = -0.22;
  for (const [index, offset] of [-0.16, 0.12].entries()) {
    const shard = detail(
      `level05-back-room-pot-shard-${index}`,
      [0.12, 0.015, 0.09],
      [-0.2 + offset, floorTopY + 0.012, -0.44 + index * 0.1],
      palette.clayJar,
      backRoom,
    );
    shard.rotation.set(0.1, index * 0.7, 0.18);
    shard.castShadow = false;
  }
  const bambooBasket = ctx.cylinder(
    'level05-back-room-bamboo-basket',
    0.2,
    0.15,
    0.26,
    [2.0, floorTopY + 0.13, -1.66],
    palette.bambooDry,
    backRoom,
    10,
  );
  bambooBasket.rotation.z = 0.08;
  const bambooBasketRim = ctx.cylinder(
    'level05-back-room-bamboo-basket-rim',
    0.205,
    0.205,
    0.022,
    [2.0, floorTopY + 0.26, -1.66],
    palette.hempRope,
    backRoom,
    10,
  );
  bambooBasketRim.castShadow = false;
  const tiltedBasket = ctx.cylinder(
    'level05-back-room-tipped-basket',
    0.18,
    0.14,
    0.22,
    [1.98, floorTopY + 0.18, -0.78],
    palette.bambooDry,
    backRoom,
    10,
  );
  tiltedBasket.rotation.z = 1.42;

  cobweb('level05-back-room-cobweb-west', 0.6, [innerWestX + 0.05, wallTopY - 0.1, -1.6], H / 4, backRoom);
  cobweb('level05-back-room-cobweb-rear', 0.52, [1.98, wallTopY - 0.14, innerBackZ + 0.05], -H / 3, backRoom);
  cobweb('level05-rear-doorway-cobweb', 0.4, [rearDoorMinX + 0.08, openingTopY - 0.05, backWallZ + 0.1], -H / 3, backRoom);

  const letter = ctx.mesh('level05-pond-house-letter', ctx.own(new THREE.PlaneGeometry(0.24, 0.3)), palette.parchment, backRoom, false);
  letter.position.set(-0.98, platformTopY + 0.026, -0.72);
  letter.rotation.set(-H / 2, 0, 0.42);
  letter.castShadow = false;
  for (let line = 0; line < 5; line++) {
    const glyph = detail(`level05-pond-house-letter-glyph-${line}`, [0.14, 0.012, 0.004], [-0.01, 0.1 - line * 0.05, 0.0025], palette.ink, letter);
    glyph.castShadow = false;
    glyph.receiveShadow = false;
  }
  const letterFold = ctx.mesh('level05-pond-house-letter-fold', ctx.own(new THREE.PlaneGeometry(0.22, 0.12)), palette.parchment, backRoom, false);
  letterFold.position.set(-0.99, platformTopY + 0.045, -0.88);
  letterFold.rotation.set(-H / 2 + 0.32, 0, 0.42);
  letterFold.castShadow = false;
  ctx.addTarget({
    id: 'level05-pond-house-letter',
    label: 'Mảnh giấy dó trên phản',
    actions: ['inspect'],
    object: letter,
    position: ctx.toWorld(-0.98, platformTopY + 0.03, -0.72),
    reach: 2.1,
  });

  const porchLantern = ctx.buildOilLantern('level05-porch-oil-lantern', [-0.62, groundY + 2.22, 2.08], house);
  const lanternHook = ctx.clampSegment(
    new THREE.Vector3(-0.62, groundY + 2.64, 2.08),
    new THREE.Vector3(-0.62, groundY + 2.43, 2.08),
    0.012,
    0.012,
    palette.rustedIron,
    'level05-porch-lantern-hook',
    house,
    false,
  );
  lanternHook.castShadow = false;
  const porchGlow = new THREE.PointLight(0xffac5c, 5.0, 5.6, 1.5);
  porchGlow.name = 'level05-porch-lantern-glow';
  porchGlow.position.set(0, 0, 0);
  porchLantern.add(porchGlow);
  ctx.addLanternLight(porchGlow, 5.0, 0.9);
  cobweb('level05-porch-cobweb', 0.5, [1.46, porchBeamY - 0.1, 2.56], -H / 4, house);

  const bananaClump = (name: string, x: number, z: number, scale: number, seed: number) => {
    const clump = ctx.group(name, [x, 0, z], yard);
    const trunk = ctx.cylinder(`${name}-trunk`, 0.08 * scale, 0.14 * scale, 1.0 * scale, [0, groundY + 0.5 * scale, 0], palette.foliage, clump, 8);
    trunk.rotation.z = 0.05;
    ctx.cylinder(`${name}-trunk-sheath`, 0.1 * scale, 0.12 * scale, 0.3 * scale, [0, groundY + 0.2 * scale, 0], palette.foliageLight, clump, 8);
    for (let leaf = 0; leaf < 6; leaf++) {
      const angle = (leaf / 6) * H * 2 + seed;
      const blade = ctx.mesh(
        `${name}-leaf-${leaf}`,
        ctx.own(new THREE.PlaneGeometry(0.3 * scale, 1.0 * scale)),
        palette.bananaLeaf,
        clump,
        false,
      );
      blade.position.set(Math.cos(angle) * 0.18 * scale, groundY + (0.95 + (leaf % 3) * 0.12) * scale, Math.sin(angle) * 0.18 * scale);
      blade.rotation.set(-0.95 - (leaf % 3) * 0.12, angle, 0.18 * (leaf % 2 === 0 ? 1 : -1));
      blade.castShadow = false;
      const rib = detail(`${name}-leaf-rib-${leaf}`, [0.018 * scale, 0.95 * scale, 0.01], [0, 0, 0.004], palette.foliage, blade);
      rib.castShadow = false;
    }
    for (let shoot = 0; shoot < 3; shoot++) {
      const sprout = ctx.cylinder(
        `${name}-shoot-${shoot}`,
        0.03 * scale,
        0.05 * scale,
        0.5 * scale,
        [Math.cos(shoot * 2.1 + seed) * 0.22 * scale, groundY + 0.25 * scale, Math.sin(shoot * 2.1 + seed) * 0.22 * scale],
        palette.foliage,
        clump,
        6,
      );
      sprout.rotation.z = (shoot - 1) * 0.12;
    }
    ctx.addColliderFrom(clump);
    return clump;
  };

  bananaClump('level05-yard-banana-north', -3.0, 2.42, 0.78, 0.4);
  bananaClump('level05-yard-banana-south', -3.0, -1.32, 0.86, 2.1);

  const mortar = ctx.cylinder('level05-yard-stone-mortar', 0.3, 0.26, 0.36, [-2.95, groundY + 0.18, 1.25], palette.sootStone, yard, 12);
  ctx.addColliderFrom(mortar);
  const mortarBowl = ctx.cylinder('level05-yard-stone-mortar-bowl', 0.21, 0.19, 0.06, [-2.95, groundY + 0.35, 1.25], palette.ashPile, yard, 12);
  mortarBowl.castShadow = false;
  ctx.cylinder('level05-yard-stone-mortar-moss', 0.305, 0.305, 0.07, [-2.95, groundY + 0.07, 1.25], palette.mossyBase, yard, 12);
  const pestle = ctx.cylinder('level05-yard-stone-pestle', 0.045, 0.05, 0.42, [-2.66, groundY + 0.045, 0.95], palette.sootStone, yard, 8);
  pestle.rotation.set(H / 2, 0.5, 0);
  pestle.castShadow = false;

  const chippedJar = (name: string, x: number, z: number, baseY: number, scale: number, parent: THREE.Object3D) => {
    const jar = ctx.group(name, [x, 0, z], parent);
    const body = ctx.cylinder(`${name}-body`, 0.26 * scale, 0.19 * scale, 0.58 * scale, [0, baseY + 0.29 * scale, 0], palette.clayJar, jar, 12);
    body.rotation.z = 0.02;
    ctx.cylinder(`${name}-shoulder`, 0.19 * scale, 0.27 * scale, 0.16 * scale, [0, baseY + 0.64 * scale, 0], palette.clayJar, jar, 12);
    ctx.cylinder(`${name}-rim`, 0.2 * scale, 0.19 * scale, 0.05 * scale, [0, baseY + 0.72 * scale, 0], palette.sootStone, jar, 12);
    const chip = detail(`${name}-chip`, [0.12 * scale, 0.14 * scale, 0.06 * scale], [0.14 * scale, baseY + 0.7 * scale, 0.1 * scale], palette.sootStone, jar);
    chip.rotation.set(0.3, 0.6, 0.4);
    const crack = detail(`${name}-crack`, [0.03 * scale, 0.4 * scale, 0.03 * scale], [0.2 * scale, baseY + 0.4 * scale, 0.14 * scale], palette.sootStone, jar);
    crack.castShadow = false;
    const jarWaterLine = detail(`${name}-waterline`, [0.44 * scale, 0.05 * scale, 0.44 * scale], [0, baseY + 0.52 * scale, 0], waterStain, jar);
    jarWaterLine.castShadow = false;
    ctx.addColliderFrom(jar);
    return jar;
  };

  chippedJar('level05-porch-water-jar', -1.98, 2.24, porchTopY, 0.95, house);
  chippedJar('level05-rear-water-jar', -0.6, -2.5, groundY, 0.85, yard);

  for (const [index, spot] of ([
    [-2.62, -2.72],
    [-2.78, -2.5],
    [-2.5, -2.92],
    [-2.9, -2.86],
  ] as Array<[number, number]>).entries()) {
    const reedTuft = ctx.group(`level05-yard-reed-tuft-${index}`, [spot[0], 0, spot[1]], yard);
    for (let stalk = 0; stalk < 5; stalk++) {
      const blade = ctx.cylinder(
        `level05-yard-reed-${index}-${stalk}`,
        0.006,
        0.012,
        0.75 + (stalk % 3) * 0.16,
        [(stalk % 3 - 1) * 0.07, groundY + 0.4 + (stalk % 3) * 0.08, (stalk % 2 - 0.5) * 0.08],
        palette.reed,
        reedTuft,
        5,
      );
      blade.rotation.z = (stalk - 2) * 0.09;
      blade.rotation.x = (stalk % 2 === 0 ? 1 : -1) * 0.11;
      blade.castShadow = false;
    }
  }

  for (const [index, anchor] of ([
    [new THREE.Vector3(-2.46, groundY + 0.02, 0.6), new THREE.Vector3(-2.44, groundY + 1.35, 0.2)],
    [new THREE.Vector3(-2.44, groundY + 1.35, 0.2), new THREE.Vector3(-2.46, groundY + 2.3, 0.55)],
    [new THREE.Vector3(-2.46, groundY + 2.3, 0.55), new THREE.Vector3(-2.42, groundY + 2.68, -0.2)],
    [new THREE.Vector3(2.46, groundY + 0.02, -1.4), new THREE.Vector3(2.45, groundY + 1.2, -1.85)],
    [new THREE.Vector3(2.45, groundY + 1.2, -1.85), new THREE.Vector3(2.44, groundY + 2.3, -1.3)],
    [new THREE.Vector3(0.9, groundY + 2.66, -2.08), new THREE.Vector3(1.9, groundY + 2.52, -2.12)],
  ] as Array<[THREE.Vector3, THREE.Vector3]>).entries()) {
    const vine = ctx.clampSegment(anchor[0], anchor[1], 0.016, 0.022, palette.deadVine, `level05-dead-vine-${index}`, yard, false);
    vine.castShadow = false;
  }

  for (const [index, spot] of ([
    [-2.52, 0.2, 0.3],
    [-2.5, -0.4, -0.4],
    [2.52, -0.9, 0.8],
    [1.6, -2.3, -0.2],
  ] as Array<[number, number, number]>).entries()) {
    const twig = ctx.cylinder(
      `level05-yard-fallen-twig-${index}`,
      0.018,
      0.026,
      0.62,
      [spot[0], groundY + 0.02, spot[1]],
      palette.deadVine,
      yard,
      5,
    );
    twig.rotation.set(H / 2, spot[2], 0.04);
    twig.castShadow = false;
  }

  for (const [index, spot] of ([
    [2.78, -1.1, 0.9],
    [2.66, 0.4, 0.6],
    [-0.9, -2.6, 0.5],
    [1.95, 2.9, 0.4],
  ] as Array<[number, number, number]>).entries()) {
    const patch = detail(
      `level05-yard-damp-patch-${index}`,
      [0.9 * spot[2] + 0.3, 0.012, 0.66 * spot[2] + 0.2],
      [spot[0], groundY + 0.008, spot[1]],
      palette.mossyBase,
      yard,
    );
    patch.rotation.y = index * 0.4;
    patch.castShadow = false;
  }

  const brokenPlank = ctx.box('level05-yard-leaning-plank', [0.24, 1.5, 0.05], [-2.62, groundY + 0.7, -0.75], palette.boardedPlank, yard);
  brokenPlank.rotation.set(0.22, 0.1, 0.34);
  const brokenPlankSecond = ctx.box('level05-yard-leaning-plank-second', [0.2, 1.2, 0.05], [-2.74, groundY + 0.56, -0.95], palette.boardedPlank, yard);
  brokenPlankSecond.rotation.set(0.3, -0.2, 0.42);

  const boardedWindow = ctx.group('level05-house-boarded-window', [-1.75, floorTopY + 1.78, backWallZ - 0.09], house);
  detail('level05-house-boarded-window-void', [0.66, 0.66, 0.05], [0, 0, -0.03], palette.sootStone, boardedWindow);
  for (let plank = 0; plank < 4; plank++) {
    const windowPlank = detail(
      `level05-house-boarded-window-plank-${plank}`,
      [0.78, 0.13, 0.04],
      [0, -0.3 + plank * 0.2, 0.01],
      palette.boardedPlank,
      boardedWindow,
    );
    windowPlank.rotation.z = (plank % 2 ? 1 : -1) * 0.035;
    for (const nailX of [-0.3, 0.3]) {
      const nail = ctx.cylinder(
        `level05-house-boarded-window-nail-${plank}-${nailX}`,
        0.009,
        0.011,
        0.03,
        [nailX, -0.3 + plank * 0.2, 0.035],
        palette.rustedIron,
        boardedWindow,
        6,
      );
      nail.castShadow = false;
    }
  }
  const windowCross = detail('level05-house-boarded-window-crossbar', [0.14, 0.95, 0.045], [0.16, 0, 0.015], palette.boardedPlank, boardedWindow);
  windowCross.rotation.z = -0.52;

  const sideWindow = ctx.group('level05-house-side-window', [eastWallX + 0.095, floorTopY + 1.5, 0.75], house);
  detail('level05-house-side-window-void', [0.05, 0.6, 0.6], [-0.02, 0, 0], palette.sootStone, sideWindow);
  for (let bar = 0; bar < 4; bar++) {
    const spindle = ctx.cylinder(
      `level05-house-side-window-bar-${bar}`,
      0.018,
      0.018,
      0.62,
      [0.01, 0, -0.22 + bar * 0.145],
      palette.bambooDry,
      sideWindow,
      6,
    );
    spindle.rotation.z = bar % 2 ? 0.02 : -0.02;
  }
  detail('level05-house-side-window-sill', [0.1, 0.05, 0.72], [0.01, -0.33, 0], palette.wood, sideWindow);
  detail('level05-house-side-window-head', [0.1, 0.06, 0.72], [0.01, 0.33, 0], palette.wood, sideWindow);
}

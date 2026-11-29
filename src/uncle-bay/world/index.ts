import * as THREE from 'three';
import { createUncleBayModel } from '../art/uncle-bay-model';
import {
  PLAYER_SPAWN, TARGET_ACTIONS, TARGET_ANCHORS, type DoorId, type GameWorld,
  type InteractionDef, type LightId, type TargetId, type Vec3, type WorldContext,
} from '../contracts';

type CollisionMode = 'static' | 'dynamic' | 'none';
interface MeshOptions { collision?: CollisionMode; occlude?: boolean; castShadow?: boolean }
interface DoorRig { id: DoorId; panel: THREE.Group; openSign: number; angle: number; lockedBolt: THREE.Object3D }

const LABELS: Record<TargetId, string> = {
  'front-door': 'Cửa chính', 'door-gap': 'Khe cửa', 'bedroom-door': 'Cửa phòng ngủ',
  'storage-door': 'Cửa phòng chứa đồ', 'kitchen-door': 'Cửa bếp', 'side-gate': 'Cổng hông',
  'living-switch': 'Công tắc phòng khách', 'bedroom-switch': 'Công tắc phòng ngủ',
  'storage-switch': 'Công tắc phòng chứa đồ', 'kitchen-switch': 'Công tắc bếp', 'porch-switch': 'Công tắc hiên',
  clock: 'Đồng hồ', telephone: 'Điện thoại bàn', radio: 'Radio', altar: 'Bàn thờ gia đình',
  'tea-table': 'Bàn trà', chair: 'Ghế gỗ', cabinet: 'Tủ gỗ', drawer: 'Ngăn kéo',
  'family-photo': 'Ảnh gia đình', 'old-letter': 'Lá thư cũ', 'death-record': 'Biên bản cũ',
  'storage-key': 'Chìa khóa kho', 'front-key': 'Chìa khóa cửa chính',
  'battery-living': 'Pin dự phòng', 'battery-bedroom': 'Pin dự phòng trong phòng ngủ',
  'battery-kitchen': 'Pin dự phòng trong bếp', bed: 'Giường', window: 'Cửa sổ phòng ngủ',
  'kitchen-window': 'Cửa sổ bếp', courtyard: 'Sân trước', incense: 'Lư hương', 'water-bowl': 'Chén nước',
};

export function createWorld(): GameWorld {
  const scene = new THREE.Scene();
  scene.name = 'chu-bay-house-world';
  const baseSky = new THREE.Color(0x131922);
  const dawnSky = new THREE.Color(0xa99b82);
  scene.background = baseSky.clone();
  scene.fog = new THREE.Fog(0x202733, 25, 52);

  const ambient = new THREE.HemisphereLight(0x899aaa, 0x39291e, 1.4);
  ambient.name = 'cool-moon-ambient';
  scene.add(ambient);
  const moon = new THREE.DirectionalLight(0x91a4bd, 0.55);
  moon.name = 'moonlight'; moon.position.set(-7, 11, 10); moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -18; moon.shadow.camera.right = 18;
  moon.shadow.camera.top = 18; moon.shadow.camera.bottom = -18;
  moon.shadow.bias = -0.0003; scene.add(moon); scene.add(moon.target);
  const dawnLight = new THREE.DirectionalLight(0xffd3a0, 0);
  dawnLight.name = 'dawn-light'; dawnLight.position.set(3, 8, 13); dawnLight.castShadow = true;
  dawnLight.shadow.mapSize.set(512, 512); dawnLight.target.position.set(0, 0, 0);
  scene.add(dawnLight); scene.add(dawnLight.target);

  const materials = {
    plaster: mat(0xb99a64, 0.96), plasterLight: mat(0xc9ad78, 0.94), plasterShadow: mat(0x8c704a, 0.98),
    wood: mat(0x493022, 0.9), woodMid: mat(0x64432c, 0.88), woodLight: mat(0x805b3d, 0.84),
    darkWood: mat(0x2c201a, 0.94), tile: mat(0x985b40, 0.91), tileDark: mat(0x714332, 0.95),
    tileLight: mat(0xb77853, 0.88), earth: mat(0x63543c, 1), stone: mat(0x817a67, 0.95),
    ceramic: mat(0xc6b99c, 0.38), ceramicGreen: mat(0x66775f, 0.46), ceramicBlue: mat(0x486576, 0.42),
    cloth: mat(0x82754c, 0.98), clothDark: mat(0x393c3e, 0.98), metal: mat(0x534b3d, 0.58),
    brass: mat(0x9d7742, 0.48), paper: mat(0xd4c49a, 0.94), ink: mat(0x473c32, 0.96),
    glassDark: mat(0x26353a, 0.25), skin: mat(0x98735c, 0.9), shirt: mat(0x696d63, 0.94),
    pants: mat(0x343638, 0.96), redCloth: mat(0x733e32, 0.94),
  };
  const warmBulb = new THREE.MeshStandardMaterial({ color: 0x4c3115, emissive: 0x211102, roughness: 0.72 });
  const litBulb = new THREE.MeshStandardMaterial({ color: 0xffd18b, emissive: 0xffb04c, emissiveIntensity: 1.65, roughness: 0.5 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x77918c, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.55, depthWrite: false });

  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const staticCollisionMeshes: THREE.Mesh[] = [];
  const dynamicCollisionMeshes: THREE.Mesh[] = [];
  const dynamicCollisionBoxes: THREE.Box3[] = [];
  const opaqueMeshes = new Set<THREE.Mesh>();
  const targets: InteractionDef[] = [];
  const targetGroups = new Map<TargetId, THREE.Group>();
  const doorRigs: DoorRig[] = [];
  const lightFixtures = new Map<LightId, { light: THREE.PointLight; bulb: THREE.Mesh }>();
  const drawerRigs: { group: THREE.Group; panel: THREE.Group; targetZ: number; open: number }[] = [];
  const movingFans: THREE.Group[] = [];
  const figureOpaque = new Set<THREE.Mesh>();
  let dawnBlend = 0;
  let worldUpdatedOnce = false;
  let chairAngle = 0;
  let lastContextTime: number | undefined;

  const shell = new THREE.Group(); shell.name = 'house-shell'; scene.add(shell);
  const frontYard = new THREE.Group(); frontYard.name = 'porch-and-courtyard'; scene.add(frontYard);

  function registerOccluder(mesh: THREE.Mesh, include = true) {
    if (!include) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const opaque = mats.every(material => !material.transparent && material.opacity >= 0.99);
    if (opaque) {
      mesh.userData.opaqueOccluder = true;
      opaqueMeshes.add(mesh);
      if (mesh.visible && !occluders.includes(mesh)) occluders.push(mesh);
    }
  }

  function addMesh<T extends THREE.Mesh>(
    parent: THREE.Object3D, mesh: T, name: string, position: Vec3, options: MeshOptions = {},
  ): T {
    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = options.castShadow ?? true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    registerOccluder(mesh, options.occlude !== false);
    const collision = options.collision ?? 'none';
    if (collision === 'static') staticCollisionMeshes.push(mesh);
    else if (collision === 'dynamic') {
      dynamicCollisionMeshes.push(mesh);
      dynamicCollisionBoxes.push(new THREE.Box3());
    }
    return mesh;
  }

  function box(
    parent: THREE.Object3D, name: string, size: Vec3, position: Vec3, material: THREE.Material,
    options: MeshOptions = {},
  ): THREE.Mesh {
    return addMesh(parent, new THREE.Mesh(new THREE.BoxGeometry(...size), material), name, position, options);
  }

  function cylinder(
    parent: THREE.Object3D, name: string, radiusTop: number, radiusBottom: number, height: number,
    position: Vec3, material: THREE.Material, radial = 8, options: MeshOptions = {},
  ): THREE.Mesh {
    return addMesh(parent, new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radial), material), name, position, options);
  }

  function sphere(
    parent: THREE.Object3D, name: string, radius: number, position: Vec3, material: THREE.Material,
    options: MeshOptions = {},
  ): THREE.Mesh {
    return addMesh(parent, new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 7), material), name, position, options);
  }

  function rod(parent: THREE.Object3D, name: string, a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, collision: CollisionMode = 'none') {
    const delta = new THREE.Vector3().subVectors(b, a);
    const mesh = cylinder(parent, name, radius, radius, delta.length(), [0, 0, 0], material, 7, { collision });
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    return mesh;
  }

  function floor(parent: THREE.Object3D, name: string, width: number, depth: number, x: number, z: number, material: THREE.Material) {
    return box(parent, name, [width, 0.12, depth], [x, -0.06, z], material, { collision: 'none' });
  }

  function wallZ(parent: THREE.Object3D, name: string, z: number, x1: number, x2: number, y0 = 0, height = 2.65, material = materials.plaster) {
    if (x2 - x1 <= 0.02 || height <= 0.02) return;
    return box(parent, name, [x2 - x1, height, 0.18], [(x1 + x2) / 2, y0 + height / 2, z], material, { collision: 'static' });
  }

  function wallX(parent: THREE.Object3D, name: string, x: number, z1: number, z2: number, y0 = 0, height = 2.65, material = materials.plaster) {
    if (Math.abs(z2 - z1) <= 0.02 || height <= 0.02) return;
    return box(parent, name, [0.18, height, Math.abs(z2 - z1)], [x, y0 + height / 2, (z1 + z2) / 2], material, { collision: 'static' });
  }

  function makeTarget(id: TargetId, parent: THREE.Object3D = scene): THREE.Group {
    const group = new THREE.Group();
    const anchor = TARGET_ANCHORS[id];
    group.name = `target:${id}`; group.userData.targetId = id;
    group.position.set(anchor[0], anchor[1], anchor[2]); parent.add(group);
    targetGroups.set(id, group);
    targets.push({ id, label: LABELS[id], actions: [...TARGET_ACTIONS[id]], object: group, position: [...anchor] });
    return group;
  }

  function doorwayFrame(parent: THREE.Object3D, id: DoorId, width = 1.1, height = 2.1) {
    const matFrame = materials.wood;
    box(parent, `frame:${id}:left`, [0.13, height, 0.16], [-width / 2 - 0.07, 0, 0], matFrame, { collision: 'static' });
    box(parent, `frame:${id}:right`, [0.13, height, 0.16], [width / 2 + 0.07, 0, 0], matFrame, { collision: 'static' });
    box(parent, `frame:${id}:header`, [width + 0.3, 0.17, 0.19], [0, height / 2 + 0.08, 0], materials.woodMid, { collision: 'static' });
  }

  function addDoor(id: DoorId, hingeSide: -1 | 1, orientation: 'z' | 'x' = 'z', width = 1.1, parent: THREE.Object3D = shell) {
    const group = makeTarget(id, parent);
    const basis = new THREE.Group();
    basis.name = `door-basis:${id}`;
    if (orientation === 'x') basis.rotation.y = Math.PI / 2;
    group.add(basis);
    doorwayFrame(basis, id, width);
    const panel = new THREE.Group(); panel.name = `door-panel:${id}`;
    panel.position.set(hingeSide * width / 2, -1.05, 0);
    basis.add(panel);

    const localCenter = (center: number) => center - hingeSide * width / 2;
    const leafMaterial = materials.woodMid;
    const leafParts: { center: number; width: number; y: number; height: number }[] = id === 'front-door'
      ? [
          { center: -0.09, width: 0.92, y: 1.05, height: 2.1 },
          { center: 0.495, width: 0.11, y: 1.05, height: 2.1 },
          { center: 0.43, width: 0.12, y: 0.565, height: 1.13 },
          { center: 0.43, width: 0.12, y: 1.785, height: 0.53 },
        ]
      : [{ center: 0, width, y: 1.05, height: 2.1 }];

    for (let i = 0; i < leafParts.length; i++) {
      const part = leafParts[i];
      const slab = box(panel, `door-leaf:${id}:${i}`, [part.width, part.height, 0.12], [localCenter(part.center), part.y, 0], leafMaterial, { collision: 'dynamic' });
      slab.userData.doorId = id;
      if (id === 'front-door') {
        const railW = Math.max(0.03, part.width - 0.08);
        box(panel, `door-rail:${id}:${i}:low`, [railW, 0.045, 0.025], [localCenter(part.center), Math.max(0.08, part.y - part.height * 0.31), -0.073], materials.woodLight, { collision: 'none' });
        box(panel, `door-rail:${id}:${i}:high`, [railW, 0.045, 0.025], [localCenter(part.center), Math.min(2.02, part.y + part.height * 0.31), -0.073], materials.woodLight, { collision: 'none' });
      }
    }
    for (const y of [0.28, 1.05, 1.82]) {
      const hinge = cylinder(panel, `door-hinge:${id}:${y}`, 0.035, 0.035, 0.16, [0, y, -0.09], materials.brass, 8, { collision: 'none' });
      hinge.userData.doorId = id;
    }
    if (id !== 'front-door') {
      for (const y of [0.34, 1.76]) box(panel, `door-panel-rail:${id}:${y}`, [width - 0.16, 0.045, 0.026], [localCenter(0), y, -0.074], materials.woodLight, { collision: 'none' });
      for (const x of [-width / 2 + 0.08, width / 2 - 0.08]) box(panel, `door-panel-stile:${id}:${x}`, [0.04, 1.45, 0.026], [localCenter(x), 1.05, -0.074], materials.woodLight, { collision: 'none' });
    }
    const handleX = localCenter(hingeSide === -1 ? 0.38 : -0.38);
    box(panel, `door-handle-plate:${id}`, [0.1, 0.19, 0.035], [handleX, 1.02, -0.083], materials.brass, { collision: 'none' });
    sphere(panel, `door-handle:${id}`, 0.045, [handleX, 1.02, -0.13], materials.brass, { collision: 'none' });

    const bolt = box(group, `door-bolt:${id}`, [0.2, 0.045, 0.035], [hingeSide * (width / 2 - 0.15), 0.02, -0.11], materials.brass, { collision: 'none' });
    doorRigs.push({ id, panel, openSign: orientation === 'x' ? 1 : -hingeSide, angle: 0, lockedBolt: bolt });
  }

  function addWindow(id: 'window' | 'kitchen-window', xSide: -1 | 1) {
    const group = makeTarget(id);
    const width = 0.92, height = 0.86;
    const frameMat = materials.wood;
    box(group, `window-frame:${id}:sill`, [0.09, 0.09, width + 0.12], [0, -0.45, 0], frameMat, { collision: 'static' });
    box(group, `window-frame:${id}:lintel`, [0.09, 0.09, width + 0.12], [0, 0.45, 0], frameMat, { collision: 'static' });
    for (const z of [-width / 2, width / 2]) box(group, `window-frame:${id}:jamb:${z}`, [0.09, height, 0.09], [0, 0, z], frameMat, { collision: 'static' });
    box(group, `window-louver:${id}:shutter`, [0.08, 0.58, 0.08], [0, 0, 0], materials.darkWood, { collision: 'none' });
    for (let i = 0; i < 5; i++) box(group, `window-louver:${id}:${i}`, [0.07, 0.065, width - 0.14], [0, -0.22 + i * 0.11, 0], materials.woodMid, { collision: 'none' });
    // The root sits at the authored anchor; the frame is built into the wall recess.
    group.userData.windowWallSide = xSide;
    void xSide;
  }

  function addScenicLouver(name: string, position: Vec3) {
    const group = new THREE.Group(); group.name = name; group.position.set(position[0], position[1], position[2]); shell.add(group);
    const width = 0.88, height = 0.76;
    box(group, `${name}:sill`, [0.095, 0.08, width + 0.12], [0, -0.4, 0], materials.wood, { collision: 'static' });
    box(group, `${name}:lintel`, [0.095, 0.08, width + 0.12], [0, 0.4, 0], materials.wood, { collision: 'static' });
    for (const z of [-width / 2, width / 2]) box(group, `${name}:jamb:${z}`, [0.09, height, 0.09], [0, 0, z], materials.woodMid, { collision: 'static' });
    for (let i = 0; i < 5; i++) {
      const slat = box(group, `${name}:louver:${i}`, [0.06, 0.055, width - 0.1], [0, -0.2 + i * 0.1, 0], materials.woodLight, { collision: 'none' });
      slat.rotation.x = 0.08;
    }
  }

  function makeSwitch(id: 'living-switch' | 'bedroom-switch' | 'storage-switch' | 'kitchen-switch' | 'porch-switch') {
    const group = makeTarget(id);
    box(group, `switch-plate:${id}`, [0.18, 0.25, 0.045], [0, 0, 0], materials.wood, { collision: 'none' });
    const lever = box(group, `switch-lever:${id}`, [0.045, 0.105, 0.052], [0, -0.01, -0.034], materials.brass, { collision: 'none' });
    lever.rotation.x = -0.18;
  }

  function makeLamp(id: LightId, position: Vec3, parent: THREE.Object3D = shell) {
    const fixture = new THREE.Group(); fixture.name = `fixture:${id}`; fixture.position.set(...position); parent.add(fixture);
    cylinder(fixture, `lamp-cap:${id}`, 0.11, 0.16, 0.12, [0, 0, 0], materials.darkWood, 8, { collision: 'none' });
    const bulb = sphere(fixture, `lamp-bulb:${id}`, 0.085, [0, -0.13, 0], warmBulb, { collision: 'none' });
    const light = new THREE.PointLight(0xffc47d, 0, id === 'porch-light' ? 9 : 6, 2);
    light.name = `house-light:${id}`; light.position.set(0, -0.15, 0); light.castShadow = id === 'living-light' || id === 'porch-light';
    light.shadow.mapSize.set(256, 256); fixture.add(light);
    lightFixtures.set(id, { light, bulb });
  }

  // A 12 m wide, domestic plan: three furnished front bays and smaller rooms behind.
  for (const [name, x, material] of [
    ['bay-west', -4, materials.tileDark], ['bay-center', 0, materials.tile], ['bay-east', 4, materials.tileLight],
  ] as const) {
    const bay = new THREE.Group(); bay.name = name; bay.position.x = x; shell.add(bay);
    floor(bay, `${name}:ceramic-floor`, 4, 7, 0, 3.5, material);
    for (const postX of [-1.9, 1.9]) for (const postZ of [0.32, 6.68]) {
      box(bay, `${name}:timber-post:${postX}:${postZ}`, [0.14, 2.55, 0.14], [postX, 1.27, postZ], materials.wood, { collision: 'static' });
    }
    box(bay, `${name}:ceiling-beam`, [3.96, 0.16, 0.18], [0, 2.46, 3.5], materials.wood, { collision: 'static' });
    for (let i = 0; i < 5; i++) box(bay, `${name}:tile-seam:${i}`, [3.96, 0.012, 0.018], [0, 0.009, 0.65 + i * 1.25], materials.tileDark, { collision: 'none', occlude: false, castShadow: false });
  }

  // Living-room partitions stop short of the roof and have generous, usable arch openings.
  const partitionHeight = 2.28;
  for (const [wallName, x, gaps] of [
    ['west', -2, [[1.42, 2.48], [4.72, 5.78]]],
    ['east', 2, [[0.82, 1.88], [2.92, 3.98], [5.18, 6.24]]],
  ] as const) {
    let start = 0;
    for (let i = 0; i <= gaps.length; i++) {
      const end = i < gaps.length ? gaps[i][0] : 7;
      wallX(shell, `living-partition:${wallName}:${i}`, x, start, end, 0, partitionHeight, materials.plasterShadow);
      if (i < gaps.length) {
        const [gapStart, gapEnd] = gaps[i];
        box(shell, `living-partition:${wallName}:arch:${i}`, [0.18, 0.18, gapEnd - gapStart], [x, partitionHeight - 0.09, (gapStart + gapEnd) / 2], materials.woodMid, { collision: 'static' });
        start = gapEnd;
      }
    }
    box(shell, `living-partition:${wallName}:top-rail`, [0.22, 0.12, 7], [x, 2.34, 3.5], materials.wood, { collision: 'static' });
  }

  // Exterior walls are authored around real apertures rather than painted over doors/windows.
  wallZ(shell, 'front-wall:left', 7, -6, -0.62);
  wallZ(shell, 'front-wall:right', 7, 0.62, 6);
  wallZ(shell, 'front-wall:lintel', 7, -0.62, 0.62, 2.42, 0.23, materials.plasterLight);
  wallZ(shell, 'bedroom-back-wall', -7, -6, 0);
  wallZ(shell, 'storage-kitchen-partition:left', -7, 0, 2.42);
  wallZ(shell, 'storage-kitchen-partition:right', -7, 3.58, 6);
  wallZ(shell, 'kitchen-back-wall', -12, 1, 6);
  wallX(shell, 'bedroom-storage-partition', 0, -7, 0, 0, 2.65, materials.plaster);
  wallX(shell, 'kitchen-west-wall', 1, -12, -7, 0, 2.65, materials.plasterShadow);

  // Bedroom louver opening in the west wall.
  wallX(shell, 'bedroom-side-wall:front', -5.91, -2.45, 0);
  wallX(shell, 'bedroom-side-wall:rear', -5.91, -7, -3.55);
  wallX(shell, 'bedroom-window:sill', -5.91, -3.55, -2.45, 0, 1.02);
  wallX(shell, 'bedroom-window:header', -5.91, -3.55, -2.45, 1.94, 0.71);
  // Close both living-room exterior sides; each has only a small louvered aperture, not a sky-wide gap.
  wallX(shell, 'living-west-wall:front', -5.91, 0, 2.92);
  wallX(shell, 'living-west-wall:rear', -5.91, 4.08, 7);
  wallX(shell, 'living-west-window:sill', -5.91, 2.92, 4.08, 0, 1.08);
  wallX(shell, 'living-west-window:header', -5.91, 2.92, 4.08, 1.86, 0.79);
  wallX(shell, 'living-east-wall:front', 5.91, 0, 2.92);
  wallX(shell, 'living-east-wall:rear', 5.91, 4.08, 7);
  wallX(shell, 'living-east-window:sill', 5.91, 2.92, 4.08, 0, 1.08);
  wallX(shell, 'living-east-window:header', 5.91, 2.92, 4.08, 1.86, 0.79);
  // East wall carries the kitchen louver while retaining opaque plaster around it.
  wallX(shell, 'east-wall:front-storage', 5.91, -7, 0);
  wallX(shell, 'east-wall:kitchen-front', 5.91, -8.95, -7);
  wallX(shell, 'east-wall:kitchen-back', 5.91, -12, -10.05);
  wallX(shell, 'kitchen-window:sill', 5.91, -10.05, -8.95, 0, 0.98);
  wallX(shell, 'kitchen-window:header', 5.91, -10.05, -8.95, 1.92, 0.73);

  // Separate floor finishes keep the rear rooms legible and human in scale.
  floor(shell, 'bedroom:wood-floor', 5.82, 6.82, -2.91, -3.5, materials.woodMid);
  floor(shell, 'storage:cement-floor', 5.82, 6.82, 2.91, -3.5, materials.stone);
  floor(shell, 'kitchen:cement-floor', 4.82, 4.82, 3.5, -9.5, materials.tileDark);
  // Simple scored boards and grout lines give close surfaces a scale cue without noisy textures.
  for (let i = 0; i < 8; i++) box(shell, `bedroom:plank-joint:${i}`, [0.012, 0.014, 6.7], [-5.45 + i * 0.72, 0.012, -3.5], materials.darkWood, { collision: 'none', occlude: false, castShadow: false });
  for (let i = 0; i < 8; i++) box(shell, `storage:tile-joint:${i}`, [0.018, 0.014, 6.7], [0.35 + i * 0.72, 0.012, -3.5], materials.plasterShadow, { collision: 'none', occlude: false, castShadow: false });

  // Arch openings between living bays remain passable; bedroom, storage and kitchen openings receive doors.
  addDoor('front-door', -1, 'z', 1.1);
  addDoor('bedroom-door', -1, 'z', 1.1);
  addDoor('storage-door', 1, 'z', 1.1);
  addDoor('kitchen-door', -1, 'z', 1.1);
  addDoor('side-gate', -1, 'z', 1.18, frontYard);

  // Front door peephole/gap is a real narrow cut-through at the authored target.
  const gap = makeTarget('door-gap');
  const gapTrim = materials.woodLight;
  box(gap, 'door-gap-frame:left', [0.025, 0.42, 0.035], [-0.075, 0, 0], gapTrim, { collision: 'none' });
  box(gap, 'door-gap-frame:right', [0.025, 0.42, 0.035], [0.075, 0, 0], gapTrim, { collision: 'none' });
  box(gap, 'door-gap-frame:top', [0.17, 0.025, 0.035], [0, 0.21, 0], gapTrim, { collision: 'none' });
  box(gap, 'door-gap-frame:bottom', [0.17, 0.025, 0.035], [0, -0.21, 0], gapTrim, { collision: 'none' });

  // Main roof: paired low-pitch tile planes, visible over the porch and courtyard approach.
  const roof = new THREE.Group(); roof.name = 'tiled-roof'; scene.add(roof);
  const gableMaterial = mat(0xb99a64, 0.96, THREE.DoubleSide);
  function addGableEnd(name: string, z: number) {
    const shape = new THREE.Shape();
    shape.moveTo(-6, 2.62); shape.lineTo(0, 4.02); shape.lineTo(6, 2.62); shape.closePath();
    const vents = [-2.4, 2.4].map(x => ({ x, y: 3.24, w: 0.42, h: 0.2 }));
    for (const vent of vents) {
      const hole = new THREE.Path();
      hole.moveTo(vent.x - vent.w / 2, vent.y - vent.h / 2);
      hole.lineTo(vent.x + vent.w / 2, vent.y - vent.h / 2);
      hole.lineTo(vent.x + vent.w / 2, vent.y + vent.h / 2);
      hole.lineTo(vent.x - vent.w / 2, vent.y + vent.h / 2);
      hole.closePath(); shape.holes.push(hole);
    }
    const panel = new THREE.Mesh(new THREE.ShapeGeometry(shape), gableMaterial);
    addMesh(roof, panel, name, [0, 0, z], { collision: 'none' });
    for (const vent of vents) {
      const faceZ = z > 0 ? z - 0.045 : z + 0.045;
      for (let slat = 0; slat < 3; slat++) {
        box(roof, `${name}:louver:${vent.x}:${slat}`, [vent.w - 0.055, 0.026, 0.055],
          [vent.x, vent.y + (slat - 1) * 0.068, faceZ], materials.woodMid, { collision: 'none' });
      }
      for (const dy of [-vent.h / 2 - 0.035, vent.h / 2 + 0.035]) {
        box(roof, `${name}:vent-frame:${vent.x}:${dy}`, [vent.w + 0.1, 0.045, 0.06],
          [vent.x, vent.y + dy, faceZ], materials.wood, { collision: 'none' });
      }
    }
  }
  addGableEnd('front-gable-infill', 6.91);
  addGableEnd('rear-gable-infill', -6.91);
  for (const side of [-1, 1] as const) {
    const panel = box(roof, `roof-slope:${side}`, [6.8, 0.18, 14.8], [side * 3.35, 3.37, 0], materials.tileDark, { collision: 'none' });
    panel.rotation.z = side < 0 ? 0.185 : -0.185;
    for (let row = 0; row < 9; row++) {
      const x = side * (0.45 + row * 0.71);
      const seam = box(roof, `roof-course:${side}:${row}`, [0.052, 0.08, 14.72], [x, 3.56 - row * 0.145, 0], row % 2 ? materials.tile : materials.tileLight, { collision: 'none' });
      seam.rotation.z = side < 0 ? 0.185 : -0.185;
    }
    for (let col = 0; col < 15; col++) {
      const z = -6.9 + col * 0.98;
      const strip = box(roof, `roof-tile-end:${side}:${col}`, [6.72, 0.032, 0.024], [side * 3.35, 3.34, z], materials.tile, { collision: 'none', castShadow: false });
      strip.rotation.z = side < 0 ? 0.185 : -0.185;
    }
  }
  cylinder(roof, 'roof-ridge-cap', 0.16, 0.16, 15.1, [0, 4.02, 0], materials.tileLight, 9, { collision: 'none' }).rotation.x = Math.PI / 2;
  for (const z of [-6.8, 6.8]) {
    box(roof, `gable:${z}`, [0.22, 1.35, 0.22], [0, 3.1, z], materials.wood, { collision: 'none' });
    for (const side of [-1, 1]) {
      const bar = box(roof, `gable-rafter:${z}:${side}`, [6.4, 0.11, 0.12], [side * 3.15, 3.37, z], materials.woodMid, { collision: 'none' });
      bar.rotation.z = side < 0 ? 0.185 : -0.185;
    }
  }

  // Raised porch, steps, tiled path and outdoor ground make a real approach to the front door.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(25, 24), mat(0x4b4738, 1, THREE.DoubleSide));
  ground.name = 'courtyard-earth'; ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.13, 11); ground.receiveShadow = true;
  frontYard.add(ground); registerOccluder(ground);
  floor(frontYard, 'porch-floor', 6.3, 2.55, 0, 8.28, materials.tileDark);
  box(frontYard, 'porch-step:upper', [4.2, 0.18, 0.5], [0, -0.04, 9.6], materials.stone, { collision: 'static' });
  box(frontYard, 'porch-step:lower', [3.4, 0.18, 0.5], [0, -0.13, 10.08], materials.stone, { collision: 'static' });
  const porchRoof = box(frontYard, 'porch-roof-panel', [7.2, 0.16, 2.7], [0, 2.86, 8.35], materials.tileDark, { collision: 'none' });
  porchRoof.rotation.x = -0.08;
  for (const x of [-3.3, 3.3]) {
    box(frontYard, `porch-post:${x}`, [0.17, 2.8, 0.17], [x, 1.35, 8.35], materials.wood, { collision: 'static' });
    box(frontYard, `porch-bracket:${x}`, [0.6, 0.12, 0.14], [x + (x < 0 ? 0.25 : -0.25), 2.6, 8.35], materials.woodMid, { collision: 'none' });
  }
  // Worn stone pads lead from the porch into the courtyard and remain clear of the side path.
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 0.25 : -0.25) + ((i % 3) - 1) * 0.08;
    const z = 10.65 + i * 0.63;
    const pad = box(frontYard, `courtyard-stepping-stone:${i}`, [0.92, 0.08, 0.48], [x, -0.02, z], i % 2 ? materials.stone : materials.plasterShadow, { collision: 'static' });
    pad.rotation.y = i % 2 ? 0.05 : -0.04;
  }
  for (const [x, z] of [[-4.8, 9.2], [4.8, 9.8], [-5.1, 12.1], [5.2, 12.4]] as const) {
    const pot = cylinder(frontYard, `porch-pot:${x}:${z}`, 0.31, 0.25, 0.56, [x, 0.22, z], materials.ceramicGreen, 9, { collision: 'static' });
    cylinder(frontYard, `porch-pot-rim:${x}:${z}`, 0.33, 0.3, 0.08, [x, 0.49, z], materials.ceramic, 9, { collision: 'none' });
    for (let j = 0; j < 3; j++) {
      const leaf = cylinder(frontYard, `pot-leaf:${x}:${z}:${j}`, 0.018, 0.045, 0.72, [x + (j - 1) * 0.14, 0.9, z + (j % 2) * 0.1], materials.ceramicGreen, 5, { collision: 'none' });
      leaf.rotation.z = (j - 1) * 0.32;
    }
    void pot;
  }

  // Louver frames close the wall apertures without glass planes that would block the beam.
  addWindow('window', -1);
  addWindow('kitchen-window', 1);
  addScenicLouver('living-west-louver', [-5.85, 1.45, 3.5]);
  addScenicLouver('living-east-louver', [5.85, 1.45, 3.5]);

  // Anchored room switches and the five independent, weak household practical lights.
  makeSwitch('living-switch'); makeSwitch('bedroom-switch'); makeSwitch('storage-switch');
  makeSwitch('kitchen-switch'); makeSwitch('porch-switch');
  makeLamp('living-light', [0, 2.34, 4.35]);
  makeLamp('bedroom-light', [-3, 2.35, -3.2]);
  makeLamp('storage-light', [3, 2.35, -3.2]);
  makeLamp('kitchen-light', [3.5, 2.32, -9.3]);
  makeLamp('porch-light', [0, 2.64, 8.3], frontYard);

  // Living-room furniture: a low tea table and a usable chair, with supports and ceramic props.
  const tea = makeTarget('tea-table');
  box(tea, 'tea-table:top', [1.55, 0.14, 0.92], [0, 0, 0], materials.woodMid, { collision: 'static' });
  for (const x of [-0.61, 0.61]) for (const z of [-0.31, 0.31]) box(tea, `tea-table:leg:${x}:${z}`, [0.12, 0.58, 0.12], [x, -0.36, z], materials.wood, { collision: 'static' });
  for (const z of [-0.39, 0.39]) box(tea, `tea-table:apron:z:${z}`, [1.34, 0.18, 0.08], [0, -0.16, z], materials.wood, { collision: 'static' });
  for (const x of [-0.69, 0.69]) box(tea, `tea-table:apron:x:${x}`, [0.08, 0.18, 0.68], [x, -0.16, 0], materials.wood, { collision: 'static' });
  box(tea, 'tea-table:lower-stretcher', [1.18, 0.055, 0.07], [0, -0.54, 0], materials.woodMid, { collision: 'static' });
  box(tea, 'tea-tray', [0.74, 0.04, 0.58], [-0.13, 0.1, 0], materials.darkWood, { collision: 'none' });
  for (const x of [-0.5, 0.24]) box(tea, `tea-tray:rim:x:${x}`, [0.018, 0.035, 0.58], [x, 0.1375, 0], materials.woodLight, { collision: 'none' });
  for (const z of [-0.28, 0.28]) box(tea, `tea-tray:rim:z:${z}`, [0.74, 0.035, 0.018], [-0.13, 0.1375, z], materials.woodLight, { collision: 'none' });
  const teapotBody = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, -0.11), new THREE.Vector2(0.09, -0.11), new THREE.Vector2(0.125, -0.085),
    new THREE.Vector2(0.14, -0.02), new THREE.Vector2(0.132, 0.065), new THREE.Vector2(0.13, 0.105),
    new THREE.Vector2(0.105, 0.105), new THREE.Vector2(0.095, 0.075), new THREE.Vector2(0.08, -0.055), new THREE.Vector2(0, -0.055),
  ], 12), materials.ceramic);
  addMesh(tea, teapotBody, 'teapot:body', [-0.2, 0.22, 0], { collision: 'none' });
  cylinder(tea, 'teapot:lid', 0.09, 0.09, 0.016, [-0.2, 0.338, 0], materials.ceramicBlue, 12, { collision: 'none' });
  sphere(tea, 'teapot:lid-knob', 0.027, [-0.2, 0.365, 0], materials.ceramic, { collision: 'none' });
  cylinder(tea, 'teapot:spout', 0.035, 0.055, 0.19, [-0.37, 0.26, 0], materials.ceramic, 8, { collision: 'none' }).rotation.z = Math.PI / 2;
  const spoutTip = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 5, 12), materials.ceramicBlue);
  addMesh(tea, spoutTip, 'teapot:spout-rim', [-0.465, 0.26, 0], { collision: 'none' }); spoutTip.rotation.y = Math.PI / 2;
  const spoutOpening = new THREE.Mesh(new THREE.CircleGeometry(0.027, 10), materials.darkWood);
  addMesh(tea, spoutOpening, 'teapot:spout-opening', [-0.466, 0.26, 0], { collision: 'none' }); spoutOpening.rotation.y = Math.PI / 2;
  const teapotHandle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.013, 6, 16), materials.ceramicBlue);
  addMesh(tea, teapotHandle, 'teapot:handle', [-0.025, 0.22, 0], { collision: 'none' });
  teapotHandle.rotation.z = 0.08;
  function addTeaCup(x: number, z: number) {
    const id = `tea-cup:${x}:${z}`;
    const cup = new THREE.Group(); cup.name = id; cup.position.set(x, 0.12, z); tea.add(cup);
    const body = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0, 0.004), new THREE.Vector2(0.023, 0.004), new THREE.Vector2(0.029, 0.009),
      new THREE.Vector2(0.034, 0.026), new THREE.Vector2(0.036, 0.045), new THREE.Vector2(0.04, 0.05),
      new THREE.Vector2(0.038, 0.056), new THREE.Vector2(0.032, 0.056), new THREE.Vector2(0.03, 0.048),
      new THREE.Vector2(0.026, 0.03), new THREE.Vector2(0.02, 0.014), new THREE.Vector2(0, 0.014),
    ], 10), materials.ceramicBlue);
    addMesh(cup, body, `${id}:body`, [0, 0, 0], { collision: 'none' });
    cylinder(cup, `${id}:saucer`, 0.05, 0.055, 0.01, [0, 0, 0], materials.ceramic, 12, { collision: 'none' });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 5, 12), materials.ceramic);
    addMesh(cup, rim, `${id}:rim`, [0, 0.053, 0], { collision: 'none' }); rim.rotation.x = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 5, 10), materials.ceramicBlue);
    addMesh(cup, handle, `${id}:handle`, [0.041, 0.034, 0], { collision: 'none' }); handle.rotation.y = Math.PI / 2;
  }
  addTeaCup(-0.02, 0.08); addTeaCup(0.14, -0.09);
  const teaRing = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.045, 24), materials.woodLight);
  addMesh(tea, teaRing, 'tea-table:old-water-ring', [0.13, 0.121, 0.12], { collision: 'none', occlude: false, castShadow: false });
  teaRing.rotation.x = -Math.PI / 2; teaRing.visible = false;

  const chair = makeTarget('chair');
  const chairPivot = new THREE.Vector3(2.70, 0.80, 3.45);
  const chairReadpoint = new THREE.Vector3(0.32, 0.57, 0.24);
  const chairSeat = box(chair, 'chair:seat', [0.58, 0.14, 0.56], [0.38, -0.22, 0], materials.woodMid, { collision: 'dynamic' });
  for (const x of [0.16, 0.6]) for (const z of [-0.19, 0.19]) box(chair, `chair:leg:${x}:${z}`, [0.08, 0.54, 0.08], [x, -0.53, z], materials.wood, { collision: 'dynamic' });
  for (const z of [-0.19, 0.19]) box(chair, `chair:seat-rail:z:${z}`, [0.52, 0.055, 0.055], [0.38, -0.39, z], materials.woodMid, { collision: 'dynamic' });
  for (const x of [0.16, 0.6]) box(chair, `chair:seat-rail:x:${x}`, [0.055, 0.055, 0.34], [x, -0.39, 0], materials.woodMid, { collision: 'dynamic' });
  for (const z of [-0.265, 0.265]) box(chair, `chair:seat-edge:${z}`, [0.52, 0.018, 0.018], [0.38, -0.141, z], materials.woodLight, { collision: 'none' });
  box(chair, 'chair:back', [0.12, 0.74, 0.57], [0.7, 0.22, 0], materials.woodMid, { collision: 'dynamic' });
  for (const z of [-0.19, 0.19]) box(chair, `chair:back-slat:${z}`, [0.08, 0.65, 0.07], [0.7, 0.24, z], materials.woodLight, { collision: 'none' });
  for (const child of chair.children) child.position.sub(new THREE.Vector3(0.38, 0, 0)).sub(chairReadpoint);

  // Family altar: dark timber, a raised tablet, framed photo, fruit and a separate incense target.
  const altar = makeTarget('altar');
  box(altar, 'altar:top', [1.62, 0.14, 0.62], [0, -0.24, 0], materials.wood, { collision: 'static' });
  for (const x of [-0.66, 0.66]) for (const z of [-0.22, 0.22]) box(altar, `altar:leg:${x}:${z}`, [0.12, 0.90, 0.12], [x, -0.70, z], materials.wood, { collision: 'static' });
  box(altar, 'altar:front-apron', [1.38, 0.22, 0.1], [0, -0.39, 0.3], materials.woodMid, { collision: 'none' });
  box(altar, 'altar:ancestor-tablet', [0.52, 0.62, 0.09], [0, 0.14, -0.22], materials.darkWood, { collision: 'none' });
  box(altar, 'altar:tablet-inlay', [0.32, 0.34, 0.018], [0, 0.15, -0.16], materials.brass, { collision: 'none' });
  for (const x of [-0.65, -0.40]) {
    sphere(altar, `altar:fruit:${x}`, 0.11, [x, -0.06, -0.18], x < -0.5 ? materials.ceramicGreen : materials.redCloth, { collision: 'none' });
  }

  const incense = makeTarget('incense');
  cylinder(incense, 'incense-burner:foot', 0.16, 0.19, 0.09, [0, -0.18, 0], materials.ceramicGreen, 9, { collision: 'none' });
  cylinder(incense, 'incense-burner:bowl', 0.18, 0.11, 0.17, [0, -0.045, 0], materials.ceramic, 9, { collision: 'none' });
  cylinder(incense, 'incense-burner:rim', 0.21, 0.18, 0.04, [0, 0.055, 0], materials.brass, 9, { collision: 'none' });
  for (let i = 0; i < 3; i++) {
    const stick = cylinder(incense, `incense-stick:${i}`, 0.012, 0.012, 0.53, [-0.06 + i * 0.06, 0.31, 0.01], materials.darkWood, 5, { collision: 'none' });
    stick.rotation.z = (i - 1) * 0.08;
  }

  // Low cabinet, visible shelves and a sliding drawer whose target/collider move together.
  const cabinet = makeTarget('cabinet');
  box(cabinet, 'cabinet:body', [1.32, 1.28, 0.72], [0, -0.08, 0], materials.woodMid, { collision: 'static' });
  box(cabinet, 'cabinet:top', [1.52, 0.13, 0.86], [0, 0.66, 0], materials.wood, { collision: 'static' });
  box(cabinet, 'cabinet:recess', [0.94, 0.78, 0.035], [0, -0.11, 0.38], materials.darkWood, { collision: 'none' });
  for (const y of [-0.42, -0.02, 0.35]) box(cabinet, `cabinet:shelf:${y}`, [1.02, 0.06, 0.53], [0, y, 0.18], materials.wood, { collision: 'none' });
  for (const x of [-0.29, 0.02, 0.31]) {
    const jar = cylinder(cabinet, `cabinet:jar:${x}`, 0.095, 0.11, 0.27, [x, 0.48, 0.2], materials.ceramicGreen, 8, { collision: 'none' });
    cylinder(cabinet, `cabinet:jar-lid:${x}`, 0.08, 0.07, 0.06, [x, 0.645, 0.2], materials.ceramic, 8, { collision: 'none' });
    void jar;
  }
  for (const x of [-0.47, 0.47]) {
    const pivot = new THREE.Group(); pivot.name = `cabinet-hinge:${x}`; pivot.position.set(x, 0.02, 0.38); cabinet.add(pivot);
    const doorPanel = box(pivot, `cabinet-door:${x}`, [0.46, 0.82, 0.075], [x < 0 ? 0.23 : -0.23, 0, 0], materials.woodLight, { collision: 'dynamic' });
    box(pivot, `cabinet-door-rail:${x}`, [0.36, 0.055, 0.025], [x < 0 ? 0.23 : -0.23, -0.29, -0.045], materials.wood, { collision: 'none' });
    pivot.userData.motionSign = x < 0 ? -1 : 1;
    cabinet.userData.cabinetDoors ??= [];
    (cabinet.userData.cabinetDoors as THREE.Group[]).push(pivot);
    void doorPanel;
  }

  // One chipped cup lives on the cabinet shelf and moves as the same mesh when the player offers it.
  const chippedCup = new THREE.Group(); chippedCup.name = 'chipped-cup-prop';
  chippedCup.userData.itemId = 'chipped-cup'; chippedCup.userData.propId = 'cup';
  chippedCup.position.set(5.12, 0.6, 1.68); scene.add(chippedCup);
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.078, 10, 1, true), materials.ceramic);
  addMesh(chippedCup, cupBody, 'chipped-cup:ceramic-body', [0, 0.043, 0], { collision: 'none' });
  cylinder(chippedCup, 'chipped-cup:base', 0.036, 0.036, 0.012, [0, 0.006, 0], materials.ceramic, 10, { collision: 'none' });
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.006, 5, 10, Math.PI * 1.62), materials.ceramicBlue);
  addMesh(chippedCup, cupRim, 'chipped-cup:chipped-rim', [0, 0.084, 0], { collision: 'none' }); cupRim.rotation.x = Math.PI / 2;
  const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 5, 10), materials.ceramic);
  addMesh(chippedCup, cupHandle, 'chipped-cup:handle', [0.047, 0.044, 0], { collision: 'none' }); cupHandle.rotation.y = Math.PI / 2;

  const drawerRoot = makeTarget('drawer');
  const drawerBody = new THREE.Group(); drawerBody.name = 'drawer-cabinet-body'; drawerBody.position.set(-4.3, 0.75, -3.5); shell.add(drawerBody);
  box(drawerBody, 'drawer-cabinet:top', [1.18, 0.12, 0.75], [0, 0.36, 0], materials.wood, { collision: 'none' });
  box(drawerBody, 'drawer-cabinet:left', [0.12, 0.75, 0.68], [-0.53, -0.04, 0], materials.woodMid, { collision: 'none' });
  box(drawerBody, 'drawer-cabinet:right', [0.12, 0.75, 0.68], [0.53, -0.04, 0], materials.woodMid, { collision: 'none' });
  box(drawerBody, 'drawer-cabinet:back', [1.0, 0.72, 0.1], [0, -0.04, -0.28], materials.woodMid, { collision: 'none' });
  box(drawerBody, 'drawer-cabinet:lower-shelf', [1.05, 0.12, 0.68], [0, -0.36, 0], materials.wood, { collision: 'none' });
  drawerRoot.position.z = -3.5;
  const drawerMotion = new THREE.Group(); drawerMotion.name = 'drawer-motion'; drawerRoot.add(drawerMotion);
  box(drawerMotion, 'drawer-tray:bottom', [0.92, 0.08, 0.56], [0, -0.06, 0.17], materials.woodMid, { collision: 'none' });
  box(drawerMotion, 'drawer-tray:left', [0.08, 0.22, 0.54], [-0.42, 0.02, 0.17], materials.woodMid, { collision: 'none' });
  box(drawerMotion, 'drawer-tray:right', [0.08, 0.22, 0.54], [0.42, 0.02, 0.17], materials.woodMid, { collision: 'none' });
  box(drawerMotion, 'drawer-panel', [0.98, 0.3, 0.09], [0, 0, 0.46], materials.woodLight, { collision: 'none' });
  sphere(drawerMotion, 'drawer-pull', 0.045, [0, 0, 0.515], materials.brass, { collision: 'none' });
  drawerRigs.push({ group: drawerRoot, panel: drawerMotion, targetZ: -3.5, open: 0 });

  // Bedroom: a normal bed with a raised mattress, folded blanket and supported photo frame.
  const bed = makeTarget('bed');
  box(bed, 'bed:frame', [1.92, 0.18, 2.34], [0, -0.19, 0], materials.wood, { collision: 'static' });
  box(bed, 'bed:mattress', [1.78, 0.3, 2.2], [0, 0.03, 0], materials.cloth, { collision: 'static' });
  box(bed, 'bed:blanket', [1.76, 0.14, 1.24], [0, 0.24, 0.4], materials.redCloth, { collision: 'none' });
  box(bed, 'bed:pillow', [0.72, 0.2, 0.52], [0, 0.27, -0.72], materials.paper, { collision: 'none' });
  for (const x of [-0.82, 0.82]) for (const z of [-1, 1]) box(bed, `bed:leg:${x}:${z}`, [0.13, 0.45, 0.13], [x, -0.43, z], materials.woodMid, { collision: 'static' });

  const photo = makeTarget('family-photo');
  box(photo, 'photo:stand-base', [0.65, 0.07, 0.22], [0, -0.14, 0.06], materials.woodMid, { collision: 'none' });
  box(photo, 'photo:frame', [0.58, 0.68, 0.08], [0, 0.25, 0], materials.wood, { collision: 'none' });
  box(photo, 'photo:picture-ground', [0.44, 0.53, 0.018], [0, 0.25, 0.049], materials.paper, { collision: 'none' });
  const houseShape = new THREE.Shape();
  houseShape.moveTo(-0.1, -0.08); houseShape.lineTo(-0.1, 0.03); houseShape.lineTo(0, 0.13);
  houseShape.lineTo(0.1, 0.03); houseShape.lineTo(0.1, -0.08); houseShape.closePath();
  const houseSilhouette = new THREE.Mesh(new THREE.ShapeGeometry(houseShape), materials.woodMid);
  addMesh(photo, houseSilhouette, 'photo:old-house-silhouette', [0, 0.15, 0.066], { collision: 'none' });
  for (const [x, color] of [[-0.11, materials.redCloth], [0.1, materials.shirt]] as const) {
    sphere(photo, `photo:person-head:${x}`, 0.065, [x, 0.34, 0.065], materials.skin, { collision: 'none' });
    box(photo, `photo:person-body:${x}`, [0.13, 0.2, 0.02], [x, 0.17, 0.07], color, { collision: 'none' });
  }
  const photoBurnedEdge = box(photo, 'family-photo:burned-edge', [0.09, 0.5, 0.022], [0.205, 0.25, 0.068], materials.darkWood, { collision: 'none' });
  photoBurnedEdge.visible = false;
  syncOccluder(photoBurnedEdge);

  // Real wall clock at 02:00, with raised hands and a worn wood ring.
  const clock = makeTarget('clock');
  const clockFace = new THREE.Group(); clockFace.name = 'clock-face'; clockFace.rotation.y = Math.PI; clock.add(clockFace);
  cylinder(clockFace, 'clock:wood-case', 0.34, 0.34, 0.1, [0, 0, 0], materials.wood, 16, { collision: 'none' }).rotation.x = Math.PI / 2;
  cylinder(clockFace, 'clock:ivory-face', 0.28, 0.28, 0.025, [0, 0, 0.055], materials.paper, 16, { collision: 'none' }).rotation.x = Math.PI / 2;
  // Hands lie in the face's XY plane; 12:00 minute hand and 2:00 hour hand.
  box(clockFace, 'clock:minute-hand', [0.024, 0.2, 0.025], [0, 0.105, 0.078], materials.darkWood, { collision: 'none' });
  const hourHand = box(clockFace, 'clock:hour-hand', [0.032, 0.145, 0.028], [0, 0.07, 0.084], materials.wood, { collision: 'none' });
  hourHand.rotation.z = -Math.PI / 6;
  sphere(clockFace, 'clock:center-pin', 0.035, [0, 0, 0.105], materials.brass, { collision: 'none' });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    cylinder(clockFace, `clock:index:${i}`, 0.012, 0.012, 0.024,
      [Math.sin(angle) * 0.225, Math.cos(angle) * 0.225, 0.08], materials.darkWood, 5, { collision: 'none' }).rotation.x = Math.PI / 2;
  }

  // Paper is modeled as a supported, slightly curled sheet with visible ink strokes, not a label cube.
  function paperTarget(id: 'old-letter' | 'death-record', xInset = 0) {
    const paper = makeTarget(id);
    const sheet = box(paper, `${id}:sheet`, [0.72, 0.025, 0.94], [xInset, 0.03, 0], materials.paper, { collision: 'none' });
    sheet.rotation.y = -0.04;
    for (let row = 0; row < 6; row++) {
      const width = row % 3 === 0 ? 0.48 : 0.56;
      box(paper, `${id}:ink-line:${row}`, [width, 0.006, 0.012], [xInset - 0.03, 0.052, -0.29 + row * 0.1], materials.ink, { collision: 'none' });
    }
    box(paper, `${id}:red-stamp`, [0.16, 0.006, 0.12], [xInset + 0.19, 0.054, 0.31], materials.redCloth, { collision: 'none' });
    return paper;
  }
  paperTarget('old-letter');
  paperTarget('death-record', -0.34);

  // A small brass key rests on each physical surface and disappears only after the core records pickup.
  function keyModel(id: 'storage-key' | 'front-key', local: Vec3) {
    const key = makeTarget(id);
    const model = new THREE.Group(); model.name = `${id}:model`; model.position.set(...local); model.rotation.z = -0.18; key.add(model);
    cylinder(model, `${id}:ring`, 0.12, 0.12, 0.045, [0, 0, 0], materials.brass, 12, { collision: 'none' }).rotation.x = Math.PI / 2;
    box(model, `${id}:shaft`, [0.37, 0.055, 0.055], [0.22, 0, 0], materials.brass, { collision: 'none' });
    box(model, `${id}:tooth`, [0.06, 0.12, 0.055], [0.36, -0.035, 0], materials.brass, { collision: 'none' });
    box(model, `${id}:tag`, [0.12, 0.018, 0.17], [0.02, 0.04, 0.025], materials.redCloth, { collision: 'none' });
    return key;
  }
  keyModel('storage-key', [0.23, 0.2, 0.02]);
  keyModel('front-key', [0.26, 0.08, -0.14]);

  // Battery cells are real metal cylinders; updates only hide a cell recorded as taken this night.
  function battery(id: 'battery-living' | 'battery-bedroom' | 'battery-kitchen') {
    const cell = makeTarget(id);
    const body = cylinder(cell, `${id}:cell`, 0.07, 0.07, 0.38, [0, 0, 0], materials.metal, 10, { collision: 'none' });
    body.rotation.z = Math.PI / 2;
    cylinder(cell, `${id}:positive-cap`, 0.073, 0.073, 0.035, [0.205, 0, 0], materials.brass, 10, { collision: 'none' }).rotation.z = Math.PI / 2;
    cylinder(cell, `${id}:negative-cap`, 0.073, 0.073, 0.035, [-0.205, 0, 0], materials.darkWood, 10, { collision: 'none' }).rotation.z = Math.PI / 2;
    for (const x of [-0.08, 0.08]) box(cell, `${id}:band:${x}`, [0.025, 0.15, 0.15], [x, 0, 0], materials.brass, { collision: 'none' });
    return cell;
  }
  battery('battery-living'); battery('battery-bedroom'); battery('battery-kitchen');

  // Household landline and radio are built from knobs, handset, cradle, speaker grille and cord.
  const phone = makeTarget('telephone');
  box(phone, 'telephone:base', [0.38, 0.16, 0.26], [0, -0.08, 0], materials.darkWood, { collision: 'none' });
  box(phone, 'telephone:dial', [0.26, 0.045, 0.22], [0, 0.025, 0], materials.woodLight, { collision: 'none' });
  cylinder(phone, 'telephone:dial-ring', 0.09, 0.09, 0.018, [0, 0.052, 0], materials.brass, 12, { collision: 'none' }).rotation.x = Math.PI / 2;
  box(phone, 'telephone:cradle', [0.32, 0.07, 0.08], [0, 0.11, -0.02], materials.wood, { collision: 'none' });
  const handset = cylinder(phone, 'telephone:handset', 0.055, 0.055, 0.42, [0, 0.17, -0.02], materials.darkWood, 8, { collision: 'none' });
  handset.rotation.z = Math.PI / 2;
  for (const x of [-0.21, 0.21]) sphere(phone, `telephone:earpiece:${x}`, 0.07, [x, 0.17, -0.02], materials.woodMid, { collision: 'none' });
  const cordPoints = [new THREE.Vector3(0.1, 0.12, 0), new THREE.Vector3(0.17, 0.04, 0.04), new THREE.Vector3(0.13, -0.03, 0.08), new THREE.Vector3(0.16, -0.08, 0.08)];
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPoints), 12, 0.012, 5, false), materials.darkWood);
  cord.name = 'telephone:curled-cord'; phone.add(cord); registerOccluder(cord);

  const radio = makeTarget('radio');
  box(radio, 'radio:wood-cabinet', [0.72, 0.43, 0.34], [0, -0.13, 0], materials.wood, { collision: 'static' });
  box(radio, 'radio:cloth-speaker', [0.38, 0.24, 0.025], [-0.13, -0.12, 0.184], materials.clothDark, { collision: 'none' });
  for (let i = 0; i < 7; i++) box(radio, `radio:speaker-line:${i}`, [0.015, 0.21, 0.012], [-0.29 + i * 0.052, -0.12, 0.204], materials.woodLight, { collision: 'none' });
  let radioTuningKnob: THREE.Mesh | undefined;
  for (const x of [0.2, 0.3]) {
    const knob = cylinder(radio, `radio:knob:${x}`, 0.055, 0.055, 0.05, [x, -0.12, 0.21], materials.brass, 8, { collision: 'none' });
    knob.rotation.x = Math.PI / 2; radioTuningKnob ??= knob;
  }
  box(radio, 'radio:dial-window', [0.33, 0.06, 0.02], [-0.13, 0.08, 0.184], materials.glassDark, { collision: 'none' });
  const radioIndicatorMaterial = new THREE.MeshStandardMaterial({ color: 0x492916, emissive: 0x160800, emissiveIntensity: 0.12, roughness: 0.55 });
  sphere(radio, 'radio:indicator-lamp', 0.028, [0.07, 0.1, 0.205], radioIndicatorMaterial, { collision: 'none' });
  const radioIndicatorLight = new THREE.PointLight(0xff8e3c, 0, 0.8, 2);
  radioIndicatorLight.name = 'radio:indicator-light'; radioIndicatorLight.position.set(0.07, 0.1, 0.24); radio.add(radioIndicatorLight);

  // Kitchen table and utensils support the radio, water bowl and death record.
  const kitchenTable = new THREE.Group(); kitchenTable.name = 'kitchen-worktable'; kitchenTable.position.set(3.55, 0.79, -9.5); shell.add(kitchenTable);
  box(kitchenTable, 'kitchen-worktable:top', [2.2, 0.14, 0.78], [0, 0, 0], materials.woodMid, { collision: 'static' });
  for (const x of [-0.92, 0.92]) for (const z of [-0.28, 0.28]) box(kitchenTable, `kitchen-worktable:leg:${x}:${z}`, [0.1, 0.8, 0.1], [x, -0.43, z], materials.wood, { collision: 'static' });
  // Hanging pan, ladle and cloth give the back room a domestic kitchen silhouette.
  cylinder(shell, 'kitchen:pan-body', 0.27, 0.23, 0.12, [2.0, 1.66, -11.65], materials.metal, 10, { collision: 'none' }).rotation.x = Math.PI / 2;
  rod(shell, 'kitchen:pan-handle', new THREE.Vector3(2.15, 1.68, -11.65), new THREE.Vector3(2.62, 1.68, -11.65), 0.035, materials.wood);
  cylinder(shell, 'kitchen:water-kettle', 0.2, 0.2, 0.36, [2.0, 0.33, -8.2], materials.metal, 9, { collision: 'none' });
  cylinder(shell, 'kitchen:kettle-lid', 0.12, 0.12, 0.055, [2.0, 0.54, -8.2], materials.brass, 8, { collision: 'none' });
  box(shell, 'kitchen:hanging-cloth', [0.56, 0.68, 0.035], [5.6, 1.55, -8.1], materials.redCloth, { collision: 'none' });
  const fan = new THREE.Group(); fan.name = 'kitchen-fan'; fan.position.set(3.55, 2.4, -9.2); shell.add(fan);
  cylinder(fan, 'fan:hub', 0.16, 0.12, 0.22, [0, 0, 0], materials.metal, 9, { collision: 'none' });
  const fanBlades = new THREE.Group(); fanBlades.name = 'fan-blades'; fan.add(fanBlades);
  for (let i = 0; i < 3; i++) {
    const blade = box(fanBlades, `fan:blade:${i}`, [0.16, 0.045, 0.78], [0, 0, -0.48], materials.woodMid, { collision: 'none' });
    blade.rotation.y = (i * Math.PI * 2) / 3;
    const assembly = new THREE.Group(); assembly.position.set(0, 0, 0); assembly.add(blade);
    fanBlades.add(assembly);
  }
  movingFans.push(fanBlades);

  // Small table under the water bowl; the bowl is a ceramic object with a real water surface.
  const water = makeTarget('water-bowl');
  cylinder(water, 'water-bowl:foot', 0.095, 0.11, 0.06, [0, -0.15, 0], materials.ceramicBlue, 10, { collision: 'none' });
  const bowlBody = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, -0.12), new THREE.Vector2(0.075, -0.12), new THREE.Vector2(0.105, -0.09),
    new THREE.Vector2(0.145, -0.02), new THREE.Vector2(0.15, 0.035), new THREE.Vector2(0.14, 0.06),
    new THREE.Vector2(0.125, 0.045), new THREE.Vector2(0.12, 0.005), new THREE.Vector2(0.09, -0.06), new THREE.Vector2(0, -0.06),
  ], 12), materials.ceramic);
  addMesh(water, bowlBody, 'water-bowl:ceramic', [0, 0, 0], { collision: 'none' });
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.009, 5, 16), materials.ceramicBlue);
  addMesh(water, bowlRim, 'water-bowl:rim', [0, 0.052, 0], { collision: 'none' }); bowlRim.rotation.x = Math.PI / 2;
  const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(0.115, 16), waterMat);
  waterSurface.name = 'water-bowl:surface'; waterSurface.rotation.x = -Math.PI / 2; waterSurface.position.set(0, 0.03, 0); water.add(waterSurface);

  // Target supports for the bedroom/tea objects; key and paper sit on nearby shelves at the exact anchors.
  const phoneStand = box(shell, 'telephone:wall-table', [0.76, 0.13, 0.48], [-4.4, 0.72, 2.2], materials.wood, { collision: 'static' }); void phoneStand;
  const letterShelf = box(shell, 'storage:letter-shelf', [1.25, 0.12, 0.72], [4.35, 0.82, -3.5], materials.wood, { collision: 'none' }); void letterShelf;
  box(shell, 'bedroom:photo-stand', [0.84, 0.14, 0.42], [-3, 0.62, -4], materials.wood, { collision: 'none' });
  const waterStand = box(shell, 'kitchen:water-stand', [0.7, 0.1, 0.68], [3.5, 0.67, -10], materials.wood, { collision: 'none' }); void waterStand;

  // Target handles and small utility objects sit on the actual wall/porch rather than floating prompts.
  const courtyardTarget = makeTarget('courtyard');
  for (const x of [-0.23, 0.23]) {
    const slipper = box(courtyardTarget, `slipper:${x}`, [0.22, 0.07, 0.42], [x, -0.92, 0], materials.darkWood, { collision: 'none' });
    slipper.rotation.y = x < 0 ? -0.15 : 0.12;
    box(courtyardTarget, `slipper-strap:${x}`, [0.05, 0.08, 0.16], [x, -0.87, 0.02], materials.woodLight, { collision: 'none' });
  }

  // A narrow, walled side route reaches the hinged gate without closing the porch approach.
  floor(frontYard, 'side-route-floor', 2.15, 19, 7.25, -2.5, materials.stone);
  wallZ(frontYard, 'side-route:gate-fence:left', 7, 6.18, 6.3, 0, 1.25, materials.woodMid);
  wallZ(frontYard, 'side-route:gate-fence:right', 7, 7.7, 8.32, 0, 1.25, materials.woodMid);
  wallX(frontYard, 'side-route:outer-rail', 8.32, -12, 7, 0, 1.25, materials.woodMid);
  // The house wall is the inner rail; the gate leaves a body-width route when opened.

  const figureModel = createUncleBayModel({ shirt: materials.shirt, skin: materials.skin, pants: materials.pants, darkWood: materials.darkWood });
  const figure = figureModel.group; figure.visible = false; scene.add(figure);
  const figureMeshes = new Set<THREE.Mesh>();
  figure.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true; mesh.receiveShadow = true;
    figureMeshes.add(mesh); opaqueMeshes.add(mesh); mesh.userData.opaqueOccluder = true;
    const at = occluders.indexOf(mesh); if (at >= 0) occluders.splice(at, 1);
  });
  const figureTorso = figureModel.torso, figureHead = figureModel.head;
  const figureHair = figureModel.hair, figureTrousers = figureModel.trousers;
  const figureLimbRig = figureModel.limbs;

  // Target meshes are grouped separately from gameplay state and never award/remove inventory themselves.
  const pickupIds: TargetId[] = ['battery-living', 'battery-bedroom', 'battery-kitchen', 'front-key', 'storage-key'];
  function syncOccluder(mesh: THREE.Mesh) {
    if (!mesh.userData.opaqueOccluder) return;
    let active = mesh.visible;
    for (let parent = mesh.parent; parent && active; parent = parent.parent) active = parent.visible;
    const index = occluders.indexOf(mesh);
    if (active && index < 0) occluders.push(mesh);
    else if (!active && index >= 0) occluders.splice(index, 1);
  }

  function setOpaqueMeshVisible(mesh: THREE.Mesh, visible: boolean) {
    mesh.visible = visible;
    syncOccluder(mesh);
  }

  function setOpaqueGroupVisible(group: THREE.Object3D, visible: boolean) {
    if (group.visible === visible) return;
    group.visible = visible;
    group.traverse(child => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) syncOccluder(mesh);
    });
  }

  // Every room surface blocks the beam only where actual opaque geometry exists.
  scene.updateMatrixWorld(true);
  for (const mesh of staticCollisionMeshes) colliders.push(new THREE.Box3().setFromObject(mesh));
  for (let i = 0; i < dynamicCollisionMeshes.length; i++) {
    const mesh = dynamicCollisionMeshes[i];
    const bounds = dynamicCollisionBoxes[i].setFromObject(mesh);
    colliders.push(bounds);
  }
  for (const mesh of figureMeshes) {
    const idx = occluders.indexOf(mesh);
    if (idx >= 0) occluders.splice(idx, 1);
  }

  const figurePlaces: Record<string, Vec3> = {
    gap: [0.4, 0, 7.6], porch: [0, 0, 8.7], chair: [2.38, 0, 3],
    window: [-6.35, 0, -3], kitchen: [3.5, 0, -10], altar: [-5.35, 0, 5.1], courtyard: [0, 0, 11.4], hidden: [0, -4, 0],
  };

  function update(dt: number, context: WorldContext) {
    const state = context.state;
    const firstFrame = !worldUpdatedOnce;
    const step = Math.max(0, Number.isFinite(dt) ? dt : 0);
    const timeDelta = lastContextTime === undefined ? 0 : Math.max(0, context.time - lastContextTime);
    const presentationStep = Math.max(step, timeDelta);
    lastContextTime = context.time;

    const dawn = state.flags['ub-dawn'] === true;
    if (firstFrame) dawnBlend = dawn ? 1 : 0;
    else dawnBlend = THREE.MathUtils.clamp(dawnBlend + (dawn ? 1 : -1) * presentationStep / 8, 0, 1);
    ambient.intensity = THREE.MathUtils.lerp(1.4, 1.72, dawnBlend);
    moon.intensity = 0.55 * (1 - dawnBlend);
    dawnLight.intensity = 0.72 * dawnBlend;
    (scene.background as THREE.Color).copy(baseSky).lerp(dawnSky, dawnBlend);
    (scene.fog as THREE.Fog).color.copy(baseSky).lerp(dawnSky, dawnBlend);

    for (const rig of doorRigs) {
      const targetAngle = state.doors[rig.id]?.open ? rig.openSign * Math.PI / 2 : 0;
      rig.angle = firstFrame ? targetAngle : rig.angle + THREE.MathUtils.clamp(targetAngle - rig.angle, -step * 5.5, step * 5.5);
      rig.panel.rotation.y = rig.angle;
      const boltMat = (rig.lockedBolt as THREE.Mesh).material as THREE.MeshStandardMaterial;
      boltMat.color.set(state.doors[rig.id]?.locked ? 0x9d7742 : 0x594c38);
      boltMat.emissive?.set(state.doors[rig.id]?.locked ? 0x160c02 : 0x000000);
    }

    for (const [id, fixture] of lightFixtures) {
      const on = !!state.lights[id];
      fixture.light.intensity = on ? (id === 'porch-light' ? 15 : 10) : 0;
      (fixture.bulb.material as THREE.MeshStandardMaterial).emissive.copy(on ? litBulb.emissive : warmBulb.emissive);
      (fixture.bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? litBulb.emissiveIntensity : 0.14;
    }
    const radioOn = state.flags['ub-radio-on'] === true;
    radioIndicatorMaterial.emissive.set(radioOn ? 0xff8e3c : 0x160800);
    radioIndicatorMaterial.emissiveIntensity = radioOn ? 1.8 : 0.12;
    radioIndicatorLight.intensity = radioOn ? 0.55 : 0;
    if (radioTuningKnob) radioTuningKnob.rotation.z = radioOn ? 0.18 : 0;

    const drawerState = !!state.drawers.drawer;
    for (const rig of drawerRigs) {
      const desired = drawerState ? 0.42 : 0;
      rig.open = firstFrame ? desired : rig.open + THREE.MathUtils.clamp(desired - rig.open, -step * 1.8, step * 1.8);
      rig.group.position.z = rig.targetZ + rig.open;
      rig.panel.position.z = 0;
    }
    const cabinet = targetGroups.get('cabinet');
    const cabinetDoors = cabinet?.userData.cabinetDoors as THREE.Group[] | undefined;
    if (cabinetDoors) {
      for (const pivot of cabinetDoors) {
        const direction = Number(pivot.userData.motionSign) || 1;
        const desired = state.drawers.cabinet ? direction * 1.1 : 0;
        const current = Number(pivot.userData.angle) || 0;
        const next = firstFrame ? desired : current + THREE.MathUtils.clamp(desired - current, -step * 4, step * 4);
        pivot.userData.angle = next; pivot.rotation.y = next;
      }
    }
    const desiredChairAngle = state.flags['ub-chair-shifted'] ? Math.PI / 2 : 0;
    chairAngle = firstFrame ? desiredChairAngle : chairAngle + THREE.MathUtils.clamp(desiredChairAngle - chairAngle, -step * 2.8, step * 2.8);
    const chair = targetGroups.get('chair')!;
    chair.rotation.y = chairAngle;
    chair.position.copy(chairReadpoint).applyAxisAngle(new THREE.Vector3(0, 1, 0), chairAngle).add(chairPivot);

    for (const id of pickupIds) {
      const group = targetGroups.get(id);
      if (!group) continue;
      const collected = id.startsWith('battery-')
        ? state.flags[`picked:${state.night}:${id}`] === true
        : state.inventory.includes(id);
      setOpaqueGroupVisible(group, !collected);
    }

    const cupPlaced = state.flags['ub-cup-placed'] === true;
    const cupHeld = state.inventory.includes('chipped-cup');
    const cupPosition: Vec3 = cupPlaced ? [0.13, 0.77, 3.12] : [5.12, 0.6, 1.68];
    chippedCup.position.set(cupPosition[0], cupPosition[1], cupPosition[2]);
    setOpaqueGroupVisible(chippedCup, cupPlaced || (!cupHeld && !state.flags['ub-cup-found']));
    setOpaqueMeshVisible(teaRing, cupPlaced);

    const photo = targetGroups.get('family-photo')!;
    const photoHeld = state.inventory.includes('family-photo');
    const photoReturned = state.flags['ub-photo-returned'] === true && !photoHeld;
    if (photoReturned) photo.position.set(-4.965, 1.155, 5.95);
    else if (!state.flags['ub-photo-returned']) photo.position.set(...TARGET_ANCHORS['family-photo']);
    photo.rotation.y = photoReturned ? Math.PI : 0;
    setOpaqueMeshVisible(photoBurnedEdge, state.flags['ub-photo-inspected'] === true);
    setOpaqueGroupVisible(photo, !photoHeld);
    for (const id of ['old-letter', 'death-record'] as const) setOpaqueGroupVisible(targetGroups.get(id)!, true);

    const water = targetGroups.get('water-bowl')!;
    const waterHeld = state.inventory.includes('water-bowl');
    const waterOffered = state.flags['ub-water-offered'] === true && !waterHeld;
    if (waterOffered) water.position.set(-3.98, 1.16, 5.80);
    else if (!state.flags['ub-water-offered']) water.position.set(...TARGET_ANCHORS['water-bowl']);
    setOpaqueGroupVisible(water, !waterHeld);
    incense.position.set(-4.44, 1.16, 5.90);
    incense.scale.setScalar(0.8);

    const figureState = state.figure;
    const visible = !!figureState.visible && figureState.place !== 'hidden' && !state.flags['ub-dawn'];
    setOpaqueGroupVisible(figure, visible);
    if (visible) {
      const pose = figureState.pose ?? 'standing';
      figure.scale.set(1, 1, 1);
      figureTorso.position.set(0, pose === 'sitting' ? 0.38 : 1.15, 0);
      figureHead.position.set(0, pose === 'sitting' ? 0.84 : 1.66, 0);
      figureHair.position.set(0, pose === 'sitting' ? 0.93 : 1.75, -0.015);
      figureTrousers.position.set(0, pose === 'sitting' ? 0.19 : 0.63, 0);
      if (pose === 'sitting' && figureState.place === 'chair') {
        scene.updateMatrixWorld(true);
        const seat = chairSeat.getWorldPosition(new THREE.Vector3());
        figure.position.set(seat.x, seat.y + 0.07, seat.z);
        figure.rotation.y = chairAngle - Math.PI / 2;
      } else {
        const position = figureState.position ?? figurePlaces[figureState.place] ?? figurePlaces.hidden;
        figure.position.set(position[0], position[1], position[2]);
        figure.rotation.y = figureState.place === 'gap' ? Math.PI : (figure.position.x > 0 ? Math.PI / 2 : -Math.PI / 2);
      }
      for (const limb of figureLimbRig) {
        if (pose === 'sitting') {
          limb.arm.position.set(limb.side * 0.24, 0.36, 0.08); limb.arm.rotation.set(0, 0, limb.side * -0.18);
          limb.hand.position.set(limb.side * 0.25, 0.12, 0.18);
          const hip = new THREE.Vector3(limb.side * 0.12, 0.11, -0.03);
          const knee = new THREE.Vector3(limb.side * 0.12, 0.11, 0.47);
          const ankle = new THREE.Vector3(limb.side * 0.12, -0.57, 0.47);
          const up = new THREE.Vector3(0, 1, 0);
          const thigh = knee.clone().sub(hip);
          limb.leg.position.copy(hip).add(knee).multiplyScalar(0.5);
          limb.leg.quaternion.setFromUnitVectors(up, thigh.clone().normalize());
          limb.leg.scale.y = thigh.length() / 0.62;
          const shin = ankle.clone().sub(knee);
          limb.lowerLeg.visible = true; limb.lowerLeg.position.copy(knee).add(ankle).multiplyScalar(0.5);
          limb.lowerLeg.quaternion.setFromUnitVectors(up, shin.clone().normalize());
          limb.lowerLeg.scale.y = shin.length() / 0.54; syncOccluder(limb.lowerLeg);
          limb.shoe.position.set(limb.side * 0.12, -0.61, 0.525);
        } else {
          limb.arm.position.set(limb.side * 0.29, 1.17, 0); limb.arm.rotation.set(0, 0, pose === 'reaching' ? (limb.side < 0 ? -0.95 : 0.15) : limb.side * -0.12);
          limb.hand.position.set(limb.side * 0.34, 0.86, 0.01);
          limb.leg.position.set(limb.side * 0.12, 0.3, 0); limb.leg.rotation.set(0, 0, 0);
          limb.leg.scale.set(1, 1, 1);
          limb.lowerLeg.visible = false; limb.lowerLeg.rotation.set(0, 0, 0); limb.lowerLeg.scale.set(1, 1, 1); syncOccluder(limb.lowerLeg);
          limb.shoe.position.set(limb.side * 0.12, 0.04, 0.055);
        }
      }
    }
    for (let i = 0; i < movingFans.length; i++) movingFans[i].rotation.y = context.time * (i ? 0.8 : 0.38);

    scene.updateMatrixWorld(true);
    for (let i = 0; i < dynamicCollisionMeshes.length; i++) dynamicCollisionBoxes[i].setFromObject(dynamicCollisionMeshes[i]);
    worldUpdatedOnce = true;
  }

  function dispose() {
    const geometries = new Set<THREE.BufferGeometry>();
    const ownedMaterials = new Set<THREE.Material>();
    scene.traverse(object => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      geometries.add(mesh.geometry);
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) ownedMaterials.add(material);
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of ownedMaterials) material.dispose();
    colliders.length = 0; occluders.length = 0; targets.length = 0;
  }

  return { scene, spawn: { ...PLAYER_SPAWN, position: [...PLAYER_SPAWN.position] as Vec3 }, targets, colliders, occluders, update, dispose };
}

function mat(color: number, roughness: number, side?: THREE.Side) {
  return new THREE.MeshStandardMaterial(side === undefined ? { color, roughness } : { color, roughness, side });
}

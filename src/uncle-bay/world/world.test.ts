import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PLAYER_SPAWN, TARGET_ACTIONS, TARGET_ANCHORS, type GameWorld, type GameState, type WorldContext } from '../contracts';
import { createState } from '../core/state';
import { createWorld } from './index';

const targetIds = Object.keys(TARGET_ANCHORS);
const doorIds = ['front-door', 'bedroom-door', 'storage-door', 'kitchen-door', 'side-gate'] as const;

function context(): WorldContext {
  return { state: createState(), time: 0 };
}

function freezeDeep<T>(value: T): Readonly<T> {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) freezeDeep(child);
  }
  return value;
}

function updateMatrices(world: GameWorld) {
  world.scene.updateMatrixWorld(true);
}

function targetById(world: GameWorld, id: string) {
  const target = world.targets.find(candidate => candidate.id === id);
  expect(target, `missing target ${id}`).toBeDefined();
  return target!;
}

describe('Uncle Bay house world', () => {
  it('publishes the agreed spawn and a visible, anchored object for every contract target', () => {
    const world = createWorld();
    updateMatrices(world);

    expect(world.spawn).toEqual(PLAYER_SPAWN);
    expect(world.targets.map(target => target.id).sort()).toEqual([...targetIds].sort());
    for (const id of targetIds) {
      const target = targetById(world, id);
      const actual = target.object.getWorldPosition(new THREE.Vector3()).toArray();
      expect(actual).toEqual([...TARGET_ANCHORS[id as keyof typeof TARGET_ANCHORS]]);
      expect(target.position).toEqual([...TARGET_ANCHORS[id as keyof typeof TARGET_ANCHORS]]);
      expect(target.actions).toEqual(TARGET_ACTIONS[id as keyof typeof TARGET_ACTIONS]);
      expect(target.object.visible, `${id} target should be visible`).toBe(true);
      let visibleMesh = false;
      target.object.traverse(child => { if ((child as THREE.Mesh).isMesh && child.visible) visibleMesh = true; });
      expect(visibleMesh, `${id} must be attached to a real visible prop`).toBe(true);
    }
    world.dispose();
  });

  it('uses the full 12 m house width as three furnished living bays', () => {
    const world = createWorld();
    updateMatrices(world);
    const shell = world.scene.getObjectByName('house-shell');
    expect(shell).toBeDefined();
    const shellBounds = new THREE.Box3().setFromObject(shell!);
    expect(shellBounds.getSize(new THREE.Vector3()).x).toBeCloseTo(12, 1);

    for (const name of ['bay-west', 'bay-center', 'bay-east']) {
      const bay = world.scene.getObjectByName(name);
      expect(bay, `missing furnished bay ${name}`).toBeDefined();
      const bounds = new THREE.Box3().setFromObject(bay!);
      expect(bounds.getSize(new THREE.Vector3()).x).toBeCloseTo(4, 1);
      let meshCount = 0;
      bay!.traverse(child => { if ((child as THREE.Mesh).isMesh && child.visible) meshCount++; });
      expect(meshCount, `${name} needs real surfaces and props`).toBeGreaterThan(2);
    }
    world.dispose();
  });

  it('moves hinged doors and their stable collider boxes without closing the doorway when open', () => {
    const world = createWorld();
    const colliders = world.colliders;
    const occluders = world.occluders;
    const ctx = context();
    const probes = [
      new THREE.Box3(new THREE.Vector3(-.42, .1, 6.72), new THREE.Vector3(.42, 1.95, 7.28)),
      new THREE.Box3(new THREE.Vector3(-3.42, .1, -.28), new THREE.Vector3(-2.58, 1.95, .28)),
      new THREE.Box3(new THREE.Vector3(2.58, .1, -.28), new THREE.Vector3(3.42, 1.95, .28)),
      new THREE.Box3(new THREE.Vector3(2.58, .1, -7.28), new THREE.Vector3(3.42, 1.95, -6.72)),
      new THREE.Box3(new THREE.Vector3(6.72, .1, 6.58), new THREE.Vector3(7.28, 1.95, 7.42)),
    ];

    for (const id of doorIds) ctx.state.doors[id].open = true;
    world.update(1, ctx);
    updateMatrices(world);

    expect(world.colliders).toBe(colliders);
    expect(world.occluders).toBe(occluders);
    for (const id of doorIds) {
      const panel = world.scene.getObjectByName(`door-panel:${id}`);
      expect(panel, `missing real panel for ${id}`).toBeDefined();
      expect(Math.abs(panel!.rotation.y)).toBeGreaterThan(.8);
    }
    for (const opening of probes) expect(world.colliders.some(box => box.intersectsBox(opening))).toBe(false);

    for (const id of doorIds) ctx.state.doors[id].open = false;
    world.update(1, ctx);
    expect(world.colliders.some(box => box.intersectsBox(probes[0]))).toBe(true);
    world.dispose();
  });

  it('keeps state readonly, follows door/drawer/light/figure snapshots, and never awards pickups', () => {
    const world = createWorld();
    const state = createState();
    state.phase = 'playing';
    state.doors['bedroom-door'].open = true;
    state.drawers.drawer = true;
    state.lights['living-light'] = true;
    state.figure = { place: 'chair', visible: true };
    state.flags[`picked:${state.night}:battery-living`] = true;
    const before = JSON.stringify(state);
    const ctx = { state: freezeDeep(state) as Readonly<GameState>, time: 0 };
    const bedroomDoor = world.scene.getObjectByName('door-panel:bedroom-door')!;
    const drawer = targetById(world, 'drawer').object;
    const drawerBefore = drawer.getWorldPosition(new THREE.Vector3()).clone();
    const livingLight = world.scene.getObjectByName('house-light:living-light') as THREE.PointLight;

    world.update(1, ctx);
    updateMatrices(world);

    expect(Math.abs(bedroomDoor.rotation.y)).toBeGreaterThan(.8);
    expect(drawer.getWorldPosition(new THREE.Vector3()).distanceTo(drawerBefore)).toBeGreaterThan(.1);
    expect(livingLight.intensity).toBeGreaterThan(0);
    expect(world.scene.getObjectByName('uncle-bay-figure')?.visible).toBe(true);
    expect(targetById(world, 'battery-living').object.visible).toBe(false);
    expect(targetById(world, 'family-photo').object.visible).toBe(true);
    expect(state.torch.cells).toBe(0);
    expect(JSON.stringify(state)).toBe(before);

    const nextNight = structuredClone(state);
    nextNight.night++;
    world.update(.1, { state: freezeDeep(nextNight) as Readonly<GameState>, time: 2 });
    expect(targetById(world, 'battery-living').object.visible).toBe(true);
    expect(state.inventory).toEqual([]);
    world.dispose();
  });

  it('exports only visible, opaque meshes as flashlight/interaction occluders', () => {
    const world = createWorld();
    expect(world.occluders.length).toBeGreaterThan(20);
    for (const object of world.occluders) {
      expect((object as THREE.Mesh).isMesh).toBe(true);
      expect(object.visible).toBe(true);
      const materials = Array.isArray((object as THREE.Mesh).material)
        ? (object as THREE.Mesh).material as THREE.Material[]
        : [(object as THREE.Mesh).material as THREE.Material];
      expect(materials.every(material => !material.transparent && material.opacity >= .99)).toBe(true);
    }
    world.dispose();
  });

  it('renders the remaining cup, photo and radio flags without duplicate world props', () => {
    const world = createWorld();
    const state = createState();
    state.phase = 'playing';
    const ctx: WorldContext = { state, time: 0 };
    const cup = world.scene.getObjectByName('chipped-cup-prop');
    const chair = targetById(world, 'chair').object;
    const photo = targetById(world, 'family-photo').object;
    const water = targetById(world, 'water-bowl').object;
    const radioIndicator = world.scene.getObjectByName('radio:indicator-lamp') as THREE.Mesh | undefined;
    const photoOrigin = photo.getWorldPosition(new THREE.Vector3()).clone();
    const waterOrigin = water.getWorldPosition(new THREE.Vector3()).clone();
    expect(cup).toBeDefined();
    const cupOrigin = cup!.getWorldPosition(new THREE.Vector3()).clone();
    expect(cup!.visible).toBe(true);
    expect(radioIndicator).toBeDefined();
    const radioGlowBefore = (radioIndicator!.material as THREE.MeshStandardMaterial).emissiveIntensity;
    expect(world.scene.getObjectByName('family-photo:burned-edge')?.visible).toBe(false);
    expect(chair.rotation.y).toBeCloseTo(0);

    state.flags['ub-cup-found'] = true;
    state.inventory.push('chipped-cup');
    state.flags['ub-photo-inspected'] = true;
    state.inventory.push('family-photo');
    state.flags['ub-radio-on'] = true;
    world.update(0.1, ctx);
    updateMatrices(world);

    expect(cup!.visible).toBe(false);
    expect(world.scene.getObjectByName('family-photo:burned-edge')?.visible).toBe(true);
    expect(photo.visible).toBe(false);
    expect((radioIndicator!.material as THREE.MeshStandardMaterial).emissiveIntensity).toBeGreaterThan(radioGlowBefore);
    expect(photo.getWorldPosition(new THREE.Vector3()).distanceTo(photoOrigin)).toBe(0);
    expect(water.getWorldPosition(new THREE.Vector3()).distanceTo(waterOrigin)).toBe(0);
    expect(cup!.getWorldPosition(new THREE.Vector3()).distanceTo(cupOrigin)).toBe(0);

    state.inventory = [];
    state.flags['ub-photo-returned'] = true;
    world.update(0.5, ctx);
    updateMatrices(world);

    const photoPosition = photo.getWorldPosition(new THREE.Vector3());
    expect(photo.visible).toBe(true);
    expect(photoPosition.x).toBeLessThan(-4.6);
    expect(photoPosition.z).toBeGreaterThan(5.6);
    expect((radioIndicator!.material as THREE.MeshStandardMaterial).emissiveIntensity).toBeGreaterThan(radioGlowBefore);
    world.dispose();
  });

  it('advances earned dawn in ending while production world dt is zero and presentation time moves', () => {
    const world = createWorld();
    const state = createState(); state.phase = 'playing';
    world.update(0, { state, time: 1 });
    const before = (world.scene.background as THREE.Color).getHex();
    state.phase = 'ending'; state.flags['ub-dawn'] = true;
    world.update(0, { state, time: 1.5 });
    const dawnLight = world.scene.getObjectByName('dawn-light') as THREE.DirectionalLight;
    expect((world.scene.background as THREE.Color).getHex()).not.toBe(before);
    expect(dawnLight.intensity).toBeGreaterThan(0);
    world.dispose();
  });

  it('seats the figure on the turned chair with separate thighs, lower legs and floor-contact shoes', () => {
    const world = createWorld();
    const state = createState(); state.figure = { place: 'chair', visible: true, pose: 'sitting' };
    const chair = targetById(world, 'chair').object;
    const seat = world.scene.getObjectByName('chair:seat')!;
    const figure = world.scene.getObjectByName('uncle-bay-figure')!;
    state.flags['ub-chair-shifted'] = true;
    world.update(0.5, { state, time: 1 }); updateMatrices(world);

    const seatWorld = seat.getWorldPosition(new THREE.Vector3());
    expect(figure.position.distanceTo(new THREE.Vector3(seatWorld.x, seatWorld.y + 0.07, seatWorld.z))).toBeLessThan(0.01);
    expect(Math.abs(figure.rotation.y - (chair.rotation.y - Math.PI / 2))).toBeLessThan(0.01);
    const target = chair.getWorldPosition(new THREE.Vector3());
    const expectedTarget = new THREE.Vector3(2.70, 0.80, 3.45).add(new THREE.Vector3(0.32, 0.57, 0.24).applyAxisAngle(new THREE.Vector3(0, 1, 0), chair.rotation.y));
    expect(target.distanceTo(expectedTarget)).toBeLessThan(0.01);
    expect(new THREE.Box3().setFromObject(world.scene.getObjectByName('chair:back')!).containsPoint(target)).toBe(true);
    const seatBounds = new THREE.Box3().setFromObject(seat);
    expect(world.colliders.some(collider => collider.containsPoint(seatBounds.getCenter(new THREE.Vector3())))).toBe(true);
    const partitionBounds = new THREE.Box3().setFromObject(world.scene.getObjectByName('living-partition:east:1')!);
    expect(seatBounds.intersectsBox(partitionBounds)).toBe(false);
    const chairFeet: THREE.Box3[] = [];
    world.scene.traverse(object => { if (object.name.startsWith('chair:leg:')) chairFeet.push(new THREE.Box3().setFromObject(object)); });
    expect(chairFeet).toHaveLength(4);
    for (const foot of chairFeet) expect(foot.min.y).toBeCloseTo(0, 2);
    const lowerLeg = world.scene.getObjectByName('figure:lower-leg:1')!;
    const shoe = world.scene.getObjectByName('figure:shoe:1')!;
    expect(lowerLeg.visible).toBe(true);
    const shinBounds = new THREE.Box3().setFromObject(lowerLeg);
    const shoeBounds = new THREE.Box3().setFromObject(shoe);
    expect(Math.abs(shinBounds.min.y - shoeBounds.max.y)).toBeLessThan(0.02);
    expect(shoeBounds.min.y).toBeCloseTo(0, 2);
    expect(new THREE.Box3().setFromObject(world.scene.getObjectByName('figure:hair')!).max.y).toBeLessThan(1.75);
    const mouthBounds = new THREE.Box3().setFromObject(world.scene.getObjectByName('figure:mouth')!);
    const collarBounds = new THREE.Box3().setFromObject(world.scene.getObjectByName('figure:collar:1')!);
    expect(mouthBounds.min.y).toBeGreaterThan(collarBounds.max.y);
    world.dispose();
  });

  it('registers the integrated actor subtree for shadows and live flashlight occlusion', () => {
    const world = createWorld(), state = createState();
    state.figure = { place: 'chair', pose: 'sitting', visible: true };
    world.update(0, { state, time: 1 }); updateMatrices(world);
    const figure = world.scene.getObjectByName('uncle-bay-figure')!;
    expect(figure.parent).toBe(world.scene);
    const meshes: THREE.Mesh[] = [];
    figure.traverse(object => { if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh); });
    expect(meshes.length).toBeGreaterThan(40);
    for (const mesh of meshes) {
      expect(mesh.castShadow, mesh.name).toBe(true);
      const active = mesh.visible && mesh.parent?.visible !== false;
      if (active) expect(world.occluders, mesh.name).toContain(mesh);
    }
    world.dispose();
  });

  it('supports the altar and separates the returned photo, water and incense', () => {
    const world = createWorld();
    const state = createState(); state.flags['ub-water-offered'] = true; state.flags['ub-photo-returned'] = true;
    world.update(0, { state, time: 1 }); updateMatrices(world);
    const supportBounds: THREE.Box3[] = [];
    world.scene.traverse(object => {
      if (object.name.startsWith('altar:leg:')) supportBounds.push(new THREE.Box3().setFromObject(object));
    });
    expect(supportBounds).toHaveLength(4);
    for (const support of supportBounds) expect(support.min.y).toBeCloseTo(0, 2);
    const bounds = (name: string) => new THREE.Box3().setFromObject(world.scene.getObjectByName(name)!);
    const offered = bounds('water-bowl:foot'), photo = bounds('photo:stand-base'), burner = bounds('incense-burner:foot');
    expect(offered.min.y).toBeCloseTo(0.98, 2);
    expect(photo.min.y).toBeCloseTo(0.98, 2);
    expect(burner.min.y).toBeCloseTo(0.98, 2);
    expect(offered.intersectsBox(burner)).toBe(false);
    expect(photo.intersectsBox(burner)).toBe(false);
    world.dispose();
  });

  it('keeps furnishing supports out of the authored room-route corridors', () => {
    const world = createWorld();
    updateMatrices(world);
    for (const name of ['drawer-cabinet-body', 'storage:letter-shelf', 'bedroom:photo-stand']) {
      const prop = world.scene.getObjectByName(name);
      expect(prop, `missing route prop ${name}`).toBeDefined();
      const bounds = new THREE.Box3().setFromObject(prop!);
      expect(world.colliders.some(collider => collider.intersectsBox(bounds)), `${name} must remain a reachable landmark`).toBe(false);
    }
    for (const [x, z, label] of [[0, 4.2, 'living'], [-3, -1, 'bedroom'], [3, -1, 'storage'], [3, -8, 'kitchen'], [0, 8.8, 'porch']] as const) {
      const corridor = new THREE.Box3(new THREE.Vector3(x - .28, .15, z - .28), new THREE.Vector3(x + .28, 1.55, z + .28));
      expect(world.colliders.some(collider => collider.intersectsBox(corridor)), `${label} route must retain a body-width clearance`).toBe(false);
    }
    world.dispose();
  });

  it('keeps the N1 gap figure sightline clear through the real door opening', () => {
    const world = createWorld();
    const state = createState();
    state.phase = 'playing';
    state.figure = { place: 'gap', visible: true, pose: 'standing' };
    world.update(0, { state, time: 1 });
    updateMatrices(world);
    const from = new THREE.Vector3(0.4, 1.35, 5.4);
    const torso = world.scene.getObjectByName('figure:torso')!;
    const to = torso.getWorldPosition(new THREE.Vector3());
    const delta = to.clone().sub(from);
    const blockers = new THREE.Raycaster(from, delta.normalize(), 0.02, Math.max(0.02, to.distanceTo(from) - 0.02))
      .intersectObjects(world.occluders, true)
      .filter(hit => !hit.object.name.startsWith('figure:'));
    expect(blockers.map(hit => hit.object.name), 'door/frame/opaque geometry must leave the gap sightline open').toEqual([]);
    world.dispose();
  });

  it('models the tea service with small hollow cups, readable rims and a handled pot', () => {
    const world = createWorld(), state = createState();
    state.flags['ub-cup-placed'] = true;
    state.flags['ub-cup-found'] = true;
    world.update(0, { state, time: 1 }); updateMatrices(world);
    const tray = new THREE.Box3().setFromObject(world.scene.getObjectByName('tea-tray')!);
    for (const id of ['tea-cup:-0.02:0.08', 'tea-cup:0.14:-0.09']) {
      const cup = world.scene.getObjectByName(id)!;
      const body = cup.getObjectByName(`${id}:body`)! as THREE.Mesh;
      const saucer = cup.getObjectByName(`${id}:saucer`)! as THREE.Mesh;
      const rim = cup.getObjectByName(`${id}:rim`)! as THREE.Mesh;
      const handle = cup.getObjectByName(`${id}:handle`)! as THREE.Mesh;
      expect(body.geometry).toBeInstanceOf(THREE.LatheGeometry);
      expect(rim.geometry).toBeInstanceOf(THREE.TorusGeometry);
      expect(handle.geometry).toBeInstanceOf(THREE.TorusGeometry);
      const bodyBounds = new THREE.Box3().setFromObject(body);
      expect(bodyBounds.getSize(new THREE.Vector3()).x).toBeLessThan(0.09);
      expect(bodyBounds.getSize(new THREE.Vector3()).y).toBeLessThan(0.06);
      const saucerBounds = new THREE.Box3().setFromObject(saucer);
      expect(Math.abs(saucerBounds.max.y - tray.max.y)).toBeLessThan(0.02);
      expect(new THREE.Box3().setFromObject(handle).intersectsBox(bodyBounds)).toBe(true);
    }
    const teapot = new THREE.Box3().setFromObject(world.scene.getObjectByName('teapot:body')!);
    const teapotHandle = new THREE.Box3().setFromObject(world.scene.getObjectByName('teapot:handle')!);
    expect(teapot.getSize(new THREE.Vector3()).x).toBeLessThan(0.3);
    expect(teapotHandle.intersectsBox(teapot)).toBe(true);
    const ringMesh = world.scene.getObjectByName('tea-table:old-water-ring') as THREE.Mesh;
    expect(ringMesh.geometry).toBeInstanceOf(THREE.RingGeometry);
    expect((ringMesh.geometry as THREE.RingGeometry).parameters).toMatchObject({ innerRadius: 0.035, outerRadius: 0.045, thetaSegments: 24 });
    expect(ringMesh.castShadow).toBe(false);
    expect(world.occluders).not.toContain(ringMesh);
    const ring = new THREE.Box3().setFromObject(ringMesh);
    expect(Math.abs(ring.getCenter(new THREE.Vector3()).y - tray.max.y)).toBeLessThan(0.002);
    const chippedCup = new THREE.Box3().setFromObject(world.scene.getObjectByName('chipped-cup-prop')!);
    expect(chippedCup.min.y).toBeCloseTo(tray.max.y, 2);
    expect(chippedCup.getSize(new THREE.Vector3()).x).toBeLessThan(0.12);
    expect(chippedCup.getSize(new THREE.Vector3()).y).toBeLessThan(0.10);
    const battery = new THREE.Box3().setFromObject(targetById(world, 'battery-living').object);
    const trayRims: THREE.Box3[] = [];
    world.scene.traverse(object => { if (object.name.startsWith('tea-tray:rim:')) trayRims.push(new THREE.Box3().setFromObject(object)); });
    expect(trayRims).toHaveLength(4);
    for (const rail of trayRims) expect(rail.intersectsBox(battery)).toBe(false);
    for (const rail of trayRims) expect(rail.intersectsBox(ring)).toBe(false);
    world.dispose();
  });

  it('uses an open, supported small ceramic bowl instead of a capped oversized vessel', () => {
    const world = createWorld(); updateMatrices(world);
    const bowl = world.scene.getObjectByName('water-bowl:ceramic') as THREE.Mesh;
    const rim = world.scene.getObjectByName('water-bowl:rim') as THREE.Mesh;
    const water = world.scene.getObjectByName('water-bowl:surface') as THREE.Mesh;
    expect(bowl.geometry).toBeInstanceOf(THREE.LatheGeometry);
    expect(rim.geometry).toBeInstanceOf(THREE.TorusGeometry);
    const bowlBounds = new THREE.Box3().setFromObject(bowl);
    expect(bowlBounds.getSize(new THREE.Vector3()).x).toBeLessThan(0.32);
    expect(water.geometry).toBeInstanceOf(THREE.CircleGeometry);
    expect((water.geometry as THREE.CircleGeometry).parameters.radius).toBeLessThan(0.12);
    world.dispose();
  });
});

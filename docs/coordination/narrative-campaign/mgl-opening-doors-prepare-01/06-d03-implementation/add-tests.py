from pathlib import Path
import hashlib
r=Path.cwd();p=r/'src/ma-giau-lac/world/doors.test.ts';s=p.read_text();assert hashlib.sha256(p.read_bytes()).hexdigest()=='433a6c2f5672a53d3b97d3c3d24a8fe311827a843158ac8f3745206f462091cf';s=s.replace('function makeDoor() {','function makeDoor(swingDirection: 1 | -1 = 1) {').replace('    swingDirection: 1,','    swingDirection,');s+='''

describe('explicit run-boundary door preparation', () => {
  const pose = (door: ReturnType<typeof createDoor>) => [
    door.group.rotation.y, ...door.group.quaternion.toArray(), ...door.group.matrix.elements,
    ...door.group.matrixWorld.elements, ...door.leaf.matrix.elements, ...door.leaf.matrixWorld.elements,
    ...door.collider.min.toArray(), ...door.collider.max.toArray(),
  ];
  const sameBits = (a: number[], b: number[]) => {
    expect(a.length).toBe(b.length);
    a.forEach((n, i) => expect(Object.is(n, b[i])).toBe(true));
  };

  it.each([1, -1] as const)('prepares exact endpoints from cold, peek, open and mid-angle poses for swing %s', sign => {
    const { door, colliders, occluders } = makeDoor(sign);
    const collider = door.collider, min = collider.min, max = collider.max;
    const cs = [...colliders], os = [...occluders];
    try {
      for (const from of [0, -0, sign * .4, sign * Math.PI / 10, sign * Math.PI / 2, sign * .5e-6]) {
        for (const open of [false, true]) {
          door.group.rotation.y = from;
          door.update(false, false, 0);
          const before = pose(door);
          expect(door.canPrepareRunPose(open)).toBe(true);
          sameBits(pose(door), before);
          door.prepareRunPose(open);
          expect(Object.is(door.group.rotation.y, THREE.MathUtils.degToRad((open ? 90 : 0) * sign))).toBe(true);
          expect(door.collider).toBe(collider);
          expect(door.collider.min).toBe(min);
          expect(door.collider.max).toBe(max);
          expect(door.collider.equals(new THREE.Box3().setFromObject(door.leaf))).toBe(true);
          expect(colliders).toEqual(cs);
          expect(occluders).toEqual(os);
          expect(occluders.filter(o => o === door.leaf)).toHaveLength(1);
          const prepared = pose(door);
          for (let i = 0; i < 100; i++) door.prepareRunPose(open);
          sameBits(pose(door), prepared);
        }
      }
    } finally { door.dispose(); }
  });

  it.each(['disposed', 'detached-group', 'detached-panel', 'collider-missing', 'occluder-missing', 'collider-duplicate', 'occluder-duplicate', 'bounds-null', 'bounds-empty', 'bounds-degenerate', 'bounds-nonfinite', 'position-empty', 'nonfinite-transform', 'manual-matrix', 'wrong-leaf'] as const)('rejects %s without a query or direct-misuse mutation', defect => {
    const { parent, door, colliders, occluders } = makeDoor();
    const geometry = door.leaf.geometry, savedBounds = geometry.boundingBox, savedPosition = geometry.getAttribute('position'), leaf = door.leaf;
    try {
      door.group.rotation.y = .4;
      door.update(false, false, 0);
      if (defect === 'disposed') door.dispose();
      if (defect === 'detached-group') parent.remove(door.group);
      if (defect === 'detached-panel') door.leaf.removeFromParent();
      if (defect === 'collider-missing') colliders.splice(colliders.indexOf(door.collider), 1);
      if (defect === 'occluder-missing') occluders.splice(occluders.indexOf(door.leaf), 1);
      if (defect === 'collider-duplicate') colliders.push(door.collider);
      if (defect === 'occluder-duplicate') occluders.push(door.leaf);
      if (defect === 'bounds-null') geometry.boundingBox = null;
      if (defect === 'bounds-empty') geometry.boundingBox = new THREE.Box3();
      if (defect === 'bounds-degenerate') geometry.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
      if (defect === 'bounds-nonfinite') geometry.boundingBox!.max.x = Infinity;
      if (defect === 'position-empty') geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
      if (defect === 'nonfinite-transform') door.group.position.z = NaN;
      if (defect === 'manual-matrix') door.group.matrixAutoUpdate = false;
      if (defect === 'wrong-leaf') door.leaf = new THREE.Mesh();
      const before = pose(door);
      expect(door.canPrepareRunPose(false)).toBe(false);
      sameBits(pose(door), before);
      expect(() => door.prepareRunPose(false)).toThrow();
      sameBits(pose(door), before);
    } finally {
      door.leaf = leaf;
      geometry.boundingBox = savedBounds;
      geometry.setAttribute('position', savedPosition);
      door.dispose();
    }
  });

  it('requires a boolean and preserves the update-only pause semantics after preparation', () => {
    const { door } = makeDoor(-1);
    try {
      for (const value of [null, 0, 1, 'false', undefined]) {
        const before = pose(door);
        expect(door.canPrepareRunPose(value as never)).toBe(false);
        expect(() => door.prepareRunPose(value as never)).toThrow();
        sameBits(pose(door), before);
      }
      door.prepareRunPose(true);
      for (const angle of [-0, -.4, -Math.PI / 10, -Math.PI / 2 + .5e-6]) {
        door.group.rotation.y = angle;
        door.update(false, false, 0);
        const before = pose(door);
        for (const dt of [0, -0, -.05, NaN, Infinity, -Infinity]) {
          for (const [open, peek] of [[false, false], [false, true], [true, false], [true, true]]) {
            door.update(open, peek, dt);
            sameBits(pose(door), before);
          }
        }
      }
    } finally { door.dispose(); }
  });
});
''';p.write_text(s)
p=r/'src/ma-giau-lac/world/world.test.ts';s=p.read_text();assert hashlib.sha256(p.read_bytes()).hexdigest()=='499d4210df758a39acba3b34abbe46491e0e15b8ac724a57196de9cd8ad96b50';s=s.replace("import { createWorld } from './index';", "import { createWorld } from './index';\nimport * as doorModule from './doors';\nimport type { DoorRuntime } from './doors';");s+='''

describe('run-boundary world door preparation', () => {
  function fixture() {
    const factory = vi.spyOn(doorModule, 'createDoor');
    try {
      const world = createWorld();
      const leaves: DoorRuntime[] = factory.mock.results.map(result => result.value);
      expect(leaves.map(leaf => leaf.group.name)).toEqual(['door-village-gate-left', 'door-village-gate-right', 'door-house-front']);
      return { world, leaves, prepare: (value: unknown) => world.prepareRunDoors!(value as never) };
    } finally { factory.mockRestore(); }
  }
  const flags = (gate: boolean, house: boolean) => ({ 'village-gate': { open: gate }, 'house-front': { open: house } });
  function numeric(world: ReturnType<typeof createWorld>, leaves: DoorRuntime[]) {
    const values: number[] = [];
    for (const leaf of leaves) values.push(leaf.group.rotation.y, ...leaf.group.quaternion.toArray(), ...leaf.group.matrix.elements, ...leaf.group.matrixWorld.elements, ...leaf.leaf.matrixWorld.elements, ...leaf.collider.min.toArray(), ...leaf.collider.max.toArray());
    world.scene.traverse(object => { if (object instanceof THREE.Light) values.push(object.intensity); });
    return values;
  }
  function sameBits(a: number[], b: number[]) {
    expect(a.length).toBe(b.length);
    a.forEach((value, i) => expect(Object.is(value, b[i])).toBe(true));
  }
  function census(world: ReturnType<typeof createWorld>) {
    const objects: THREE.Object3D[] = [], geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
    world.scene.traverse(object => {
      objects.push(object);
      if (object instanceof THREE.Mesh) {
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          materials.add(material);
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
        }
      }
    });
    return { objects, geometries, materials, textures };
  }

  it.each([[false, false], [false, true], [true, false], [true, true]])('prepares all three leaves/actions immediately gate=%s house=%s', (gate, house) => {
    const { world, leaves, prepare } = fixture();
    try {
      const input = Object.freeze({ 'village-gate': Object.freeze({ open: gate }), 'house-front': Object.freeze({ open: house }) });
      const targets = world.targets.filter(target => target.id === 'village-gate' || target.id === 'house-front');
      const actions = targets.map(target => target.actions), positions = targets.map(target => target.position);
      const cs = [...world.colliders], os = [...world.occluders], ts = [...world.targets], resources = census(world);
      const bounds = leaves.map(leaf => [leaf.collider, leaf.collider.min, leaf.collider.max]);
      leaves.forEach((leaf, i) => leaf.update(i !== 1, i === 1, .035));
      const lights = numeric(world, []).slice();
      const update = vi.spyOn(world, 'update');
      expect(prepare(input)).toBe(true);
      expect(update).not.toHaveBeenCalled();
      [gate ? 90 : 0, gate ? -90 : -0, house ? -90 : -0].forEach((deg, i) => {
        expect(Object.is(leaves[i].group.rotation.y, THREE.MathUtils.degToRad(deg))).toBe(true);
        expect(leaves[i].collider.equals(new THREE.Box3().setFromObject(leaves[i].leaf))).toBe(true);
        expect(leaves[i].collider).toBe(bounds[i][0]);
        expect(leaves[i].collider.min).toBe(bounds[i][1]);
        expect(leaves[i].collider.max).toBe(bounds[i][2]);
      });
      targets.forEach((target, i) => {
        expect(target.actions).toBe(actions[i]);
        expect(target.actions).toEqual([(target.id === 'village-gate' ? gate : house) ? 'close' : 'open']);
        expect(target.position).toBe(positions[i]);
        expect(target.reach).toBe(target.id === 'village-gate' ? 2.45 : 2.25);
      });
      const after = numeric(world, leaves);
      for (let i = 0; i < 100; i++) expect(prepare(input)).toBe(true);
      sameBits(numeric(world, leaves), after);
      sameBits(numeric(world, []), lights);
      expect(world.colliders).toEqual(cs);expect(world.occluders).toEqual(os);expect(world.targets).toEqual(ts);
      expect(census(world)).toEqual(resources);
      update.mockRestore();
    } finally { world.dispose(); }
  });

  it('closes warm open/peek/mid-angle leaves before any update, then opens to a body-clear endpoint', () => {
    const { world, leaves, prepare } = fixture();
    try {
      for (const angle of [Math.PI / 2, Math.PI / 10, .41]) {
        leaves.forEach((leaf, i) => { leaf.group.rotation.y = angle * (i ? -1 : 1);leaf.update(false, false, 0); });
        const before = numeric(world, leaves);
        for (const dt of [0, -0, -.05, NaN, Infinity, -Infinity]) world.update(dt, { state: { doors: flags(false, false) } as never, time: 0, peekingDoorId: null });
        sameBits(numeric(world, leaves).slice(0, before.length - numeric(world, []).length), before.slice(0, before.length - numeric(world, []).length));
        expect(prepare(flags(false, false))).toBe(true);
        const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.6, .44), new THREE.Vector3(0, 0, -1), 0, 2.5);
        expect(new Set(ray.intersectObjects(leaves.slice(0, 2).map(leaf => leaf.leaf)).map(hit => hit.object))).toEqual(new Set(leaves.slice(0, 2).map(leaf => leaf.leaf)));
        expect(leaves[0].collider.max.x).toBe(0);expect(leaves[1].collider.min.x).toBe(0);
        const body = new THREE.Box3(new THREE.Vector3(-.23, .1, -1.58), new THREE.Vector3(.23, 1.9, -1.12));
        expect(leaves.slice(0, 2).every(leaf => leaf.collider.intersectsBox(body))).toBe(true);
        const houseNormal = new THREE.Vector3(0, 0, 1).transformDirection(leaves[2].group.parent!.matrixWorld);
        const center = leaves[2].collider.getCenter(new THREE.Vector3());
        const houseRay = new THREE.Raycaster(center.clone().addScaledVector(houseNormal, .8), houseNormal.clone().negate(), 0, 1.6);
        expect(houseRay.intersectObject(leaves[2].leaf)).not.toHaveLength(0);
        expect(prepare(flags(true, true))).toBe(true);
        expect(ray.intersectObjects(leaves.slice(0, 2).map(leaf => leaf.leaf))).toHaveLength(0);
        expect(leaves.slice(0, 2).some(leaf => leaf.collider.intersectsBox(body))).toBe(false);
      }
    } finally { world.dispose(); }
  });

  it.each(['null', 'array', 'missing-house', 'missing-gate', 'inherited-house', 'inherited-open', 'house-string', 'gate-number', 'house-null', 'house-array', 'house-getter', 'open-getter'] as const)('fails atomically for %s without reading input hooks', defect => {
    const { world, leaves, prepare } = fixture();let hooks = 0;
    try {
      prepare(flags(true, true));
      let input: unknown = flags(false, false);
      if (defect === 'null') input = null;
      if (defect === 'array') input = [];
      if (defect === 'missing-house') input = { 'village-gate': { open: false } };
      if (defect === 'missing-gate') input = { 'house-front': { open: false } };
      if (defect === 'inherited-house') input = Object.assign(Object.create({ 'house-front': { open: false } }), { 'village-gate': { open: false } });
      if (defect === 'inherited-open') input = { 'village-gate': { open: false }, 'house-front': Object.create({ open: false }) };
      if (defect === 'house-string') input = { 'village-gate': { open: false }, 'house-front': { open: 'false' } };
      if (defect === 'gate-number') input = { 'village-gate': { open: 0 }, 'house-front': { open: false } };
      if (defect === 'house-null') input = { 'village-gate': { open: false }, 'house-front': null };
      if (defect === 'house-array') input = { 'village-gate': { open: false }, 'house-front': Object.assign([], { open: false }) };
      if (defect === 'house-getter') input = { 'village-gate': { open: false }, get 'house-front'() { hooks++;return { open: false }; } };
      if (defect === 'open-getter') input = { 'village-gate': { open: false }, 'house-front': { get open() { hooks++;return false; } } };
      const before = numeric(world, leaves), actions = world.targets.map(target => target.actions);
      expect(prepare(input)).toBe(false);
      expect(hooks).toBe(0);
      sameBits(numeric(world, leaves), before);
      world.targets.forEach((target, i) => expect(target.actions).toBe(actions[i]));
    } finally { world.dispose(); }
  });

  it.each(['right-occluder', 'right-collider', 'duplicate-right', 'house-target', 'house-object', 'house-position', 'house-reach', 'house-actions-frozen', 'house-actions-accessor', 'house-actions-length', 'detached-right', 'detached-house', 'collider-order', 'occluder-order', 'target-order', 'returned-arrays'] as const)('prevalidates %s before changing the first leaf', defect => {
    const { world, leaves, prepare } = fixture();
    try {
      expect(prepare(flags(true, true))).toBe(true);
      const house = world.targets.find(target => target.id === 'house-front')!;
      if (defect === 'right-occluder') world.occluders.splice(world.occluders.indexOf(leaves[1].leaf), 1);
      if (defect === 'right-collider') world.colliders.splice(world.colliders.indexOf(leaves[1].collider), 1);
      if (defect === 'duplicate-right') world.occluders.push(leaves[1].leaf);
      if (defect === 'house-target') world.targets.splice(world.targets.indexOf(house), 1);
      if (defect === 'house-object') house.object = leaves[0].group;
      if (defect === 'house-position') house.position = house.position.clone();
      if (defect === 'house-reach') house.reach = 2.2;
      if (defect === 'house-actions-frozen') Object.freeze(house.actions);
      if (defect === 'house-actions-accessor') Object.defineProperty(house.actions, '0', { get: () => 'close' });
      if (defect === 'house-actions-length') Object.defineProperty(house.actions, 'length', { writable: false });
      if (defect === 'detached-right') leaves[1].group.removeFromParent();
      if (defect === 'detached-house') leaves[2].group.parent!.removeFromParent();
      if (defect === 'collider-order') [world.colliders[0], world.colliders[1]] = [world.colliders[1], world.colliders[0]];
      if (defect === 'occluder-order') [world.occluders[0], world.occluders[1]] = [world.occluders[1], world.occluders[0]];
      if (defect === 'target-order') world.targets.reverse();
      if (defect === 'returned-arrays') world.colliders = [...world.colliders];
      const before = numeric(world, leaves), actions = world.targets.map(target => target.actions);
      expect(prepare(flags(false, false))).toBe(false);
      sameBits(numeric(world, leaves), before);
      world.targets.forEach((target, i) => expect(target.actions).toBe(actions[i]));
    } finally { world.dispose(); }
  });

  it.each([0, 1, 2])('rejects independently disposed physical leaf %s before any commit', index => {
    const { world, leaves, prepare } = fixture();
    try {
      expect(prepare(flags(true, true))).toBe(true);
      leaves[index].dispose();
      const before = numeric(world, leaves);
      expect(prepare(flags(false, false))).toBe(false);
      sameBits(numeric(world, leaves), before);
      expect(leaves[index].canPrepareRunPose(false)).toBe(false);
    } finally { world.dispose(); }
  });

  it('marks the gate wrapper disposed even when both physical dispose calls are replaced by no-ops', () => {
    const { world, leaves, prepare } = fixture();
    const left = vi.spyOn(leaves[0], 'dispose').mockImplementation(() => {}), right = vi.spyOn(leaves[1], 'dispose').mockImplementation(() => {});
    const nativeValues = Object.values;let wrapper: DoorRuntime | undefined;
    const values = vi.spyOn(Object, 'values').mockImplementation(object => {
      const result = nativeValues(object);
      const candidate = result.find(value => value?.group?.name === 'village-gate-hinged-panels');
      if (candidate) wrapper = candidate;
      return result;
    });
    try {
      world.dispose();
      expect(wrapper).toBeDefined();
      expect(left).toHaveBeenCalledTimes(1);expect(right).toHaveBeenCalledTimes(1);
      expect(wrapper!.canPrepareRunPose(false)).toBe(false);
      expect(() => wrapper!.prepareRunPose(false)).toThrow();
      wrapper!.dispose();expect(left).toHaveBeenCalledTimes(1);expect(right).toHaveBeenCalledTimes(1);
      expect(prepare(flags(false, false))).toBe(false);
    } finally { values.mockRestore();left.mockRestore();right.mockRestore();leaves[0].dispose();leaves[1].dispose();world.dispose(); }
  });

  it.each([1, 2])('propagates a native refresh exception at leaf %s instead of pretending false or rollback', index => {
    const { world, leaves, prepare } = fixture();
    const failure = new Error('native refresh failure');
    const refresh = vi.spyOn(leaves[index].group, 'updateWorldMatrix').mockImplementation(() => { throw failure; });
    try {
      expect(() => prepare(flags(true, true))).toThrow(failure);
      expect(Object.is(leaves[0].group.rotation.y, Math.PI / 2)).toBe(true);
      expect(world.targets.find(target => target.id === 'village-gate')!.actions).toEqual(['open']);
    } finally { refresh.mockRestore();world.dispose(); }
  });
});
''';p.write_text(s)

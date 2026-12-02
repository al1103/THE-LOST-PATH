import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { PlayerController, advancePlayer } from '../core/player';
import { createWorld } from './index';
import * as doorModule from './doors';
import type { DoorRuntime } from './doors';

describe('MA GIẤU 1900s thatched-village world', () => {
  it('spawns behind a clear, walkable bamboo-gate opening facing the mud lane', () => {
    const world = createWorld();
    try {
      expect(world.spawn.position[1]).toBeGreaterThan(1);
      expect(world.spawn.yaw).toBe(0);

      const passage = new THREE.Box3(new THREE.Vector3(-0.8, 0, 2.6), new THREE.Vector3(0.8, 2, 3.4));
      expect(world.colliders.some(collider => collider.intersectsBox(passage))).toBe(false);
      expect(world.colliders.length).toBeGreaterThan(0);
    } finally {
      world.dispose();
    }
  });

  it('places an inspectable yellowed dó-paper map on the broken wooden handcart with no modern vehicles', () => {
    const world = createWorld();
    try {
      const target = world.targets.find(item => item.id === 'map-note');
      expect(target).toBeDefined();
      expect(target!.actions).toContain('inspect');
      expect(target!.reach).toBeCloseTo(2.2, 1);
      expect(target!.object).toBeInstanceOf(THREE.Mesh);
      expect(target!.object.name).toMatch(/map-note/i);

      world.scene.updateMatrixWorld(true);
      const note = target!.object.getWorldPosition(new THREE.Vector3());
      const spawn = new THREE.Vector3(...world.spawn.position);
      expect(note.distanceTo(spawn)).toBeGreaterThan(target!.reach! + 0.25);

      const cart = world.scene.getObjectByName('broken-wooden-cart');
      expect(cart).toBeDefined();
      expect(world.scene.getObjectByName('stalled-motorcycle')).toBeUndefined();
      expect(note.distanceTo(cart!.getWorldPosition(new THREE.Vector3()))).toBeLessThan(1.6);
    } finally {
      world.dispose();
    }
  });

  it('keeps the spawn approach clear while the grounded cart stays solid and its paper remains reachable', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const cart = world.scene.getObjectByName('broken-wooden-cart')!;
      const cartBounds = new THREE.Box3().setFromObject(cart);
      const gate = world.targets.find(target => target.id === 'village-gate')!;
      const note = world.targets.find(target => target.id === 'map-note')!;
      expect(cartBounds.max.x).toBeLessThanOrEqual(-0.45);
      expect(1.265 - cartBounds.max.x).toBeGreaterThanOrEqual(0.9);

      const player = new PlayerController();
      player.reset(world.spawn);
      player.keys.add('KeyW');
      for (let i = 0; i < 50; i++) advancePlayer(player, 0.05, world.colliders, true);
      expect(player.camera.position.z).toBeLessThan(0.1);
      expect(player.camera.position.distanceTo(gate.position)).toBeLessThanOrEqual(gate.reach!);
      expect(player.camera.position.distanceTo(note.position)).toBeLessThanOrEqual(note.reach!);
      expect(note.position.distanceTo(note.object.getWorldPosition(new THREE.Vector3()))).toBeLessThan(0.00001);

      const solid = new PlayerController();
      solid.reset({ position: [cartBounds.getCenter(new THREE.Vector3()).x, 1.6, 2.6], yaw: 0, pitch: 0, crouching: false });
      solid.keys.add('KeyW');
      for (let i = 0; i < 60; i++) advancePlayer(solid, 0.05, world.colliders, true);
      expect(solid.camera.position.z).toBeGreaterThanOrEqual(cartBounds.max.z + 0.23 - 0.001);

      for (const name of ['cart-wooden-wheel-left', 'cart-broken-wheel-right', 'cart-broken-frame-rest']) {
        const support = world.scene.getObjectByName(name)!;
        expect(Math.abs(new THREE.Box3().setFromObject(support, true).min.y - 0.055)).toBeLessThanOrEqual(0.01);
      }
      const lowestDeckPoint = (object: THREE.Mesh) => {
        object.updateMatrix();
        const positions = object.geometry.getAttribute('position');
        const vertex = new THREE.Vector3();
        let minimum = Infinity;
        for (let index = 0; index < positions.count; index++) {
          minimum = Math.min(minimum, vertex.fromBufferAttribute(positions, index).applyMatrix4(object.matrix).y);
        }
        return minimum;
      };
      for (const name of ['map-note', 'cart-woven-bamboo-basket', 'cart-straw-sheaf']) {
        expect(Math.abs(lowestDeckPoint(world.scene.getObjectByName(name) as THREE.Mesh) - 0.5925)).toBeLessThanOrEqual(0.01);
      }
    } finally {
      world.dispose();
    }
  });

  it('builds an impoverished 1900s thatched-roof earthen cottage with exposed wattle, bamboo shutters, and rustic porch props', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      for (const name of [
        'village-house',
        'house-front-porch',
        'house-thatch-roof',
        'house-thatch-ridge-bundle',
        'house-exposed-wattle-left',
        'house-bamboo-cot',
        'house-firewood-stack',
        'house-front-door-frame-left',
        'house-front-door-frame-right',
        'house-front-door-leaf',
      ]) {
        expect(named.has(name), `missing 1900s cottage feature: ${name}`).toBe(true);
      }
      expect(named.has('house-roof-tiles')).toBe(false);
      expect([...named.keys()].filter(name => name.startsWith('house-porch-post-')).length).toBe(4);
      expect([...named.keys()].filter(name => name.startsWith('house-porch-foot-stone-')).length).toBe(4);

      const wall = named.get('house-front-wall-left') as THREE.Mesh;
      const wallMat = wall.material as THREE.MeshToonMaterial;
      expect(wallMat).toBeInstanceOf(THREE.MeshToonMaterial);
      expect(wallMat.map).toBeInstanceOf(THREE.Texture);
      expect(wallMat.gradientMap).toBeInstanceOf(THREE.DataTexture);

      world.scene.updateMatrixWorld(true);
      const porch = named.get('house-front-porch')!.getWorldPosition(new THREE.Vector3());
      const spawn = new THREE.Vector3(...world.spawn.position);
      expect(porch.distanceTo(spawn)).toBeGreaterThan(4);
      expect(porch.z).toBeLessThan(spawn.z);
    } finally {
      world.dispose();
    }
  });

  it('builds a tall-pillared moldy concrete house with clean gabled roof and exposed rafters', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const eave = named.get('house-eave-fascia-timber-front')!;
      const wall = named.get('house-front-wall-left')!;
      expect(eave.position.z).toBeGreaterThan(wall.position.z + 0.4);
      expect([...named.keys()].filter(name => /^house-roof-rafter-/.test(name)).length).toBeGreaterThanOrEqual(10);
      expect([...named.keys()].filter(name => /^house-thatch-layer-/.test(name)).length).toBe(0);
    } finally {
      world.dispose();
    }
  });

  it('seals the rear house corners, supports its feet, and joins both roof slopes and rafters to one ridge', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const house = world.scene.getObjectByName('village-house')!;
      const inverseHouse = house.matrixWorld.clone().invert();
      const boundsInHouse = (object: THREE.Object3D) => {
        const bounds = new THREE.Box3();
        const vertex = new THREE.Vector3();
        object.traverse(child => {
          if (!(child instanceof THREE.Mesh)) return;
          const positions = child.geometry.getAttribute('position');
          const matrix = inverseHouse.clone().multiply(child.matrixWorld);
          for (let index = 0; index < positions.count; index++) {
            bounds.expandByPoint(vertex.fromBufferAttribute(positions, index).applyMatrix4(matrix));
          }
        });
        return bounds;
      };
      const named = (name: string) => world.scene.getObjectByName(name)!;
      const floor = boundsInHouse(named('house-earthen-mound-plinth'));
      const rear = boundsInHouse(named('house-back-wall'));
      const front = boundsInHouse(named('house-front-wall-left'));
      for (const side of [-1, 1]) {
        const wall = boundsInHouse(named(`house-side-wall-${side}`));
        expect(wall.min.z).toBeLessThanOrEqual(rear.max.z + 0.01);
        expect(wall.max.z).toBeGreaterThanOrEqual(front.min.z - 0.01);
        const origin = house.localToWorld(new THREE.Vector3(side * 2, 1.4, -3.7));
        const direction = new THREE.Vector3(side, 0, 0).transformDirection(house.matrixWorld);
        const hits = new THREE.Raycaster(origin, direction, 0, 2).intersectObjects(world.occluders, true);
        expect(hits[0]?.object.name).toBe(`house-side-wall-${side}`);
      }
      expect(rear.min.z - floor.min.z).toBeGreaterThanOrEqual(0.02);
      expect(floor.max.z - front.max.z).toBeGreaterThanOrEqual(0.02);
      house.traverse(object => {
        if (!object.name.startsWith('house-altar-leg-')) return;
        const foot = boundsInHouse(object);
        expect(foot.min.x - floor.min.x).toBeGreaterThanOrEqual(0.02);
        expect(floor.max.x - foot.max.x).toBeGreaterThanOrEqual(0.02);
        expect(foot.min.z - floor.min.z).toBeGreaterThanOrEqual(0.02);
        expect(floor.max.z - foot.max.z).toBeGreaterThanOrEqual(0.02);
      });
      for (const name of ['house-earthen-mound-plinth', 'house-porch-rammed-earth-step']) {
        const slab = named(name) as THREE.Mesh<THREE.BoxGeometry>;
        const { width, height, depth } = slab.geometry.parameters;
        for (const x of [-width / 2, width / 2]) {
          for (const z of [-depth / 2, depth / 2]) {
            expect(slab.localToWorld(new THREE.Vector3(x, -height / 2, z)).y).toBeLessThan(-0.065);
          }
        }
        const slabWorld = new THREE.Box3().setFromObject(slab);
        expect(world.colliders.some(collider => collider.equals(slabWorld))).toBe(false);
      }
      const porch = boundsInHouse(named('house-porch-rammed-earth-step'));
      const cot = boundsInHouse(named('house-bamboo-cot'));
      const jar = boundsInHouse(named('house-clay-water-jar'));
      house.traverse(object => {
        if (!object.name.startsWith('house-porch-post-')) return;
        const post = boundsInHouse(object);
        const foot = boundsInHouse(named(object.name.replace('house-porch-post-', 'house-porch-foot-stone-')));
        expect(foot.min.y - porch.max.y).toBeGreaterThanOrEqual(-0.025);
        expect(foot.min.y - porch.max.y).toBeLessThanOrEqual(0.01);
        expect(post.min.y).toBeLessThanOrEqual(foot.max.y + 0.01);
        expect(post.intersectsBox(cot) || post.intersectsBox(jar)).toBe(false);
        expect(foot.intersectsBox(cot) || foot.intersectsBox(jar)).toBe(false);
      });
      const ridge = boundsInHouse(named('house-thatch-ridge-bundle'));
      const ridgeEnds: THREE.Vector3[] = [];
      for (const side of [-1, 1]) {
        const slope = named(`house-thatch-base-${side}`) as THREE.Mesh<THREE.BoxGeometry>;
        const slopeBounds = boundsInHouse(slope);
        expect(rear.min.z - slopeBounds.min.z).toBeGreaterThanOrEqual(0.4);
        expect(slopeBounds.max.z - front.max.z).toBeGreaterThanOrEqual(0.4);
        const end = house.worldToLocal(slope.localToWorld(new THREE.Vector3(-side * slope.geometry.parameters.width / 2, 0, 0)));
        expect(ridge.containsPoint(end)).toBe(true);
        ridgeEnds.push(end);
        for (let index = -2; index <= 2; index++) {
          const rafter = named(`house-roof-rafter-${side}-${index}`) as THREE.Mesh<THREE.BoxGeometry>;
          for (const direction of [-1, 1]) {
            const end = slope.worldToLocal(rafter.localToWorld(new THREE.Vector3(direction * rafter.geometry.parameters.width / 2, rafter.geometry.parameters.height / 2, 0)));
            expect(end.y + slope.geometry.parameters.height / 2).toBeCloseTo(0.02, 4);
          }
        }
      }
      const overlap = ridgeEnds[0]!.x - ridgeEnds[1]!.x;
      expect(overlap).toBeGreaterThanOrEqual(0.03);
      expect(overlap).toBeLessThanOrEqual(0.05);
      expect(named('house-eave-fascia-timber-front').position.y).toBeCloseTo(named('house-eave-fascia-back').position.y, 5);
      expect(named('house-eave-fascia-timber-front').position.y).toBeCloseTo(named('house-porch-bamboo-purlin').position.y, 5);
      const openDoors = { phase: 'playing', doors: { 'village-gate': { open: true }, 'house-front': { open: true } } } as never;
      for (let frame = 0; frame < 120; frame++) world.update(1 / 60, { state: openDoors, time: frame / 60 });
      const openLeaf = boundsInHouse(named('house-front-door-leaf'));
      const rightFrame = boundsInHouse(named('house-front-door-frame-right'));
      expect(rightFrame.min.x - openLeaf.max.x).toBeGreaterThanOrEqual(0.9);
    } finally {
      world.dispose();
    }
  });

  it('supports altar props in the tilted tabletop frame and seats each candle on its fixed holder', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (name: string) => world.scene.getObjectByName(name)!;
      const altar = named('house-ancestral-altar-shelf');
      const house = named('village-house');
      const boundsIn = (object: THREE.Object3D, frame: THREE.Object3D = altar) => {
        const bounds = new THREE.Box3();
        const inverse = frame.matrixWorld.clone().invert();
        const vertex = new THREE.Vector3();
        object.traverse(child => {
          if (!(child instanceof THREE.Mesh)) return;
          const positions = child.geometry.getAttribute('position');
          const transform = inverse.clone().multiply(child.matrixWorld);
          for (let index = 0; index < positions.count; index++) {
            bounds.expandByPoint(vertex.fromBufferAttribute(positions, index).applyMatrix4(transform));
          }
        });
        return bounds;
      };
      const shelf = boundsIn(named('house-altar-shelf-top'));
      const floor = boundsIn(named('house-earthen-mound-plinth'), house);
      const contact = (bottom: number, top: number) => expect(Math.abs(bottom - top)).toBeLessThanOrEqual(0.01);
      for (const x of [-0.6, 0.6]) {
        for (const z of [-0.22, 0.22]) {
          const leg = named(`house-altar-leg-${x}-${z}`);
          contact(boundsIn(leg, house).min.y, floor.max.y);
          contact(boundsIn(leg).max.y, shelf.min.y);
        }
      }
      for (const x of [-0.5, 0.5]) {
        const holder = named(`house-altar-candle-holder-${x}`);
        const candle = named(`house-altar-candle-${x}`);
        const flame = named(`house-altar-candle-flame-${x}`);
        const holderPosition = altar.worldToLocal(holder.getWorldPosition(new THREE.Vector3()));
        const candlePosition = altar.worldToLocal(candle.getWorldPosition(new THREE.Vector3()));
        const flamePosition = altar.worldToLocal(flame.getWorldPosition(new THREE.Vector3()));
        expect(holderPosition.x).toBeCloseTo(x, 5);
        expect(holderPosition.z).toBeCloseTo(-0.04, 5);
        expect(Math.hypot(candlePosition.x - holderPosition.x, candlePosition.z - holderPosition.z)).toBeLessThanOrEqual(0.005);
        expect(Math.hypot(flamePosition.x - candlePosition.x, flamePosition.z - candlePosition.z)).toBeLessThanOrEqual(0.005);
        contact(boundsIn(holder).min.y, shelf.max.y);
        contact(boundsIn(candle).min.y, boundsIn(holder).max.y);
        contact(boundsIn(flame).min.y, boundsIn(candle).max.y);
      }
      for (const name of ['house-altar-offering-tray', 'house-altar-incense-bowl', 'house-altar-ash-pile', 'house-altar-fallen-urn', 'house-altar-tablet-base', 'house-altar-mirror-frame']) {
        contact(boundsIn(named(name)).min.y, shelf.max.y);
      }
      const tray = boundsIn(named('house-altar-offering-tray'));
      const bowl = boundsIn(named('house-altar-incense-bowl'));
      expect(tray.intersectsBox(bowl)).toBe(false);
      for (const x of [-0.09, 0, 0.09]) {
        const fruit = boundsIn(named(`house-altar-offering-fruit-${x}`));
        contact(fruit.min.y, tray.max.y);
        expect(fruit.min.x).toBeGreaterThanOrEqual(tray.min.x);
        expect(fruit.max.x).toBeLessThanOrEqual(tray.max.x);
        expect(fruit.min.z).toBeGreaterThanOrEqual(tray.min.z);
        expect(fruit.max.z).toBeLessThanOrEqual(tray.max.z);
      }
      for (let index = 0; index < 5; index++) {
        const stick = boundsIn(named(`house-altar-incense-stick-${index}`));
        expect(stick.min.y).toBeGreaterThan(shelf.max.y);
        expect(stick.min.y).toBeLessThan(bowl.max.y);
      }
      const tablet = named('house-altar-ancestor-tablet');
      contact(boundsIn(tablet).min.y, boundsIn(named('house-altar-tablet-base')).max.y);
      for (let index = 0; index < 4; index++) expect(named(`house-altar-ancestor-tablet-glyph-${index}`).parent).toBe(tablet);
      const mirror = named('house-altar-mirror-frame') as THREE.Mesh<THREE.BoxGeometry>;
      const arch = named('house-altar-mirror-arch');
      contact(boundsIn(arch, mirror).min.y, mirror.geometry.parameters.height / 2);
      const shroud = boundsIn(named('house-altar-torn-shroud'));
      expect(shroud.intersectsBox(boundsIn(tablet))).toBe(false);
      expect(shroud.intersectsBox(boundsIn(mirror))).toBe(false);
      const rail = boundsIn(named('house-altar-shroud-rail'));
      contact(shroud.max.y, rail.getCenter(new THREE.Vector3()).y);
      expect(rail.min.x).toBeLessThanOrEqual(shroud.min.x);
      expect(rail.max.x).toBeGreaterThanOrEqual(shroud.max.x);
      const cloth = boundsIn(named('house-altar-shelf-cloth'));
      contact(cloth.max.y, shelf.max.y);
      contact(cloth.min.z, shelf.max.z);
    } finally {
      world.dispose();
    }
  });

  it('replaces distant thatched huts with shared concrete architecture and transformed solid colliders', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (name: string) => world.scene.getObjectByName(name)!;
      const houses: THREE.Box3[] = [];
      const meshes: THREE.Mesh[] = [];
      const lane = new THREE.Box3(new THREE.Vector3(-1.95, -0.065, -26), new THREE.Vector3(1.95, 2, 6));
      for (let index = 0; index < 3; index++) {
        const hut = named(`distant-village-hut-${index}`);
        const primitives: THREE.Mesh[] = [];
        hut.traverse(object => { if (object instanceof THREE.Mesh) primitives.push(object); });
        meshes.push(...primitives);
        expect(primitives).toHaveLength(23);
        expect(primitives.length).toBeLessThanOrEqual(24);
        expect(hut.position.toArray()).toEqual([index === 1 ? -9.8 : 9.8 + index * 0.8, -0.065, -18.8 - index * 2.3]);
        expect(hut.rotation.y).toBeCloseTo((index - 1) * 0.22, 5);
        const bounds = new THREE.Box3().setFromObject(hut, true);
        expect(bounds.intersectsBox(lane)).toBe(false);
        for (const other of houses) expect(bounds.intersectsBox(other)).toBe(false);
        houses.push(bounds);
        for (const other of ['village-house', 'distant-bamboo-shadow', 'pond-banyan-silhouette', 'lane-left-fruit-tree', 'lane-right-fruit-tree']) {
          expect(bounds.intersectsBox(new THREE.Box3().setFromObject(named(other), true)), `${hut.name} overlaps ${other}`).toBe(false);
        }
        const wall = named(`distant-village-hut-wall-${index}`) as THREE.Mesh;
        expect(wall.material).toBe((named('house-front-wall-left') as THREE.Mesh).material);
        expect(wall.geometry).toBe((named('distant-village-hut-wall-0') as THREE.Mesh).geometry);
        for (const solid of [wall, ...primitives.filter(object => /-(foot|post|closed-door)-/.test(object.name))]) {
          const box = new THREE.Box3().setFromObject(solid);
          expect(world.colliders.some(collider => collider.min.distanceTo(box.min) + collider.max.distanceTo(box.max) < 0.00001)).toBe(true);
          expect(world.occluders).toContain(solid);
        }
        const inverse = hut.matrixWorld.clone().invert();
        const boxInHut = (object: THREE.Mesh) => {
          object.geometry.computeBoundingBox();
          return object.geometry.boundingBox!.clone().applyMatrix4(inverse.clone().multiply(object.matrixWorld));
        };
        const wallBox = boxInHut(wall);
        const ridge = boxInHut(named(`distant-village-hut-ridge-${index}`) as THREE.Mesh);
        for (const sideX of [-1, 1]) {
          for (const sideZ of [-1, 1]) {
            const foot = named(`distant-village-hut-foot-${index}-${sideX}-${sideZ}`);
            expect(Math.abs(new THREE.Box3().setFromObject(foot, true).min.y + 0.065)).toBeLessThanOrEqual(0.01);
          }
          const roof = named(`distant-village-hut-roof-${index}-${sideX}`) as THREE.Mesh<THREE.BoxGeometry>;
          expect(roof.geometry).not.toBeInstanceOf(THREE.ConeGeometry);
          expect(roof.material).toBe((named('house-thatch-base--1') as THREE.Mesh).material);
          const roofBox = boxInHut(roof);
          expect(wallBox.min.z - roofBox.min.z).toBeGreaterThanOrEqual(0.4);
          expect(roofBox.max.z - wallBox.max.z).toBeGreaterThanOrEqual(0.4);
          const endpoint = hut.worldToLocal(roof.localToWorld(new THREE.Vector3(-sideX * roof.geometry.parameters.width / 2, 0, 0)));
          expect(ridge.containsPoint(endpoint)).toBe(true);
          for (const end of [-1, 1]) {
            const rafter = named(`distant-village-hut-rafter-${index}-${sideX}-${end}`) as THREE.Mesh<THREE.BoxGeometry>;
            const top = roof.worldToLocal(rafter.localToWorld(new THREE.Vector3(0, rafter.geometry.parameters.height / 2, 0)));
            expect(top.y + roof.geometry.parameters.height / 2).toBeCloseTo(0.02, 4);
          }
        }
        const wallBounds = new THREE.Box3().setFromObject(wall);
        const player = new PlayerController();
        player.reset({ position: [wallBounds.getCenter(new THREE.Vector3()).x, 1.6, wallBounds.max.z + 1], yaw: 0, pitch: 0, crouching: false });
        player.keys.add('KeyW');
        for (let frame = 0; frame < 45; frame++) advancePlayer(player, 0.05, world.colliders, true);
        expect(player.camera.position.z).toBeGreaterThanOrEqual(wallBounds.max.z + 0.23 - 0.001);
      }
      expect(new Set(meshes.filter(object => /-foot-/.test(object.name)).map(object => object.geometry)).size).toBe(1);
      expect(new Set(meshes.filter(object => /-roof-/.test(object.name)).map(object => object.geometry)).size).toBe(1);
    } finally {
      world.dispose();
    }
  });

  it('guides the mud lane with an oil lantern and faded cloth strips instead of modern markers', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      expect(named.has('route-marker-well')).toBe(true);
      expect(named.has('pond-water')).toBe(true);
      expect(named.has('yard-old-haystack')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('pond-reed-')).length).toBeGreaterThanOrEqual(4);
      expect(named.has('route-marker-oil-lantern')).toBe(true);
      expect(named.has('route-marker-oil-lantern-glow')).toBe(true);
      const cloth = [...named.entries()].filter(([name]) => name.startsWith('route-marker-cloth-strip-'));
      expect(cloth.length).toBeGreaterThanOrEqual(2);
      for (const [, object] of cloth) {
        const material = (object as THREE.Mesh).material as THREE.MeshToonMaterial;
        expect(material).toBeInstanceOf(THREE.MeshToonMaterial);
        expect(material.emissive.getHex()).toBe(0x000000);
      }
    } finally {
      world.dispose();
    }
  });

  it('applies procedural weathered daub, wattle, and thatch textures and caged oil lanterns', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const daub = named.get('house-front-wall-left') as THREE.Mesh;
      const roof = named.get('house-thatch-base--1') as THREE.Mesh;
      const wattle = named.get('house-exposed-wattle-left') as THREE.Mesh;
      expect((daub.material as THREE.MeshToonMaterial).map).toBeInstanceOf(THREE.Texture);
      expect((roof.material as THREE.MeshToonMaterial).map).toBeInstanceOf(THREE.Texture);
      expect((wattle.material as THREE.MeshToonMaterial).map).toBeInstanceOf(THREE.Texture);
      expect(named.has('house-porch-oil-lantern-cage')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glass')).toBe(true);
      expect(named.has('house-porch-oil-lantern-flame')).toBe(true);
      expect(named.has('house-porch-oil-lantern-glow')).toBe(true);
    } finally {
      world.dispose();
    }
  });

  it.each([2, 4, 10, 30, 60])('hits the exact closed gate seam after 2.2 logical seconds walking from spawn at %i FPS', fps => {
    const world = createWorld();
    try {
      const gate = world.targets.find(target => target.id === 'village-gate')!;
      const leaves = ['left', 'right'].map(side => world.scene.getObjectByName(`village-gate-${side}-door-leaf`)!);
      const player = new PlayerController();
      player.reset(world.spawn);
      player.keys.add('KeyW');
      let remaining = 2.2;
      while (remaining > Number.EPSILON) {
        const elapsed = Math.min(1 / fps, remaining);
        advancePlayer(player, elapsed, world.colliders, true);
        remaining -= elapsed;
      }
      expect(player.camera.position.x).toBe(0);
      expect(player.camera.position.y).toBe(1.6);
      expect(player.camera.position.z).toBeCloseTo(0.44, 12);
      expect(player.yaw).toBe(0);
      expect(player.pitch).toBe(0);
      world.scene.updateMatrixWorld(true);
      const bounds = leaves.map(leaf => new THREE.Box3().setFromObject(leaf, true));
      expect(bounds[0].max.x === 0).toBe(true);
      expect(bounds[1].min.x === 0).toBe(true);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(0, 0), player.camera);
      ray.far = 2.5;
      const hits = ray.intersectObject(gate.object, true);
      const latch = world.scene.getObjectByName('village-gate-wooden-latch')!;
      expect(new Set(hits.map(hit => hit.object))).toEqual(new Set([...leaves, latch]));
      for (const hit of hits) {
        expect(hit.object.visible).toBe(true);
        expect(hit.distance).toBeLessThanOrEqual(gate.reach!);
      }
    } finally {
      world.dispose();
    }
  });

  it('keeps actual gate panels, stable colliders, and opaque leaves synchronized at 0, 18, and 90 degrees', () => {
    const world = createWorld();
    try {
      const leaves = ['left', 'right'].map(side => world.scene.getObjectByName(`village-gate-${side}-door-leaf`)!);
      const pivots = ['left', 'right'].map(side => world.scene.getObjectByName(`door-village-gate-${side}`)!);
      const colliders = leaves.map(leaf => world.colliders.find(collider => collider.equals(new THREE.Box3().setFromObject(leaf)))!);
      const colliderRefs = [...world.colliders];
      const occluderRefs = [...world.occluders];
      const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0.44), new THREE.Vector3(0, 0, -1), 0, 2.5);
      const passage = new THREE.Box3(new THREE.Vector3(-0.45, 0.2, -1.5), new THREE.Vector3(0.45, 1.7, -1.2));
      expect(colliders.every(Boolean)).toBe(true);
      for (const degrees of [0, 18, 90]) {
        const state = { phase: 'playing', doors: {
          'village-gate': { open: degrees === 90 }, 'house-front': { open: false },
        } } as never;
        for (let frame = 0; frame < 600; frame++) world.update(1 / 60, {
          state, peekingDoorId: degrees === 18 ? 'village-gate' : null, time: frame / 60,
        });
        expect(world.colliders).toHaveLength(colliderRefs.length);
        expect(world.occluders).toHaveLength(occluderRefs.length);
        colliderRefs.forEach((collider, index) => expect(world.colliders[index]).toBe(collider));
        occluderRefs.forEach((occluder, index) => expect(world.occluders[index]).toBe(occluder));
        for (let index = 0; index < leaves.length; index++) {
          const leaf = leaves[index];
          expect(pivots[index].rotation.y).toBeCloseTo(THREE.MathUtils.degToRad(degrees * (index === 0 ? 1 : -1)), 12);
          leaf.updateMatrix();
          expect(leaf.matrixWorld.equals(new THREE.Matrix4().multiplyMatrices(leaf.parent!.matrixWorld, leaf.matrix))).toBe(true);
          expect(colliders[index].equals(new THREE.Box3().setFromObject(leaf, true))).toBe(true);
          expect(world.occluders.filter(object => object === leaf)).toHaveLength(1);
        }
        expect(colliders.some(collider => collider.intersectsBox(passage))).toBe(degrees !== 90);
        const hits = ray.intersectObjects(leaves);
        if (degrees === 0) {
          expect(new Set(hits.map(hit => hit.object))).toEqual(new Set(leaves));
          expect(colliders[0].max.x === 0).toBe(true);
          expect(colliders[1].min.x === 0).toBe(true);
        } else {
          expect(hits).toHaveLength(0);
        }
        const player = new PlayerController();
        player.reset({ position: [0, 1.6, -0.5], yaw: 0, pitch: 0, crouching: false });
        player.keys.add('KeyW');
        for (let frame = 0; frame < 80; frame++) advancePlayer(player, 0.05, world.colliders, true);
        if (degrees === 90) expect(player.camera.position.z).toBeLessThan(-2.5);
        else expect(player.camera.position.z).toBeGreaterThan(-1.35);
      }
    } finally {
      world.dispose();
    }
  }, 60000);

  it('publishes usable gate and house door targets whose actions follow the live door state', () => {
    const world = createWorld();
    try {
      const gate = world.targets.find(item => item.id === 'village-gate');
      const front = world.targets.find(item => item.id === 'house-front');
      expect(gate?.actions).toEqual(['open']);
      expect(front?.actions).toEqual(['open']);

      const closedGate = { phase: 'playing', doors: {
        'village-gate': { open: false }, 'house-front': { open: false },
      } } as never;
      world.update(0, { state: closedGate, time: 0 });
      expect(world.scene.getObjectByName('door-village-gate-left')!.rotation.y).toBeCloseTo(0, 3);
      const doorway = new THREE.Box3(new THREE.Vector3(-0.28, 0.2, -1.5), new THREE.Vector3(0.28, 1.7, -1.2));
      expect(world.colliders.some(collider => collider.intersectsBox(doorway))).toBe(true);

      const openGate = { phase: 'playing', doors: {
        'village-gate': { open: true }, 'house-front': { open: false },
      } } as never;
      for (let i = 0; i < 120; i++) world.update(1 / 60, { state: openGate, time: i / 60 });
      expect(world.scene.getObjectByName('door-village-gate-left')!.rotation.y).toBeGreaterThan(1.2);
      expect(gate?.actions).toEqual(['close']);
      expect(world.colliders.some(collider => collider.intersectsBox(doorway))).toBe(false);
    } finally {
      world.dispose();
    }
  });

  it('blocks closed or peeking doors for PlayerController while allowing walkthrough when open', () => {
    const world = createWorld();
    try {
      const closedGate = { phase: 'playing', doors: {
        'village-gate': { open: false }, 'house-front': { open: false },
      } } as never;
      world.update(0, { state: closedGate, time: 0 });

      const blockedPlayer = new PlayerController();
      blockedPlayer.reset({ position: [0, 1.6, -0.5], yaw: 0, pitch: 0, crouching: false });
      blockedPlayer.keys.add('KeyW');
      for (let i = 0; i < 60; i++) advancePlayer(blockedPlayer, 1 / 20, world.colliders, true);
      expect(blockedPlayer.camera.position.z).toBeGreaterThan(-1.35);

      const openHouse = { phase: 'playing', doors: {
        'village-gate': { open: true }, 'house-front': { open: true },
      } } as never;
      for (let i = 0; i < 120; i++) world.update(1 / 60, { state: openHouse, time: i / 60 });

      const gatePlayer = new PlayerController();
      gatePlayer.reset({ position: [0, 1.6, -0.5], yaw: 0, pitch: 0, crouching: false });
      gatePlayer.keys.add('KeyW');
      for (let i = 0; i < 80; i++) advancePlayer(gatePlayer, 1 / 20, world.colliders, true);
      expect(gatePlayer.camera.position.z).toBeLessThan(-2.5);

      const housePlayer = new PlayerController();
      housePlayer.reset({ position: [3.8, 1.6, -3.4], yaw: 0, pitch: 0, crouching: false });
      housePlayer.keys.add('KeyW');
      for (let i = 0; i < 90; i++) advancePlayer(housePlayer, 1 / 20, world.colliders, true);

      expect(housePlayer.camera.position.z).toBeLessThan(-8.8);
    } finally {
      world.dispose();
    }
  });

  it('rebuilds the main house as a haunted, ominous ruin with scorch marks, dead vines, a boarded window, and a watching glint', () => {
    const world = createWorld();
    try {
      const named = new Map<string, THREE.Object3D>();
      world.scene.traverse(object => named.set(object.name, object));
      const house = named.get('village-house')!;
      expect(Math.abs(house.rotation.z)).toBeGreaterThan(0);
      expect(named.has('house-fire-scorch-scar-back')).toBe(true);
      expect(named.has('house-fire-scorch-scar-side')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('house-dead-vine-')).length).toBeGreaterThanOrEqual(4);
      expect([...named.keys()].filter(name => name.startsWith('house-cobweb-')).length).toBeGreaterThanOrEqual(2);
      expect(named.has('house-boarded-window')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('house-boarded-window-plank-')).length).toBeGreaterThanOrEqual(4);
      expect(named.has('house-altar-torn-shroud')).toBe(true);
      expect(named.has('house-door-hanging-shroud')).toBe(true);
      expect(named.has('house-haunted-alcove')).toBe(true);
      expect([...named.keys()].filter(name => name.startsWith('house-watching-glint-')).length).toBe(2);
      expect(named.has('house-roof-collapse-hole')).toBe(true);

      world.scene.updateMatrixWorld(true);
      expect(named.get('house-front-door-frame-left')).toBeDefined();
    } finally {
      world.dispose();
    }
  });

  it('publishes finite world-space colliders and mesh occluders for body and flashlight tests', () => {
    const world = createWorld();
    try {
      expect(world.colliders.length).toBeGreaterThanOrEqual(8);
      for (const collider of world.colliders) {
        expect(collider.isEmpty()).toBe(false);
        for (const value of [...collider.min.toArray(), ...collider.max.toArray()]) expect(Number.isFinite(value)).toBe(true);
      }

      expect(world.occluders.length).toBeGreaterThanOrEqual(8);
      expect(world.occluders.every(object => object instanceof THREE.Mesh)).toBe(true);
      world.scene.updateMatrixWorld(true);
      const wall = world.occluders.find(object => object.name === 'house-back-wall');
      expect(wall).toBeDefined();
      const ray = new THREE.Raycaster(new THREE.Vector3(5.5, 1.3, -2), new THREE.Vector3(0, 0, -1), 0, 12);
      expect(ray.intersectObject(wall!, true).length).toBeGreaterThan(0);
    } finally {
      world.dispose();
    }
  });

  it('keeps relocated vegetation and hay clear of the house triangles, neighbors and five walkable routes', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (name: string) => {
        const object = world.scene.getObjectByName(name);
        if (!object) throw new Error(`Missing spatial audit object ${name}`);
        return object;
      };
      const house = named('village-house');
      const houseInverse = house.matrixWorld.clone().invert();
      const boundsIn = (object: THREE.Object3D, frame = new THREE.Matrix4()) => {
        const bounds = new THREE.Box3();
        const point = new THREE.Vector3();
        object.traverse(child => {
          if (!(child instanceof THREE.Mesh)) return;
          const positions = child.geometry.getAttribute('position');
          const matrix = frame.clone().multiply(child.matrixWorld);
          for (let index = 0; index < positions.count; index++) bounds.expandByPoint(point.fromBufferAttribute(positions, index).applyMatrix4(matrix));
        });
        return bounds;
      };
      const box = (min: [number, number, number], max: [number, number, number]) => new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
      const routes = [
        { name: 'main-lane-spawn-to-house-turn', box: box([-0.45, 0.2, -4], [0.45, 2.1, 4.4]), frame: new THREE.Matrix4() },
        { name: 'house-front-turn', box: box([-0.45, 0.2, -3.85], [4.25, 2.1, -2.95]), frame: new THREE.Matrix4() },
        { name: 'house-door-to-interior', box: box([-0.45, 0.25, -2.6], [0.45, 2.1, 3.5]), frame: houseInverse },
        { name: 'lane-left-bypass-marker', box: box([-1.55, 0.2, -13], [-0.65, 2.1, -3.6]), frame: new THREE.Matrix4() },
        { name: 'lane-right-bypass-marker', box: box([0.95, 0.2, -13], [1.85, 2.1, -3.6]), frame: new THREE.Matrix4() },
      ];
      const moved = [
        { name: 'banana-by-house', position: [10.3, -0.065, -9.5] },
        { name: 'yard-old-haystack', position: [9.4, -0.065, -5.4] },
        { name: 'lane-right-fruit-tree', position: [10.5, -0.065, -12.3] },
      ];
      const neighbors = [
        'pond-banyan-silhouette', 'lane-left-fruit-tree', 'distant-bamboo-shadow', 'banana-by-pond',
        'route-marker-well', 'broken-wooden-cart', 'pond-side-verge',
        'distant-village-hut-0', 'distant-village-hut-1', 'distant-village-hut-2',
      ];
      const structures: THREE.Mesh[] = [];
      house.traverse(object => {
        if (object instanceof THREE.Mesh && object.geometry instanceof THREE.BoxGeometry && /wall|thatch-base|roof-rafter|eave/.test(object.name)) structures.push(object);
      });
      expect(structures.length).toBeGreaterThan(15);
      const houseBounds = boundsIn(house, houseInverse);
      for (const entry of moved) {
        const group = named(entry.name);
        expect(group.position.toArray()).toEqual(entry.position);
        expect(boundsIn(group, houseInverse).min.x - houseBounds.max.x).toBeGreaterThanOrEqual(0.25);
        const worldBounds = boundsIn(group);
        for (const neighbor of [...neighbors, ...moved.filter(other => other.name !== entry.name).map(other => other.name)]) {
          expect(worldBounds.intersectsBox(boundsIn(named(neighbor))), `${entry.name} overlaps ${neighbor}`).toBe(false);
        }
        for (const route of routes) {
          const size = route.box.getSize(new THREE.Vector3());
          expect(Math.min(size.x, size.z)).toBeGreaterThanOrEqual(0.9 - 0.000001);
          expect(boundsIn(group, route.frame).intersectsBox(route.box), `${entry.name} blocks ${route.name}`).toBe(false);
        }
        for (const structure of structures) {
          structure.geometry.computeBoundingBox();
          const localBox = structure.geometry.boundingBox!;
          let triangleHits = 0;
          group.traverse(object => {
            if (!(object instanceof THREE.Mesh)) return;
            const transform = structure.matrixWorld.clone().invert().multiply(object.matrixWorld);
            const positions = object.geometry.getAttribute('position');
            const indices = object.geometry.index;
            const triangle = new THREE.Triangle();
            const count = indices ? indices.count : positions.count;
            for (let index = 0; index < count; index += 3) {
              triangle.a.fromBufferAttribute(positions, indices ? indices.getX(index) : index).applyMatrix4(transform);
              triangle.b.fromBufferAttribute(positions, indices ? indices.getX(index + 1) : index + 1).applyMatrix4(transform);
              triangle.c.fromBufferAttribute(positions, indices ? indices.getX(index + 2) : index + 2).applyMatrix4(transform);
              if (localBox.intersectsTriangle(triangle)) triangleHits++;
            }
          });
          expect(triangleHits, `${entry.name} penetrates ${structure.name}`).toBe(0);
        }
      }
      for (const name of ['lane-right-fruit-tree-trunk', 'yard-old-haystack-pole', 'yard-old-haystack-lower']) {
        const bounds = new THREE.Box3().setFromObject(named(name));
        expect(world.colliders.some(collider => collider.min.distanceTo(bounds.min) + collider.max.distanceTo(bounds.max) < 0.00001)).toBe(true);
      }
    } finally {
      world.dispose();
    }
  });

  it('uses supported altar-only candle flames and one warm local light without changing oil lamps', () => {
    const world = createWorld();
    try {
      const named = (name: string) => world.scene.getObjectByName(name)!;
      const altar = named('house-ancestral-altar-shelf');
      const glow = named('house-altar-candle-glow') as THREE.PointLight;
      const oilFlames = ['gate-warm-lantern-flame', 'house-porch-oil-lantern-flame', 'route-marker-oil-lantern-flame'].map(name => named(name) as THREE.Mesh<THREE.ConeGeometry, THREE.MeshToonMaterial>);
      const flames = [-0.5, 0.5].map(x => named(`house-altar-candle-flame-${x}`) as THREE.Mesh<THREE.ConeGeometry, THREE.MeshToonMaterial>);
      expect(flames[0].material).toBe(flames[1].material);
      for (const flame of flames) {
        expect(flame.parent).toBe(altar);
        expect(flame.geometry.parameters.radius).toBeCloseTo(0.034, 6);
        expect(flame.geometry.parameters.height).toBeCloseTo(0.09, 6);
        expect(flame.position.y).toBeCloseTo(1.355, 6);
        expect(flame.position.y - flame.geometry.parameters.height / 2).toBeCloseTo(1.31, 6);
        expect(flame.material.emissiveIntensity).toBe(4.8);
        expect(flame.material.emissive.getHex()).toBe(0xffae34);
        expect(flame.material.transparent).toBe(false);
        expect(flame.material.opacity).toBe(1);
        expect(flame.userData.outlineParameters.visible).toBe(false);
        expect(world.occluders).not.toContain(flame);
        for (const oil of oilFlames) expect(flame.material).not.toBe(oil.material);
      }
      for (const oil of oilFlames) {
        expect(oil.material).toBe(oilFlames[0].material);
        expect(oil.material.emissiveIntensity).toBe(1.55);
        expect(oil.geometry.parameters.radius).toBeCloseTo(0.036, 6);
        expect(oil.geometry.parameters.height).toBeCloseTo(0.12, 6);
      }
      expect(glow.parent).toBe(altar);
      expect(glow.position.toArray()).toEqual([0, 1.42, 0.25]);
      expect(glow.intensity).toBe(14.5);
      expect(glow.distance).toBe(6.5);
      expect(glow.decay).toBe(1.4);
      expect(glow.castShadow).toBe(false);
      const campaignLevels = world.scene.getObjectByName('campaign-levels')!;
      expect(campaignLevels).toBeDefined();
      let lightCount = 0;
      world.scene.traverse(object => {
        if (!(object instanceof THREE.PointLight)) return;
        let ancestor: THREE.Object3D | null = object;
        while (ancestor && ancestor !== campaignLevels) ancestor = ancestor.parent;
        if (!ancestor) lightCount++;
      });
      expect(lightCount).toBe(6);
      for (let frame = 0; frame < 180; frame++) {
        world.update(1 / 60, { state: { phase: 'playing' } as never, time: frame / 60 });
        expect(glow.intensity).toBeCloseTo(14.5 + Math.sin(frame / 60 * 6.3 + 2.6) * 0.45 + Math.sin(frame / 60 * 13.7 + 2.6 * 1.7) * 0.22, 8);
        expect(glow.intensity).toBeGreaterThanOrEqual(14.5 - 0.67);
        expect(glow.intensity).toBeLessThanOrEqual(14.5 + 0.67);
      }
      const altarMaterialDispose = vi.spyOn(flames[0].material, 'dispose');
      world.dispose();
      world.dispose();
      expect(altarMaterialDispose).toHaveBeenCalledTimes(1);
    } finally {
      world.dispose();
    }
  });

  it('creates deterministic opaque periodic concrete maps without repeated halves and disposes each shared map once', () => {
    const first = createWorld();
    const second = createWorld();
    const maps = (scene: THREE.Scene) => {
      const found = new Set<THREE.DataTexture>();
      const campaignLevels = scene.getObjectByName('campaign-levels');
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        let ancestor: THREE.Object3D | null = object;
        while (ancestor && ancestor !== campaignLevels) ancestor = ancestor.parent;
        if (ancestor) return;
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          const map = (material as THREE.MeshToonMaterial).map;
          if (map instanceof THREE.DataTexture && /concrete|column-weather/.test(map.name)) found.add(map);
        }
      });
      return [...found].sort((a, b) => a.name.localeCompare(b.name));
    };
    try {
      const textures = maps(first.scene);
      const copies = maps(second.scene);
      expect(textures).toHaveLength(4);
      expect(copies.map(map => map.name)).toEqual(textures.map(map => map.name));
      for (let index = 0; index < textures.length; index++) {
        const map = textures[index];
        const { data, width, height } = map.image;
        expect(map.format).toBe(THREE.RGBAFormat);
        expect(map.repeat.toArray()).toEqual([1, 1]);
        expect(map.wrapS).toBe(THREE.RepeatWrapping);
        expect(map.wrapT).toBe(THREE.RepeatWrapping);
        expect(width).toBe(height);
        expect(width).toBeLessThanOrEqual(map.name.includes('column') ? 128 : 256);
        expect(data).toBeInstanceOf(Uint8Array);
        if (!(data instanceof Uint8Array)) throw new Error('Concrete map must contain RGBA bytes');
        expect(data.length).toBe(width * height * 4);
        expect(Array.from(data).every(Number.isFinite)).toBe(true);
        expect(data).toEqual(copies[index].image.data);
        let sum = 0;
        let squareSum = 0;
        let horizontalDifference = 0;
        let verticalDifference = 0;
        let seamDifference = 0;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            expect(data[offset + 3]).toBe(255);
            sum += data[offset];
            squareSum += data[offset] ** 2;
            if (x < width / 2) horizontalDifference += Math.abs(data[offset] - data[(y * width + x + width / 2) * 4]);
            if (y < height / 2) verticalDifference += Math.abs(data[offset] - data[((y + height / 2) * width + x) * 4]);
          }
          for (let channel = 0; channel < 4; channel++) {
            seamDifference += Math.abs(data[y * width * 4 + channel] - data[(y * width + width - 1) * 4 + channel]);
            seamDifference += Math.abs(data[y * 4 + channel] - data[((height - 1) * width + y) * 4 + channel]);
          }
        }
        const count = width * height;
        expect(squareSum / count - (sum / count) ** 2).toBeGreaterThan(30);
        expect(horizontalDifference / (count / 2)).toBeGreaterThan(5);
        expect(verticalDifference / (count / 2)).toBeGreaterThan(5);
        expect(seamDifference).toBe(0);
      }
      const disposeSpies = textures.map(map => vi.spyOn(map, 'dispose'));
      first.dispose();
      first.dispose();
      expect(disposeSpies.every(spy => spy.mock.calls.length === 1)).toBe(true);
    } finally {
      first.dispose();
      second.dispose();
    }
  });

  it('isolates the worn contact metal to the bridge lever grip and pawl', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (objectName: string) => {
        const matches: THREE.Object3D[] = [];
        world.scene.traverse(object => { if (object.name === objectName) matches.push(object); });
        expect(matches, `${objectName} must exist exactly once`).toHaveLength(1);
        expect(matches[0]).toBeInstanceOf(THREE.Mesh);
        expect(new THREE.Box3().setFromObject(matches[0]).isEmpty(), `${objectName} must have actual geometry`).toBe(false);
        return matches[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshToonMaterial>;
      };
      const grip = named('level06-bridge-lever-grip');
      const pawl = named('level06-bridge-lever-pawl');
      const ratchet = named('level06-bridge-lever-ratchet-plate');
      const material = grip.material;
      expect(material).toBeInstanceOf(THREE.MeshToonMaterial);
      expect(pawl.material).toBeInstanceOf(THREE.MeshToonMaterial);
      expect(pawl.material).toBe(material);
      expect.soft(material === ratchet.material, 'contact metal must be isolated from the rusted iron palette').toBe(false);
      expect(material.color.getHex()).toBe(0xb39b79);
      expect(material.emissive.getHex()).toBe(0x000000);
      expect(material.transparent).toBe(false);
      expect(material.opacity).toBe(1);
      expect(material.gradientMap).toBe(ratchet.material.gradientMap);
      const users: string[] = [];
      world.scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        if ((Array.isArray(object.material) ? object.material : [object.material]).includes(material)) users.push(object.name);
      });
      expect(users.sort()).toEqual(['level06-bridge-lever-grip', 'level06-bridge-lever-pawl']);
      for (const iron of [ratchet, named('level06-bridge-lever-collar'), ...[0, 1, 2].map(index => named(`level06-fold-bridge-iron-strap-${index}`))]) {
        expect(iron.material.color.getHex(), iron.name).toBe(0x43352c);
      }
    } finally {
      world.dispose();
    }
  });

  it.each([[1280, 720], [1280, 800]])('keeps the flat bridge pawl readable without expanding the lever collider at %ix%i', (width, height) => {
    vi.stubGlobal('innerWidth', width);
    vi.stubGlobal('innerHeight', height);
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (name: string) => {
        const matches: THREE.Object3D[] = [];
        world.scene.traverse(object => { if (object.name === name) matches.push(object); });
        expect(matches, name + ' must exist exactly once').toHaveLength(1);
        return matches[0];
      };
      const lever = named('level06-bridge-lever');
      const pawl = named('level06-bridge-lever-pawl') as THREE.Mesh<THREE.BoxGeometry, THREE.MeshToonMaterial>;
      const grip = named('level06-bridge-lever-grip') as THREE.Mesh<THREE.BufferGeometry, THREE.MeshToonMaterial>;
      expect(lever).toBeInstanceOf(THREE.Group);
      expect(pawl).toBeInstanceOf(THREE.Mesh);
      expect(grip).toBeInstanceOf(THREE.Mesh);
      expect.soft(pawl.geometry).toBeInstanceOf(THREE.BoxGeometry);
      const { width: pawlWidth, height: pawlHeight, depth: pawlDepth } = pawl.geometry.parameters;
      expect.soft([pawlWidth, pawlHeight, pawlDepth]).toEqual([0.04, 0.26, 0.065]);
      expect(pawl.position.toArray()).toEqual([-0.06, 1.14, 0.12]);
      expect([pawl.rotation.x, pawl.rotation.y, pawl.rotation.z]).toEqual([1.2, 0, 0]);
      expect(pawl.parent).toBe(lever);
      expect(pawl.material).toBe(grip.material);
      expect(pawl.material.color.getHex()).toBe(0xb39b79);
      expect(world.occluders.filter(object => object === pawl)).toHaveLength(1);
      const withoutPawl = new THREE.Box3();
      lever.traverse(object => {
        if (object instanceof THREE.Mesh && object !== pawl) withoutPawl.union(new THREE.Box3().setFromObject(object));
      });
      const leverBox = new THREE.Box3().setFromObject(lever);
      expect(leverBox.isEmpty()).toBe(false);
      expect(leverBox.containsBox(new THREE.Box3().setFromObject(pawl))).toBe(true);
      expect(leverBox.equals(withoutPawl)).toBe(true);
      const colliders = world.colliders.filter(collider => collider.equals(leverBox));
      expect(colliders).toHaveLength(1);
      expect(colliders[0].equals(withoutPawl)).toBe(true);
      const presenter = world.cutscenes!;
      presenter.begin({ id: 'cs6', pose: { position: [0, 1.6, 4.4], yaw: 0.3, pitch: -0.1, crouching: false }, reducedMotion: false });
      expect(presenter.update(2.5)).toBe(false);
      const camera = presenter.camera as THREE.PerspectiveCamera;
      camera.updateMatrixWorld(true);
      const eye = new THREE.Vector3(-14.825606694295978, 1.6, -15.68890974068524);
      const look = new THREE.Vector3(-16.825606694295978, 1.3383181603050045, -17.68890974068524);
      expect(camera.position.distanceTo(eye)).toBeLessThanOrEqual(1e-6);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(look.clone().sub(eye).normalize())).toBeLessThanOrEqual(1e-6);
      expect(camera.aspect).toBe(width / height);
      const union = new THREE.Box3();
      for (const object of [pawl, grip, named('level06-fold-bridge-leaf')]) union.union(new THREE.Box3().setFromObject(object));
      expect(union.getCenter(new THREE.Vector3()).distanceTo(look)).toBeLessThanOrEqual(1e-6);
      const positions = pawl.geometry.getAttribute('position');
      expect(positions.count).toBeGreaterThan(0);
      const points = Array.from({ length: positions.count }, (_, index) => new THREE.Vector3().fromBufferAttribute(positions, index));
      points.push(new THREE.Vector3(0, -0.13, 0), new THREE.Vector3(0, 0.13, 0));
      const pixels = points.map(point => {
        const ndc = point.applyMatrix4(pawl.matrixWorld).project(camera);
        expect(ndc.toArray().every(Number.isFinite)).toBe(true);
        expect(Math.abs(ndc.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(ndc.y)).toBeLessThanOrEqual(1);
        expect(ndc.z).toBeGreaterThanOrEqual(-1);
        expect(ndc.z).toBeLessThanOrEqual(1);
        return new THREE.Vector2((ndc.x + 1) * width / 2, (1 - ndc.y) * height / 2);
      });
      const caps = pixels.slice(positions.count);
      const axis = caps[1].clone().sub(caps[0]);
      expect(axis.length()).toBeGreaterThan(0);
      const perpendicular = new THREE.Vector2(-axis.y, axis.x).normalize();
      const scalars = pixels.slice(0, positions.count).map(point => point.dot(perpendicular));
      const thickness = Math.max(...scalars) - Math.min(...scalars);
      expect.soft(thickness).toBeGreaterThanOrEqual(16);
    } finally {
      world.dispose();
      vi.unstubAllGlobals();
    }
  });

  it.each([
    'level06-fold-bridge-leaf',
    'level06-bridge-lever-grip',
    'level06-bridge-lever-pawl',
  ])('keeps the center and all bounds of %s within the landing lantern reach margin', name => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const named = (objectName: string) => {
        const matches: THREE.Object3D[] = [];
        world.scene.traverse(object => { if (object.name === objectName) matches.push(object); });
        expect(matches, `${objectName} must exist exactly once`).toHaveLength(1);
        const bounds = new THREE.Box3().setFromObject(matches[0]);
        expect(bounds.isEmpty(), `${objectName} must have actual geometry`).toBe(false);
        return { object: matches[0], bounds };
      };
      const lantern = named('level06-landing-oil-lantern-cage');
      const matches: THREE.PointLight[] = [];
      world.scene.traverse(object => {
        if (object.name === 'level06-landing-lantern-glow' && object instanceof THREE.PointLight) matches.push(object);
      });
      expect(matches).toHaveLength(1);
      const light = matches[0];
      expect(light.parent).toBe(lantern.object);
      const { bounds } = named(name);
      const points = [bounds.getCenter(new THREE.Vector3()), ...[bounds.min.x, bounds.max.x].flatMap(x =>
        [bounds.min.y, bounds.max.y].flatMap(y => [bounds.min.z, bounds.max.z].map(z => new THREE.Vector3(x, y, z))))];
      const position = light.getWorldPosition(new THREE.Vector3());
      for (const [index, point] of points.entries()) {
        expect.soft(point.distanceTo(position), `${name} ${index === 0 ? 'center' : `corner ${index}`}`).toBeLessThanOrEqual(light.distance * 0.9);
      }
    } finally {
      world.dispose();
    }
  });

  it('preserves the landing lantern pose and flicker phase without allocating resources during updates', () => {
    const world = createWorld();
    try {
      const matches: THREE.Object3D[] = [];
      world.scene.traverse(object => { if (object.name === 'level06-landing-lantern-glow') matches.push(object); });
      expect(matches).toHaveLength(1);
      expect(matches[0]).toBeInstanceOf(THREE.PointLight);
      const light = matches[0] as THREE.PointLight;
      const parent = light.parent;
      expect(parent?.name).toBe('level06-landing-oil-lantern-cage');
      expect(new THREE.Box3().setFromObject(parent!).isEmpty()).toBe(false);
      const uuid = light.uuid;
      const inventory = () => {
        let objects = 0;
        let lights = 0;
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        const textures = new Set<THREE.Texture>();
        world.scene.traverse(object => {
          objects++;
          if (object instanceof THREE.Light) lights++;
          if (!(object instanceof THREE.Mesh)) return;
          geometries.add(object.geometry);
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
            materials.add(material);
            for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
          }
        });
        return [objects, lights, geometries.size, materials.size, textures.size, world.colliders.length, world.occluders.length, world.targets.length];
      };
      const before = inventory();
      expect(before.every(count => count > 0)).toBe(true);
      for (const [time, intensity] of [
        [0, 9.501017457771704],
        [0.25, 8.947142661452492],
        [0.5, 8.486047991724254],
        [1, 9.275363514161787],
        [2, 9.24546070832223],
      ]) {
        world.update(0, { state: { phase: 'playing' } as never, time });
        expect.soft(light.intensity).toBeCloseTo(intensity, 8);
        expect.soft(light.intensity).toBeGreaterThanOrEqual(8.33 - 1e-6);
        expect.soft(light.intensity).toBeLessThanOrEqual(9.67 + 1e-6);
        expect(light.uuid).toBe(uuid);
        expect(light.parent).toBe(parent);
        expect(light.position.toArray()).toEqual([0, -0.01, 0]);
        expect(light.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(-13.42, 1.715, -16.3))).toBeLessThanOrEqual(1e-6);
        expect(light.color.getHex()).toBe(0xffa24e);
        expect(light.decay).toBe(2);
        expect(light.castShadow).toBe(false);
        expect(inventory()).toEqual(before);
      }
    } finally {
      world.dispose();
    }
  });

  it('keeps world geometry stable on update and disposes all owned mesh resources', () => {
    const world = createWorld();
    const geometry = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    world.scene.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      geometry.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    });
    expect(geometry.size).toBeGreaterThan(10);
    expect(materials.size).toBeGreaterThan(5);

    const before = world.colliders.map(collider => collider.clone());
    world.update(2, { state: { phase: 'playing' } as never, time: 2 });
    expect(world.colliders).toHaveLength(before.length);
    expect(world.colliders.map(collider => [collider.min.toArray(), collider.max.toArray()])).toEqual(
      before.map(collider => [collider.min.toArray(), collider.max.toArray()]),
    );

    const disposedGeometry = [...geometry].map(item => vi.spyOn(item, 'dispose'));
    const disposedMaterials = [...materials].map(item => vi.spyOn(item, 'dispose'));
    world.dispose();
    world.dispose();
    expect(disposedGeometry.every(spy => spy.mock.calls.length === 1)).toBe(true);
    expect(disposedMaterials.every(spy => spy.mock.calls.length === 1)).toBe(true);
  });
});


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
      const candidate = result.find((value): value is DoorRuntime => value !== null && typeof value === 'object'
        && 'group' in value && value.group instanceof THREE.Group && value.group.name === 'village-gate-hinged-panels'
        && 'leaf' in value && value.leaf instanceof THREE.Mesh && 'collider' in value && value.collider instanceof THREE.Box3
        && 'canPrepareRunPose' in value && typeof value.canPrepareRunPose === 'function'
        && 'prepareRunPose' in value && typeof value.prepareRunPose === 'function'
        && 'update' in value && typeof value.update === 'function' && 'dispose' in value && typeof value.dispose === 'function');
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

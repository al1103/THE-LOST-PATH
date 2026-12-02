import * as THREE from 'three';

const DOOR_ENDPOINT_EPSILON = 1e-6;

export interface DoorSpec {
  parent: THREE.Object3D;
  id: string;
  position: [number, number, number];
  width: number;
  height: number;
  thickness: number;
  swingDirection: 1 | -1;
  hinge: 'left' | 'right';
  material: THREE.Material;
  handleMaterial: THREE.Material;
  colliders: THREE.Box3[];
  occluders: THREE.Object3D[];
}

export interface DoorRuntime {
  group: THREE.Group;
  leaf: THREE.Mesh;
  collider: THREE.Box3;
  rightLeaf?: THREE.Mesh;
  rightCollider?: THREE.Box3;
  update(open: boolean, peeking: boolean, dt: number): void;
  dispose(): void;
}

/** Build a hinged, collidable timber leaf. Door materials are borrowed; geometry is owned. */
export function createDoor(spec: DoorSpec): DoorRuntime {
  if (!(spec.width > 0 && spec.height > 0 && spec.thickness > 0)) {
    throw new RangeError('Door dimensions must be positive.');
  }

  const group = new THREE.Group();
  group.name = `door-${spec.id}`;
  // `position` is the center of the doorway; offset the pivot to the selected jamb.
  group.position.set(
    spec.position[0] + (spec.hinge === 'left' ? -spec.width / 2 : spec.width / 2),
    spec.position[1],
    spec.position[2],
  );
  const leafGroup = new THREE.Group();
  leafGroup.name = `door-${spec.id}-leaf-pivot`;
  group.add(leafGroup);
  const geometries = new Set<THREE.BufferGeometry>();
  let disposed = false;

  const own = <T extends THREE.BufferGeometry>(geometry: T): T => {
    geometries.add(geometry);
    return geometry;
  };
  const centerX = spec.hinge === 'left' ? spec.width / 2 : -spec.width / 2;
  const panel = new THREE.Mesh(
    own(new THREE.BoxGeometry(spec.width, spec.height, spec.thickness)),
    spec.material,
  );
  panel.name = spec.id === 'house-front' ? 'house-front-door-leaf' : `${spec.id}-door-leaf`;
  panel.position.set(centerX, spec.height / 2, 0);
  panel.castShadow = true;
  panel.receiveShadow = true;
  leafGroup.add(panel);

  // Narrow raised boards make the panel read as a hand-built plank door in the lantern light.
  const boardWidth = spec.width / 5 - 0.012;
  const boardGeometry = own(new THREE.BoxGeometry(boardWidth, spec.height - 0.04, 0.016));
  for (let index = 0; index < 5; index++) {
    const board = new THREE.Mesh(boardGeometry, spec.material);
    board.name = `door-${spec.id}-plank-${index}`;
    board.position.set(
      centerX + (index - 2) * (spec.width / 5),
      spec.height / 2,
      spec.thickness / 2 + 0.009,
    );
    board.castShadow = true;
    board.receiveShadow = true;
    leafGroup.add(board);
  }

  const handleX = centerX + (spec.hinge === 'left' ? -spec.width / 2 + 0.14 : spec.width / 2 - 0.14);
  const handleBase = new THREE.Mesh(own(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 10)), spec.handleMaterial);
  handleBase.name = `door-${spec.id}-handle-base`;
  handleBase.rotation.x = Math.PI / 2;
  handleBase.position.set(handleX, 1.02, spec.thickness / 2 + 0.025);
  handleBase.castShadow = true;
  leafGroup.add(handleBase);
  const handle = new THREE.Mesh(own(new THREE.SphereGeometry(0.045, 10, 7)), spec.handleMaterial);
  handle.name = `door-${spec.id}-handle`;
  handle.position.set(handleX, 1.02, spec.thickness / 2 + 0.06);
  handle.castShadow = true;
  leafGroup.add(handle);

  const hingeGeometry = own(new THREE.CylinderGeometry(0.025, 0.025, Math.min(spec.height, 0.14), 7));
  for (const y of [0.12, spec.height / 2, spec.height - 0.12]) {
    const hinge = new THREE.Mesh(hingeGeometry, spec.handleMaterial);
    hinge.name = `door-${spec.id}-hinge`;
    hinge.position.set(0, y, 0);
    hinge.castShadow = true;
    leafGroup.add(hinge);
  }

  spec.parent.add(group);
  const collider = new THREE.Box3();
  const refreshCollider = () => {
    group.updateWorldMatrix(true, true);
    collider.setFromObject(panel);
  };
  refreshCollider();
  spec.colliders.push(collider);
  spec.occluders.push(panel);

  return {
    group,
    leaf: panel,
    collider,
    update(open, peeking, dt) {
      if (disposed) return;
      const safeDt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
      const degrees = open ? 90 : peeking ? 18 : 0;
      const target = THREE.MathUtils.degToRad(degrees * spec.swingDirection);
      if (safeDt > 0) {
        const angle = THREE.MathUtils.damp(group.rotation.y, target, 14, safeDt);
        group.rotation.y = Math.abs(angle - target) <= DOOR_ENDPOINT_EPSILON ? target : angle;
      }
      refreshCollider();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      const colliderIndex = spec.colliders.indexOf(collider);
      if (colliderIndex >= 0) spec.colliders.splice(colliderIndex, 1);
      const occluderIndex = spec.occluders.indexOf(panel);
      if (occluderIndex >= 0) spec.occluders.splice(occluderIndex, 1);
      for (const geometry of geometries) geometry.dispose();
      geometries.clear();
    },
  };
}

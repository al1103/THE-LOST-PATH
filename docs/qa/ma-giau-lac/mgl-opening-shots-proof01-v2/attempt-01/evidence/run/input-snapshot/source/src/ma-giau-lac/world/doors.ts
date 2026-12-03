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
  canPrepareRunPose(open: boolean): boolean;
  prepareRunPose(open: boolean): void;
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

  const parent = spec.parent, colliders = spec.colliders, occluders = spec.occluders;
  const swingDirection = spec.swingDirection;
  const colliderSlot = colliders.length - 1, occluderSlot = occluders.length - 1;
  const geometry = panel.geometry, position = geometry.getAttribute('position'), bounds = geometry.boundingBox;
  const ancestry: Array<{ object: THREE.Object3D; parent: THREE.Object3D | null }> = [];
  for (let object: THREE.Object3D | null = panel; object; object = object.parent) ancestry.push({ object, parent: object.parent });
  const finiteTransform = (object: THREE.Object3D) => object.matrixAutoUpdate === true
    && object.matrixWorldAutoUpdate === true
    && [object.position.x, object.position.y, object.position.z, object.rotation.x, object.rotation.y, object.rotation.z,
      object.quaternion.x, object.quaternion.y, object.quaternion.z, object.quaternion.w,
      object.scale.x, object.scale.y, object.scale.z, ...object.matrix.elements, ...object.matrixWorld.elements].every(Number.isFinite);
  const canPrepareRunPose = (open: boolean): boolean => {
    try {
      return typeof open === 'boolean' && !disposed
        && spec.parent === parent && spec.colliders === colliders && spec.occluders === occluders && spec.swingDirection === swingDirection
        && runtime.group === group && runtime.leaf === panel && runtime.collider === collider
        && group.parent === parent && leafGroup.parent === group && panel.parent === leafGroup
        && ancestry.every(item => item.object.parent === item.parent && finiteTransform(item.object)
          && (!item.parent || (item.parent.children.indexOf(item.object) >= 0
            && item.parent.children.indexOf(item.object) === item.parent.children.lastIndexOf(item.object))))
        && colliders[colliderSlot] === collider && colliders.indexOf(collider) === colliderSlot && colliders.lastIndexOf(collider) === colliderSlot
        && occluders[occluderSlot] === panel && occluders.indexOf(panel) === occluderSlot && occluders.lastIndexOf(panel) === occluderSlot
        && panel.geometry === geometry && geometry.getAttribute('position') === position && position.count > 0
        && bounds !== null && geometry.boundingBox === bounds
        && [bounds.min.x, bounds.min.y, bounds.min.z, bounds.max.x, bounds.max.y, bounds.max.z,
          collider.min.x, collider.min.y, collider.min.z, collider.max.x, collider.max.y, collider.max.z].every(Number.isFinite)
        && bounds.min.x < bounds.max.x && bounds.min.y < bounds.max.y && bounds.min.z < bounds.max.z;
    } catch { return false; }
  };

  const runtime: DoorRuntime = {
    group,
    leaf: panel,
    collider,
    canPrepareRunPose,
    prepareRunPose(open) {
      if (!canPrepareRunPose(open)) throw new Error('Door cannot prepare a run pose.');
      group.rotation.y = THREE.MathUtils.degToRad((open ? 90 : 0) * swingDirection);
      refreshCollider();
    },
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
  return runtime;
}

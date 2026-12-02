from pathlib import Path
import hashlib
r=Path.cwd();p=r/'src/ma-giau-lac/world/doors.ts';s=p.read_text();assert hashlib.sha256(p.read_bytes()).hexdigest()=='24239fb0c82ecf28246f774d6c163f27c49e6f84febf2a5319dc1fb7e099486a';s=s.replace('  update(open: boolean, peeking: boolean, dt: number): void;','  canPrepareRunPose(open: boolean): boolean;\n  prepareRunPose(open: boolean): void;\n  update(open: boolean, peeking: boolean, dt: number): void;')
needle='''  return {
    group,
    leaf: panel,
    collider,
''';assert s.count(needle)==1
s=s.replace(needle,'''  const parent = spec.parent, colliders = spec.colliders, occluders = spec.occluders;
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
''');assert s.endswith('  };\n}\n');s=s[:-5]+'  return runtime;\n}\n' if False else s.replace('''    },
  };
}
''','''    },
  };
  return runtime;
}
''');p.write_text(s)
p=r/'src/ma-giau-lac/world/index.ts';s=p.read_text();assert hashlib.sha256(p.read_bytes()).hexdigest()=='b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8';s=s.replace('import type { DoorId, GameWorld, InteractionTarget, WorldContext }', 'import type { DoorId, DoorState, GameWorld, InteractionTarget, WorldContext }')
s=s.replace("  doorRuntimes['village-gate'] = {", "  let gateDisposed = false;\n  const gateRuntime: DoorRuntime = {")
s=s.replace('''    rightCollider: gateLeaves[1]!.collider,
    update(open, peeking, dt) {''','''    rightCollider: gateLeaves[1]!.collider,
    canPrepareRunPose(open) {
      return !gateDisposed && gateDoors.parent === scene && gateRuntime.group === gateDoors
        && gateRuntime.leaf === gateLeaves[0]!.leaf && gateRuntime.collider === gateLeaves[0]!.collider
        && gateRuntime.rightLeaf === gateLeaves[1]!.leaf && gateRuntime.rightCollider === gateLeaves[1]!.collider
        && gateLeaves.every(leaf => typeof leaf.canPrepareRunPose === 'function' && typeof leaf.prepareRunPose === 'function' && leaf.canPrepareRunPose(open));
    },
    prepareRunPose(open) {
      if (!gateRuntime.canPrepareRunPose(open)) throw new Error('Gate cannot prepare a run pose.');
      for (const leaf of gateLeaves) leaf.prepareRunPose(open);
    },
    update(open, peeking, dt) {''')
s=s.replace('''    dispose() {
      for (const leaf of gateLeaves) leaf.dispose();
    },
  };
  const addDoorTarget''','''    dispose() {
      if (gateDisposed) return;
      gateDisposed = true;
      for (const leaf of gateLeaves) leaf.dispose();
    },
  };
  doorRuntimes['village-gate'] = gateRuntime;
  const addDoorTarget''')
s=s.replace("  addDoorTarget('village-gate', 'Cổng phên tre đầu xóm', gateDoors, new THREE.Vector3(0, 1, -1.35), 2.45);", "  const gateTarget = addDoorTarget('village-gate', 'Cổng phên tre đầu xóm', gateDoors, new THREE.Vector3(0, 1, -1.35), 2.45);")
s=s.replace("  addDoorTarget(\n    'house-front',", "  const houseTarget = addDoorTarget(\n    'house-front',")
needle='''  function update(_dt: number, context?: WorldContext) {''';assert s.count(needle)==1
s=s.replace(needle,'''  const colliderRefs = [...colliders], occluderRefs = [...occluders], targetRefs = [...targets];
  const gateTargetPosition = gateTarget.position, houseTargetPosition = houseTarget.position;
  const sameMembers = <T>(array: T[], refs: T[]) => array.length === refs.length && refs.every((item, index) => array[index] === item);
  const ownValue = (value: object, key: string): unknown => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    return descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value') ? descriptor.value : undefined;
  };
  const plainRecord = (value: unknown): value is Record<string, unknown> => {
    if (value === null || typeof value !== 'object') return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  };
  const doorFlag = (value: unknown): boolean | undefined => {
    if (!plainRecord(value)) return undefined;
    const open = ownValue(value, 'open');
    return typeof open === 'boolean' ? open : undefined;
  };
  const readyActions = (target: InteractionTarget, id: DoorId, object: THREE.Object3D, position: THREE.Vector3, reach: number): InteractionTarget['actions'] | null => {
    if (doorTargets[id] !== target || target.id !== id || target.object !== object
      || target.position !== position || target.reach !== reach
      || ![position.x, position.y, position.z].every(Number.isFinite)) return null;
    const actions = ownValue(target, 'actions');
    if (!Array.isArray(actions) || Object.getPrototypeOf(actions) !== Array.prototype || ownValue(actions, 'length') !== 1) return null;
    const action = Object.getOwnPropertyDescriptor(actions, '0'), length = Object.getOwnPropertyDescriptor(actions, 'length');
    return action && Object.prototype.hasOwnProperty.call(action, 'value') && action.writable === true
      && (action.value === 'open' || action.value === 'close') && length?.writable === true ? actions : null;
  };
  function prepareRunDoors(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean {
    let prepared: { gateOpen: boolean; houseOpen: boolean; gateActions: InteractionTarget['actions']; houseActions: InteractionTarget['actions'] };
    try {
      if (disposed || !plainRecord(doors) || world.scene !== scene || world.colliders !== colliders
        || world.occluders !== occluders || world.targets !== targets
        || !sameMembers(colliders, colliderRefs) || !sameMembers(occluders, occluderRefs) || !sameMembers(targets, targetRefs)) return false;
      const gateOpen = doorFlag(ownValue(doors, 'village-gate')), houseOpen = doorFlag(ownValue(doors, 'house-front'));
      if (gateOpen === undefined || houseOpen === undefined || doorRuntimes['village-gate'] !== gateRuntime || doorRuntimes['house-front'] !== frontDoor
        || typeof gateRuntime.canPrepareRunPose !== 'function' || typeof gateRuntime.prepareRunPose !== 'function'
        || typeof frontDoor.canPrepareRunPose !== 'function' || typeof frontDoor.prepareRunPose !== 'function'
        || !gateRuntime.canPrepareRunPose(gateOpen) || !frontDoor.canPrepareRunPose(houseOpen)) return false;
      const gateActions = readyActions(gateTarget, 'village-gate', gateDoors, gateTargetPosition, 2.45);
      const houseActions = readyActions(houseTarget, 'house-front', frontDoor.group, houseTargetPosition, 2.25);
      if (!gateActions || !houseActions) return false;
      prepared = { gateOpen, houseOpen, gateActions, houseActions };
    } catch { return false; }
    gateRuntime.prepareRunPose(prepared.gateOpen);
    frontDoor.prepareRunPose(prepared.houseOpen);
    prepared.gateActions[0] = prepared.gateOpen ? 'close' : 'open';
    prepared.houseActions[0] = prepared.houseOpen ? 'close' : 'open';
    return true;
  }

'''+needle)
needle='''  return {
    scene,
    spawn,
    targets,
    colliders,
    occluders,
    update,''';assert s.count(needle)==1
s=s.replace(needle,'''  const world: GameWorld = {
    scene,
    spawn,
    targets,
    colliders,
    occluders,
    prepareRunDoors,
    update,''');assert s.endswith('  };\n}\n');s=s[:-2]+'  return world;\n}\n';p.write_text(s)

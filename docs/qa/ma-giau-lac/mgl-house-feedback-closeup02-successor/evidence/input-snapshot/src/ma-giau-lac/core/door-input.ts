import * as THREE from 'three';
import type { DoorId, InteractionTarget, RunState } from '../contracts';

export interface PeekIntent {
  readonly id: DoorId;
  readonly target: InteractionTarget;
  readonly object: THREE.Object3D;
}

export interface PeekContext {
  readonly state: Readonly<RunState>;
  readonly qHeld: boolean;
  readonly eye: THREE.Vector3;
  readonly targets: readonly InteractionTarget[];
  readonly occluders: readonly THREE.Object3D[];
  readonly scene: THREE.Object3D;
}

function visibleWithin(object: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let current: THREE.Object3D | null = object; current; current = current.parent) {
    if (!current.visible) return false;
    if (current === root) return true;
  }
  return false;
}

export function resolvePeekTarget(intent: PeekIntent | null, context: PeekContext): InteractionTarget | undefined {
  if (!intent || !context.qHeld || context.state.phase !== 'playing') return undefined;
  if (intent.id !== 'village-gate' && intent.id !== 'house-front') return undefined;
  const target = intent.target;
  if (context.state.doors[intent.id].open || !context.targets.includes(target)) return undefined;
  if (target.id !== intent.id || target.object !== intent.object || !target.actions.includes('open')) return undefined;
  if (!visibleWithin(intent.object, context.scene)) return undefined;
  if (![context.eye.x, context.eye.y, context.eye.z].every(Number.isFinite)) return undefined;
  const reach = Math.min(2.5, target.reach ?? 2.2);
  if (!Number.isFinite(reach) || reach <= 0) return undefined;
  const bounds = new THREE.Box3();
  let nearest = Infinity;
  for (const object of context.occluders) {
    if (!(object instanceof THREE.Mesh) || !visibleWithin(object, intent.object)) continue;
    const mesh = object;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!materials.some(material => material.visible)) continue;
    bounds.setFromObject(mesh, true);
    if (bounds.isEmpty() || ![...bounds.min.toArray(), ...bounds.max.toArray()].every(Number.isFinite)) continue;
    nearest = Math.min(nearest, bounds.distanceToPoint(context.eye));
  }
  return nearest <= reach ? target : undefined;
}

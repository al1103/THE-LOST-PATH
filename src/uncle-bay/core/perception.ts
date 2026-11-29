import * as THREE from 'three';
import { INTERACT_REACH, type FlashlightRig, type GameWorld, type InteractionDef, type TargetId } from '../contracts';
import type { Perception } from './rules';
const ray = new THREE.Raycaster();
export function chooseTarget(camera: THREE.PerspectiveCamera, targets: InteractionDef[], perception: Perception): InteractionDef | undefined {
  const forward = camera.getWorldDirection(new THREE.Vector3()); let best: InteractionDef | undefined, score = -Infinity;
  for (const target of targets) {
    let visible = true; for (let node: THREE.Object3D | null = target.object; node; node = node.parent) if (!node.visible) visible = false;
    if (!visible || !perception.near(target.id) || !perception.looking(target.id)) continue;
    const delta = target.object.getWorldPosition(new THREE.Vector3()).sub(camera.position), distance = delta.length();
    const next = forward.dot(delta.normalize()) * 100 - distance * .01;
    if (next > score) { score = next; best = target; }
  }
  return best;
}
export function canSee(from: THREE.Vector3, to: THREE.Vector3, opaque: THREE.Object3D[], ignore?: THREE.Object3D) {
  const delta = to.clone().sub(from), length = delta.length(); if (length < .02) return true;
  ray.set(from, delta.normalize()); ray.near = .02; ray.far = Math.max(.02, length - .12);
  return !ray.intersectObjects(opaque, true).some(hit => {
    if (ignore) for (let node: THREE.Object3D | null = hit.object; node; node = node.parent) if (node === ignore) return false;
    return true;
  });
}
export function createPerception(camera: THREE.PerspectiveCamera, rig: FlashlightRig, world: GameWorld): Perception {
  const point = (id: TargetId) => { const target = world.targets.find(t => t.id === id); return target ? target.object.getWorldPosition(new THREE.Vector3()) : null; };
  return {
    near(id) { const p = point(id); return !!p && camera.position.distanceTo(p) <= (world.targets.find(t => t.id === id)?.reach ?? INTERACT_REACH); },
    looking(id) { const p = point(id); if (!p) return false; const d = p.clone().sub(camera.position); return d.length() < .02 || camera.getWorldDirection(new THREE.Vector3()).dot(d.normalize()) > .965 && canSee(camera.position, p, world.occluders, world.targets.find(t => t.id === id)?.object); },
    illuminated(id) {
      if (!rig.light.visible || rig.light.intensity <= 0) return false;
      const p = point(id); if (!p) return false;
      const pose = rig.getLensPose(), from = new THREE.Vector3(...pose.position), d = p.clone().sub(from), distance = d.length();
      return distance <= (rig.light.distance || 12) && new THREE.Vector3(...pose.direction).normalize().dot(d.normalize()) > Math.cos(rig.light.angle) && canSee(from, p, world.occluders, world.targets.find(t => t.id === id)?.object);
    },
  };
}

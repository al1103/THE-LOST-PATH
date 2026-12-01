import * as THREE from 'three';
import type { CutsceneId, CutscenePresenter, CutscenePresenterContext, InteractionTarget } from '../contracts';
import { LEVEL_ZONE_BY_ID } from './levels/layout';

interface AnchorQuery {
  targetId?: string;
  objectName?: string;
  offset?: readonly [number, number, number];
}

interface Pose {
  position: readonly [number, number, number];
  lookAhead: THREE.Vector3;
}

interface Keyframe {
  position: THREE.Vector3;
  look: THREE.Vector3;
}

interface Segment {
  duration: number;
  from: Keyframe;
  to: Keyframe;
}

interface ShotPlan {
  segments: readonly Segment[];
}

const SAFE_VECTOR = new THREE.Vector3();

function resolveAnchor(scene: THREE.Scene, targets: readonly InteractionTarget[], query: AnchorQuery, fallback: THREE.Vector3): THREE.Vector3 {
  if (query.targetId) {
    const target = targets.find(candidate => candidate.id === query.targetId);
    if (target) {
      target.object.updateWorldMatrix(true, false);
      const resolved = target.object.getWorldPosition(new THREE.Vector3());
      if (query.offset) resolved.add(new THREE.Vector3(...query.offset));
      return resolved;
    }
  }
  if (query.objectName) {
    const object = scene.getObjectByName(query.objectName);
    if (object) {
      object.updateWorldMatrix(true, false);
      const resolved = object.getWorldPosition(new THREE.Vector3());
      if (query.offset) resolved.add(new THREE.Vector3(...query.offset));
      return resolved;
    }
  }
  const resolved = fallback.clone();
  if (query.offset) resolved.add(new THREE.Vector3(...query.offset));
  return resolved;
}

function zoneOrigin(id: keyof typeof LEVEL_ZONE_BY_ID): THREE.Vector3 {
  const zone = LEVEL_ZONE_BY_ID[id];
  return new THREE.Vector3(zone.origin[0], zone.origin[1], zone.origin[2]);
}

function kf(position: THREE.Vector3, look: THREE.Vector3): Keyframe {
  return { position, look };
}

function segment(duration: number, from: Keyframe, to: Keyframe): Segment {
  return { duration, from, to };
}

function buildPose(pose: CutscenePresenterContext['pose']): Pose {
  const position = pose.position;
  const forward = new THREE.Vector3(
    -Math.sin(pose.yaw) * Math.cos(pose.pitch),
    Math.sin(pose.pitch),
    -Math.cos(pose.yaw) * Math.cos(pose.pitch),
  );
  const lookAhead = new THREE.Vector3(position[0], position[1], position[2]).addScaledVector(forward, 3);
  return { position, lookAhead };
}

function playerVector(pose: Pose): THREE.Vector3 {
  return new THREE.Vector3(pose.position[0], pose.position[1], pose.position[2]);
}

type ShotBuilder = (scene: THREE.Scene, targets: readonly InteractionTarget[], pose: Pose) => ShotPlan;

const buildCs1: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const cart = resolveAnchor(scene, targets, { objectName: 'broken-wooden-cart' }, fallback);
  const note = resolveAnchor(scene, targets, { targetId: 'map-note' }, cart);
  const gate = resolveAnchor(scene, targets, { objectName: 'weathered-bamboo-village-gate' }, fallback);
  const lamp = resolveAnchor(scene, targets, { objectName: 'gate-warm-lantern-cage' }, gate);
  const laneDark = gate.clone().add(new THREE.Vector3(0, 0.9, -5.4));
  return {
    segments: [
      segment(
        6.5,
        kf(cart.clone().add(new THREE.Vector3(0.95, 0.75, 0.9)), note),
        kf(cart.clone().add(new THREE.Vector3(0.45, 0.65, 0.35)), gate),
      ),
      segment(
        6.5,
        kf(gate.clone().add(new THREE.Vector3(1.5, 1.1, 2.1)), lamp),
        kf(gate.clone().add(new THREE.Vector3(0.35, 1.3, 1.0)), laneDark),
      ),
    ],
  };
};

const buildCs2: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const cloth = resolveAnchor(scene, targets, { objectName: 'route-marker-cloth-strip-red' }, fallback);
  const wellOrigin = zoneOrigin('level-02');
  const well = resolveAnchor(scene, targets, { objectName: 'level02-well' }, wellOrigin);
  const emptySide = well.clone().add(new THREE.Vector3(2.4, 0.3, -0.4));
  return {
    segments: [
      segment(
        5.5,
        kf(cloth.clone().add(new THREE.Vector3(0.6, 0.6, 1.1)), well),
        kf(well.clone().add(new THREE.Vector3(-1.4, 1.0, 1.6)), well.clone().add(new THREE.Vector3(0, 0.2, 0))),
      ),
      segment(
        5.5,
        kf(well.clone().add(new THREE.Vector3(-0.6, 1.1, 1.3)), well),
        kf(well.clone().add(new THREE.Vector3(0.3, 1.3, 1.9)), emptySide),
      ),
    ],
  };
};

const buildCs3: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const yardOrigin = zoneOrigin('level-03');
  const hall = resolveAnchor(scene, targets, { objectName: 'level03-dinh-communal-hall' }, yardOrigin);
  const notice = resolveAnchor(scene, targets, { targetId: 'level03-yard-notice' }, hall);
  const laneWest = yardOrigin.clone().add(new THREE.Vector3(-3.0, 0.95, -1.0));
  const laneEast = yardOrigin.clone().add(new THREE.Vector3(3.0, 0.95, -1.0));
  return {
    segments: [
      segment(
        6.5,
        kf(fallback.clone().add(new THREE.Vector3(-1.6, 0.0, 1.0)), laneWest),
        kf(fallback.clone().add(new THREE.Vector3(0, 0.05, 1.6)), hall),
      ),
      segment(
        6.5,
        kf(fallback.clone().add(new THREE.Vector3(1.6, 0.0, 1.0)), laneEast),
        kf(notice.clone().add(new THREE.Vector3(0.4, 0.3, 1.0)), notice),
      ),
    ],
  };
};

const buildCs4: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const wall = resolveAnchor(scene, targets, { targetId: 'level04-collapsed-wall' }, fallback);
  const exitFrame = resolveAnchor(scene, targets, { targetId: 'level04-exit-gate-frame' }, wall);
  const gapMid = wall.clone().lerp(exitFrame, 0.5).add(new THREE.Vector3(0, 0.1, 0));
  return {
    segments: [
      segment(
        5.5,
        kf(wall.clone().add(new THREE.Vector3(0.9, 0.9, 0.9)), wall),
        kf(wall.clone().add(new THREE.Vector3(0.3, 0.9, 0.5)), gapMid),
      ),
      segment(
        5.5,
        kf(gapMid.clone().add(new THREE.Vector3(-0.4, 0.8, 0.9)), gapMid),
        kf(exitFrame.clone().add(new THREE.Vector3(0.2, 0.8, 1.1)), exitFrame),
      ),
    ],
  };
};

const buildCs5: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const columnFlood = resolveAnchor(scene, targets, { objectName: 'level05-porch-column-flood-0' }, fallback);
  const lamp = resolveAnchor(scene, targets, { objectName: 'level05-porch-oil-lantern-cage' }, columnFlood);
  const doorway = resolveAnchor(scene, targets, { objectName: 'level05-house-front-doorway-lintel' }, lamp);
  return {
    segments: [
      segment(
        5.5,
        kf(columnFlood.clone().add(new THREE.Vector3(0.7, 0.2, 1.1)), columnFlood),
        kf(columnFlood.clone().add(new THREE.Vector3(0.35, 0.9, 0.9)), lamp),
      ),
      segment(
        5.5,
        kf(lamp.clone().add(new THREE.Vector3(0.5, 0.3, 0.9)), lamp),
        kf(lamp.clone().add(new THREE.Vector3(0.1, 0.4, 1.3)), doorway),
      ),
      segment(
        5.0,
        kf(doorway.clone().add(new THREE.Vector3(0.0, 0.3, 1.4)), doorway),
        kf(doorway.clone().add(new THREE.Vector3(0.0, 0.2, 1.0)), doorway.clone().add(new THREE.Vector3(0, 0.1, -0.3))),
      ),
    ],
  };
};

const buildCs6: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const lever = resolveAnchor(scene, targets, { targetId: 'level06-bridge-lever' }, fallback);
  const floodLine = resolveAnchor(scene, targets, { objectName: 'level05-flood-line-front-west' }, lever);
  const pondDoorway = resolveAnchor(scene, targets, { objectName: 'level05-house-front-doorway-lintel' }, floodLine);
  const landingLamp = resolveAnchor(scene, targets, { objectName: 'level06-landing-oil-lantern-cage' }, lever);
  const shrineOrigin = zoneOrigin('level-07');
  const pondOrigin = zoneOrigin('level-06');
  const pathToShrine = pondOrigin.clone().lerp(shrineOrigin, 0.35).add(new THREE.Vector3(0, 0.5, 0));
  const unionCenter = (names: readonly string[]): THREE.Vector3 | null => {
    const union = new THREE.Box3();
    for (const name of names) {
      const object = scene.getObjectByName(name);
      if (!object) return null;
      object.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(object);
      if (box.isEmpty()) return null;
      union.union(box);
    }
    return union.getCenter(new THREE.Vector3());
  };
  const bridgeCenter = unionCenter(['level06-bridge-lever-grip', 'level06-bridge-lever-pawl', 'level06-fold-bridge-leaf']);
  const doorwayCenter = unionCenter([
    'level05-flood-line-front-west',
    'level05-house-front-doorway-jamb--1',
    'level05-house-front-doorway-jamb-1',
    'level05-house-front-doorway-lintel',
    'level05-house-front-doorway-sill',
  ]);
  const bridgeFrame = bridgeCenter ? kf(new THREE.Vector3(bridgeCenter.x + 2, 1.6, bridgeCenter.z + 2), bridgeCenter) : null;
  const doorwayFrame = doorwayCenter ? kf(new THREE.Vector3(doorwayCenter.x - 2, 1.6, doorwayCenter.z + 2.25), doorwayCenter) : null;
  return {
    segments: [
      bridgeFrame ? segment(5.0, bridgeFrame, bridgeFrame) : segment(5.0, kf(lever.clone().add(new THREE.Vector3(0.75, 0.6, 0.6)), lever), kf(lever.clone().add(new THREE.Vector3(0.3, 0.7, 0.3)), lever)),
      doorwayFrame ? segment(5.0, doorwayFrame, doorwayFrame) : segment(
        5.0,
        kf(floodLine.clone().add(new THREE.Vector3(0.8, 0.3, 1.0)), floodLine),
        kf(pondDoorway.clone().add(new THREE.Vector3(0.3, 0.3, 1.2)), pondDoorway),
      ),
      segment(
        5.0,
        kf(landingLamp.clone().add(new THREE.Vector3(0.7, 0.2, 0.7)), landingLamp),
        kf(landingLamp.clone().add(new THREE.Vector3(0.2, 0.3, 0.4)), pathToShrine),
      ),
    ],
  };
};

const buildCs7: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const censer = resolveAnchor(scene, targets, { targetId: 'level07-shrine-censer' }, fallback);
  const lamp = resolveAnchor(scene, targets, { objectName: 'level07-mieu-hanging-lantern-cage' }, censer);
  const tablet = resolveAnchor(scene, targets, { targetId: 'level07-tablet-middle' }, censer);
  return {
    segments: [
      segment(
        5.5,
        kf(censer.clone().add(new THREE.Vector3(0.7, 0.3, 0.7)), censer),
        kf(censer.clone().add(new THREE.Vector3(0.35, 0.5, 0.45)), lamp),
      ),
      segment(
        5.5,
        kf(tablet.clone().add(new THREE.Vector3(0.55, 0.15, 0.7)), tablet.clone().add(new THREE.Vector3(0, -0.1, 0))),
        kf(tablet.clone().add(new THREE.Vector3(0.25, 0.05, 0.55)), tablet),
      ),
    ],
  };
};

const buildCs8: ShotBuilder = (scene, targets, pose) => {
  const fallback = playerVector(pose);
  const lamp = resolveAnchor(scene, targets, { targetId: 'level08-exit-gate-lantern' }, fallback);
  const leaf = resolveAnchor(scene, targets, { targetId: 'level08-exit-gate-leaf' }, lamp);
  const pullBack = leaf.clone().add(new THREE.Vector3(0, 0.9, 3.2));
  return {
    segments: [
      segment(
        5.5,
        kf(lamp.clone().add(new THREE.Vector3(0.6, 0.3, 0.6)), lamp),
        kf(lamp.clone().add(new THREE.Vector3(0.3, 0.6, 1.1)), leaf),
      ),
      segment(
        5.5,
        kf(leaf.clone().add(new THREE.Vector3(0.1, 0.6, 1.5)), leaf),
        kf(pullBack, leaf.clone().add(new THREE.Vector3(0, -0.1, -1.4))),
      ),
    ],
  };
};

const SHOT_BUILDERS: Readonly<Record<CutsceneId, ShotBuilder>> = {
  cs1: buildCs1,
  cs2: buildCs2,
  cs3: buildCs3,
  cs4: buildCs4,
  cs5: buildCs5,
  cs6: buildCs6,
  cs7: buildCs7,
  cs8: buildCs8,
};

function safeAspect(): number {
  const globalWindow = globalThis as { innerWidth?: number; innerHeight?: number };
  const width = globalWindow.innerWidth;
  const height = globalWindow.innerHeight;
  if (typeof width === 'number' && typeof height === 'number' && height > 0) return width / height;
  return 16 / 9;
}

export function createCutscenePresenter(
  scene: THREE.Scene,
  targets: InteractionTarget[],
  animateCosmetics?: (time: number) => void,
): CutscenePresenter {
  const camera = new THREE.PerspectiveCamera(68, safeAspect(), 0.035, 150);
  camera.name = 'cutscene-presenter-camera';
  let segments: readonly Segment[] = [];
  let elapsed = 0;
  let reducedMotion = false;
  let finished = true;

  function applyFrame() {
    if (finished || segments.length === 0) {
      return;
    }
    let remaining = elapsed;
    let index = 0;
    for (; index < segments.length - 1; index++) {
      if (remaining <= segments[index].duration) break;
      remaining -= segments[index].duration;
    }
    const active = segments[index];
    const localT = active.duration > 0 ? THREE.MathUtils.clamp(remaining / active.duration, 0, 1) : 1;
    let position: THREE.Vector3;
    let look: THREE.Vector3;
    if (reducedMotion) {
      const useTo = localT >= 0.5;
      position = useTo ? active.to.position : active.from.position;
      look = useTo ? active.to.look : active.from.look;
    } else {
      const eased = THREE.MathUtils.smoothstep(localT, 0, 1);
      position = active.from.position.clone().lerp(active.to.position, eased);
      look = active.from.look.clone().lerp(active.to.look, eased);
    }
    camera.position.copy(position);
    camera.up.set(0, 1, 0);
    if (look.distanceToSquared(position) > 1e-6) camera.lookAt(look);
  }

  return {
    camera,
    begin(context: CutscenePresenterContext) {
      reducedMotion = context.reducedMotion;
      elapsed = 0;
      camera.aspect = safeAspect();
      camera.updateProjectionMatrix();
      const builder = SHOT_BUILDERS[context.id];
      const pose = buildPose(context.pose);
      const plan = builder ? builder(scene, targets, pose) : { segments: [segment(0.001, kf(SAFE_VECTOR, SAFE_VECTOR), kf(SAFE_VECTOR, SAFE_VECTOR))] };
      segments = plan.segments;
      finished = false;
      applyFrame();
      animateCosmetics?.(elapsed);
    },
    update(dt: number): boolean {
      if (finished) return true;
      elapsed += Math.max(0, Number.isFinite(dt) ? dt : 0);
      applyFrame();
      animateCosmetics?.(elapsed);
      const total = segments.reduce((sum, item) => sum + item.duration, 0);
      if (elapsed >= total) {
        finished = true;
        return true;
      }
      return false;
    },
    skip() {
      finished = true;
    },
  };
}

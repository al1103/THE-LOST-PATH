import type { DoorState, DoorId, GhostPhase, GhostSamplePointId, HidingGraph, HidingNode } from '../contracts';

export const GHOST_SAMPLE_POINT_IDS: readonly GhostSamplePointId[] = ['head', 'chest', 'shoulder-left', 'shoulder-right'];
export const GHOST_OBSERVED_FREEZE_SECONDS = 2.0;
export const GHOST_RETREAT_SPEED_MPS = 0.8;
export const GHOST_APPROACH_SPEED_MPS = 0.8;
export const GHOST_FRUSTUM_BUFFER_DEGREES = 12;
export const GHOST_WARNING_DISTANCE_M = 5.0;
export const GHOST_WARNING_COOLDOWN_SECONDS = 3.0;
export const GHOST_CATCH_RADIUS_M = 1.1;

export interface GhostRuntimeState {
  phase: GhostPhase;
  anchorId: string;
  position: readonly [number, number, number];
  observedSeconds: number;
  warningElapsed: number | null;
  huntActive: boolean;
}

export interface GhostVisionInput {
  samplesVisible: readonly boolean[];
  outsideFrustumBuffer: boolean;
}

export interface GhostStepInput {
  dt: number;
  graph: HidingGraph;
  doors: Readonly<Record<DoorId, DoorState>>;
  playerPosition: readonly [number, number, number];
  vision: GhostVisionInput;
  huntEnabled: boolean;
  nonlethal: boolean;
}

export interface GhostStepResult {
  state: GhostRuntimeState;
  caught: boolean;
  warningTriggered: boolean;
  scriptedEncounterResolved: boolean;
}

function findNode(graph: HidingGraph, id: string): HidingNode {
  const node = graph.nodes.find(candidate => candidate.id === id);
  if (!node) throw new RangeError(`Unknown hiding node: ${id}`);
  return node;
}

function distance(a: readonly [number, number, number], b: readonly [number, number, number]): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function edgeBlocked(doorId: DoorId | undefined, doors: Readonly<Record<DoorId, DoorState>>): boolean {
  if (!doorId) return false;
  return !doors[doorId]?.open;
}

function nearestReachableNode(
  graph: HidingGraph,
  fromId: string,
  doors: Readonly<Record<DoorId, DoorState>>,
): HidingNode | null {
  const distances = new Map<string, number>([[fromId, 0]]);
  const visited = new Set<string>();
  let bestOther: { node: HidingNode; distance: number } | null = null;

  while (true) {
    let currentId: string | null = null;
    let currentDistance = Infinity;
    for (const [id, d] of distances) {
      if (!visited.has(id) && d < currentDistance) {
        currentId = id;
        currentDistance = d;
      }
    }
    if (currentId === null) break;
    visited.add(currentId);
    if (currentId !== fromId) {
      const node = findNode(graph, currentId);
      if (!bestOther || currentDistance < bestOther.distance) bestOther = { node, distance: currentDistance };
    }
    const current = findNode(graph, currentId);
    for (const edge of current.edges) {
      if (edgeBlocked(edge.doorId, doors)) continue;
      const candidate = currentDistance + edge.distance;
      const known = distances.get(edge.to);
      if (known === undefined || candidate < known) distances.set(edge.to, candidate);
    }
  }
  return bestOther?.node ?? null;
}

function bestApproachNeighbor(
  graph: HidingGraph,
  fromId: string,
  fromPosition: readonly [number, number, number],
  doors: Readonly<Record<DoorId, DoorState>>,
  playerPosition: readonly [number, number, number],
): HidingNode | null {
  const currentDistanceToPlayer = distance(fromPosition, playerPosition);
  const current = findNode(graph, fromId);
  let best: { node: HidingNode; distance: number } | null = null;
  for (const edge of current.edges) {
    if (edgeBlocked(edge.doorId, doors)) continue;
    const node = findNode(graph, edge.to);
    const candidateDistance = distance(node.position, playerPosition);
    if (candidateDistance < currentDistanceToPlayer && (!best || candidateDistance < best.distance)) {
      best = { node, distance: candidateDistance };
    }
  }
  return best?.node ?? null;
}

function stepToward(
  from: readonly [number, number, number],
  to: readonly [number, number, number],
  maxDistance: number,
): { position: [number, number, number]; remaining: number; arrived: boolean } {
  const total = distance(from, to);
  if (total <= maxDistance || total === 0) return { position: [to[0], to[1], to[2]], remaining: maxDistance - total, arrived: true };
  const ratio = maxDistance / total;
  const position: [number, number, number] = [
    from[0] + (to[0] - from[0]) * ratio,
    from[1] + (to[1] - from[1]) * ratio,
    from[2] + (to[2] - from[2]) * ratio,
  ];
  return { position, remaining: 0, arrived: false };
}

export function createGhostRuntime(graph: HidingGraph, appearanceId: string): GhostRuntimeState {
  const appearance = graph.appearances.find(candidate => candidate.id === appearanceId);
  if (!appearance) throw new RangeError(`Unknown ghost appearance point: ${appearanceId}`);
  const anchor = findNode(graph, appearance.anchorId);
  return {
    phase: 'hidden',
    anchorId: anchor.id,
    position: anchor.position,
    observedSeconds: 0,
    warningElapsed: null,
    huntActive: false,
  };
}

export function stepGhost(state: GhostRuntimeState, input: GhostStepInput): GhostStepResult {
  const dt = Math.max(0, Number.isFinite(input.dt) ? input.dt : 0);
  const isObserved = input.vision.samplesVisible.some(visible => visible);

  if (!input.huntEnabled) {
    return {
      state: { phase: 'hidden', anchorId: state.anchorId, position: state.position, observedSeconds: 0, warningElapsed: null, huntActive: false },
      caught: false,
      warningTriggered: false,
      scriptedEncounterResolved: false,
    };
  }

  let anchorId = state.anchorId;
  let position: readonly [number, number, number] = state.position;
  let observedSeconds = 0;

  if (isObserved) {
    observedSeconds = state.observedSeconds + dt;
    if (observedSeconds > GHOST_OBSERVED_FREEZE_SECONDS) {
      let budget = GHOST_RETREAT_SPEED_MPS * dt;
      let guard = 0;
      while (budget > 0 && guard < 8) {
        guard += 1;
        const target = nearestReachableNode(input.graph, anchorId, input.doors);
        if (!target) break;
        const step = stepToward(position, target.position, budget);
        position = step.position;
        budget = step.remaining;
        if (step.arrived) anchorId = target.id; else break;
      }
    }
  } else if (input.vision.outsideFrustumBuffer) {
    let budget = GHOST_APPROACH_SPEED_MPS * dt;
    let guard = 0;
    while (budget > 0 && guard < 8) {
      guard += 1;
      const target = bestApproachNeighbor(input.graph, anchorId, position, input.doors, input.playerPosition);
      if (!target) break;
      const step = stepToward(position, target.position, budget);
      position = step.position;
      budget = step.remaining;
      if (step.arrived) anchorId = target.id; else break;
    }
  }

  const nextDistanceToPlayer = distance(position, input.playerPosition);
  let warningElapsed = state.warningElapsed;
  let warningTriggered = false;
  if (warningElapsed === null && nextDistanceToPlayer <= GHOST_WARNING_DISTANCE_M) {
    warningElapsed = 0;
    warningTriggered = true;
  } else if (warningElapsed !== null) {
    warningElapsed += dt;
  }

  const catchEligible = !isObserved
    && warningElapsed !== null
    && warningElapsed >= GHOST_WARNING_COOLDOWN_SECONDS
    && nextDistanceToPlayer <= GHOST_CATCH_RADIUS_M;

  if (catchEligible && !input.nonlethal) {
    return {
      state: { phase: 'caught', anchorId, position, observedSeconds: 0, warningElapsed, huntActive: true },
      caught: true,
      warningTriggered,
      scriptedEncounterResolved: false,
    };
  }

  const phase: GhostPhase = isObserved ? 'exposed' : warningElapsed !== null ? 'warning' : 'approaching';
  const nextState: GhostRuntimeState = {
    phase,
    anchorId,
    position,
    observedSeconds,
    warningElapsed,
    huntActive: true,
  };
  return { state: nextState, caught: false, warningTriggered, scriptedEncounterResolved: catchEligible && input.nonlethal };
}

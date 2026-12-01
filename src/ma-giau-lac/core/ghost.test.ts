import { describe, expect, it } from 'vitest';
import type { DoorState, DoorId, HidingGraph } from '../contracts';
import {
  GHOST_CATCH_RADIUS_M,
  GHOST_RETREAT_SPEED_MPS,
  GHOST_WARNING_COOLDOWN_SECONDS,
  GHOST_WARNING_DISTANCE_M,
  createGhostRuntime,
  stepGhost,
  type GhostRuntimeState,
  type GhostStepInput,
} from './ghost';
import { COMMUNAL_YARD_HIDING_GRAPH, POND_HIDING_GRAPH, WELL_HIDING_GRAPH } from './ghost-graphs';

function allDoors(open: boolean): Record<DoorId, DoorState> {
  return {
    'village-gate': { open },
    'house-front': { open },
    'pond-house-front': { open },
    'pond-house-room': { open },
    'pond-house-rear': { open },
  };
}

function baseInput(overrides: Partial<GhostStepInput> = {}): GhostStepInput {
  return {
    dt: 0.1,
    graph: WELL_HIDING_GRAPH,
    doors: allDoors(true),
    playerPosition: [0, 1.6, 0],
    vision: { samplesVisible: [false, false, false, false], outsideFrustumBuffer: true },
    huntEnabled: true,
    nonlethal: false,
    ...overrides,
  };
}

describe('fair ghost hunt state machine', () => {
  it('stays dormant and unmoved while the hunt is not enabled', () => {
    const runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const result = stepGhost(runtime, baseInput({ huntEnabled: false, playerPosition: runtime.position }));
    expect(result.state.phase).toBe('hidden');
    expect(result.state.position).toEqual(runtime.position);
    expect(result.state.warningElapsed).toBeNull();
    expect(result.caught).toBe(false);
  });

  it('freezes immediately the instant a single sample point is seen, even with a clear retreat path', () => {
    const runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const result = stepGhost(runtime, baseInput({
      vision: { samplesVisible: [false, true, false, false], outsideFrustumBuffer: true },
    }));
    expect(result.state.phase).toBe('exposed');
    expect(result.state.position).toEqual(runtime.position);
  });

  it('does not change position/anchor while observed for up to 2.0s, then retreats no faster than 0.8 m/s', () => {
    let runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const observedInput = baseInput({
      dt: 0.5,
      vision: { samplesVisible: [true, false, false, false], outsideFrustumBuffer: false },
    });

    for (let i = 0; i < 4; i += 1) {
      const result = stepGhost(runtime, observedInput);
      expect(result.state.position).toEqual(runtime.position);
      runtime = result.state;
    }
    expect(runtime.observedSeconds).toBeCloseTo(2.0, 5);

    const beforeRetreat = runtime.position;
    const retreatResult = stepGhost(runtime, observedInput);
    const moved = Math.hypot(
      retreatResult.state.position[0] - beforeRetreat[0],
      retreatResult.state.position[1] - beforeRetreat[1],
      retreatResult.state.position[2] - beforeRetreat[2],
    );
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThanOrEqual(GHOST_RETREAT_SPEED_MPS * observedInput.dt + 1e-9);
    expect(retreatResult.caught).toBe(false);
  });

  it('never advances toward the player while any sample is visible, no matter how long the hunt runs', () => {
    let runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const input = baseInput({
      dt: 1,
      playerPosition: [-9.85, 0.05, -3.4],
      vision: { samplesVisible: [true, true, true, true], outsideFrustumBuffer: true },
    });
    for (let i = 0; i < 10; i += 1) {
      const result = stepGhost(runtime, input);
      expect(result.caught).toBe(false);
      runtime = result.state;
    }
  });

  it('does not change position when unseen but still inside the camera frustum buffer', () => {
    const runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const result = stepGhost(runtime, baseInput({ vision: { samplesVisible: [false, false, false, false], outsideFrustumBuffer: false } }));
    expect(result.state.position).toEqual(runtime.position);
  });

  it('approaches along a graph edge only when fully hidden and outside the frustum buffer', () => {
    const runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const result = stepGhost(runtime, baseInput({ dt: 1, playerPosition: [-11.4, 0.05, -4.95] }));
    const moved = Math.hypot(
      result.state.position[0] - runtime.position[0],
      result.state.position[1] - runtime.position[1],
      result.state.position[2] - runtime.position[2],
    );
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThanOrEqual(0.8 + 1e-9);
  });

  it('never crosses a closed or ajar door edge while retreating or approaching', () => {
    const graph: HidingGraph = {
      nodes: [
        { id: 'a', landmark: 'pond', position: [0, 0, 0], edges: [{ to: 'b', distance: 1, doorId: 'pond-house-front' }] },
        { id: 'b', landmark: 'pond', position: [0, 0, -1], edges: [{ to: 'a', distance: 1, doorId: 'pond-house-front' }] },
      ],
      appearances: [{ id: 'spawn', landmark: 'pond', position: [0, 0, 1], anchorId: 'a' }],
    };
    let runtime = createGhostRuntime(graph, 'spawn');
    const input = baseInput({
      dt: 10,
      graph,
      doors: allDoors(false),
      playerPosition: [0, 0, -5],
    });
    const result = stepGhost(runtime, input);
    expect(result.state.anchorId).toBe('a');
    expect(result.state.position).toEqual(runtime.position);
  });

  it('triggers the warning exactly once when the ghost first comes within 5 m, not before', () => {
    const runtime = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    const far = stepGhost(runtime, baseInput({ playerPosition: [-9.85, 0.05, 20] }));
    expect(far.warningTriggered).toBe(false);
    expect(far.state.warningElapsed).toBeNull();

    const near = stepGhost(runtime, baseInput({ playerPosition: [-9.85, 0.05, -3.4 + GHOST_WARNING_DISTANCE_M] }));
    expect(near.warningTriggered).toBe(true);
    expect(near.state.warningElapsed).toBe(0);

    const again = stepGhost(near.state, baseInput({ playerPosition: [-9.85, 0.05, -3.4 + GHOST_WARNING_DISTANCE_M] }));
    expect(again.warningTriggered).toBe(false);
  });

  it('refuses to catch the player before 3.0s have elapsed since the warning, even at point-blank range', () => {
    let runtime: GhostRuntimeState = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    runtime = { ...runtime, position: [0, 1.6, GHOST_CATCH_RADIUS_M], warningElapsed: 0 };
    const input = baseInput({ dt: GHOST_WARNING_COOLDOWN_SECONDS - 0.01, playerPosition: [0, 1.6, 0] });
    const result = stepGhost(runtime, input);
    expect(result.caught).toBe(false);
  });

  it('catches only once warning cooldown has elapsed, distance is within 1.1 m and the ghost is unseen', () => {
    let runtime: GhostRuntimeState = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    runtime = { ...runtime, position: [0, 1.6, GHOST_CATCH_RADIUS_M], warningElapsed: GHOST_WARNING_COOLDOWN_SECONDS };
    const input = baseInput({ dt: 0.1, playerPosition: [0, 1.6, 0] });
    const result = stepGhost(runtime, input);
    expect(result.caught).toBe(true);
    expect(result.state.phase).toBe('caught');
  });

  it('keeps the first well encounter nonlethal even when every catch condition is met', () => {
    let runtime: GhostRuntimeState = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    runtime = { ...runtime, position: [0, 1.6, GHOST_CATCH_RADIUS_M], warningElapsed: GHOST_WARNING_COOLDOWN_SECONDS };
    const input = baseInput({ dt: 0.1, playerPosition: [0, 1.6, 0], nonlethal: true });
    const result = stepGhost(runtime, input);
    expect(result.caught).toBe(false);
    expect(result.scriptedEncounterResolved).toBe(true);
  });

  it('cannot catch while a sample point is still visible, regardless of distance or warning time', () => {
    let runtime: GhostRuntimeState = createGhostRuntime(WELL_HIDING_GRAPH, 'well-first-encounter');
    runtime = { ...runtime, position: [0, 1.6, GHOST_CATCH_RADIUS_M], warningElapsed: GHOST_WARNING_COOLDOWN_SECONDS };
    const input = baseInput({
      dt: 0.1,
      playerPosition: [0, 1.6, 0],
      vision: { samplesVisible: [true, false, false, false], outsideFrustumBuffer: true },
    });
    const result = stepGhost(runtime, input);
    expect(result.caught).toBe(false);
  });

  it('throws for an unknown appearance point so a level author cannot ship a dangling spawn', () => {
    expect(() => createGhostRuntime(WELL_HIDING_GRAPH, 'does-not-exist')).toThrow(RangeError);
  });

  for (const [label, graph] of [
    ['well', WELL_HIDING_GRAPH],
    ['communal yard', COMMUNAL_YARD_HIDING_GRAPH],
    ['pond', POND_HIDING_GRAPH],
  ] as const) {
    it(`every ${label} appearance point has a reachable hiding node for a fair retreat`, () => {
      for (const appearance of graph.appearances) {
        const anchor = graph.nodes.find(node => node.id === appearance.anchorId);
        expect(anchor).toBeDefined();
        expect(anchor!.edges.length).toBeGreaterThan(0);
      }
      for (const node of graph.nodes) {
        for (const edge of node.edges) {
          expect(graph.nodes.some(candidate => candidate.id === edge.to)).toBe(true);
        }
      }
    });
  }

  it('gives the communal yard hunt at least two distinct hiding routes away from the appearance point', () => {
    const appearance = COMMUNAL_YARD_HIDING_GRAPH.appearances[0];
    const visited = new Set<string>([appearance.anchorId]);
    const queue = [appearance.anchorId];
    while (queue.length) {
      const id = queue.shift()!;
      const node = COMMUNAL_YARD_HIDING_GRAPH.nodes.find(candidate => candidate.id === id)!;
      for (const edge of node.edges) {
        if (!visited.has(edge.to)) { visited.add(edge.to); queue.push(edge.to); }
      }
    }
    expect(visited.size).toBeGreaterThanOrEqual(3);
  });
});

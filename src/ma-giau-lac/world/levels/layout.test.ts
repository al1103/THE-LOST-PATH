import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createWorld } from '../index';
import { CAMPAIGN_LEVELS_ROOT_NAME } from './index';
import {
  HAMLET_GROUND_TOP_Y,
  HAMLET_LANE_RECT,
  LEVEL_GROUND_PAD_THICKNESS,
  LEVEL_IDS,
  LEVEL_LINKS,
  LEVEL_ZONES,
  LEVEL_ZONE_BY_ID,
  MIN_WALKABLE_CLEARANCE,
  levelZoneRect,
  rectClearance,
  rectsOverlap,
  type GroundRect,
  type LevelLinkNode,
} from './layout';

const nodeRect = (node: LevelLinkNode): GroundRect =>
  node === 'hamlet-lane' ? HAMLET_LANE_RECT : levelZoneRect(LEVEL_ZONE_BY_ID[node]);

const walkBox = (rect: GroundRect) =>
  new THREE.Box3(new THREE.Vector3(rect.minX, 0.2, rect.minZ), new THREE.Vector3(rect.maxX, 2.0, rect.maxZ));

const axisSeparation = (a: GroundRect, b: GroundRect) =>
  Math.max(a.minX - b.maxX, b.minX - a.maxX, a.minZ - b.maxZ, b.minZ - a.maxZ);

describe('campaign level layout scaffolding', () => {
  it('declares eight ordered zones with unique slugs and matching root names', () => {
    expect(LEVEL_ZONES.map(zone => zone.id)).toEqual([...LEVEL_IDS]);
    expect(LEVEL_ZONES.map(zone => zone.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(LEVEL_ZONES.map(zone => zone.slug)).size).toBe(8);
    for (const zone of LEVEL_ZONES) {
      expect(zone.rootName).toBe(`level0${zone.order}-${zone.slug}`);
      expect(zone.origin[1]).toBe(0);
      expect(zone.halfExtentX).toBeGreaterThanOrEqual(1.2);
      expect(zone.halfExtentZ).toBeGreaterThanOrEqual(1.2);
    }
  });

  it('keeps every zone apart by at least the minimum walkable clearance', () => {
    for (let index = 0; index < LEVEL_ZONES.length; index++) {
      for (let other = index + 1; other < LEVEL_ZONES.length; other++) {
        const a = levelZoneRect(LEVEL_ZONES[index]);
        const b = levelZoneRect(LEVEL_ZONES[other]);
        expect(rectsOverlap(a, b), `${LEVEL_ZONES[index].id} overlaps ${LEVEL_ZONES[other].id}`).toBe(false);
        expect(
          axisSeparation(a, b),
          `${LEVEL_ZONES[index].id} is too close to ${LEVEL_ZONES[other].id}`,
        ).toBeGreaterThanOrEqual(MIN_WALKABLE_CLEARANCE - 1e-9);
      }
    }
  });

  it('chains wide corridors so every zone is reachable from the hamlet lane', () => {
    for (const link of LEVEL_LINKS) {
      expect(link.segments.length).toBeGreaterThan(0);
      for (const segment of link.segments) {
        expect(rectClearance(segment), `${link.name} is too narrow`).toBeGreaterThanOrEqual(MIN_WALKABLE_CLEARANCE - 1e-9);
      }
      expect(rectsOverlap(link.segments[0], nodeRect(link.from)), `${link.name} misses ${link.from}`).toBe(true);
      expect(
        rectsOverlap(link.segments[link.segments.length - 1], nodeRect(link.to)),
        `${link.name} misses ${link.to}`,
      ).toBe(true);
      for (let index = 1; index < link.segments.length; index++) {
        expect(rectsOverlap(link.segments[index - 1], link.segments[index]), `${link.name} is broken`).toBe(true);
      }
    }

    const reached = new Set<LevelLinkNode>(['hamlet-lane']);
    for (let pass = 0; pass < LEVEL_LINKS.length; pass++) {
      for (const link of LEVEL_LINKS) {
        if (reached.has(link.from)) reached.add(link.to);
        if (reached.has(link.to)) reached.add(link.from);
      }
    }
    for (const id of LEVEL_IDS) expect(reached.has(id), `${id} is unreachable`).toBe(true);
  });

  it('keeps a walkable channel through every connecting corridor once level geometry is built', () => {
    const world = createWorld();
    const probeStep = 0.05;
    const slabHalfThickness = 0.03;
    try {
      world.scene.updateMatrixWorld(true);
      for (const link of LEVEL_LINKS) {
        link.segments.forEach((rect, index) => {
          const crossAlongX = rect.maxX - rect.minX < rect.maxZ - rect.minZ;
          const crossMin = crossAlongX ? rect.minX : rect.minZ;
          const crossMax = crossAlongX ? rect.maxX : rect.maxZ;
          let widestChannel = 0;
          let clearSamples = 0;
          for (let cross = crossMin; cross <= crossMax + 1e-9; cross += probeStep) {
            const slab = crossAlongX
              ? new THREE.Box3(
                  new THREE.Vector3(cross - slabHalfThickness, 0.2, rect.minZ),
                  new THREE.Vector3(cross + slabHalfThickness, 2.0, rect.maxZ),
                )
              : new THREE.Box3(
                  new THREE.Vector3(rect.minX, 0.2, cross - slabHalfThickness),
                  new THREE.Vector3(rect.maxX, 2.0, cross + slabHalfThickness),
                );
            clearSamples = world.colliders.some(collider => collider.intersectsBox(slab)) ? 0 : clearSamples + 1;
            widestChannel = Math.max(widestChannel, Math.max(0, clearSamples - 1) * probeStep);
          }
          expect(
            widestChannel,
            `${link.name}-${index} has no walkable channel through level geometry`,
          ).toBeGreaterThanOrEqual(MIN_WALKABLE_CLEARANCE - 1e-6);
        });
      }
    } finally {
      world.dispose();
    }
  });

  it('mounts eight level roots with grounded stub pads that own no stray resources', () => {
    const world = createWorld();
    try {
      world.scene.updateMatrixWorld(true);
      const campaignLevels = world.scene.getObjectByName(CAMPAIGN_LEVELS_ROOT_NAME);
      expect(campaignLevels).toBeDefined();
      expect(campaignLevels!.parent).toBe(world.scene);
      expect(campaignLevels!.children).toHaveLength(8);

      for (const zone of LEVEL_ZONES) {
        const root = world.scene.getObjectByName(zone.rootName);
        expect(root, `missing level root ${zone.rootName}`).toBeDefined();
        expect(root!.parent).toBe(campaignLevels);
        expect(root!.position.toArray()).toEqual([...zone.origin]);

        const pad = world.scene.getObjectByName(`${zone.rootName}-ground-pad`) as THREE.Mesh;
        expect(pad, `missing ground pad for ${zone.id}`).toBeInstanceOf(THREE.Mesh);
        expect(pad.material).toBeInstanceOf(THREE.MeshToonMaterial);
        expect((pad.material as THREE.MeshToonMaterial).gradientMap).toBeInstanceOf(THREE.DataTexture);
        const bounds = new THREE.Box3().setFromObject(pad, true);
        expect(Math.abs(bounds.min.y - HAMLET_GROUND_TOP_Y)).toBeLessThanOrEqual(1e-6);
        expect(bounds.max.y - bounds.min.y).toBeLessThanOrEqual(LEVEL_GROUND_PAD_THICKNESS + 1e-6);
        const rect = levelZoneRect(zone);
        expect(bounds.min.x).toBeGreaterThanOrEqual(rect.minX - 1e-6);
        expect(bounds.max.x).toBeLessThanOrEqual(rect.maxX + 1e-6);
        expect(bounds.min.z).toBeGreaterThanOrEqual(rect.minZ - 1e-6);
        expect(bounds.max.z).toBeLessThanOrEqual(rect.maxZ + 1e-6);
        expect(world.colliders.some(collider => collider.equals(bounds))).toBe(false);
      }
    } finally {
      world.dispose();
    }
  });

  it('keeps level roots inside the hamlet ground plane and clears them on dispose', () => {
    const world = createWorld();
    const lawn = world.scene.getObjectByName('village-ground') as THREE.Mesh;
    world.scene.updateMatrixWorld(true);
    const lawnBounds = new THREE.Box3().setFromObject(lawn, true);
    for (const zone of LEVEL_ZONES) {
      const rect = levelZoneRect(zone);
      expect(rect.minX).toBeGreaterThanOrEqual(lawnBounds.min.x);
      expect(rect.maxX).toBeLessThanOrEqual(lawnBounds.max.x);
      expect(rect.minZ).toBeGreaterThanOrEqual(lawnBounds.min.z);
      expect(rect.maxZ).toBeLessThanOrEqual(lawnBounds.max.z);
    }
    world.dispose();
    expect(world.scene.children).toHaveLength(0);
    expect(world.colliders).toHaveLength(0);
    expect(world.occluders).toHaveLength(0);
    expect(world.targets).toHaveLength(0);
  });
});

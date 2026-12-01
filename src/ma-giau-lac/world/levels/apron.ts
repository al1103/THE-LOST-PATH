import * as THREE from 'three';
import type { LevelContext } from './context';
import { LEVEL_GROUND_PAD_THICKNESS } from './layout';

const APRON_SKIRT_WIDTH = 0.34;
const APRON_OUTER_LIFT = 0.004;

export function buildLevelApron(ctx: LevelContext): void {
  const padTopY = ctx.groundTopY + LEVEL_GROUND_PAD_THICKNESS;
  const outerY = ctx.groundTopY + APRON_OUTER_LIFT;
  const innerCorners: Array<[number, number]> = [
    [-ctx.halfExtentX, -ctx.halfExtentZ],
    [ctx.halfExtentX, -ctx.halfExtentZ],
    [ctx.halfExtentX, ctx.halfExtentZ],
    [-ctx.halfExtentX, ctx.halfExtentZ],
  ];
  const spread = (value: number) => value + Math.sign(value) * APRON_SKIRT_WIDTH;
  const positions: number[] = [];
  for (let side = 0; side < innerCorners.length; side++) {
    const [innerStartX, innerStartZ] = innerCorners[side];
    const [innerEndX, innerEndZ] = innerCorners[(side + 1) % innerCorners.length];
    const outerStartX = spread(innerStartX);
    const outerStartZ = spread(innerStartZ);
    const outerEndX = spread(innerEndX);
    const outerEndZ = spread(innerEndZ);
    positions.push(
      innerStartX, padTopY, innerStartZ,
      outerEndX, outerY, outerEndZ,
      outerStartX, outerY, outerStartZ,
      innerStartX, padTopY, innerStartZ,
      innerEndX, padTopY, innerEndZ,
      outerEndX, outerY, outerEndZ,
    );
  }
  const geometry = ctx.own(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const apron = ctx.mesh(`${ctx.zone.rootName}-ground-apron`, geometry, ctx.palette.packedEarth, ctx.root, false);
  apron.castShadow = false;
  apron.receiveShadow = true;
}

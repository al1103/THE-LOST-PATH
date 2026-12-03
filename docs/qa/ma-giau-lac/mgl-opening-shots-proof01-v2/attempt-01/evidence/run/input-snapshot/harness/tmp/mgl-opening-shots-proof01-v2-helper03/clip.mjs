export class ProofUnsupported extends Error {
  constructor(reason) { super(reason); this.name = 'ProofUnsupported'; }
}

export const CLIP_PLANES = Object.freeze(['left', 'right', 'bottom', 'top', 'near', 'far']);
const RELATIVE_EPSILON = 1e-9;
const distances = p => [p[3] + p[0], p[3] - p[0], p[3] + p[1], p[3] - p[1], p[3] + p[2], p[3] - p[2]];
const tolerance = p => RELATIVE_EPSILON * Math.max(1, ...p.map(Math.abs));
const finiteVector = (v, n) => Array.isArray(v) && v.length === n && Array.from({ length: n }, (_, i) => typeof v[i] === 'number' && Number.isFinite(v[i])).every(Boolean);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export function transform4(matrix, point) {
  const m = matrix?.elements ?? matrix;
  if (!m || m.length !== 16 || !Array.from(m).every(Number.isFinite) || !finiteVector(point, 4)) throw new ProofUnsupported('Invalid matrix/vector');
  return [0, 1, 2, 3].map(row => m[row] * point[0] + m[row + 4] * point[1] + m[row + 8] * point[2] + m[row + 12] * point[3]);
}

export function transformPoint(matrix, point) {
  if (!finiteVector(point, 3)) throw new ProofUnsupported('Invalid world/local point');
  const v = transform4(matrix, [...point, 1]);
  if (Math.abs(v[3] - 1) > 1e-12) throw new ProofUnsupported('Non-affine object transform');
  return v.slice(0, 3);
}

export function worldTriangleToClip(triangle, camera) {
  if (!Array.isArray(triangle) || triangle.length !== 3) throw new ProofUnsupported('Expected world triangle');
  return triangle.map(p => transform4(camera.projectionMatrix, transform4(camera.matrixWorldInverse, [...p, 1])));
}

export function clipTriangleHomogeneous(input) {
  const invalid = reason => ({ classification: 'UNSUPPORTED', reason, polygon: [], ndc: [], crossedPlanes: [], touchedPlanes: [] });
  if (!Array.isArray(input) || input.length !== 3 || !input.every(p => finiteVector(p, 4))) return invalid('Expected three finite clip-space vec4s');
  const original = input.map(p => [...p]);
  const originalDistances = original.map(distances);
  for (let plane = 0; plane < 6; plane++) {
    if (original.every((p, i) => originalDistances[i][plane] < -tolerance(p))) return {
      classification: 'OUTSIDE', separatingPlane: CLIP_PLANES[plane], polygon: [], ndc: [], crossedPlanes: [], touchedPlanes: [],
    };
  }
  const touchedPlanes = CLIP_PLANES.filter((_, plane) => original.some((p, i) => Math.abs(originalDistances[i][plane]) <= tolerance(p)));
  const crossedPlanes = [];
  let polygon = original;
  let ambiguous = touchedPlanes.length > 0;
  for (let plane = 0; plane < 6 && polygon.length; plane++) {
    const next = [];
    const ds = polygon.map(p => distances(p)[plane]);
    if (ds.some(d => d < 0) && ds.some(d => d > 0)) crossedPlanes.push(CLIP_PLANES[plane]);
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      const da = ds[i], db = ds[(i + 1) % polygon.length];
      const insideA = da >= 0, insideB = db >= 0;
      if (insideA) next.push(a);
      if (insideA !== insideB) {
        const denominator = da - db;
        if (!Number.isFinite(denominator) || denominator === 0) return invalid('Unstable edge-plane intersection');
        if (Math.abs(denominator) <= Math.max(tolerance(a), tolerance(b))) ambiguous = true;
        const t = da / denominator;
        if (!Number.isFinite(t) || t < 0 || t > 1) return invalid('Intersection outside the edge');
        const point = lerp(a, b, t);
        if (!point.every(Number.isFinite)) return invalid('Non-finite clipped vertex');
        next.push(point);
      }
    }
    polygon = next;
    if (polygon.length > 32) return invalid('Unexpected clipped polygon size');
  }
  if (!polygon.length) return { classification: ambiguous ? 'AMBIGUOUS' : 'OUTSIDE', polygon: [], ndc: [], crossedPlanes, touchedPlanes };
  if (polygon.some(p => p[3] <= tolerance(p))) return { classification: 'AMBIGUOUS', reason: 'Nonpositive or near-zero perspective divisor', polygon, ndc: [], crossedPlanes, touchedPlanes };
  const ndc = polygon.map(p => [p[0] / p[3], p[1] / p[3], p[2] / p[3]]);
  let twiceArea = 0;
  for (let i = 0; i < ndc.length; i++) twiceArea += ndc[i][0] * ndc[(i + 1) % ndc.length][1] - ndc[(i + 1) % ndc.length][0] * ndc[i][1];
  if (ndc.length < 3 || Math.abs(twiceArea) <= 1e-12) ambiguous = true;
  const strictlyInside = original.every((p, i) => originalDistances[i].every(d => d > tolerance(p)));
  return { classification: ambiguous ? 'AMBIGUOUS' : strictlyInside ? 'INSIDE' : 'INTERSECTS', polygon, ndc, crossedPlanes, touchedPlanes };
}

export function clipPolygonAxisBounds(input, bounds) {
  if (!Array.isArray(input) || !input.every(p => finiteVector(p, 3))) throw new ProofUnsupported('Invalid required-patch polygon');
  let polygon = input.map(p => [...p]);
  for (const [axisText, range] of Object.entries(bounds)) {
    const axis = Number(axisText);
    if (![0, 1, 2].includes(axis) || !Array.isArray(range) || range.length !== 2) throw new ProofUnsupported('Invalid patch bounds');
    for (const [side, bound] of range.entries()) {
      if (bound === null) continue;
      if (!Number.isFinite(bound)) throw new ProofUnsupported('Non-finite patch bound');
      const signedDistance = p => side === 0 ? p[axis] - bound : bound - p[axis];
      const next = [];
      for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i], b = polygon[(i + 1) % polygon.length];
        const da = signedDistance(a), db = signedDistance(b);
        if (da >= 0) next.push(a);
        if ((da >= 0) !== (db >= 0)) {
          const t = da / (da - db);
          if (!Number.isFinite(t) || t < 0 || t > 1) throw new ProofUnsupported('Unstable patch clipping');
          next.push(lerp(a, b, t));
        }
      }
      polygon = next;
    }
  }
  return polygon;
}

export function* triangulatePolygon(polygon) {
  for (let i = 1; i + 1 < polygon.length; i++) yield [polygon[0], polygon[i], polygon[i + 1]];
}

export const SELF_CHECK_DEFINITIONS = Object.freeze([
  { id: 'vertices-outside-but-crosses', triangle: [[-2, -2, 0, 1], [2, -2, 0, 1], [0, 2, 0, 1]], expected: 'INTERSECTS' },
  { id: 'fully-outside-right', triangle: [[2, 0, 0, 1], [3, 0, 0, 1], [2, 1, 0, 1]], expected: 'OUTSIDE' },
  { id: 'touch-right-boundary', triangle: [[1, -.5, 0, 1], [1, .5, 0, 1], [2, 0, 0, 1]], expected: 'AMBIGUOUS' },
  { id: 'strictly-inside', triangle: [[-.3, -.2, 0, 1], [.3, -.2, 0, 1], [0, .3, 0, 1]], expected: 'INSIDE' },
  { id: 'touch-near-plane', triangle: [[-.25, -.25, -1, 1], [.25, -.25, -1, 1], [0, .25, -1, 1]], expected: 'AMBIGUOUS' },
]);

export function runClipSelfChecks() {
  const results = SELF_CHECK_DEFINITIONS.map(test => ({ id: test.id, expected: test.expected, actual: clipTriangleHomogeneous(test.triangle).classification }));
  if (results.some(test => test.actual !== test.expected)) throw new ProofUnsupported(`Clip self-check failure: ${JSON.stringify(results)}`);
  return results;
}

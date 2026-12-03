import { ProofUnsupported, transformPoint, worldTriangleToClip, clipTriangleHomogeneous, clipPolygonAxisBounds, triangulatePolygon } from './clip.mjs';

export function sceneNodes(root) {
  const found = [], seen = new Set(), stack = [root];
  while (stack.length) {
    const object = stack.pop();
    if (!object || seen.has(object) || !Array.isArray(object.children)) throw new ProofUnsupported('Invalid or cyclic scene graph');
    seen.add(object); found.push(object);
    for (let i = object.children.length - 1; i >= 0; i--) {
      if (object.children[i].parent !== object) throw new ProofUnsupported('Broken scene parent link');
      stack.push(object.children[i]);
    }
  }
  return found;
}

export function resolveUnique(scene, name) {
  const matches = sceneNodes(scene).filter(object => object.name === name);
  if (matches.length !== 1) throw new ProofUnsupported(`Required unique node ${name}: found ${matches.length}`);
  return matches[0];
}

function descendantMeshes(root) {
  const nodes = sceneNodes(root);
  if (nodes.some(object => object.isLine || object.isPoints || object.isSprite)) throw new ProofUnsupported(`Unsupported renderable descendant: ${root.name}`);
  const meshes = nodes.filter(object => object.isMesh === true);
  if (!meshes.length) throw new ProofUnsupported(`No mesh geometry in ${root.name}`);
  return meshes;
}

function meshOnly(scene, name) {
  const object = resolveUnique(scene, name);
  if (!object.isMesh) throw new ProofUnsupported(`Expected a mesh: ${name}`);
  return object;
}

function meshData(mesh) {
  const g = mesh.geometry, p = g?.attributes?.position, index = g?.index;
  if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.isBatchedMesh || !g?.isBufferGeometry
    || !p?.isBufferAttribute || p.isInterleavedBufferAttribute || p.itemSize !== 3 || p.normalized
    || !Number.isInteger(p.count) || p.count <= 0 || p.array.length !== p.count * 3
    || Object.values(g.morphAttributes ?? {}).some(attributes => attributes.length)) throw new ProofUnsupported(`Unsupported mesh geometry: ${mesh.name}`);
  const total = index ? index.count : p.count;
  if ((index && (!index.isBufferAttribute || index.itemSize !== 1 || index.normalized || index.array.length !== total))
    || !Number.isInteger(total) || total % 3 !== 0 || total <= 0
    || g.drawRange.start !== 0 || (g.drawRange.count !== Infinity && g.drawRange.count !== total)) throw new ProofUnsupported(`Partial/unsupported triangle draw range: ${mesh.name}`);
  if (!mesh.matrixWorld?.elements || !mesh.matrix?.elements) throw new ProofUnsupported(`Missing matrices: ${mesh.name}`);
  return { g, p, index, total };
}

function materialAt(mesh, geometry, offset) {
  let material = mesh.material;
  if (Array.isArray(material)) {
    const groups = geometry.groups.filter(group => offset >= group.start && offset + 2 < group.start + group.count);
    if (groups.length !== 1 || !Number.isInteger(groups[0].materialIndex)) throw new ProofUnsupported(`Ambiguous material groups: ${mesh.name}`);
    material = material[groups[0].materialIndex];
  }
  if (!material?.isMaterial || material.isShaderMaterial || material.isRawShaderMaterial
    || ![0, 1, 2].includes(material.side)) throw new ProofUnsupported(`Unsupported visible material: ${mesh.name}`);
  return material;
}

export function* meshTriangles(mesh) {
  const { g, p, index, total } = meshData(mesh);
  for (let offset = 0; offset < total; offset += 3) {
    const local = [];
    for (let j = 0; j < 3; j++) {
      const vertex = index ? index.array[offset + j] : offset + j;
      if (!Number.isInteger(vertex) || vertex < 0 || vertex >= p.count) throw new ProofUnsupported(`Invalid triangle index: ${mesh.name}`);
      const point = Array.from(p.array.slice(vertex * 3, vertex * 3 + 3));
      if (!point.every(Number.isFinite)) throw new ProofUnsupported(`Non-finite position: ${mesh.name}`);
      local.push(point);
    }
    yield { mesh, triangleIndex: offset / 3, local, world: local.map(point => transformPoint(mesh.matrixWorld, point)), material: materialAt(mesh, g, offset) };
  }
}

export function buildProofBindings(scene) {
  const get = name => resolveUnique(scene, name);
  const mesh = name => meshOnly(scene, name);
  const cart = get('broken-wooden-cart'), wheel = get('cart-broken-wheel-right');
  const wheelMeshes = descendantMeshes(wheel);
  const expectedWheel = ['cart-wheel-rim-right', ...[0, 1, 2, 3].map(i => `cart-wheel-spoke-right-${i}`)];
  if (wheelMeshes.length !== expectedWheel.length || !expectedWheel.every(name => wheelMeshes.some(m => m.name === name))) throw new ProofUnsupported('Unexpected right wheel descendants');
  const wheelCenter = transformPoint(wheel.matrixWorld, [0, 0, 0]);
  const rail = mesh('cart-side-rail-1');
  if (rail.parent !== cart) throw new ProofUnsupported('Rail must remain a direct cart child');
  const lampNames = ['gate-warm-lantern-base', 'gate-warm-lantern-upper-cap', 'gate-warm-lantern-handle'];
  for (const x of [-.082, .082]) for (const z of [-.082, .082]) lampNames.push(`gate-warm-lantern-cage-post-${x}-${z}`);
  const lamp = get('gate-warm-lantern-cage');
  const lampMeshes = descendantMeshes(lamp);
  const lampAuxiliary = [mesh('gate-warm-lantern-glass'), mesh('gate-warm-lantern-flame')];
  const lampOpaque = lampNames.map(mesh);
  if (lampMeshes.length !== 9 || !lampMeshes.every(m => lampOpaque.includes(m) || lampAuxiliary.includes(m))) throw new ProofUnsupported('Unexpected gate lamp inventory');
  const lane = mesh('lane-packed-earth');
  const binding = (id, meshes, selector = { kind: 'all' }) => ({ id, meshes, selector });
  const required = {
    AF: [binding('A-road', [lane], { kind: 'world-plane-patch', axis: 1, value: .055, bounds: { 0: [-.55, .55], 2: [1.8, 2.9] } })],
    BF: [
      binding('B-wheel', wheelMeshes),
      binding('B-cart-context', [rail], { kind: 'parent-plane-patch', parent: cart, axis: 0, value: .4375, bounds: { 1: [.59, .79], 2: [-.25, .45] } }),
      binding('B-contact-ground', [lane], { kind: 'world-plane-patch', axis: 1, value: .055, bounds: { 0: [wheelCenter[0] - .45, wheelCenter[0] + .45], 2: [wheelCenter[2] - .45, wheelCenter[2] + .45] } }),
      binding('B-contact-rim', [mesh('cart-wheel-rim-right')], { kind: 'world-volume', bounds: { 1: [null, .065] } }),
    ],
    CF: [
      binding('C-lamp', lampOpaque),
      binding('C-upper-gate', [mesh('gate-crossbar-lantern-hanger'), mesh('gate-thatch-hood'), ...[0, 1, 2, 3, 4, 5, 6].map(i => mesh(`gate-straw-tassel-${i}`))]),
      binding('C-upper-posts', [mesh('gate-post--1'), mesh('gate-post-1')], { kind: 'world-volume', bounds: { 1: [2.75, 3.28] } }),
      binding('C-closed-strip', [...descendantMeshes(get('door-village-gate-left')), ...descendantMeshes(get('door-village-gate-right'))], { kind: 'world-volume', bounds: { 0: [-.70, .70], 1: [2.08, 2.40], 2: [-1.40, -1.27] } }),
    ],
  };
  const protectedRoots = ['village-house', 'route-marker-well', 'pond-side-verge', 'distant-village-hut-0', 'distant-village-hut-1', 'distant-village-hut-2'];
  const protectedSets = protectedRoots.map(name => binding(`protected:${name}`, descendantMeshes(get(name))));
  const paper = mesh('map-note');
  if (paper.geometry.type !== 'BoxGeometry' || Math.abs(paper.geometry.parameters.depth - .014) > 1e-12) throw new ProofUnsupported('Unexpected paper geometry');
  protectedSets.push(binding('protected:paper-broadfaces', [paper], { kind: 'paper-broadfaces' }));
  protectedSets.push(binding('protected:paper-handwriting', [0, 1, 2].map(i => mesh(`map-note-handwriting-${i}`))));
  const allNodes = sceneNodes(scene);
  if (allNodes.some(object => object.isLine || object.isPoints || object.isSprite)) throw new ProofUnsupported('Unsupported non-mesh renderable in the scene');
  const visibleMeshes = allNodes.filter(object => object.isMesh && ancestorVisibility(object).every(ancestor => ancestor.visible !== false));
  const allVisibleGeometry = binding('all-visible-scene-triangles', visibleMeshes);
  return { required, protectedSets, allVisibleGeometry, auxiliary: { lamp: lampAuxiliary }, references: { cart, wheel, wheelCenter, lamp, paper } };
}

export function* bindingTriangles(binding) {
  let count = 0;
  for (const mesh of binding.meshes) for (const triangle of meshTriangles(mesh)) {
    const selector = binding.selector;
    if (selector.kind === 'paper-broadfaces') {
      if (![-.007, .007].some(z => triangle.local.every(point => Math.abs(point[2] - z) <= 1e-6))) continue;
      count++; yield triangle; continue;
    }
    if (selector.kind === 'all') { count++; yield triangle; continue; }
    let polygon = triangle.world;
    let inParent = false;
    if (selector.kind === 'parent-plane-patch') {
      if (mesh.parent !== selector.parent) throw new ProofUnsupported('Required patch parent changed');
      polygon = triangle.local.map(point => transformPoint(mesh.matrix, point)); inParent = true;
    }
    if (selector.kind === 'world-plane-patch' || selector.kind === 'parent-plane-patch') {
      if (!polygon.every(point => Math.abs(point[selector.axis] - selector.value) <= 1e-5)) continue;
    } else if (selector.kind !== 'world-volume') throw new ProofUnsupported(`Unknown selector: ${selector.kind}`);
    polygon = clipPolygonAxisBounds(polygon, selector.bounds);
    if (inParent) polygon = polygon.map(point => transformPoint(selector.parent.matrixWorld, point));
    for (const world of triangulatePolygon(polygon)) { count++; yield { ...triangle, world }; }
  }
  if (binding.selector.kind === 'paper-broadfaces' && count !== 4) throw new ProofUnsupported(`Expected four paper face triangles; got ${count}`);
  if (!count) throw new ProofUnsupported(`Empty required/protected binding: ${binding.id}`);
}

export function classifyProtectedBinding(binding, camera) {
  const counts = { OUTSIDE: 0, INSIDE: 0, INTERSECTS: 0, AMBIGUOUS: 0 }, examples = [];
  for (const triangle of bindingTriangles(binding)) {
    const result = clipTriangleHomogeneous(worldTriangleToClip(triangle.world, camera));
    if (result.classification === 'UNSUPPORTED') throw new ProofUnsupported(`${binding.id}: ${result.reason}`);
    counts[result.classification]++;
    if (result.classification !== 'OUTSIDE' && examples.length < 12) examples.push({ meshName: triangle.mesh.name, meshUUID: triangle.mesh.uuid, triangleIndex: triangle.triangleIndex, classification: result.classification, world: triangle.world, polygon: result.polygon, touchedPlanes: result.touchedPlanes });
  }
  return { binding: binding.id, counts, verdict: counts.INSIDE + counts.INTERSECTS + counts.AMBIGUOUS === 0 ? 'CLEAR' : 'INSUFFICIENT', examples, occlusionTested: false, alphaOrDarknessUsedToClear: false };
}

export function diagnoseRequiredBinding(binding, camera, size) {
  if (!(size.cssWidth > 0 && size.cssHeight > 0)) throw new ProofUnsupported('Invalid CSS viewport');
  const counts = { OUTSIDE: 0, INSIDE: 0, INTERSECTS: 0, AMBIGUOUS: 0 }, touched = new Set(), crossed = new Set(), farIntersectionExamples = [];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const triangle of bindingTriangles(binding)) {
    const result = clipTriangleHomogeneous(worldTriangleToClip(triangle.world, camera));
    if (result.classification === 'UNSUPPORTED') throw new ProofUnsupported(result.reason);
    counts[result.classification]++;
    for (const plane of result.touchedPlanes) touched.add(plane);
    for (const plane of result.crossedPlanes) crossed.add(plane);
    if ((result.crossedPlanes.includes('far') || result.touchedPlanes.includes('far')) && farIntersectionExamples.length < 12) farIntersectionExamples.push({ meshName: triangle.mesh.name, meshUUID: triangle.mesh.uuid, triangleIndex: triangle.triangleIndex, world: triangle.world, polygon: result.polygon, classification: result.classification });
    for (const [x, y] of result.ndc) {
      const cx = (x + 1) * size.cssWidth / 2, cy = (1 - y) * size.cssHeight / 2;
      bounds[0] = Math.min(bounds[0], cx); bounds[1] = Math.min(bounds[1], cy);
      bounds[2] = Math.max(bounds[2], cx); bounds[3] = Math.max(bounds[3], cy);
    }
  }
  const projectedBounds = bounds.every(Number.isFinite) ? bounds : null;
  return { binding: binding.id, counts, touchedPlanes: [...touched], crossedPlanes: [...crossed], farIntersectionExamples, projectedBounds,
    insideCanvasMargin8: !!projectedBounds && bounds[0] >= 8 && bounds[1] >= 8 && bounds[2] <= size.cssWidth - 8 && bounds[3] <= size.cssHeight - 8,
    diagnosticOnly: true, visibilityProven: false, manualImageReviewRequired: true };
}

export function describeBindings(bindings) {
  const one = binding => ({ id: binding.id, meshes: binding.meshes.map(mesh => ({ name: mesh.name, uuid: mesh.uuid, geometryUUID: mesh.geometry.uuid })), selector: { ...binding.selector, ...(binding.selector.parent ? { parent: binding.selector.parent.name } : {}) } });
  return { required: Object.fromEntries(Object.entries(bindings.required).map(([id, list]) => [id, list.map(one)])), protected: bindings.protectedSets.map(one) };
}

export function exportGeometryEvidence(bindings) {
  const meshes = new Set([...Object.values(bindings.required).flat(), ...bindings.protectedSets, bindings.allVisibleGeometry].flatMap(binding => binding.meshes));
  const geometries = new Map();
  const instances = [];
  for (const mesh of meshes) {
    const { g, p, index } = meshData(mesh);
    if (!geometries.has(g.uuid)) geometries.set(g.uuid, { uuid: g.uuid, type: g.type, positions: Array.from(p.array), index: index ? Array.from(index.array) : null, drawRange: { start: g.drawRange.start, count: g.drawRange.count === Infinity ? 'Infinity' : g.drawRange.count }, groups: g.groups.map(group => ({ ...group })) });
    const materials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map(material => ({ uuid: material.uuid, type: material.type, visible: material.visible, side: material.side, transparent: material.transparent, opacity: material.opacity, depthWrite: material.depthWrite, depthTest: material.depthTest, alphaTest: material.alphaTest, normalOutlineExcluded: mesh.userData?.outlineParameters?.visible === false }));
    instances.push({ name: mesh.name, uuid: mesh.uuid, geometryUUID: g.uuid, matrix: [...mesh.matrix.elements], matrixWorld: [...mesh.matrixWorld.elements], visibleAncestors: ancestorVisibility(mesh), materials });
  }
  return { geometries: [...geometries.values()], instances, protectedGeometryNotFilteredByVisibilityOrAlpha: true };
}

export function ancestorVisibility(object) {
  const result = [], seen = new Set();
  for (let current = object; current; current = current.parent) {
    if (seen.has(current)) throw new ProofUnsupported('Cyclic parent chain');
    seen.add(current); result.push({ name: current.name, uuid: current.uuid, visible: current.visible });
  }
  return result;
}

export function diagnoseCameraAgainstVisibleGeometry(binding, camera) {
  if (camera.parent !== null) throw new ProofUnsupported('Presentation camera must be unparented');
  const p = transformPoint(camera.matrixWorld, [0, 0, 0]);
  const boxes = new Map(), nearExamples = [], farExamples = [];
  let triangleCount = 0, nearCrossings = 0, farCrossings = 0;
  for (const triangle of bindingTriangles(binding)) {
    triangleCount++;
    if (!boxes.has(triangle.mesh)) boxes.set(triangle.mesh, [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    const box = boxes.get(triangle.mesh);
    for (const point of triangle.world) for (let axis = 0; axis < 3; axis++) {
      box[axis] = Math.min(box[axis], point[axis]);box[axis + 3] = Math.max(box[axis + 3], point[axis]);
    }
    const result = clipTriangleHomogeneous(worldTriangleToClip(triangle.world, camera));
    if (result.classification === 'UNSUPPORTED') throw new ProofUnsupported(result.reason);
    const example = { meshName: triangle.mesh.name, meshUUID: triangle.mesh.uuid, triangleIndex: triangle.triangleIndex, world: triangle.world, classification: result.classification, polygon: result.polygon };
    if (result.crossedPlanes.includes('near') || result.touchedPlanes.includes('near')) { nearCrossings++;if (nearExamples.length < 12) nearExamples.push(example); }
    if (result.crossedPlanes.includes('far') || result.touchedPlanes.includes('far')) { farCrossings++;if (farExamples.length < 12) farExamples.push(example); }
  }
  const pointBoundsRisks = [];
  for (const [mesh, box] of boxes) {
    if ([0, 1, 2].every(axis => p[axis] >= box[axis] - 1e-5 && p[axis] <= box[axis + 3] + 1e-5)) pointBoundsRisks.push({ meshName: mesh.name, meshUUID: mesh.uuid, bounds: box, includesNonOpaqueConservatively: true });
  }
  return { cameraPosition: p, triangleCount, nearCrossings, nearExamples, farCrossings, farExamples, pointBoundsRisks,
    cameraOutsideBounds: pointBoundsRisks.length === 0, nearRectangleCrossingObserved: nearCrossings > 0,
    geometryVerdict: pointBoundsRisks.length || nearCrossings ? 'INSUFFICIENT' : 'NO_P_OR_NEAR_RISK_OBSERVED',
    farRequiresManualImageReview: farCrossings > 0, visibilityProven: false, noOcclusionInference: true };
}

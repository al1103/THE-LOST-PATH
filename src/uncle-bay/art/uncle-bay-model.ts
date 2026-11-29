import * as THREE from 'three';

export interface UncleBayMaterials {
  shirt: THREE.Material;
  skin: THREE.Material;
  pants: THREE.Material;
  darkWood: THREE.Material;
}
export interface UncleBayLimb {
  side: -1 | 1;
  arm: THREE.Mesh;
  hand: THREE.Mesh;
  leg: THREE.Mesh;
  lowerLeg: THREE.Mesh;
  shoe: THREE.Mesh;
}
export interface UncleBayModel {
  group: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  hair: THREE.Mesh;
  trousers: THREE.Mesh;
  limbs: UncleBayLimb[];
}

type V3 = [number, number, number];
type Section = { y: number; x: number; z: number; cx?: number; cz?: number };

/** Geometry only. World owns pose, visibility, occluders, shadows and disposal. */
export function createUncleBayModel(materials: UncleBayMaterials): UncleBayModel {
  const group = new THREE.Group();
  group.name = 'uncle-bay-figure';
  const cache = new Map<string, THREE.BufferGeometry>();
  function shared(key: string, create: () => THREE.BufferGeometry) {
    let geometry = cache.get(key);
    if (!geometry) { geometry = create(); cache.set(key, geometry); }
    return geometry;
  }
  function shade(base: THREE.Material, fallback: number, multiplier: number, roughness: number) {
    const source = base as THREE.Material & { color?: THREE.Color };
    const color = source.color?.isColor ? source.color.clone() : new THREE.Color(fallback);
    return new THREE.MeshStandardMaterial({ color: color.multiplyScalar(multiplier), roughness, metalness: 0 });
  }
  const skinFold = shade(materials.skin, 0xa78064, .83, .93);
  const lip = shade(materials.skin, 0xa78064, .69, .9);
  const nail = shade(materials.skin, 0xa78064, 1.16, .72);
  const collar = shade(materials.shirt, 0x586154, 1.15, .96);
  const stitch = shade(materials.shirt, 0x586154, .8, .98);
  const trouserSeam = shade(materials.pants, 0x353a35, .79, .98);
  const hairGray = new THREE.MeshStandardMaterial({ color: 0x77796e, roughness: .96, metalness: 0 });
  const browGray = new THREE.MeshStandardMaterial({ color: 0x55594f, roughness: .96, metalness: 0 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xa29f88, roughness: .7, metalness: 0 });
  const eyeDark = new THREE.MeshStandardMaterial({ color: 0x282b23, roughness: .5, metalness: 0 });
  const button = new THREE.MeshStandardMaterial({ color: 0x858574, roughness: .86, metalness: 0 });
  const shoeUpper = new THREE.MeshStandardMaterial({ color: 0x33372f, roughness: .93, metalness: 0 });

  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, position: V3, parent: THREE.Object3D = group): THREE.Mesh {
    const result = new THREE.Mesh(geometry, material);
    result.name = name; result.position.set(...position); parent.add(result);
    return result;
  }
  // Closed elliptical sections give the silhouette deliberate shoulders, jaw and cuffs.
  function loft(sections: Section[], segments = 12): THREE.BufferGeometry {
    const positions: number[] = [], uv: number[] = [], indices: number[] = [];
    const stride = segments + 1, bottom = sections[0]!, top = sections[sections.length - 1]!;
    for (const section of sections) for (let j = 0; j <= segments; j++) {
      const angle = j / segments * Math.PI * 2;
      positions.push((section.cx ?? 0) + Math.sin(angle) * section.x, section.y, (section.cz ?? 0) + Math.cos(angle) * section.z);
      uv.push(j / segments, (section.y - bottom.y) / (top.y - bottom.y));
    }
    for (let i = 0; i < sections.length - 1; i++) for (let j = 0; j < segments; j++) {
      const a = i * stride + j, b = a + 1, c = a + stride, d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
    const sides = positions.length / 3;
    for (const [section, isTop] of [[bottom, false], [top, true]] as const) {
      const centre = positions.length / 3;
      positions.push(section.cx ?? 0, section.y, section.cz ?? 0); uv.push(.5, .5);
      for (let j = 0; j <= segments; j++) {
        const angle = j / segments * Math.PI * 2;
        positions.push((section.cx ?? 0) + Math.sin(angle) * section.x, section.y, (section.cz ?? 0) + Math.cos(angle) * section.z);
        uv.push(.5 + Math.sin(angle) * .5, .5 + Math.cos(angle) * .5);
        if (j < segments) indices.push(...(isTop ? [centre, centre + j + 1, centre + j + 2] : [centre, centre + j + 2, centre + j + 1]));
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const normals = geometry.getAttribute('normal');
    for (let first = 0; first < sides; first += stride) {
      const last = first + segments;
      const normal = new THREE.Vector3(normals.getX(first) + normals.getX(last), normals.getY(first) + normals.getY(last), normals.getZ(first) + normals.getZ(last)).normalize();
      normals.setXYZ(first, normal.x, normal.y, normal.z); normals.setXYZ(last, normal.x, normal.y, normal.z);
    }
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return geometry;
  }
  const oval = shared('oval', () => new THREE.SphereGeometry(1, 12, 8));
  function ellipsoid(name: string, size: V3, position: V3, material: THREE.Material, parent: THREE.Object3D) {
    const result = mesh(name, oval, material, position, parent); result.scale.set(...size); return result;
  }
  function curve(name: string, points: V3[], radius: number, material: THREE.Material, parent: THREE.Object3D, steps = 8) {
    return mesh(name, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), steps, radius, 5, false), material, [0, 0, 0], parent);
  }
  const torsoProfile: Section[] = [
    { y: -.335, x: .17, z: .12 }, { y: -.27, x: .19, z: .131 },
    { y: -.13, x: .205, z: .139 }, { y: .08, x: .222, z: .131 },
    { y: .14, x: .23, z: .128 }, { y: .205, x: .275, z: .115 },
    { y: .255, x: .30, z: .101 }, { y: .278, x: .27, z: .087 },
    { y: .315, x: .075, z: .068 },
  ];
  const torso = mesh('figure:torso', loft(torsoProfile, 16), materials.shirt, [0, 1.15, 0]);
  // Placket follows the chest rather than hanging in front of a changing profile.
  function surfaceZ(profile: Section[], x: number, y: number) {
    const upper = profile.findIndex(p => p.y >= y), i = Math.max(1, upper < 0 ? profile.length - 1 : upper);
    const a = profile[i - 1]!, b = profile[i]!, t = THREE.MathUtils.clamp((y - a.y) / (b.y - a.y), 0, 1);
    const rx = THREE.MathUtils.lerp(a.x, b.x, t), rz = THREE.MathUtils.lerp(a.z, b.z, t);
    return THREE.MathUtils.lerp(a.cz ?? 0, b.cz ?? 0, t) + rz * Math.sqrt(Math.max(0, 1 - x * x / (rx * rx)));
  }
  const chestZ = (x: number, y: number) => surfaceZ(torsoProfile, x, y);
  // Small triangles follow the chest; a sparse planar cap cuts through its curvature.
  function clothPanel(name: string, outline: [number, number][], lift: number, thickness: number, material: THREE.Material) {
    const points = outline.map(([x, y]) => new THREE.Vector2(x, y));
    let triangles = THREE.ShapeUtils.triangulateShape(points, []).map(face => {
      const [a, b, c] = face as [number, number, number];
      return (points[b]!.x - points[a]!.x) * (points[c]!.y - points[a]!.y) - (points[b]!.y - points[a]!.y) * (points[c]!.x - points[a]!.x) < 0 ? [a, c, b] : [a, b, c];
    });
    for (let pass = 0; pass < 3; pass++) {
      const midpoints = new Map<string, number>(), refined: number[][] = [];
      const middle = (a: number, b: number) => {
        const key = a < b ? `${a}:${b}` : `${b}:${a}`; let index = midpoints.get(key);
        if (index === undefined) { index = points.length; points.push(points[a]!.clone().add(points[b]!).multiplyScalar(.5)); midpoints.set(key, index); }
        return index;
      };
      for (const [a, b, c] of triangles as [number, number, number][]) {
        const ab = middle(a, b), bc = middle(b, c), ca = middle(c, a);
        refined.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      }
      triangles = refined;
    }
    const positions: number[] = [], uv: number[] = [], indices: number[] = [], count = points.length;
    const minX = Math.min(...outline.map(p => p[0])), maxX = Math.max(...outline.map(p => p[0]));
    const minY = Math.min(...outline.map(p => p[1])), maxY = Math.max(...outline.map(p => p[1]));
    for (const offset of [lift, lift - thickness]) for (const point of points) {
      positions.push(point.x, point.y, chestZ(point.x, point.y) + offset);
      uv.push((point.x - minX) / (maxX - minX), (point.y - minY) / (maxY - minY));
    }
    const edges = new Map<string, { a: number; b: number; count: number }>();
    for (const [a, b, c] of triangles as [number, number, number][]) {
      indices.push(a, b, c, a + count, c + count, b + count);
      for (const [u, v] of [[a, b], [b, c], [c, a]] as [number, number][]) {
        const key = u < v ? `${u}:${v}` : `${v}:${u}`, edge = edges.get(key);
        if (edge) edge.count++; else edges.set(key, { a: u, b: v, count: 1 });
      }
    }
    for (const edge of edges.values()) if (edge.count === 1) {
      const first = positions.length / 3;
      for (const index of [edge.a, edge.a + count, edge.b, edge.b + count]) positions.push(positions[index * 3]!, positions[index * 3 + 1]!, positions[index * 3 + 2]!);
      uv.push(0, 1, 0, 0, 1, 1, 1, 0); indices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices);
    geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return mesh(name, geometry, material, [0, 0, 0], torso);
  }
  const placketPositions: number[] = [], placketUV: number[] = [], placketIndex: number[] = [];
  for (let i = 0; i < 7; i++) {
    const y = -.29 + i * .085;
    for (const x of [-.008, .008]) { placketPositions.push(x, y, chestZ(x, y) + .002); placketUV.push(x < 0 ? 0 : 1, i / 6); }
    if (i) { const a = (i - 1) * 2; placketIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const placket = new THREE.BufferGeometry(); placket.setAttribute('position', new THREE.Float32BufferAttribute(placketPositions, 3)); placket.setAttribute('uv', new THREE.Float32BufferAttribute(placketUV, 2)); placket.setIndex(placketIndex); placket.computeVertexNormals();
  mesh('figure:shirt-placket', placket, collar, [0, 0, 0], torso);
  for (const side of [-1, 1]) {
    clothPanel(`figure:collar:${side}`, [[side * .012, .278], [side * .083, .294], [side * .123, .218], [side * .052, .174]], .007, .0035, collar);
  }
  const buttonGeometry = shared('button', () => new THREE.CylinderGeometry(.0055, .0055, .003, 8).rotateX(Math.PI / 2));
  for (const y of [-.23, -.11, .01, .13]) mesh(`figure:shirt-button:${y}`, buttonGeometry, button, [0, y, chestZ(0, y) + .006], torso);
  const pocketOutline: [number, number][] = [[.066, .135], [.151, .135], [.151, .047], [.111, .028], [.066, .047]];
  clothPanel('figure:shirt-pocket', pocketOutline, .0045, .0015, materials.shirt);
  curve('figure:pocket-fold', [[.067, .136, chestZ(.067, .136) + .006], [.109, .132, chestZ(.109, .132) + .006], [.15, .136, chestZ(.15, .136) + .006]], .0018, stitch, torso);

  const headProfile: Section[] = [
    { y: -.145, x: .052, z: .058, cz: .008 }, { y: -.115, x: .089, z: .086, cz: .006 },
    { y: -.06, x: .12, z: .108 }, { y: 0, x: .132, z: .121, cz: -.006 },
    { y: .055, x: .129, z: .122, cz: -.009 }, { y: .105, x: .118, z: .117, cz: -.011 },
    { y: .15, x: .083, z: .092, cz: -.014 }, { y: .178, x: .026, z: .038, cz: -.02 },
  ];
  const head = mesh('figure:head', loft(headProfile, 20), materials.skin, [0, 1.66, 0]);
  mesh('figure:neck', loft([{ y: -.215, x: .056, z: .054, cz: -.009 }, { y: -.175, x: .052, z: .052, cz: -.006 }, { y: -.105, x: .064, z: .061 }], 12), materials.skin, [0, 0, 0], head);
  mesh('figure:nose', loft([
    { y: -.04, x: .011, z: .009, cz: .119 }, { y: -.025, x: .025, z: .02, cz: .136 },
    { y: -.005, x: .021, z: .025, cz: .147 }, { y: .02, x: .017, z: .022, cz: .140 },
    { y: .055, x: .011, z: .016, cz: .126 },
    { y: .078, x: .008, z: .006, cz: .114 },
  ], 10), materials.skin, [0, 0, 0], head);
  const eyeShape = new THREE.Shape(); eyeShape.moveTo(-.023, 0); eyeShape.quadraticCurveTo(0, .009, .023, 0); eyeShape.quadraticCurveTo(0, -.007, -.023, 0);
  const eyeGeometry = shared('eye', () => new THREE.ExtrudeGeometry(eyeShape, { depth: .003, bevelEnabled: false, curveSegments: 6 }));
  for (const side of [-1, 1]) {
    const eye = mesh(`figure:eye-white:${side}`, eyeGeometry, eyeWhite, [side * .052, .035, surfaceZ(headProfile, side * .052, .035) + .002], head);
    eye.rotation.y = side * .38;
    ellipsoid(`figure:iris:${side}`, [.007, .006, .002], [0, 0, .0045], eyeDark, eye);
    curve(`figure:upper-lid:${side}`, [[-.024, 0, .003], [0, .008, .005], [.024, 0, .003]], .0034, materials.skin, eye);
    curve(`figure:lower-lid:${side}`, [[-.023, -.002, .002], [0, -.009, .004], [.023, -.002, .002]], .0025, skinFold, eye);
    const eyeFold: V3[] = [[side * .052 - .018, .017, 0], [side * .052, .014, 0], [side * .052 + .019, .019, 0]];
    curve(`figure:eye-fold:${side}`, eyeFold.map(([x, y]) => [x, y, surfaceZ(headProfile, x, y) + .0015]), .0014, skinFold, head);
    const brow: V3[] = [[side * .052 - .025, .064, 0], [side * .052, .071, 0], [side * .052 + .022, .065, 0]];
    curve(`figure:brow:${side}`, brow.map(([x, y]) => [x, y, surfaceZ(headProfile, x, y) + .002]), .0037, browGray, head);
    ellipsoid(`figure:ear:${side}`, [.024, .044, .027], [side * .132, .005, -.006], materials.skin, head);
    ellipsoid(`figure:ear-concha:${side}`, [.003, .024, .014], [side * .152, .005, -.002], skinFold, head);
    curve(`figure:ear-helix:${side}`, [[side * .15, -.027, -.008], [side * .153, -.006, .013], [side * .148, .035, .008], [side * .142, .038, -.014]], .0035, materials.skin, head);
    ellipsoid(`figure:nostril:${side}`, [.005, .002, .002], [side * .014, -.029, .145], lip, head);
  }
  curve('figure:mouth', [[-.027, -.075, .103], [0, -.078, .111], [.027, -.075, .103]], .002, lip, head);
  curve('figure:lower-lip', [[-.019, -.082, .104], [0, -.084, .109], [.019, -.082, .104]], .0024, materials.skin, head);
  for (const [i, y] of [.094, .112].entries()) curve(`figure:forehead-fold:${i}`, [[-.06, y - .002, .09], [0, y, i ? .104 : .11], [.06, y - .002, .09]], .0012, skinFold, head);

  const hairGeometry = loft([
    { y: -.084, x: .128, z: .119, cz: -.018 }, { y: -.023, x: .13, z: .122, cz: -.018 },
    { y: .043, x: .111, z: .112, cz: -.022 }, { y: .103, x: .07, z: .076, cz: -.026 },
    { y: .132, x: .018, z: .025, cz: -.029 },
  ], 20);
  const hairPositions = hairGeometry.getAttribute('position');
  // Receding hairline: raise the front rim, retaining a fuller nape and temples.
  for (let i = 0; i < hairPositions.count; i++) {
    const y = hairPositions.getY(i), z = hairPositions.getZ(i), front = THREE.MathUtils.clamp((z + .018) / .12, 0, 1);
    hairPositions.setY(i, y + front * .13 * THREE.MathUtils.clamp((.132 - y) / .216, 0, 1));
  }
  hairGeometry.computeVertexNormals();
  const hairNormals = hairGeometry.getAttribute('normal');
  for (let first = 0; first < 5 * 21; first += 21) {
    const normal = new THREE.Vector3(hairNormals.getX(first) + hairNormals.getX(first + 20), hairNormals.getY(first) + hairNormals.getY(first + 20), hairNormals.getZ(first) + hairNormals.getZ(first + 20)).normalize();
    hairNormals.setXYZ(first, normal.x, normal.y, normal.z); hairNormals.setXYZ(first + 20, normal.x, normal.y, normal.z);
  }
  hairGeometry.computeBoundingBox(); hairGeometry.computeBoundingSphere();
  const hair = mesh('figure:hair', hairGeometry, materials.darkWood, [0, 1.75, -.015]);
  for (const side of [-1, 1]) {
    ellipsoid(`figure:gray-temple:${side}`, [.012, .029, .022], [side * .122, -.026, -.008], hairGray, hair);
    for (let i = 0; i < 2; i++) curve(`figure:gray-lock:${side}:${i}`, [[side * (.119 - i * .009), -.016, .018 - i * .028], [side * (.10 - i * .008), .05, .033 - i * .021], [side * (.057 - i * .009), .112, -.006 - i * .018]], .0028, hairGray, hair);
  }
  const trousers = mesh('figure:trousers', loft([{ y: -.19, x: .156, z: .108 }, { y: -.07, x: .194, z: .123 }, { y: .13, x: .20, z: .125 }, { y: .19, x: .19, z: .12 }], 14), materials.pants, [0, .63, 0]);
  curve('figure:trouser-fly', [[0, .15, .127], [0, .06, .127], [.008, -.01, .124]], .0015, trouserSeam, trousers);

  const armGeometry = loft([{ y: -.28, x: .066, z: .069 }, { y: -.20, x: .073, z: .077 }, { y: -.015, x: .083, z: .084 }, { y: .19, x: .105, z: .10 }, { y: .245, x: .091, z: .089 }, { y: .28, x: .045, z: .046 }], 12);
  const legGeometry = loft([{ y: -.31, x: .066, z: .073 }, { y: -.25, x: .076, z: .079 }, { y: -.03, x: .086, z: .092 }, { y: .20, x: .104, z: .106 }, { y: .31, x: .104, z: .11 }], 10);
  const shinGeometry = loft([{ y: -.27, x: .061, z: .068 }, { y: -.18, x: .07, z: .076 }, { y: .06, x: .082, z: .088 }, { y: .27, x: .076, z: .087 }], 10);
  const palmGeometry = loft([{ y: -.062, x: .031, z: .019, cz: .007 }, { y: -.025, x: .045, z: .027 }, { y: .028, x: .039, z: .027 }, { y: .062, x: .029, z: .023 }], 10);
  const shoeGeometry = loft([{ y: -.04, x: .078, z: .134, cz: .001 }, { y: -.023, x: .08, z: .135 }, { y: .014, x: .074, z: .126 }, { y: .04, x: .056, z: .095, cz: -.011 }], 14);
  const cuffGeometry = loft([{ y: -.278, x: .070, z: .073 }, { y: -.251, x: .076, z: .08 }], 10);
  const limbs: UncleBayLimb[] = [];
  for (const side of [-1, 1] as const) {
    const arm = mesh(`figure:arm:${side}`, armGeometry, materials.shirt, [side * .29, 1.17, 0]); arm.rotation.z = side * -.12;
    mesh(`figure:sleeve-cuff:${side}`, cuffGeometry, collar, [0, 0, 0], arm);
    const hand = mesh(`figure:hand:${side}`, palmGeometry, materials.skin, [side * .34, .86, .01]);
    const fingerOffsets = [-.029, -.01, .011, .029], fingerLengths = [.081, .096, .087, .065];
    for (let finger = 0; finger < 4; finger++) {
      const length = fingerLengths[finger]!, x = side * fingerOffsets[finger]!;
      const geometry = shared(`finger:${finger}`, () => loft([
        { y: -.04 - length, x: .005, z: .006, cz: .025 },
        { y: -.025 - length, x: .008, z: .008, cz: .03 },
        { y: -.04 - length * .47, x: .01, z: .01, cz: .024 },
        { y: -.033, x: .011, z: .012, cz: .006 },
      ], 8));
      mesh(`figure:finger:${side}:${finger}`, geometry, materials.skin, [x, 0, 0], hand);
      ellipsoid(`figure:fingernail:${side}:${finger}`, [.006, .009, .002], [x, -.026 - length, .038], nail, hand);
    }
    mesh(`figure:thumb:${side}`, loft([
      { y: -.065, x: .007, z: .009, cx: -side * .051, cz: .035 },
      { y: -.045, x: .012, z: .012, cx: -side * .058, cz: .027 },
      { y: -.014, x: .017, z: .018, cx: -side * .044, cz: .012 },
      { y: .02, x: .018, z: .02, cx: -side * .028 },
    ], 8), materials.skin, [0, 0, 0], hand);
    ellipsoid(`figure:thumbnail:${side}`, [.007, .01, .002], [-side * .054, -.044, .04], nail, hand);
    const leg = mesh(`figure:leg:${side}`, legGeometry, materials.pants, [side * .12, .3, 0]);
    const lowerLeg = mesh(`figure:lower-leg:${side}`, shinGeometry, materials.pants, [side * .12, -.32, .48]); lowerLeg.visible = false;
    const shoe = mesh(`figure:shoe:${side}`, shoeGeometry, shoeUpper, [side * .12, .04, .055]);
    curve(`figure:shoe-welt:${side}`, [[-.065, -.019, .073], [0, -.019, .132], [.065, -.019, .073]], .002, materials.darkWood, shoe);
    limbs.push({ side, arm, hand, leg, lowerLeg, shoe });
  }
  return { group, torso, head, hair, trousers, limbs };
}

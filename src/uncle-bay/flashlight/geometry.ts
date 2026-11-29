import * as THREE from 'three';

export interface Section { z: number; x: number; y: number; rx: number; ry: number }

/** Joined cross-sections preserve the wrist-to-palm silhouette without detached primitive joints. */
export function loft(sections: Section[], sides = 12, caps = true): THREE.BufferGeometry {
  const vertices: number[] = [], indices: number[] = [];
  for (const section of sections) for (let side = 0; side < sides; side++) {
    const a = side / sides * Math.PI * 2;
    vertices.push(section.x + Math.cos(a) * section.rx, section.y + Math.sin(a) * section.ry, section.z);
  }
  for (let row = 0; row < sections.length - 1; row++) for (let side = 0; side < sides; side++) {
    const a = row * sides + side, b = row * sides + (side + 1) % sides, c = a + sides, d = b + sides;
    indices.push(a, b, c, b, d, c);
  }
  if (caps) for (const [row, reverse] of [[0, true], [sections.length - 1, false]] as const) {
    const section = sections[row], center = vertices.length / 3; vertices.push(section.x, section.y, section.z);
    for (let side = 0; side < sides; side++) {
      const a = row * sides + side, b = row * sides + (side + 1) % sides;
      indices.push(center, reverse ? b : a, reverse ? a : b);
    }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

/** Finger pads follow the barrel surface; axial spacing and taper distinguish the four digits. */
export function curledFinger(z: number, width: number, endAngle: number): THREE.BufferGeometry {
  const vertices: number[] = [], indices: number[] = [], steps = 20, sides = 10;
  for (let step = 0; step <= steps; step++) {
    const t = step / steps, a = .23 + (endAngle - .23) * t;
    const r = fingerRadius(width, t);
    const center = .0315 + r * .98;
    for (let side = 0; side < sides; side++) {
      const b = side / sides * Math.PI * 2, radial = center + Math.cos(b) * r;
      vertices.push(Math.cos(a) * radial, Math.sin(a) * radial, z + Math.sin(b) * r);
    }
  }
  for (let step = 0; step < steps; step++) for (let side = 0; side < sides; side++) {
    const a = step * sides + side, b = step * sides + (side + 1) % sides, c = a + sides, d = b + sides;
    indices.push(a, b, c, b, d, c);
  }
  // A rounded distal pad continues along the curl tangent; it does not end in a flat tube cut.
  const end = endAngle, radius = fingerRadius(width, 1), radial = .0315 + radius * .98;
  for (let cap = 1; cap <= 3; cap++) {
    const angle = cap / 4 * Math.PI / 2, forward = Math.sin(angle) * radius, r = Math.cos(angle) * radius;
    const row = steps + cap;
    for (let side = 0; side < sides; side++) {
      const b = side / sides * Math.PI * 2, offset = Math.cos(b) * r;
      vertices.push(Math.cos(end) * (radial + offset) + Math.sin(end) * forward, Math.sin(end) * (radial + offset) - Math.cos(end) * forward, z + Math.sin(b) * r);
      const a = (row - 1) * sides + side, next = (row - 1) * sides + (side + 1) % sides;
      indices.push(a, next, a + sides, next, next + sides, a + sides);
    }
  }
  const center = vertices.length / 3;
  vertices.push(Math.cos(end) * radial + Math.sin(end) * radius, Math.sin(end) * radial - Math.cos(end) * radius, z);
  for (let side = 0; side < sides; side++) indices.push(center, (steps + 3) * sides + side, (steps + 3) * sides + (side + 1) % sides);
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

export function fingerRadius(width: number, t: number): number {
  const joint = (center: number, spread: number) => Math.exp(-(((t - center) / spread) ** 2));
  return width * (1 - .18 * t) * (1 + .09 * joint(.18, .075) + .07 * joint(.53, .065) - .045 * joint(.37, .05));
}

/** A thin curved plate follows the distal pad, including its rounded end. */
export function fingerNail(z: number, width: number, angle: number): THREE.BufferGeometry {
  const vertices: number[] = [], indices: number[] = [], sides = 12, radius = fingerRadius(width, 1), center = .0315 + radius * .98;
  const vertex = (u: number, v: number) => {
    const forward = .001 + u * width * .42, axial = v * width * .34;
    const surface = Math.sqrt(Math.max(0, radius * radius - axial * axial - Math.max(0, forward) ** 2)) + .0003;
    vertices.push(Math.cos(angle) * (center + surface) + Math.sin(angle) * forward, Math.sin(angle) * (center + surface) - Math.cos(angle) * forward, z + axial);
  };
  vertex(0, 0);
  for (let row = 1; row <= 3; row++) for (let side = 0; side < sides; side++) { const a = side / sides * Math.PI * 2; vertex(Math.cos(a) * row / 3, Math.sin(a) * row / 3); }
  for (let side = 0; side < sides; side++) indices.push(0, (side + 1) % sides + 1, side + 1);
  for (let row = 0; row < 2; row++) for (let side = 0; side < sides; side++) {
    const a = 1 + row * sides + side, b = 1 + row * sides + (side + 1) % sides;
    indices.push(a, b + sides, a + sides, a, b, b + sides);
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

/** A tapered thumb sweep keeps its fleshy base joined to the palm rather than a constant-width rod. */
export function thumbSkin(curve: THREE.CatmullRomCurve3): THREE.TubeGeometry {
  const steps = 18, sides = 10, geometry = new THREE.TubeGeometry(curve, steps, 1, sides, false);
  const positions = geometry.getAttribute('position'), point = new THREE.Vector3();
  for (let row = 0; row <= steps; row++) {
    const t = row / steps, center = curve.getPointAt(t);
    const radius = .0155 - .008 * t + .0013 * Math.exp(-(((t - .52) / .15) ** 2));
    for (let side = 0; side <= sides; side++) {
      const index = row * (sides + 1) + side;
      point.fromBufferAttribute(positions, index).sub(center).multiplyScalar(radius);
      point.y *= .88; point.add(center); positions.setXYZ(index, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere(); return geometry;
}

/** Rounded, shallow hardware with a real bevel; dimensions include the bevel. */
export function roundedHardware(width: number, depth: number, height: number, radius: number): THREE.ExtrudeGeometry {
  const bevel = .0005, x = width / 2 - bevel, y = depth / 2 - bevel, r = radius;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y); shape.lineTo(x - r, -y); shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r); shape.quadraticCurveTo(x, y, x - r, y); shape.lineTo(-x + r, y); shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r); shape.quadraticCurveTo(-x, -y, -x + r, -y);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 3, steps: 1 });
  geometry.translate(0, 0, -height / 2 + bevel); geometry.rotateX(-Math.PI / 2); return geometry;
}

export function agedPaint(): THREE.DataTexture {
  const width = 64, height = 128, pixels = new Uint8Array(width * height * 4);
  let seed = 7429;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4, grain = (random() - .5) * 5;
    const worn = ((x === 7 || x === 8) && ((y > 25 && y < 35) || (y > 63 && y < 79))) || (x > 37 && x < 40 && y > 91 && y < 103) || y < 2 || y > height - 3;
    pixels[i] = 191 + grain + (worn ? 36 : 0); pixels[i + 1] = 198 + grain + (worn ? 29 : 0); pixels[i + 2] = 175 + grain + (worn ? 37 : 0); pixels[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, width, height); texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = THREE.RepeatWrapping; texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true; return texture;
}

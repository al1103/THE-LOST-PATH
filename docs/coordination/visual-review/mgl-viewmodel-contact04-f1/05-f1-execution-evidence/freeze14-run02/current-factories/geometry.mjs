import * as THREE from "file:///Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/three/build/three.module.js";

                          
            
            
            
             
             
 

export function loft(sections           , sides = 12, caps = true)                       {
  const vertices           = [];
  const indices           = [];
  for (const section of sections) {
    for (let side = 0; side < sides; side++) {
      const a = (side / sides) * Math.PI * 2;
      vertices.push(section.x + Math.cos(a) * section.rx, section.y + Math.sin(a) * section.ry, section.z);
    }
  }
  for (let row = 0; row < sections.length - 1; row++) {
    for (let side = 0; side < sides; side++) {
      const a = row * sides + side;
      const b = row * sides + ((side + 1) % sides);
      const c = a + sides;
      const d = b + sides;
      indices.push(a, b, c, b, d, c);
    }
  }
  if (caps) {
    for (const [row, reverse] of [[0, true], [sections.length - 1, false]]         ) {
      const section = sections[row];
      const center = vertices.length / 3;
      vertices.push(section.x, section.y, section.z);
      for (let side = 0; side < sides; side++) {
        const a = row * sides + side;
        const b = row * sides + ((side + 1) % sides);
        indices.push(center, reverse ? b : a, reverse ? a : b);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function curledFinger(z        , width        , endAngle        )                       {
  const vertices           = [];
  const indices           = [];
  const steps = 20;
  const sides = 10;
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    const a = 0.23 + (endAngle - 0.23) * t;
    const r = fingerRadius(width, t);
    const center = 0.0315 + r * 0.98;
    for (let side = 0; side < sides; side++) {
      const b = (side / sides) * Math.PI * 2;
      const radial = center + Math.cos(b) * r;
      vertices.push(Math.cos(a) * radial, Math.sin(a) * radial, z + Math.sin(b) * r);
    }
  }
  for (let step = 0; step < steps; step++) {
    for (let side = 0; side < sides; side++) {
      const a = step * sides + side;
      const b = step * sides + ((side + 1) % sides);
      const c = a + sides;
      const d = b + sides;
      indices.push(a, b, c, b, d, c);
    }
  }
  const end = endAngle;
  const radius = fingerRadius(width, 1);
  const radial = 0.0315 + radius * 0.98;
  for (let cap = 1; cap <= 3; cap++) {
    const angle = (cap / 4) * (Math.PI / 2);
    const forward = Math.sin(angle) * radius;
    const r = Math.cos(angle) * radius;
    const row = steps + cap;
    for (let side = 0; side < sides; side++) {
      const b = (side / sides) * Math.PI * 2;
      const offset = Math.cos(b) * r;
      vertices.push(
        Math.cos(end) * (radial + offset) + Math.sin(end) * forward,
        Math.sin(end) * (radial + offset) - Math.cos(end) * forward,
        z + Math.sin(b) * r,
      );
      const a = (row - 1) * sides + side;
      const next = (row - 1) * sides + ((side + 1) % sides);
      indices.push(a, next, a + sides, next, next + sides, a + sides);
    }
  }
  const center = vertices.length / 3;
  vertices.push(Math.cos(end) * radial + Math.sin(end) * radius, Math.sin(end) * radial - Math.cos(end) * radius, z);
  for (let side = 0; side < sides; side++) {
    indices.push(center, (steps + 3) * sides + side, (steps + 3) * sides + ((side + 1) % sides));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function fingerRadius(width        , t        )         {
  const joint = (center        , spread        ) => Math.exp(-(((t - center) / spread) ** 2));
  return width * (1 - 0.18 * t) * (1 + 0.09 * joint(0.18, 0.075) + 0.07 * joint(0.53, 0.065) - 0.045 * joint(0.37, 0.05));
}

export function fingerNail(z        , width        , angle        )                       {
  const vertices           = [];
  const indices           = [];
  const sides = 12;
  const radius = fingerRadius(width, 1);
  const center = 0.0315 + radius * 0.98;
  const vertex = (u        , v        ) => {
    const forward = 0.001 + u * width * 0.42;
    const axial = v * width * 0.34;
    const surface = Math.sqrt(Math.max(0, radius * radius - axial * axial - Math.max(0, forward) ** 2)) + 0.0003;
    vertices.push(
      Math.cos(angle) * (center + surface) + Math.sin(angle) * forward,
      Math.sin(angle) * (center + surface) - Math.cos(angle) * forward,
      z + axial,
    );
  };
  vertex(0, 0);
  for (let row = 1; row <= 3; row++) {
    for (let side = 0; side < sides; side++) {
      const a = (side / sides) * Math.PI * 2;
      vertex((Math.cos(a) * row) / 3, (Math.sin(a) * row) / 3);
    }
  }
  for (let side = 0; side < sides; side++) indices.push(0, ((side + 1) % sides) + 1, side + 1);
  for (let row = 0; row < 2; row++) {
    for (let side = 0; side < sides; side++) {
      const a = 1 + row * sides + side;
      const b = 1 + row * sides + ((side + 1) % sides);
      indices.push(a, b + sides, a + sides, a, b, b + sides);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function thumbSkin(curve                        )                     {
  const steps = 18;
  const sides = 10;
  const geometry = new THREE.TubeGeometry(curve, steps, 1, sides, false);
  const positions = geometry.getAttribute('position');
  const point = new THREE.Vector3();
  for (let row = 0; row <= steps; row++) {
    const t = row / steps;
    const center = curve.getPointAt(t);
    const radius = 0.0155 - 0.008 * t + 0.0013 * Math.exp(-(((t - 0.52) / 0.15) ** 2));
    for (let side = 0; side <= sides; side++) {
      const index = row * (sides + 1) + side;
      point.fromBufferAttribute(positions, index).sub(center).multiplyScalar(radius);
      point.y *= 0.88;
      point.add(center);
      positions.setXYZ(index, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function roundedHardware(width        , depth        , height        , radius        )                        {
  const bevel = 0.0005;
  const x = width / 2 - bevel;
  const y = depth / 2 - bevel;
  const r = radius;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 3,
    steps: 1,
  });
  geometry.translate(0, 0, -height / 2 + bevel);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function agedPaint()                    {
  const width = 64;
  const height = 128;
  const pixels = new Uint8Array(width * height * 4);
  let seed = 7429;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const grain = (random() - 0.5) * 14;
      const soot = Math.sin(x * 0.31) * Math.cos(y * 0.14) * 18;
      const worn =
        ((x === 7 || x === 8 || x === 9) && ((y > 22 && y < 38) || (y > 60 && y < 82))) ||
        (x > 36 && x < 41 && y > 88 && y < 106) ||
        y < 3 ||
        y > height - 4;
      pixels[i] = THREE.MathUtils.clamp(138 + grain + soot + (worn ? 46 : 0), 30, 245);
      pixels[i + 1] = THREE.MathUtils.clamp(112 + grain + soot * 0.85 + (worn ? 34 : 0), 24, 225);
      pixels[i + 2] = THREE.MathUtils.clamp(78 + grain + soot * 0.6 + (worn ? 18 : 0), 18, 185);
      pixels[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}


//# sourceURL=/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/src/ma-giau-lac/flashlight/geometry.ts
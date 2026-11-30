import { createServer } from 'vite';
import * as THREE from 'three';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { createFlashlight } = await server.ssrLoadModule('/src/ma-giau-lac/flashlight/index.ts');
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.035, 90);
  const rig = createFlashlight(camera, new THREE.Scene());
  rig.group.updateWorldMatrix(true, true);
  const inverse = rig.group.matrixWorld.clone().invert();
  const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, 0, -0.13));
  const points = [];
  rig.group.traverse(object => {
    if (!object.geometry || object.name === 'torch-dust-beam') return;
    const positions = object.geometry.getAttribute('position');
    const transform = inverse.clone().multiply(object.matrixWorld);
    for (let index = 0; index < positions.count; index++) {
      points.push(new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(transform).applyQuaternion(rotation));
    }
  });
  const table = [];
  for (const x of [-0.075, -0.1, -0.125]) {
    for (const z of [-0.02, 0, 0.02]) {
      table.push({ x, z, maximumHorizontalRadiusMetres: Math.max(...points.map(point => Math.hypot(point.x + x, point.z + z))) });
    }
  }
  console.log(JSON.stringify({ sourceGeometryVertices: points.length, worldRotationXYZ: [1.1, 0, -0.13], table }, null, 2));
  rig.dispose();
} finally { await server.close(); }

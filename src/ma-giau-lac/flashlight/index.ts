import * as THREE from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';
import type { FlashlightContext, FlashlightRig } from '../contracts';
import { agedPaint, curledFinger, fingerNail, loft, roundedHardware, thumbSkin } from './geometry';

export function createFlashlight(camera: THREE.PerspectiveCamera, scene: THREE.Scene): FlashlightRig {
  const group = new THREE.Group();
  group.name = 'mgl-right-hand-torch-rig';
  group.position.set(0.285, -0.235, -0.53);
  group.rotation.set(0, 0, -0.13);
  camera.add(group);
  if (!camera.parent) scene.add(camera);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const paint = agedPaint();
  const toonSteps = new Uint8Array([85, 165, 240]);
  const toonRamp = new THREE.DataTexture(toonSteps, toonSteps.length, 1, THREE.RedFormat);
  toonRamp.minFilter = THREE.NearestFilter;
  toonRamp.magFilter = THREE.NearestFilter;
  toonRamp.needsUpdate = true;

  const matte = (color: number, options: THREE.MeshStandardMaterialParameters = {}) => {
    const { roughness: _r, metalness: _m, ...toonOptions } = options;
    const base = new THREE.Color(color);
    const material = new THREE.MeshToonMaterial({
      color,
      gradientMap: toonRamp,
      emissive: base.clone().multiplyScalar(0.12),
      ...toonOptions,
    });
    materials.add(material);
    return material;
  };
  const skin = matte(0x9a7156);
  const nail = matte(0xa38268);
  const metal = matte(0x66543e);
  const body = matte(0x765f43, { map: paint });
  const rubber = matte(0x3f362d);
  const sleeve = matte(0x4d392b);
  const seam = matte(0x6b533e);
  const reflector = matte(0xc4af83, { side: THREE.DoubleSide });
  const emitter = matte(0xd4be90, { emissive: 0xffd591, emissiveIntensity: 0, depthWrite: false });

  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  function cylinder(name: string, front: number, back: number, length: number, z: number, material: THREE.Material, open = false) {
    const object = mesh(name, new THREE.CylinderGeometry(front, back, length, 20, 1, open), material);
    object.rotation.x = -Math.PI / 2;
    object.position.z = z;
    return object;
  }

  function ring(name: string, radius: number, tube: number, z: number, material = metal) {
    const object = mesh(name, new THREE.TorusGeometry(radius, tube, 6, 24), material);
    object.position.z = z;
    return object;
  }

  function turned(name: string, profile: [number, number][], material: THREE.Material) {
    const geometry = new THREE.LatheGeometry(profile.map(([z, radius]) => new THREE.Vector2(radius, z)), 24);
    geometry.rotateX(Math.PI / 2);
    return mesh(name, geometry, material);
  }

  mesh(
    'right-palm-forearm',
    loft([
      { z: -0.083, x: 0.058, y: -0.003, rx: 0.019, ry: 0.03 },
      { z: -0.058, x: 0.063, y: -0.001, rx: 0.029, ry: 0.041 },
      { z: 0.005, x: 0.066, y: -0.006, rx: 0.031, ry: 0.043 },
      { z: 0.062, x: 0.067, y: -0.014, rx: 0.029, ry: 0.035 },
      { z: 0.088, x: 0.066, y: -0.023, rx: 0.026, ry: 0.026 },
      { z: 0.111, x: 0.068, y: -0.034, rx: 0.025, ry: 0.022 },
      { z: 0.137, x: 0.075, y: -0.05, rx: 0.026, ry: 0.023 },
      { z: 0.163, x: 0.084, y: -0.066, rx: 0.028, ry: 0.025 },
      { z: 0.265, x: 0.129, y: -0.132, rx: 0.038, ry: 0.031 },
      { z: 0.43, x: 0.223, y: -0.247, rx: 0.051, ry: 0.043 },
    ]),
    skin,
  );
  mesh(
    'right-sleeve-cuff',
    loft([
      { z: 0.252, x: 0.123, y: -0.123, rx: 0.039, ry: 0.034 },
      { z: 0.256, x: 0.125, y: -0.126, rx: 0.041, ry: 0.036 },
      { z: 0.266, x: 0.13, y: -0.133, rx: 0.042, ry: 0.036 },
      { z: 0.273, x: 0.134, y: -0.138, rx: 0.041, ry: 0.035 },
      { z: 0.34, x: 0.171, y: -0.186, rx: 0.047, ry: 0.041 },
      { z: 0.46, x: 0.242, y: -0.27, rx: 0.06, ry: 0.052 },
    ]),
    sleeve,
  );
  mesh(
    'right-sleeve-stitched-seam',
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.171, -0.132, 0.266),
        new THREE.Vector3(0.214, -0.185, 0.34),
        new THREE.Vector3(0.298, -0.27, 0.46),
      ]),
      8,
      0.0006,
      4,
      false,
    ),
    seam,
  );

  const digits: [string, number, number, number][] = [
    ['index', -0.061, 0.0125, -3.28],
    ['middle', -0.031, 0.013, -3.45],
    ['ring', -0.001, 0.0122, -3.39],
    ['little', 0.025, 0.0104, -3.18],
  ];
  for (const [name, z, width, angle] of digits) {
    mesh(`right-${name}-finger`, curledFinger(z, width, angle), skin);
    mesh(`right-${name}-nail`, fingerNail(z, width, angle), nail);
  }

  cylinder('torch-aged-metal-barrel', 0.031, 0.03, 0.218, 0.006, body);
  turned(
    'torch-tail-cap',
    [
      [0.112, 0.03],
      [0.116, 0.033],
      [0.13, 0.033],
      [0.134, 0.0305],
      [0.134, 0.025],
      [0.133, 0.024],
      [0.133, 0],
    ],
    metal,
  );
  for (let i = 0; i < 3; i++) ring(`torch-tail-ridge-${i}`, 0.032, 0.0014, 0.118 + i * 0.006);
  turned(
    'torch-head-shoulder',
    [
      [-0.161, 0.056],
      [-0.154, 0.0558],
      [-0.141, 0.052],
      [-0.124, 0.044],
      [-0.111, 0.033],
      [-0.103, 0.031],
    ],
    body,
  );
  turned(
    'torch-head-rim',
    [
      [-0.184, 0.052],
      [-0.183, 0.055],
      [-0.178, 0.057],
      [-0.166, 0.057],
      [-0.161, 0.056],
    ],
    metal,
  );
  ring('torch-head-protective-lip', 0.052, 0.0035, -0.184);
  ring('torch-neck-gasket', 0.034, 0.002, -0.104, rubber);
  turned(
    'torch-reflector',
    [
      [-0.181, 0.049],
      [-0.176, 0.047],
      [-0.165, 0.038],
      [-0.153, 0.021],
      [-0.145, 0.008],
    ],
    reflector,
  );

  const led = mesh('torch-emitter', new THREE.SphereGeometry(0.006, 10, 6), emitter);
  led.position.z = -0.151;
  led.receiveShadow = false;
  led.userData.outlineParameters = { visible: false };
  const switchBase = mesh('torch-switch-bezel', roundedHardware(0.026, 0.039, 0.007, 0.003), metal);
  switchBase.position.set(0, 0.032, -0.048);
  const powerSwitch = mesh('torch-switch', roundedHardware(0.019, 0.028, 0.005, 0.003), rubber);
  powerSwitch.position.set(0, 0.037, -0.048);
  for (let i = 0; i < 4; i++) {
    const ridge = mesh(`torch-switch-grip-${i}`, new THREE.BoxGeometry(0.015, 0.001, 0.001), metal, powerSwitch);
    ridge.position.set(0, 0.003, -0.008 + i * 0.005);
  }

  const thumb = new THREE.Group();
  thumb.name = 'right-thumb';
  thumb.position.set(0.056, 0.022, 0.015);
  group.add(thumb);
  const thumbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.006, -0.008, -0.008),
    new THREE.Vector3(-0.006, 0.009, -0.024),
    new THREE.Vector3(-0.026, 0.022, -0.047),
    new THREE.Vector3(-0.048, 0.025, -0.061),
    new THREE.Vector3(-0.052, 0.025, -0.063),
  ]);
  mesh('right-thumb-skin', thumbSkin(thumbCurve), skin, thumb);
  const thumbPad = mesh('right-thumb-pad', new THREE.SphereGeometry(1, 12, 8), skin, thumb);
  thumbPad.position.set(-0.052, 0.025, -0.063);
  thumbPad.scale.set(0.0107, 0.0075, 0.014);
  const thumbNail = mesh('right-thumb-nail', new THREE.SphereGeometry(1, 12, 6), nail, thumb);
  thumbNail.scale.set(0.0052, 0.00035, 0.0067);
  thumbNail.position.set(-0.05, 0.0322, -0.062);
  thumbNail.rotation.y = -0.3;

  const lens = new THREE.Object3D();
  lens.name = 'torch-lens-origin';
  lens.position.z = -0.186;
  group.add(lens);
  const glass = new THREE.MeshBasicMaterial({
    color: 0xd9eadc,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  materials.add(glass);
  const glassGeometry = new THREE.SphereGeometry(0.4, 24, 4, 0, Math.PI * 2, 0, Math.asin(0.049 / 0.4));
  glassGeometry.rotateX(-Math.PI / 2);
  glassGeometry.translate(0, 0, 0.4);
  const glassMesh = mesh('torch-glass-lens', glassGeometry, glass, lens);
  glassMesh.receiveShadow = false;
  glassMesh.userData.outlineParameters = { visible: false };

  const light = new THREE.SpotLight(0xffe1b0, 0, 24, 0.36, 0.65, 1.6);
  light.name = 'torch-lens-spotlight';
  light.position.set(0, 0, 0);
  lens.add(light);
  const target = new THREE.Object3D();
  target.name = 'torch-aim-target';
  target.position.z = -8;
  lens.add(target);
  light.target = target;
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.005;
  light.shadow.camera.far = 20;
  light.shadow.bias = -0.00012;
  light.shadow.normalBias = 0.008;

  const beamGeometry = new THREE.ConeGeometry(Math.tan(0.16), 1, 24, 1, true);
  beamGeometry.rotateX(Math.PI / 2);
  beamGeometry.translate(0, 0, -0.5);
  const beamMaterial = new THREE.ShaderMaterial({
    uniforms: { uLength: { value: 12 }, uPower: { value: 0 }, uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUV; varying float vDepth; void main(){vUV=uv;vDepth=-position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uLength,uPower,uTime; varying vec2 vUV; varying float vDepth;
      float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float d=vDepth*uLength;float dust=.45+.55*grain(floor(vUV*vec2(85.,145.)+vec2(uTime*.7,-uTime*.3)));float a=smoothstep(.03,.3,d)*exp(-d*.28)*pow(max(0.,1.-vDepth),1.5)*dust*.022*uPower;gl_FragColor=vec4(.82,.84,.7,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  materials.add(beamMaterial);
  const beam = mesh('torch-dust-beam', beamGeometry, beamMaterial, lens);
  beam.receiveShadow = false;
  beam.renderOrder = 2;
  beam.visible = false;
  beam.userData.outlineParameters = { visible: false };
  const viewmodelMeshes: THREE.Mesh[] = [];
  group.traverse(object => {
    if (object instanceof THREE.Mesh && object !== beam) viewmodelMeshes.push(object);
  });
  let viewmodelVisibility: Map<THREE.Mesh, boolean> | null = null;

  const origin = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const localRay = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const raycaster = new THREE.Raycaster();
  const hits: THREE.Intersection[] = [];
  const cameraOrigin = new THREE.Vector3();
  const probe = new THREE.Vector3();
  const basePosition = new THREE.Vector3();
  const baseRotation = new THREE.Euler();
  const hullPoints: THREE.Vector3[] = [];
  group.updateWorldMatrix(true, true);
  const toLocal = group.matrixWorld.clone().invert();
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh) || object === beam) return;
    const positions = object.geometry.getAttribute('position');
    const transform = new THREE.Matrix4().multiplyMatrices(toLocal, object.matrixWorld);
    for (let index = 0; index < positions.count; index++) {
      hullPoints.push(new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(transform));
    }
  });
  const hull = new ConvexHull().setFromPoints(hullPoints);
  const hullVertices = new Set<THREE.Vector3>();
  for (const face of hull.faces) {
    let edge = face.edge;
    do {
      hullVertices.add(edge.head().point);
      edge = edge.next;
    } while (edge !== face.edge);
  }
  const clearances = [new THREE.Vector3(0, 0, -0.186), ...hullVertices];
  const contactCandidates = [
    { x: 0.08, y: -0.105, z: -0.17, pitch: 0, yaw: 0, roll: -0.13 },
    { x: 0.05, y: 0, z: -0.05, pitch: 1.3, yaw: 0, roll: 0.2 },
    { x: -0.016, y: -0.02, z: -0.07, pitch: 1.05, yaw: 0.3, roll: -0.13 },
    { x: 0.015, y: -0.02, z: -0.07, pitch: 1.05, yaw: -0.3, roll: -0.13 },
    { x: 0, y: 0, z: -0.07, pitch: 1.1, yaw: 0, roll: -0.65 },
  ];

  let disposed = false;
  let initialized = false;
  let animationTime = 0;
  let cutsceneMaterialVisibility: Map<THREE.Material, boolean> | undefined;

  function belongsToRig(object: THREE.Object3D) {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) {
      if (node === group) return true;
    }
    return false;
  }

  function opaqueVisible(object: THREE.Object3D) {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) {
      if (!node.visible) return false;
    }
    if (belongsToRig(object)) return false;
    const material = (object as THREE.Mesh).material;
    if (!material) return false;
    return (Array.isArray(material) ? material : [material]).some(item => item.visible && (!item.transparent || item.opacity >= 0.95));
  }

  function refreshPose() {
    lens.updateWorldMatrix(true, false);
    lens.getWorldPosition(origin);
    lens.getWorldQuaternion(quaternion);
    direction.set(0, 0, -1).applyQuaternion(quaternion).normalize();
  }

  function firstOpaqueDistance() {
    for (const hit of hits) {
      if (opaqueVisible(hit.object)) return hit.distance;
    }
    return Infinity;
  }

  function contactPose(occluders: THREE.Object3D[]) {
    if (!occluders.length) return;
    basePosition.copy(group.position);
    baseRotation.copy(group.rotation);
    camera.getWorldPosition(cameraOrigin);
    for (const object of occluders) {
      if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    }
    function place(amount: number, candidate: (typeof contactCandidates)[number]) {
      group.position.set(
        THREE.MathUtils.lerp(basePosition.x, candidate.x, amount),
        THREE.MathUtils.lerp(basePosition.y, candidate.y, amount),
        THREE.MathUtils.lerp(basePosition.z, candidate.z, amount),
      );
      group.rotation.set(
        THREE.MathUtils.lerp(baseRotation.x, candidate.pitch, amount),
        THREE.MathUtils.lerp(baseRotation.y, candidate.yaw, amount),
        THREE.MathUtils.lerp(baseRotation.z, candidate.roll, amount),
      );
      group.updateWorldMatrix(true, true);
    }
    function blocked(amount: number, candidate: (typeof contactCandidates)[number]) {
      place(amount, candidate);
      for (const clearance of clearances) {
        probe.copy(clearance).applyMatrix4(group.matrixWorld).sub(cameraOrigin);
        const distance = probe.length();
        if (distance < 0.0001) continue;
        probe.multiplyScalar(1 / distance);
        raycaster.near = 0.00001;
        raycaster.far = distance + 0.02;
        raycaster.set(cameraOrigin, probe);
        hits.length = 0;
        raycaster.intersectObjects(occluders, true, hits);
        if (firstOpaqueDistance() < distance + 0.02) return true;
      }
      return false;
    }
    if (!blocked(0, contactCandidates[0])) return;
    const candidate = contactCandidates.find(item => !blocked(1, item));
    if (!candidate) {
      group.position.copy(basePosition);
      group.rotation.copy(baseRotation);
      group.updateWorldMatrix(true, true);
      return;
    }
    let low = 0;
    let high = 1;
    for (let step = 0; step < 8; step++) {
      const mid = (low + high) / 2;
      if (blocked(mid, candidate)) low = mid;
      else high = mid;
    }
    if (blocked(high, candidate)) place(1, candidate);
  }

  function clipBeam(occluders: THREE.Object3D[]) {
    let length = 12;
    for (const object of occluders) {
      if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    }
    raycaster.near = 0.00001;
    raycaster.far = length;
    for (let sample = 0; sample < 13; sample++) {
      if (sample === 0) localRay.set(0, 0, -1);
      else {
        const a = (((sample - 1) % 6) / 6) * Math.PI * 2;
        const radius = sample <= 6 ? 0.085 : 0.16;
        localRay.set(Math.cos(a) * Math.sin(radius), Math.sin(a) * Math.sin(radius), -Math.cos(radius));
      }
      localRay.applyQuaternion(quaternion).normalize();
      raycaster.set(origin, localRay);
      hits.length = 0;
      raycaster.intersectObjects(occluders, true, hits);
      for (const hit of hits) {
        if (opaqueVisible(hit.object)) {
          length = Math.min(length, Math.max(0, hit.distance - 0.03));
          break;
        }
      }
    }
    return length;
  }

  function restoreViewmodelVisibility() {
    if (!viewmodelVisibility) return;
    for (const [object, visible] of viewmodelVisibility) object.visible = visible;
    viewmodelVisibility = null;
  }

  const rig: FlashlightRig = {
    group,
    lens,
    light,
    setViewmodelHidden(hidden: boolean) {
      if (disposed) return;
      if (!hidden) {
        restoreViewmodelVisibility();
        return;
      }
      if (viewmodelVisibility) return;
      viewmodelVisibility = new Map();
      for (const object of viewmodelMeshes) viewmodelVisibility.set(object, object.visible);
      for (const object of viewmodelMeshes) object.visible = false;
    },
    update(_dt: number, context: FlashlightContext) {
      if (disposed) return;
      if (context.presentingCutscene && !cutsceneMaterialVisibility) {
        cutsceneMaterialVisibility = new Map();
        for (const material of materials) {
          if (material === beamMaterial) continue;
          cutsceneMaterialVisibility.set(material, material.visible);
          material.visible = false;
        }
      } else if (!context.presentingCutscene && cutsceneMaterialVisibility) {
        for (const [material, visible] of cutsceneMaterialVisibility) material.visible = visible;
        cutsceneMaterialVisibility = undefined;
      }
      group.visible = context.phase !== 'menu' && context.phase !== 'ending' && context.phase !== 'dead';
      if (context.phase === 'playing' || !initialized) {
        animationTime = context.time;
        const moving = context.walking && !context.reducedMotion;
        const sway = moving ? (context.sprinting ? 0.006 : 0.003) : 0;
        const frequency = context.sprinting ? 12 : 8;
        const replacementAge = context.time - context.torch.replacedAt;
        const replace =
          context.torch.replacedAt > 0 && replacementAge >= 0 && replacementAge < 0.65
            ? Math.sin((replacementAge / 0.65) * Math.PI)
            : 0;
        group.position.set(
          0.285 + Math.sin(animationTime * frequency * 0.5) * sway,
          -0.235 + Math.sin(animationTime * frequency) * sway - (context.crouching ? 0.018 : 0) - replace * 0.035,
          -0.53 + replace * 0.015,
        );
        group.rotation.set(0, 0, -0.13 + Math.sin(animationTime * frequency * 0.5) * sway);
      }
      const toggleAge = animationTime - context.torch.toggledAt;
      const press = context.torch.toggledAt > 0 && toggleAge >= 0 && toggleAge < 0.22 ? Math.sin((toggleAge / 0.22) * Math.PI) : 0;
      thumb.rotation.x = -0.04 * press;
      powerSwitch.position.y = 0.037 - 0.0018 * press;
      if (context.phase === 'playing' || !initialized) contactPose(context.occluders);
      const charge = Number.isFinite(context.torch.charge) ? THREE.MathUtils.clamp(context.torch.charge, 0, 1) : 0;
      const enabled = group.visible && context.torch.on && charge > 0;
      const power = enabled ? Math.pow(charge, 0.65) : 0;
      light.visible = enabled;
      light.intensity = 420 * power;
      emitter.emissiveIntensity = 0.9 * power;
      refreshPose();
      const length = enabled ? clipBeam(context.occluders) : 0;
      beam.visible = enabled && length > 0.08;
      beam.scale.setScalar(Math.max(0.001, length));
      beamMaterial.uniforms.uLength.value = length;
      beamMaterial.uniforms.uPower.value = power;
      beamMaterial.uniforms.uTime.value = animationTime;
      initialized = true;
    },
    getLensPose() {
      refreshPose();
      return { position: [origin.x, origin.y, origin.z], direction: [direction.x, direction.y, direction.z] };
    },
    dispose() {
      if (disposed) return;
      restoreViewmodelVisibility();
      disposed = true;
      light.visible = false;
      light.intensity = 0;
      group.removeFromParent();
      light.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      paint.dispose();
      toonRamp.dispose();
    },
  };
  scene.updateMatrixWorld(true);
  return rig;
}

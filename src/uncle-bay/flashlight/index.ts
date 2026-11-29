import * as THREE from 'three';
import type { FlashlightContext, FlashlightRig } from '../contracts';
import { agedPaint, curledFinger, fingerNail, loft, roundedHardware, thumbSkin } from './geometry';

export function createFlashlight(camera: THREE.PerspectiveCamera, scene: THREE.Scene): FlashlightRig {
  const group = new THREE.Group(); group.name = 'ub-right-hand-torch-rig'; group.position.set(.285, -.235, -.53); group.rotation.set(0, 0, -.13); camera.add(group);
  if (!camera.parent) scene.add(camera);
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>();
  const paint = agedPaint();
  const standard = (parameters: THREE.MeshStandardMaterialParameters) => {
    const material = new THREE.MeshStandardMaterial(parameters);
    // Viewmodel-only indirect floor: a readable grip in a dark house, independent of F and room lights.
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float ubGripFacing = max(dot(normal, normalize(vec3(-.35, .70, .60))), 0.);
        float ubGripBounce = .32 * (.36 + .64 * ubGripFacing);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .93, .84) * ubGripBounce;
      `);
    };
    material.customProgramCacheKey = () => 'ub-viewmodel-fixed-indirect-v1';
    materials.add(material); return material;
  };
  const skin = standard({ color: 0x9b735b, roughness: .87, metalness: 0 });
  const nail = standard({ color: 0xa18169, roughness: .76 });
  const metal = standard({ color: 0x72786d, metalness: .8, roughness: .53 });
  const body = standard({ color: 0x66705a, map: paint, metalness: .62, roughness: .78 });
  const rubber = standard({ color: 0x262c27, roughness: .94 });
  const sleeve = standard({ color: 0x384341, roughness: .98 });
  const seam = standard({ color: 0x46504a, roughness: .98 });
  const reflector = standard({ color: 0xc4c0a5, metalness: .92, roughness: .24, side: THREE.DoubleSide });
  const emitter = standard({ color: 0xc5c7af, emissive: 0xf3e6bd, emissiveIntensity: 0, roughness: .3 });
  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) {
    geometries.add(geometry); const object = new THREE.Mesh(geometry, material); object.name = name; object.receiveShadow = true; parent.add(object); return object;
  }
  function cylinder(name: string, front: number, back: number, length: number, z: number, material: THREE.Material, open = false) {
    const object = mesh(name, new THREE.CylinderGeometry(front, back, length, 20, 1, open), material); object.rotation.x = -Math.PI / 2; object.position.z = z; return object;
  }
  function ring(name: string, radius: number, tube: number, z: number, material = metal) {
    const object = mesh(name, new THREE.TorusGeometry(radius, tube, 6, 24), material); object.position.z = z; return object;
  }
  function turned(name: string, profile: [number, number][], material: THREE.Material) {
    const geometry = new THREE.LatheGeometry(profile.map(([z, radius]) => new THREE.Vector2(radius, z)), 24);
    geometry.rotateX(Math.PI / 2); return mesh(name, geometry, material);
  }

  mesh('right-palm-forearm', loft([
    { z: -.083, x: .058, y: -.003, rx: .019, ry: .03 },
    { z: -.058, x: .063, y: -.001, rx: .029, ry: .041 },
    { z: .005, x: .066, y: -.006, rx: .031, ry: .043 },
    { z: .062, x: .067, y: -.014, rx: .029, ry: .035 },
    { z: .088, x: .066, y: -.023, rx: .026, ry: .026 },
    { z: .111, x: .068, y: -.034, rx: .025, ry: .022 },
    { z: .137, x: .075, y: -.05, rx: .026, ry: .023 },
    { z: .163, x: .084, y: -.066, rx: .028, ry: .025 },
    { z: .265, x: .129, y: -.132, rx: .038, ry: .031 },
    { z: .43, x: .223, y: -.247, rx: .051, ry: .043 },
  ]), skin);
  mesh('right-sleeve-cuff', loft([
    { z: .252, x: .123, y: -.123, rx: .039, ry: .034 },
    { z: .256, x: .125, y: -.126, rx: .041, ry: .036 },
    { z: .266, x: .13, y: -.133, rx: .042, ry: .036 },
    { z: .273, x: .134, y: -.138, rx: .041, ry: .035 },
    { z: .34, x: .171, y: -.186, rx: .047, ry: .041 },
    { z: .46, x: .242, y: -.27, rx: .06, ry: .052 },
  ]), sleeve);
  mesh('right-sleeve-stitched-seam', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(.171, -.132, .266), new THREE.Vector3(.214, -.185, .34), new THREE.Vector3(.298, -.27, .46),
  ]), 8, .0006, 4, false), seam);
  const digits: [string, number, number, number][] = [['index', -.061, .0125, -3.28], ['middle', -.031, .013, -3.45], ['ring', -.001, .0122, -3.39], ['little', .025, .0104, -3.18]];
  for (const [name, z, width, angle] of digits) {
    mesh(`right-${name}-finger`, curledFinger(z, width, angle), skin);
    mesh(`right-${name}-nail`, fingerNail(z, width, angle), nail);
  }
  cylinder('torch-aged-metal-barrel', .031, .03, .218, .006, body);
  turned('torch-tail-cap', [[.112,.03],[.116,.033],[.13,.033],[.134,.0305],[.134,.025],[.133,.024],[.133,0]], metal);
  for (let i = 0; i < 3; i++) ring(`torch-tail-ridge-${i}`, .032, .0014, .118 + i * .006);
  turned('torch-head-shoulder', [[-.161,.056],[-.154,.0558],[-.141,.052],[-.124,.044],[-.111,.033],[-.103,.031]], body);
  turned('torch-head-rim', [[-.184,.052],[-.183,.055],[-.178,.057],[-.166,.057],[-.161,.056]], metal);
  ring('torch-head-protective-lip', .052, .0035, -.184);
  ring('torch-neck-gasket', .034, .002, -.104, rubber);
  turned('torch-reflector', [[-.181,.049],[-.176,.047],[-.165,.038],[-.153,.021],[-.145,.008]], reflector);
  const led = mesh('torch-emitter', new THREE.SphereGeometry(.006, 10, 6), emitter); led.position.z = -.151;
  const switchBase = mesh('torch-switch-bezel', roundedHardware(.026, .039, .007, .003), metal); switchBase.position.set(0, .032, -.048);
  const powerSwitch = mesh('torch-switch', roundedHardware(.019, .028, .005, .003), rubber); powerSwitch.position.set(0, .037, -.048);
  for (let i = 0; i < 4; i++) { const ridge = mesh(`torch-switch-grip-${i}`, new THREE.BoxGeometry(.015, .001, .001), metal, powerSwitch); ridge.position.set(0, .003, -.008 + i * .005); }
  const thumb = new THREE.Group(); thumb.name = 'right-thumb'; thumb.position.set(.056, .022, .015); group.add(thumb);
  const thumbCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(.006, -.008, -.008), new THREE.Vector3(-.006, .009, -.024), new THREE.Vector3(-.026, .022, -.047), new THREE.Vector3(-.048, .025, -.061), new THREE.Vector3(-.052, .025, -.063)]);
  mesh('right-thumb-skin', thumbSkin(thumbCurve), skin, thumb);
  const thumbPad = mesh('right-thumb-pad', new THREE.SphereGeometry(1, 12, 8), skin, thumb); thumbPad.position.set(-.052, .025, -.063); thumbPad.scale.set(.0107, .0075, .014);
  const thumbNail = mesh('right-thumb-nail', new THREE.SphereGeometry(1, 12, 6), nail, thumb); thumbNail.scale.set(.0052, .00035, .0067); thumbNail.position.set(-.05, .0322, -.062); thumbNail.rotation.y = -.3;

  const lens = new THREE.Object3D(); lens.name = 'torch-lens-origin'; lens.position.z = -.186; group.add(lens);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd9eadc, roughness: .12, metalness: .05, transparent: true, opacity: .34, transmission: .15, thickness: .002, side: THREE.DoubleSide, depthWrite: false }); materials.add(glass);
  const glassGeometry = new THREE.SphereGeometry(.4, 24, 4, 0, Math.PI * 2, 0, Math.asin(.049 / .4)); glassGeometry.rotateX(-Math.PI / 2); glassGeometry.translate(0, 0, .4);
  mesh('torch-glass-lens', glassGeometry, glass, lens);
  const light = new THREE.SpotLight(0xffefd0, 0, 15, .26, .72, 2); light.name = 'torch-lens-spotlight'; light.position.set(0, 0, 0); lens.add(light);
  const target = new THREE.Object3D(); target.name = 'torch-aim-target'; target.position.z = -8; lens.add(target); light.target = target;
  light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = .035; light.shadow.camera.far = 15; light.shadow.bias = -.00012; light.shadow.normalBias = .008;
  const beamGeometry = new THREE.ConeGeometry(Math.tan(.16), 1, 24, 1, true); beamGeometry.rotateX(Math.PI / 2); beamGeometry.translate(0, 0, -.5);
  const beamMaterial = new THREE.ShaderMaterial({
    uniforms: { uLength: { value: 12 }, uPower: { value: 0 }, uTime: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUV; varying float vDepth; void main(){vUV=uv;vDepth=-position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uLength,uPower,uTime; varying vec2 vUV; varying float vDepth;
      float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float d=vDepth*uLength;float dust=.45+.55*grain(floor(vUV*vec2(85.,145.)+vec2(uTime*.7,-uTime*.3)));float a=smoothstep(.03,.3,d)*exp(-d*.28)*pow(max(0.,1.-vDepth),1.5)*dust*.022*uPower;gl_FragColor=vec4(.82,.84,.7,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }); materials.add(beamMaterial);
  const beam = mesh('torch-dust-beam', beamGeometry, beamMaterial, lens); beam.receiveShadow = false; beam.renderOrder = 2; beam.visible = false;
  const origin = new THREE.Vector3(), direction = new THREE.Vector3(), localRay = new THREE.Vector3(), quaternion = new THREE.Quaternion();
  const raycaster = new THREE.Raycaster(), hits: THREE.Intersection[] = [];
  const cameraOrigin = new THREE.Vector3(), probe = new THREE.Vector3(), basePosition = new THREE.Vector3();
  const baseRotation = new THREE.Euler();
  const clearances = [new THREE.Vector3(0, 0, -.186)];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; clearances.push(new THREE.Vector3(Math.cos(a) * .059, Math.sin(a) * .059, -.188)); }
  for (const z of [-.075, .055]) for (const x of [.03, .10]) for (const y of [-.055, .05]) clearances.push(new THREE.Vector3(x, y, z));
  for (const name of ['right-palm-forearm', 'right-sleeve-cuff', 'right-sleeve-stitched-seam']) {
    const positions = (group.getObjectByName(name) as THREE.Mesh).geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i += 2) if (positions.getZ(i) > .14) clearances.push(new THREE.Vector3().fromBufferAttribute(positions, i));
  }
  let disposed = false, initialized = false, animationTime = 0;
  function belongsToRig(object: THREE.Object3D) { for (let node: THREE.Object3D | null = object; node; node = node.parent) if (node === group) return true; return false; }
  function opaqueVisible(object: THREE.Object3D) {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) if (!node.visible) return false;
    if (belongsToRig(object)) return false;
    const material = (object as THREE.Mesh).material;
    if (!material) return false;
    return (Array.isArray(material) ? material : [material]).some(item => item.visible && (!item.transparent || item.opacity >= .95));
  }
  function refreshPose() { lens.updateWorldMatrix(true, false); lens.getWorldPosition(origin); lens.getWorldQuaternion(quaternion); direction.set(0, 0, -1).applyQuaternion(quaternion).normalize(); }
  function firstOpaqueDistance() {
    for (const hit of hits) if (opaqueVisible(hit.object)) return hit.distance;
    return Infinity;
  }
  function contactPose(occluders: THREE.Object3D[]) {
    if (!occluders.length) return;
    basePosition.copy(group.position); baseRotation.copy(group.rotation); camera.getWorldPosition(cameraOrigin);
    for (const object of occluders) if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    function place(amount: number, sign = 1, compact = false) {
      const x = compact ? (sign > 0 ? .085 : -.03) : (sign > 0 ? .08 : -.045);
      const y = compact ? (sign > 0 ? -.07 : -.04) : -.105, z = compact ? (sign > 0 ? -.10 : -.18) : -.17, angle = baseRotation.y;
      group.position.set(THREE.MathUtils.lerp(basePosition.x, x, amount), THREE.MathUtils.lerp(basePosition.y, y, amount), THREE.MathUtils.lerp(basePosition.z, z, amount));
      group.rotation.set(baseRotation.x, THREE.MathUtils.lerp(baseRotation.y, angle, amount), THREE.MathUtils.lerp(baseRotation.z, -.13, amount));
      group.updateWorldMatrix(true, true);
    }
    function blocked(amount: number, sign = 1, compact = false) {
      place(amount, sign, compact);
      for (const clearance of clearances) {
        probe.copy(clearance).applyMatrix4(group.matrixWorld).sub(cameraOrigin);
        const distance = probe.length(); if (distance < .025) continue;
        probe.multiplyScalar(1 / distance); raycaster.near = .012; raycaster.far = distance + .018; raycaster.set(cameraOrigin, probe); hits.length = 0;
        raycaster.intersectObjects(occluders, true, hits);
        if (firstOpaqueDistance() < distance + .018) return true;
      }
      return false;
    }
    if (!blocked(0)) return;
    // Tuck the complete joined grip across the lower frame; never move just the emitter or hide a hand.
    let sign = 1, compact = false;
    if (blocked(1)) { compact = true; if (blocked(1, 1, true) && !blocked(1, -1, true)) sign = -1; }
    let low = 0, high = 1;
    for (let step = 0; step < 7; step++) { const mid = (low + high) / 2; if (blocked(mid, sign, compact)) low = mid; else high = mid; }
    place(Math.min(1, high + .012), sign, compact);
  }
  function clipBeam(occluders: THREE.Object3D[]) {
    let length = 12;
    for (const object of occluders) if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    raycaster.near = .018; raycaster.far = length;
    // Conservative centre/inner/edge samples stop the entire faint shaft before a nearby opaque edge.
    for (let sample = 0; sample < 13; sample++) {
      if (sample === 0) localRay.set(0, 0, -1);
      else { const a = (sample - 1) % 6 / 6 * Math.PI * 2, radius = sample <= 6 ? .085 : .16; localRay.set(Math.cos(a) * Math.sin(radius), Math.sin(a) * Math.sin(radius), -Math.cos(radius)); }
      localRay.applyQuaternion(quaternion).normalize(); raycaster.set(origin, localRay); hits.length = 0;
      raycaster.intersectObjects(occluders, true, hits);
      for (const hit of hits) if (opaqueVisible(hit.object)) { length = Math.min(length, Math.max(.025, hit.distance - .03)); break; }
    }
    return length;
  }
  const rig: FlashlightRig = {
    group, lens, light,
    update(_dt: number, context: FlashlightContext) {
      if (disposed) return;
      group.visible = context.phase !== 'menu' && context.phase !== 'ending';
      if (context.phase === 'playing' || !initialized) {
        animationTime = context.time;
        const moving = context.walking && !context.reducedMotion;
        const sway = moving ? (context.sprinting ? .006 : .003) : 0, frequency = context.sprinting ? 12 : 8;
        const replacementAge = context.time - context.torch.replacedAt;
        const replace = context.torch.replacedAt > 0 && replacementAge >= 0 && replacementAge < .65 ? Math.sin(replacementAge / .65 * Math.PI) : 0;
        group.position.set(.285 + Math.sin(animationTime * frequency * .5) * sway, -.235 + Math.sin(animationTime * frequency) * sway - (context.crouching ? .018 : 0) - replace * .035, -.53 + replace * .015);
        group.rotation.set(0, 0, -.13 + Math.sin(animationTime * frequency * .5) * sway);
      }
      const toggleAge = animationTime - context.torch.toggledAt;
      const press = context.torch.toggledAt > 0 && toggleAge >= 0 && toggleAge < .22 ? Math.sin(toggleAge / .22 * Math.PI) : 0;
      thumb.rotation.x = -.04 * press; powerSwitch.position.y = .037 - .0018 * press;
      if (context.phase === 'playing' || !initialized) contactPose(context.occluders);
      const charge = Number.isFinite(context.torch.charge) ? THREE.MathUtils.clamp(context.torch.charge, 0, 1) : 0;
      const enabled = group.visible && context.torch.on && charge > 0;
      const power = enabled ? Math.pow(charge, .65) : 0;
      light.visible = enabled; light.intensity = 160 * power; emitter.emissiveIntensity = .9 * power;
      refreshPose();
      const length = enabled ? clipBeam(context.occluders) : 0;
      beam.visible = enabled && length > .08; beam.scale.setScalar(Math.max(.001, length));
      beamMaterial.uniforms.uLength.value = length; beamMaterial.uniforms.uPower.value = power; beamMaterial.uniforms.uTime.value = animationTime;
      initialized = true;
    },
    getLensPose() { refreshPose(); return { position: [origin.x, origin.y, origin.z], direction: [direction.x, direction.y, direction.z] }; },
    dispose() {
      if (disposed) return; disposed = true; light.visible = false; light.intensity = 0; group.removeFromParent();
      light.dispose(); for (const geometry of geometries) geometry.dispose(); for (const material of materials) material.dispose(); paint.dispose();
    },
  };
  scene.updateMatrixWorld(true);
  return rig;
}

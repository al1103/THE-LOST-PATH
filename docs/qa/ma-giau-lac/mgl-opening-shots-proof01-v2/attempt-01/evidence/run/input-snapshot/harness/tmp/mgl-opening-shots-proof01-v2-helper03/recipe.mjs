import { ProofUnsupported } from './clip.mjs';
import { sceneNodes, resolveUnique } from './bindings.mjs';

export const STATIC_RECIPES = Object.freeze({
  AF: Object.freeze({ position: [0, 1.6, 4.4], lookAt: [0, .055, 2.65], fov: 38, near: .035, far: 90, cueId: 'cs-text-01-opening-a', subtitle: '[An nghĩ] Mình lạc đường rồi.' }),
  BF: Object.freeze({ position: [.25, 1.6, 1.4], lookAt: [-1.35, .42, 1.08], fov: 44, near: .035, far: 90, cueId: 'cs-text-01-opening-b', subtitle: '[An nghĩ] Chẳng biết hỏi ai.' }),
  CF: Object.freeze({ position: [0, 1.6, 3.25], lookAt: [0, 2.85, -1.35], fov: 35, near: .035, far: 5.8, cueId: 'cs-text-01-a', subtitle: '[An nghĩ] Ai còn ở trong xóm thế này?' }),
});

export const EXACT_CASES = Object.freeze([
  { id: 'AF-4x3', recipe: 'AF', cssWidth: 960, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'AF-16x10', recipe: 'AF', cssWidth: 1152, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'AF-16x9', recipe: 'AF', cssWidth: 1280, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'BF-4x3', recipe: 'BF', cssWidth: 960, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'BF-16x10', recipe: 'BF', cssWidth: 1152, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'BF-16x9', recipe: 'BF', cssWidth: 1280, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'CF-4x3', recipe: 'CF', cssWidth: 960, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'CF-16x10', recipe: 'CF', cssWidth: 1152, cssHeight: 720, devicePixelRatio: 1 },
  { id: 'CF-16x9', recipe: 'CF', cssWidth: 1280, cssHeight: 720, devicePixelRatio: 1 },
]);

export const CAPTION_LAYOUT_ONLY = Object.freeze({ cueId: 'child-count-layout-fixture', text: '[Tiếng trẻ đếm ở cuối ngõ]', isAudioEvent: false });
export const INIT_POLICY = Object.freeze({ prepareCalls: 1, worldUpdateCalls: 1, rigUpdateCalls: 1, time: 0, dt: 0, reducedMotion: true, holdAfterInit: true, noAnimationDriver: true });

export function gateLightFormulaAtTimeZero() {
  return 9.5 + Math.sin(.4) * .45 + Math.sin(.4 * 1.7) * .22;
}

function number(value) {
  if (!Number.isFinite(value)) throw new ProofUnsupported('Non-finite HOLD value');
  return Object.is(value, -0) ? '-0' : value;
}
const vec = value => [number(value.x), number(value.y), number(value.z)];
const color = value => value ? [value.r, value.g, value.b].map(number) : null;
const matrix = value => value.elements.map(number);

export function assertInitMetadata({ world, rig, fpsCamera, playerPose, torch, state, counters }) {
  if (counters.prepareCalls !== 1 || counters.worldUpdateCalls !== 1 || counters.rigUpdateCalls !== 1) throw new ProofUnsupported('Init call counts differ from approved policy');
  if (state.phase !== 'playing' || state.doors['village-gate'].open !== false || state.doors['house-front'].open !== false
    || torch.on !== false || torch.charge !== 1 || torch.cells !== 0 || torch.toggledAt !== 0 || torch.replacedAt !== 0
    || fpsCamera.position.x !== 0 || fpsCamera.position.y !== 1.6 || fpsCamera.position.z !== 4.4
    || fpsCamera.rotation.x !== 0 || fpsCamera.rotation.y !== 0 || fpsCamera.rotation.z !== 0 || fpsCamera.fov !== 68
    || fpsCamera.near !== .035 || fpsCamera.far !== 90 || fpsCamera.zoom !== 1
    || !playerPose || playerPose.position?.length !== 3 || playerPose.position[0] !== 0 || playerPose.position[1] !== 1.6 || playerPose.position[2] !== 4.4
    || playerPose.yaw !== 0 || playerPose.pitch !== 0 || playerPose.crouching !== false) throw new ProofUnsupported('Not a fresh F-off spawn fixture');
  const beam = resolveUnique(world.scene, 'torch-dust-beam');
  if (!rig.group.visible || !rig.lens.visible || rig.light.visible || rig.light.intensity !== 0 || beam.visible) throw new ProofUnsupported('Rig was hidden/toggled instead of viewmodel-only F-off mask');
  const surfaces = sceneNodes(rig.group).filter(object => object.isMesh && object !== beam);
  if (!surfaces.length || surfaces.some(object => object.visible !== false)) throw new ProofUnsupported('Viewmodel surface mask incomplete');
  const gateLight = resolveUnique(world.scene, 'gate-lantern-glow');
  if (Math.abs(gateLight.intensity - gateLightFormulaAtTimeZero()) > 1e-12) throw new ProofUnsupported('Gate lamp is not the approved post-update time0 value');
  return { ...INIT_POLICY, gateBase: 9.5, phaseRadians: [.4, .68], actualGateIntensity: gateLight.intensity, expectedGateIntensity: gateLightFormulaAtTimeZero(), maskedSurfaceCount: surfaces.length, torch: { ...torch } };
}

export function createHoldObserver({ world, rig, fpsCamera, torch, state }) {
  const identities = new WeakMap(); let nextIdentity = 1;
  const identity = value => {
    if (value === null || value === undefined) return null;
    if (typeof value !== 'object' && typeof value !== 'function') return value;
    if (!identities.has(value)) identities.set(value, nextIdentity++);
    return identities.get(value);
  };
  const capture = () => {
    const nodes = sceneNodes(world.scene).map(object => ({
      ref: identity(object), uuid: object.uuid, name: object.name, parent: identity(object.parent), children: object.children.map(identity), visible: object.visible, layersMask: object.layers?.mask, renderOrder: object.renderOrder, castShadow: object.castShadow, receiveShadow: object.receiveShadow,
      position: vec(object.position), rotation: [number(object.rotation.x), number(object.rotation.y), number(object.rotation.z), object.rotation.order], quaternion: [object.quaternion.x, object.quaternion.y, object.quaternion.z, object.quaternion.w].map(number), scale: vec(object.scale), matrix: matrix(object.matrix), matrixWorld: matrix(object.matrixWorld),
      geometry: identity(object.geometry), material: Array.isArray(object.material) ? object.material.map(identity) : identity(object.material),
      materialState: (Array.isArray(object.material) ? object.material : object.material ? [object.material] : []).map(material => ({ ref: identity(material), type: material.type, visible: material.visible, side: material.side, transparent: material.transparent, opacity: number(material.opacity), depthWrite: material.depthWrite, depthTest: material.depthTest, color: color(material.color), emissive: color(material.emissive), emissiveIntensity: material.emissiveIntensity ?? null })),
      light: object.isLight ? { intensity: number(object.intensity), color: [object.color.r, object.color.g, object.color.b].map(number), groundColor: object.groundColor ? [object.groundColor.r, object.groundColor.g, object.groundColor.b].map(number) : null, distance: object.distance ?? null, decay: object.decay ?? null, angle: object.angle ?? null, penumbra: object.penumbra ?? null, target: identity(object.target) } : null,
    }));
    return {
      scene: identity(world.scene), overrideMaterial: identity(world.scene.overrideMaterial), nodes,
      collidersRef: identity(world.colliders), colliders: world.colliders.map(box => ({ ref: identity(box), minRef: identity(box.min), maxRef: identity(box.max), min: vec(box.min), max: vec(box.max) })),
      occludersRef: identity(world.occluders), occluders: world.occluders.map(identity),
      targetsRef: identity(world.targets), targets: world.targets.map(target => ({ ref: identity(target), id: target.id, object: identity(target.object), positionRef: identity(target.position), position: vec(target.position), reach: target.reach, actionsRef: identity(target.actions), actions: [...target.actions] })),
      fps: { ref: identity(fpsCamera), fov: number(fpsCamera.fov), near: number(fpsCamera.near), far: number(fpsCamera.far), zoom: number(fpsCamera.zoom) },
      rig: { group: identity(rig.group), lens: identity(rig.lens), light: identity(rig.light) }, torch: { ...torch }, state: JSON.parse(JSON.stringify(state)),
    };
  };
  return { capture, compare(before, after) { const equal = JSON.stringify(before) === JSON.stringify(after); return { equal, unsupportedOnDifference: !equal, noUpdatesPermitted: true }; } };
}

export function inspectFinalFrame(frame, camera, size, previousFrameSerial = 0) {
  if (!Number.isInteger(previousFrameSerial) || previousFrameSerial < 0 || size.devicePixelRatio !== 1
    || ![size.cssWidth, size.cssHeight].every(n => Number.isInteger(n) && n > 0) || !frame || frame.rowOrigin !== 'bottom-left' || frame.encoding !== 'canvas-rgba8-display-encoded'
    || frame.rgba?.constructor !== Uint8Array || frame.rgba.length !== frame.size.drawingWidth * frame.size.drawingHeight * 4
    || frame.size.cssWidth !== size.cssWidth || frame.size.cssHeight !== size.cssHeight || frame.size.pixelRatio !== 1
    || frame.size.drawingWidth !== size.cssWidth || frame.size.drawingHeight !== size.cssHeight
    || !Number.isInteger(frame.frameSerial) || frame.frameSerial <= previousFrameSerial
    || !['near', 'far', 'fov', 'aspect', 'zoom'].every(key => frame.camera[key] === camera[key])) throw new ProofUnsupported('Final-frame/readback metadata mismatch');
  return { frameSerial: frame.frameSerial, camera: { ...frame.camera }, size: { ...frame.size }, rowOrigin: frame.rowOrigin, encoding: frame.encoding, rgbaBytes: frame.rgba.length };
}

export function validateUiMetadata({ ready, skip, cue, captionCue, hiddenOtherPanels, canvasRect }) {
  const validRect = value => !!value && ['x', 'y', 'width', 'height'].every(key => Number.isFinite(value[key])) && value.width > 0 && value.height > 0;
  if (ready !== true || hiddenOtherPanels !== true || !validRect(canvasRect) || !validRect(skip) || !validRect(cue)
    || (captionCue && !validRect(captionCue)) || skip.width < 44 || skip.height < 44
    || skip.x < canvasRect.x || skip.y < canvasRect.y || skip.x + skip.width > canvasRect.x + canvasRect.width || skip.y + skip.height > canvasRect.y + canvasRect.height) throw new ProofUnsupported('Real presentation UI not ready in viewport');
  const inside = rect => rect.x >= canvasRect.x && rect.y >= canvasRect.y && rect.x + rect.width <= canvasRect.x + canvasRect.width && rect.y + rect.height <= canvasRect.y + canvasRect.height;
  const captionLarger = !!captionCue && (captionCue.width > cue.width || captionCue.height > cue.height);
  const cueInCanvas = inside(cue), captionInCanvas = !captionCue || inside(captionCue);
  return { captionLarger, cueInCanvas, captionInCanvas, verdict: captionLarger || !cueInCanvas || !captionInCanvas ? 'OPEN' : 'LAYOUT_DIAGNOSTIC_ONLY', captionIsLayoutFixtureNotAudioEvent: !!captionCue };
}

export function brightnessProxy(frame, cssBounds = null) {
  const { drawingWidth: width, drawingHeight: height, cssWidth, cssHeight } = frame.size;
  if (frame.rowOrigin !== 'bottom-left' || frame.encoding !== 'canvas-rgba8-display-encoded' || frame.rgba?.constructor !== Uint8Array
    || ![width, height, cssWidth, cssHeight].every(n => Number.isFinite(n) && n > 0)
    || !Number.isInteger(width) || !Number.isInteger(height) || frame.rgba.length !== width * height * 4) throw new ProofUnsupported('Invalid brightness frame');
  if (cssBounds && (cssBounds.length !== 4 || !cssBounds.every(Number.isFinite))) throw new ProofUnsupported('Invalid brightness bbox');
  const box = cssBounds ?? [0, 0, cssWidth, cssHeight];
  const left = Math.max(0, Math.floor(box[0] * width / cssWidth)), right = Math.min(width, Math.ceil(box[2] * width / cssWidth));
  const top = Math.max(0, Math.floor(box[1] * height / cssHeight)), bottom = Math.min(height, Math.ceil(box[3] * height / cssHeight));
  const histogram = Array(256).fill(0);let pixels = 0, minimum = Infinity, maximum = -Infinity;
  for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
    const offset = ((height - 1 - y) * width + x) * 4;
    const value = (.2126 * frame.rgba[offset] + .7152 * frame.rgba[offset + 1] + .0722 * frame.rgba[offset + 2]) / 255;
    histogram[Math.min(255, Math.floor(value * 255))]++; pixels++;minimum = Math.min(minimum, value);maximum = Math.max(maximum, value);
  }
  const percentile = q => {
    const target = Math.ceil(pixels * q);let total = 0;
    for (let bin = 0; bin < 256; bin++) { total += histogram[bin];if (total >= target) return bin / 255; }
    return null;
  };
  return { kind: 'display-encoded-Yprime-proxy', scope: cssBounds ? 'required-projected-bbox-including-background' : 'whole-final-canvas',
    cssBounds: box, drawingBounds: [left, top, right, bottom], pixels, insufficient: pixels === 0, histogram,
    p10: pixels ? percentile(.1) : null, p50: pixels ? percentile(.5) : null, p90: pixels ? percentile(.9) : null,
    minimum: pixels ? minimum : null, maximum: pixels ? maximum : null, noInkFiltering: true, photometricLuminance: false, artVerdict: null };
}

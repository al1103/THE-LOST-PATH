import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import * as api from './render-pipeline';
import { createGameRenderPipeline, type RenderSizeInput } from './render-pipeline';

interface RendererDouble {
  canvas: HTMLCanvasElement;
  autoClear: boolean;
  shadowMap: { enabled: boolean; type: number };
  outputColorSpace: string;
  toneMapping: number;
  toneMappingExposure: number;
  target: THREE.WebGLRenderTarget | null;
  face: number;
  mip: number;
  ratio: number;
  sizeCalls: number;
  disposed: number;
  setRenderTarget(target: THREE.WebGLRenderTarget | null, face?: number, mip?: number): void;
}
interface BeautyDouble { kind: 'beauty'; scene: THREE.Scene; camera: THREE.Camera }
interface InkDouble { kind: 'ink'; material: THREE.ShaderMaterial; uniforms: THREE.ShaderMaterial['uniforms']; disposed: number }
interface ComposerDouble {
  renderTarget1: THREE.WebGLRenderTarget;
  renderTarget2: THREE.WebGLRenderTarget;
  readBuffer: THREE.WebGLRenderTarget;
  writeBuffer: THREE.WebGLRenderTarget;
  passes: Array<BeautyDouble | InkDouble>;
  ratio: number;
  disposed: number;
  timerDisposed: number;
}
const h = vi.hoisted(() => ({
  renderers: [] as RendererDouble[], composers: [] as ComposerDouble[], inks: [] as InkDouble[],
  normalFrames: [] as Array<{ camera: THREE.Camera; override: THREE.Material | null; visibility: Record<string, boolean> }>,
  beautyFrames: [] as Array<{ camera: THREE.Camera; override: THREE.Material | null; visibility: Record<string, boolean>; near: number; far: number }>,
  depthReads: [] as unknown[], entries: [] as unknown[], events: [] as string[],
  rendererOptions: [] as unknown[], readbacks: [] as Array<{ x: number; y: number; width: number; height: number; format: number; type: number; bytes: Uint8Array }>,
  fail: '', failDispose: '', composeCount: 0, getContexts: 0, webgl2: true,
  contextLost: false, lostAfterRead: false, wrongDimensions: false, glError: 0, errorAfterRead: 0,
  bindings: new Map<number, unknown>(),
}));

vi.mock('three', async importOriginal => {
  const actual = await importOriginal<typeof import('three')>();
  class Renderer {
    canvas: HTMLCanvasElement;
    autoClear = true;
    shadowMap = { enabled: false, type: 0 };
    outputColorSpace = '';
    toneMapping = 0;
    toneMappingExposure = 0;
    target: THREE.WebGLRenderTarget | null = null;
    face = 0; mip = 0; ratio = 1; cssWidth = 300; cssHeight = 150; sizeCalls = 0; disposed = 0;
    constructor(options: { canvas: HTMLCanvasElement }) {
      h.rendererOptions.push(options);
      if (h.fail === 'renderer-constructor') throw new Error('renderer-constructor');
      this.canvas = options.canvas;
      h.renderers.push(this);
    }
    setPixelRatio(value: number) { this.ratio = value; this.setSize(this.cssWidth, this.cssHeight, false); }
    getPixelRatio() { return this.ratio; }
    setSize(width: number, height: number, _style: boolean) {
      this.sizeCalls++;
      if (h.fail === 'size') throw new Error('size');
      this.cssWidth = width; this.cssHeight = height;
      this.canvas.width = Math.floor(width * this.ratio); this.canvas.height = Math.floor(height * this.ratio);
    }
    getDrawingBufferSize(target: THREE.Vector2) { return target.set(this.canvas.width, this.canvas.height); }
    getRenderTarget() { return this.target; }
    getActiveCubeFace() { return this.face; }
    getActiveMipmapLevel() { return this.mip; }
    setRenderTarget(target: THREE.WebGLRenderTarget | null, face = 0, mip = 0) {
      this.target = target; this.face = face; this.mip = mip;
      h.events.push(target === null ? 'target-default' : 'target-offscreen');
    }
    clear() { h.events.push('normal-clear'); if (h.fail === 'clear') throw new Error('clear'); }
    render(scene: THREE.Scene, camera: THREE.Camera) {
      const visibility: Record<string, boolean> = {};
      scene.traverse(object => { if (object.name) visibility[object.name] = object.visible; });
      h.normalFrames.push({ camera, override: scene.overrideMaterial, visibility });
      h.events.push('normal-render');
      if (h.fail === 'normal') throw new Error('normal');
    }
    getContext() {
      h.getContexts++;
      const renderer = this;
      const gl = {
        NO_ERROR: 0, FRAMEBUFFER_BINDING: 0x8ca6, RGBA: 0x1908, UNSIGNED_BYTE: 0x1401,
        get drawingBufferWidth() { return renderer.canvas.width + (h.wrongDimensions ? 1 : 0); },
        get drawingBufferHeight() { return renderer.canvas.height; },
        isContextLost: () => h.contextLost,
        getError() { const error = h.glError; h.glError = 0; return error; },
        getParameter(parameter: number) { return h.bindings.has(parameter) ? h.bindings.get(parameter) : null; },
        readPixels(x: number, y: number, width: number, height: number, format: number, type: number, bytes: Uint8Array) {
          h.events.push('read-pixels');
          if (h.fail === 'pixels') throw new Error('pixels');
          h.readbacks.push({ x, y, width, height, format, type, bytes });
          bytes.fill(h.composeCount);
          h.glError = h.errorAfterRead;
          if (h.lostAfterRead) h.contextLost = true;
        },
      };
      return h.webgl2 ? Object.assign(gl, { READ_FRAMEBUFFER_BINDING: 0x8caa, DRAW_FRAMEBUFFER_BINDING: 0x8ca6, PIXEL_PACK_BUFFER_BINDING: 0x88ed }) : gl;
    }
    dispose() { this.disposed++; h.events.push('renderer-dispose'); if (h.failDispose === 'renderer') throw new Error('renderer-dispose'); }
  }
  return { ...actual, WebGLRenderer: Renderer };
});
vi.mock('three/examples/jsm/postprocessing/RenderPass.js', () => ({
  RenderPass: class {
    kind = 'beauty' as const;
    constructor(public scene: THREE.Scene, public camera: THREE.Camera) {}
  },
}));
vi.mock('three/examples/jsm/postprocessing/ShaderPass.js', () => ({
  ShaderPass: class {
    kind = 'ink' as const;
    uniforms: THREE.ShaderMaterial['uniforms'];
    disposed = 0;
    constructor(public material: THREE.ShaderMaterial) {
      if (h.fail === 'shader-constructor') throw new Error('shader-constructor');
      this.uniforms = material.uniforms; h.inks.push(this);
    }
    dispose() {
      this.disposed++; h.events.push('ink-dispose'); this.material.dispose();
      if (h.failDispose === 'ink') throw new Error('ink-dispose');
    }
  },
}));
vi.mock('three/examples/jsm/postprocessing/EffectComposer.js', () => ({
  EffectComposer: class {
    renderTarget1: THREE.WebGLRenderTarget;
    renderTarget2: THREE.WebGLRenderTarget;
    readBuffer: THREE.WebGLRenderTarget;
    writeBuffer: THREE.WebGLRenderTarget;
    passes: Array<BeautyDouble | InkDouble> = [];
    ratio = 1; disposed = 0; timerDisposed = 0;
    timer = { dispose: () => { this.timerDisposed++; h.events.push('timer-dispose'); } };
    constructor(public renderer: RendererDouble, target: THREE.WebGLRenderTarget) {
      if (h.fail === 'composer-constructor') throw new Error('composer-constructor');
      this.renderTarget1 = target; this.renderTarget2 = target.clone();
      this.readBuffer = this.renderTarget2; this.writeBuffer = this.renderTarget1;
      h.composers.push(this);
    }
    setPixelRatio(ratio: number) { this.ratio = ratio; }
    setSize(width: number, height: number) {
      this.renderTarget1.setSize(width * this.ratio, height * this.ratio);
      this.renderTarget2.setSize(width * this.ratio, height * this.ratio);
    }
    addPass(pass: BeautyDouble | InkDouble) { this.passes.push(pass); }
    render() {
      h.events.push('compose'); h.composeCount++; h.entries.push(this.renderer.target);
      const beauty = this.passes.find((pass): pass is BeautyDouble => pass.kind === 'beauty');
      const ink = this.passes.find((pass): pass is InkDouble => pass.kind === 'ink');
      if (!beauty || !ink) throw new Error('Missing mock pass');
      const visibility: Record<string, boolean> = {};
      beauty.scene.traverse(object => { if (object.name) visibility[object.name] = object.visible; });
      h.beautyFrames.push({ camera: beauty.camera, override: beauty.scene.overrideMaterial, visibility,
        near: ink.uniforms.uCameraNear.value, far: ink.uniforms.uCameraFar.value });
      h.depthReads.push(ink.uniforms.tDepth.value);
      const previousAutoClear = this.renderer.autoClear;
      this.renderer.autoClear = false;
      if (h.fail === 'compose') { this.renderer.setRenderTarget(this.readBuffer); throw new Error('compose'); }
      this.renderer.setRenderTarget(null);
      this.renderer.autoClear = previousAutoClear;
      [this.readBuffer, this.writeBuffer] = [this.writeBuffer, this.readBuffer];
    }
    dispose() {
      this.disposed++; h.events.push('composer-dispose');
      this.renderTarget1.dispose(); this.renderTarget2.dispose();
      if (h.failDispose === 'composer') throw new Error('composer-dispose');
    }
  },
}));

beforeEach(() => {
  h.renderers.length = 0; h.composers.length = 0; h.inks.length = 0;
  h.normalFrames.length = 0; h.beautyFrames.length = 0; h.depthReads.length = 0; h.entries.length = 0;
  h.events.length = 0; h.rendererOptions.length = 0; h.readbacks.length = 0;
  h.fail = ''; h.failDispose = ''; h.composeCount = 0; h.getContexts = 0;
  h.webgl2 = true; h.contextLost = false; h.lostAfterRead = false; h.wrongDimensions = false;
  h.glError = 0; h.errorAfterRead = 0; h.bindings.clear();
});
function fixture(size: RenderSizeInput = { cssWidth: 8, cssHeight: 6, devicePixelRatio: 1 }) {
  const canvas = { width: 300, height: 150 } as HTMLCanvasElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 1, .035, 90);
  const pipeline = createGameRenderPipeline({ canvas, scene, camera, size });
  return { canvas, scene, camera, pipeline, renderer: h.renderers[0]!, composer: h.composers[0]!, ink: h.inks[0]! };
}
function named(name: string, visible = true, excluded = false) {
  const object = new THREE.Object3D(); object.name = name; object.visible = visible;
  if (excluded) object.userData.outlineParameters = { visible: false };
  return object;
}

describe('renderer factory mocked orchestration, not GPU or visual acceptance', () => {
  it('exports only the factory and preserves renderer settings and exact shader bytes', () => {
    expect(Object.keys(api)).toEqual(['createGameRenderPipeline']);
    const f = fixture();
    expect(h.rendererOptions).toEqual([{ canvas: f.canvas, antialias: true, powerPreference: 'high-performance' }]);
    expect(f.renderer.shadowMap).toEqual({ enabled: true, type: THREE.PCFShadowMap });
    expect(f.renderer.outputColorSpace).toBe(THREE.SRGBColorSpace);
    expect(f.renderer.toneMapping).toBe(THREE.NoToneMapping); expect(f.renderer.toneMappingExposure).toBe(1);
    expect(createHash('sha256').update(f.ink.material.vertexShader).digest('hex')).toBe('2bbf6fe9fef1965761313500169025067f64bba49ed865500f1946251e4a867d');
    expect(createHash('sha256').update(f.ink.material.fragmentShader).digest('hex')).toBe('9f825aab59d772bd7f2e3c4f502881b18bcdfb5b3c778a9917f259c73883a17a');
    expect([f.ink.uniforms.uOutlineThickness.value, f.ink.uniforms.uNormalThreshold.value, f.ink.uniforms.uDepthThreshold.value]).toEqual([2.6, .3, .012]);
    expect(f.composer.renderTarget1.texture.type).toBe(THREE.HalfFloatType);
    expect(f.composer.renderTarget1.texture.minFilter).toBe(THREE.LinearFilter);
    expect(f.composer.renderTarget1.depthTexture?.type).toBe(THREE.UnsignedIntType);
    expect(f.composer.renderTarget1.depthTexture?.minFilter).toBe(THREE.NearestFilter);
    expect(f.composer.renderTarget1.depthTexture?.magFilter).toBe(THREE.NearestFilter);
    expect(f.composer.renderTarget1.texture.magFilter).toBe(THREE.LinearFilter);
    expect(f.ink.uniforms.tNormal.value.minFilter).toBe(THREE.NearestFilter);
    expect(f.ink.uniforms.tNormal.value.magFilter).toBe(THREE.NearestFilter);
    f.pipeline.dispose();
  });
  it('routes each selected perspective camera to normal and beauty and refreshes depth uniforms', () => {
    const f = fixture();
    for (const [fov, far] of [[68, 90], [42, 90], [46, 90], [44, 4.8], [35, 5.8], [68, 90]]) {
      const camera = new THREE.PerspectiveCamera(fov, 1, .035, far); camera.position.set(1, 2, 3); camera.rotation.set(.1, .2, 0);
      const pose = [...camera.position.toArray(), ...camera.quaternion.toArray(), camera.near, camera.far, camera.fov, camera.zoom];
      f.pipeline.render(camera);
      expect(h.normalFrames.at(-1)?.camera).toBe(camera); expect(h.beautyFrames.at(-1)?.camera).toBe(camera);
      expect(h.beautyFrames.at(-1)).toMatchObject({ near: .035, far });
      expect([...camera.position.toArray(), ...camera.quaternion.toArray(), camera.near, camera.far, camera.fov, camera.zoom]).toEqual(pose);
      expect(camera.aspect).toBe(8 / 6);
      const projection = camera.projectionMatrix.clone(); camera.updateProjectionMatrix(); expect(camera.projectionMatrix).toEqual(projection);
    }
    f.pipeline.dispose();
  });
  it('uses current composer depth each frame across swaps and skips diagnostic work by default', () => {
    const f = fixture(); const first = f.composer.readBuffer.depthTexture, second = f.composer.writeBuffer.depthTexture;
    f.pipeline.render(f.camera); f.pipeline.render(f.camera); f.pipeline.render(f.camera);
    expect(h.depthReads).toEqual([first, second, first]); expect(first === second).toBe(false);
    expect(h.normalFrames).toHaveLength(3); expect(h.beautyFrames).toHaveLength(3);
    expect(h.entries).toEqual([null, null, null]); expect(h.getContexts).toBe(0); expect(h.readbacks).toHaveLength(0);
    f.pipeline.dispose();
  });
  it.each([[960, 720, 1], [1152, 720, 2], [1280, 720, 1], [1280.5, 720.25, 1.25]])('resizes physical targets and both depth images at %sx%s DPR%s', (width, height, dpr) => {
    const f = fixture(), ratio = Math.min(dpr, 1.5);
    const result = f.pipeline.resize({ cssWidth: width, cssHeight: height, devicePixelRatio: dpr });
    expect(result).toEqual({ cssWidth: width, cssHeight: height, pixelRatio: ratio, drawingWidth: Math.floor(width * ratio), drawingHeight: Math.floor(height * ratio) });
    expect(f.camera.aspect).toBe(width / height); expect(f.composer.ratio).toBe(1);
    for (const target of [f.composer.renderTarget1, f.composer.renderTarget2]) {
      expect([target.width, target.height]).toEqual([result.drawingWidth, result.drawingHeight]);
      expect([target.depthTexture?.image.width, target.depthTexture?.image.height]).toEqual([result.drawingWidth, result.drawingHeight]);
    }
    expect(f.ink.uniforms.uTexelSize.value.toArray()).toEqual([1 / result.drawingWidth, 1 / result.drawingHeight]);
    expect([f.ink.uniforms.tNormal.value.image.width, f.ink.uniforms.tNormal.value.image.height]).toEqual([result.drawingWidth, result.drawingHeight]);
    f.pipeline.dispose();
  });
  it.each(['cssWidth', 'cssHeight', 'devicePixelRatio'] as const)('rejects invalid %s before resize mutation', field => {
    const f = fixture(), calls = f.renderer.sizeCalls;
    for (const value of [0, -1, NaN, Infinity]) expect(() => f.pipeline.resize({ cssWidth: 8, cssHeight: 6, devicePixelRatio: 1, [field]: value })).toThrow(RangeError);
    expect(f.renderer.sizeCalls).toBe(calls); expect(() => f.pipeline.render(f.camera)).not.toThrow(); f.pipeline.dispose();
  });
  it('updates the last selected camera immediately on resize and leaves earlier camera poses untouched', () => {
    const f = fixture(), next = new THREE.PerspectiveCamera(42, 1, .035, 90);
    f.pipeline.render(next); f.pipeline.resize({ cssWidth: 16, cssHeight: 9, devicePixelRatio: 1 });
    expect(next.aspect).toBe(16 / 9); expect(f.camera.aspect).toBe(8 / 6); f.pipeline.dispose();
  });
  it('restores normal exclusions and the exact preexisting override before beauty', () => {
    const f = fixture(), override = new THREE.MeshBasicMaterial(); f.scene.overrideMaterial = override;
    const included = named('included'), excluded = named('excluded', true, true), hidden = named('hidden', false, true), nested = named('nested', true, true);
    excluded.add(nested); f.scene.add(included, excluded, hidden); f.pipeline.render(f.camera);
    expect(h.normalFrames[0]?.visibility).toEqual({ included: true, excluded: false, nested: false, hidden: false });
    expect(h.normalFrames[0]?.override).toBeInstanceOf(THREE.MeshNormalMaterial);
    expect(h.beautyFrames[0]?.override).toBe(override);
    expect(h.beautyFrames[0]?.visibility).toEqual({ included: true, excluded: true, nested: true, hidden: false });
    expect(f.scene.overrideMaterial).toBe(override); f.pipeline.dispose(); override.dispose();
  });
  it.each(['clear', 'normal', 'compose', 'pixels'])('restores owned render state after %s throws and poisons the instance', stage => {
    const f = fixture(), override = new THREE.MeshBasicMaterial(), excluded = named('excluded', true, true);
    const borrowedTarget = new THREE.WebGLRenderTarget(2, 2); f.scene.overrideMaterial = override; f.scene.add(excluded);
    f.renderer.setRenderTarget(borrowedTarget, 2, 1); f.renderer.autoClear = false; h.fail = stage;
    expect(() => f.pipeline.render(f.camera, { readback: true })).toThrow();
    expect(f.scene.overrideMaterial).toBe(override); expect(excluded.visible).toBe(true);
    expect(f.renderer.target).toBe(borrowedTarget); expect([f.renderer.face, f.renderer.mip, f.renderer.autoClear]).toEqual([2, 1, false]);
    expect(() => f.pipeline.render(f.camera)).toThrow('unavailable');
    expect(() => f.pipeline.resize({ cssWidth: 8, cssHeight: 6, devicePixelRatio: 1 })).toThrow('unavailable');
    if (stage === 'clear' || stage === 'normal') expect(h.beautyFrames).toHaveLength(0);
    expect(h.readbacks).toHaveLength(0); f.pipeline.dispose(); borrowedTarget.dispose(); override.dispose();
  });
  it.each([true, false])('returns fresh mock diagnostic RGBA and metadata for WebGL2=%s without claiming a GPU frame', webgl2 => {
    h.webgl2 = webgl2; const f = fixture(); f.pipeline.render(f.camera);
    const first = f.pipeline.render(f.camera, { readback: true }), second = f.pipeline.render(f.camera, { readback: true });
    expect(first?.frameSerial).toBe(2); expect(second?.frameSerial).toBe(3);
    expect(first?.rowOrigin).toBe('bottom-left'); expect(first?.encoding).toBe('canvas-rgba8-display-encoded');
    expect(first?.camera).toEqual({ near: .035, far: 90, fov: 68, aspect: 8 / 6, zoom: 1 });
    expect(first?.rgba).toHaveLength(8 * 6 * 4); expect(first?.rgba[0]).toBe(2); expect(second?.rgba[0]).toBe(3);
    expect(first?.rgba === second?.rgba).toBe(false); expect(first?.size === second?.size).toBe(false); expect(first?.camera === second?.camera).toBe(false);
    first?.rgba.fill(99); expect(second?.rgba[0]).toBe(3);
    expect(h.events.indexOf('compose')).toBeLessThan(h.events.indexOf('read-pixels'));
    expect(h.readbacks[0]).toMatchObject({ x: 0, y: 0, width: 8, height: 6, format: 0x1908, type: 0x1401 }); f.pipeline.dispose();
  });
  it.each([0x8caa, 0x8ca6, 0x88ed])('rejects non-default WebGL2 binding %s and does not read another framebuffer', binding => {
    const f = fixture(); h.bindings.set(binding, {});
    expect(() => f.pipeline.render(f.camera, { readback: true })).toThrow('readback source');
    expect(h.readbacks).toHaveLength(0); expect(() => f.pipeline.render(f.camera)).toThrow('unavailable'); f.pipeline.dispose();
  });
  it('rejects a non-default WebGL1 framebuffer', () => {
    h.webgl2 = false; const f = fixture(); h.bindings.set(0x8ca6, {});
    expect(() => f.pipeline.render(f.camera, { readback: true })).toThrow('readback source'); expect(h.readbacks).toHaveLength(0); f.pipeline.dispose();
  });
  it.each(['lost', 'dimensions', 'pre-error', 'post-error', 'post-lost'])('rejects %s instead of fabricating readback success', failure => {
    const f = fixture();
    if (failure === 'lost') h.contextLost = true;
    if (failure === 'dimensions') h.wrongDimensions = true;
    if (failure === 'pre-error') h.glError = 0x0502;
    if (failure === 'post-error') h.errorAfterRead = 0x0502;
    if (failure === 'post-lost') h.lostAfterRead = true;
    expect(() => f.pipeline.render(f.camera, { readback: true })).toThrow();
    expect(() => f.pipeline.render(f.camera)).toThrow('unavailable'); f.pipeline.dispose();
  });
  it('does not reject an actual all-zero mock result solely because pixels are dark', () => {
    const f = fixture(); h.composeCount = -1;
    expect(f.pipeline.render(f.camera, { readback: true })?.rgba.every(value => value === 0)).toBe(true); f.pipeline.dispose();
  });
  it('poisons the instance if a native resize operation fails', () => {
    const f = fixture(); h.fail = 'size';
    expect(() => f.pipeline.resize({ cssWidth: 10, cssHeight: 10, devicePixelRatio: 1 })).toThrow('size');
    expect(() => f.pipeline.render(f.camera)).toThrow('unavailable'); f.pipeline.dispose();
  });
  it('disposes owned resources once via their owners and never traverses borrowed scene resources', () => {
    const f = fixture(), geometry = new THREE.BoxGeometry(), material = new THREE.MeshBasicMaterial();
    const geometryDispose = vi.spyOn(geometry, 'dispose'), materialDispose = vi.spyOn(material, 'dispose');
    f.scene.add(new THREE.Mesh(geometry, material)); f.pipeline.render(f.camera);
    const normalDispose = vi.spyOn(h.normalFrames[0]!.override!, 'dispose');
    const inkDispose = vi.spyOn(f.ink.material, 'dispose');
    const depths = [f.composer.renderTarget1.depthTexture!, f.composer.renderTarget2.depthTexture!];
    const depthDisposes = depths.map(depth => vi.spyOn(depth, 'dispose'));
    f.pipeline.dispose(); f.pipeline.dispose();
    expect([f.renderer.disposed, f.composer.disposed, f.composer.timerDisposed, f.ink.disposed]).toEqual([1, 1, 1, 1]);
    expect(normalDispose).toHaveBeenCalledTimes(1); expect(inkDispose).toHaveBeenCalledTimes(1);
    for (const spy of depthDisposes) expect(spy).toHaveBeenCalledTimes(1);
    expect(geometryDispose).not.toHaveBeenCalled(); expect(materialDispose).not.toHaveBeenCalled();
    expect(() => f.pipeline.render(f.camera)).toThrow('unavailable'); expect(() => f.pipeline.resize({ cssWidth: 8, cssHeight: 6, devicePixelRatio: 1 })).toThrow('unavailable');
    geometry.dispose(); material.dispose();
  });
  it.each(['ink', 'composer', 'renderer'])('attempts remaining cleanup after %s disposer throws and stays disposed', which => {
    const f = fixture(); h.failDispose = which; expect(() => f.pipeline.dispose()).toThrow();
    expect([f.renderer.disposed, f.composer.disposed, f.composer.timerDisposed, f.ink.disposed]).toEqual([1, 1, 1, 1]);
    expect(() => f.pipeline.dispose()).not.toThrow(); expect(() => f.pipeline.render(f.camera)).toThrow('unavailable');
  });
  it.each(['renderer-constructor', 'size', 'composer-constructor', 'shader-constructor'])('cleans returned owned handles after %s init failure', stage => {
    const targets = vi.spyOn(THREE.WebGLRenderTarget.prototype, 'dispose');
    const depths = vi.spyOn(THREE.DepthTexture.prototype, 'dispose');
    const normals = vi.spyOn(THREE.MeshNormalMaterial.prototype, 'dispose');
    const inkMaterials = vi.spyOn(THREE.ShaderMaterial.prototype, 'dispose');
    h.fail = stage; expect(() => fixture()).toThrow(stage);
    if (h.renderers.length) expect(h.renderers[0]?.disposed).toBe(1);
    if (h.composers.length) { expect(h.composers[0]?.disposed).toBe(1); expect(h.composers[0]?.timerDisposed).toBe(1); }
    expect(targets).toHaveBeenCalledTimes(stage === 'shader-constructor' ? 3 : stage === 'composer-constructor' ? 2 : 0);
    expect(depths).toHaveBeenCalledTimes(stage === 'shader-constructor' ? 2 : stage === 'composer-constructor' ? 1 : 0);
    expect(normals).toHaveBeenCalledTimes(stage === 'composer-constructor' || stage === 'shader-constructor' ? 1 : 0);
    expect(inkMaterials).toHaveBeenCalledTimes(stage === 'shader-constructor' ? 1 : 0);
  });
  it.each([['near', -1], ['far', .001], ['fov', 180], ['zoom', 0]] as const)('rejects invalid camera %s and does not render a partial frame', (field, value) => {
    const f = fixture(); f.camera[field] = value;
    expect(() => f.pipeline.render(f.camera)).toThrow(RangeError); expect(h.normalFrames).toHaveLength(0);
    expect(() => f.pipeline.render(new THREE.PerspectiveCamera(68, 1, .035, 90))).toThrow('unavailable'); f.pipeline.dispose();
  });
  it('validates invalid initialization inputs before allocating a renderer', () => {
    expect(() => fixture({ cssWidth: 0, cssHeight: 6, devicePixelRatio: 1 })).toThrow(RangeError);
    expect(h.renderers).toHaveLength(0);
  });
});

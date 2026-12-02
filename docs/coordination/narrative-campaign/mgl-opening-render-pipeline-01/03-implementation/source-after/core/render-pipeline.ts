import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export interface RenderSizeInput {
  readonly cssWidth: number;
  readonly cssHeight: number;
  readonly devicePixelRatio: number;
}

export interface GameFrameSize {
  readonly cssWidth: number;
  readonly cssHeight: number;
  readonly pixelRatio: number;
  readonly drawingWidth: number;
  readonly drawingHeight: number;
}

export interface FinalGameFrame {
  readonly frameSerial: number;
  readonly size: GameFrameSize;
  readonly rgba: Uint8Array;
  readonly rowOrigin: 'bottom-left';
  readonly encoding: 'canvas-rgba8-display-encoded';
  readonly camera: Readonly<{ near: number; far: number; fov: number; aspect: number; zoom: number }>;
}

export interface GameRenderPipeline {
  resize(size: RenderSizeInput): GameFrameSize;
  render(camera: THREE.PerspectiveCamera, options?: Readonly<{ readback?: boolean }>): FinalGameFrame | undefined;
  dispose(): void;
}

function validateSize(size: RenderSizeInput): void {
  if (!Number.isFinite(size.cssWidth) || size.cssWidth <= 0
    || !Number.isFinite(size.cssHeight) || size.cssHeight <= 0
    || !Number.isFinite(size.devicePixelRatio) || size.devicePixelRatio <= 0) {
    throw new RangeError('Invalid render size');
  }
}

function validateCamera(camera: THREE.PerspectiveCamera): void {
  if (!camera.isPerspectiveCamera || !Number.isFinite(camera.near) || camera.near <= 0
    || !Number.isFinite(camera.far) || camera.far <= camera.near
    || !Number.isFinite(camera.fov) || camera.fov <= 0 || camera.fov >= 180
    || !Number.isFinite(camera.zoom) || camera.zoom <= 0) {
    throw new RangeError('Invalid render camera');
  }
}

export function createGameRenderPipeline(options: Readonly<{
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  size: RenderSizeInput;
}>): GameRenderPipeline {
  validateSize(options.size);
  validateCamera(options.camera);
  const { scene, canvas } = options;
  let renderer: THREE.WebGLRenderer | undefined;
  let beautyDepth: THREE.DepthTexture | undefined;
  let beautyTarget: THREE.WebGLRenderTarget | undefined;
  let normalTarget: THREE.WebGLRenderTarget | undefined;
  let normalMaterial: THREE.MeshNormalMaterial | undefined;
  let composer: EffectComposer | undefined;
  let inkMaterial: THREE.ShaderMaterial | undefined;
  let inkSepiaPass: ShaderPass | undefined;
  const beautyDepths: THREE.DepthTexture[] = [];
  let disposed = false, faulted = false, frameSerial = 0;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    let failed = false, firstError: unknown;
    const attempt = (release: () => void) => {
      try { release(); } catch (error) { if (!failed) { failed = true; firstError = error; } }
    };
    if (inkSepiaPass) attempt(() => inkSepiaPass!.dispose());
    else if (inkMaterial) attempt(() => inkMaterial!.dispose());
    if (composer) {
      attempt(() => composer!.dispose());
      attempt(() => composer!.timer.dispose());
    } else if (beautyTarget) attempt(() => beautyTarget!.dispose());
    const depths = new Set(beautyDepths);
    if (beautyDepth) depths.add(beautyDepth);
    for (const depth of depths) attempt(() => depth.dispose());
    if (normalTarget) attempt(() => normalTarget!.dispose());
    if (normalMaterial) attempt(() => normalMaterial!.dispose());
    if (renderer) attempt(() => renderer!.dispose());
    if (failed) throw firstError;
  };
  const assertActive = () => {
    if (disposed || faulted) throw new Error('Render pipeline is unavailable');
  };

  try {
    const r = renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(options.size.devicePixelRatio, 1.5));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.toneMappingExposure = 1;
    r.setSize(options.size.cssWidth, options.size.cssHeight, false);
    const drawingSize = new THREE.Vector2();
    r.getDrawingBufferSize(drawingSize);
    const initialW = Math.max(1, drawingSize.x), initialH = Math.max(1, drawingSize.y);
    beautyDepth = new THREE.DepthTexture(initialW, initialH, THREE.UnsignedIntType);
    beautyDepth.minFilter = THREE.NearestFilter;
    beautyDepth.magFilter = THREE.NearestFilter;
    beautyTarget = new THREE.WebGLRenderTarget(initialW, initialH, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthTexture: beautyDepth,
    });
    const normals = normalTarget = new THREE.WebGLRenderTarget(initialW, initialH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    const material = normalMaterial = new THREE.MeshNormalMaterial();
    const post = composer = new EffectComposer(r, beautyTarget);
    const firstDepth = post.renderTarget1.depthTexture, secondDepth = post.renderTarget2.depthTexture;
    if (!firstDepth || !secondDepth) throw new Error('Render depth textures are unavailable');
    beautyDepths.push(firstDepth, secondDepth);
    post.setPixelRatio(1);
    post.setSize(initialW, initialH);
    let currentCamera = options.camera;
    const beautyPass = new RenderPass(scene, currentCamera);
    post.addPass(beautyPass);
    inkMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tNormal: { value: normals.texture },
        tDepth: { value: post.readBuffer.depthTexture },
        uTexelSize: { value: new THREE.Vector2(1 / initialW, 1 / initialH) },
        uCameraNear: { value: currentCamera.near },
        uCameraFar: { value: currentCamera.far },
        uOutlineThickness: { value: 2.6 },
        uNormalThreshold: { value: 0.3 },
        uDepthThreshold: { value: 0.012 },
      },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tNormal;
      uniform sampler2D tDepth;
      uniform vec2 uTexelSize;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uOutlineThickness;
      uniform float uNormalThreshold;
      uniform float uDepthThreshold;
      varying vec2 vUv;

      float readLinearDepth(vec2 uv) {
        float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
        return (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - z * (uCameraFar - uCameraNear));
      }

      void main() {
        vec4 beauty = texture2D(tDiffuse, vUv);
        vec2 stepUv = uTexelSize * uOutlineThickness;

        vec3 nC = texture2D(tNormal, vUv).xyz * 2.0 - 1.0;
        vec3 nL = texture2D(tNormal, vUv - vec2(stepUv.x, 0.0)).xyz * 2.0 - 1.0;
        vec3 nR = texture2D(tNormal, vUv + vec2(stepUv.x, 0.0)).xyz * 2.0 - 1.0;
        vec3 nD = texture2D(tNormal, vUv - vec2(0.0, stepUv.y)).xyz * 2.0 - 1.0;
        vec3 nU = texture2D(tNormal, vUv + vec2(0.0, stepUv.y)).xyz * 2.0 - 1.0;
        float normalDiff = max(
          max(length(nR - nL), length(nU - nD)) * 0.5,
          max(max(length(nC - nL), length(nC - nR)), max(length(nC - nD), length(nC - nU)))
        );

        float dC = readLinearDepth(vUv);
        float dL = readLinearDepth(vUv - vec2(stepUv.x, 0.0));
        float dR = readLinearDepth(vUv + vec2(stepUv.x, 0.0));
        float dD = readLinearDepth(vUv - vec2(0.0, stepUv.y));
        float dU = readLinearDepth(vUv + vec2(0.0, stepUv.y));
        float depthDiff = max(
          max(abs(dC - dL), abs(dC - dR)),
          max(abs(dC - dD), abs(dC - dU))
        ) / max(dC, 0.35);

        float edge = step(uNormalThreshold, normalDiff) + step(uDepthThreshold, depthDiff);
        edge = clamp(edge, 0.0, 1.0);

        vec3 col = max(beauty.rgb, vec3(0.0));
        col = col / (vec3(1.0) + col * 0.75);
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        vec3 desat = mix(col, vec3(luma), 0.30);
        vec3 sepiaTone = desat * vec3(1.08, 0.96, 0.80);
        vec3 graded = mix(desat * 0.92, sepiaTone, smoothstep(0.03, 0.55, luma));

        vec2 centered = vUv - 0.5;
        float vignette = smoothstep(0.95, 0.25, dot(centered, centered) * 1.25);
        graded *= mix(0.65, 1.0, vignette);

        float gradedLuma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
        float celLuma = 0.0012;
        celLuma = mix(celLuma, 0.032, step(0.009, gradedLuma));
        celLuma = mix(celLuma, 0.16, step(0.075, gradedLuma));
        celLuma = mix(celLuma, 0.48, step(0.27, gradedLuma));
        vec3 celChroma = mix(
          vec3(1.17, 0.98, 0.73),
          clamp(graded / max(gradedLuma, 0.00001), vec3(0.45), vec3(1.65)),
          0.30
        );
        celChroma /= dot(celChroma, vec3(0.2126, 0.7152, 0.0722));
        graded = celChroma * celLuma;

        vec3 srgb = pow(clamp(graded, 0.0, 1.0), vec3(1.0 / 2.2));
        gl_FragColor = vec4(mix(srgb, vec3(0.0), edge), 1.0);
      }
    `,
    });
    const ink = inkSepiaPass = new ShaderPass(inkMaterial);
    post.addPass(ink);
    let size: GameFrameSize = {
      cssWidth: options.size.cssWidth, cssHeight: options.size.cssHeight,
      pixelRatio: r.getPixelRatio(), drawingWidth: drawingSize.x, drawingHeight: drawingSize.y,
    };
    const updateCamera = (camera: THREE.PerspectiveCamera) => {
      camera.aspect = size.cssWidth / size.cssHeight;
      camera.updateProjectionMatrix();
    };
    updateCamera(currentCamera);

    const resize = (input: RenderSizeInput): GameFrameSize => {
      assertActive();
      validateSize(input);
      try {
        const pixelRatio = Math.min(input.devicePixelRatio, 1.5);
        if (r.getPixelRatio() !== pixelRatio) r.setPixelRatio(pixelRatio);
        r.setSize(input.cssWidth, input.cssHeight, false);
        r.getDrawingBufferSize(drawingSize);
        const w = Math.max(1, drawingSize.x), h = Math.max(1, drawingSize.y);
        post.setSize(w, h);
        for (const depth of beautyDepths) {
          if (depth.image.width !== w || depth.image.height !== h) {
            depth.image.width = w;
            depth.image.height = h;
            depth.needsUpdate = true;
          }
        }
        normals.setSize(w, h);
        ink.uniforms.uTexelSize.value.set(1 / w, 1 / h);
        size = { cssWidth: input.cssWidth, cssHeight: input.cssHeight, pixelRatio,
          drawingWidth: drawingSize.x, drawingHeight: drawingSize.y };
        updateCamera(currentCamera);
        return { ...size };
      } catch (error) { faulted = true; throw error; }
    };

    const readFinalFrame = (camera: THREE.PerspectiveCamera): FinalGameFrame => {
      const gl = r.getContext();
      const { drawingWidth: w, drawingHeight: h } = size;
      if (r.getRenderTarget() !== null || gl.isContextLost() || w <= 0 || h <= 0
        || gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h
        || gl.getError() !== gl.NO_ERROR) throw new Error('Final canvas is unavailable');
      if ('READ_FRAMEBUFFER_BINDING' in gl && 'DRAW_FRAMEBUFFER_BINDING' in gl) {
        const gl2 = gl as WebGL2RenderingContext;
        if (gl2.getParameter(gl2.READ_FRAMEBUFFER_BINDING) !== null
          || gl2.getParameter(gl2.DRAW_FRAMEBUFFER_BINDING) !== null
          || gl2.getParameter(gl2.PIXEL_PACK_BUFFER_BINDING) !== null) throw new Error('Final canvas is not the readback source');
      } else if (gl.getParameter(gl.FRAMEBUFFER_BINDING) !== null) throw new Error('Final canvas is not the readback source');
      const rgba = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('Final canvas readback failed');
      return {
        frameSerial: frameSerial + 1, size: { ...size }, rgba,
        rowOrigin: 'bottom-left', encoding: 'canvas-rgba8-display-encoded',
        camera: { near: camera.near, far: camera.far, fov: camera.fov, aspect: camera.aspect, zoom: camera.zoom },
      };
    };

    const render = (camera: THREE.PerspectiveCamera, frameOptions?: Readonly<{ readback?: boolean }>): FinalGameFrame | undefined => {
      assertActive();
      let result: FinalGameFrame | undefined;
      try {
        validateCamera(camera);
        currentCamera = camera;
        updateCamera(camera);
        beautyPass.camera = camera;
        ink.uniforms.uCameraNear.value = camera.near;
        ink.uniforms.uCameraFar.value = camera.far;
        const previousOverride = scene.overrideMaterial;
        const previousTarget = r.getRenderTarget();
        const previousFace = r.getActiveCubeFace(), previousMip = r.getActiveMipmapLevel();
        const previousAutoClear = r.autoClear;
        const hiddenForOutline: THREE.Object3D[] = [];
        const restoreOutline = () => {
          scene.overrideMaterial = previousOverride;
          for (const object of hiddenForOutline) object.visible = true;
          hiddenForOutline.length = 0;
        };
        try {
          try {
            scene.traverse(object => {
              if (object.visible && object.userData?.outlineParameters?.visible === false) {
                object.visible = false;
                hiddenForOutline.push(object);
              }
            });
            scene.overrideMaterial = material;
            r.setRenderTarget(normals);
            r.clear();
            r.render(scene, camera);
          } finally { restoreOutline(); }
          r.setRenderTarget(null);
          ink.uniforms.tNormal.value = normals.texture;
          ink.uniforms.tDepth.value = post.readBuffer.depthTexture;
          post.render();
          if (frameOptions?.readback === true) result = readFinalFrame(camera);
        } finally {
          restoreOutline();
          r.autoClear = previousAutoClear;
          r.setRenderTarget(previousTarget, previousFace, previousMip);
        }
      } catch (error) { faulted = true; throw error; }
      frameSerial++;
      return result;
    };
    return { resize, render, dispose };
  } catch (error) {
    try { dispose(); } catch {}
    throw error;
  }
}

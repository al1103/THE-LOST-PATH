import type * as THREE from 'three';
import type { InteractionTarget } from '../../contracts';
import type { LevelZone } from './layout';

export type SurfacePattern = 'daub' | 'thatch' | 'wattle' | 'timber' | 'earth' | 'concrete';

export interface LevelPalette {
  ground: THREE.MeshToonMaterial;
  lane: THREE.MeshToonMaterial;
  packedEarth: THREE.MeshToonMaterial;
  mudWall: THREE.MeshToonMaterial;
  mudWallDark: THREE.MeshToonMaterial;
  mossyBase: THREE.MeshToonMaterial;
  concreteWall: THREE.MeshToonMaterial;
  concreteDark: THREE.MeshToonMaterial;
  concreteMold: THREE.MeshToonMaterial;
  concretePillar: THREE.MeshToonMaterial;
  wattle: THREE.MeshToonMaterial;
  wood: THREE.MeshToonMaterial;
  woodLight: THREE.MeshToonMaterial;
  bamboo: THREE.MeshToonMaterial;
  bambooDry: THREE.MeshToonMaterial;
  thatchMain: THREE.MeshToonMaterial;
  thatchDark: THREE.MeshToonMaterial;
  thatchDry: THREE.MeshToonMaterial;
  rustedIron: THREE.MeshToonMaterial;
  tarnishedBrass: THREE.MeshToonMaterial;
  hempRope: THREE.MeshToonMaterial;
  parchment: THREE.MeshToonMaterial;
  ink: THREE.MeshToonMaterial;
  fadedRedCloth: THREE.MeshToonMaterial;
  fadedIndigoCloth: THREE.MeshToonMaterial;
  lanternPane: THREE.MeshToonMaterial;
  lanternFlame: THREE.MeshToonMaterial;
  altarFlame: THREE.MeshToonMaterial;
  candleWax: THREE.MeshToonMaterial;
  altarGoldTrim: THREE.MeshToonMaterial;
  altarRedCloth: THREE.MeshToonMaterial;
  foliage: THREE.MeshToonMaterial;
  foliageLight: THREE.MeshToonMaterial;
  bananaLeaf: THREE.MeshToonMaterial;
  clayJar: THREE.MeshToonMaterial;
  sootStone: THREE.MeshToonMaterial;
  water: THREE.MeshToonMaterial;
  reed: THREE.MeshToonMaterial;
  charScar: THREE.MeshToonMaterial;
  deadVine: THREE.MeshToonMaterial;
  cobweb: THREE.MeshToonMaterial;
  shroudCloth: THREE.MeshToonMaterial;
  boardedPlank: THREE.MeshToonMaterial;
  ashPile: THREE.MeshToonMaterial;
  haunterGlint: THREE.MeshToonMaterial;
  candleCore: THREE.MeshBasicMaterial;
  candleHalo: THREE.MeshBasicMaterial;
  incenseEmber: THREE.MeshBasicMaterial;
  incenseSmoke: THREE.MeshBasicMaterial;
}

export interface LevelContext {
  scene: THREE.Scene;
  root: THREE.Group;
  zone: LevelZone;
  origin: readonly [number, number, number];
  halfExtentX: number;
  halfExtentZ: number;
  groundTopY: number;
  H: number;
  palette: LevelPalette;
  own<T extends THREE.BufferGeometry>(geometry: T): T;
  boxGeometry(width: number, height: number, depth: number): THREE.BoxGeometry;
  matte(color: number, options?: THREE.MeshStandardMaterialParameters): THREE.MeshToonMaterial;
  surfaceTexture(name: string, size: number, pattern: SurfacePattern, repeat: [number, number]): THREE.DataTexture;
  group(name: string, position?: [number, number, number], parent?: THREE.Object3D): THREE.Group;
  mesh(
    name: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent?: THREE.Object3D,
    opaque?: boolean,
  ): THREE.Mesh;
  box(
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent?: THREE.Object3D,
    collider?: boolean,
  ): THREE.Mesh;
  cylinder(
    name: string,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    position: [number, number, number],
    material: THREE.Material,
    parent?: THREE.Object3D,
    radialSegments?: number,
    collider?: boolean,
  ): THREE.Mesh;
  clampSegment(
    from: THREE.Vector3,
    to: THREE.Vector3,
    radiusTop: number,
    radiusBottom: number,
    material: THREE.Material,
    name: string,
    parent?: THREE.Object3D,
    opaque?: boolean,
  ): THREE.Mesh;
  buildOilLantern(name: string, position: [number, number, number], parent?: THREE.Object3D): THREE.Group;
  toWorld(x: number, y: number, z: number): THREE.Vector3;
  worldPositionOf(object: THREE.Object3D): THREE.Vector3;
  addCollider(bounds: THREE.Box3): THREE.Box3;
  addColliderFrom(object: THREE.Object3D): THREE.Box3;
  addOccluder(object: THREE.Object3D): THREE.Object3D;
  addTarget(target: InteractionTarget): InteractionTarget;
  addLanternLight(light: THREE.PointLight, base: number, phase: number, flicker?: 'erratic'): THREE.PointLight;
  addCandleFlame(flame: THREE.Mesh, core: THREE.Mesh, halo: THREE.Mesh, phase: number): void;
  addIncenseEmber(ember: THREE.Mesh, phase: number): void;
  addIncenseSmoke(smoke: THREE.Mesh, phase: number, speed: number, baseX: number, baseZ: number): void;
}

export type LevelBuilder = (ctx: LevelContext) => void;

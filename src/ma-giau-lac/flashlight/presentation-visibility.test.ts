import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import type { FlashlightContext } from '../contracts';
import { createFlashlight } from './index';

const context: FlashlightContext = {
  torch: { on: true, charge: 1, cells: 0, replacedAt: 0, toggledAt: 0 },
  phase: 'playing', time: 0, walking: false, sprinting: false, crouching: false,
  reducedMotion: true, occluders: [],
};

function fixture(torch: FlashlightContext['torch'] = context.torch) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.035, 90);
  camera.position.y = 1.6;
  const rig = createFlashlight(camera, scene);
  rig.update(0, { ...context, torch });
  const beam = rig.group.getObjectByName('torch-dust-beam') as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  const meshes: THREE.Mesh[] = [];
  rig.group.traverse(object => {
    if (object instanceof THREE.Mesh && object !== beam) meshes.push(object);
  });
  const setHidden = (hidden: boolean) => {
    if (!rig.setViewmodelHidden) throw new Error('Missing real viewmodel visibility API');
    rig.setViewmodelHidden(hidden);
  };
  const node = (object: THREE.Object3D) => ({
    id: object.uuid,
    parent: object.parent?.uuid ?? null,
    visible: object.visible,
    position: object.position.toArray(),
    quaternion: object.quaternion.toArray(),
    scale: object.scale.toArray(),
  });
  const channels = () => ({
    group: node(rig.group), lens: node(rig.lens), light: node(rig.light),
    target: node(rig.light.target), beam: node(beam),
    intensity: rig.light.intensity,
    length: beam.material.uniforms.uLength.value,
    power: beam.material.uniforms.uPower.value,
    time: beam.material.uniforms.uTime.value,
    lensPose: rig.getLensPose(),
  });
  return { rig, meshes, beam, setHidden, channels };
}

function visibility(meshes: THREE.Mesh[]) {
  return meshes.map(object => [object.uuid, object.visible]);
}

describe('presentation-only viewmodel visibility', () => {
  it('masks all nested surface meshes while preserving real light and beam channels', () => {
    const f = fixture();
    try {
      const names = new Set(f.meshes.map(object => object.name));
      for (const name of ['right-palm-forearm', 'right-thumb-skin', 'right-thumb-pad', 'right-thumb-nail', 'torch-switch-grip-0', 'torch-glass-lens']) {
        expect(names.has(name), name).toBe(true);
      }
      expect(f.meshes).not.toContain(f.beam);
      const before = f.channels();
      f.setHidden(true);
      expect(f.meshes.every(object => !object.visible)).toBe(true);
      expect(f.channels()).toEqual(before);
      f.setHidden(false);
      expect(f.meshes.every(object => object.visible)).toBe(true);
      expect(f.channels()).toEqual(before);
    } finally { f.rig.dispose(); }
  });

  it('restores each mixed visibility flag after repeated acquire and release calls', () => {
    const f = fixture();
    try {
      f.meshes.forEach((object, index) => { object.visible = index % 3 !== 0; });
      const before = visibility(f.meshes);
      f.setHidden(false);
      expect(visibility(f.meshes)).toEqual(before);
      f.setHidden(true);
      f.setHidden(true);
      expect(f.meshes.every(object => !object.visible)).toBe(true);
      f.setHidden(false);
      f.setHidden(false);
      expect(visibility(f.meshes)).toEqual(before);
    } finally { f.rig.dispose(); }
  });

  it('reacquires the new visibility snapshot after a cancelled presentation', () => {
    const f = fixture();
    try {
      f.meshes[0].visible = false;
      const first = visibility(f.meshes);
      f.setHidden(true);
      f.setHidden(false);
      expect(visibility(f.meshes)).toEqual(first);
      f.meshes.forEach((object, index) => { object.visible = index % 2 === 0; });
      const second = visibility(f.meshes);
      f.setHidden(true);
      f.setHidden(false);
      expect(visibility(f.meshes)).toEqual(second);
    } finally { f.rig.dispose(); }
  });

  for (const [label, on, charge] of [['off', false, 1], ['empty', true, 0], ['low charge', true, 0.04], ['full charge', true, 1]] as const) {
    it(`preserves ${label} light and dust state without an update or torch mutation`, () => {
      const torch = { ...context.torch, on, charge };
      const f = fixture(torch);
      try {
        const before = f.channels();
        const torchBefore = { ...torch };
        f.setHidden(true);
        f.setHidden(true);
        expect(f.channels()).toEqual(before);
        f.setHidden(false);
        expect(f.channels()).toEqual(before);
        expect(torch).toEqual(torchBefore);
      } finally { f.rig.dispose(); }
    });
  }

  it('preserves hidden group and non-mesh flags rather than forcing them visible on release', () => {
    const f = fixture();
    try {
      f.rig.group.visible = false;
      f.rig.lens.visible = false;
      f.rig.light.target.visible = false;
      const before = f.channels();
      f.setHidden(true);
      f.setHidden(false);
      expect(f.channels()).toEqual(before);
    } finally { f.rig.dispose(); }
  });

  it('restores a hidden snapshot before disposing resources once and ignores late calls', () => {
    const f = fixture();
    const lightDispose = vi.spyOn(f.rig.light, 'dispose');
    try {
      f.meshes.forEach((object, index) => { object.visible = index % 4 !== 0; });
      const before = visibility(f.meshes);
      const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
      f.rig.group.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        resources.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          resources.add(material);
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) resources.add(value);
        }
      });
      const disposals = new Map<THREE.BufferGeometry | THREE.Material | THREE.Texture, number>();
      for (const resource of resources) resource.addEventListener('dispose', () => disposals.set(resource, (disposals.get(resource) ?? 0) + 1));
      f.setHidden(true);
      f.rig.dispose();
      f.rig.dispose();
      f.setHidden(true);
      f.setHidden(false);
      expect(visibility(f.meshes)).toEqual(before);
      expect(f.rig.group.parent).toBeNull();
      expect(f.rig.light.visible).toBe(false);
      expect(f.rig.light.intensity).toBe(0);
      expect(lightDispose).toHaveBeenCalledTimes(1);
      for (const resource of resources) expect(disposals.get(resource), resource.uuid).toBe(1);
    } finally {
      f.rig.dispose();
      lightDispose.mockRestore();
    }
  });
});

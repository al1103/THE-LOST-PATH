import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { NIGHTS, EVIDENCE } from '../src/uncle-bay/content';
import { Rules } from '../src/uncle-bay/core/rules';
import { createState } from '../src/uncle-bay/core/state';
import { createWorld } from '../src/uncle-bay/world';
import type { TargetId } from '../src/uncle-bay/contracts';

// Explicit component preconditions; never persisted or counted as browser progress.
const perception = { near: () => true, looking: () => true, illuminated: () => true };
function visible(object: THREE.Object3D) { for (let n: THREE.Object3D | null = object; n; n = n.parent) if (!n.visible) return false; return true; }
function appearance(root: THREE.Object3D, options: { near?: THREE.Vector3; semantic?: RegExp; minY?: number } = {}) {
  root.updateWorldMatrix(true, true); const result: unknown[] = [];
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh) || !visible(object)) return;
    const materials = (Array.isArray(object.material) ? object.material : [object.material]).filter(m => m.visible && m.opacity > 0);
    if (!materials.length) return;
    if (options.semantic) {
      let matches = false;
      for (let n: THREE.Object3D | null = object; n; n = n.parent) {
        if (options.semantic.test([n.name, n.userData.itemId, n.userData.propId].filter(v => typeof v === 'string').join(' '))) matches = true;
      }
      if (!matches) return;
    }
    const center = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
    if (options.near && center.distanceTo(options.near) > 1.2) return;
    if (options.minY !== undefined && center.y < options.minY) return;
    result.push([object.uuid, object.matrixWorld.elements.map(n => Math.round(n * 1e5)), materials.map(m => [m.opacity, (m as THREE.MeshStandardMaterial).color?.getHex(), (m as THREE.MeshStandardMaterial).emissive?.getHex()])]);
  });
  return JSON.stringify(result);
}
function fixture(night: number, action: string, target: TargetId) {
  const state = createState(); state.phase = 'playing'; state.night = night;
  state.stage = NIGHTS.find(n => n.id === night)!.steps.findIndex(s => s.target === target && s.action === action);
  expect(state.stage).toBeGreaterThanOrEqual(0);
  const rules = new Rules(state, NIGHTS, EVIDENCE), world = createWorld();
  const update = () => world.update(.5, { state, time: 1 });
  const prop = (id: TargetId) => world.targets.find(t => t.id === id)!.object;
  return { state, rules, world, update, prop };
}

describe('authored physical consequences — actual world component, not a rendered route', () => {
  it('places an appropriate visible cup near the table, including a scene-sibling model', () => {
    const f = fixture(2, 'use', 'tea-table'); f.state.inventory.push('chipped-cup');
    try {
      f.update(); const table = f.prop('tea-table').getWorldPosition(new THREE.Vector3());
      // Select the cup in scene space, not by a required parent hierarchy.
      // Semantic cup meshes exclude unrelated fan/figure motion from the comparison.
      const sample = () => appearance(f.world.scene, { near: table, minY: table.y, semantic: /cup|tách|tach/i });
      const before = sample();
      expect(f.rules.act('tea-table', 'use', perception).ok).toBe(true); f.update();
      expect(f.state.flags['ub-cup-placed']).toBe(true);
      expect(f.state.inventory).not.toContain('chipped-cup');
      const after = sample();
      expect(after, 'An appropriate cup must be visibly presented at the table').not.toBe('[]');
      expect(after, 'A subtitle/flag or unrelated moving object cannot place the cup').not.toBe(before);
    } finally { f.world.dispose(); }
  });

  it('the earned chair-shift beat changes the physical chair, independently of the figure', () => {
    const f = fixture(2, 'wait', 'front-door');
    try {
      f.update(); const before = appearance(f.prop('chair'));
      f.rules.tick(1.1, { ...perception, looking: id => id === 'front-door' }); f.update();
      expect(f.state.flags['ub-chair-shifted']).toBe(true);
      expect(appearance(f.prop('chair')), 'Spawning a figure is separate from moving the chair').not.toBe(before);
    } finally { f.world.dispose(); }
  });

  it('keeps the held/offered bowl absent in the kitchen and presents the offering at the altar', () => {
    const f = fixture(12, 'use', 'altar'); f.state.inventory.push('water-bowl');
    try {
      const kitchenPosition = new THREE.Vector3(...f.world.targets.find(t => t.id === 'water-bowl')!.position);
      const water = /water[-_: ]*(?:bowl|cup)|(?:bowl|cup)[-_: ]*water|(?:offered|offering|altar)[-_: ]*water/i;
      f.update();
      const kitchen = () => appearance(f.world.scene, { near: kitchenPosition, semantic: water });
      const heldKitchen = kitchen();
      const altarPosition = f.prop('altar').getWorldPosition(new THREE.Vector3());
      const altar = () => appearance(f.world.scene, { near: altarPosition, semantic: water });
      const beforeAltar = altar();
      expect(f.rules.act('altar', 'use', perception).ok).toBe(true); f.update();
      expect(f.state.flags['ub-water-offered']).toBe(true); expect(f.state.inventory).not.toContain('water-bowl');
      // The kitchen presentation should already be absent while held and can
      // remain absent after offering; a separate altar model is valid.
      expect(heldKitchen, 'A collected bowl must not remain duplicated in the kitchen').toBe('[]');
      expect(kitchen(), 'Offering must not respawn a kitchen duplicate').toBe('[]');
      const afterAltar = altar();
      expect(afterAltar, 'A visible water offering belongs at the altar').not.toBe('[]');
      expect(afterAltar, 'The earned offering must change its own altar presentation, not a fan').not.toBe(beforeAltar);
    } finally { f.world.dispose(); }
  });

  it('earned dawn changes illumination with ending worldDt zero while presentation time advances', () => {
    const world = createWorld(), control = createWorld(), state = createState(); state.phase = 'playing'; state.night = 12;
    const nightState = structuredClone(state);
    const illumination = (scene: THREE.Scene) => {
      const lights: unknown[] = [];
      scene.traverse(o => { if (o instanceof THREE.Light) lights.push([o.name, o.visible, o.color.getHex(), o.intensity, o instanceof THREE.HemisphereLight ? o.groundColor.getHex() : null]); });
      return JSON.stringify([scene.background instanceof THREE.Color ? scene.background.getHex() : null, scene.fog?.color.getHex() ?? null, lights]);
    };
    try {
      world.update(0, { state, time: 1 }); control.update(0, { state: nightState, time: 1 });
      expect(illumination(world.scene)).toBe(illumination(control.scene));
      // main.ts freezes gameplay/worldDt at ending, but advances presentation
      // context.time. Accept either a snap or any authored fade progress;
      // do not require the fade to finish at a particular brightness/time.
      state.flags['ub-dawn'] = true; state.ending = 'ngu-yen'; state.phase = 'ending';
      let changed = false;
      for (let frame = 0; frame <= 200; frame++) {
        const time = 1 + frame / 20;
        world.update(0, { state, time });
        // Same presentation clock isolates dawn from unrelated time-only light changes.
        control.update(0, { state: nightState, time });
        if (illumination(world.scene) !== illumination(control.scene)) { changed = true; break; }
      }
      expect(changed, 'Dawn must affect the rendered environment with worldDt=0 and advancing context.time, as in main').toBe(true);
    } finally { world.dispose(); control.dispose(); }
  });
});

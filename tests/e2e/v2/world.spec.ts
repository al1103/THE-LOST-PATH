import { expect, test } from '@playwright/test';
import * as THREE from 'three';
import { SceneKit } from '../../../src/world/scene-kit';
import { createWorld } from '../../../src/world';
import { CHAPTERS } from '../../../src/content/chapters';

test('solid colliders follow visible mesh world transforms inside positioned parent groups', () => {
  const scene = new THREE.Scene(), kit = new SceneKit(scene);
  const parent = kit.group('qa-positioned-building', scene, [12, 0, -8]);
  parent.rotation.y = Math.PI / 2;
  const wall = kit.box('qa-wall', parent, [0, 1, 1], [2, 2, .4], 'concrete', true);
  scene.updateMatrixWorld(true);
  const visible = new THREE.Box3().setFromObject(wall);
  expect(kit.colliders).toHaveLength(1);
  const collider = kit.colliders[0];
  expect(collider.min.distanceTo(visible.min), 'Walking must collide at the actual wall, not an invisible box near the origin').toBeLessThan(.001);
  expect(collider.max.distanceTo(visible.max)).toBeLessThan(.001);
});

test('city interactions have a visible approach outside solid building masses', () => {
  const world = createWorld(CHAPTERS[0]);
  try {
    for (const target of world.targets) {
      const p = target.object.position; let approaches = 0;
      for (let dx = -3.25; dx <= 3.25; dx += .25) for (let dz = -3.25; dz <= 3.25; dz += .25) {
        const eye = new THREE.Vector3(p.x + dx, 1.7, p.z + dz), delta = p.clone().sub(eye), distance = delta.length();
        if (distance > 3.45 || distance < .4) continue;
        if (world.colliders.some(box => box.max.y > .12 && box.min.y < 1.65 && eye.x > box.min.x - .32 && eye.x < box.max.x + .32 && eye.z > box.min.z - .32 && eye.z < box.max.z + .32)) continue;
        const ray = new THREE.Ray(eye, delta.normalize());
        if (!world.colliders.some(box => { const hit = ray.intersectBox(box, new THREE.Vector3()); return box.max.y > .15 && !!hit && hit.distanceTo(eye) < distance - .55; })) approaches++;
      }
      const enclosing = world.colliders.filter(box => box.containsPoint(p)).map(box => ({ min: box.min.toArray(), max: box.max.toArray() }));
      expect.soft(approaches, `${target.id} has no legal approach; enclosing solid bounds ${JSON.stringify(enclosing)}`).toBeGreaterThan(0);
    }
  } finally { world.dispose(); }
});

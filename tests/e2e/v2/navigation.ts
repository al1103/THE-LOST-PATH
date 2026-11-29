import { expect, type Page } from '@playwright/test';
import * as THREE from 'three';
import type { GameWorld } from '../../../src/contracts';
import { inputSeconds, observation } from './observe';

// Geometry is used only to plan ordinary WASD. No position/state/save writes.
export class WalkingRoute {
  constructor(readonly page: Page, readonly world: GameWorld) {}
  async face(x: number, z: number) {
    const position = (await observation(this.page)).player!.position;
    const desired = Math.atan2(-(x - position[0]), -(z - position[2]));
    const sensitivity = await this.page.evaluate(() => { try { return JSON.parse(localStorage.getItem('tfd-settings') || '{}').sensitivity || 1; } catch { return 1; } });
    let mouseX = 640;
    await this.page.mouse.move(mouseX, 330); await this.page.mouse.down();
    try {
      for (let attempt = 0; attempt < 16; attempt++) {
        const yaw = (await observation(this.page)).player!.rotation[1];
        const delta = Math.atan2(Math.sin(desired - yaw), Math.cos(desired - yaw));
        if (Math.abs(delta) < .035) return;
        mouseX += Math.max(-250, Math.min(250, -delta / (.0022 * sensitivity)));
        await this.page.mouse.move(mouseX, 330); await inputSeconds(this.page, null, .04);
      }
      throw new Error('Real mouse look did not reach the requested bearing');
    } finally { await this.page.mouse.up(); }
  }
  clear(x: number, z: number, feet = 0) {
    const b = this.world.bounds;
    return x > b.minX + .4 && x < b.maxX - .4 && z > b.minZ + .4 && z < b.maxZ - .4 &&
      this.world.surfaces.some(s => s.active !== false && s.height <= feet + .12 && x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) &&
      !this.world.colliders.some(box => box.max.y > feet + .12 && box.min.y < feet + 1.65 && x > box.min.x - .45 && x < box.max.x + .45 && z > box.min.z - .45 && z < box.max.z + .45);
  }
  private plan(startX: number, startZ: number, x: number, z: number, feet: number) {
    const snap = (n: number) => Math.round(n * 2), start = [snap(startX), snap(startZ)], end = [snap(x), snap(z)];
    const key = (point: number[]) => point.join(','), queue = [start], parents = new Map<string, number[] | null>([[key(start), null]]);
    for (let index = 0; index < queue.length; index++) {
      const point = queue[index];
      if (key(point) === key(end)) {
        const path = [point]; let previous = parents.get(key(point));
        while (previous) { path.push(previous); previous = parents.get(key(previous)); }
        return path.reverse().map(([px, pz]) => [px / 2, pz / 2]);
      }
      for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const next = [point[0] + dx, point[1] + dz];
        if (parents.has(key(next)) || !this.clear(next[0] / 2, next[1] / 2, feet)) continue;
        parents.set(key(next), point); queue.push(next);
      }
    }
    throw new Error(`No ordinary walking route [${startX},${startZ}] → [${x},${z}]`);
  }
  async move(x: number, z: number) {
    const first = (await observation(this.page)).player!;
    if (Math.abs(first.rotation[1]) > .035) await this.face(first.position[0], first.position[2] - 10);
    const path = this.plan(first.position[0], first.position[2], x, z, first.feet), corners: number[][] = [];
    for (let i = 1; i < path.length; i++) if (i === path.length - 1 || path[i + 1][0] - path[i][0] !== path[i][0] - path[i - 1][0] || path[i + 1][1] - path[i][1] !== path[i][1] - path[i - 1][1]) corners.push(path[i]);
    for (const [nextX, nextZ] of corners) {
      for (let attempt = 0; attempt < 35; attempt++) {
        const pose = (await observation(this.page)).player!;
        const dx = nextX - pose.position[0], dz = nextZ - pose.position[2];
        if (Math.hypot(dx, dz) < .3) break;
        if (attempt === 34) throw new Error(`Walking blocked at ${JSON.stringify(pose.position)} toward ${nextX},${nextZ}`);
        const horizontal = Math.abs(dx) > .2, distance = horizontal ? Math.abs(dx) : Math.abs(dz);
        await inputSeconds(this.page, horizontal ? dx > 0 ? 'd' : 'a' : dz > 0 ? 's' : 'w', Math.min(.35, distance / 4.3));
        await expect(this.page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'playing');
      }
    }
  }
  async target(id: string) {
    const target = this.world.targets.find(target => target.id === id);
    if (!target) throw new Error(`Missing target ${id}`);
    const position = target.object.position, feet = (await observation(this.page)).player!.feet;
    const candidates: number[][] = [];
    for (const radius of [2, 1.5, 2.5, 1, 3]) for (const [sideX, sideZ] of [[0, 1], [-1, 0], [1, 0], [0, -1], [-.707, .707], [.707, .707], [-.707, -.707], [.707, -.707]]) {
      const x = Math.round((position.x + sideX * radius) * 2) / 2, z = Math.round((position.z + sideZ * radius) * 2) / 2;
      if (!this.clear(x, z, feet)) continue;
      const eye = new THREE.Vector3(x, feet + 1.7, z), delta = position.clone().sub(eye), distance = delta.length();
      if (distance > 3.4) continue;
      const ray = new THREE.Ray(eye, delta.normalize());
      if (this.world.colliders.some(box => { const hit = ray.intersectBox(box, new THREE.Vector3()); return box.max.y > feet + .15 && !!hit && hit.distanceTo(eye) < distance - .55; })) continue;
      candidates.push([x, z]);
    }
    if (!candidates.length) throw new Error(`No visible approach for ${id}`);
    let failure: unknown;
    for (const [x, z] of candidates) {
      try { await this.move(x, z); await this.face(position.x, position.z); await expect(this.page.locator('[data-ui="prompt"]')).toContainText(target.definition.label, { timeout: 1500 }); return; }
      catch (error) { failure = error; }
    }
    throw failure;
  }
  dispose() { this.world.dispose(); }
}

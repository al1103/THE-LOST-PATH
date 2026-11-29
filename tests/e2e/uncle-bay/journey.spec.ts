import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { createWorld } from '../../../src/uncle-bay/world';
import { NIGHTS } from '../../../src/uncle-bay/content';
import type { GameState, GameWorld, TargetId } from '../../../src/uncle-bay/contracts';

const output = 'docs/qa/uncle-bay';
const earned = `${output}/profiles/latest-earned.json`;
type Observation = {
  frameMs?: number;
  player?: { position: number[]; rotation: number[] };
  state?: GameState;
  figure?: { visible: boolean; position: number[]; meshes: number };
  perception?: Record<string, Record<string, boolean>>;
};

function snapshot() {
  const files = ['index.html'];
  const visit = (directory: string) => { for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== 'images') visit(path);
    else if (/\.(ts|css)$/.test(entry.name) && !/\.test\.ts$|review\.ts$/.test(entry.name)) files.push(path);
  } };
  visit('src/uncle-bay');
  return Object.fromEntries(files.sort().map(path => [path.replaceAll('\\', '/'), createHash('sha256').update(readFileSync(path)).digest('hex')]));
}

// Same existing Playwright observation technique: invoke originals unchanged,
// then copy their output. No player/state/save writes or gameplay shortcuts.
async function observe(page: Page) {
  await page.addInitScript(() => { (window as any).__ubQA = {}; });
  await page.route('**/src/uncle-bay/core/player.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
const qaUpdate = PlayerController.prototype.update;
PlayerController.prototype.update = function(...args) {
 const result = qaUpdate.apply(this,args);
 const now=performance.now(), times=window.__ubQA.frameTimes??=[];
 if(window.__ubQA.lastFrame!==undefined){times.push(now-window.__ubQA.lastFrame);if(times.length>12)times.shift();const ordered=[...times].sort((a,b)=>a-b);window.__ubQA.frameMs=ordered[Math.floor(ordered.length/2)];}
 window.__ubQA.lastFrame=now;
 window.__ubQA.player = {position:this.camera.position.toArray(),rotation:this.camera.rotation.toArray().slice(0,3)};
 return result;
};` });
  });
  await page.route('**/src/uncle-bay/world/index.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
const qaCreate = createWorld;
createWorld = function(...args) {
 const world = qaCreate(...args), original = world.update;
 world.update = function(...args) {
  const result = original.apply(world,args), figure = world.scene.getObjectByName('uncle-bay-figure');
  window.__ubQA.state = structuredClone(args[1].state);
  if(figure){let meshes=0;figure.traverse(o=>{if(o.isMesh&&o.visible)meshes++;});window.__ubQA.figure={visible:figure.visible,position:figure.position.toArray(),meshes};}
  return result;
 };
 return world;
};` });
  });
  await page.route('**/src/uncle-bay/core/perception.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
const qaCreatePerception = createPerception;
createPerception = function(...args) {
 const perception = qaCreatePerception(...args);
  for (const method of ['near','looking','illuminated']) {
  const original = perception[method].bind(perception);
  perception[method] = id => {
   const result = original(id), all = window.__ubQA.perception ??= {}, target = all[id] ??= {};
   target[method] = result; target.at = performance.now();
   if (method === 'illuminated') {
    const [camera, rig, world] = args, def = world.targets.find(t => t.id === id), lens = rig.getLensPose();
    if (def) {
     const from = new THREE.Vector3(...lens.position), point = def.object.getWorldPosition(new THREE.Vector3()), delta = point.clone().sub(from), distance = delta.length();
     const beamDot = new THREE.Vector3(...lens.direction).normalize().dot(delta.normalize());
     const debugRay = new THREE.Raycaster(from, delta.normalize(), .02, Math.max(.02, distance - .12));
     const firstHit = debugRay.intersectObjects(world.occluders, true)[0];
     target.light = { visible: rig.light.visible, intensity: rig.light.intensity, range: rig.light.distance, angle: rig.light.angle, threshold: Math.cos(rig.light.angle), beamDot, distance, lensPosition: lens.position, lensDirection: lens.direction, targetPosition: point.toArray(), cameraPosition: camera.position.toArray(), cameraForward: camera.getWorldDirection(new THREE.Vector3()).toArray(), lineClear: canSee(from, point, world.occluders, def.object), firstBlocker: firstHit?.object.name ?? null };
    }
   }
   return result;
  };
 }
 return perception;
};` });
  });
}
const observation = (page: Page): Promise<Observation> => page.evaluate(() => (window as any).__ubQA);
async function seconds(page: Page, key: string | null, duration: number) {
  if (key) {
    // One native driver action keeps trace/RPC work outside the held-key window.
    // Observe render cadence only, ensuring a pulse spans a real input frame.
    const frameMs = (await observation(page)).frameMs ?? 1000 / 60;
    await page.keyboard.press(key, { delay: Math.max(duration * 1000, Math.min(150, frameMs * 1.15)) });
    return;
  }
  await page.evaluate(duration => new Promise<void>(resolve => {
    let elapsed = 0, previous = performance.now();
    const frame = (now: number) => { elapsed += Math.min(.05, (now - previous) / 1000); previous = now; if (elapsed >= duration) resolve(); else requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }), duration);
}

class Walking {
  readonly world: GameWorld = createWorld();
  readonly inputSamples: { target: string; key: string; requestedDurationMs: number; requestedDelayMs: number; driverElapsedMs: number; beforePose: number[]; afterPose: number[]; displacementXZ: number; frameMs?: number; night?: number; stage?: number }[] = [];
  private tracingTarget = '';
  constructor(readonly page: Page) {}
  async sync() { const value = await observation(this.page); this.world.update(.5, { state: value.state!, time: value.state!.playtime }); return value; }
  async pulse(key: string, duration: number) {
    const before = await observation(this.page), frameMs = before.frameMs ?? 1000 / 60;
    const requestedDelayMs = Math.max(duration * 1000, Math.min(150, frameMs * 1.15));
    const startedAt = await this.page.evaluate(() => performance.now());
    await this.page.keyboard.press(key, { delay: requestedDelayMs });
    const endedAt = await this.page.evaluate(() => performance.now()), after = await observation(this.page);
    if (this.tracingTarget) {
      const a = before.player!.position, b = after.player!.position;
      this.inputSamples.push({ target: this.tracingTarget, key, requestedDurationMs: duration * 1000, requestedDelayMs, driverElapsedMs: endedAt - startedAt, beforePose: a, afterPose: b, displacementXZ: Math.hypot(b[0] - a[0], b[2] - a[2]), frameMs: after.frameMs, night: after.state?.night, stage: after.state?.stage });
    }
    return after;
  }
  async look(x: number, y: number, z: number) {
    const p = (await observation(this.page)).player!.position;
    const desiredYaw = Math.atan2(-(x - p[0]), -(z - p[2])), desiredPitch = Math.atan2(y - p[1], Math.hypot(x - p[0], z - p[2]));
    let mx = 640, my = 360; await this.page.mouse.move(mx, my); await this.page.mouse.down();
    try { for (let count = 0; count < 20; count++) {
      const r = (await observation(this.page)).player!.rotation;
      const yaw = Math.atan2(Math.sin(desiredYaw - r[1]), Math.cos(desiredYaw - r[1])), pitch = desiredPitch - r[0];
      if (Math.abs(yaw) < .018 && Math.abs(pitch) < .018) return;
      mx += Math.max(-220, Math.min(220, -yaw / .002)); my += Math.max(-150, Math.min(150, -pitch / .002));
      await this.page.mouse.move(mx, my); await seconds(this.page, null, .035);
    } throw new Error('Native mouse look did not reach target bearing'); } finally { await this.page.mouse.up(); }
  }
  clear(x: number, z: number) {
    return x > -6.9 && x < 8.1 && z > -11.7 && z < 14.1 && !this.world.colliders.some(b => b.max.y > .12 && b.min.y < 1.6 && x > b.min.x - .245 && x < b.max.x + .245 && z > b.min.z - .245 && z < b.max.z + .245);
  }
  plan(sx: number, sz: number, x: number, z: number) {
    const key = (p: number[]) => p.join(','), start = [Math.round(sx * 4), Math.round(sz * 4)], end = [Math.round(x * 4), Math.round(z * 4)];
    const queue = [start], parent = new Map<string, number[] | null>([[key(start), null]]);
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      if (key(p) === key(end)) { const path = [p]; let prev = parent.get(key(p)); while (prev) { path.push(prev); prev = parent.get(key(prev)); } return path.reverse().map(([x, z]) => [x / 4, z / 4]); }
      for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const next = [p[0] + dx, p[1] + dz]; if (parent.has(key(next)) || !this.clear(next[0] / 4, next[1] / 4)) continue; parent.set(key(next), p); queue.push(next); }
    }
    return null;
  }
  async move(path: number[][]) {
    const first = await observation(this.page);
    expect(first.player, 'Player observation lost: inspect navigation/HMR audit before classifying a product bug').toBeDefined();
    const p = first.player!.position; await this.look(p[0], p[1], p[2] - 10);
    // Follow every collision-checked grid waypoint rather than cutting corners.
    for (const [x, z] of path.slice(1)) {
      let stalled = 0;
      for (let tries = 0; tries < 24; tries++) {
        const pose = (await observation(this.page)).player!.position, dx = x - pose[0], dz = z - pose[2];
        // Trace measured ~0.12m native-input pulses; a 0.035m goal oscillated
        // despite a clear route. This tolerance changes only QA steering.
        if (Math.hypot(dx, dz) < .075) break;
        if (tries === 23) throw new Error(`Walking waypoint not reached at ${pose} toward ${x},${z}`);
        const horizontal = Math.abs(dx) >= Math.abs(dz), distance = horizontal ? Math.abs(dx) : Math.abs(dz);
        await this.pulse(horizontal ? dx > 0 ? 'd' : 'a' : dz > 0 ? 's' : 'w', Math.max(.012, Math.min(.10, distance / 1.8 * .85)));
        await expect(this.page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
        let after = (await observation(this.page)).player!.position;
        if (Math.hypot(after[0] - pose[0], after[2] - pose[2]) < .002) {
          // If the selected axis is collision-blocked at a corner, make a short
          // real perpendicular correction before concluding the route is stuck.
          const cross = horizontal ? dz : dx;
          if (Math.abs(cross) > .01) {
            const key = horizontal ? dz > 0 ? 's' : 'w' : dx > 0 ? 'd' : 'a';
            await this.pulse(key, Math.max(.012, Math.min(.08, Math.abs(cross) / 1.8 * .85)));
            await expect(this.page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
            after = (await observation(this.page)).player!.position;
          }
        }
        stalled = Math.hypot(after[0] - pose[0], after[2] - pose[2]) < .002 ? stalled + 1 : 0;
        if (stalled >= 3) throw new Error(`Native movement stalled at ${after} toward checked waypoint ${x},${z}`);
      }
    }
  }
  async target(id: TargetId, maxCandidates = 4, minDistance = 0) {
    this.tracingTarget = id;
    const o = await this.sync(), target = this.world.targets.find(t => t.id === id)!;
    const pos = target.object.getWorldPosition(new THREE.Vector3()), [sx, , sz] = o.player!.position;
    const options: { path: number[][]; cost: number }[] = [];
    const consider = (x: number, z: number) => {
      const targetDistance = Math.hypot(x - pos.x, z - pos.z, 1.6 - pos.y);
      if (!this.clear(x, z) || targetDistance > 2.05 || targetDistance < minDistance) return;
      const eye = new THREE.Vector3(x, 1.6, z), delta = pos.clone().sub(eye), distance = delta.length();
      const hits = new THREE.Raycaster(eye, delta.normalize(), .02, Math.max(.02, distance - .13)).intersectObjects(this.world.occluders, true);
      if (hits.some(hit => { for (let node: THREE.Object3D | null = hit.object; node; node = node.parent) if (node === target.object) return false; return true; })) return;
      const path = this.plan(sx, sz, x, z); if (path) options.push({ path, cost: path.length });
    };
    consider(sx, sz);
    for (const radius of [2, 1.75, 1.4, 1, .7]) for (let angle = 0; angle < 16; angle++) consider(Math.round((pos.x + Math.cos(angle * Math.PI / 8) * radius) * 4) / 4, Math.round((pos.z + Math.sin(angle * Math.PI / 8) * radius) * 4) / 4);
    try {
      if (!options.length) throw new Error(`No ordinary visible walking approach for ${id} from [${sx},${sz}]`);
      let failure: unknown;
      for (const option of options.sort((a, b) => a.cost - b.cost).slice(0, maxCandidates)) try {
        // An earlier attempt may have moved the player: never reuse its old start.
        const current = (await observation(this.page)).player!.position, goal = option.path.at(-1)!;
        const replanned = this.plan(current[0], current[2], goal[0], goal[1]);
        if (!replanned) continue;
        await this.move(replanned); await this.look(pos.x, pos.y, pos.z);
        await expect(this.page.locator('[data-ui="target-label"]')).toHaveText(target.label, { timeout: 2000 }); return;
      } catch (error) { failure = error; }
      throw failure;
    } finally { this.tracingTarget = ''; }
  }
}

test.use({ storageState: existsSync(earned) ? earned : undefined });
test('earned Uncle Bay journey through authored nights using native physical input', async ({ page }, info) => {
  test.setTimeout(3_600_000);
  expect(readFileSync('index.html', 'utf8'), 'Never run legacy V2 as Uncle Bay').toMatch(/src\/uncle-bay\/main\.ts/);
  const before = snapshot(), errors: string[] = [], hmr: string[] = [], evidence: unknown[] = [];
  const runId = new Date().toISOString().replaceAll(':', '-');
  const navigations: { at: string; url: string }[] = [];
  const until = Math.min(12, Number(process.env.UB_QA_UNTIL_NIGHT || 12));
  let route: Walking | undefined;
  mkdirSync(`${output}/profiles`, { recursive: true });
  mkdirSync(`${output}/runs`, { recursive: true });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/\[vite\].*(hot updated|page reload)/i.test(message.text())) hmr.push(message.text()); });
  page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push({ at: new Date().toISOString(), url: frame.url() }); });
  await observe(page);
  const checkpoint = async (label: string) => {
    await page.context().storageState({ path: earned });
    const value = await observation(page); evidence.push({ label, ...value });
    const report = JSON.stringify({ runId, requestedUntilNight: until, kind: 'actual native input, source candidate', before, after: snapshot(), errors, hmr, navigations, evidence, atomicInputSamples: route?.inputSamples ?? [] }, null, 2);
    writeFileSync(`${output}/latest-journey.json`, report);
    writeFileSync(`${output}/runs/${runId}.json`, report);
    if (label.startsWith('earned-night-')) writeFileSync(`${output}/runs/${runId}-${label}.json`, report);
  };
  try {
    await page.goto('/');
    const resume = page.getByRole('button', { name: 'Tiếp tục', exact: true });
    await (await resume.isEnabled() ? resume : page.getByRole('button', { name: 'Bắt đầu', exact: true })).click();
    await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', /^(playing|night-complete|ending)$/);
    if (await page.locator('.ub-ui').getAttribute('data-phase') === 'playing') await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } });
    route = new Walking(page);
    const press = async () => { await page.keyboard.press('e'); await seconds(page, null, .12); };
    const closeInspection = async () => { if (await page.locator('.ub-ui').getAttribute('data-phase') === 'inspect') { await page.getByRole('button', { name: 'Cất lại', exact: true }).click(); await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing'); await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } }); } };
    const openDoor = async (id: 'front-door' | 'bedroom-door' | 'storage-door' | 'kitchen-door') => {
      const state = (await observation(page)).state!; if (state.doors[id].open) return;
      await route!.target(id); await press(); await seconds(page, null, .4);
      expect((await observation(page)).state!.doors[id].open, `${id} must open by real input`).toBe(true);
    };
    const enter = async (id: TargetId, minDistance = 0) => {
      const point = route!.world.targets.find(t => t.id === id)!.position;
      if (id === 'side-gate') await openDoor('front-door');
      if (point[2] < -.3 && point[0] < 0) await openDoor('bedroom-door');
      if (point[2] < -.3 && point[0] > 0) await openDoor('storage-door');
      if (point[2] < -7.3) await openDoor('kitchen-door');
      await route!.target(id, minDistance > 0 ? 12 : 4, minDistance);
    };
    while ((await observation(page)).state!.phase !== 'ending') {
      const state = (await observation(page)).state!;
      if (state.night > until) break;
      expect(hmr, 'HMR changed this candidate; preserve profile but do not claim stable acceptance').toEqual([]);
      expect(navigations.length, 'Main frame reloaded during candidate changes; resume the earned profile in a new run').toBe(1);
      if (state.phase === 'night-complete') {
        await checkpoint(`earned-night-${state.night}`);
        await page.screenshot({ path: `${output}/earned-night-${String(state.night).padStart(2, '0')}.png` });
        const original = `${output}/profiles/earned-night-${String(state.night).padStart(2, '0')}.json`;
        await page.context().storageState({ path: `${output}/profiles/${runId}-earned-night-${String(state.night).padStart(2, '0')}.json` });
        if (!existsSync(original)) await page.context().storageState({ path: original });
        if (state.night >= until) break;
        await page.getByRole('button', { name: 'Sang đêm tiếp theo', exact: true }).click();
        await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
        await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } }); continue;
      }
      expect(state.phase).toBe('playing');
      const step = NIGHTS.find(n => n.id === state.night)!.steps[state.stage];
      expect(step, `Missing step night ${state.night} stage ${state.stage}`).toBeDefined();
      if (step.action === 'unlock' && step.target === 'storage-door' && !state.inventory.includes('storage-key')) { await enter('storage-key'); await press(); }
      if (step.action === 'lock' && step.target === 'front-door' && !state.inventory.includes('front-key')) { await enter('front-key'); await press(); }
      await enter(step.target, (step.requires ?? []).some(c => c.kind === 'illuminated') ? 1.9 : 0);
      for (const c of step.requires ?? []) if ((c.kind === 'torch-on' || c.kind === 'torch-off') && (await observation(page)).state!.torch.on !== (c.kind === 'torch-on')) { await page.keyboard.press('f'); await seconds(page, null, .04); }
      if (step.trigger !== 'observe' || step.action === 'take' || step.action === 'switch') await press();
      await expect.poll(async () => { const s = (await observation(page)).state!; return s.night === state.night ? s.stage : 999; }, { timeout: 9000, message: `${step.id} did not earn its next stage` }).toBeGreaterThan(state.stage);
      await checkpoint(step.id); await page.screenshot({ path: `${output}/${step.id}.png` });
      await closeInspection();
    }
    await checkpoint('journey-stop');
    const final = (await observation(page)).state!;
    if (until === 12) { expect(final.phase).toBe('ending'); expect(final.ending).toBe('ngu-yen'); expect(final.completedNights).toEqual(Array.from({ length: 12 }, (_, i) => i + 1)); }
    expect(errors).toEqual([]); expect(hmr).toEqual([]); expect(navigations).toHaveLength(1); expect(snapshot()).toEqual(before);
  } finally {
    if (!page.isClosed()) await checkpoint('finally-preserve-earned').catch(() => {});
    route?.world.dispose();
    await info.attach('actual-journey-audit', { body: JSON.stringify({ runId, before, after: snapshot(), errors, hmr, navigations, evidence }), contentType: 'application/json' });
  }
});

test.describe('changed occupied chair — earned night 2, no night replay', () => {
  const profile = `${output}/profiles/earned-night2-stage5.json`;
  test.use({ storageState: profile });

  test('occupied-chair approach and readonly inspection retain earned progression', async ({ page }, info) => {
    test.setTimeout(180_000);
    expect(readFileSync('index.html', 'utf8'), 'Never load the archived product').toMatch(/src\/uncle-bay\/main\.ts/);
    const profileHash = createHash('sha256').update(readFileSync(profile)).digest('hex');
    const before = snapshot(), runId = new Date().toISOString().replaceAll(':', '-');
    const errors: string[] = [], hmr: string[] = [], navigations: string[] = [], evidence: unknown[] = [];
    let route: Walking | undefined, complete = false;
    const progress = (s: GameState) => ({
      night: s.night, stage: s.stage, completedNights: s.completedNights,
      inventory: s.inventory, evidence: s.evidence, flags: s.flags,
      doors: s.doors, drawers: s.drawers, lights: s.lights,
      figure: s.figure, ending: s.ending,
    });
    mkdirSync(`${output}/runs`, { recursive: true });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (/\[vite\].*(hot updated|page reload)/i.test(message.text())) hmr.push(message.text()); });
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
    await observe(page);
    try {
      await page.goto('/');
      await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
      await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
      await expect.poll(async () => (await observation(page)).player).toBeTruthy();
      const initial = await observation(page);
      expect(initial.state).toMatchObject({ night: 2, stage: 5, completedNights: [1], figure: { place: 'chair', visible: true, pose: 'sitting' } });
      const earnedProgress = progress(initial.state!); evidence.push({ label: 'earned-continue', ...initial });
      await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } });
      if (!initial.state!.torch.on) { await page.keyboard.press('f'); await seconds(page, null, .08); }
      route = new Walking(page);
      // Search ordinary approaches with the real world occluders/colliders.
      // Do not globally ignore the NPC or alter collision to make this pass.
      await route.target('chair', 64);
      await expect(page.locator('[data-ui="target-label"]')).toHaveText('Ghế gỗ');
      const approach = await observation(page); evidence.push({ label: 'usable-chair-approach', ...approach });
      expect(approach.figure?.visible).toBe(true);
      await page.screenshot({ path: `${output}/runs/${runId}-occupied-chair-approach.png` });
      await page.keyboard.press('e');
      await expect(page.locator('[data-ui="toast"]')).toHaveText('Tú nhìn kỹ vật quen thuộc trong nhà.');
      await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
      const inspected = await observation(page); evidence.push({ label: 'native-readonly-inspect', ...inspected });
      expect(progress(inspected.state!)).toEqual(earnedProgress);
      const at = inspected.figure!.position;
      await route.look(at[0], at[1] + .95, at[2]);
      await page.screenshot({ path: `${output}/runs/${runId}-occupied-chair-seated-body.png` });
      await route.look(at[0], at[1] + .6, at[2]);
      await page.screenshot({ path: `${output}/runs/${runId}-occupied-chair-hips-knees.png` });
      evidence.push({ label: 'body-view', ...await observation(page) });
      expect(errors).toEqual([]); expect(hmr).toEqual([]); expect(navigations).toHaveLength(1); expect(snapshot()).toEqual(before);
      expect(createHash('sha256').update(readFileSync(profile)).digest('hex')).toBe(profileHash);
      complete = true;
    } finally {
      if (!page.isClosed()) evidence.push({ label: 'final-readonly-observation', ...await observation(page).catch(() => ({})) });
      const report = {
        kind: 'targeted changed occupied-chair native case; visual anatomy requires image review', runId, complete,
        profile, profileHash, before, after: snapshot(), errors, hmr, navigations, evidence,
        originalProfileUnchanged: createHash('sha256').update(readFileSync(profile)).digest('hex') === profileHash,
        note: 'Does not overwrite latest-earned/N3 or replay N1/N2 story; only off-step native inspection. No game progress/state writes.',
      };
      writeFileSync(`${output}/runs/${runId}-occupied-chair.json`, JSON.stringify(report, null, 2));
      await info.attach('occupied-chair-audit', { body: JSON.stringify(report), contentType: 'application/json' });
      route?.world.dispose();
    }
  });
});

test.describe('targeted key approach from earned N3 drawer checkpoint', () => {
  test.use({ storageState: `${output}/profiles/earned-night3-stage2.json` });
  test('native crouched key approach diagnoses the standing-only walking fixture', async ({ page }, info) => {
    test.setTimeout(180_000);
    expect(readFileSync('index.html', 'utf8')).toMatch(/src\/uncle-bay\/main\.ts/);
    const before = snapshot(), runId = new Date().toISOString().replaceAll(':', '-');
    const errors: string[] = [], hmr: string[] = [], nav: string[] = [], evidence: unknown[] = [];
    let route: Walking | undefined, collected = false;
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (/\[vite\].*(hot updated|page reload)/i.test(m.text())) hmr.push(m.text()); });
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) nav.push(frame.url()); });
    await observe(page);
    try {
      await page.goto('/'); await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
      await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
      await expect.poll(async () => (await observation(page)).player).toBeTruthy();
      expect((await observation(page)).state).toMatchObject({ night: 3, stage: 2, completedNights: [1, 2], drawers: { drawer: true } });
      await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } });
      route = new Walking(page); await route.target('drawer', 64);
      evidence.push({ label: 'native-standing-drawer', ...await observation(page) });
      await page.keyboard.down('c'); await seconds(page, null, .5);
      await route.sync();
      const key = route.world.targets.find(t => t.id === 'storage-key')!.object.getWorldPosition(new THREE.Vector3());
      await route.look(key.x, key.y, key.z);
      evidence.push({ label: 'native-crouch-key-aim', ...await observation(page) });
      await page.screenshot({ path: `${output}/runs/${runId}-crouched-key-aim.png` });
      await expect(page.locator('[data-ui="target-label"]')).toHaveText('Chìa khóa kho');
      await page.keyboard.press('e'); await seconds(page, null, .15);
      const after = await observation(page); evidence.push({ label: 'native-key-pickup', ...after });
      expect(after.state!.inventory).toContain('storage-key');
      expect(after.state).toMatchObject({ night: 3, stage: 2, completedNights: [1, 2] });
      expect(errors).toEqual([]); expect(hmr).toEqual([]); expect(nav).toHaveLength(1); expect(snapshot()).toEqual(before);
      await page.keyboard.up('c');
      // Only export storage that the native pickup actually earned; never edit a save.
      await page.context().storageState({ path: `${output}/profiles/earned-night3-key-collected.json` });
      await page.context().storageState({ path: earned });
      collected = true;
    } finally {
      await page.keyboard.up('c').catch(() => {});
      if (!page.isClosed()) evidence.push({ label: 'final-readonly-observation', ...await observation(page).catch(() => ({})) });
      const report = { kind: 'targeted native crouch diagnosis; no game-state/position writes', runId, collected, before, after: snapshot(), errors, hmr, nav, evidence };
      writeFileSync(`${output}/runs/${runId}-crouched-key.json`, JSON.stringify(report, null, 2));
      await info.attach('native-key-approach', { body: JSON.stringify(report), contentType: 'application/json' });
      route?.world.dispose();
    }
  });
});

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Page } from '@playwright/test';
import type { PerspectiveCamera, Scene } from 'three';
import { expect, test, readEarnedSave, readPlayerTelemetry, RealisticNavigator } from './test-support';

const QA = 'docs/qa/ma-giau-lac/cs6-repair';
const SELF = 'tests/e2e/ma-giau-lac/cs6-route.spec.ts';
const REFERENCE = 'docs/coordination/narrative-campaign/mgl-cam-02/24-freeze5-before-manifest.json';
const sha = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const write = (name: string, value: unknown) => fs.writeFileSync(path.join(QA, `23-${name}.json`), JSON.stringify(value, null, 2));

function sourceGuard() {
  const reference = JSON.parse(fs.readFileSync(REFERENCE, 'utf8')) as { files: { path: string; sha256: string }[] };
  const files = reference.files.map(file => ({ ...file, actual: sha(file.path) }));
  return { timestamp: new Date().toISOString(), testSha256: sha(SELF), referenceSha256: sha(REFERENCE),
    sourceCount: files.filter(file => file.path.startsWith('src/ma-giau-lac/')).length,
    referenceCount: files.length, mismatches: files.filter(file => file.sha256 !== file.actual), files };
}

async function frame(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
}

async function profileRead(page: Page) {
  return page.evaluate(() => {
    const profile = (window as unknown as { __mglProfile: {
      scene: Scene; camera: PerspectiveCamera; samples: unknown[];
      composer: { passes: { scene?: Scene; camera?: PerspectiveCamera }[] };
    } }).__mglProfile;
    if (!profile) throw new Error('Existing read-only profile missing');
    const passes = profile.composer.passes.filter(pass => pass.scene === profile.scene && pass.camera);
    if (passes.length !== 1) throw new Error('Actual render camera ambiguous');
    const render = passes[0].camera!;
    const position = (camera: PerspectiveCamera) => camera.matrixWorld.elements.slice(12, 15);
    const objectPosition = (name: string) => {
      const objects: number[][] = [];
      profile.scene.traverse(object => { if (object.name === name) objects.push(object.matrixWorld.elements.slice(12, 15)); });
      if (objects.length !== 1) throw new Error(`${name}: expected one object, got ${objects.length}`);
      return objects[0];
    };
    return { nativeFrame: profile.samples.length, nativeNow: performance.now(),
      phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
      movie: !document.querySelector<HTMLElement>('[data-panel="cutscene"]')?.hidden,
      locked: document.pointerLockElement instanceof HTMLCanvasElement,
      torchOn: profile.scene.getObjectByName('torch-lens-spotlight')?.visible,
      pitch: profile.camera.rotation.x * 180 / Math.PI,
      player: { uuid: profile.camera.uuid, position: position(profile.camera), quaternion: profile.camera.quaternion.toArray() },
      render: { uuid: render.uuid, position: position(render), quaternion: render.quaternion.toArray(), fov: render.fov, aspect: render.aspect },
      anchors: {
        lever: objectPosition('level06-bridge-lever'),
        flood: objectPosition('level05-flood-line-front-west'),
        doorway: objectPosition('level05-house-front-doorway-lintel'),
        lamp: objectPosition('level06-landing-oil-lantern-cage'),
      },
    };
  });
}

test('earned actual-input route reaches CS6 and captures its three native shots', async ({ page, runtimeFaults }) => {
  test.setTimeout(480_000);
  fs.mkdirSync(QA, { recursive: true });
  const before = sourceGuard();
  write('guard-before', before);
  expect(before.referenceCount).toBe(71);
  expect(before.sourceCount).toBe(49);
  expect(before.files.filter(file => file.path === SELF)).toHaveLength(1);
  expect(before.mismatches).toEqual([]);
  const started = Date.now();
  const trace: unknown[] = [];
  let stage = 'launch';
  let nav = new RealisticNavigator(page);
  let latestTelemetry: Awaited<ReturnType<typeof readPlayerTelemetry>> | null = null;
  let lastTarget: unknown = null;
  let result: Record<string, unknown> = { status: 'RUNNING' };
  const record = async (label: string) => {
    const entry = { label, wallMs: Date.now() - started, telemetry: latestTelemetry,
      save: await readEarnedSave(page), profile: await profileRead(page),
      ui: await page.locator('[data-value="objective"], [data-value="target-label"], [data-value="toast"]').allTextContents() };
    trace.push(entry);
    write('trace', trace);
    console.log(`CS6_ROUTE ${label} ${JSON.stringify(entry)}`);
  };
  const control = async () => {
    if (await page.locator('[data-panel="cutscene"]').isVisible()) {
      const save = await readEarnedSave(page);
      const seen = save?.state?.seenCutscenes ?? [];
      expect(seen.at(-1), 'Only CS1–CS5 may be skipped during navigation').not.toBe('cs6');
      await record(`skip-${seen.at(-1)}`);
      await page.keyboard.press('Space');
      await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
    }
    const p = await profileRead(page);
    expect(p.phase, `stage=${stage}; alive and playing`).toBe('playing');
    if (!p.locked) {
      await page.mouse.move(640, 400);
      await page.locator('canvas').click({ position: { x: 640, y: 400 } });
      nav = new RealisticNavigator(page);
      await nav.init();
      await frame(page);
      expect((await profileRead(page)).locked, `stage=${stage}; actual pointer lock after canvas click`).toBe(true);
    }
  };
  const telemetry = async () => {
    await control();
    latestTelemetry = await readPlayerTelemetry(page);
    return latestTelemetry;
  };
  const wrap = (degrees: number) => ((degrees + 540) % 360) - 180;
  const look = async (yaw: number, pitch = 0) => {
    for (let i = 0; i < 5; i++) {
      const t = await telemetry();
      const p = await profileRead(page);
      const dyaw = wrap(yaw - t.yawDeg);
      const dpitch = pitch - p.pitch;
      if (Math.abs(dyaw) < 2 && Math.abs(dpitch) < 1) return;
      await nav.turnBy(dyaw, dpitch);
      await frame(page);
    }
    const t = await telemetry();
    expect(Math.abs(wrap(yaw - t.yawDeg)), `stage=${stage}; corrective mouse look`).toBeLessThan(4);
  };
  const walk = async (x: number, z: number, stop = 0.45, maxSteps = 55) => {
    stage = `walk:${x},${z}`;
    lastTarget = { x, z, stop };
    let stalled = 0;
    let corrections = 0;
    for (let i = 0; i < maxSteps; i++) {
      const t = await telemetry();
      const distance = Math.hypot(x - t.x, z - t.z);
      if (distance < stop) { await record(`arrived:${x},${z}`); return; }
      await look(Math.atan2(t.x - x, t.z - z) * 180 / Math.PI);
      const duration = Math.min(500, Math.max(90, (distance - stop + 0.06) / 3.2 * 1000));
      await nav.walkBurst(duration, true);
      const after = await telemetry();
      stalled = Math.hypot(after.x - t.x, after.z - t.z) < 0.08 ? stalled + 1 : 0;
      if (stalled >= 3) {
        if (++corrections > 2) throw new Error(`Bounded route stuck at ${stage}: ${JSON.stringify(after)}`);
        await record(`corrective-strafe-${corrections}`);
        const key = corrections === 1 ? 'KeyA' : 'KeyD';
        await page.keyboard.down(key);
        await page.waitForTimeout(corrections === 1 ? 450 : 900);
        await page.keyboard.up(key);
        stalled = 0;
      }
    }
    throw new Error(`Bounded waypoint not reached: ${JSON.stringify(lastTarget)}`);
  };
  const inspect = async (name: string, id: string, clue: string, expectedClues: string[]) => {
    stage = `inspect:${id}`;
    const point = await page.evaluate(objectName => {
      const scene = (window as unknown as { __mglProfile: { scene: Scene } }).__mglProfile.scene;
      const all: number[][] = [];
      scene.traverse(object => { if (object.name === objectName) all.push(object.matrixWorld.elements.slice(12, 15)); });
      if (all.length !== 1) throw new Error(`Ambiguous interaction object ${objectName}`);
      return all[0];
    }, name);
    lastTarget = { id, point };
    const t = await telemetry();
    const yaw = Math.atan2(t.x - point[0], t.z - point[2]) * 180 / Math.PI;
    const pitch = Math.atan2(point[1] - t.y, Math.hypot(point[0] - t.x, point[2] - t.z)) * 180 / Math.PI;
    let found = false;
    for (const [dx, dy] of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3], [-6, 0], [6, 0]]) {
      await look(yaw + dx, pitch + dy);
      const hit = await telemetry();
      if (hit.lookingAt === id && await page.locator('[data-value="prompt"]').isVisible()) { found = true; break; }
    }
    expect(found, `Actual crosshair must reach ${id}; target=${JSON.stringify(lastTarget)}`).toBe(true);
    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await readEarnedSave(page))?.state?.clues).toContain(clue);
    expect((await readEarnedSave(page)).state.clues).toEqual(expectedClues);
    await record(`earned:${clue}`);
    await look(yaw, 0);
  };
  const seen = async (id: string) => {
    await control();
    expect((await readEarnedSave(page))?.state?.seenCutscenes, `Earned chain ${id}`).toContain(id);
  };
  try {
    await page.goto('/?profile=1');
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
    await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
    await control();
    await seen('cs1');
    await page.keyboard.press('KeyF');
    await walk(-0.65, 1.6);
    await inspect('map-note', 'map-note', 'paper-map', ['paper-map']);
    await walk(0, 0.4);
    await look(0);
    await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
    await walk(0, -2.8);
    await walk(-7.8, -3.1, 0.35);
    await seen('cs2');
    await inspect('level02-well-paper-sheet', 'level02-well-paper', 'clue-well-youngest', ['paper-map', 'clue-well-youngest']);
    await walk(0, -2.6);
    await walk(13.4, -2.6);
    await seen('cs3');
    await walk(16, -2.8, 0.4);
    await inspect('level03-yard-missing-child-notice', 'level03-yard-notice', 'clue-yard-household', ['paper-map', 'clue-well-youngest', 'clue-yard-household']);
    await walk(13.4, -4.4);
    await walk(13.4, -8.5);
    await walk(15, -10.5);
    await walk(16.4, -12.2);
    await seen('cs4');
    await walk(16.4, -15.3);
    await walk(0, -15.3);
    await walk(-12.9, -15.3);
    await walk(-13.1, -13.9);
    await walk(-14.8, -13.6);
    await walk(-14.8, -12.1, 0.25);
    await seen('cs5');
    await walk(-14.8, -11.5, 0.2);
    await walk(-15.5, -11.5, 0.2);
    await inspect('level05-pond-house-letter', 'level05-pond-house-letter', 'clue-pond-brothers', ['paper-map', 'clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers']);
    expect((await readEarnedSave(page)).state.completedLandmarks).toEqual(['well', 'communal-yard', 'pond']);
    expect((await readEarnedSave(page)).state.checkpoint).toBe('pond');
    await walk(-14.8, -11.5, 0.2);
    await walk(-14.8, -13.6, 0.25);
    await record('pond-earned-before-level06');
    // Pause/resume uses the real UI to persist the naturally ended hunt for provenance.
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
    await expect(page.locator('[data-phase]')).toHaveCount(1, { timeout: 2000 });
    await expect(page.locator('[data-phase]').first()).toHaveAttribute('data-phase', 'playing', { timeout: 2000 });
    await control();
    expect((await readEarnedSave(page)).state.ghost.phase).toBe('hidden');
    if (!(await profileRead(page)).torchOn) await page.keyboard.press('KeyF');
    stage = 'enter-level06';
    await look(0);
    for (let i = 0; i < 25 && !(await page.locator('[data-panel="cutscene"]').isVisible()); i++) {
      await nav.walkBurst(150, false);
      if (!(await page.locator('[data-panel="cutscene"]').isVisible())) latestTelemetry = await readPlayerTelemetry(page);
    }
    await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
    expect((await readEarnedSave(page)).state.seenCutscenes).toEqual(['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6']);
    stage = 'capture-actual-CS6';
    await record('cs6-start');
    const movieStart = await profileRead(page);
    const earnedBeforeMovie = await readEarnedSave(page);
    expect(movieStart.movie).toBe(true);
    const captures: unknown[] = [];
    const fixedShots = {
      A: [-14.825606694, 1.6, -15.688909741],
      B: [-18.610000017, 1.6, -6.85],
    };
    const distance = (a: number[], b: number[]) => Math.hypot(...a.map((value, index) => value - b[index]));
    const captured = new Set<string>();
    const capture = async (shot: string, beforeShot: Awaited<ReturnType<typeof profileRead>>,
      measurement: Record<string, number>, fixedPosition?: number[]) => {
      const file = `23-cs6-current-${shot.toLowerCase()}.png`;
      const target = path.join(QA, file);
      await page.screenshot({ path: target });
      const afterShot = await profileRead(page);
      for (const snapshot of [beforeShot, afterShot]) {
        expect(snapshot.movie, `${shot}: screenshot stays inside the actual movie`).toBe(true);
        expect(snapshot.phase).toBe('playing');
        expect(snapshot.render.uuid, `${shot}: actual cinematic camera`).not.toBe(snapshot.player.uuid);
        expect(snapshot.torchOn, `${shot}: actual torch state is preserved`).toBe(movieStart.torchOn);
        if (fixedPosition) expect(distance(snapshot.render.position, fixedPosition), `${shot}: fixed pose`).toBeLessThanOrEqual(.0001);
      }
      expect(afterShot.nativeFrame).toBeGreaterThanOrEqual(beforeShot.nativeFrame);
      captures.push({ shot, file, sha256: sha(target), ...measurement, before: beforeShot, after: afterShot });
      captured.add(shot);
      write('captures', captures);
      console.log(`CS6_ROUTE captured-${shot} nativeFrames=${beforeShot.nativeFrame}-${afterShot.nativeFrame}`);
    };
    const captureStart = Date.now();
    let movieEnd: Awaited<ReturnType<typeof profileRead>> | null = null;
    while (Date.now() - captureStart < 65_000) {
      const snapshot = await profileRead(page);
      if (!snapshot.movie) { movieEnd = snapshot; break; }
      expect(snapshot.phase).toBe('playing');
      expect(snapshot.render.uuid, 'A visible movie must use the cinematic camera').not.toBe(snapshot.player.uuid);
      for (const [shot, position] of Object.entries(fixedShots)) {
        if (captured.has(shot)) continue;
        const fixedDistance = distance(snapshot.render.position, position);
        if (fixedDistance <= .0001) await capture(shot, snapshot, { fixedDistance }, position);
      }
      if (!captured.has('C')) {
        const from = snapshot.anchors.lamp.map((value, index) => value + [.7, .2, .7][index]);
        const to = snapshot.anchors.lamp.map((value, index) => value + [.2, .3, .4][index]);
        const delta = to.map((value, index) => value - from[index]);
        const deltaSquared = delta.reduce((sum, value) => sum + value * value, 0);
        expect(deltaSquared, 'Only moving shot C uses a nonzero line fit').toBeGreaterThan(0);
        const relative = snapshot.render.position.map((value, index) => value - from[index]);
        const t = relative.reduce((sum, value, index) => sum + value * delta[index], 0) / deltaSquared;
        const error = Math.hypot(...relative.map((value, index) => value - t * delta[index]));
        if (t >= .30 && t <= .75 && error < .04) await capture('C', snapshot, { t, error });
      }
      await frame(page);
    }
    expect([...captured]).toEqual(['A', 'B', 'C']);
    expect(movieEnd, 'The real movie must finish within the bounded observer window').not.toBeNull();
    const finished = movieEnd!;
    expect(finished.movie).toBe(false);
    expect(finished.phase).toBe('playing');
    expect(finished.render.uuid, 'Gameplay camera is restored after the movie').toBe(finished.player.uuid);
    for (const index of [0, 2]) expect(finished.player.position[index]).toBeCloseTo(movieStart.player.position[index], 7);
    // Standing eye bob settles toward 1.6m on the first gameplay frame after restoration.
    expect(Math.abs(finished.player.position[1] - movieStart.player.position[1])).toBeLessThanOrEqual(.01);
    finished.player.quaternion.forEach((value, index) => expect(value).toBeCloseTo(movieStart.player.quaternion[index], 7));
    expect(await readEarnedSave(page), 'All earned clues, checkpoint and seen IDs survive the movie').toEqual(earnedBeforeMovie);
    await record('cs6-finished');
    expect(runtimeFaults).toEqual([]);
    result = { status: 'PASS', captures, movieStart, movieEnd, earnedBeforeMovie, runtimeFaults: [...runtimeFaults], wallMs: Date.now() - started };
  } catch (error) {
    result = { status: 'FAIL', stage, error: String(error), lastTarget, latestTelemetry, runtimeFaults: [...runtimeFaults], wallMs: Date.now() - started };
    try { await record(`failure:${stage}`); } catch (probeError) { result.probeError = String(probeError); }
    try { await page.screenshot({ path: path.join(QA, '23-route-failure.png') }); } catch (imageError) { result.imageError = String(imageError); }
    throw error;
  } finally {
    const after = sourceGuard();
    write('guard-after', after);
    result.guard = { mismatches: after.mismatches, testUnchanged: before.testSha256 === after.testSha256,
      referenceUnchanged: before.referenceSha256 === after.referenceSha256 };
    write('route-result', result);
    expect(after.mismatches).toEqual([]);
    expect(after.testSha256).toBe(before.testSha256);
    expect(after.referenceSha256).toBe(before.referenceSha256);
  }
});

# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cs6-route.spec.ts >> earned actual-input route reaches CS6 and captures its three native shots
- Location: tests\e2e\ma-giau-lac\cs6-route.spec.ts:61:1

# Error details

```
Error: stage=walk:-14.8,-13.6; alive and playing

expect(received).toBe(expected) // Object.is equality

Expected: "playing"
Received: "paused"
```

# Page snapshot

```yaml
- generic:
  - main "MA GIẤU — LẠC":
    - generic:
      - generic:
        - region "Thông tin trong trò chơi":
          - generic "MỤC TIÊU HIỆN TẠI":
            - paragraph: MỤC TIÊU HIỆN TẠI
            - paragraph: Theo dải vải tới miếu, gọi đúng tên đứa trẻ.
          - generic [aria-hidden]:
            - generic: MA GIẤU — LẠC
            - generic: ĐANG THEO DÕI
          - complementary "Phím điều khiển":
            - generic:
              - generic: W
              - generic: A
              - generic: S
              - generic: D
              - text: Di chuyển
            - generic: Chuột nhìn quanh
            - generic:
              - generic: Shift
              - text: Chạy
            - generic:
              - generic: E
              - text: Tương tác
            - generic:
              - generic: Q
              - text: Hé cửa khi đang nhìn cửa
            - generic:
              - generic: F
              - text: Đèn pin
            - generic:
              - generic: Esc
              - text: Tạm dừng
          - button "Tạm dừng trò chơi" [ref=e2] [cursor=pointer]: Tạm dừng
        - status: "DEV: x=-14.80 y=1.60 z=-13.47 yaw=360°"
```

# Test source

```ts
  1   | import fs from 'node:fs';
  2   | import path from 'node:path';
  3   | import crypto from 'node:crypto';
  4   | import type { Page } from '@playwright/test';
  5   | import type { PerspectiveCamera, Scene } from 'three';
  6   | import { expect, test, readEarnedSave, readPlayerTelemetry, RealisticNavigator } from './test-support';
  7   | 
  8   | const QA = 'docs/qa/ma-giau-lac/cs6-repair';
  9   | const SELF = 'tests/e2e/ma-giau-lac/cs6-route.spec.ts';
  10  | const REFERENCE = 'docs/coordination/narrative-campaign/mgl-cam-02/22-freeze4-before-manifest.json';
  11  | const sha = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  12  | const write = (name: string, value: unknown) => fs.writeFileSync(path.join(QA, `21-${name}.json`), JSON.stringify(value, null, 2));
  13  | 
  14  | function sourceGuard() {
  15  |   const reference = JSON.parse(fs.readFileSync(REFERENCE, 'utf8')) as { files: { path: string; sha256: string }[] };
  16  |   const files = reference.files.map(file => ({ ...file, actual: sha(file.path) }));
  17  |   return { timestamp: new Date().toISOString(), testSha256: sha(SELF), referenceSha256: sha(REFERENCE),
  18  |     sourceCount: files.filter(file => file.path.startsWith('src/ma-giau-lac/')).length,
  19  |     referenceCount: files.length, mismatches: files.filter(file => file.sha256 !== file.actual), files };
  20  | }
  21  | 
  22  | async function frame(page: Page) {
  23  |   await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  24  | }
  25  | 
  26  | async function profileRead(page: Page) {
  27  |   return page.evaluate(() => {
  28  |     const profile = (window as unknown as { __mglProfile: {
  29  |       scene: Scene; camera: PerspectiveCamera; samples: unknown[];
  30  |       composer: { passes: { scene?: Scene; camera?: PerspectiveCamera }[] };
  31  |     } }).__mglProfile;
  32  |     if (!profile) throw new Error('Existing read-only profile missing');
  33  |     const passes = profile.composer.passes.filter(pass => pass.scene === profile.scene && pass.camera);
  34  |     if (passes.length !== 1) throw new Error('Actual render camera ambiguous');
  35  |     const render = passes[0].camera!;
  36  |     const position = (camera: PerspectiveCamera) => camera.matrixWorld.elements.slice(12, 15);
  37  |     const objectPosition = (name: string) => {
  38  |       const objects: number[][] = [];
  39  |       profile.scene.traverse(object => { if (object.name === name) objects.push(object.matrixWorld.elements.slice(12, 15)); });
  40  |       if (objects.length !== 1) throw new Error(`${name}: expected one object, got ${objects.length}`);
  41  |       return objects[0];
  42  |     };
  43  |     return { nativeFrame: profile.samples.length, nativeNow: performance.now(),
  44  |       phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
  45  |       movie: !document.querySelector<HTMLElement>('[data-panel="cutscene"]')?.hidden,
  46  |       locked: document.pointerLockElement instanceof HTMLCanvasElement,
  47  |       torchOn: profile.scene.getObjectByName('torch-lens-spotlight')?.visible,
  48  |       pitch: profile.camera.rotation.x * 180 / Math.PI,
  49  |       player: { uuid: profile.camera.uuid, position: position(profile.camera), quaternion: profile.camera.quaternion.toArray() },
  50  |       render: { uuid: render.uuid, position: position(render), quaternion: render.quaternion.toArray(), fov: render.fov, aspect: render.aspect },
  51  |       anchors: {
  52  |         lever: objectPosition('level06-bridge-lever'),
  53  |         flood: objectPosition('level05-flood-line-front-west'),
  54  |         doorway: objectPosition('level05-house-front-doorway-lintel'),
  55  |         lamp: objectPosition('level06-landing-oil-lantern-cage'),
  56  |       },
  57  |     };
  58  |   });
  59  | }
  60  | 
  61  | test('earned actual-input route reaches CS6 and captures its three native shots', async ({ page, runtimeFaults }) => {
  62  |   test.setTimeout(480_000);
  63  |   fs.mkdirSync(QA, { recursive: true });
  64  |   const before = sourceGuard();
  65  |   write('guard-before', before);
  66  |   expect(before.referenceCount).toBe(71);
  67  |   expect(before.sourceCount).toBe(49);
  68  |   expect(before.files.filter(file => file.path === SELF)).toHaveLength(1);
  69  |   expect(before.mismatches).toEqual([]);
  70  |   const started = Date.now();
  71  |   const trace: unknown[] = [];
  72  |   let stage = 'launch';
  73  |   let nav = new RealisticNavigator(page);
  74  |   let latestTelemetry: Awaited<ReturnType<typeof readPlayerTelemetry>> | null = null;
  75  |   let lastTarget: unknown = null;
  76  |   let result: Record<string, unknown> = { status: 'RUNNING' };
  77  |   const record = async (label: string) => {
  78  |     const entry = { label, wallMs: Date.now() - started, telemetry: latestTelemetry,
  79  |       save: await readEarnedSave(page), profile: await profileRead(page),
  80  |       ui: await page.locator('[data-value="objective"], [data-value="target-label"], [data-value="toast"]').allTextContents() };
  81  |     trace.push(entry);
  82  |     write('trace', trace);
  83  |     console.log(`CS6_ROUTE ${label} ${JSON.stringify(entry)}`);
  84  |   };
  85  |   const control = async () => {
  86  |     if (await page.locator('[data-panel="cutscene"]').isVisible()) {
  87  |       const save = await readEarnedSave(page);
  88  |       const seen = save?.state?.seenCutscenes ?? [];
  89  |       expect(seen.at(-1), 'Only CS1–CS5 may be skipped during navigation').not.toBe('cs6');
  90  |       await record(`skip-${seen.at(-1)}`);
  91  |       await page.keyboard.press('Space');
  92  |       await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  93  |     }
  94  |     const p = await profileRead(page);
> 95  |     expect(p.phase, `stage=${stage}; alive and playing`).toBe('playing');
      |                                                          ^ Error: stage=walk:-14.8,-13.6; alive and playing
  96  |     if (!p.locked) {
  97  |       await page.mouse.move(640, 400);
  98  |       await page.locator('canvas').click({ position: { x: 640, y: 400 } });
  99  |       nav = new RealisticNavigator(page);
  100 |       await nav.init();
  101 |       await frame(page);
  102 |       expect((await profileRead(page)).locked, `stage=${stage}; actual pointer lock after canvas click`).toBe(true);
  103 |     }
  104 |   };
  105 |   const telemetry = async () => {
  106 |     await control();
  107 |     latestTelemetry = await readPlayerTelemetry(page);
  108 |     return latestTelemetry;
  109 |   };
  110 |   const wrap = (degrees: number) => ((degrees + 540) % 360) - 180;
  111 |   const look = async (yaw: number, pitch = 0) => {
  112 |     for (let i = 0; i < 5; i++) {
  113 |       const t = await telemetry();
  114 |       const p = await profileRead(page);
  115 |       const dyaw = wrap(yaw - t.yawDeg);
  116 |       const dpitch = pitch - p.pitch;
  117 |       if (Math.abs(dyaw) < 2 && Math.abs(dpitch) < 1) return;
  118 |       await nav.turnBy(dyaw, dpitch);
  119 |       await frame(page);
  120 |     }
  121 |     const t = await telemetry();
  122 |     expect(Math.abs(wrap(yaw - t.yawDeg)), `stage=${stage}; corrective mouse look`).toBeLessThan(4);
  123 |   };
  124 |   const walk = async (x: number, z: number, stop = 0.45, maxSteps = 55) => {
  125 |     stage = `walk:${x},${z}`;
  126 |     lastTarget = { x, z, stop };
  127 |     let stalled = 0;
  128 |     let corrections = 0;
  129 |     for (let i = 0; i < maxSteps; i++) {
  130 |       const t = await telemetry();
  131 |       const distance = Math.hypot(x - t.x, z - t.z);
  132 |       if (distance < stop) { await record(`arrived:${x},${z}`); return; }
  133 |       await look(Math.atan2(t.x - x, t.z - z) * 180 / Math.PI);
  134 |       const duration = Math.min(500, Math.max(90, (distance - stop + 0.06) / 3.2 * 1000));
  135 |       await nav.walkBurst(duration, true);
  136 |       const after = await telemetry();
  137 |       stalled = Math.hypot(after.x - t.x, after.z - t.z) < 0.08 ? stalled + 1 : 0;
  138 |       if (stalled >= 3) {
  139 |         if (++corrections > 2) throw new Error(`Bounded route stuck at ${stage}: ${JSON.stringify(after)}`);
  140 |         await record(`corrective-strafe-${corrections}`);
  141 |         const key = corrections === 1 ? 'KeyA' : 'KeyD';
  142 |         await page.keyboard.down(key);
  143 |         await page.waitForTimeout(corrections === 1 ? 450 : 900);
  144 |         await page.keyboard.up(key);
  145 |         stalled = 0;
  146 |       }
  147 |     }
  148 |     throw new Error(`Bounded waypoint not reached: ${JSON.stringify(lastTarget)}`);
  149 |   };
  150 |   const inspect = async (name: string, id: string, clue: string, expectedClues: string[]) => {
  151 |     stage = `inspect:${id}`;
  152 |     const point = await page.evaluate(objectName => {
  153 |       const scene = (window as unknown as { __mglProfile: { scene: Scene } }).__mglProfile.scene;
  154 |       const all: number[][] = [];
  155 |       scene.traverse(object => { if (object.name === objectName) all.push(object.matrixWorld.elements.slice(12, 15)); });
  156 |       if (all.length !== 1) throw new Error(`Ambiguous interaction object ${objectName}`);
  157 |       return all[0];
  158 |     }, name);
  159 |     lastTarget = { id, point };
  160 |     const t = await telemetry();
  161 |     const yaw = Math.atan2(t.x - point[0], t.z - point[2]) * 180 / Math.PI;
  162 |     const pitch = Math.atan2(point[1] - t.y, Math.hypot(point[0] - t.x, point[2] - t.z)) * 180 / Math.PI;
  163 |     let found = false;
  164 |     for (const [dx, dy] of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3], [-6, 0], [6, 0]]) {
  165 |       await look(yaw + dx, pitch + dy);
  166 |       const hit = await telemetry();
  167 |       if (hit.lookingAt === id && await page.locator('[data-value="prompt"]').isVisible()) { found = true; break; }
  168 |     }
  169 |     expect(found, `Actual crosshair must reach ${id}; target=${JSON.stringify(lastTarget)}`).toBe(true);
  170 |     await page.keyboard.press('KeyE');
  171 |     await expect.poll(async () => (await readEarnedSave(page))?.state?.clues).toContain(clue);
  172 |     expect((await readEarnedSave(page)).state.clues).toEqual(expectedClues);
  173 |     await record(`earned:${clue}`);
  174 |     await look(yaw, 0);
  175 |   };
  176 |   const seen = async (id: string) => {
  177 |     await control();
  178 |     expect((await readEarnedSave(page))?.state?.seenCutscenes, `Earned chain ${id}`).toContain(id);
  179 |   };
  180 |   try {
  181 |     await page.goto('/?profile=1');
  182 |     await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  183 |     await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  184 |     await control();
  185 |     await seen('cs1');
  186 |     await page.keyboard.press('KeyF');
  187 |     await walk(-0.65, 1.6);
  188 |     await inspect('map-note', 'map-note', 'paper-map', ['paper-map']);
  189 |     await walk(0, 0.4);
  190 |     await look(0);
  191 |     await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  192 |     await page.keyboard.press('KeyE');
  193 |     await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  194 |     await walk(0, -2.8);
  195 |     await walk(-7.8, -3.1, 0.35);
```
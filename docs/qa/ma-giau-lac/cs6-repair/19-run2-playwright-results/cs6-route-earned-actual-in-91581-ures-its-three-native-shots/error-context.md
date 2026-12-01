# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cs6-route.spec.ts >> earned actual-input route reaches CS6 and captures its three native shots
- Location: tests\e2e\ma-giau-lac\cs6-route.spec.ts:61:1

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "40fdfbc8-98b8-4e6b-9c3d-624288acf912"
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
```

# Test source

```ts
  144 |         stalled = 0;
  145 |       }
  146 |     }
  147 |     throw new Error(`Bounded waypoint not reached: ${JSON.stringify(lastTarget)}`);
  148 |   };
  149 |   const inspect = async (name: string, id: string, clue: string, expectedClues: string[]) => {
  150 |     stage = `inspect:${id}`;
  151 |     const point = await page.evaluate(objectName => {
  152 |       const scene = (window as unknown as { __mglProfile: { scene: Scene } }).__mglProfile.scene;
  153 |       const all: number[][] = [];
  154 |       scene.traverse(object => { if (object.name === objectName) all.push(object.matrixWorld.elements.slice(12, 15)); });
  155 |       if (all.length !== 1) throw new Error(`Ambiguous interaction object ${objectName}`);
  156 |       return all[0];
  157 |     }, name);
  158 |     lastTarget = { id, point };
  159 |     const t = await telemetry();
  160 |     const yaw = Math.atan2(t.x - point[0], t.z - point[2]) * 180 / Math.PI;
  161 |     const pitch = Math.atan2(point[1] - t.y, Math.hypot(point[0] - t.x, point[2] - t.z)) * 180 / Math.PI;
  162 |     let found = false;
  163 |     for (const [dx, dy] of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3], [-6, 0], [6, 0]]) {
  164 |       await look(yaw + dx, pitch + dy);
  165 |       const hit = await telemetry();
  166 |       if (hit.lookingAt === id && await page.locator('[data-value="prompt"]').isVisible()) { found = true; break; }
  167 |     }
  168 |     expect(found, `Actual crosshair must reach ${id}; target=${JSON.stringify(lastTarget)}`).toBe(true);
  169 |     await page.keyboard.press('KeyE');
  170 |     await expect.poll(async () => (await readEarnedSave(page))?.state?.clues).toContain(clue);
  171 |     expect((await readEarnedSave(page)).state.clues).toEqual(expectedClues);
  172 |     await record(`earned:${clue}`);
  173 |     await look(yaw, 0);
  174 |   };
  175 |   const seen = async (id: string) => {
  176 |     await control();
  177 |     expect((await readEarnedSave(page))?.state?.seenCutscenes, `Earned chain ${id}`).toContain(id);
  178 |   };
  179 |   try {
  180 |     await page.goto('/?profile=1');
  181 |     await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  182 |     await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  183 |     await control();
  184 |     await seen('cs1');
  185 |     await page.keyboard.press('KeyF');
  186 |     await walk(-0.65, 1.6);
  187 |     await inspect('map-note', 'map-note', 'paper-map', ['paper-map']);
  188 |     await walk(0, 0.4);
  189 |     await look(0);
  190 |     await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  191 |     await page.keyboard.press('KeyE');
  192 |     await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  193 |     await walk(0, -2.8);
  194 |     await walk(-7.8, -3.1, 0.35);
  195 |     await seen('cs2');
  196 |     await inspect('level02-well-paper-sheet', 'level02-well-paper', 'clue-well-youngest', ['paper-map', 'clue-well-youngest']);
  197 |     await walk(0, -2.6);
  198 |     await walk(13.4, -2.6);
  199 |     await seen('cs3');
  200 |     await walk(16, -2.8, 0.4);
  201 |     await inspect('level03-yard-missing-child-notice', 'level03-yard-notice', 'clue-yard-household', ['paper-map', 'clue-well-youngest', 'clue-yard-household']);
  202 |     await walk(13.4, -4.4);
  203 |     await walk(13.4, -8.5);
  204 |     await walk(15, -10.5);
  205 |     await walk(16.4, -12.2);
  206 |     await seen('cs4');
  207 |     await walk(16.4, -15.3);
  208 |     await walk(0, -15.3);
  209 |     await walk(-12.9, -15.3);
  210 |     await walk(-13.1, -13.9);
  211 |     await walk(-14.8, -13.6);
  212 |     await walk(-14.8, -12.1, 0.25);
  213 |     await seen('cs5');
  214 |     await walk(-14.8, -11.5, 0.2);
  215 |     await walk(-15.5, -11.5, 0.2);
  216 |     await inspect('level05-pond-house-letter', 'level05-pond-house-letter', 'clue-pond-brothers', ['paper-map', 'clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers']);
  217 |     expect((await readEarnedSave(page)).state.completedLandmarks).toEqual(['well', 'communal-yard', 'pond']);
  218 |     expect((await readEarnedSave(page)).state.checkpoint).toBe('pond');
  219 |     await walk(-14.8, -11.5, 0.2);
  220 |     await walk(-14.8, -13.6, 0.25);
  221 |     await record('pond-earned-before-level06');
  222 |     // Pause/resume uses the real UI to persist the naturally ended hunt for provenance.
  223 |     await page.keyboard.press('Escape');
  224 |     await page.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
  225 |     await control();
  226 |     expect((await readEarnedSave(page)).state.ghost.phase).toBe('hidden');
  227 |     if (!(await profileRead(page)).torchOn) await page.keyboard.press('KeyF');
  228 |     stage = 'enter-level06';
  229 |     await look(0);
  230 |     for (let i = 0; i < 25 && !(await page.locator('[data-panel="cutscene"]').isVisible()); i++) {
  231 |       await nav.walkBurst(150, false);
  232 |       if (!(await page.locator('[data-panel="cutscene"]').isVisible())) latestTelemetry = await readPlayerTelemetry(page);
  233 |     }
  234 |     await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  235 |     expect((await readEarnedSave(page)).state.seenCutscenes).toEqual(['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6']);
  236 |     stage = 'capture-actual-CS6';
  237 |     await record('cs6-start');
  238 |     const captures: unknown[] = [];
  239 |     const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i]);
  240 |     const captureStart = Date.now();
  241 |     const captured = new Set<string>();
  242 |     while (await page.locator('[data-panel="cutscene"]').isVisible() && Date.now() - captureStart < 65_000) {
  243 |       const p = await profileRead(page);
> 244 |       expect(p.render.uuid).not.toBe(p.player.uuid);
      |                                 ^ Error: expect(received).not.toBe(expected) // Object.is equality
  245 |       const a = p.anchors;
  246 |       const endpoints = {
  247 |         A: [add(a.lever, [.75, .6, .6]), add(a.lever, [.3, .7, .3])],
  248 |         B: [add(a.flood, [.8, .3, 1]), add(a.doorway, [.3, .3, 1.2])],
  249 |         C: [add(a.lamp, [.7, .2, .7]), add(a.lamp, [.2, .3, .4])],
  250 |       };
  251 |       for (const [shot, [from, to]] of Object.entries(endpoints)) {
  252 |         if (captured.has(shot)) continue;
  253 |         const delta = to.map((v, i) => v - from[i]);
  254 |         const relative = p.render.position.map((v, i) => v - from[i]);
  255 |         const t = relative.reduce((sum, v, i) => sum + v * delta[i], 0) / delta.reduce((sum, v) => sum + v * v, 0);
  256 |         const error = Math.hypot(...relative.map((v, i) => v - t * delta[i]));
  257 |         if (t >= .30 && t <= .75 && error < .04) {
  258 |           const file = `19-cs6-current-${shot.toLowerCase()}.png`;
  259 |           await page.screenshot({ path: path.join(QA, file) });
  260 |           captures.push({ shot, file, t, error, before: p, after: await profileRead(page) });
  261 |           captured.add(shot);
  262 |           write('captures', captures);
  263 |           console.log(`CS6_ROUTE captured-${shot} nativeFrame=${p.nativeFrame}`);
  264 |         }
  265 |       }
  266 |       await frame(page);
  267 |     }
  268 |     expect([...captured]).toEqual(['A', 'B', 'C']);
  269 |     await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  270 |     await record('cs6-finished');
  271 |     expect(runtimeFaults).toEqual([]);
  272 |     result = { status: 'PASS', captures, wallMs: Date.now() - started };
  273 |   } catch (error) {
  274 |     result = { status: 'FAIL', stage, error: String(error), lastTarget, latestTelemetry, runtimeFaults: [...runtimeFaults], wallMs: Date.now() - started };
  275 |     try { await record(`failure:${stage}`); } catch (probeError) { result.probeError = String(probeError); }
  276 |     try { await page.screenshot({ path: path.join(QA, '19-route-failure.png') }); } catch (imageError) { result.imageError = String(imageError); }
  277 |     throw error;
  278 |   } finally {
  279 |     const after = sourceGuard();
  280 |     write('guard-after', after);
  281 |     result.guard = { mismatches: after.mismatches, testUnchanged: before.testSha256 === after.testSha256,
  282 |       referenceUnchanged: before.referenceSha256 === after.referenceSha256 };
  283 |     write('route-result', result);
  284 |     expect(after.mismatches).toEqual([]);
  285 |     expect(after.testSha256).toBe(before.testSha256);
  286 |     expect(after.referenceSha256).toBe(before.referenceSha256);
  287 |   }
  288 | });
  289 | 
```
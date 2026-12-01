# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cutscene-light.spec.ts >> preserves the earned flashlight light and beam during paused CS1 replay while only hiding FPS geometry
- Location: tests\e2e\ma-giau-lac\cutscene-light.spec.ts:146:1

# Error details

```
Error: Earned torch state is preserved: presenting must not turn the real spotlight off

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: Spotlight must also remain visible through every ancestor when torch is on

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: Paused replay preserves actual spotlight intensity

expect(received).toBeCloseTo(expected, precision)

Expected: 420
Received: 0

Expected precision:    7
Expected difference: < 0.00000005
Received difference:   420
```

```
Error: expect(received).toBeCloseTo(expected, precision)

Expected: 1319.4689145077132
Received: 0

Expected precision:    7
Expected difference: < 0.00000005
Received difference:   1319.4689145077132
```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: Paused replay retains beam power from the real charge

expect(received).toBeCloseTo(expected, precision)

Expected: 1
Received: 0

Expected precision:    7
Expected difference: < 0.00000005
Received difference:   1
```

```
Error: Beam clipping length is preserved during paused presentation

expect(received).toBeCloseTo(expected, precision)

Expected: 4.968999999850989
Received: 0

Expected precision:    6
Expected difference: < 0.0000005
Received difference:   4.968999999850989
```

```
Error: Only owned FPS geometry materials are hidden during the movie

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: Only owned FPS geometry materials are hidden during the movie

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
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
            - paragraph: Xem tờ họa đồ trên chiếc xe kéo cạnh cổng.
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
  24  |     const all: Object3D[] = [];
  25  |     profile.scene.traverse(object => all.push(object));
  26  |     const unique = (name: string) => {
  27  |       const matches = all.filter(object => object.name === name);
  28  |       if (matches.length !== 1) throw new Error(`${name}: expected one scene object, got ${matches.length}`);
  29  |       return matches[0];
  30  |     };
  31  |     const rig = unique('mgl-right-hand-torch-rig');
  32  |     const lens = unique('torch-lens-origin');
  33  |     const light = unique('torch-lens-spotlight') as SpotLight;
  34  |     const target = unique('torch-aim-target');
  35  |     const beam = unique('torch-dust-beam') as Mesh;
  36  |     if (!light.isSpotLight || !beam.isMesh) throw new Error('Named flashlight objects have unexpected types');
  37  |     const materialsOf = (mesh: Mesh): Material[] => Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  38  |     const beamMaterials = materialsOf(beam);
  39  |     if (beamMaterials.length !== 1) throw new Error('Expected one independent beam material');
  40  |     const beamMaterial = beamMaterials[0] as Material & { uniforms: Record<string, { value: number }> };
  41  |     const ancestors = (object: Object3D) => {
  42  |       const result: { uuid: string; name: string; type: string; visible: boolean }[] = [];
  43  |       for (let node: Object3D | null = object; node; node = node.parent) {
  44  |         result.push({ uuid: node.uuid, name: node.name, type: node.type, visible: node.visible });
  45  |       }
  46  |       return result;
  47  |     };
  48  |     const visible = (object: Object3D) => ancestors(object).every(node => node.visible);
  49  |     const pose = (object: Object3D) => {
  50  |       // Decompose the published matrix into clones; never update or mutate the scene/profile.
  51  |       const position = object.position.clone();
  52  |       const quaternion = object.quaternion.clone();
  53  |       const scale = object.scale.clone();
  54  |       object.matrixWorld.decompose(position, quaternion, scale);
  55  |       return { position: position.toArray(), quaternion: quaternion.toArray(), scale: scale.toArray() };
  56  |     };
  57  |     const ownedMaterials = new Map<string, { uuid: string; type: string; visible: boolean; users: string[] }>();
  58  |     const geometry: { uuid: string; name: string; meshVisible: boolean; effectiveVisible: boolean; materialUuids: string[]; renderEnabled: boolean }[] = [];
  59  |     rig.traverse(object => {
  60  |       if (object === beam || !(object as Mesh).isMesh) return;
  61  |       const mesh = object as Mesh;
  62  |       if (!mesh.name || all.filter(item => item.name === mesh.name).length !== 1) {
  63  |         throw new Error(`Owned geometry name is empty or ambiguous: ${mesh.name}`);
  64  |       }
  65  |       const materials = materialsOf(mesh);
  66  |       if (materials.some(material => material.uuid === beamMaterial.uuid)) throw new Error('Beam material is shared with FPS geometry');
  67  |       for (const material of materials) {
  68  |         const record = ownedMaterials.get(material.uuid) ?? { uuid: material.uuid, type: material.type, visible: material.visible, users: [] };
  69  |         record.users.push(mesh.name);
  70  |         ownedMaterials.set(material.uuid, record);
  71  |       }
  72  |       geometry.push({
  73  |         uuid: mesh.uuid, name: mesh.name, meshVisible: mesh.visible, effectiveVisible: visible(mesh),
  74  |         materialUuids: materials.map(material => material.uuid), renderEnabled: visible(mesh) && materials.some(material => material.visible),
  75  |       });
  76  |     });
  77  |     const renderPasses = profile.composer.passes.filter(pass => 'scene' in pass && 'camera' in pass) as { scene: Scene; camera: Camera }[];
  78  |     if (renderPasses.length !== 1 || renderPasses[0].scene !== profile.scene) throw new Error('Actual composer scene/render camera is ambiguous');
  79  |     const renderCamera = renderPasses[0].camera as PerspectiveCamera;
  80  |     return {
  81  |       stage: label,
  82  |       phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
  83  |       movieVisible: !document.querySelector<HTMLElement>('[data-panel="cutscene"]')?.hidden,
  84  |       rig: { uuid: rig.uuid, parentUuid: rig.parent?.uuid, visible: rig.visible, effectiveVisible: visible(rig), pose: pose(rig) },
  85  |       lens: { uuid: lens.uuid, pose: pose(lens) },
  86  |       light: { uuid: light.uuid, visible: light.visible, effectiveVisible: visible(light), intensity: light.intensity, physicalPower: light.power, pose: pose(light), ancestors: ancestors(light) },
  87  |       target: { uuid: target.uuid, pose: pose(target) },
  88  |       beam: { uuid: beam.uuid, visible: beam.visible, effectiveVisible: visible(beam), materialUuid: beamMaterial.uuid, materialVisible: beamMaterial.visible, length: beamMaterial.uniforms.uLength.value, power: beamMaterial.uniforms.uPower.value, time: beamMaterial.uniforms.uTime.value, pose: pose(beam), ancestors: ancestors(beam) },
  89  |       ownedMaterials: [...ownedMaterials.values()].sort((a, b) => a.uuid.localeCompare(b.uuid)),
  90  |       geometry: geometry.sort((a, b) => a.uuid.localeCompare(b.uuid)),
  91  |       playerCamera: { uuid: profile.camera.uuid, fov: profile.camera.fov, aspect: profile.camera.aspect, pose: pose(profile.camera) },
  92  |       renderCamera: { uuid: renderCamera.uuid, fov: renderCamera.fov, aspect: renderCamera.aspect, pose: pose(renderCamera) },
  93  |     };
  94  |   }, stage);
  95  | }
  96  | 
  97  | type LightProbe = Awaited<ReturnType<typeof probeFlashlight>>;
  98  | 
  99  | function expectPosePreserved(actual: LightProbe, before: LightProbe) {
  100 |   for (const key of ['rig', 'lens', 'light', 'target', 'playerCamera'] as const) {
  101 |     for (const field of ['position', 'quaternion'] as const) {
  102 |       actual[key].pose[field].forEach((value, index) => {
  103 |         expect.soft(value, `${actual.stage}: ${key} world ${field}[${index}]`).toBeCloseTo(before[key].pose[field][index], 7);
  104 |       });
  105 |     }
  106 |   }
  107 |   expect.soft(actual.rig.parentUuid, 'Light rig stays on the real player camera').toBe(before.playerCamera.uuid);
  108 | }
  109 | 
  110 | function expectPresentation(actual: LightProbe, before: LightProbe, torchOn: boolean) {
  111 |   expect.soft(actual.phase).toBe('paused');
  112 |   expect.soft(actual.movieVisible).toBe(true);
  113 |   expect.soft(actual.renderCamera.uuid, 'Movie is using the actual cinematic camera through the game composer').not.toBe(actual.playerCamera.uuid);
  114 |   expect.soft(actual.light.visible, 'Earned torch state is preserved: presenting must not turn the real spotlight off').toBe(torchOn);
  115 |   expect.soft(actual.light.effectiveVisible, 'Spotlight must also remain visible through every ancestor when torch is on').toBe(torchOn);
  116 |   expect.soft(actual.light.intensity, 'Paused replay preserves actual spotlight intensity').toBeCloseTo(before.light.intensity, 7);
  117 |   expect.soft(actual.light.physicalPower).toBeCloseTo(before.light.physicalPower, 7);
  118 |   expect.soft(actual.beam.visible).toBe(torchOn && before.beam.length > 0.08);
  119 |   expect.soft(actual.beam.effectiveVisible).toBe(torchOn && before.beam.length > 0.08);
  120 |   expect.soft(actual.beam.materialVisible, 'Real beam material must not be hidden with FPS geometry').toBe(before.beam.materialVisible);
  121 |   expect.soft(actual.beam.power, 'Paused replay retains beam power from the real charge').toBeCloseTo(before.beam.power, 7);
  122 |   expect.soft(actual.beam.length, 'Beam clipping length is preserved during paused presentation').toBeCloseTo(before.beam.length, 6);
  123 |   expect.soft(actual.ownedMaterials.map(material => material.uuid)).toEqual(before.ownedMaterials.map(material => material.uuid));
> 124 |   expect.soft(actual.ownedMaterials.every(material => !material.visible), 'Only owned FPS geometry materials are hidden during the movie').toBe(true);
      |                                                                                                                                            ^ Error: Only owned FPS geometry materials are hidden during the movie
  125 |   expect.soft(actual.geometry.map(mesh => [mesh.uuid, mesh.meshVisible]), 'Do not overwrite individual mesh flags to hide the rig').toEqual(before.geometry.map(mesh => [mesh.uuid, mesh.meshVisible]));
  126 |   expect.soft(actual.geometry.every(mesh => !mesh.renderEnabled), 'FPS geometry rendering is disabled during the movie').toBe(true);
  127 |   expectPosePreserved(actual, before);
  128 | }
  129 | 
  130 | function expectRestored(actual: LightProbe, before: LightProbe) {
  131 |   expect.soft(actual.phase).toBe('paused');
  132 |   expect.soft(actual.movieVisible).toBe(false);
  133 |   expect.soft(actual.renderCamera.uuid).toBe(actual.playerCamera.uuid);
  134 |   expect.soft(actual.light.visible).toBe(before.light.visible);
  135 |   expect.soft(actual.light.effectiveVisible).toBe(before.light.effectiveVisible);
  136 |   expect.soft(actual.light.intensity).toBeCloseTo(before.light.intensity, 7);
  137 |   expect.soft(actual.beam.visible).toBe(before.beam.visible);
  138 |   expect.soft(actual.beam.effectiveVisible).toBe(before.beam.effectiveVisible);
  139 |   expect.soft(actual.beam.power).toBeCloseTo(before.beam.power, 7);
  140 |   expect.soft(actual.beam.length).toBeCloseTo(before.beam.length, 6);
  141 |   expect.soft(actual.ownedMaterials, 'Restore each original material flag exactly after presentation').toEqual(before.ownedMaterials);
  142 |   expect.soft(actual.geometry, 'Restore rendering without changing individual mesh flags').toEqual(before.geometry);
  143 |   expectPosePreserved(actual, before);
  144 | }
  145 | 
  146 | test('preserves the earned flashlight light and beam during paused CS1 replay while only hiding FPS geometry', async ({ page }) => {
  147 |   test.setTimeout(90_000);
  148 |   const probes: LightProbe[] = [];
  149 |   const capture = async (stage: string) => {
  150 |     await renderedFrames(page);
  151 |     const value = await probeFlashlight(page, stage);
  152 |     probes.push(value);
  153 |     return value;
  154 |   };
  155 |   const movie = page.locator('[data-panel="cutscene"]');
  156 |   const paused = page.locator('[data-panel="paused"]');
  157 |   const skip = page.locator('[data-ui-action="skip-cutscene"]');
  158 |   const resume = page.getByRole('button', { name: 'Tiếp tục chơi', exact: true });
  159 |   try {
  160 |     await page.goto('/?profile=1');
  161 |     await page.waitForFunction(() => Boolean((window as unknown as { __mglProfile?: unknown }).__mglProfile));
  162 |     await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  163 |     await expect(movie).toBeVisible();
  164 |     await skip.click();
  165 |     await expect(page.locator('canvas')).toBeFocused();
  166 |     await page.locator('canvas').click({ position: { x: 640, y: 400 } });
  167 |     await page.keyboard.press('KeyF');
  168 |     await expect.poll(async () => (await probeFlashlight(page, 'wait-for-real-F-on')).light.intensity).toBeGreaterThan(0);
  169 |     await page.keyboard.press('Escape');
  170 |     await expect(paused).toBeVisible();
  171 |     const onBefore = await capture('torch-on-before-paused-replay');
  172 |     expect(onBefore.light.effectiveVisible).toBe(true);
  173 |     expect(onBefore.beam.effectiveVisible).toBe(true);
  174 |     expect(onBefore.beam.length).toBeGreaterThan(0.08);
  175 |     expect(onBefore.ownedMaterials.length).toBeGreaterThan(0);
  176 |     expect(onBefore.geometry.length).toBeGreaterThan(0);
  177 |     expect(onBefore.ownedMaterials.every(material => material.visible)).toBe(true);
  178 |     const onSave = await readEarnedSave(page);
  179 |     expect(onSave.state.seenCutscenes).toContain('cs1');
  180 | 
  181 |     await paused.locator('[data-cutscene-id="cs1"]').click();
  182 |     await expect(movie).toBeVisible();
  183 |     const onMovie = await capture('torch-on-during-paused-replay');
  184 |     await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-movie-torch-on.png`) });
  185 |     expectPresentation(onMovie, onBefore, true);
  186 |     expect.soft(await readEarnedSave(page), 'Replay must not write earned progress').toEqual(onSave);
  187 |     await skip.click();
  188 |     await expect(paused).toBeVisible();
  189 |     await expect(resume).toBeFocused();
  190 |     const onAfter = await capture('torch-on-restored-paused');
  191 |     expectRestored(onAfter, onBefore);
  192 |     expect.soft(await readEarnedSave(page)).toEqual(onSave);
  193 | 
  194 |     await resume.click();
  195 |     await expect(page.locator('canvas')).toBeFocused();
  196 |     await page.locator('canvas').click({ position: { x: 640, y: 400 } });
  197 |     await page.keyboard.press('KeyF');
  198 |     await expect.poll(async () => (await probeFlashlight(page, 'wait-for-real-F-off')).light.intensity).toBe(0);
  199 |     await page.keyboard.press('Escape');
  200 |     await expect(paused).toBeVisible();
  201 |     const offBefore = await capture('torch-off-before-paused-replay');
  202 |     expect(offBefore.light.visible).toBe(false);
  203 |     expect(offBefore.beam.power).toBe(0);
  204 |     const offSave = await readEarnedSave(page);
  205 |     await paused.locator('[data-cutscene-id="cs1"]').click();
  206 |     await expect(movie).toBeVisible();
  207 |     const offMovie = await capture('torch-off-during-paused-replay');
  208 |     await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-movie-torch-off.png`) });
  209 |     expectPresentation(offMovie, offBefore, false);
  210 |     await skip.click();
  211 |     await expect(paused).toBeVisible();
  212 |     await expect(resume).toBeFocused();
  213 |     const offAfter = await capture('torch-off-restored-paused');
  214 |     expectRestored(offAfter, offBefore);
  215 |     expect.soft(await readEarnedSave(page)).toEqual(offSave);
  216 |     await resume.click();
  217 |     await expect(page.locator('canvas')).toBeFocused();
  218 |     await renderedFrames(page);
  219 |     await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-restored-gameplay.png`) });
  220 |   } finally {
  221 |     fs.mkdirSync(QA_DIR, { recursive: true });
  222 |     const evidence = { purpose: 'Actual earned CS1 replay; existing profile reads only, no state/torch/save mutation or renderer calls', artifactPrefix, probes };
  223 |     fs.writeFileSync(path.join(QA_DIR, `${artifactPrefix}-probes.json`), JSON.stringify(evidence, null, 2) + '\n');
  224 |     await test.info().attach('read-only-flashlight-probes', { body: JSON.stringify(evidence, null, 2), contentType: 'application/json' });
```
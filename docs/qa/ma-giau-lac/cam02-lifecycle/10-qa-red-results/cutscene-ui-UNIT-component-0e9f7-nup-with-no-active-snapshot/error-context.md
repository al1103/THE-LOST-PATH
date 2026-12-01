# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cutscene-ui.spec.ts >> UNIT component returns focus to Resume after same-turn replay cleanup with no active snapshot
- Location: tests\e2e\ma-giau-lac\cutscene-ui.spec.ts:100:1

# Error details

```
Error: Synchronous cleanup must return focus from Replay to Resume

expect(locator).toBeFocused() failed

Locator:  locator('#mgl-cutscene-ui-component').locator('[data-ui-action="resume"]')
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Synchronous cleanup must return focus from Replay to Resume locator('#mgl-cutscene-ui-component').locator('[data-ui-action="resume"]') with timeout 5000ms
  - waiting for locator('#mgl-cutscene-ui-component').locator('[data-ui-action="resume"]')
    14 × locator resolved to <button type="button" data-ui-action="resume" class="mgl-button mgl-button-primary">Tiếp tục chơi</button>
       - unexpected value "inactive"

```

```yaml
- button "Tiếp tục chơi"
```

# Test source

```ts
  6   | 
  7   | interface ComponentFixture {
  8   |   flush(): void;
  9   |   read(): { replayCalls: string[]; snapshots: { phase: string; activeCutscene: null }[] };
  10  |   dispose(): void;
  11  | }
  12  | 
  13  | type FixtureWindow = Window & { __mglCutsceneUiComponent?: ComponentFixture };
  14  | 
  15  | async function mountComponent(page: Page, returnPhase: ReturnPhase) {
  16  |   await page.goto('/');
  17  |   await page.evaluate(async ({ uiModuleUrl, stateModuleUrl, resultPhase }) => {
  18  |     const { createUI } = await import(uiModuleUrl);
  19  |     const { createRunState } = await import(stateModuleUrl);
  20  |     const container = document.createElement('div');
  21  |     container.id = 'mgl-cutscene-ui-component';
  22  |     container.className = 'mgl-overlay';
  23  |     Object.assign(container.style, { position: 'fixed', inset: '0', zIndex: '1000' });
  24  |     document.body.append(container);
  25  | 
  26  |     // UNIT component fixture only: this state never enters the game or storage.
  27  |     const state = createRunState();
  28  |     state.phase = 'paused';
  29  |     state.seenCutscenes = ['cs1'];
  30  |     const replayCalls: string[] = [];
  31  |     const snapshots: { phase: string; activeCutscene: null }[] = [];
  32  |     let ui: GameUI;
  33  |     const flush = () => {
  34  |       const snapshot: UISnapshot = {
  35  |         state,
  36  |         settings: { volume: 0, muted: true, sensitivity: 1, reducedMotion: true },
  37  |         canContinue: true,
  38  |         title: 'UNIT COMPONENT FIXTURE',
  39  |         objective: 'Kiểm tra vòng đời focus của thành phần UI.',
  40  |         activeCutscene: null,
  41  |       };
  42  |       snapshots.push({ phase: state.phase, activeCutscene: null });
  43  |       ui.update(snapshot);
  44  |     };
  45  |     ui = createUI(container, {
  46  |       onStart() {},
  47  |       onContinue() {},
  48  |       onResume() {},
  49  |       onPause() {},
  50  |       onInteract() {},
  51  |       onRetry() {},
  52  |       onMenu() {},
  53  |       onSkipCutscene() {},
  54  |       onReplayCutscene(id: string) {
  55  |         replayCalls.push(id);
  56  |         // Model main's synchronous absent/failed-presenter cleanup before UI sees any active snapshot.
  57  |         state.phase = resultPhase;
  58  |       },
  59  |     });
  60  |     (window as FixtureWindow).__mglCutsceneUiComponent = {
  61  |       flush,
  62  |       read: () => ({ replayCalls: [...replayCalls], snapshots: [...snapshots] }),
  63  |       dispose() {
  64  |         ui.dispose();
  65  |         container.remove();
  66  |         delete (window as FixtureWindow).__mglCutsceneUiComponent;
  67  |       },
  68  |     };
  69  |     flush();
  70  |   }, {
  71  |     uiModuleUrl: '/src/ma-giau-lac/ui/index.ts',
  72  |     stateModuleUrl: '/src/ma-giau-lac/core/state.ts',
  73  |     resultPhase: returnPhase,
  74  |   });
  75  | }
  76  | 
  77  | async function flushComponent(page: Page) {
  78  |   await page.evaluate(() => {
  79  |     const fixture = (window as FixtureWindow).__mglCutsceneUiComponent;
  80  |     if (!fixture) throw new Error('UNIT component fixture missing');
  81  |     fixture.flush();
  82  |   });
  83  | }
  84  | 
  85  | async function expectNoActiveSnapshot(page: Page) {
  86  |   const record = await page.evaluate(() => {
  87  |     const fixture = (window as FixtureWindow).__mglCutsceneUiComponent;
  88  |     if (!fixture) throw new Error('UNIT component fixture missing');
  89  |     return fixture.read();
  90  |   });
  91  |   expect(record.replayCalls).toEqual(['cs1']);
  92  |   expect(record.snapshots.length).toBeGreaterThanOrEqual(2);
  93  |   expect(record.snapshots.every(snapshot => snapshot.activeCutscene === null)).toBe(true);
  94  | }
  95  | 
  96  | test.afterEach(async ({ page }) => {
  97  |   await page.evaluate(() => (window as FixtureWindow).__mglCutsceneUiComponent?.dispose());
  98  | });
  99  | 
  100 | test('UNIT component returns focus to Resume after same-turn replay cleanup with no active snapshot', async ({ page }) => {
  101 |   await mountComponent(page, 'paused');
  102 |   const component = page.locator('#mgl-cutscene-ui-component');
  103 |   await component.locator('[data-cutscene-id="cs1"]').click();
  104 |   await flushComponent(page);
  105 |   await expect(component.locator('[data-panel="paused"]')).toBeVisible();
> 106 |   await expect(component.locator('[data-ui-action="resume"]'), 'Synchronous cleanup must return focus from Replay to Resume').toBeFocused();
      |                                                                                                                               ^ Error: Synchronous cleanup must return focus from Replay to Resume
  107 |   await expect(component.locator('[data-panel="cutscene"]')).toBeHidden();
  108 |   await expectNoActiveSnapshot(page);
  109 | });
  110 | 
  111 | for (const returnPhase of ['playing', 'menu'] as const) {
  112 |   test(`UNIT component does not focus Resume when same-turn replay callback leaves pause for ${returnPhase}`, async ({ page }) => {
  113 |     await mountComponent(page, returnPhase);
  114 |     const component = page.locator('#mgl-cutscene-ui-component');
  115 |     await component.locator('[data-cutscene-id="cs1"]').click();
  116 |     await flushComponent(page);
  117 |     await expect(component.locator('[data-phase]')).toHaveAttribute('data-phase', returnPhase);
  118 |     await expect(component.locator('[data-panel="paused"]')).toBeHidden();
  119 |     await expect(component.locator('[data-ui-action="resume"]')).not.toBeFocused();
  120 |     if (returnPhase === 'menu') await expect(component.locator('[data-ui-action="start"]')).toBeFocused();
  121 |     await expectNoActiveSnapshot(page);
  122 |   });
  123 | }
  124 | 
```
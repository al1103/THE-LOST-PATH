import type { Page } from '@playwright/test';
import type { GameUI, UISnapshot } from '../../../src/ma-giau-lac/contracts';
import { expect, test } from './test-support';

type ReturnPhase = 'paused' | 'playing' | 'menu';

interface ComponentFixture {
  flush(): void;
  read(): { replayCalls: string[]; snapshots: { phase: string; activeCutscene: null }[] };
  dispose(): void;
}

type FixtureWindow = Window & { __mglCutsceneUiComponent?: ComponentFixture };

async function mountComponent(page: Page, returnPhase: ReturnPhase) {
  await page.goto('/');
  await page.evaluate(async ({ uiModuleUrl, stateModuleUrl, resultPhase }) => {
    const { createUI } = await import(uiModuleUrl);
    const { createRunState } = await import(stateModuleUrl);
    const container = document.createElement('div');
    container.id = 'mgl-cutscene-ui-component';
    container.className = 'mgl-overlay';
    Object.assign(container.style, { position: 'fixed', inset: '0', zIndex: '1000' });
    document.body.append(container);

    // UNIT component fixture only: this state never enters the game or storage.
    const state = createRunState();
    state.phase = 'paused';
    state.seenCutscenes = ['cs1'];
    const replayCalls: string[] = [];
    const snapshots: { phase: string; activeCutscene: null }[] = [];
    let ui: GameUI;
    const flush = () => {
      const snapshot: UISnapshot = {
        state,
        settings: { volume: 0, muted: true, sensitivity: 1, reducedMotion: true },
        canContinue: true,
        title: 'UNIT COMPONENT FIXTURE',
        objective: 'Kiểm tra vòng đời focus của thành phần UI.',
        activeCutscene: null,
      };
      snapshots.push({ phase: state.phase, activeCutscene: null });
      ui.update(snapshot);
    };
    ui = createUI(container, {
      onStart() {},
      onContinue() {},
      onResume() {},
      onPause() {},
      onInteract() {},
      onRetry() {},
      onMenu() {},
      onSkipCutscene() {},
      onReplayCutscene(id: string) {
        replayCalls.push(id);
        // Model main's synchronous absent/failed-presenter cleanup before UI sees any active snapshot.
        state.phase = resultPhase;
      },
    });
    (window as FixtureWindow).__mglCutsceneUiComponent = {
      flush,
      read: () => ({ replayCalls: [...replayCalls], snapshots: [...snapshots] }),
      dispose() {
        ui.dispose();
        container.remove();
        delete (window as FixtureWindow).__mglCutsceneUiComponent;
      },
    };
    flush();
  }, {
    uiModuleUrl: '/src/ma-giau-lac/ui/index.ts',
    stateModuleUrl: '/src/ma-giau-lac/core/state.ts',
    resultPhase: returnPhase,
  });
}

async function flushComponent(page: Page) {
  await page.evaluate(() => {
    const fixture = (window as FixtureWindow).__mglCutsceneUiComponent;
    if (!fixture) throw new Error('UNIT component fixture missing');
    fixture.flush();
  });
}

async function expectNoActiveSnapshot(page: Page) {
  const record = await page.evaluate(() => {
    const fixture = (window as FixtureWindow).__mglCutsceneUiComponent;
    if (!fixture) throw new Error('UNIT component fixture missing');
    return fixture.read();
  });
  expect(record.replayCalls).toEqual(['cs1']);
  expect(record.snapshots.length).toBeGreaterThanOrEqual(2);
  expect(record.snapshots.every(snapshot => snapshot.activeCutscene === null)).toBe(true);
}

test.afterEach(async ({ page }) => {
  await page.evaluate(() => (window as FixtureWindow).__mglCutsceneUiComponent?.dispose());
});

test('UNIT component returns focus to Resume after same-turn replay cleanup with no active snapshot', async ({ page }) => {
  await mountComponent(page, 'paused');
  const component = page.locator('#mgl-cutscene-ui-component');
  await component.locator('[data-cutscene-id="cs1"]').click();
  await flushComponent(page);
  await expect(component.locator('[data-panel="paused"]')).toBeVisible();
  await expect(component.locator('[data-ui-action="resume"]'), 'Synchronous cleanup must return focus from Replay to Resume').toBeFocused();
  await expect(component.locator('[data-panel="cutscene"]')).toBeHidden();
  await expectNoActiveSnapshot(page);
});

for (const returnPhase of ['playing', 'menu'] as const) {
  test(`UNIT component does not focus Resume when same-turn replay callback leaves pause for ${returnPhase}`, async ({ page }) => {
    await mountComponent(page, returnPhase);
    const component = page.locator('#mgl-cutscene-ui-component');
    await component.locator('[data-cutscene-id="cs1"]').click();
    await flushComponent(page);
    await expect(component.locator('[data-phase]')).toHaveAttribute('data-phase', returnPhase);
    await expect(component.locator('[data-panel="paused"]')).toBeHidden();
    await expect(component.locator('[data-ui-action="resume"]')).not.toBeFocused();
    if (returnPhase === 'menu') await expect(component.locator('[data-ui-action="start"]')).toBeFocused();
    await expectNoActiveSnapshot(page);
  });
}

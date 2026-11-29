# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v2\controls.spec.ts >> E W and Space cannot wake or unpause the paused black opening
- Location: tests\e2e\v2\controls.spec.ts:27:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.tfd-ui')
Expected: "paused"
Received: "cinematic"
Timeout:  12000ms

Call log:
  - Expect "toHaveAttribute" locator('.tfd-ui') with timeout 12000ms
  - waiting for locator('.tfd-ui')
    27 × locator resolved to <div class="tfd-ui" data-ending="" data-phase="cinematic" aria-label="Game interface" data-reduced-motion="false">…</div>
       - unexpected value "cinematic"

```

```yaml
- complementary:
  - paragraph: Press E, W or Space to stand up
  - button "Stand up"
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test';
  2  | 
  3  | export interface Observation {
  4  |   player?: { position: number[]; rotation: number[]; feet: number; enabled: boolean; grounded: boolean; falls: number };
  5  |   world?: { chapter: number | null; step: number; event: string | null; eventTime: number; time: number; dt: number; water: number; gravity: boolean; mirror: boolean; loop: number; surfaces: number; actors: Record<string, { position: number[]; rotation: number[]; scale: number[]; visible: boolean }> };
  6  |   events: { chapter: number | null; event: string; step: number }[];
  7  | }
  8  | 
  9  | // Browser-only observation. Wrappers call the original method with unmodified arguments.
  10 | // They never write player/world/save/progression and are not shipped with the game.
  11 | export async function observe(page: Page) {
  12 |   await page.addInitScript(() => { (window as unknown as { __qa: Observation }).__qa = { events: [] }; });
  13 |   await page.route('**/src/player/controller.ts*', async route => {
  14 |     const response = await route.fetch();
  15 |     await route.fulfill({ response, body: await response.text() + `
  16 | const qaPlayerUpdate = PlayerController.prototype.update;
  17 | PlayerController.prototype.update = function(...args) {
  18 |  const result = qaPlayerUpdate.apply(this, args);
  19 |  window.__qa.player = { position:this.camera.position.toArray(), rotation:this.camera.rotation.toArray().slice(0,3), feet:this.feetY, enabled:this.enabled, grounded:this.grounded, falls:this.falls };
  20 |  return result;
  21 | };` });
  22 |   });
  23 |   await page.route('**/src/world/index.ts*', async route => {
  24 |     const response = await route.fetch();
  25 |     await route.fulfill({ response, body: await response.text() + `
  26 | const qaCreateWorld = createWorld;
  27 | createWorld = function(...args) {
  28 |  const world=qaCreateWorld(...args), update=world.update;
  29 |  world.update=function(dt,context) {
  30 |   const result=update.call(world,dt,context), actors={};
  31 |   for(const name of ['awake-elias','station-train','station-passengers','rising-water','house-raft','office-loop-chair','office-loop-picture','office-loop-worker','mirror-bridge','ending-erase','ending-sacrifice','ending-loop','postcredit-phone']) {
  32 |    const actor=world.scene.getObjectByName(name);
  33 |    if(actor)actors[name]={position:actor.position.toArray(),rotation:actor.rotation.toArray().slice(0,3),scale:actor.scale.toArray(),visible:actor.visible};
  34 |   }
  35 |   const event=context.cinematic?.event??null, previous=window.__qa.world;
  36 |   if(event && (previous?.event!==event || previous?.chapter!==(args[0]?.id??null))) window.__qa.events.push({chapter:args[0]?.id??null,event,step:context.state.step});
  37 |   window.__qa.world={chapter:args[0]?.id??null,step:context.state.step,event,eventTime:context.cinematic?.time??0,time:context.time,dt,water:context.water,gravity:context.gravity,mirror:context.memory,loop:context.state.loop,surfaces:world.surfaces?.length??0,actors};
  38 |   return result;
  39 |  };
  40 |  return world;
  41 | };` });
  42 |   });
  43 | }
  44 | export function observation(page: Page): Promise<Observation> { return page.evaluate(() => (window as unknown as { __qa: Observation }).__qa); }
> 45 | export async function phase(page: Page, value: string) { await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', value); }
     |                                                                                                ^ Error: expect(locator).toHaveAttribute(expected) failed
  46 | export async function begin(page: Page) {
  47 |   await page.goto('/');
  48 |   await page.getByRole('button', { name: /^Begin story/ }).click();
  49 |   await phase(page, 'cinematic');
  50 | }
  51 | export async function inputSeconds(page: Page, key: string | null, seconds: number) {
  52 |   if (key) await page.keyboard.down(key);
  53 |   const elapsed = await page.evaluate(seconds => new Promise<number>(resolve => {
  54 |     let elapsed = 0, previous = performance.now();
  55 |     function frame(now: number) { elapsed += Math.min(.05, (now - previous) / 1000); previous = now; if (elapsed >= seconds) resolve(elapsed); else requestAnimationFrame(frame); }
  56 |     requestAnimationFrame(frame);
  57 |   }), seconds);
  58 |   if (key) await page.keyboard.up(key);
  59 |   return elapsed;
  60 | }
  61 | export async function skipCinematic(page: Page) {
  62 |   await page.getByRole('button', { name: /Skip cinematic/i }).click();
  63 |   await phase(page, 'playing');
  64 | }
  65 | 
```
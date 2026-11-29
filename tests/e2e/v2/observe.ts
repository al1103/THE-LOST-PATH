import { expect, type Page } from '@playwright/test';
import type { ChapterLocalState } from '../../../src/contracts';

export interface Observation {
  player?: { position: number[]; rotation: number[]; feet: number; enabled: boolean; grounded: boolean; falls: number };
  world?: { chapter: number | null; step: number; state: ChapterLocalState; event: string | null; eventTime: number; time: number; dt: number; water: number; gravity: boolean; mirror: boolean; loop: number; surfaces: number; actors: Record<string, { position: number[]; rotation: number[]; scale: number[]; visible: boolean; visual: string }> };
  events: { chapter: number | null; event: string; step: number }[];
}

// Browser-only observation. Wrappers call the original method with unmodified arguments.
// They never write player/world/save/progression and are not shipped with the game.
export async function observe(page: Page) {
  await page.addInitScript(() => { (window as unknown as { __qa: Observation }).__qa = { events: [] }; });
  await page.route('**/src/player/controller.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
const qaPlayerUpdate = PlayerController.prototype.update;
PlayerController.prototype.update = function(...args) {
 const result = qaPlayerUpdate.apply(this, args);
 window.__qa.player = { position:this.camera.position.toArray(), rotation:this.camera.rotation.toArray().slice(0,3), feet:this.feetY, enabled:this.enabled, grounded:this.grounded, falls:this.falls };
 return result;
};` });
  });
  await page.route('**/src/world/index.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + `
const qaCreateWorld = createWorld;
createWorld = function(...args) {
 const world=qaCreateWorld(...args), update=world.update;
 world.update=function(dt,context) {
  const result=update.call(world,dt,context), actors={};
  for(const name of ['awake-elias','city-roof-double','city-corridor','city-office-computer','city-family-photo','station-train','station-passengers','rising-water','house-raft','raft-access-step','office-loop-chair','office-loop-picture','office-loop-worker','park-wheel','park-ride-cart','lab-pods','lab-clones','surface-temple-gravity-bridge-1','surface-temple-gravity-bridge-2','machine-heart','mirror-shards','mirror-bridge','ending-erase','ending-sacrifice','ending-loop','postcredit-phone']) {
   const actor=world.scene.getObjectByName(name);
   if(actor){
    const visual=[];
    if(name.startsWith('ending-'))actor.traverse(child=>{const materials=child.material?(Array.isArray(child.material)?child.material:[child.material]):[];visual.push([child.name,child.visible,...child.position.toArray(),...child.rotation.toArray().slice(0,3),...child.scale.toArray(),...materials.flatMap(m=>[m.opacity,m.color?.getHex()??null])]);});
    actors[name]={position:actor.position.toArray(),rotation:actor.rotation.toArray().slice(0,3),scale:actor.scale.toArray(),visible:actor.visible,visual:JSON.stringify(visual)};
   }
  }
  const event=context.cinematic?.event??null, previous=window.__qa.world;
  if(event && (previous?.event!==event || previous?.chapter!==(args[0]?.id??null))) window.__qa.events.push({chapter:args[0]?.id??null,event,step:context.state.step});
  window.__qa.world={chapter:args[0]?.id??null,step:context.state.step,state:structuredClone(context.state),event,eventTime:context.cinematic?.time??0,time:context.time,dt,water:context.water,gravity:context.gravity,mirror:context.memory,loop:context.state.loop,surfaces:world.surfaces?.length??0,actors};
  return result;
 };
 return world;
};` });
  });
}
export function observation(page: Page): Promise<Observation> { return page.evaluate(() => (window as unknown as { __qa: Observation }).__qa); }
export async function phase(page: Page, value: string) { await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', value); }
export async function begin(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /^Begin story/ }).click();
  await phase(page, 'cinematic');
}
export async function inputSeconds(page: Page, key: string | null, seconds: number) {
  if (key) await page.keyboard.down(key);
  const elapsed = await page.evaluate(seconds => new Promise<number>(resolve => {
    let elapsed = 0, previous = performance.now();
    function frame(now: number) { elapsed += Math.min(.05, (now - previous) / 1000); previous = now; if (elapsed >= seconds) resolve(elapsed); else requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  }), seconds);
  if (key) await page.keyboard.up(key);
  return elapsed;
}
export async function skipCinematic(page: Page) {
  await page.getByRole('button', { name: /Skip cinematic/i }).click();
  await phase(page, 'playing');
}

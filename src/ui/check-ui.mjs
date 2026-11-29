import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

// Isolated browser fixture: no game state, saves, or production globals are changed.
const harness = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>UI contract check</title></head><body><main id="ui-fixture"></main><script type="module">
  const events = [];
  const settings = { volume: .6, brightness: 1, sensitivity: 1, reducedMotion: false };
  let snapshot = { phase: 'menu', chapter: null, save: { version: 1, unlocked: 1, chapter: 0, completed: [], collected: ['known'], flags: { truth: 0, compassion: 0, defiance: 0 }, choices: {}, playtime: 0 }, settings,
    objective: 'Find the first door.', prompt: '', memory: false, flashlight: true, crouching: false, stamina: 1, danger: 0, progress: 0, total: 3,
    journal: [{id:'known', title:'A collected page', text:'Read this safely.'}, {id:'future', title:'FORBIDDEN FUTURE SPOILER', text:'Never show this.'}], canContinue: false };
  const callbacks = Object.fromEntries(['Start','Continue','Resume','RestartChapter','Menu','Interact','ToggleMemory','Choice','Settings','Journal','SkipCinematic'].map(name => ['on'+name, (...args) => events.push({name, args})]));
  try {
    const { createUI } = await import('/src/ui/index.ts');
    const ui = createUI(document.querySelector('#ui-fixture'), callbacks);
    window.fixture = { events, ui, set: patch => { snapshot = {...snapshot, ...patch}; ui.update(snapshot); }, snapshot: () => snapshot };
    ui.update(snapshot);
  } catch(error) { document.body.dataset.fixtureError = String(error); }
</script></body></html>`;

const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 }, optimizeDeps: { noDiscovery: true, include: [] },
  plugins: [{ name: 'ui-contract-fixture', configureServer(server) {
    server.middlewares.use('/__ui_check', (_req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(harness); });
  } }],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: process.env.UI_BROWSER_CHANNEL || 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__ui_check`);
  await page.waitForFunction(() => window.fixture || document.body.dataset.fixtureError);
  assert.equal(await page.getByRole('heading', { name: 'THE TWELVE FINAL DOORS', exact: true }).count(), 1, `createUI must render the title menu; ${await page.evaluate(() => document.body.dataset.fixtureError || '')}; ${errors.join('; ')}`);
  assert.equal(await page.getByRole('button', { name: 'Continue', exact: true }).isDisabled(), true);
  await page.screenshot({path:'src/ui/check-menu.png'});
  await page.getByRole('button', { name: 'Begin story', exact: true }).click();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name), 'Start');
  await page.evaluate(() => fixture.set({phase: 'paused', canContinue: true}));
  await page.getByRole('button', {name: 'Settings', exact: true}).click();
  const volume = page.getByRole('slider', {name: 'Volume', exact: true});
  await volume.focus();
  await volume.press('ArrowRight');
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name), 'Settings');
  const changed = await page.evaluate(() => fixture.events.at(-1).args[0]);
  assert.ok(changed.volume > .6 && changed.volume <= 1);
  assert.equal(changed.sensitivity, 1);
  await page.evaluate(() => { for (let i=0; i<120; i++) fixture.set({settings: {...fixture.snapshot().settings, ...fixture.events.at(-1).args[0]}}); });
  assert.equal(await volume.evaluate(el => document.activeElement === el), true, 'frame updates must preserve slider focus');
  await page.getByRole('checkbox', { name: 'Reduce motion', exact: true }).check();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).args[0].reducedMotion), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('heading', { name: 'Paused', exact: true }).isVisible(), true);
  assert.equal(await page.getByRole('button', { name:'Settings',exact:true }).evaluate(el => document.activeElement === el),true,'closing settings should restore focus to its opener');
  await page.evaluate(() => fixture.set({ phase:'journal' }));
  assert.equal(await page.getByRole('button', {name:'A collected page', exact:true}).isVisible(), true);
  assert.equal(await page.getByText('FORBIDDEN FUTURE SPOILER').count(), 0, 'uncollected documents must never enter the journal DOM');
  await page.getByRole('button', {name:'A collected page', exact:true}).click();
  assert.equal(await page.getByText('Read this safely.').isVisible(), true);
  await page.evaluate(() => fixture.set({phase:'choice', choice:{title:'Radio frequency',text:'Select a channel.',options:[{id:'3',label:'Channel 3'},{id:'1',label:'Channel 1'}]}}));
  await page.getByRole('button', {name:'Channel 1',exact:true}).focus();
  await page.evaluate(() => { window.choiceNode = document.activeElement; for(let i=0;i<60;i++) fixture.set({choice:{...fixture.snapshot().choice,text:'Live timer '+i}}); });
  assert.equal(await page.evaluate(() => document.activeElement === window.choiceNode),true,'live puzzle text must preserve focused option');
  await page.getByRole('button', {name:'Channel 3',exact:true}).click();
  assert.deepEqual(await page.evaluate(() => fixture.events.at(-1)), {name:'Choice', args:['3']});
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.querySelector('dialog[open]').contains(document.activeElement)), true);
  await page.evaluate(() => fixture.set({phase:'playing', prompt:'Tune the radio', memory:true, resource:{label:'Warmth',value:.45}}));
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.getByRole('button', {name:/Tune the radio/}).click();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name), 'Interact');
  await page.evaluate(() => fixture.ui.subtitle({speaker:'Radio',text:'<img src=x onerror="window.bad=true">'}));
  assert.equal(await page.locator('.tfd-subtitle img').count(), 0, 'dialogue must be rendered as text');
  assert.equal(await page.getByText('<img src=x onerror="window.bad=true">').isVisible(), true);
  await page.evaluate(() => fixture.set({phase:'cinematic'}));
  await page.getByRole('button', {name:/Skip cinematic/}).click();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name), 'SkipCinematic');
  await page.evaluate(() => fixture.set({phase:'dead'}));
  await page.getByRole('button',{name:'Retry chapter',exact:true}).click();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name),'RestartChapter');
  await page.evaluate(() => fixture.set({phase:'ending', ending:{id:'accept',title:'A shared dawn',text:'The door remains open.'}}));
  assert.equal(await page.getByRole('heading',{name:'A shared dawn',exact:true}).isVisible(),true);
  await page.evaluate(() => fixture.set({phase:'menu',canContinue:true}));
  assert.equal(await page.locator('.tfd-subtitle').isVisible(),false,'old dialogue must be hidden on the title screen');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  assert.equal(await page.evaluate(() => fixture.events.at(-1).name),'Continue');
  await page.setViewportSize({width:800,height:600});
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'desktop layout must fit');
  await page.screenshot({path:'src/ui/check-ui.png'});
  await page.evaluate(() => fixture.ui.destroy());
  assert.equal(await page.locator('.tfd-ui').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS UI browser contract: menu, callbacks, settings/focus, spoiler guard, choices, HUD, safe subtitles, cinematic, retry, ending, responsive, destroy.');
  if (process.argv.includes('--game')) {
    await page.setViewportSize({width:1440,height:900});
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);
    await page.getByRole('heading',{name:'THE TWELVE FINAL DOORS',exact:true}).waitFor();
    assert.equal(await page.locator('canvas').count(),1,'real game must create its 3D canvas');
    await page.screenshot({path:'src/ui/check-game-menu.png'});
    await page.getByRole('button',{name:'Begin story',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="hub"]').waitFor();
    await page.screenshot({path:'src/ui/check-game-hud.png'});
    await page.keyboard.press('Escape');
    await page.getByRole('heading',{name:'Paused',exact:true}).waitFor();
    await page.getByRole('button',{name:'Settings',exact:true}).click();
    const brightness = page.getByRole('slider',{name:'Brightness',exact:true});
    await brightness.focus();
    await brightness.press('ArrowRight');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tfd-settings')).brightness > 1);
    await page.getByRole('checkbox',{name:'Reduce motion',exact:true}).check();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tfd-settings')).reducedMotion === true);
    await page.screenshot({path:'src/ui/check-game-settings.png'});
    await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'Resume',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="hub"]').waitFor();
    await page.keyboard.press('j');
    await page.getByRole('heading',{name:'Journal',exact:true}).waitFor();
    assert.equal(await page.getByText('No documents collected yet.',{exact:false}).isVisible(),true);
    await page.getByRole('button',{name:'Close journal',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="hub"]').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS real runtime UI smoke: 3D canvas/menu, Begin → hub HUD, Esc pause, settings persisted, reduced motion, resume and journal; no pageerror.');
  }
} finally { await browser?.close(); await server.close(); }

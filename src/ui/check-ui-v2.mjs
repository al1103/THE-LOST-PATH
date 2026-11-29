import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

// This fixture checks presentation/callbacks only; it never writes earned game progression.
const fixtureHTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V2 UI contract</title></head><body><main id="ui-fixture"></main><script type="module">
try {
  const {createUI}=await import('/src/ui/index.ts');
  const {V2_LAYOUT}=await import('/src/contracts.ts');
  const chapter=id=>({...V2_LAYOUT[id-1],roman:String(id),title:'Fixture chapter '+id,subtitle:'',emotion:'',objective:'Fixture objective',hint:'Fixture hint',secret:'',cliffhanger:'',color:'#a9d4d1',fog:'#080d10',intro:[],midpoint:[],outro:[],documents:[],interactables:[],cinematics:{intro:[],midpoint:[],outro:[]}});
  const state={step:0,completedSteps:[],inventory:[],water:.55,gravity:false,mirror:false,loop:0,blockMoved:false,systems:[false,false,false],escapeTime:0,rideTime:0,gazeTime:0,deaths:0,machine:null,first:null};
  let snapshot={phase:'menu',chapter:chapter(1),save:{version:2,unlocked:1,chapter:1,completed:[],collected:['known'],flags:{truth:0,compassion:0,defiance:0},choices:{},playtime:0,run:1,history:[],branches:{machine:null,first:null}},settings:{volume:.6,brightness:1,sensitivity:1,reducedMotion:false},objective:'Reach the tower.',prompt:'',memory:false,flashlight:true,crouching:false,stamina:1,danger:0,progress:0,total:3,journal:[{id:'known',title:'Collected record',text:'A safe collected page.'},{id:'future',title:'UNRECOVERED SPOILER',text:'Do not show this.'}],canContinue:false,hideHUD:false,chapterState:state};
  const events=[];
  const callbacks=Object.fromEntries(['Start','Continue','Resume','RestartChapter','Menu','Interact','ToggleMemory','Choice','Settings','Journal','SkipCinematic','SkipCredits','ContinueLoop','Jump','Climb','ToggleGravity'].map(name=>['on'+name,(...args)=>events.push({name,args})]));
  const ui=createUI(document.querySelector('#ui-fixture'),callbacks);
  window.fixture={events,ui,chapter,set:patch=>{snapshot={...snapshot,...patch};ui.update(snapshot);},snapshot:()=>snapshot};
  ui.update(snapshot);
} catch(error){document.body.dataset.fixtureError=String(error);}
</script></body></html>`;

const server=await createServer({configFile:false,root:process.cwd(),logLevel:'error',server:{host:'127.0.0.1',port:0},optimizeDeps:{noDiscovery:true,include:[]},plugins:[{name:'v2-ui-fixture',configureServer(server){server.middlewares.use('/__ui_v2',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end(fixtureHTML);});}}]});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({channel:process.env.UI_BROWSER_CHANNEL||'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__ui_v2`);
  await page.waitForFunction(()=>window.fixture?.ui||document.body.dataset.fixtureError);
  assert.equal(await page.evaluate(()=>document.body.dataset.fixtureError||''),'');
  await page.evaluate(()=>fixture.set({phase:'playing',hideHUD:true,prompt:'Do not show tutorial yet'}));
  assert.equal(await page.locator('.tfd-hud').isVisible(),false,'V2 hideHUD must hide the entire gameplay HUD');
  await page.evaluate(()=>fixture.set({phase:'cinematic',awaitingWake:true,prompt:'Stand up',controlsHint:undefined,cinematic:{event:'awake',time:0,duration:12,progress:0}}));
  assert.equal(await page.getByRole('button',{name:/Skip cinematic/}).count(),0,'awake must not show an immediate tutorial/skip control');
  await page.evaluate(()=>fixture.set({controlsHint:'WASD to move · Click or drag to look',cinematic:{event:'awake',time:9,duration:12,progress:.75}}));
  assert.equal(await page.getByText('WASD to move · Click or drag to look',{exact:true}).isVisible(),true);
  assert.equal(await page.evaluate(()=>fixture.events.length),0,'UI must not stand up automatically');
  assert.equal(await page.getByRole('button',{name:/Skip cinematic/}).count(),0,'waking requires a stand-up action rather than a skip');
  await page.getByRole('button',{name:'Stand up',exact:true}).click();
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),'Interact');
  await page.evaluate(()=>fixture.set({awaitingWake:false,controlsHint:undefined}));
  assert.equal(await page.getByRole('button',{name:/Skip cinematic/}).count(),1,'a player-initiated stand-up shot remains explicitly skippable');
  await page.getByRole('button',{name:/Skip cinematic/}).click();
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),'SkipCinematic');
  await page.evaluate(()=>fixture.set({phase:'playing',hideHUD:false,controlsHint:undefined,cinematic:undefined,chapter:fixture.chapter(7),total:7,progress:4,prompt:'E · Inspect a platform'}));
  assert.equal(await page.getByText('4 / 7 steps',{exact:true}).isVisible(),true);
  for(const [label,event] of [['Jump','Jump'],['Climb','Climb'],['Toggle gravity','ToggleGravity']]){
    await page.getByRole('button',{name:label,exact:true}).click();
    assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),event);
  }
  await page.setViewportSize({width:800,height:600});
  const layout=await page.evaluate(()=>{const status=document.querySelector('.tfd-status-stack').getBoundingClientRect(),tools=document.querySelector('.tfd-tools').getBoundingClientRect();return {overlap:status.left<tools.right&&status.right>tools.left&&status.top<tools.bottom&&status.bottom>tools.top,toolsRight:tools.right,width:innerWidth};});
  assert.equal(layout.overlap,false,'small-window physical controls must not cover the stamina/resource HUD');
  assert.ok(layout.toolsRight<=layout.width);
  await page.screenshot({path:'src/ui/v2-check-temple-hud.png'});
  await page.evaluate(()=>fixture.set({phase:'paused'}));
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  const volume=page.getByRole('slider',{name:'Volume',exact:true});
  await volume.focus();await volume.press('ArrowRight');
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),'Settings');
  await page.evaluate(()=>{for(let i=0;i<120;i++)fixture.set({settings:fixture.events.at(-1).args[0]});});
  assert.equal(await volume.evaluate(el=>el===document.activeElement),true);
  await page.getByRole('checkbox',{name:'Reduce motion',exact:true}).check();
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).args[0].reducedMotion),true);
  await page.setViewportSize({width:800,height:600});
  await page.screenshot({path:'src/ui/v2-check-settings.png'});
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button',{name:'Settings',exact:true}).evaluate(el=>el===document.activeElement),true);
  await page.evaluate(()=>fixture.set({phase:'journal'}));
  assert.equal(await page.getByRole('button',{name:'Collected record',exact:true}).count(),1);
  assert.equal(await page.getByText('UNRECOVERED SPOILER').count(),0);
  await page.evaluate(()=>{fixture.ui.showDocument({id:'known',title:'Collected record',text:'<script>window.bad=true</script>'});});
  assert.equal(await page.locator('.tfd-document-text script').count(),0);
  await page.evaluate(()=>fixture.set({phase:'playing',chapter:fixture.chapter(12),hideHUD:true,controlsHint:undefined,prompt:'E · Listen to The First'}));
  assert.equal(await page.locator('.tfd-hud').isVisible(),false);
  await page.getByRole('button',{name:'Listen to The First',exact:true}).click();
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),'Interact','a runtime-provided white-room action must remain accessible after the silent intro');
  const labels={shutdown:'Shut the machine down',restart:'Restart the machine',deeper:'Continue deeper',trust:'Trust The First',reject:'Reject The First',control:'Take control yourself',erase:'A — Erase the system',sacrifice:'B — Take his place',loop:'C — Refuse: begin the loop'};
  const branches=[{chapter:8,ids:['shutdown','restart','deeper']},{chapter:11,ids:['trust','reject','control']},{chapter:12,ids:['erase','sacrifice','loop']}];
  for(const branch of branches){
    await page.evaluate(({chapter,ids,labels})=>fixture.set({phase:'choice',hideHUD:chapter===12,chapter:fixture.chapter(chapter),choice:{title:chapter===8?'The heart of the machine':chapter===11?'The First':'The final door',text:'Choose freely.',options:ids.map(id=>({id,label:labels[id]}))}}),{...branch,labels});
    assert.equal(await page.locator('[data-ui="choices"] button').count(),3);
    const option=page.getByRole('button',{name:labels[branch.ids[1]],exact:true});
    await option.focus();
    await page.evaluate(()=>{window.focusedChoice=document.activeElement;for(let i=0;i<60;i++)fixture.set({choice:{...fixture.snapshot().choice,text:'Live world timeline '+i}});});
    assert.equal(await page.evaluate(()=>document.activeElement===window.focusedChoice),true);
    for(const id of branch.ids){await page.getByRole('button',{name:labels[id],exact:true}).click();assert.deepEqual(await page.evaluate(()=>fixture.events.at(-1)),{name:'Choice',args:[id]});}
  }
  await page.screenshot({path:'src/ui/v2-check-finale.png'});
  await page.evaluate(()=>{fixture.ui.subtitle({speaker:'First',text:'We can still continue.'});fixture.set({phase:'cinematic',cinematic:{event:'sacrifice',time:2,duration:10,progress:.2},ending:{id:'sacrifice',title:'The one who stays',text:'A final record.'}});});
  assert.equal(await page.getByRole('dialog').count(),0,'ending cinematic must leave the 3D world visible, not open a pause/end modal');
  assert.equal(await page.locator('.tfd-subtitle').isVisible(),true);
  await page.evaluate(()=>fixture.set({phase:'credits',cinematic:undefined,credits:{elapsed:0,duration:20,lines:['THE TWELVE FINAL DOORS','A procedural pre-production playable','Thank you for playing.']}}));
  assert.equal(await page.getByRole('heading',{name:'Credits',exact:true}).isVisible(),true);
  const skip=page.getByRole('button',{name:'Skip credits',exact:true});
  await skip.focus();
  await page.evaluate(()=>{for(let i=0;i<60;i++)fixture.set({credits:{...fixture.snapshot().credits,elapsed:i/10}});});
  assert.equal(await skip.evaluate(el=>el===document.activeElement),true);
  await page.screenshot({path:'src/ui/v2-check-credits.png'});
  await skip.press('Enter');
  assert.equal(await page.evaluate(()=>fixture.events.filter(e=>e.name==='SkipCredits').length),1);
  await page.evaluate(()=>document.querySelector('[data-action="skip-credits"]').click());
  assert.equal(await page.evaluate(()=>fixture.events.filter(e=>e.name==='SkipCredits').length),1,'duplicate skip cannot send another completion action');
  await page.evaluate(()=>fixture.set({phase:'postcredit',postcredit:{stage:1,message:'You completed twelve chapters.',fallback:'Gameplay recording unavailable — reconstructed local scene.'}}));
  assert.equal(await page.getByText('You completed twelve chapters.',{exact:true}).isVisible(),true);
  assert.equal(await page.getByRole('button',{name:'Return to the city',exact:true}).count(),0,'loop controls must wait until postcredit completes');
  await page.evaluate(()=>fixture.set({postcredit:{stage:2,message:'But who is playing this game?',fallback:'Gameplay recording unavailable — reconstructed local scene.'}}));
  assert.equal(await page.getByText('You completed twelve chapters.',{exact:true}).count(),0);
  assert.equal(await page.getByText('But who is playing this game?',{exact:true}).isVisible(),true);
  assert.equal(await page.getByText('Gameplay recording unavailable — reconstructed local scene.',{exact:true}).isVisible(),true);
  for(const id of ['erase','sacrifice','loop']){
    await page.evaluate(id=>fixture.set({phase:'ending',ending:{id,title:'Ending '+id,text:'The end of this run.'},canContinue:true}),id);
    assert.equal(await page.getByRole('button',{name:'Return to the city',exact:true}).count(),id==='loop'?1:0);
  }
  await page.getByRole('button',{name:'Return to the city',exact:true}).press('Enter');
  assert.equal(await page.evaluate(()=>fixture.events.at(-1).name),'ContinueLoop');
  assert.equal(await page.evaluate(()=>fixture.events.filter(e=>e.name==='Start').length),0,'loop must never call destructive New Game');
  await page.evaluate(()=>fixture.set({phase:'menu'}));
  assert.equal(await page.locator('.tfd-subtitle').isVisible(),false);
  assert.equal(await page.getByText('0.2.0',{exact:false}).count()>0,true);
  for(const size of [{width:375,height:812},{width:800,height:600}]){
    await page.setViewportSize(size);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await page.evaluate(()=>fixture.ui.destroy());
  assert.equal(await page.locator('.tfd-ui').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS V2 UI: hidden/delayed HUD, physical callbacks, settings/focus, collected journal, all branch/final choices, cinema, credits skip, ordered postcredit, dedicated loop, responsive and destroy.');
  if(process.argv.includes('--source')){
    page.setDefaultTimeout(20000);
    await page.setViewportSize({width:1440,height:900});
    await page.goto(process.env.UI_SOURCE_URL||'http://127.0.0.1:5174/');
    await page.getByRole('heading',{name:'THE TWELVE FINAL DOORS',exact:true}).waitFor();
    assert.equal(await page.locator('canvas').count(),1,'source must create a real 3D canvas');
    await page.screenshot({path:'src/ui/v2-source-menu.png'});
    await page.getByRole('button',{name:'Settings',exact:true}).click();
    await page.getByRole('checkbox',{name:'Reduce motion',exact:true}).check();
    await page.getByRole('button',{name:'Back',exact:true}).click();
    await page.getByRole('button',{name:'Begin story',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="cinematic"]').waitFor();
    assert.equal(await page.locator('.tfd-hud').isVisible(),false);
    assert.equal(await page.getByRole('button',{name:/Skip cinematic/}).count(),0);
    await page.screenshot({path:'src/ui/v2-source-awake.png'});
    const stand=page.getByRole('button',{name:'Stand up',exact:true});
    await stand.waitFor();
    assert.equal(await page.locator('.tfd-hud').isVisible(),false,'HUD stays hidden until the player initiates standing');
    await page.screenshot({path:'src/ui/v2-source-stand.png'});
    await stand.press('Enter');
    await page.getByRole('button',{name:/Skip cinematic/}).waitFor();
    await page.getByRole('button',{name:/Skip cinematic/}).click();
    await page.locator('.tfd-ui[data-phase="playing"]').waitFor();
    assert.match(await page.locator('[data-ui="chapter-label"]').innerText(),/CITY/i,'new story must enter the city, not a chapter hub');
    await page.screenshot({path:'src/ui/v2-source-city.png'});
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tfd-settings')).reducedMotion),true);
    await page.keyboard.press('Escape');
    await page.getByRole('heading',{name:'Paused',exact:true}).waitFor();
    await page.getByRole('button',{name:'Settings',exact:true}).click();
    await page.setViewportSize({width:800,height:600});
    await page.screenshot({path:'src/ui/v2-source-settings.png'});
    await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'Resume',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="playing"]').waitFor();
    await page.keyboard.press('j');
    await page.getByRole('heading',{name:'Journal',exact:true}).waitFor();
    assert.equal(await page.getByText('No documents collected yet.',{exact:false}).isVisible(),true);
    await page.getByRole('button',{name:'Close journal',exact:true}).click();
    await page.locator('.tfd-ui[data-phase="playing"]').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS V2 source5174 smoke: real canvas/menu, delayed player-initiated stand-up by keyboard, explicit cinematic skip, city1 HUD, settings preserved, pause/resume and collected-only journal; no pageerror.');
  }
} finally {await browser?.close();await server.close();}

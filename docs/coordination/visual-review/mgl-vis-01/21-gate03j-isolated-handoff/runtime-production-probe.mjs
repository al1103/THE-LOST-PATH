import {createServer} from '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/vite/dist/node/index.js';
import * as THREE from '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/three/build/three.module.js';
import {stripTypeScriptTypes} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH';
const output={kind:'production files from isolated worktree; no snapshot/candidate module overrides; in-memory main/input/frame, no browser/E2E',runtimeRoot:root,checks:[],scenarios:[]};
const check=(condition,label)=>{assert.ok(condition,label);output.checks.push(label);};
const v=await createServer({configFile:false,root,cacheDir:'/tmp/mgl-gate03j-isolated/vite-cache-runtime',appType:'custom',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}});
try{
 const {PlayerController,advancePlayer}=await v.ssrLoadModule('/src/ma-giau-lac/core/player.ts');
 const stateApi=await v.ssrLoadModule('/src/ma-giau-lac/core/state.ts');
 const {resolvePeekTarget}=await v.ssrLoadModule('/src/ma-giau-lac/core/door-input.ts');
 const {createWorld}=await v.ssrLoadModule('/src/ma-giau-lac/world/index.ts');
 const source=fs.readFileSync(root+'/src/ma-giau-lac/main.ts','utf8');
 const body=stripTypeScriptTypes(source.slice(source.indexOf('const SETTINGS_KEY'),source.lastIndexOf('\nif (typeof document')).replace('export function startGame','function startGame'));
 class Renderer{shadowMap={};setPixelRatio(){}setSize(w,h){this.w=w;this.h=h;}getDrawingBufferSize(out){return out.set(this.w,this.h);}setRenderTarget(){}clear(){}render(){}dispose(){}}
 class Composer{constructor(renderer,target){this.renderTarget1=target;this.renderTarget2=new THREE.WebGLRenderTarget(1,1,{depthTexture:new THREE.DepthTexture(1,1)});this.readBuffer=target;}setPixelRatio(){}setSize(){}addPass(){}render(){}dispose(){this.renderTarget1.dispose();this.renderTarget2.dispose();}}
 class ShaderPass{constructor(material){this.uniforms=material.uniforms;this.material=material;}dispose(){this.material.dispose();}}
 const instantiate=(deps)=>new Function('THREE','EffectComposer','RenderPass','ShaderPass','createAudio','retryFromCheckpoint','createRunState','loadRunSave','storeRunSave','advancePlayer','PlayerController','resolvePeekTarget','createFlashlight','createUI','createWorld',body+';return startGame;')({...THREE,WebGLRenderer:Renderer},Composer,class{},ShaderPass,deps.audio,stateApi.retryFromCheckpoint,stateApi.createRunState,stateApi.loadRunSave,stateApi.storeRunSave,advancePlayer,deps.player,resolvePeekTarget,()=>({update(){},dispose(){}}),deps.ui,deps.world);
 function launch(){
  const record={calls:[],cues:[],writes:0,snapshot:null,callbacks:null,world:null,player:null};let now=1000,raf=null,rafId=0;
  const win=new EventTarget(),doc=new EventTarget();
  class Element extends EventTarget{style={};children=[];closest(){return null;}append(...nodes){this.children.push(...nodes);}remove(){}focus(){doc.activeElement=this;}requestPointerLock(){doc.pointerLockElement=this;doc.dispatchEvent(new Event('pointerlockchange'));}}
  doc.createElement=()=>new Element();doc.getElementById=()=>null;doc.exitPointerLock=()=>{doc.pointerLockElement=null;doc.dispatchEvent(new Event('pointerlockchange'));};
  const values=new Map();
  Object.assign(globalThis,{window:win,document:doc,HTMLElement:Element,innerWidth:1280,innerHeight:800,devicePixelRatio:1,requestAnimationFrame:fn=>{raf=fn;return++rafId;},cancelAnimationFrame:()=>{raf=null;},performance:{now:()=>now},localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>{values.set(key,value);if(key==='ma-giau-lac-save-v1')record.writes++;}}});
  class CapturePlayer extends PlayerController{constructor(){super();record.player=this;}}
  const start=instantiate({player:CapturePlayer,audio:()=>({start(){},setPaused(){},setVolume(){},dispose(){},cue(id){record.cues.push(id);}}),ui:(container,callbacks)=>{record.callbacks=callbacks;return{update(snapshot){record.snapshot=snapshot;},toast(){},dispose(){}};},world:()=>{const world=createWorld();record.world=world;const update=world.update;world.update=(dt,context)=>{record.calls.push({dt,peek:context.peekingDoorId??null,eye:record.player?.pose().position});update(dt,context);};return world;}});
  const game=start(new Element());
  const frame=(dt=.05)=>{assert.ok(raf,'frame scheduled');const next=raf;raf=null;now+=dt*1000;next(now);};
  const frames=(count,dt=.05)=>{for(let i=0;i<count;i++)frame(dt);};
  const key=(code,type='keydown',repeat=false)=>{const event=new Event(type,{cancelable:true});Object.defineProperties(event,{code:{value:code},repeat:{value:repeat}});win.dispatchEvent(event);};
  const left=()=>record.world.scene.getObjectByName('door-village-gate-left');
  const angle=()=>left().rotation.y;
  const center=()=>{record.player.yaw=0;record.player.pitch=0;record.player.update(0,record.world.colliders,true);};
  const aimAt=point=>{record.player.camera.lookAt(point);record.player.yaw=record.player.camera.rotation.y;record.player.pitch=record.player.camera.rotation.x;record.player.update(0,record.world.colliders,true);};
  const rayHits=()=>{const r=new THREE.Raycaster();record.player.camera.updateMatrixWorld(true);r.setFromCamera(new THREE.Vector2(),record.player.camera);r.far=2.5;return r.intersectObject(record.world.targets.find(t=>t.id==='village-gate').object,true);};
  const approach=()=>{record.callbacks.onStart();key('KeyW');frames(44);key('KeyW','keyup');check(Math.abs(record.player.camera.position.z-.44)<1e-8,'actual W2.2 reaches Z.44');check(record.snapshot.prompt?.target==='village-gate','closed center prompt after 03I');};
  const peek=()=>{center();key('KeyQ','keyup');key('KeyQ');frames(13,.22/13);check(record.snapshot.prompt?.target==='village-gate','Q gap retains same prompt');check(rayHits().length===0,'center ray through real Q gap stays empty');};
  return{record,game,frame,frames,key,win,left,angle,center,aimAt,rayHits,approach,peek,scheduled:()=>raf!==null};
 }
 let h=launch();
 try{
  h.approach();const calls=h.record.calls.length,before=h.angle(),writes=h.record.writes;
  h.key('KeyQ');check(h.record.calls.length===calls&&h.angle()===before,'Q event does not run world.update or rotate mesh');check(h.record.writes===writes,'Q is transient and never saved');
  h.frames(13,.22/13);check(h.rayHits().length===0&&h.record.snapshot.prompt?.target==='village-gate','real main keeps prompt through physical Q gap');
  const peekAngle=h.angle(),cueBefore=h.record.cues.filter(x=>x==='interact').length,saveBefore=h.record.writes,updatesBefore=h.record.calls.length;
  h.key('KeyE');check(h.record.snapshot.state.doors['village-gate'].open,'E while Q held opens correct door');check(h.angle()===peekAngle&&h.record.calls.length===updatesBefore,'E event does not snap or add world.update');check(h.record.writes===saveBefore+1,'E saves once');check(h.record.cues.filter(x=>x==='interact').length===cueBefore+1,'E emits one interact cue');
  h.frame();check(h.angle()>peekAngle,'next frame interpolates toward 90');check(h.record.calls.at(-1).peek===null,'next frame after E no longer requests Q');h.frames(80);check(Math.abs(h.angle()-Math.PI/2)<1e-10,'held Q cannot drag open door back to 18');check(h.record.snapshot.prompt===undefined,'no sticky open-door prompt in empty center passage');
  const idleSaves=h.record.writes;h.key('KeyE');check(h.record.writes===idleSaves,'E in open empty passage does not toggle a ghost target');h.key('KeyQ','keydown',true);h.frame();check(h.record.calls.at(-1).peek===null,'Q repeat cannot acquire open door');
  const target=h.record.world.targets.find(t=>t.id==='village-gate'),leaf=h.record.world.scene.getObjectByName('village-gate-left-door-leaf');const bounds=new THREE.Box3().setFromObject(leaf,true);const point=bounds.clampPoint(h.record.player.camera.position,new THREE.Vector3()).lerp(bounds.getCenter(new THREE.Vector3()),.02);h.aimAt(point);check(h.rayHits().length>0,'physical open leaf can be aimed within reach');h.key('KeyE');check(!h.record.snapshot.state.doors['village-gate'].open,'normal exact ray closes physical open leaf');h.frames(80);h.center();h.key('KeyQ','keydown',true);h.frame();check(Math.abs(h.angle())<1e-10&&h.record.calls.at(-1).peek===null,'closing while Q held does not reacquire');
  output.rearmDebug={angle:h.angle(),pose:h.record.player.pose(),hits:h.rayHits().map(x=>({name:x.object.name,distance:x.distance})),actions:target.actions,open:h.record.snapshot.state.doors['village-gate'].open};h.key('KeyQ','keyup');h.key('KeyQ');const closed=h.angle();check(closed<1e-10,'fresh Q acquisition also waits until next frame');h.frames(13,.22/13);check(h.angle()>.2,'fresh release then Q press can peek again');
  const releaseSave=h.record.writes;h.key('KeyQ','keyup');h.key('KeyE');check(h.record.writes===releaseSave,'Q release cancels intent before the next world frame');h.frame();check(h.record.calls.at(-1).peek===null,'world sees released Q on next frame');
  output.scenarios.push({name:'real main Q→E and re-arm sequence',writes:h.record.writes,interactCues:h.record.cues.filter(x=>x==='interact').length});
 }finally{h.game.stop();}
 h=launch();
 try{
  h.approach();h.peek();const saved=h.record.writes;h.record.player.reset({position:[0,1.6,5],yaw:0,pitch:0,crouching:false});h.key('KeyE');check(h.record.writes===saved&&!h.record.snapshot.state.doors['village-gate'].open,'out-of-reach E revalidates before dispatch with no frame');h.frame();h.record.player.reset({position:[0,1.6,.44],yaw:0,pitch:0,crouching:false});h.key('KeyQ','keydown',true);h.frames(80);check(h.record.calls.at(-1).peek===null&&Math.abs(h.angle())<1e-10,'returning within reach cannot revive canceled intent');
  h.peek();h.key('KeyS');let canceled=false;for(let i=0;i<15;i++){h.frame();if(h.record.snapshot.prompt===undefined){check(h.record.calls.at(-1).peek==='village-gate','movement cancel uses this frame pose after the existing world update');canceled=true;break;}}check(canceled,'moving out of reach cancels in frame');h.key('KeyS','keyup');h.frame();check(h.record.calls.at(-1).peek===null,'movement cancel affects next world update');
  output.scenarios.push({name:'fresh dispatch and post-movement cancellation'});
 }finally{h.game.stop();}
 for(const reset of ['pause','blur','menu','retry','continue','start','stop']){
  h=launch();try{
   h.approach();h.peek();const angle=h.angle();
   if(reset==='pause')h.record.callbacks.onPause();
   if(reset==='blur')h.win.dispatchEvent(new Event('blur'));
   if(reset==='menu')h.record.callbacks.onMenu();
   if(reset==='retry'){h.record.callbacks.onPause();h.record.callbacks.onRetry();}
   if(reset==='continue'){h.record.callbacks.onPause();h.record.callbacks.onMenu();h.record.callbacks.onContinue();}
   if(reset==='start')h.record.callbacks.onStart();
   if(reset==='stop')h.game.stop();
   if(reset==='stop'){const saved=h.record.writes,cues=h.record.cues.length;h.key('KeyE');h.key('KeyQ');check(!h.scheduled()&&h.record.writes===saved&&h.record.cues.length===cues,'stop removes key handlers and animation callback');}
   else{
    if(reset==='pause'||reset==='blur'){check(h.angle()===angle,reset+' does not snap door in event');h.record.callbacks.onResume();}
    if(reset==='menu')h.record.callbacks.onStart();
    h.frame();check(h.record.calls.at(-1).peek===null,reset+' clears transient Q before next world update');h.key('KeyQ','keydown',true);h.frame();check(h.record.calls.at(-1).peek===null,reset+' cannot revive via Q repeat');
   }
   output.scenarios.push({name:'reset '+reset});
  }finally{h.game.stop();}
 }
 output.exitCode=0;
 fs.writeFileSync('/tmp/mgl-gate03j-isolated/runtime-production-result.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output,null,2));
}catch(error){output.exitCode=1;output.error=String(error.stack??error);fs.writeFileSync('/tmp/mgl-gate03j-isolated/runtime-production-result.json',JSON.stringify(output,null,2));console.error(JSON.stringify(output,null,2));process.exitCode=1;}
finally{await v.close();}

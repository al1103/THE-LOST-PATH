import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createServer} from '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/vite/dist/node/index.js';
import * as THREE from '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/node_modules/three/build/three.module.js';
const root='/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH',art='/tmp/mgl-gate03j-isolated',EPS=1e-6;
const v=await createServer({root,configFile:false,cacheDir:art+'/vite-cache-threshold',appType:'custom',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}});
const result={kind:'numeric production-source 03J probe in isolated worktree; no overrides/browser/E2E',epsilonRad:EPS,epsilonDegrees:THREE.MathUtils.radToDeg(EPS),max90To0TheoreticalTailSeconds:Math.log((Math.PI/2)/EPS)/14,geometry:[],completion:[],irregular:[]};
try{
 const {createWorld}=await v.ssrLoadModule('/src/ma-giau-lac/world/index.ts');
 const world=createWorld();
 try{
  const entries=[['village-gate-left',1],['village-gate-right',-1],['house-front',-1]];
  world.scene.updateMatrixWorld(true);
  for(const [name,sign] of entries){
   const pivot=world.scene.getObjectByName('door-'+name),inverse=pivot.matrixWorld.clone().invert();
   let radius=0,vertices=0;
   pivot.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const positions=o.geometry.getAttribute('position'),matrix=inverse.clone().multiply(o.matrixWorld);for(let i=0;i<positions.count;i++){const p=new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(matrix);radius=Math.max(radius,Math.hypot(p.x,p.z));vertices++;}});
   result.geometry.push({name,sign,maxActualVertexRadialMeters:radius,vertices,maxEndpointSnapDisplacementMeters:2*radius*Math.sin(EPS/2)});
  }
  const state=open=>({phase:'playing',doors:{'village-gate':{open},'house-front':{open}}});
  const pivots=entries.map(([name])=>world.scene.getObjectByName('door-'+name));
  result.actualDoorFrozenPoses=[];
  for(const seed of ['signed-zero','near-closed','near-peek','near-open']){
   const base=seed==='signed-zero'?-0:seed==='near-closed'?.5e-6:seed==='near-peek'?THREE.MathUtils.degToRad(18)-.5e-6:Math.PI/2-.5e-6;
   pivots.forEach((p,i)=>p.rotation.y=base*entries[i][1]);
   world.update(0,{state:state(false),time:0});
   const capture=()=>pivots.map(p=>{const name=p.name.slice(5),panel=world.scene.getObjectByName(name==='house-front'?'house-front-door-leaf':name+'-door-leaf');return {angle:p.rotation.y,quaternion:p.quaternion.toArray(),matrix:[...panel.matrixWorld.elements],bounds:(()=>{const b=new THREE.Box3().setFromObject(panel,true);return [...b.min.toArray(),...b.max.toArray()];})()};});
   const before=capture();let updates=0;
   for(const dt of [0,-0,-.05,NaN,Infinity,-Infinity])for(const open of [true,false])for(const peek of [null,'village-gate','house-front']){
    world.update(dt,{state:state(open),peekingDoorId:peek,time:0});updates++;
    capture().forEach((pose,i)=>{assert.ok(Object.is(pose.angle,before[i].angle));for(const key of ['quaternion','matrix','bounds'])pose[key].forEach((x,j)=>assert.ok(Object.is(x,before[i][key][j])));});
   }
   result.actualDoorFrozenPoses.push({seed,doors:pivots.map(p=>p.name),updates,allBitsPreserved:true});
  }
  for(const fps of [2,4,10,30,60,144]){
   world.update(2.5,{state:state(true),time:0});
   assert.ok(pivots.every((p,i)=>p.rotation.y===Math.PI/2*entries[i][1]));
   let elapsed=0,frames=0;
   while(!pivots.every(p=>p.rotation.y===0)&&frames<10000){const dt=1/fps;world.update(dt,{state:state(false),time:elapsed});elapsed+=dt;frames++;}
   assert.ok(pivots.every(p=>p.rotation.y===0));
   result.completion.push({fps,frames,elapsedSeconds:elapsed,angles:pivots.map(p=>p.rotation.y)});
  }
  for(const pattern of [[.0001,1/144,1/60,.05,.1,.25,.5],[2.5],[.05,.05,.01,.03]]){
   for(const id of ['village-gate','house-front']){
    let updates=0;
    for(const degrees of [18,90,0,18,0]){
     const s={phase:'playing',doors:{'village-gate':{open:id==='village-gate'&&degrees===90},'house-front':{open:id==='house-front'&&degrees===90}}};
     let time=0,index=0;
     while(time<1.5){const dt=pattern[index++%pattern.length];world.update(dt,{state:s,peekingDoorId:degrees===18?id:null,time});time+=dt;updates++;}
     assert.ok(pivots.every((p,i)=>p.rotation.y===THREE.MathUtils.degToRad((entries[i][0].startsWith(id)?degrees:0)*entries[i][1])));
    }
    result.irregular.push({pattern,id,updates,completed:true});
   }
  }
 }finally{world.dispose();}
 result.exitCode=0;
}catch(e){result.exitCode=1;result.error=String(e.stack??e);process.exitCode=1;}finally{await v.close();fs.writeFileSync(art+'/threshold-probe-result.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}

import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer } from '/Users/tuanpa/Documents/THE-LOST-PATH/node_modules/vite/dist/node/index.js';
import * as THREE from '/Users/tuanpa/Documents/THE-LOST-PATH/node_modules/three/build/three.module.js';
const root='/Users/tuanpa/Documents/THE-LOST-PATH';
const art='/tmp/mgl-gate03i-5x2h4jr1';
const worldPath=path.join(root,'src/ma-giau-lac/world/index.ts');
const before=await fs.readFile(path.join(art,'index.ts.before'),'utf8');
const results={};
for(const baseline of [true,false]){
 const server=await createServer({configFile:false,root,server:{middlewareMode:true},appType:'custom',plugins:baseline?[{name:'gate03i-before-evidence',enforce:'pre',load(id){if(id===worldPath)return before;}}]:[]});
 try{
  const {createWorld}=await server.ssrLoadModule('/src/ma-giau-lac/world/index.ts');
  const {PlayerController,advancePlayer}=await server.ssrLoadModule('/src/ma-giau-lac/core/player.ts');
  const world=createWorld();
  try{
   const gate=world.targets.find(t=>t.id==='village-gate');
   const leaves=['left','right'].map(side=>world.scene.getObjectByName(`village-gate-${side}-door-leaf`));
   const pivots=['left','right'].map(side=>world.scene.getObjectByName(`door-village-gate-${side}`));
   const closed=leaves.map(leaf=>new THREE.Box3().setFromObject(leaf,true));
   const colliderRefs=leaves.map((leaf,i)=>world.colliders.find(c=>c.equals(closed[i])));
   const ray=new THREE.Raycaster(new THREE.Vector3(0,1.6,.44),new THREE.Vector3(0,0,-1),0,2.5);
   const fpsResults=[];
   for(const fps of [2,4,10,30,60]){
    const player=new PlayerController();player.reset(world.spawn);player.keys.add('KeyW');
    let remaining=2.2;
    while(remaining>Number.EPSILON){const dt=Math.min(1/fps,remaining);advancePlayer(player,dt,world.colliders,true);remaining-=dt;}
    const exactRay=new THREE.Raycaster();exactRay.setFromCamera(new THREE.Vector2(0,0),player.camera);exactRay.far=2.5;
    fpsResults.push({fps,eye:player.camera.position.toArray(),yaw:player.yaw,pitch:player.pitch,hits:exactRay.intersectObject(gate.object,true).map(h=>({name:h.object.name,distance:h.distance,inReach:h.distance<=gate.reach}))});
   }
   const phases=[];
   for(const phase of ['closed','q220ms','peek18','open90']){
    const state={phase:'playing',doors:{'village-gate':{open:phase==='open90'},'house-front':{open:false}}};
    const peek=phase==='q220ms'||phase==='peek18';
    if(phase==='q220ms')world.update(.22,{state,peekingDoorId:'village-gate',time:.22});
    else for(let i=0;i<600;i++)world.update(1/60,{state,peekingDoorId:peek?'village-gate':null,time:i/60});
    const bounds=leaves.map(leaf=>new THREE.Box3().setFromObject(leaf,true));
    const passage=new THREE.Box3(new THREE.Vector3(-.45,.2,-1.5),new THREE.Vector3(.45,1.7,-1.2));
    const player=new PlayerController();player.reset({position:[0,1.6,-.5],yaw:0,pitch:0,crouching:false});player.keys.add('KeyW');
    for(let i=0;i<80;i++)advancePlayer(player,.05,world.colliders,true);
    phases.push({phase,degrees:pivots.map(p=>THREE.MathUtils.radToDeg(p.rotation.y)),bounds:bounds.map(b=>({min:b.min.toArray(),max:b.max.toArray()})),colliderSync:colliderRefs.map((c,i)=>c.equals(bounds[i])),occluderIdentity:leaves.map(l=>world.occluders.filter(o=>o===l).length),centerHits:ray.intersectObjects(leaves).map(h=>({name:h.object.name,distance:h.distance})),passageBlocked:colliderRefs.some(c=>c.intersectsBox(passage)),walkEndZ:player.camera.position.z});
   }
   results[baseline?'before':'after']={seam:{leftMaxX:closed[0].max.x,rightMinX:closed[1].min.x,gap:closed[1].min.x-closed[0].max.x,exactClosed:closed[0].max.x===0&&closed[1].min.x===0},fpsResults,phases};
  }finally{world.dispose();}
 }finally{await server.close();}
}
await fs.writeFile(path.join(art,'actual-world-probe.json'),JSON.stringify(results,null,2));
if(results.before.seam.exactClosed||!results.after.seam.exactClosed)throw new Error('Unexpected seam regression evidence');
if(results.before.fpsResults.some(p=>p.hits.length)||results.after.fpsResults.some(p=>!p.hits.length||p.hits.some(h=>!h.inReach)))throw new Error('Unexpected exact-ray evidence');
if(results.after.phases.some(p=>p.colliderSync.some(ok=>!ok)||p.occluderIdentity.some(n=>n!==1)))throw new Error('Door geometry registration desynchronized');
if(results.after.phases.filter(p=>p.phase!=='closed').some(p=>p.centerHits.length))throw new Error('Real gap or passage closed');
console.log(JSON.stringify({beforeSeam:results.before.seam,afterSeam:results.after.seam,afterFPS:results.after.fpsResults,afterPhases:results.after.phases.map(p=>({phase:p.phase,degrees:p.degrees,colliderSync:p.colliderSync,centerHitCount:p.centerHits.length,passageBlocked:p.passageBlocked,walkEndZ:p.walkEndZ}))},null,2));

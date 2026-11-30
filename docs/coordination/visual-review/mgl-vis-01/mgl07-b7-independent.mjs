import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
const root='/Users/tuanpa/Documents/THE-LOST-PATH',out='/tmp/mgl07-b7-independent-result.json';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'), temp=fs.mkdtempSync(path.join(os.tmpdir(),'mgl07-b7-'));
const three=pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')).href;
const sourceFiles={current:path.join(root,'src/ma-giau-lac/world/index.ts'),before:'/tmp/mgl-b7-world-before.ts',doors:path.join(root,'src/ma-giau-lac/world/doors.ts')};
const hashes={};for(const [key,file] of Object.entries(sourceFiles)){const source=fs.readFileSync(file,'utf8');hashes[file]=sha(source);fs.writeFileSync(path.join(temp,key+'.ts'),source.replaceAll("from 'three'",`from '${three}'`).replaceAll("from './doors'","from './doors.ts'"));}
const THREE=await import(three);const currentFactory=await import(pathToFileURL(path.join(temp,'current.ts'))),beforeFactory=await import(pathToFileURL(path.join(temp,'before.ts')));
const current=currentFactory.createWorld(),before=beforeFactory.createWorld();
for(const w of [current,before])w.scene.updateMatrixWorld(true);
const checks=[],check=(label,pass,details={})=>checks.push({label,pass:!!pass,...details});
const near=(a,b,tol=1e-6)=>Math.abs(a-b)<=tol;
const get=(w,n)=>{const o=w.scene.getObjectByName(n);if(!o)throw Error('missing '+n);return o;};
const meshList=o=>{const r=[];o.traverse(c=>{if(c.isMesh)r.push(c);});return r;};
const vertexBounds=(o,frame)=>{const r=new THREE.Box3();const inv=frame?frame.matrixWorld.clone().invert():new THREE.Matrix4();for(const m of meshList(o)){const p=m.geometry.attributes.position,matrix=inv.clone().multiply(m.matrixWorld),v=new THREE.Vector3();for(let i=0;i<p.count;i++)r.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(matrix));}return r;};
const packed=b=>({min:b.min.toArray(),max:b.max.toArray()});
const movers=['banana-by-house','yard-old-haystack','lane-right-fruit-tree'];
const positions=[[10.3,-.065,-9.5],[9.4,-.065,-5.4],[10.5,-.065,-12.3]];
const neighborNames=['pond-banyan-silhouette','lane-left-fruit-tree','distant-bamboo-shadow','banana-by-pond','route-marker-well','broken-wooden-cart','pond-side-verge',...Array.from({length:3},(_,i)=>'distant-village-hut-'+i)];
const volume=(a,b)=>new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(...b));
const routes=[
 {name:'spawn-to-turn',box:volume([-.45,.2,-4],[.45,2.1,4.4])},
 {name:'front-house-turn',box:volume([-.45,.2,-3.85],[4.25,2.1,-2.95])},
 {name:'through-house',box:volume([-.45,.25,-2.6],[.45,2.1,3.5]),houseFrame:true},
 {name:'left-marker-bypass',box:volume([-1.55,.2,-13],[-.65,2.1,-3.6])},
 {name:'right-marker-bypass',box:volume([.95,.2,-13],[1.85,2.1,-3.6])}
];
// Independent 13-axis separating-axis test for a triangle against an axis-aligned box.
function triVsBox(points,box){
 const center=box.getCenter(new THREE.Vector3()),half=box.getSize(new THREE.Vector3()).multiplyScalar(.5),v=points.map(p=>p.clone().sub(center));
 const xyz=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
 const edges=[v[1].clone().sub(v[0]),v[2].clone().sub(v[1]),v[0].clone().sub(v[2])];
 const axes=[...xyz,edges[0].clone().cross(edges[1])];for(const e of edges)for(const axis of xyz)axes.push(e.clone().cross(axis));
 for(const axis of axes){if(axis.lengthSq()<1e-20)continue;const dots=v.map(p=>p.dot(axis)),r=half.x*Math.abs(axis.x)+half.y*Math.abs(axis.y)+half.z*Math.abs(axis.z);if(Math.min(...dots)>r+1e-9||Math.max(...dots)<-r-1e-9)return false;}return true;
}
function triangles(o,frame){const r=[];for(const m of meshList(o)){const p=m.geometry.attributes.position,index=m.geometry.index,matrix=frame.matrixWorld.clone().invert().multiply(m.matrixWorld);for(let k=0;k<(index?index.count:p.count);k+=3){r.push([0,1,2].map(offset=>new THREE.Vector3().fromBufferAttribute(p,index?index.getX(k+offset):k+offset).applyMatrix4(matrix)));}}return r;}
function penetration(w,label){const house=get(w,'village-house'),structures=meshList(house).filter(m=>m.geometry.type==='BoxGeometry'&&/wall|thatch|roof|rafter|eave/.test(m.name));const hb=vertexBounds(house,house),metrics=[];let triangleTests=0,threeDifferences=0;
 for(let i=0;i<movers.length;i++){const n=movers[i],group=get(w,n),details=[];for(const solid of structures){solid.geometry.computeBoundingBox();let hits=0;for(const vertices of triangles(group,solid)){triangleTests++;const actual=triVsBox(vertices,solid.geometry.boundingBox),oracle=solid.geometry.boundingBox.intersectsTriangle(new THREE.Triangle(...vertices));if(actual!==oracle)threeDifferences++;if(actual)hits++;}if(hits)details.push({structure:solid.name,hits});}
 const localBounds=vertexBounds(group,house),clearance=localBounds.min.x-hb.max.x;const worldBounds=vertexBounds(group);const overlaps=[...neighborNames,...movers.filter(x=>x!==n)].filter(x=>worldBounds.intersectsBox(vertexBounds(get(w,x))));const routeHits=routes.filter(r=>vertexBounds(group,r.houseFrame?house:null).intersectsBox(r.box)).map(r=>r.name);
 metrics.push({name:n,position:group.position.toArray(),worldBounds:packed(worldBounds),houseFrameBounds:packed(localBounds),houseEnvelopeMaxX:hb.max.x,clearance,triangleHits:details,neighborOverlaps:overlaps,routeHits});
 if(label==='current'){check('B7 exact approved position '+n,positions[i].every((v,k)=>near(v,group.position.toArray()[k])));check('B7 SAT no structure penetration '+n,details.length===0);check('B7 complete-house envelope gap >= .25 '+n,clearance>=.25);check('B7 no neighbor overlap '+n,overlaps.length===0);check('B7 five corridors clear of relocation '+n,routeHits.length===0);}
 }
 check('Independent SAT agrees with Three oracle '+label,threeDifferences===0,{triangles:triangleTests,structures:structures.map(s=>s.name),disagreements:threeDifferences});return {metrics,triangleTests,structureCount:structures.length};
}
const previous=penetration(before,'before'),now=penetration(current,'current');
for(const entry of previous.metrics)check('B7 previous penetration reproduced '+entry.name,entry.triangleHits.length>0,{hits:entry.triangleHits});
for(const route of routes){const size=route.box.getSize(new THREE.Vector3()),crossWidth=Math.min(size.x,size.z);check('B7 route width >= .90 '+route.name,crossWidth>=.9-1e-9,{box:packed(route.box),frame:route.houseFrame?'house':'world',width:crossWidth});}
const all=(w)=>{const a=[];w.scene.traverse(o=>a.push(o));return a;};
const oldObjects=all(before),newObjects=all(current);check('B7 object count and names unchanged',oldObjects.length===newObjects.length&&oldObjects.every((o,i)=>o.name===newObjects[i].name&&o.type===newObjects[i].type));
const descendant=(o,n)=>{for(let p=o;p;p=p.parent)if(p.name===n)return true;return false;};
const materialRecord=m=>({type:m.type,color:m.color?.getHex(),emissive:m.emissive?.getHex(),emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,map:m.map?{name:m.map.name,data:m.map.image?.data?sha(m.map.image.data):null}:null,gradient:m.gradientMap?sha(m.gradientMap.image.data):null});
const geoRecord=g=>({type:g.type,index:g.index?sha(Buffer.from(g.index.array.buffer,g.index.array.byteOffset,g.index.array.byteLength)):null,attributes:Object.entries(g.attributes).map(([k,v])=>({name:k,itemSize:v.itemSize,data:sha(Buffer.from(v.array.buffer,v.array.byteOffset,v.array.byteLength))}))});
const unexpectedGeometry=[],unexpectedLocal=[],unexpectedWorld=[],unexpectedMaterial=[];const expectedFlames=['house-altar-candle-flame--0.5','house-altar-candle-flame-0.5'];
for(let i=0;i<oldObjects.length;i++){const old=oldObjects[i],cur=newObjects[i],isFlame=expectedFlames.includes(cur.name),inMover=movers.some(n=>descendant(cur,n));if(cur.isMesh){if(JSON.stringify(geoRecord(old.geometry))!==JSON.stringify(geoRecord(cur.geometry))&&!isFlame)unexpectedGeometry.push(cur.name);if(JSON.stringify(materialRecord(old.material))!==JSON.stringify(materialRecord(cur.material))&&!isFlame)unexpectedMaterial.push(cur.name);}
 if(JSON.stringify(old.matrix.elements)!==JSON.stringify(cur.matrix.elements)&&!movers.includes(cur.name)&&!isFlame&&cur.name!=='house-altar-candle-glow')unexpectedLocal.push(cur.name);
 if(JSON.stringify(old.matrixWorld.elements)!==JSON.stringify(cur.matrixWorld.elements)&&!inMover&&!isFlame&&cur.name!=='house-altar-candle-glow')unexpectedWorld.push(cur.name);
}
check('B7 geometry unchanged outside two flame meshes',unexpectedGeometry.length===0,{unexpectedGeometry});check('B7 transforms only approved objects',unexpectedLocal.length===0&&unexpectedWorld.length===0,{unexpectedLocal,unexpectedWorld});check('B7 materials/textures unchanged outside altar flames',unexpectedMaterial.length===0,{unexpectedMaterial});
const targets=w=>w.targets.map(t=>({id:t.id,label:t.label,position:t.position.toArray(),reach:t.reach,actions:t.actions}));check('B7 spawn and targets unchanged',JSON.stringify(before.spawn)===JSON.stringify(current.spawn)&&JSON.stringify(targets(before))===JSON.stringify(targets(current)));
const key=o=>oldObjects.indexOf(o);check('B7 occluder inventory unchanged',before.occluders.length===current.occluders.length&&before.occluders.every((o,i)=>oldObjects.indexOf(o)===newObjects.indexOf(current.occluders[i])));
const movedMeshes=movers.flatMap(n=>meshList(get(before,n)).map(o=>({old:o,new:newObjects[oldObjects.indexOf(o)]})));const unexpectedColliders=[];let movedColliders=0;check('B7 collider count unchanged',before.colliders.length===current.colliders.length);
for(let i=0;i<before.colliders.length;i++){const ob=before.colliders[i],nb=current.colliders[i];if(ob.equals(nb))continue;const match=movedMeshes.find(pair=>new THREE.Box3().setFromObject(pair.old).equals(ob)&&new THREE.Box3().setFromObject(pair.new).equals(nb));if(match)movedColliders++;else unexpectedColliders.push(i);}check('B7 collider changes only moved primitive bounds',unexpectedColliders.length===0,{movedColliders,unexpectedColliders});
const altar=get(current,'house-ancestral-altar-shelf'),flames=expectedFlames.map(n=>get(current,n));const candleMetrics=[];for(const flame of flames){const b=vertexBounds(flame,altar),candle=get(current,flame.name.replace('candle-flame','candle')),cb=vertexBounds(candle,altar),g=flame.geometry.parameters;check('B7 flame supported and sized '+flame.name,near(b.min.y,cb.max.y)&&near(b.min.y,1.31)&&near(b.max.y,1.4)&&near(flame.position.y,1.355)&&near(g.radius,.034)&&near(g.height,.09)&&flame.position.x===candle.position.x&&flame.position.z===candle.position.z,{bounds:packed(b)});check('B7 altar-only opaque emissive '+flame.name,near(flame.material.emissiveIntensity,2.4)&&!flame.material.transparent&&flame.material.opacity===1&&flame.material.emissive.getHex()===0xff8a24&&!flame.castShadow&&flame.userData.outlineParameters?.visible===false);candleMetrics.push({name:flame.name,bounds:packed(b),center:flame.position.toArray(),radius:g.radius,emissive:flame.material.emissiveIntensity});}
const altarMaterial=flames[0].material;check('B7 one new material shared by two flames',flames[1].material===altarMaterial&&meshList(current.scene).filter(m=>m.material===altarMaterial).length===2);
const oilFlames=meshList(current.scene).filter(o=>/-flame$/.test(o.name));check('B7 oil flames unchanged at 1.55',oilFlames.length===3&&oilFlames.every(o=>near(o.material.emissiveIntensity,1.55)&&o.material!==altarMaterial),{names:oilFlames.map(o=>o.name)});
const points=all(current).filter(o=>o.isPointLight),priorPoints=all(before).filter(o=>o.isPointLight);check('B7 exactly six existing point lights',points.length===6&&points.every((o,i)=>o.name===priorPoints[i].name));
const lightRecord=o=>({type:o.type,position:o.position.toArray(),color:o.color.getHex(),intensity:o.intensity,distance:o.distance,decay:o.decay,groundColor:o.groundColor?.getHex()});const globalLightChanges=all(current).filter(o=>o.isLight&&o.name!=='house-altar-candle-glow').filter(o=>JSON.stringify(lightRecord(o))!==JSON.stringify(lightRecord(oldObjects[newObjects.indexOf(o)]))).map(o=>o.name);check('B7 all other lights unchanged',globalLightChanges.length===0,{globalLightChanges});
const altarGlow=get(current,'house-altar-candle-glow');check('B7 existing altar glow parameters',near(altarGlow.intensity,8.5)&&near(altarGlow.distance,2.8)&&near(altarGlow.decay,2)&&altarGlow.position.toArray().every((v,i)=>near(v,[0,1.38,.12][i])));
for(const time of [0,.1,.27,.55,1,2,3.14159,6.25,10]){const state={phase:'playing',doors:{'village-gate':{open:false},'house-front':{open:false}}};current.update(1/60,{state,time});before.update(1/60,{state,time});const expected=8.5+Math.sin(time*6.3+2.6)*.45+Math.sin(time*13.7+2.6*1.7)*.22;check('B7 flicker unchanged time '+time,near(altarGlow.intensity,expected)&&near(altarGlow.intensity-get(before,'house-altar-candle-glow').intensity,4.9));}
const geo=new Set(),mats=new Set(),textures=new Set();for(const o of meshList(current.scene)){geo.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);for(const x of Object.values(m))if(x?.isTexture)textures.add(x);}}
const disposal=[];for(const [kind,set]of [['geometry',geo],['material',mats],['texture',textures]])for(const o of set){const count={kind,flameMaterial:o===altarMaterial,count:0};o.addEventListener('dispose',()=>count.count++);disposal.push(count);}current.dispose();current.dispose();before.dispose();check('B7 all actual resources disposed exactly once',disposal.every(x=>x.count===1),{geometry:geo.size,materials:mats.size,textures:textures.size});check('B7 new altar material disposed exactly once',disposal.find(x=>x.flameMaterial)?.count===1);check('B7 dispose clears collections',current.scene.children.length===0&&current.colliders.length===0&&current.occluders.length===0&&current.targets.length===0);
const sourceStable=Object.entries(hashes).every(([f,h])=>sha(fs.readFileSync(f))===h);check('B7 source stable before/after',sourceStable);
const result={time:new Date().toISOString(),hashes,checks,previous,current:now,candleMetrics,routeBoxes:routes.map(r=>({name:r.name,box:packed(r.box),frame:r.houseFrame?'house':'world'})),total:checks.length,failed:checks.filter(c=>!c.pass).map(c=>c.label),sourceStable};fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify({out,time:result.time,hashes,total:result.total,failed:result.failed,current:now,candleMetrics,sourceStable},null,2));process.exitCode=result.failed.length?1:0;

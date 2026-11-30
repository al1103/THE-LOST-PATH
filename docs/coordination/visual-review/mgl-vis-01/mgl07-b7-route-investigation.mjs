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

for(let i=0;i<600;i++)current.update(1/60,{state:{phase:'playing',doors:{'village-gate':{open:true},'house-front':{open:true}}},time:0});
const meshBoxes=meshList(current.scene).map(o=>({name:o.name,box:new THREE.Box3().setFromObject(o)}));
for(const r of routes){const inv=r.houseFrame?get(current,'village-house').matrixWorld.clone().invert():new THREE.Matrix4();const blockers=current.colliders.map((b,i)=>({box:b.clone().applyMatrix4(inv),i,world:b})).filter(x=>x.box.max.y>.12&&x.box.min.y<1.6&&x.box.intersectsBox(r.box)).map(x=>({collider:x.i,names:meshBoxes.filter(m=>m.box.equals(x.world)).map(m=>m.name),box:packed(x.box)}));console.log(JSON.stringify({route:r.name,blockers}));}
current.dispose();before.dispose();

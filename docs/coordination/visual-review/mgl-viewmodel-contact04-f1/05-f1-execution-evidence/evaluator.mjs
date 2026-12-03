import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve, join } from 'node:path';

const ROOT = '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH';
const HOME = dirname(fileURLToPath(import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const now = () => performance.now();
const copy = a => a.slice();
const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length = a => Math.hypot(...a);
const unit = a => { const n=length(a); if(!(n>0)||!Number.isFinite(n))throw Error('invalid_normalization');return mul(a,1/n); };
const finite = a => a.every(Number.isFinite);
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const jsonLosslessMetadata = path => JSON.parse(readFileSync(path,'utf8').replace(/("mtime_ns"\s*:\s*)(\d+)/g,'$1"$2"'));
const assertion = (ok,label) => { if(!ok)throw Error(label); };
const CENTERS = [[.058,-.003,-.083],[.063,-.001,-.058],[.066,-.006,.005],[.067,-.014,.062],[.066,-.023,.088],[.068,-.034,.111],[.075,-.05,.137],[.084,-.066,.163],[.129,-.132,.265],[.223,-.247,.43]];
const ALPHAS = [-60,-30,0,30], BETAS = [-15,0,15,25];
const ORIENTATIONS = [[1.10,0,-.13],[.90,-.35,-.13],[.90,.35,-.13]];
const HEAD_NEAR=.035, ARM_NEAR=.036, FAR=90, ASPECT=1.6, TAN=Math.tan(34*Math.PI/180);
const FIXTURES = [
  ...[['S',1.6],['C',.95]].flatMap(([tag,eye])=>[['F','front'],['R','right'],['FR','corner']].map(([suffix,kind])=>({id:`${tag}-${suffix}`,eye,pitch:.4,kind,d:.325}))),
  {id:'S-F0',eye:1.6,pitch:0,kind:'front',d:.325},
  {id:'C-F0',eye:.95,pitch:0,kind:'front',d:.325},
  {id:'C-4W0',eye:.95,pitch:0,kind:'four',d:.23},
];
const result = {status:'NOT_RUN',scope:'FINITE_RAW_WITNESSES_ONLY_NO_PRODUCTION_OR_GATE',headCameraNear:HEAD_NEAR,affectedForearmMinDepth:ARM_NEAR,plannedJointStates:16,plannedFixtures:9,plannedOrientations:3,plannedSlots:432,maxEndpointChecks:864,stages:{},slots:[],witnesses:[],limitations:['BLOCKED_SELF_SOLID','ATTACHMENT_UNPROVEN','NO_RUNTIME_VISUAL_OR_PERFORMANCE_ACCEPTANCE']};
let THREE, runDir, started, cpuStart, stageDeadline, wallDeadline, rig, scene, player, manifest, baselineManifest, binding, generated=[];
let metadataBefore, vertices, meshes, triangles, bindings, armFlags, headFlags, focusFlags, handFlags, lensRest, axes, cacheStates=[];
let attemptedRegions=0, endpointChecks=0;
const failBudget = reason => { const e=Error(reason);e.budget=true;throw e; };
function deadline() { if(now()>wallDeadline)failBudget('WHOLE_BATCH_WALL_50S'); if(stageDeadline&&now()>stageDeadline)failBudget('STAGE_WALL_BUDGET'); }
function inventory(dir) {
  const walk = absoluteDir => readdirSync(absoluteDir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(absoluteDir,e.name)):[join(absoluteDir,e.name)]);
  return walk(dir).map(absolutePath=>absolutePath.slice(ROOT.length+1)).sort();
}
function sourceGuard() {
  const rows={};
  for(const [name,expected] of Object.entries(manifest.fileMetadata)) {
    const path=resolve(ROOT,name);assertion(path.startsWith(ROOT+'/'),'source_path_escape');
    const s=statSync(path,{bigint:true}),actual={sha256:sha(readFileSync(path)),size:Number(s.size),mtime_ns:s.mtimeNs.toString()};
    assertion(actual.sha256===expected.sha256&&actual.size===expected.size&&actual.mtime_ns===String(expected.mtime_ns),'source_drift:'+name);rows[name]=actual;
  }
  assertion(JSON.stringify(inventory(join(ROOT,'src/ma-giau-lac')))===JSON.stringify(manifest.runtimeInventory),'inventory_drift');return rows;
}
function extractBlock(source,marker) {
  const start=source.indexOf(marker);assertion(start>=0,'missing_physics_marker:'+marker);const brace=source.indexOf('{',start);let n=0,quote=null,escape=false;
  for(let i=brace;i<source.length;i++) { const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')n++;else if(c==='}'&&--n===0)return source.slice(start,i+1); }
  throw Error('unbalanced_physics_block:'+marker);
}
function verifyPhysics() {
  const original=readFileSync(join(HOME,'player-freeze13.ts.txt'),'utf8'),current=readFileSync(join(ROOT,'src/ma-giau-lac/core/player.ts'),'utf8');
  const markers=['export function advancePlayer(','constructor()','reset(pose:','look(dx:','queueLook(dx:','pose():','update(dt:'];
  const rows=markers.map(marker=>{const a=extractBlock(original,marker),b=extractBlock(current,marker);assertion(a===b,'physics_block_changed:'+marker);return{marker,sha256:sha(a),byteExact:true};});
  for(const marker of ['const PLAYER_STEP =','const MAX_CATCH_UP =','const MAX_LOOK_STEP =','readonly camera =']) {const a=original.split('\n').find(x=>x.includes(marker)),b=current.split('\n').find(x=>x.includes(marker));assertion(a===b,'physics_constant_changed:'+marker);rows.push({marker,sha256:sha(a),byteExact:true});}
  if(sha(current)!==sha(original)) {assertion(binding.playerPhysicsProofPath&&binding.playerPhysicsProofSHA256,'missing_root_P02_proof');assertion(sha(readFileSync(binding.playerPhysicsProofPath))===binding.playerPhysicsProofSHA256,'root_P02_proof_hash');}
  result.playerPhysics={baselineSHA256:sha(original),currentSHA256:sha(current),blocks:rows,rootProof:binding.playerPhysicsProofPath??null};
}
function frameCheck() {
  const a=unit(sub(CENTERS[9],CENTERS[4])),l=unit(sub([1,0,0],mul(a,a[0]))),d=unit(cross(a,l)),closed=mul([0,342,224],1/Math.sqrt(167140));
  const errors={axisNorm:Math.abs(length(a)-1),lateralNorm:Math.abs(length(l)-1),deviationNorm:Math.abs(length(d)-1),dotAL:Math.abs(dot(a,l)),dotAD:Math.abs(dot(a,d)),dotLD:Math.abs(dot(l,d)),determinant:Math.abs(dot(cross(l,d),a)-1),closedFormula:length(sub(d,closed))};
  assertion(Object.values(errors).every(x=>Number.isFinite(x)&&x<=1e-12),'fixed_double_frame_assertion');result.frame={a,l,d,closed,errors,tolerance:1e-12,source:'declared_double_centers_not_Float32_centroids'};return{a,l,d};
}
async function loadCurrentFactories() {
  const mod=await import('node:module');assertion(typeof mod.stripTypeScriptTypes==='function','stripTypeScriptTypes_unavailable_STOP');
  const threeURL=pathToFileURL(join(ROOT,'node_modules/three/build/three.module.js')).href;
  const hullURL=pathToFileURL(join(ROOT,'node_modules/three/examples/jsm/math/ConvexHull.js')).href;
  THREE=await import(threeURL);deadline();const stage=join(runDir,'current-factories');mkdirSync(stage);
  const specs=[['geometry','src/ma-giau-lac/flashlight/geometry.ts'],['index','src/ma-giau-lac/flashlight/index.ts'],['player','src/ma-giau-lac/core/player.ts']];
  for(const [name,path] of specs) {
    const raw=readFileSync(join(ROOT,path),'utf8');let js=mod.stripTypeScriptTypes(raw,{mode:'strip',sourceUrl:join(ROOT,path)});
    js=js.replace(/(['"])three\1/g,JSON.stringify(threeURL)).replace(/(['"])three\/addons\/math\/ConvexHull\.js\1/g,JSON.stringify(hullURL));
    js=js.replace(/(['"])\.\/geometry\1/g,JSON.stringify(pathToFileURL(join(stage,'geometry.mjs')).href));
    const imports=[...js.matchAll(/\b(?:from\s*|import\s*)(["'])([^"']+)\1/g)].map(m=>m[2]);
    assertion(imports.every(x=>[threeURL,hullURL,pathToFileURL(join(stage,'geometry.mjs')).href].includes(x)),'unexpected_factory_import:'+path);
    const dest=join(stage,name+'.mjs');writeFileSync(dest,js,{flag:'wx'});generated.push({source:path,sourceSHA256:sha(raw),module:dest,moduleSHA256:sha(js),imports});deadline();
  }
  const factories=await import(pathToFileURL(join(stage,'index.mjs')).href),players=await import(pathToFileURL(join(stage,'player.mjs')).href);
  return{createFlashlight:factories.createFlashlight,PlayerController:players.PlayerController};
}
function chain(o) { const a=[];for(let p=o;p;p=p.parent)a.push({name:p.name,type:p.type,position:p.position.toArray(),quaternion:p.quaternion.toArray(),scale:p.scale.toArray()});return a; }
function relativeMatrix(o,ancestor) {let m=new THREE.Matrix4();for(let p=o;p!==ancestor;p=p.parent){assertion(p,'missing_group_ancestor');p.updateMatrix();m.premultiply(p.matrix);}return m;}
function ringCenter(points) {return mul(points.reduce(add,[0,0,0]),1/points.length);}
function bindAt(center) {
  const cumulative=[0];for(let i=5;i<=9;i++)cumulative.push(cumulative.at(-1)+length(sub(CENTERS[i],CENTERS[i-1])));
  const span=cumulative[4];let best=null;
  for(let segment=0;segment<5;segment++){const a=CENTERS[4+segment],edge=sub(CENTERS[5+segment],a),u=clamp(dot(sub(center,a),edge)/dot(edge,edge),0,1),c=add(a,mul(edge,u)),dist=length(sub(center,c));const candidate={segment,u,c,s:(cumulative[segment]+u*length(edge))/span,dist};if(!best||dist<best.dist-1e-12||(Math.abs(dist-best.dist)<=1e-12&&segment<best.segment))best=candidate;}
  return best;
}
function extractGeometry() {
  vertices=[];meshes=[];triangles=[];bindings=[];armFlags=[];headFlags=[];focusFlags=[];handFlags=[];
  scene.updateMatrixWorld(true);assertion(rig.group.parent===player.camera,'rig_parent_not_camera');assertion(player.camera.parent===scene,'camera_parent_not_isolated_scene');
  result.parentChains={rig:chain(rig.group),lens:chain(rig.lens),camera:chain(player.camera)};
  const hands=['right-palm-forearm','right-index-finger','right-middle-finger','right-ring-finger','right-little-finger'];
  rig.group.traverse(o=>{
    if(!(o instanceof THREE.Mesh)||o.name==='torch-dust-beam')return;
    const m=relativeMatrix(o,rig.group),positions=o.geometry.getAttribute('position'),normals=o.geometry.getAttribute('normal'),uv=o.geometry.getAttribute('uv');
    const start=vertices.length,points=[];for(let i=0;i<positions.count;i++){const local=new THREE.Vector3().fromBufferAttribute(positions,i),v=local.clone().applyMatrix4(m);points.push(v.toArray());vertices.push(v.toArray());bindings.push(null);armFlags.push(false);headFlags.push(/torch-(head-shoulder|head-rim|head-protective-lip|glass-lens)/.test(o.name));focusFlags.push(/right-(palm|.*finger)|torch-(aged-metal-barrel|head-shoulder|head-rim|head-protective-lip)/.test(o.name));handFlags.push(hands.indexOf(o.name));const actual=local.clone().applyMatrix4(o.matrixWorld),reconstructed=v.clone().applyMatrix4(rig.group.matrixWorld);assertion(actual.distanceTo(reconstructed)<1e-12,'object_group_parentchain_mismatch:'+o.name);}
    const indices=o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:positions.count},(_,i)=>i);assertion(indices.length%3===0,'triangle_count_not_multiple3');
    const record={name:o.name,start,count:positions.count,indices,relativeMatrix:m.toArray(),positionHash:sha(Buffer.from(positions.array.buffer,positions.array.byteOffset,positions.array.byteLength)),normalHash:normals?sha(Buffer.from(normals.array.buffer,normals.array.byteOffset,normals.array.byteLength)):null,uvHash:uv?sha(Buffer.from(uv.array.buffer,uv.array.byteOffset,uv.array.byteLength)):null,rawPositions:positions.array.slice(),rawNormals:normals?.array.slice(),object:o};meshes.push(record);
    for(let i=0;i<indices.length;i+=3)triangles.push({mesh:o.name,localTriangle:i/3,ids:indices.slice(i,i+3).map(x=>start+x)});
    if(o.name==='right-palm-forearm'){
      assertion(positions.count===122,'palm_vertex_layout_changed');for(let ring=0;ring<10;ring++){const c=ringCenter(points.slice(ring*12,ring*12+12));assertion(length(sub(c,CENTERS[ring]))<1e-7,'palm_source_center_mismatch:'+ring);for(let j=0;j<12;j++)bindings[start+ring*12+j]={...bindAt(CENTERS[ring]),s:ring<=4?0:bindAt(CENTERS[ring]).s,center:CENTERS[ring]};}
      bindings[start+120]={...bindAt(CENTERS[0]),s:0,center:CENTERS[0]};bindings[start+121]={...bindAt(CENTERS[9]),center:CENTERS[9]};
      for(let i=60;i<122;i++)if(i!==120)armFlags[start+i]=true;
    }else if(o.name==='right-sleeve-cuff'){
      assertion(positions.count===74,'cuff_vertex_layout_changed');for(let ring=0;ring<6;ring++){const b=bindAt(ringCenter(points.slice(ring*12,ring*12+12)));for(let j=0;j<12;j++)bindings[start+ring*12+j]=b;}bindings[start+72]=bindings[start];bindings[start+73]=bindings[start+60];for(let i=0;i<positions.count;i++)armFlags[start+i]=true;
    }else if(o.name==='right-sleeve-stitched-seam'){
      const radial=o.geometry.parameters.radialSegments,tubular=o.geometry.parameters.tubularSegments;assertion(radial===4&&tubular===8&&positions.count===45,'seam_vertex_layout_changed');for(let ring=0;ring<=tubular;ring++){const b=bindAt(ringCenter(points.slice(ring*(radial+1),ring*(radial+1)+radial)));for(let j=0;j<=radial;j++)bindings[start+ring*(radial+1)+j]=b;}for(let i=0;i<positions.count;i++)armFlags[start+i]=true;
    }
  });
  assertion(vertices.length===4386,'rest_vertex_count_mismatch');assertion(armFlags.filter(Boolean).length===180,'affected_vertex_count_mismatch');
  lensRest=new THREE.Vector3(0,0,0).applyMatrix4(relativeMatrix(rig.lens,rig.group)).toArray();assertion(length(sub(lensRest,[0,0,-.186]))<1e-12,'lens_binding_changed');
  result.geometry={vertices:vertices.length,affected:armFlags.filter(Boolean).length,meshes:meshes.map(({object,rawPositions,rawNormals,...m})=>m),restGroupVerticesSHA256:sha(Buffer.from(new Float64Array(vertices.flat()).buffer)),lensRest};
}
function rot(q,v){return new THREE.Vector3(...v).applyQuaternion(q).toArray();}
function joint(alpha,beta) {
  const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axes.l),alpha*Math.PI/180).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axes.d),beta*Math.PI/180)).normalize();if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const n=Math.hypot(q.x,q.y,q.z),angle=2*Math.atan2(n,q.w);assertion(Number.isFinite(angle)&&q.w>0,'joint_log_ambiguous');const axis=n===0?[1,0,0]:[q.x/n,q.y/n,q.z/n];return{q,axis,angle};
}
function partialQuaternion(j,s){return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...j.axis),clamp(s,0,1)*j.angle);}
function deform(alpha,beta) {
  const j=joint(alpha,beta),neutral=alpha===0&&beta===0,cumulative=[0];for(let i=5;i<=8;i++)cumulative.push(cumulative.at(-1)+length(sub(CENTERS[i],CENTERS[i-1])));const span=cumulative.at(-1),s=[0,0,0,0,0,...cumulative.slice(1).map(v=>v/span)],centers=CENTERS.map(copy);
  if(!neutral){for(let i=5;i<=8;i++)centers[i]=add(centers[i-1],rot(partialQuaternion(j,(s[i-1]+s[i])/2),sub(CENTERS[i],CENTERS[i-1])));centers[9]=add(centers[8],rot(j.q,sub(CENTERS[9],CENTERS[8])));}
  const posed=vertices.map((v,i)=>{
    if(neutral||!armFlags[i])return copy(v);const b=bindings[i];assertion(b,'affected_missing_binding');if(b.s>=1)return add(centers[8],rot(j.q,sub(v,CENTERS[8])));if(b.s<=0)return copy(v);const c=add(centers[4+b.segment],mul(sub(centers[5+b.segment],centers[4+b.segment]),b.u));return add(c,rot(partialQuaternion(j,b.s),sub(v,b.c)));
  });
  return{alpha,beta,j,neutral,posed,centers};
}
function shapeCheck(state) {
  const p=state.posed,edges=new Set(),bad=[],metrics={edgeMin:Infinity,edgeMax:-Infinity,sigmaMin:Infinity,sigmaMax:-Infinity,areaMin:Infinity,areaMax:-Infinity,normalDotMin:Infinity,centerlineRelativeErrorMax:0,ringDistanceRelativeErrorMax:0};
  const reject=(kind,detail)=>{if(bad.length<24)bad.push({kind,...detail});};
  for(let i=5;i<=9;i++){const a=length(sub(CENTERS[i],CENTERS[i-1])),b=length(sub(state.centers[i],state.centers[i-1])),err=Math.abs(b-a)/a;metrics.centerlineRelativeErrorMax=Math.max(metrics.centerlineRelativeErrorMax,err);if(err>1e-6)reject('centerline_length',{ring:i,err});}
  for(const m of meshes.filter(m=>['right-palm-forearm','right-sleeve-cuff','right-sleeve-stitched-seam'].includes(m.name))){const size=m.name==='right-sleeve-stitched-seam'?5:12,rings=m.name==='right-palm-forearm'?10:m.name==='right-sleeve-cuff'?6:9;for(let r=0;r<rings;r++)for(let a=0;a<size;a++)for(let b=a+1;b<size;b++){const x=m.start+r*size+a,y=m.start+r*size+b,old=length(sub(vertices[x],vertices[y])),next=length(sub(p[x],p[y]));if(old<=1e-12){if(next>1e-12)reject('duplicate_ring_split',{mesh:m.name,r,a,b});continue;}const err=Math.abs(next-old)/old;metrics.ringDistanceRelativeErrorMax=Math.max(metrics.ringDistanceRelativeErrorMax,err);if(err>1e-6)reject('ring_pair_distance',{mesh:m.name,r,a,b,err});}}
  for(const t of triangles){if(!t.ids.some(i=>armFlags[i]))continue;deadline();const old=t.ids.map(i=>vertices[i]),next=t.ids.map(i=>p[i]),e0=sub(old[1],old[0]),e1=sub(old[2],old[0]),normal=cross(e0,e1),oldArea=length(normal);if(oldArea<=1e-15)throw Error('baseline_degenerate_triangle:'+t.mesh+':'+t.localTriangle);
    for(const [a,b]of[[t.ids[0],t.ids[1]],[t.ids[1],t.ids[2]],[t.ids[2],t.ids[0]]]){const key=a<b?a+':'+b:b+':'+a;if(edges.has(key))continue;edges.add(key);const r=length(sub(p[a],p[b]))/length(sub(vertices[a],vertices[b]));metrics.edgeMin=Math.min(metrics.edgeMin,r);metrics.edgeMax=Math.max(metrics.edgeMax,r);if(!Number.isFinite(r)||r<.8||r>1.25)reject('edge_ratio',{mesh:t.mesh,a,b,value:r});}
    const n0=unit(normal),basisX=unit(e0),basisY=cross(n0,basisX),L=length(e0),x=dot(e1,basisX),h=dot(e1,basisY),d0=sub(next[1],next[0]),d1=sub(next[2],next[0]);if(!(h>0))throw Error('rest_basis_invalid');const f0=mul(d0,1/L),f1=mul(sub(d1,mul(d0,x/L)),1/h),g0=dot(f0,f0),g1=dot(f1,f1),g01=dot(f0,f1),disc=Math.hypot(g0-g1,2*g01),lo=(g0+g1-disc)/2,hi=(g0+g1+disc)/2;
    const s0=Math.sqrt(Math.max(0,lo)),s1=Math.sqrt(Math.max(0,hi)),newN=cross(d0,d1),area=length(newN)/oldArea,sAverage=t.ids.reduce((v,i)=>v+(bindings[i]?.s??0),0)/3,expectedN=rot(partialQuaternion(state.j,sAverage),n0),normalDot=length(newN)>0?dot(unit(newN),expectedN):-1;
    metrics.sigmaMin=Math.min(metrics.sigmaMin,s0);metrics.sigmaMax=Math.max(metrics.sigmaMax,s1);metrics.areaMin=Math.min(metrics.areaMin,area);metrics.areaMax=Math.max(metrics.areaMax,area);metrics.normalDotMin=Math.min(metrics.normalDotMin,normalDot);
    if(![s0,s1,area,normalDot].every(Number.isFinite)||lo< -1e-12||s0<.8||s1>1.25||area<.8||area>1.25||normalDot<.5)reject('triangle_strain',{mesh:t.mesh,triangle:t.localTriangle,sigmaMin:s0,sigmaMax:s1,areaRatio:area,normalDot});
  }
  if(state.neutral){assertion(sha(Buffer.from(new Float64Array(p.flat()).buffer))===result.geometry.restGroupVerticesSHA256,'neutral_group_not_bit_exact');for(const m of meshes){const attr=m.object.geometry.getAttribute('position'),normal=m.object.geometry.getAttribute('normal');assertion(sha(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength))===m.positionHash,'neutral_rawFloat32_changed');if(normal)assertion(sha(Buffer.from(normal.array.buffer,normal.array.byteOffset,normal.array.byteLength))===m.normalHash,'neutral_normals_changed');}}
  for(let i=0;i<p.length;i++)if(!armFlags[i])assertion(p[i].every((x,j)=>x===vertices[i][j]),'distal_rigid_delta');
  return{alpha:state.alpha,beta:state.beta,neutral:state.neutral,passed:bad.length===0,metrics,bad,indicesUnchanged:true,rawPositionsNormalsUVUntouched:true};
}
function planes(f){const p=[];if(f.kind==='front'||f.kind==='corner'||f.kind==='four')p.push({n:[0,0,1],s:[0,0,-f.d],id:'front'});if(f.kind==='right'||f.kind==='corner'||f.kind==='four')p.push({n:[-1,0,0],s:[f.d,0,0],id:'right'});if(f.kind==='four')p.push({n:[1,0,0],s:[-f.d,0,0],id:'left'},{n:[0,0,-1],s:[0,0,f.d],id:'back'});p.push({n:[0,1,0],s:[0,.055,0],id:'floor'});return p;}
function aggregate(f,state,q,cam) {
  const b=state.posed.map(v=>rot(q,v)),lens=rot(q,lensRest),centers=state.centers.slice(5).map(v=>rot(q,v));if(centers.at(-1)[1]-rot(q,CENTERS[4])[1]>-.05)return{rejected:'ARM_END_DOWN_PREREJECT'};
  const cameraQ=cam.quaternion.clone(),M=cameraQ.clone().invert(),Mt=cameraQ.clone(),rows=[];
  function row(a,bound,id){const n=length(a);assertion(n>0&&Number.isFinite(bound)&&finite(a),'invalid_halfspace');rows.push({a:mul(a,1/n),b:bound/n,id});assertion(rows.length<=26,'OVERSCOPE_MORE_THAN_26');}
  for(const p of planes(f)){const k=dot(p.n,sub(cam.position.toArray(),p.s));row(mul(p.n,-1),k+Math.min(...b.map(v=>dot(p.n,v)))-.002,'body:'+p.id);row(mul(p.n,-1),k+dot(p.n,lens)-.020,'lens:'+p.id);}
  const H=b.filter((_,i)=>headFlags[i]).concat([lens]);const frustum=[[[1,0,.94*ASPECT*TAN],0],[[ -1,0,.94*ASPECT*TAN],0],[[0,1,.94*TAN],0],[[0,-1,.94*TAN],0],[[0,0,1],-HEAD_NEAR],[[0,0,-1],FAR]];
  frustum.forEach(([zeta,c],i)=>{const u=rot(Mt,zeta);row(u,c-Math.max(...H.map(v=>dot(u,v))),'head:'+i);});
  const near=rot(Mt,[0,0,1]);row(near,-ARM_NEAR-Math.max(...b.filter((_,i)=>armFlags[i]).map(v=>dot(near,v))),'affected_forearm_signed_near');
  for(const [axis,lo,hi]of[[[1,0,0],-.25,.25],[[0,1,0],-.55,.05],[[0,0,1],-.45,.15]]){row(axis,hi,'tbox:upper');row(mul(axis,-1),-lo,'tbox:lower');}row([-1,0,0],Math.min(...centers.map(v=>v[0])),'centerline_right');assertion(rows.length<=24,'aggregation_count_not_24');return{rows,b,lens,M,Mt};
}
function solve3(a,b,c) {const bc=cross(b.a,c.a),det=dot(a.a,bc);if(Math.abs(det)<1e-12)return null;return mul(add(add(mul(bc,a.b),mul(cross(c.a,a.a),b.b)),mul(cross(a.a,b.a),c.b)),1/det);}
function regionVertices(rows) {
  const vertices=[],ambiguous=[];
  for(let i=0;i<rows.length-2;i++)for(let j=i+1;j<rows.length-1;j++)for(let k=j+1;k<rows.length;k++){deadline();const p=solve3(rows[i],rows[j],rows[k]);if(!p||!finite(p))continue;const residual=rows.map(r=>dot(r.a,p)-r.b);if(Math.max(...residual)>1e-10)continue;if(Math.max(...residual)>1e-12){if(ambiguous.length<8)ambiguous.push({i,j,k,residualMax:Math.max(...residual)});continue;}if(!vertices.some(v=>length(sub(v,p))<1e-9))vertices.push(p);}
  return{vertices,ambiguous};
}
function metrics(f,state,q,t,cam,independent=false) {
  let bodyPoints,lens,temporary=[];
  if(independent){const group=new THREE.Group();group.position.fromArray(rot(cam.quaternion.clone().invert(),t));group.quaternion.copy(cam.quaternion).invert().multiply(q);cam.add(group);for(const m of meshes){const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(state.posed.slice(m.start,m.start+m.count).flat(),3));g.setIndex(m.indices);const mesh=new THREE.Mesh(g,m.object.material);group.add(mesh);temporary.push(g);}const l=new THREE.Object3D();l.position.fromArray(lensRest);group.add(l);cam.updateMatrixWorld(true);bodyPoints=[];for(const o of group.children)if(o instanceof THREE.Mesh){const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i++)bodyPoints.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));}lens=l.getWorldPosition(new THREE.Vector3());group.removeFromParent();for(const g of temporary)g.dispose();}
  else{bodyPoints=state.posed.map(v=>new THREE.Vector3(...add(rot(q,v),t)).add(cam.position));lens=new THREE.Vector3(...add(rot(q,lensRest),t)).add(cam.position);}
  cam.updateMatrixWorld(true);const inverse=cam.matrixWorldInverse,normalPlanes=planes(f),projected=bodyPoints.map(p=>p.clone().project(cam)),depths=bodyPoints.map(p=>-p.clone().applyMatrix4(inverse).z),counts=[0,0,0,0,0],bbox=new THREE.Box2(),finger=Array.from({length:5},()=>new THREE.Box2());let headFail=0,headMax=0,behindNear=0,canvasClipped=0;
  for(let i=0;i<bodyPoints.length;i++){const p=projected[i],insideDepth=depths[i]>HEAD_NEAR&&depths[i]<FAR;if(!insideDepth)behindNear++;if(Math.abs(p.x)>1||Math.abs(p.y)>1)canvasClipped++;if(headFlags[i]){headMax=Math.max(headMax,Math.abs(p.x),Math.abs(p.y));if(!(insideDepth&&Math.abs(p.x)<=.94&&Math.abs(p.y)<=.94))headFail++;}if(!insideDepth)continue;const v=new THREE.Vector2(clamp(p.x,-1,1),clamp(p.y,-1,1));if(focusFlags[i])bbox.expandByPoint(v);if(handFlags[i]>=0){finger[handFlags[i]].expandByPoint(v);if(Math.abs(p.x)<1&&Math.abs(p.y)<1)counts[handFlags[i]]++;}}
  const lp=lens.clone().project(cam),ld=-lens.clone().applyMatrix4(inverse).z;if(!(ld>HEAD_NEAR&&ld<FAR&&Math.abs(lp.x)<=.94&&Math.abs(lp.y)<=.94))headFail++;
  const size=bbox.getSize(new THREE.Vector2()),coverage=size.x*size.y/4,areas=finger.slice(1).map(b=>{const s=b.getSize(new THREE.Vector2());return s.x*s.y/4*1280*800;}),bodyMargin=Math.min(...normalPlanes.map(p=>Math.min(...bodyPoints.map(v=>dot(p.n,sub(v.toArray(),p.s)))))),lensMargin=Math.min(...normalPlanes.map(p=>dot(p.n,sub(lens.toArray(),p.s)))),armDepth=Math.min(...depths.filter((_,i)=>armFlags[i]));
  const center=state.centers.slice(5).map(c=>add(rot(q,c),t)),down=rot(q,sub(state.centers[9],CENTERS[4]))[1],right=Math.min(...center.map(v=>v[0])),bodyRequired=independent?.001:.002,lensRequired=independent?.018:.020;
  const pass=Number.isFinite(coverage)&&headFail===0&&coverage<=.4&&counts[0]>=8&&counts.slice(1).every(v=>v>=100)&&areas.every(v=>v>=1024)&&bodyMargin>=bodyRequired&&lensMargin>=lensRequired&&armDepth>=ARM_NEAR&&down<=-.05&&right>=0;
  return{pass,coverage,counts,fingerBboxPixels:areas,bodyMargin,lensMargin,headFail,headMax,armDepth,armEndDeltaY:down,centerlineMinimumX:right,behindNear,canvasClipped,independentFloat32Reconstruction:independent,bodyRequired,lensRequired,worldPoints:independent?undefined:bodyPoints.map(v=>v.toArray())};
}

function triangleSurface(a,b,shared) {
  const EPS=1e-8,na=cross(sub(a[1],a[0]),sub(a[2],a[0])),nb=cross(sub(b[1],b[0]),sub(b[2],b[0]));
  if(length(na)<1e-13||length(nb)<1e-13)return{ambiguous:true,kind:'degenerate_surface'};
  const ua=unit(na),ub=unit(nb),distB=b.map(p=>dot(ua,sub(p,a[0]))),distA=a.map(p=>dot(ub,sub(p,b[0])));
  if(distA.every(x=>x>EPS)||distA.every(x=>x< -EPS)||distB.every(x=>x>EPS)||distB.every(x=>x< -EPS))return{crossing:false};
  if(length(cross(ua,ub))<1e-7) {
    if(Math.max(...distB.map(Math.abs))>EPS)return{crossing:false};
    let drop=0;for(let i=1;i<3;i++)if(Math.abs(ua[i])>Math.abs(ua[drop]))drop=i;
    const project=p=>p.filter((_,i)=>i!==drop),cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    let poly=a.map(project);const clip=b.map(project),orient=Math.sign(cross2(...clip));if(!orient)return{ambiguous:true,kind:'coplanar_orientation'};
    for(let i=0;i<3;i++){const c=clip[i],d=clip[(i+1)%3],next=[];for(let j=0;j<poly.length;j++){const x=poly[j],y=poly[(j+1)%poly.length],dx=orient*cross2(c,d,x),dy=orient*cross2(c,d,y),xin=dx>=-1e-12,yin=dy>=-1e-12;if(xin)next.push(x);if(xin!==yin){const f=dx/(dx-dy);next.push([x[0]+f*(y[0]-x[0]),x[1]+f*(y[1]-x[1])]);}}poly=next;if(!poly.length)break;}
    let area=0;for(let i=0;i<poly.length;i++)area+=poly[i][0]*poly[(i+1)%poly.length][1]-poly[(i+1)%poly.length][0]*poly[i][1];area=Math.abs(area)/2;
    return{crossing:area>1e-11,kind:'coplanar_area',area,ambiguous:area>0&&area<=1e-11};
  }
  const hits=[];
  function edgeHits(src,dist,dst){const tr=new THREE.Triangle(...dst.map(p=>new THREE.Vector3(...p)));for(let i=0;i<3;i++){const j=(i+1)%3;if(Math.abs(dist[i])<=EPS&&tr.containsPoint(new THREE.Vector3(...src[i])))hits.push(src[i]);if(dist[i]*dist[j]<0){const f=dist[i]/(dist[i]-dist[j]),p=add(src[i],mul(sub(src[j],src[i]),f));if(tr.containsPoint(new THREE.Vector3(...p)))hits.push(p);}}}
  edgeHits(a,distA,b);edgeHits(b,distB,a);const unique=hits.filter((p,i)=>hits.findIndex(q=>length(sub(p,q))<1e-8)===i);if(unique.length<2)return{crossing:false};
  function away(p){if(!shared.length)return true;if(shared.length===1)return length(sub(p,shared[0]))>1e-7;const e=sub(shared[1],shared[0]),l2=dot(e,e);if(l2===0)return length(sub(p,shared[0]))>1e-7;const u=clamp(dot(sub(p,shared[0]),e)/l2,0,1);return length(sub(p,add(shared[0],mul(e,u))))>1e-7;}
  let span=0;for(const p of unique)for(const q of unique)span=Math.max(span,length(sub(p,q)));
  return{crossing:span>1e-7&&unique.some(away),kind:'surface_cross',span,ambiguous:span>0&&span<=1e-7};
}
function surfaceDiagnostic(state,record) {
  const points=state.posed,posed=triangles.map(t=>t.ids.map(i=>points[i])),boxes=posed.map(p=>({min:[0,1,2].map(k=>Math.min(...p.map(v=>v[k]))),max:[0,1,2].map(k=>Math.max(...p.map(v=>v[k])))})),changed=triangles.map(t=>t.ids.some(i=>armFlags[i]));
  Object.assign(record,{status:'RUNNING_DIAGNOSTIC_ONLY',pairsConsidered:0,broadphasePairs:0,exactPairs:0,newCrossings:0,restCrossings:0,changedRestCrossings:0,ambiguousPairs:0,examples:[],includesMovedMovedPairs:true,containment:'NOT_IMPLEMENTED_BLOCKED_SELF_SOLID'});
  const overlap=(a,b)=>[0,1,2].every(k=>a.min[k]<=b.max[k]&&b.min[k]<=a.max[k]);
  for(let i=0;i<triangles.length;i++){if(!changed[i])continue;for(let j=0;j<triangles.length;j++){if(i===j||(changed[j]&&j<i))continue;if((record.pairsConsidered++&127)===0)deadline();if(!overlap(boxes[i],boxes[j]))continue;record.broadphasePairs++;
      const a=triangles[i],b=triangles[j],sharedIds=a.ids.filter(id=>b.ids.includes(id)),hit=triangleSurface(posed[i],posed[j],sharedIds.map(k=>points[k]));record.exactPairs++;
      if(hit.ambiguous)record.ambiguousPairs++;if(!hit.crossing)continue;
      const original=triangleSurface(a.ids.map(k=>vertices[k]),b.ids.map(k=>vertices[k]),sharedIds.map(k=>vertices[k]));
      let rigidInvariant=true;const all=[...a.ids,...b.ids];for(let u=0;u<all.length;u++)for(let v=u+1;v<all.length;v++)if(Math.abs(length(sub(points[all[u]],points[all[v]]))-length(sub(vertices[all[u]],vertices[all[v]])))>1e-10)rigidInvariant=false;
      if(original.crossing){record.restCrossings++;if(!rigidInvariant)record.changedRestCrossings++;}else record.newCrossings++;
      if(record.examples.length<32)record.examples.push({a:{mesh:a.mesh,triangle:a.localTriangle,ids:a.ids},b:{mesh:b.mesh,triangle:b.localTriangle,ids:b.ids},hit,restCrossing:!!original.crossing,relativePairRigidInvariant:rigidInvariant});
  }}
  record.status='DIAGNOSTIC_COMPLETE_NO_CONTAINMENT_CERTIFICATE';record.surfaceCrossingFound=record.newCrossings>0||record.changedRestCrossings>0;return record;
}

async function evaluate() {
  const args=process.argv.slice(2);assertion(args.length===2&&args[0]==='--binding','REQUIRES_ROOT_CPU_GO_BINDING');binding=jsonLosslessMetadata(resolve(args[1]));assertion(binding.cpuGO===true&&binding.sourceRoot===ROOT,'NO_ROOT_CPU_GO');assertion(binding.harnessSHA256===sha(readFileSync(fileURLToPath(import.meta.url))),'harness_binding_hash');
  assertion(sha(readFileSync(binding.manifestPath))===binding.manifestSHA256,'manifest_binding_hash');manifest=jsonLosslessMetadata(binding.manifestPath);assertion(manifest.sourceRoot===ROOT,'manifest_sourceRoot');assertion(sha(readFileSync(binding.authorityPath))===binding.authoritySHA256,'authority_binding_hash');
  baselineManifest=jsonLosslessMetadata(join(ROOT,'docs/coordination/audio/mgl-opening-media-b06/source-freeze-13-manifest.json'));
  for(const name of ['src/ma-giau-lac/flashlight/index.ts','src/ma-giau-lac/flashlight/geometry.ts','src/ma-giau-lac/world/index.ts','src/ma-giau-lac/world/doors.ts','src/ma-giau-lac/core/render-pipeline.ts'])assertion(manifest.files[name]===baselineManifest.files[name],'protected_factory_changed:'+name);
  assertion(/^[A-Za-z0-9_-]+$/.test(binding.runId),'invalid_runId');runDir=join(HOME,binding.runId);mkdirSync(runDir);started=now();cpuStart=process.cpuUsage();wallDeadline=started+50000;result.startedUTC=new Date().toISOString();result.bindingSHA256=sha(readFileSync(resolve(args[1])));metadataBefore=sourceGuard();verifyPhysics();
  const aStart=now();stageDeadline=Math.min(wallDeadline,aStart+5000);axes=frameCheck();const factories=await loadCurrentFactories();player=new factories.PlayerController();player.camera.aspect=ASPECT;player.camera.updateProjectionMatrix();player.reset({position:[0,1.6,0],yaw:0,pitch:0,crouching:false});scene=new THREE.Scene();rig=factories.createFlashlight(player.camera,scene);extractGeometry();
  const shapeRecords=[];for(const alpha of ALPHAS)for(const beta of BETAS){deadline();const state=deform(alpha,beta),shape=shapeCheck(state);cacheStates.push({...state,shape});shapeRecords.push(shape);}result.stages.A={wallMs:now()-aStart,frame:result.frame,states:shapeRecords,rawStates:16,neutralIncluded:true};writeFileSync(join(runDir,'stage-A.json'),JSON.stringify(result.stages.A,null,2));
  const bStart=now(),bCPU=process.cpuUsage();stageDeadline=Math.min(wallDeadline,bStart+30000);
  for(const f of FIXTURES){const cameraPlayer=new factories.PlayerController();cameraPlayer.camera.aspect=ASPECT;cameraPlayer.camera.updateProjectionMatrix();cameraPlayer.reset({position:[0,f.eye,0],yaw:0,pitch:f.pitch,crouching:f.eye===.95});const cam=cameraPlayer.camera;cam.updateMatrixWorld(true);assertion(Math.abs(cam.near-HEAD_NEAR)<1e-15&&Math.abs(cam.far-FAR)<1e-15,'camera_config_changed');for(let si=0;si<cacheStates.length;si++)for(let qi=0;qi<ORIENTATIONS.length;qi++){
    deadline();const cpu=process.cpuUsage(bCPU);if((cpu.user+cpu.system)/1000>20000)failBudget('STAGE_B_CPU_20S');const state=cacheStates[si],slot={fixture:f.id,state:si,alpha:state.alpha,beta:state.beta,orientation:qi,status:'NOT_RUN',endpoints:[]};result.slots.push(slot);
    if(!state.shape.passed){slot.status='SHAPE_REJECT_NOT_EVALUATED';continue;}const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...ORIENTATIONS[qi],'XYZ')),aggregated=aggregate(f,state,q,cam);if(aggregated.rejected){slot.status=aggregated.rejected;continue;}attemptedRegions++;assertion(attemptedRegions<=432,'region_counter');const region=regionVertices(aggregated.rows);slot.rows=aggregated.rows;slot.regionVertexCount=region.vertices.length;slot.ambiguities=region.ambiguous;
    if(region.ambiguous.length){slot.status='INSUFFICIENT_NUMERIC_AMBIGUITY';continue;}if(!region.vertices.length){slot.status='NO_REGION_WITHIN_SCOPE';continue;}
    const base=[.285,-.235-(f.eye===.95?.018:0),-.53],anchor=rot(cam.quaternion,base),sorted=region.vertices.slice().sort((a,b)=>{const da=length(sub(a,anchor)),db=length(sub(b,anchor));return da-db||a[0]-b[0]||a[1]-b[1]||a[2]-b[2];}),centroid=mul(region.vertices.reduce(add,[0,0,0]),1/region.vertices.length),candidates=[sorted[0]];if(length(sub(centroid,candidates[0]))>=1e-12)candidates.push(centroid);
    for(const t of candidates){deadline();endpointChecks++;assertion(endpointChecks<=864,'endpoint_counter');const score=metrics(f,state,q,t,cam);delete score.worldPoints;slot.endpoints.push({t,score,qBody:q.toArray()});if(score.pass&&!result.witnesses.some(w=>w.fixture===f.id))result.witnesses.push({fixture:f.id,state:si,orientation:qi,t,qBody:q.toArray(),rawMetrics:score,status:'RAW_ONLY_PENDING_INDEPENDENT_SELF_SOLID_ATTACHMENT'});}
    slot.status=slot.endpoints.some(x=>x.score.pass)?'RAW_GEOMETRY_WITNESS_ONLY':'NO_WITNESS_WITHIN_TWO_TRANSLATIONS';
  }}
  result.stages.B={wallMs:now()-bStart,cpuMs:(()=>{const c=process.cpuUsage(bCPU);return(c.user+c.system)/1000;})(),attemptedRegions,endpointChecks,plannedSlots:432};
  const cStart=now();stageDeadline=Math.min(wallDeadline,cStart+15000);for(const witness of result.witnesses){deadline();const f=FIXTURES.find(x=>x.id===witness.fixture),cp=new factories.PlayerController();cp.camera.aspect=ASPECT;cp.camera.updateProjectionMatrix();cp.reset({position:[0,f.eye,0],yaw:0,pitch:f.pitch,crouching:f.eye===.95});const q=new THREE.Quaternion().fromArray(witness.qBody);witness.independent=metrics(f,cacheStates[witness.state],q,witness.t,cp.camera,true);witness.status=witness.independent.pass?'RAW_WITNESS_BLOCKED_SELF_SOLID_ATTACHMENT':'REJECTED_INDEPENDENT_RECONSTRUCTION';witness.selfSolid='BLOCKED_SELF_SOLID_NO_CLOSED_PART_CONTAINMENT_ORACLE';witness.attachment='ATTACHMENT_UNPROVEN';witness.surfaceTrianglePairs={};surfaceDiagnostic(cacheStates[witness.state],witness.surfaceTrianglePairs);if(witness.surfaceTrianglePairs.surfaceCrossingFound||witness.surfaceTrianglePairs.ambiguousPairs)witness.status='REJECTED_OR_UNVERIFIED_SURFACE_DIAGNOSTIC';}
  result.stages.C={wallMs:now()-cStart,witnesses:result.witnesses.length,maximum:9,selfSolid:'BLOCKED_SELF_SOLID',attachment:'ATTACHMENT_UNPROVEN'};result.status='FINITE_BATCH_COMPLETED_RAW_ONLY_NO_SAFE';
}
try { await evaluate(); }
catch(error) {result.status=error.budget?'BUDGET_STOP_UNVERIFIED':'STOPPED_FAULT_OR_BINDING';result.error={name:error.name,message:error.message,stack:error.stack};process.exitCode=1;}
finally {
  if(started){result.wallMs=now()-started;const cpu=process.cpuUsage(cpuStart);result.cpuMs=(cpu.user+cpu.system)/1000;result.attemptedRegions=attemptedRegions;result.endpointChecks=endpointChecks;result.notRunSlots=432-result.slots.length;result.endedUTC=new Date().toISOString();}
  try {if(rig)rig.dispose();result.isolatedRigDisposeCalled=!!rig;}catch(error){result.disposeError=String(error);process.exitCode=1;}
  try {if(metadataBefore){result.sourceAfter=sourceGuard();result.sourceMetadataCount=Object.keys(metadataBefore).length;result.sourceStable=JSON.stringify(result.sourceAfter)===JSON.stringify(metadataBefore);assertion(result.sourceStable,'final_source_guard');}}catch(error){result.finalGuardError=String(error);result.status='SOURCE_DRIFT_STOP';process.exitCode=1;}
  result.generatedFactories=generated;result.productionWrites=0;result.browserRuns=0;result.gatePassed=false;result.selfSolidAccepted=false;result.attachmentAccepted=false;
  if(runDir){writeFileSync(join(runDir,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,result:join(runDir,'result.json'),sourceStable:result.sourceStable,states:cacheStates.length,slots:result.slots.length,attemptedRegions,endpointChecks,witnesses:result.witnesses.length,productionCandidate:false,wallMs:result.wallMs,error:result.error?.message}));}
  else console.error(JSON.stringify({status:result.status,error:result.error?.message,productionWrites:0,browserRuns:0}));
}

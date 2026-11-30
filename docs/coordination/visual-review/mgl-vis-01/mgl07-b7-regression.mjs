import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import crypto from 'node:crypto';
const root='/Users/tuanpa/Documents/THE-LOST-PATH';
const require=createRequire(path.join(root,'package.json'));

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mgl07-'));
const three=pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')).href;
const files={'world':'src/ma-giau-lac/world/index.ts','doors':'src/ma-giau-lac/world/doors.ts','player':'src/ma-giau-lac/core/player.ts'};
const hashes={};
for(const [name,file] of Object.entries(files)){
 const code=fs.readFileSync(path.join(root,file),'utf8');
 hashes[file]=crypto.createHash('sha256').update(code).digest('hex');
 let js=code;
 js=js.replaceAll("from 'three'",`from '${three}'`).replaceAll("from './doors'","from './doors.ts'");
 fs.writeFileSync(path.join(dir,name+'.ts'),js);
}
const THREE=await import(three);
const {createWorld}=await import(pathToFileURL(path.join(dir,'world.ts')));
const {PlayerController,advancePlayer}=await import(pathToFileURL(path.join(dir,'player.ts')));
const world=createWorld(); world.scene.updateMatrixWorld(true);
const result={time:new Date().toISOString(),hashes,checks:[],metrics:{}};
const fail=[];
const num=n=>+n.toFixed(6);
const arr=v=>v.toArray().map(num);
const pack=b=>({min:arr(b.min),max:arr(b.max)});
const name=n=>{const o=world.scene.getObjectByName(n);if(!o)throw Error('Missing '+n);return o;};
const check=(label,ok,data)=>{result.checks.push({label,pass:Boolean(ok),...data});if(!ok)fail.push(label);};
const bounds=(o,frame=null,recursive=true)=>{
 const b=new THREE.Box3(), v=new THREE.Vector3(), inv=frame?frame.matrixWorld.clone().invert():new THREE.Matrix4();
 const visit=c=>{if(!c.isMesh)return;const pos=c.geometry.getAttribute('position'), m=inv.clone().multiply(c.matrixWorld);for(let i=0;i<pos.count;i++)b.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(m));};
 if(recursive)o.traverse(visit);else visit(o);return b;
};
const snapshot=(n,frame)=>pack(bounds(name(n),frame));
const contact=(label,bottom,top,tolerance=.01)=>check(label,Math.abs(bottom-top)<=tolerance+1e-6,{gap:num(bottom-top)});
const measureOverlap=(a,b)=>{const i=a.clone().intersect(b);return i.isEmpty()?null:arr(i.getSize(new THREE.Vector3()));};
const state=(open=false)=>({phase:'playing',doors:{'village-gate':{open},'house-front':{open}}});
const settle=(open=false,peek=null)=>{for(let i=0;i<600;i++)world.update(1/60,{state:state(open),time:i/60,peekingDoorId:peek});};
const walk=(pose,seconds)=>{const p=new PlayerController();p.reset(pose);p.keys.add('KeyW');for(let i=0;i<Math.round(seconds/.05);i++)advancePlayer(p,.05,world.colliders,true);return p.camera.position.clone();};
try {
 const cart=name('broken-wooden-cart'),cb=new THREE.Box3().setFromObject(cart);const note=world.targets.find(t=>t.id==='map-note'),gate=world.targets.find(t=>t.id==='village-gate');
 const approach=walk(world.spawn,2.5);
 result.metrics.B2={approach:arr(approach),noteDistance:num(approach.distanceTo(note.position)),gateDistance:num(approach.distanceTo(gate.position)),cartColliderBounds:pack(cb),cartExactGeometryBounds:pack(bounds(cart)),cartToRightPost:num(1.265-cb.max.x)};
 check('B2 straight W reaches inspect/open',approach.z<.1&&approach.distanceTo(note.position)<=2.2&&approach.distanceTo(gate.position)<=2.45);
 check('B2 cart-to-opposite-post clearance >= .90',1.265-cb.max.x>=.9,{clearance:num(1.265-cb.max.x)});
 check('B2 central approach 0.90m unobstructed before gate',!world.colliders.some(b=>b.intersectsBox(new THREE.Box3(new THREE.Vector3(-.45,.12,-.1),new THREE.Vector3(.45,1.6,4.4)))));
 for(const n of ['cart-wooden-wheel-left','cart-broken-wheel-right','cart-broken-frame-rest'])contact('B2 ground '+n,bounds(name(n)).min.y,.055);
 for(const n of ['map-note','cart-woven-bamboo-basket','cart-straw-sheaf'])contact('B2 deck '+n,bounds(name(n),cart,false).min.y,.5925);
 const solid=walk({position:[cb.getCenter(new THREE.Vector3()).x,1.6,2.6],yaw:0,pitch:0,crouching:false},3);
 check('B2 cart physical collider blocks approach',solid.z>=cb.max.z+.23-.001,{stoppedZ:num(solid.z),expectedMinZ:num(cb.max.z+.23)});
 const house=name('village-house'),floor=bounds(name('house-earthen-mound-plinth'),house),rear=bounds(name('house-back-wall'),house),front=bounds(name('house-front-wall-left'),house),porch=bounds(name('house-porch-rammed-earth-step'),house);
 result.metrics.B3={housePose:{position:arr(house.position),rotation:house.rotation.toArray().slice(0,3).map(num)},floor:pack(floor),rear:pack(rear),front:pack(front),porch:pack(porch)};
 for(const side of [-1,1]){
  const wall=bounds(name('house-side-wall-'+side),house);
  check('B3 side-wall rear/front join '+side,wall.min.z<=rear.max.z+.01&&wall.max.z>=front.min.z-.01,{wall:pack(wall),rearJoin:num(rear.max.z-wall.min.z),frontJoin:num(wall.max.z-front.min.z)});
  const origin=house.localToWorld(new THREE.Vector3(side*2,1.4,-3.7));const direction=new THREE.Vector3(side,0,0).transformDirection(house.matrixWorld);
  const hit=new THREE.Raycaster(origin,direction,0,2).intersectObjects(world.occluders,true)[0];
  check('B3 rear-corner ray blocked '+side,hit?.object.name==='house-side-wall-'+side,{hit:hit?.object.name});
  const roof=bounds(name('house-thatch-base-'+side),house);
  check('B3 roof overhang front/rear >= .40 '+side,rear.min.z-roof.min.z>=.4&&roof.max.z-front.max.z>=.4,{rear:num(rear.min.z-roof.min.z),front:num(roof.max.z-front.max.z)});
 }
 for(const n of ['house-earthen-mound-plinth','house-porch-rammed-earth-step']){
  const o=name(n),g=o.geometry.parameters,ys=[];for(const x of [-g.width/2,g.width/2])for(const z of [-g.depth/2,g.depth/2])ys.push(o.localToWorld(new THREE.Vector3(x,-g.height/2,z)).y);
  check('B3 all foundation bottom corners buried '+n,Math.max(...ys)<-.065,{y:ys.map(num)});
 }
 const props=['house-bamboo-cot','house-clay-water-jar'].map(n=>({name:n,b:bounds(name(n),house)}));
 for(const o of house.children.flatMap(c=>c.name==='house-front-porch'?c.children:[]).filter(o=>o.name.startsWith('house-porch-post-'))){
  const b=bounds(o,house),foot=bounds(name(o.name.replace('house-porch-post-','house-porch-foot-stone-')),house);
  check('B3 column+foot no cot/jar overlap '+o.name,props.every(p=>!b.intersectsBox(p.b)&&!foot.intersectsBox(p.b)));
  check('B3 base grounded/column seated '+o.name,foot.min.y<=porch.max.y+.01&&foot.min.y>=porch.max.y-.025&&b.min.y<=foot.max.y+.01,{baseToPorch:num(foot.min.y-porch.max.y),columnEmbed:num(foot.max.y-b.min.y)});
 }
 const ridge=bounds(name('house-thatch-ridge-bundle'),house),ends=[];
 for(const side of [-1,1]){const slope=name('house-thatch-base-'+side);const end=house.worldToLocal(slope.localToWorld(new THREE.Vector3(-side*slope.geometry.parameters.width/2,0,0)));ends.push(end);check('B3 roof tip enters ridge '+side,ridge.containsPoint(end),{tip:arr(end)});
 for(let i=-2;i<=2;i++){
  const rafter=name(`house-roof-rafter-${side}-${i}`),rv=rafter.geometry.parameters;
  for(const direction of [-1,1]){const e=slope.worldToLocal(rafter.localToWorld(new THREE.Vector3(direction*rv.width/2,rv.height/2,0)));contact('B3 rafter bearing overlap .02 '+side+','+i+','+direction,e.y+slope.geometry.parameters.height/2,.02,.0001);}
 }
 }
 check('B3 slope ridge overlap .03-.05',ends[0].x-ends[1].x>=.03&&ends[0].x-ends[1].x<=.05,{overlap:num(ends[0].x-ends[1].x)});
 const altar=name('house-ancestral-altar-shelf'),shelf=bounds(name('house-altar-shelf-top'),altar);
 result.metrics.B4={altarPose:arr(altar.position),tabletop:pack(shelf)};
 for(const x of [-.6,.6])for(const z of [-.22,.22]){const leg=name(`house-altar-leg-${x}-${z}`);contact('B4 foot floor '+x+','+z,bounds(leg,house).min.y,floor.max.y);contact('B4 leg tabletop '+x+','+z,bounds(leg,altar).max.y,shelf.min.y);}
 const surfaceProps=['house-altar-offering-tray','house-altar-incense-bowl','house-altar-ash-pile','house-altar-fallen-urn','house-altar-tablet-base','house-altar-mirror-frame','house-altar-candle-holder--0.5','house-altar-candle-holder-0.5'];
 for(const n of surfaceProps)contact('B4 support '+n,bounds(name(n),altar).min.y,shelf.max.y);
 for(let a=0;a<surfaceProps.length;a++)for(let b=a+1;b<surfaceProps.length;b++){const ba=bounds(name(surfaceProps[a]),altar),bb=bounds(name(surfaceProps[b]),altar);check('B4 separate props '+surfaceProps[a]+' / '+surfaceProps[b],!ba.intersectsBox(bb),{overlap:measureOverlap(ba,bb)});}
 for(const x of [-.5,.5]){const holder=name(`house-altar-candle-holder-${x}`),candle=name(`house-altar-candle-${x}`),flame=name(`house-altar-candle-flame-${x}`);contact('B4 candle on holder '+x,bounds(candle,altar).min.y,bounds(holder,altar).max.y);contact('B4 flame on candle '+x,bounds(flame,altar).min.y,bounds(candle,altar).max.y);check('B4 candle/flame coaxial '+x,[candle,flame].every(o=>Math.hypot(o.position.x-holder.position.x,o.position.z-holder.position.z)<=.005));}
 const tray=bounds(name('house-altar-offering-tray'),altar);for(const x of [-.09,0,.09]){const fruit=bounds(name('house-altar-offering-fruit-'+x),altar);contact('B4 fruit on tray '+x,fruit.min.y,tray.max.y);check('B4 fruit footprint on tray '+x,fruit.min.x>=tray.min.x&&fruit.max.x<=tray.max.x&&fruit.min.z>=tray.min.z&&fruit.max.z<=tray.max.z);}
 const shroud=bounds(name('house-altar-torn-shroud'),altar);check('B4 shroud no mirror/tablet overlap',['house-altar-mirror-frame','house-altar-ancestor-tablet'].every(n=>!shroud.intersectsBox(bounds(name(n),altar))));
 const tablet=name('house-altar-ancestor-tablet');contact('B4 tablet seated in base',bounds(tablet,altar).min.y,bounds(name('house-altar-tablet-base'),altar).max.y);
 for(let i=0;i<4;i++)check('B4 glyph parent '+i,name('house-altar-ancestor-tablet-glyph-'+i).parent===tablet);
 const mirror=name('house-altar-mirror-frame');contact('B4 mirror arch supported',bounds(name('house-altar-mirror-arch'),mirror).min.y,mirror.geometry.parameters.height/2);
 const rail=bounds(name('house-altar-shroud-rail'),altar);contact('B4 shroud attached rail',shroud.max.y,rail.getCenter(new THREE.Vector3()).y);
 check('B4 rail covers shroud',rail.min.x<=shroud.min.x&&rail.max.x>=shroud.max.x);
 const cloth=bounds(name('house-altar-shelf-cloth'),altar);contact('B4 cloth upper edge tabletop',cloth.max.y,shelf.max.y);contact('B4 cloth at front edge',cloth.min.z,shelf.max.z);
 const doorMetrics=[];
 for(const mode of ['closed','peek','open']){
  settle(mode==='open',mode==='peek'?'house-front':null);
  if(mode==='peek'){for(let i=0;i<600;i++)world.update(1/60,{state:state(false),time:0,peekingDoorId:'house-front'});}
  const names=['house-front-door-leaf','village-gate-left-door-leaf','village-gate-right-door-leaf'];
  const ds=[];for(const n of names){const leaf=name(n),actual=bounds(leaf,null,false),collider=world.colliders.find(b=>b.min.distanceTo(actual.min)<1e-6&&b.max.distanceTo(actual.max)<1e-6);ds.push({leaf:n,degrees:num(leaf.parent.parent.rotation.y*180/Math.PI),bounds:pack(actual),colliderMatches:!!collider,occluderPresent:world.occluders.includes(leaf)});check('Door mesh collider occluder '+mode+' '+n,!!collider&&world.occluders.includes(leaf));}
  const hp=walk({position:[3.8,1.6,-3.4],yaw:0,pitch:0,crouching:false},4.5);
  check('House body '+mode,mode==='open'?hp.z< -8.8:hp.z> -5.5,{stopped:arr(hp)});
  doorMetrics.push({mode,doors:ds,housePlayer:arr(hp)});
 }
 result.metrics.doors=doorMetrics;
 settle(false,'house-front');
 const doorRay=(localX)=>{const from=house.localToWorld(new THREE.Vector3(localX,1.3,3.7)),to=house.localToWorld(new THREE.Vector3(localX,1.3,1.5));return new THREE.Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to)).intersectObjects(world.occluders,true)[0];};
 const gapHit=doorRay(.48),woodHit=doorRay(0);
 check('House peek gap ray passes actual geometry',!gapHit,{hit:gapHit?.object.name});
 check('House peek wooden part blocks ray',woodHit?.object.name==='house-front-door-leaf',{hit:woodHit?.object.name});
 settle(false);const closedHit=doorRay(.48);check('House closed gap sample blocked',closedHit?.object.name==='house-front-door-leaf',{hit:closedHit?.object.name});
 settle(true);
 const openLeaf=bounds(name('house-front-door-leaf'),house),rightFrame=bounds(name('house-front-door-frame-right'),house);
 check('B3 open door clearance >= .90',rightFrame.min.x-openLeaf.max.x>=.9,{clearance:num(rightFrame.min.x-openLeaf.max.x)});
 const gp=walk({position:[0,1.6,-.5],yaw:0,pitch:0,crouching:false},4);
 check('Gate open walkthrough',gp.z< -2.5,{stopped:arr(gp)});
 settle(false,'village-gate');const gpeek=walk({position:[0,1.6,-.5],yaw:0,pitch:0,crouching:false},3);check('Gate peek blocks player',gpeek.z> -1.35,{stopped:arr(gpeek)});
 for(let i=0;i<3;i++){
  const group=name('distant-village-hut-'+i);const mainWalls=group.children.filter(o=>/wall/.test(o.name));const forbidden=[];group.traverse(o=>{if(o.isMesh){const mat=Array.isArray(o.material)?o.material:[o.material];for(const m of mat){if(m.map&&/mud-straw|daub|thatch/i.test(m.map.name))forbidden.push({mesh:o.name,texture:m.map.name});}}});
  const b=bounds(group);check('B5 no mud or thatch materials '+i,forbidden.length===0,{forbidden});
  result.metrics['B5-'+i]={position:arr(group.position),rotationY:num(group.rotation.y),bounds:pack(b),meshes:group.children.filter(o=>o.isMesh).length,mainWalls:mainWalls.map(o=>({name:o.name,box:pack(bounds(o))}))};
 }
 const distantGroups=[0,1,2].map(i=>name('distant-village-hut-'+i));
 const laneBounds=bounds(name('lane-packed-earth'));
 const sceneTrees=world.scene.children.filter(o=>/tree|banyan|bamboo-shadow|banana/.test(o.name));
 for(let i=0;i<3;i++){
  const hut=distantGroups[i],hb=bounds(hut);
  const foundation=hut.children.find(o=>/foundation/.test(o.name));
  check('B5 exact fixed pose '+i,Math.abs(hut.position.x-([9.8,-9.8,11.4][i]))<1e-6&&Math.abs(hut.position.z-([-18.8,-21.1,-23.4][i]))<1e-6&&Math.abs(hut.rotation.y-(i-1)*.22)<1e-6);
  check('B5 no lane overlap '+i,!hb.intersectsBox(laneBounds),{laneGapX:num(Math.max(laneBounds.min.x-hb.max.x,hb.min.x-laneBounds.max.x))});
  check('B5 no main house overlap '+i,!hb.intersectsBox(bounds(house)));
  const treeOverlaps=sceneTrees.filter(t=>hb.intersectsBox(bounds(t))).map(t=>t.name);check('B5 no tree overlap '+i,treeOverlaps.length===0,{treeOverlaps});
  for(let j=i+1;j<3;j++)check('B5 houses separate '+i+'/'+j,!hb.intersectsBox(bounds(distantGroups[j])),{overlap:measureOverlap(hb,bounds(distantGroups[j]))});
  if(!foundation){check('B5 foundation exists '+i,false);continue;}
  const foundationLocal=bounds(foundation,hut);check('B5 foundation buried '+i,bounds(foundation).min.y<-.065&&Math.abs(bounds(foundation).max.y+.065)<.01,{foundation:snapshot(foundation.name,hut)});
  const solids=hut.children.filter(o=>/-(wall|foot|post|closed-door)-/.test(o.name));
  for(const solid of solids){const actual=new THREE.Box3().setFromObject(solid);check('B5 transformed collider '+solid.name,world.colliders.some(b=>b.equals(actual)),{bounds:pack(actual)});check('B5 solid occluder '+solid.name,world.occluders.includes(solid));}
  for(const foot of hut.children.filter(o=>/-foot-/.test(o.name)))contact('B5 foot foundation '+foot.name,bounds(foot,hut).min.y,foundationLocal.max.y);
  const rid=hut.children.find(o=>/-ridge-/.test(o.name)),roofs=hut.children.filter(o=>/-roof-/.test(o.name));
  const wall=hut.children.find(o=>/-wall-/.test(o.name));
  check('B5 gabled roof pair '+i,roofs.length===2&&roofs.every(o=>o.geometry.type==='BoxGeometry'));
  const roofTips=[];
  for(const o of hut.children.filter(o=>/-(wall|roof|post)-/.test(o.name))){const m=o.material;check('B5 actual toon ramp '+o.name,m.isMeshToonMaterial&&m.gradientMap?.image?.width===3&&m.gradientMap.minFilter===THREE.NearestFilter&&m.gradientMap.magFilter===THREE.NearestFilter);}
  for(const roof of roofs){const side=Math.sign(roof.position.x),tip=hut.worldToLocal(roof.localToWorld(new THREE.Vector3(-side*roof.geometry.parameters.width/2,0,0)));roofTips.push(tip);
  for(const rafter of hut.children.filter(o=>o.name.startsWith(`distant-village-hut-rafter-${i}-${side}-`))){for(const direction of [-1,1]){const e=roof.worldToLocal(rafter.localToWorld(new THREE.Vector3(direction*rafter.geometry.parameters.width/2,rafter.geometry.parameters.height/2,0)));contact('B5 rafter bearing .02 '+rafter.name+','+direction,e.y+roof.geometry.parameters.height/2,.02,.0001);}}
  check('B5 roof ridge continuous '+roof.name,!!rid&&bounds(rid,hut).containsPoint(tip),{tip:arr(tip)});const rb=bounds(roof,hut),wb=bounds(wall,hut);check('B5 roof front/back overhang >= .4 '+roof.name,wb.min.z-rb.min.z>=.4&&rb.max.z-wb.max.z>=.4,{rear:num(wb.min.z-rb.min.z),front:num(rb.max.z-wb.max.z)});}
  result.metrics['B5-'+i].ridgeTips=roofTips.map(arr);result.metrics['B5-'+i].meshes=hut.children.filter(o=>o.isMesh).length;
  check('B5 primitive budget <=26 '+i,hut.children.filter(o=>o.isMesh).length<=26);
 }
 const compareNames=[['wall-0','wall-1','wall-2'],['roof-0--1','roof-1--1','roof-2--1'],['foot-0--1--1','foot-1--1--1','foot-2--1--1']];
 for(const trio of compareNames){const objects=trio.map(n=>name('distant-village-hut-'+n));check('B5 shared geometry/material '+trio.join('/'),objects.every(o=>o.geometry===objects[0].geometry&&o.material===objects[0].material));}
 const geos=new Set(),mats=new Set(),tex=new Set();world.scene.traverse(o=>{if(!o.isMesh)return;geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);for(const k of Object.keys(m))if(m[k]?.isTexture)tex.add(m[k]);}});
 const disposed={geometry:new Map(),material:new Map(),texture:new Map()};for(const [key,set] of [['geometry',geos],['material',mats],['texture',tex]])for(const o of set)o.addEventListener('dispose',()=>disposed[key].set(o,(disposed[key].get(o)||0)+1));
 world.dispose();world.dispose();check('Dispose geometry exactly once',Array.from(geos).every(o=>disposed.geometry.get(o)===1),{count:geos.size});check('Dispose material exactly once',Array.from(mats).every(o=>disposed.material.get(o)===1),{count:mats.size});check('Dispose texture exactly once',Array.from(tex).every(o=>disposed.texture.get(o)===1),{count:tex.size});check('Dispose clears world collections',world.colliders.length===0&&world.occluders.length===0&&world.targets.length===0&&world.scene.children.length===0);
} catch(error){result.exception=String(error.stack||error);fail.push('Exception');}finally{world.dispose();}
result.failed=fail;result.total=result.checks.length;result.sourceStable=Object.entries(hashes).every(([f,h])=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex')===h);
fs.writeFileSync('/tmp/mgl07-b7-regression-result.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({time:result.time,hashes,resultPath:'/tmp/mgl07-b7-regression-result.json',total:result.total,failed:result.failed,sourceStable:result.sourceStable,exception:result.exception,metrics:result.metrics},null,2));
process.exitCode=result.failed.length?1:0;

import {createRequire} from 'node:module';
const root='/Users/tuanpa/Documents/THE-LOST-PATH';
const require=createRequire(`${root}/package.json`);
const {createServer}=await import(require.resolve('vite'));
const THREE=require('three');
const server=await createServer({root,server:{middlewareMode:true}});
try {
 const {createWorld}=await server.ssrLoadModule('/src/ma-giau-lac/world/index.ts');
 const world=createWorld();world.scene.updateMatrixWorld(true);
 const named=n=>{const o=world.scene.getObjectByName(n);if(!o)throw Error(n);return o;};
 const house=named('village-house');
 const inv=house.matrixWorld.clone().invert();
 const bounds=(o,frame=new THREE.Matrix4())=>{const b=new THREE.Box3();o.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.getAttribute('position');const matrix=frame.clone().multiply(m.matrixWorld);for(let i=0;i<p.count;i++)b.expandByPoint(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix));});return b;};
 const box=(a,b)=>new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(...b));
 const groups=['banana-by-house','yard-old-haystack','lane-right-fruit-tree'];
 const neighborNames=['pond-banyan-silhouette','lane-left-fruit-tree','distant-bamboo-shadow','banana-by-pond','route-marker-well','broken-wooden-cart','pond-side-verge','distant-village-hut-0','distant-village-hut-1','distant-village-hut-2'];
 const routes=[{name:'main-lane-spawn-to-house-turn',box:box([-.45,.2,-4.0],[.45,2.1,4.4])},{name:'house-front-turn',box:box([-.45,.2,-3.85],[4.25,2.1,-2.95])},{name:'house-door-to-interior',box:box([-.45,.25,-2.6],[.45,2.1,3.5]),frame:inv},{name:'lane-left-bypass-marker',box:box([-1.55,.2,-13],[-.65,2.1,-3.6])},{name:'lane-right-bypass-marker',box:box([.95,.2,-13],[1.85,2.1,-3.6])}];
 const structures=[];house.traverse(m=>{if(m.isMesh&&m.geometry.type==='BoxGeometry'&&/wall|thatch-base|roof-rafter|eave/.test(m.name))structures.push(m);});
 function triangleHits(object,structure){structure.geometry.computeBoundingBox();const local=structure.geometry.boundingBox;let hits=0;object.traverse(m=>{if(!m.isMesh)return;const mx=structure.matrixWorld.clone().invert().multiply(m.matrixWorld);const p=m.geometry.getAttribute('position'),ix=m.geometry.index,tri=new THREE.Triangle();for(let k=0;k<(ix?ix.count:p.count);k+=3){tri.a.fromBufferAttribute(p,ix?ix.getX(k):k).applyMatrix4(mx);tri.b.fromBufferAttribute(p,ix?ix.getX(k+1):k+1).applyMatrix4(mx);tri.c.fromBufferAttribute(p,ix?ix.getX(k+2):k+2).applyMatrix4(mx);if(local.intersectsTriangle(tri))hits++;}});return hits;}
 for(const stage of ['before','candidate']){
  if(stage==='candidate'){for(const [n,x,z] of [['banana-by-house',10.3,-9.5],['yard-old-haystack',9.4,-5.4],['lane-right-fruit-tree',10.5,-12.3]])named(n).position.set(x,-.065,z);world.scene.updateMatrixWorld(true);}
  const houseBounds=bounds(house,inv);
  for(const name of groups){const o=named(name),b=bounds(o);const hits=structures.map(s=>({name:s.name,triangles:triangleHits(o,s)})).filter(v=>v.triangles);const overlaps=[...groups.filter(n=>n!==name),...neighborNames].filter(n=>b.intersectsBox(bounds(named(n))));const routeHits=routes.filter(r=>bounds(o,r.frame).intersectsBox(r.box)).map(r=>r.name);console.log(JSON.stringify({stage,name,position:o.position.toArray(),houseSideClearance:bounds(o,inv).min.x-houseBounds.max.x,triangleVsBoxSAT:hits,neighborAABBOverlaps:overlaps,routeHits}));}
 }
 for(const route of routes)console.log('ROUTE',route.name,route.box.min.toArray(),route.box.max.toArray(),route.frame?'house-local':'world');
 world.dispose();
}finally{await server.close();}

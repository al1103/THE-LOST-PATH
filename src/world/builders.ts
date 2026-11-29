import * as THREE from 'three';
import { V2_LAYOUT, type ChapterDefinition, type Vec3 } from '../contracts';
import { SceneKit } from './scene-kit';

function ground(k:SceneKit,id:string,style='asphalt'){
  k.surface(`${id}-ground`,{minX:-23,maxX:23,minZ:-24,maxZ:24},0,style,{thickness:.5});
}
function light(k:SceneKit,parent:THREE.Object3D,name:string,p:Vec3,color:number,intensity:number,range:number){
  const bulb=k.sphere(`${name}-bulb`,parent,p,[.13,.13,.13],color===0xffad55?'amber':color===0x5ed6e7?'cyan':'neonBlue');
  const point=new THREE.PointLight(color,intensity,range,2);point.name=name;point.position.set(...p);parent.add(point);return {bulb,point};
}
function frame(k:SceneKit,parent:THREE.Object3D,name:string,p:Vec3,w:number,h:number,style='metal'){
  const g=k.group(name,parent,p);k.box(`${name}-left`,g,[-w/2+.12,h/2,0],[.24,h,.42],style,true);k.box(`${name}-right`,g,[w/2-.12,h/2,0],[.24,h,.42],style,true);k.box(`${name}-top`,g,[0,h-.12,0],[w,.24,.42],style,true);return g;
}
function human(k:SceneKit,parent:THREE.Object3D,name:string,p:Vec3,style='cloth',opts:{watch?:boolean;mask?:boolean;uniform?:boolean;scale?:number}={}){
  return k.humanoid(parent,name,p,style,opts);
}

function buildCity(k:SceneKit,chapterId:number){
  ground(k,'city');
  const destroyed=chapterId===10, roadStyle=destroyed?'darkConcrete':'wetStreet';
  const road=k.box('city-wet-road',k.scene,[0,.012,0],[8,.025,46],roadStyle);road.receiveShadow=true;
  for(const x of [-4.15,4.15])k.box(`city-curb-${x}`,k.scene,[x,.12,0],[.25,.24,48],'stone');
  // A walkable route holds the composition open from the wake point to the tower door.
  const streetlights=k.group('city-streetlights',k.scene);
  for(let z=17;z>-6;z-=5){
    const lightGroup=k.group(`city-streetlight-${Math.abs(z)}`,streetlights,[z%2?-4.9:4.9,0,z]);
    const lamp=light(k,lightGroup,`city-streetlight-${Math.abs(z)}`,[0,4,0],destroyed?0xff4d31:0xffad55,destroyed?18:24,15);lightGroup.visible=false;
    const pole=k.cylinder(`city-streetlight-pole-${z}`,k.scene,[z%2?-4.9:4.9,2,z],[.085,4,.085],'metal');
    k.box(`city-streetlight-arm-${z}`,k.scene,[z%2?-4.45:4.45,3.8,z],[.9,.07,.07],'metal');
    pole.userData.lamp=lamp.point;
  }
  // High-rise shells stay at the district edges, with dark window grids and distinct rooflines.
  for(let side of [-1,1])for(let i=0;i<4;i++){
    const x=side*(18+i%2*3),z=16-i*11,h=13+(i%3)*5,w=4.7-(i%2)*.5;
    const building=k.group(`city-building-${side}-${i}`,k.scene,[x,h/2,z]);
    k.box(`city-building-mass-${side}-${i}`,building,[0,0,0],[w,h,7],destroyed?'darkConcrete':'brick',true);
    for(let y=-h/2+2;y<h/2-1;y+=2.25)for(let col=-1;col<=1;col++){
      const pane=k.box(`city-window-${side}-${i}-${y}-${col}`,building,[col*w*.27,y,3.56],[.62,.9,.035],destroyed?'rust':'darkConcrete');
      pane.castShadow=false;
    }
    if(destroyed){
      const rubble=k.group(`apocalypse-rubble-${side}-${i}`,k.scene,[x-side*1.2,.4,z+3]);
      for(let r=0;r<4;r++){const piece=k.box(`rubble-piece-${side}-${i}-${r}`,rubble,[(r-1.5)*.48,.1,(r%2)*.35],[.55,.35,.5],'stone');piece.rotation.z=(r%2?-.2:.16);}
      building.rotation.z=side*.03*(i+1);
    }
  }
  // The bus and its phone wall are an inspectable hero object, not a painted backdrop.
  const bus=k.group('city-bus',k.scene,[-12,0,11]);
  k.box('city-bus-chassis',bus,[0,.8,0],[5.8,1.1,8.6],'metal',true);
  k.box('city-bus-cabin',bus,[0,2.05,0],[5.5,2.5,8.25],destroyed?'rust':'concrete',true);
  k.box('city-bus-front-glass',bus,[0,2.2,4.16],[4.25,1.35,.08],'glass');
  k.box('city-bus-back-glass',bus,[0,2.25,-4.16],[4.3,1.25,.08],'glass');
  for(const side of [-1,1])for(let row=0;row<3;row++){
    const z=-2.85+row*2.4;
    if(side===-1&&row===1)continue; // open door beside the phone display.
    k.box(`city-bus-side-window-${side}-${row}`,bus,[side*2.77,2.45,z],[.06,1.12,1.7],'glass');
  }
  for(const z of [-3.1,3.1])for(const side of [-1,1]){const wheel=k.cylinder(`city-bus-wheel-${z}-${side}`,bus,[side*2.6,.4,z],[.62,.25,.62],'darkConcrete');wheel.rotation.x=Math.PI/2;}
  k.box('city-bus-door-step-1',bus,[-3.25,.18,0],[.95,.18,1.2],'metal');
  k.box('city-bus-door-step-2',bus,[-3.6,.08,0],[.95,.16,1.2],'metal');
  const phoneWall=k.group('city-phone-displays',bus,[0,2.25,.1]);
  for(let i=0;i<12;i++){
    const x=-1.9+(i%4)*1.25,y=-.65+Math.floor(i/4)*.68;
    const screen=k.textScreen(`city-phone-0317-${i+1}`,phoneWall,[x,y,4.25],[.52,.38],'03:17',0x081216);screen.material=new THREE.MeshBasicMaterial({map:(screen.material as THREE.MeshBasicMaterial).map,color:0xffe19b,side:THREE.DoubleSide});
    const cradle=k.box(`city-phone-cradle-${i+1}`,phoneWall,[x,y-.28,4.24],[.62,.09,.24],'darkConcrete');cradle.rotation.x=-.12;
  }
  const interactivePhone=k.group('city-phone-interactive',bus,[4,1.2,0]);
  k.box('city-phone-case',interactivePhone,[0,0,0],[.34,.52,.1],'metal');
  k.textScreen('city-phone-screen',interactivePhone,[0,0,.061],[.28,.42],'03:17',0x0d171b);
  k.box('city-bus-aisle',bus,[0,.2,0],[.75,.14,6.8],'wood');
  // Store: visible torn family photograph and counter; the evidence remains optional.
  const store=k.group('city-store',k.scene,[-17,0,3]);
  const storeShell=k.group('city-store-shell',store);
  k.box('city-store-sidewall-left',storeShell,[-3.12,2.7,0],[.16,5.4,6.2],'brick',true);
  k.box('city-store-sidewall-right-front',storeShell,[3.12,2.7,-1.2],[.16,5.4,3.6],'brick',true);
  k.box('city-store-sidewall-right-back',storeShell,[3.12,2.7,2.7],[.16,5.4,.8],'brick',true);
  k.box('city-store-backwall',storeShell,[0,2.7,-3.05],[6.2,5.4,.16],'brick',true);
  k.box('city-store-front-left',storeShell,[-2.3,2.7,3.05],[1.55,5.4,.16],'brick',true);
  k.box('city-store-front-right',storeShell,[2.4,2.7,3.05],[1.4,5.4,.16],'brick',true);
  k.box('city-store-front-header',storeShell,[0,4.75,3.05],[3.2,1.3,.16],'brick',true);
  k.box('city-store-front-window',store,[.55,2.7,3],[2.3,2.5,.035],'glass');
  k.box('city-store-door',store,[-1.4,1.35,3],[.95,2.7,.12],'wood');
  k.box('city-store-counter',store,[.5,1,1.3],[3.8,1,1.05],'wood',true);
  for(let j=0;j<3;j++)k.box(`city-store-shelf-${j}`,store,[2.2,.9+j*.8,-1.6],[.7,.12,3.2],'metal');
  const family=k.group('city-family-photo',store,[3,1.25,1.2]);family.rotation.y=-Math.PI/2;
  k.box('city-photo-frame',family,[0,0,0],[1.1,1.25,.1],'amber');k.box('city-photo-paper',family,[0,0,.06],[.91,1.05,.025],'paper');
  k.sphere('city-photo-child',family,[-.2,-.18,.09],[.16,.18,.05],'darkConcrete');k.sphere('city-photo-mother',family,[.22,-.17,.09],[.16,.18,.05],'rust');
  k.box('city-photo-torn-gap',family,[.21,.1,.115],[.35,.5,.02],'paper');
  // Office computer shows a local test record; it sits near the optional document anchor.
  const office=k.group('city-office',k.scene,[16,0,-2]);
  const officeShell=k.group('city-office-shell',office);
  k.box('city-office-sidewall-right',officeShell,[3.02,2.5,0],[.16,5,6],'darkConcrete',true);
  k.box('city-office-sidewall-left-front',officeShell,[-3.02,2.5,1.35],[.16,5,3.3],'darkConcrete',true);
  k.box('city-office-sidewall-left-back',officeShell,[-3.02,2.5,-2.65],[.16,5,.7],'darkConcrete',true);
  k.box('city-office-backwall',officeShell,[0,2.5,-2.95],[6,5,.16],'darkConcrete',true);
  k.box('city-office-front-left',officeShell,[-2.35,2.5,2.95],[1.3,5,.16],'darkConcrete',true);
  k.box('city-office-front-right',officeShell,[2.35,2.5,2.95],[1.3,5,.16],'darkConcrete',true);
  k.box('city-office-front-header',officeShell,[0,4.45,2.95],[3.4,1.1,.16],'darkConcrete',true);
  for(let x=-2;x<=2;x+=2)for(let z=-2;z<=2;z+=2)k.box(`city-office-desk-${x}-${z}`,office,[x,.85,z],[1.6,.16,1.15],'wood');
  const computer=k.group('city-office-computer',office,[-3,.95,-2]);
  k.box('city-office-monitor',computer,[0,.55,0],[.95,.62,.12],'metal');
  k.textScreen('city-office-test-record',computer,[0,.57,.07],[.83,.48],'PROJECT ELIAS\nTEST 01',0x101719);
  k.box('city-office-keyboard',computer,[0,.08,.42],[.8,.06,.28],'paper');
  for(let row=0;row<3;row++)for(let col=0;col<8;col++)k.box(`city-key-${row}-${col}`,computer,[-.32+col*.09,.12,.33+row*.07],[.05,.018,.035],'metal');
  // A broad low fountain glows off the central walking lane; water jets animate independently.
  const fountain=k.group('city-fountain',k.scene,[7,0,8]);
  const basin=k.cylinder('city-fountain-basin',fountain,[0,.32,0],[2.8,.64,2.8],'stone');
  const inner=k.cylinder('city-fountain-water',fountain,[0,.68,0],[2.35,.08,2.35],'water');
  const jet=k.cylinder('city-fountain-jet',fountain,[0,1.2,0],[.18,1.1,.18],'water');
  for(let i=0;i<8;i++){const a=i*Math.PI/4;k.sphere(`city-fountain-splash-${i}`,fountain,[Math.cos(a)*.7,1.1+Math.sin(i*1.7)*.12,Math.sin(a)*.7],[.12,.18,.12],'cyan');}
  // Tower approach, readable doorway and the authored 12-door interior corridor.
  const tower=k.group('city-tower',k.scene,[0,0,-12]);
  k.box('city-tower-left-mass',tower,[-7,11,0],[5,22,13],'darkConcrete',true);
  k.box('city-tower-right-mass',tower,[7,11,0],[5,22,13],'brick',true);
  // Side piers and a crown keep the landmark tall while leaving a real passage through its center.
  for(const side of [-1,1])k.box(`city-tower-spire-pier-${side}`,tower,[side*4.05,18,-4],[2.8,36,6],'darkConcrete',true);
  k.box('city-tower-spire-crown',tower,[0,34.4,-4],[10.9,3.2,6],'darkConcrete',true);
  for(let y=2;y<20;y+=2.8)for(const side of [-1,1])k.box(`city-tower-window-${side}-${y}`,tower,[side*7,y,6.55],[.9,1.2,.045],y%2?'amber':'darkConcrete');
  const entrance=frame(k,tower,'city-tower-entrance',[0,0,6.45],4.1,4.7,'amber');
  const portal=k.box('city-tower-portal',tower,[0,2.1,6.65],[3.3,4.05,.08],'void');portal.material=k.material('cyan',{transparent:true,opacity:.36});
  light(k,tower,'city-tower-practical',[0,4.3,7.1],destroyed?0xff4d31:0xffad55,105,23);
  const corridor=k.group('city-corridor',k.scene,[0,0,-12]);
  k.box('city-corridor-floor',corridor,[0,-.18,-5],[6,.36,14],'darkConcrete');
  k.box('city-corridor-left',corridor,[-3.15,2.1,-5],[.3,4.2,14],'darkConcrete',true);
  k.box('city-corridor-right',corridor,[3.15,2.1,-5],[.3,4.2,14],'darkConcrete',true);
  for(let i=0;i<12;i++){
    const z=-.3-i*1.05,door=frame(k,corridor,`city-corridor-door-${i+1}`,[i%2?2.72:-2.72,0,z],.8,2.7,i%3===0?'amber':'metal');
    k.box(`city-corridor-number-${i+1}`,door,[0,2.93,.22],[.37,.12,.04],i===0?'cyan':'paper');
  }
  for(let i=0;i<4;i++)light(k,corridor,`city-corridor-light-${i}`,[0,3.95,-i*3],i===0?0xffad55:0x5ed6e7,12,9);
  const roofDouble=human(k,k.scene,'city-roof-double',[9,13,-15],'cloth',{watch:true});roofDouble.visible=false;
  const awake=human(k,k.scene,'awake-elias',[0,.18,17],'cloth',{watch:true});awake.rotation.x=Math.PI/2;awake.userData.restingRotation=Math.PI/2;
  if(destroyed){
    const wave=k.group('apocalypse-energy-wave',k.scene,[0,.2,19]);
    const ring=k.torus('apocalypse-wave-ring',wave,[0,2,0],[20,20,.28],'red');ring.material=k.material('red',{transparent:true,opacity:.24,wireframe:true});
    light(k,k.scene,'apocalypse-red-sky',[0,18,-2],0xff3021,34,80);
  }
  return {tower,entrance,portal,corridor,phoneWall,awake,roofDouble,bus,fountain,jet,streetlights,wave:k.scene.getObjectByName('apocalypse-energy-wave') as THREE.Group|null};
}

function buildStation(k:SceneKit){
  ground(k,'station','concrete');
  const ceiling=k.box('station-vault-ceiling',k.scene,[0,8,-1],[38,.8,52],'darkConcrete');
  for(let z=-22;z<=22;z+=8){
    for(const x of [-16,16])k.box(`station-column-${x}-${z}`,k.scene,[x,4,z],[1.25,8,1.25],'metal',true);
    k.box(`station-vault-rib-${z}`,k.scene,[0,7.3,z],[34,.38,.75],'stone');
    const lamp=light(k,k.scene,`station-lamp-${z}`,[0,6.4,z],0x5ed6e7,28,14);lamp.point.castShadow=true;
  }
  k.box('station-platform-left',k.scene,[-11,.14,0],[10,.28,48],'stone');k.box('station-platform-right',k.scene,[11,.14,0],[10,.28,48],'stone');
  for(const x of [-4,-3,3,4])k.box(`station-track-${x}`,k.scene,[x,-.03,0],[.16,.14,48],'metal');
  for(let z=-23;z<24;z+=1.2)k.box(`station-tie-${z}`,k.scene,[0,-.1,z],[8,.13,.34],'wood');
  const train=k.group('station-train',k.scene,[0,.2,-3]);
  k.box('station-train-underframe',train,[0,.65,0],[6,1.1,20],'darkConcrete',true);
  k.box('station-train-body',train,[0,2.35,0],[6.2,3.4,19.5],'metal',true);
  k.box('station-train-nose',train,[0,2.15,9.55],[6,3,1.1],'metal');
  for(let car=-1;car<=1;car++){
    const z=car*5.7;
    for(const side of [-1,1]){
      k.box(`station-train-window-${car}-${side}`,train,[side*3.13,2.65,z],[.045,1.05,3.6],'glass');
      k.box(`station-train-door-${car}-${side}`,train,[side*3.16,1.75,z+2.2],[.08,2.4,1.1],'amber');
    }
    for(const side of [-1,1])for(const offset of [-2.8,2.8]){const wheel=k.cylinder(`station-train-wheel-${car}-${side}-${offset}`,train,[side*2.7,.55,z+offset],[.72,.25,.72],'darkConcrete');wheel.rotation.x=Math.PI/2;}
    k.box(`station-train-inside-light-${car}`,train,[0,3.9,z],[4.2,.08,4.5],'amber');
  }
  const passengers=k.group('station-passengers',k.scene);
  for(let i=0;i<12;i++){
    const side=i%2?1:-1,z=17-Math.floor(i/2)*5.2;
    const person=human(k,passengers,`station-passenger-${i+1}`,[side*9,0,z],i===5?'metal':'cloth',{watch:i===5,mask:i!==5,uniform:true,scale:.98});
    person.rotation.y=side<0?Math.PI:0;
  }
  const staff=human(k,k.scene,'station-faceless-staff',[13,0,-8],'darkConcrete',{mask:true,uniform:true});staff.visible=false;
  for(const [i,id] of ['fuse-a','fuse-b','fuse-c'].entries()){
    const step=V2_LAYOUT[1].steps.find(s=>s.id===id)!;
    const fuse=k.group(`station-${id}`,k.scene,[...step.position] as Vec3);
    k.cylinder(`${id}-ceramic`,fuse,[0,0,0],[.2,.7,.2],'paper');k.cylinder(`${id}-end-a`,fuse,[0,-.38,0],[.26,.12,.26],'metal');k.cylinder(`${id}-end-b`,fuse,[0,.38,0],[.26,.12,.26],'metal');
    fuse.rotation.z=(i-1)*.18;
  }
  const panel=k.group('station-power-panel',k.scene,[8,0,-10]);
  k.box('station-power-housing',panel,[0,1.3,0],[1.6,2.6,.65],'metal',true);
  k.textScreen('station-power-screen',panel,[0,1.7,.34],[1.2,.75],'POWER\nOFF',0x160d09);
  const tunnel=k.group('station-tunnel',k.scene,[0,0,-21]);
  frame(k,tunnel,'station-tunnel-frame',[0,0,0],8,5.5,'stone');
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const cable=k.cylinder(`station-tunnel-cable-${i}`,tunnel,[Math.cos(a)*3.8,3+Math.sin(a)*2.5,0],[.12,7.6,.12],'metal');cable.rotation.z=a;}
  light(k,tunnel,'station-tunnel-signal',[0,4.8,1],0x5ed6e7,22,13);
  return {train,passengers,staff,panel,tunnel};
}

function buildHouse(k:SceneKit){
  ground(k,'house','darkConcrete');
  const shell=k.group('house-shell',k.scene);
  for(const side of [-1,1])k.box(`house-exterior-side-${side}`,shell,[side*14,2.5,0],[.35,5,42],'wood',true);
  k.box('house-exterior-front',shell,[0,2.5,21],[28,5,.35],'wood',true);k.box('house-exterior-back',shell,[0,2.5,-21],[28,5,.35],'wood',true);
  // Five rooms remain connected by readable door openings.
  for(const z of [6,-6]){k.box(`house-partition-${z}-left`,shell,[-5,2.1,z],[.24,4.2,10],'wood',true);k.box(`house-partition-${z}-right`,shell,[7,2.1,z],[.24,4.2,10],'wood',true);}
  k.box('house-bedroom-partition',shell,[1,2.1,12],[.24,4.2,7],'wood',true);k.box('house-bedroom-door-header',shell,[1,3.8,12],[.24,.8,2],'wood');
  k.box('house-basement-stair-wall',shell,[-1,1.2,-13],[.25,2.4,12],'wood',true);
  const living=k.group('house-living-room',k.scene);
  k.box('house-living-rug',living,[-5,0.025,11],[7,.05,5],'rust');
  k.box('house-table',living,[-4,.78,10],[2.7,.14,1.4],'wood');
  for(const x of [-5,-3])for(const z of [9.5,10.5])k.cylinder(`house-table-leg-${x}-${z}`,living,[x,.38,z],[.12,.76,.12],'wood');
  const album=k.group('house-album',living,[-8,1.2,11]);
  k.box('house-album-cover',album,[0,0,0],[.65,.08,.48],'rust');k.box('house-album-page',album,[0,.05,.01],[.55,.012,.38],'paper');
  k.sphere('house-album-young-elias',album,[-.12,.08,.02],[.08,.1,.02],'darkConcrete');k.sphere('house-album-woman',album,[.12,.08,.02],[.08,.1,.02],'rust');
  const memoryDry=k.group('house-memory-dry-objects',living);
  k.box('house-memory-dry-chair',memoryDry,[-6,.5,11],[.65,1,.65],'wood');memoryDry.visible=false;
  const chair=k.group('house-chair',living,[-2,0,12]);k.box('house-chair-seat',chair,[0,.52,0],[.8,.14,.8],'wood');k.box('house-chair-back',chair,[0,1,.35],[.8,.9,.14],'wood');
  const kitchen=k.group('house-kitchen',k.scene);
  k.box('house-kitchen-counter',kitchen,[8,1,-1],[7,1.8,1.4],'stone',true);
  for(let i=0;i<4;i++)k.box(`house-kitchen-cabinet-${i}`,kitchen,[6+i*1.4,3.2,-4],[1.2,1.4,.45],'wood');
  const childroom=k.group('house-childroom',k.scene);
  k.box('house-child-bed-frame',childroom,[-8,.36,1],[3,.42,1.6],'wood');k.box('house-child-bed-mattress',childroom,[-8,.64,1],[2.9,.2,1.5],'paper');
  k.sphere('house-child-toy-head',childroom,[-9,.5,-1],[.24,.26,.22],'neonPink');k.cone('house-child-toy-body',childroom,[-9,.12,-1],[.25,.55,.2],'neonPink');
  const basement=k.group('house-basement',k.scene);
  k.box('house-basement-sump',basement,[0,.12,-18],[3,.24,2],'metal');
  const gate=k.group('house-basement-gate',k.scene,[0,0,-8.8]);
  for(let x=-2.2;x<=2.2;x+=.55)k.cylinder(`house-gate-bar-${x}`,gate,[x,1.3,0],[.08,2.6,.08],'rust');
  k.box('house-gate-crossbar',gate,[0,1.2,0],[4.6,.12,.14],'rust');
  const gateCollider=new THREE.Box3(new THREE.Vector3(-2.4,0,-9.05),new THREE.Vector3(2.4,2.5,-8.55));
  const waterGeo=new THREE.PlaneGeometry(46,44);const water=k.mesh('rising-water',k.scene,waterGeo,[0,.55,0],[46,1,44],'water');water.rotation.x=-Math.PI/2;water.renderOrder=3;
  const stepSurface=k.surface('raft-access-step',{minX:-4.6,maxX:-2.5,minZ:-16,maxZ:-10},.95,'wood',{climbable:true,thickness:.18});stepSurface.mesh.name='raft-access-step';
  const stepCollider=new THREE.Box3(new THREE.Vector3(-4.6,0,-16),new THREE.Vector3(-2.5,.95,-10));k.addColliderBox(stepCollider);
  const raftSurface=k.surface('house-raft',{minX:-10,maxX:-4,minZ:-16,maxZ:-10},.55,'wood',{climbable:true,thickness:.3});
  raftSurface.mesh.name='house-raft';
  const raftDeck=k.group('house-raft-planks',k.scene,[-7,.55,-13]);
  for(let i=0;i<8;i++)k.box(`house-raft-plank-${i}`,raftDeck,[-2.65+i*.76,0,0],[.7,.045,5.8],'wood');
  k.box('house-floating-crate',k.scene,[-7,.78,-13],[1.3,.9,1.15],'wood');
  light(k,k.scene,'house-underwater-practical',[0,3,-1],0x5ed6e7,26,24);
  const escape=k.group('house-escape-corridor',k.scene,[0,0,-21]);
  frame(k,escape,'house-escape-frame',[0,0,0],4.5,4.2,'rust');
  light(k,escape,'house-escape-lamp',[0,3.2,.3],0xffad55,35,11);
  return {water,raftSurface,stepSurface,raftDeck,gate,gateCollider,stepCollider,album,chair,memoryDry,crate:k.scene.getObjectByName('house-floating-crate') as THREE.Mesh};
}

function buildOffice(k:SceneKit){
  ground(k,'office','concrete');
  const wing=k.group('office-west-wing',k.scene,[-13,0,4]);
  k.box('office-west-wall-a',wing,[-4,2,0],[.25,4,26],'darkConcrete',true);k.box('office-west-wall-b',wing,[4,2,0],[.25,4,26],'darkConcrete',true);
  for(let z=-8;z<=16;z+=6){
    k.box(`office-cubicle-desk-${z}`,wing,[-1,.82,z],[4,.15,1.2],'wood');
    for(let x=-2.6;x<=2.6;x+=5.2)k.box(`office-cubicle-screen-${z}-${x}`,wing,[x,1.5,z],[.12,1.3,1.6],'metal');
    const monitor=k.group(`office-cubicle-monitor-${z}`,wing,[0,.92,z]);k.box(`office-cubicle-monitor-case-${z}`,monitor,[0,.42,0],[1.2,.8,.12],'metal');k.textScreen(`office-cubicle-display-${z}`,monitor,[0,.42,.07],[1,.58],'ELIAS\nACCESS',0x0e1417);
  }
  const login=k.group('office-login-terminal',k.scene,[-8,0,11]);
  k.box('office-login-desk',login,[0,.85,0],[2.4,.14,1.2],'wood');k.box('office-login-monitor',login,[0,1.45,0],[1.1,.9,.14],'metal');
  k.textScreen('office-login-screen',login,[0,1.46,.08],[.9,.62],'SUBJECT\nELIAS',0x0b1115);
  // The same corridor has three authored states; no camera teleport is needed to see changes.
  const corridor=k.group('office-looping-corridor',k.scene);
  for(let z=-3;z>=-23;z-=5){
    for(const x of [-5.4,5.4])k.box(`office-corridor-panel-${x}-${z}`,corridor,[x,2,z],[.35,4.2,4.8],'darkConcrete',true);
    k.box(`office-corridor-light-${z}`,corridor,[0,3.8,z],[2.1,.1,2.4],'white');
  }
  const chair=k.group('office-loop-chair',corridor,[0,0,-4]);
  k.box('office-loop-chair-seat',chair,[0,.52,0],[.75,.14,.75],'metal');k.box('office-loop-chair-back',chair,[0,1,.32],[.75,.9,.14],'metal');
  const picture=k.group('office-loop-picture',corridor,[0,2.1,-4]);
  k.box('office-loop-picture-frame',picture,[0,0,0],[1.55,1.8,.12],'amber');k.box('office-loop-picture-glass',picture,[0,0,.08],[1.3,1.55,.035],'paper');
  human(k,k.scene,'office-loop-worker',[0,0,-4],'cloth',{uniform:true}).visible=false;
  const director=k.group('office-director-room',k.scene,[0,0,-19]);
  k.box('office-director-desk',director,[0,.9,1],[4,.16,1.7],'wood');
  const empty=chair;
  const noPersonPhoto=k.group('office-director-photo',director,[0,1.8,.9]);
  k.box('office-director-photo-frame',noPersonPhoto,[0,0,0],[1.2,1.6,.08],'amber');k.box('office-director-photo-empty',noPersonPhoto,[0,0,.05],[1,.1,.03],'paper');
  const exitFrame=frame(k,director,'office-director-exit',[0,0,-3],4.2,4.6,'cyan');
  return {chair,picture,worker:k.scene.getObjectByName('office-loop-worker') as THREE.Group,exitFrame,empty};
}

function buildPark(k:SceneKit){
  ground(k,'park','darkConcrete');
  for(let i=0;i<8;i++){
    const x=-20+i*5.7;k.box(`park-neon-fence-post-${i}`,k.scene,[x,1,-22],[.18,2,.18],'neonPink');
    light(k,k.scene,`park-festoon-${i}`,[x,6,8],i%2?0xf044b7:0x40d8ff,18,10);
  }
  const wheel=k.group('park-wheel',k.scene,[-10,4,9]);
  const hoop=k.torus('park-wheel-rim',wheel,[0,0,0],[3.4,3.4,.2],'neonPink');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const spoke=k.box(`park-wheel-spoke-${i}`,wheel,[Math.cos(a)*1.65,Math.sin(a)*1.65,0],[3.3,.09,.1],'neonBlue');spoke.rotation.z=a;
    const gondola=k.group(`park-gondola-${i}`,wheel,[Math.cos(a)*3.4,Math.sin(a)*3.4,.15]);
    k.box(`park-gondola-car-${i}`,gondola,[0,-.3,0],[.8,.6,.6],'neonYellow');
  }
  for(const x of [-1.8,1.8]){const support=k.box(`park-wheel-support-${x}`,wheel,[x,-3.8,0],[.28,3.2,.28],'metal');support.rotation.z=x<0?-.27:.27;}
  const mirrorHouse=k.group('park-mirror-maze',k.scene,[9,0,0]);
  for(let i=0;i<12;i++){
    const x=-4+(i%4)*2.5,z=-5+Math.floor(i/4)*3.4,angle=(i%3-1)*.12;
    const mirror=k.box(`park-mirror-panel-${i}`,mirrorHouse,[x,1.6,z],[.14,3.2,2.8],'mirror');mirror.rotation.y=angle;
  }
  const ghostRide=k.group('park-ghost-ride',k.scene,[-8,0,-10]);
  const track=[[-4,.1,5],[-1,.1,5],[-1,.1,2],[3,.1,2],[3,.1,-2],[0,.1,-2],[0,.1,-5]];
  for(let i=0;i<track.length-1;i++){
    const a=track[i],b=track[i+1],mid:[number,number,number]=[(a[0]+b[0])/2,0,(a[2]+b[2])/2],len=Math.hypot(a[0]-b[0],a[2]-b[2]);
    const rail=k.box(`park-ride-track-${i}`,ghostRide,mid,[.12,.16,len],'neonBlue');rail.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);
  }
  const cart=k.group('park-ride-cart',ghostRide,[0,.5,4]);k.box('park-ride-cart-body',cart,[0,0,0],[1.4,.65,1.1],'neonPink');k.sphere('park-ride-cart-lamp',cart,[0,.4,.55],[.18,.18,.18],'amber');
  const theater=k.group('park-theater',k.scene,[0,0,-20]);
  k.box('park-theater-stage',theater,[0,.45,-3],[17,.9,4],'wood',true);
  k.box('park-theater-screen',theater,[0,4,-5],[12,6,.16],'neonBlue');k.textScreen('park-theater-echo',theater,[0,4,-4.89],[10.5,5.2],'THE NEXT\nCHAPTER',0x101220);
  for(let row=0;row<3;row++)for(let col=-5;col<=5;col++){
    const seat=k.group(`park-theater-seat-${row}-${col}`,theater,[col*1.25,0,1+row*2]);
    k.box(`park-seat-cushion-${row}-${col}`,seat,[0,.6,0],[.85,.15,.8],'neonPink');k.box(`park-seat-back-${row}-${col}`,seat,[0,1,.3],[.85,.8,.14],'darkConcrete');
  }
  const mascots=k.group('park-mascots',k.scene);
  for(let i=0;i<4;i++){
    const m=human(k,mascots,`park-mascot-${i+1}`,[-7+i*4,0,-15],i%2?'neonPink':'neonYellow',{scale:1.2});
    k.sphere(`park-mascot-head-${i+1}`,m,[0,1.8,0],[.48,.44,.42],i%2?'neonPink':'neonYellow');
  }
  const monitors=k.group('park-cctv-monitors',k.scene,[-16,1.4,-5]);
  for(let i=0;i<3;i++){k.box(`park-cctv-case-${i}`,monitors,[i*1.7,0,0],[1.55,1.2,.16],'metal');k.textScreen(`park-cctv-feed-${i}`,monitors,[i*1.7,0,.09],[1.38,.92],`LOCAL FEED\nCAM 0${i+1}`,0x081116);}
  return {wheel,mirrorHouse,cart,mascots,theater};
}

function buildLab(k:SceneKit){
  ground(k,'lab','darkConcrete');
  const hall=k.group('lab-pod-hall',k.scene);
  for(let x=-20;x<=20;x+=10){k.box(`lab-column-${x}`,hall,[x,4,-2],[.7,8,45],'metal',true);light(k,hall,`lab-column-light-${x}`,[x,7,-2],0x5ed6e7,14,8);}
  const pods=k.group('lab-pods',k.scene);
  const clones=k.group('lab-clones',k.scene);
  for(let i=0;i<12;i++){
    const col=i%4,row=Math.floor(i/4),x=-13+col*8.6,z=13-row*13;
    const pod=k.group(`lab-pod-${String(i+1).padStart(2,'0')}`,pods,[x,0,z]);
    k.cylinder(`lab-pod-base-${i+1}`,pod,[0,.35,0],[2.25,.7,2.25],'metal');
    const glass=k.cylinder(`lab-pod-tank-${i+1}`,pod,[0,2.2,0],[1.55,3.7,1.55],'glass');
    k.torus(`lab-pod-rim-${i+1}`,pod,[0,4.08,0],[.85,.85,.85],'amber');k.torus(`lab-pod-foot-${i+1}`,pod,[0,.75,0],[.9,.9,.9],'metal');
    const occupant=human(k,pod,`lab-pod-occupant-${i+1}`,[0,1.05,0],i%3?'cloth':'paper',{watch:i===11,uniform:i%2===0,scale:.9});
    occupant.position.y=1.05;
    const clone=human(k,clones,`lab-escaped-clone-${i+1}`,[x,0,z+1.4],i%3?'cloth':'paper',{watch:i===11,uniform:i%2===0,scale:.95});clone.visible=false;
    k.textScreen(`lab-pod-label-${i+1}`,pod,[0,4.45,.2],[.85,.3],`TEST ${String(i+1).padStart(2,'0')}`,0x0a1317);
  }
  const breaker=k.group('lab-breaker',k.scene,[-8,0,-10]);
  k.box('lab-breaker-case',breaker,[0,1.3,0],[2.1,2.6,.6],'rust',true);k.textScreen('lab-breaker-screen',breaker,[0,1.55,.32],[1.5,.8],'RELEASE\nPODS',0x180b09);
  const terminal=k.group('lab-terminal',k.scene,[0,0,-21]);
  k.box('lab-terminal-desk',terminal,[0,.8,0],[4.5,1.6,1.1],'metal',true);k.textScreen('lab-terminal-screen',terminal,[0,2,-.2],[3.2,1.8],'TEST 12\nTERMINATED',0x0b1114);
  return {pods,clones,breaker,terminal};
}

function buildTemple(k:SceneKit){
  const rockStyles=['stone','darkConcrete','rust'];
  const platform=(id:string,bounds:{minX:number;maxX:number;minZ:number;maxZ:number},height:number,style:string,opts:{active?:boolean;mode?:'always'|'gravity'|'mirror'|'water'|'block';climbable?:boolean}={})=>{
    const s=k.surface(id,bounds,height,style,{...opts,thickness:.55});
    s.mesh.name=id;
    const width=bounds.maxX-bounds.minX,depth=bounds.maxZ-bounds.minZ;
    const support=k.box(`${id}-rock-support`,k.scene,[(bounds.minX+bounds.maxX)/2,height-1.8,(bounds.minZ+bounds.maxZ)/2],[width*.88,3.4,depth*.84],rockStyles[Math.abs(Math.round(height*10))%rockStyles.length]);
    support.rotation.z=(height%2?.025:-.02);
    for(let i=0;i<5;i++)k.sphere(`${id}-edge-rock-${i}`,k.scene,[bounds.minX+i*width/5,height-.12,bounds.minZ+.15],[.5,.2,.55],rockStyles[i%3]);
    return s;
  };
  const start=platform('temple-start-island',{minX:-6,maxX:6,minZ:10,maxZ:23},0,'stone');
  const block=platform('temple-movable-block',{minX:-6,maxX:-4,minZ:8,maxZ:10},.65,'rust',{active:false,mode:'block',climbable:true});
  const island1=platform('temple-island-1',{minX:-8,maxX:-2,minZ:3,maxZ:8},1,'stone',{climbable:true});
  const bridge1=platform('temple-gravity-bridge-1',{minX:-3,maxX:5,minZ:-1,maxZ:4},2,'rust',{active:false,mode:'gravity',climbable:true});
  const island2=platform('temple-island-2',{minX:5,maxX:12,minZ:-8,maxZ:2},3,'stone');
  const bridge2=platform('temple-gravity-bridge-2',{minX:0,maxX:7,minZ:-14,maxZ:-7},4,'rust',{active:false,mode:'gravity',climbable:true});
  const island3=platform('temple-island-3',{minX:-10,maxX:5,minZ:-25,maxZ:-12},4,'stone');
  // Broken stairs and rock lips make the height transitions visible, not supported by a hidden plane.
  for(let i=0;i<4;i++){
    const z=9-i*.35,h=.2+i*.2;k.box(`temple-start-step-${i}`,k.scene,[-4.8,h/2,z],[1.2,h,.7],'stone');
  }
  const movedBlock=k.group('temple-block-visual',k.scene,[-5,1,12]);
  k.box('temple-push-block',movedBlock,[0,0,0],[1.7,1.7,1.7],'rust');k.torus('temple-block-rune',movedBlock,[0,.9,0],[.48,.48,.48],'amber');
  const landmarks=k.group('temple-floating-monuments',k.scene);
  for(let i=0;i<6;i++){
    const x=-9+i*3.5,z=15-(i%3)*11,y=2+i%3*1.3;
    const obelisk=k.box(`temple-obelisk-${i}`,landmarks,[x,y,z],[.8,3+i%2, .8],i%2?'stone':'rust');obelisk.rotation.z=(i%2?.06:-.06);
    k.sphere(`temple-rune-orb-${i}`,landmarks,[x,y+1.8,z],[.25,.25,.25],i%2?'cyan':'amber');
  }
  const guardian=human(k,k.scene,'temple-guardian',[ -7,4,-17],'stone',{scale:2.3});guardian.visible=true;
  const bells=k.group('temple-bells',k.scene);
  for(let i=0;i<3;i++){const x=[-5,9,1][i],y=[2.4,4.4,5.4][i],z=[6,-5,-13][i];k.torus(`temple-bell-${i+1}`,bells,[x,y,z],[.5,.5,.5],'amber');k.cylinder(`temple-bell-clapper-${i+1}`,bells,[x,y-.4,z],[.08,.8,.08],'metal');}
  const guardianRing=k.torus('temple-sky-bell',k.scene,[0,6,-22],[1.25,1.25,.25],'cyan');
  return {start,block,island1,bridge1,island2,bridge2,island3,movedBlock,landmarks,guardian,guardianRing};
}

function buildMachine(k:SceneKit){
  ground(k,'machine','darkConcrete');
  for(let i=0;i<7;i++){
    const z=20-i*6;
    k.box(`machine-portal-frame-${i}`,k.scene,[-20,4,z],[.5,8,.5],'metal');k.box(`machine-portal-frame-right-${i}`,k.scene,[20,4,z],[.5,8,.5],'metal');
    light(k,k.scene,`machine-corridor-light-${i}`,[0,7,z],0x40d8ff,18,12);
  }
  const heart=k.group('machine-heart',k.scene,[0,5,-2]);
  for(let i=0;i<4;i++){const ring=k.torus(`machine-heart-ring-${i}`,heart,[0,0,0],[2.5+i*.6,2.5+i*.6,.14],'rust');ring.rotation.set(i*.31,i*.58,i*.23);}
  k.sphere('machine-heart-core',heart,[0,0,0],[1.2,1.2,1.2],'red');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const piston=k.cylinder(`machine-heart-piston-${i}`,heart,[Math.cos(a)*3,Math.sin(a)*3,0],[.17,5.5,.17],'metal');piston.rotation.z=a;
  }
  const energy=k.group('machine-energy-system',k.scene,[-10,0,10]);
  k.box('machine-energy-console',energy,[0,1.4,0],[3.2,2.8,1.2],'metal',true);k.textScreen('machine-energy-screen',energy,[0,1.65,.63],[2.2,1.25],'POWER\n1 — 0 — 1',0x0a1115);
  for(let i=0;i<3;i++){const lever=k.box(`machine-energy-lever-${i}`,energy,[-.8+i*.8,2.1,.75],[.12,.85,.12],'amber');lever.rotation.z=-.4+i*.4;}
  const cooling=k.group('machine-cooling-system',k.scene,[9,0,2]);
  for(let i=0;i<4;i++){
    const pipe=k.cylinder(`machine-cooling-pipe-${i}`,cooling,[0,1+i*.7,0],[.22,7,.22],'cyan');pipe.rotation.z=Math.PI/2;
    k.torus(`machine-cooling-valve-${i}`,cooling,[0,1+i*.7,0],[.55,.55,.12],'metal');
  }
  const control=k.group('machine-control-system',k.scene,[-8,0,-8]);
  k.box('machine-control-console',control,[0,1.2,0],[4,2.4,1.3],'metal',true);
  for(let i=0;i<4;i++)k.textScreen(`machine-control-readout-${i}`,control,[-1.35+i*.9,1.45,.67],[.72,.76],`SYNC\n${i+1}`,0x0e161a);
  const branch=k.group('machine-decision-console',k.scene,[0,0,-20]);k.box('machine-decision-base',branch,[0,.7,0],[4,.25,1.5],'metal');
  for(let i=0;i<3;i++)k.sphere(`machine-choice-indicator-${i}`,branch,[-1.2+i*1.2,1.15,0],[.3,.3,.3],['red','amber','cyan'][i]);
  return {heart,energy,cooling,control,branch};
}

function buildMirrors(k:SceneKit){
  const definitions=[
    {id:'mirror-ground-west',minX:-23,maxX:3.9,minZ:-24,maxZ:24},
    {id:'mirror-ground-east',minX:12.1,maxX:23,minZ:-24,maxZ:24},
    {id:'mirror-ground-north',minX:3.9,maxX:12.1,minZ:-24,maxZ:-3.1},
    {id:'mirror-ground-south',minX:3.9,maxX:12.1,minZ:4.1,maxZ:24},
  ];
  for(const d of definitions)k.surface(d.id,{minX:d.minX,maxX:d.maxX,minZ:d.minZ,maxZ:d.maxZ},0,'darkConcrete',{thickness:.45});
  const maze=k.group('mirror-maze',k.scene);
  for(let i=0;i<16;i++){
    const x=-18+(i%6)*6.4,z=18-Math.floor(i/6)*12.5;
    if(x>3&&x<13&&z>-4&&z<5)continue;
    const mirror=k.box(`mirror-maze-wall-${i}`,maze,[x,2.4,z],[.18,4.8,5.4],'mirror',true);mirror.rotation.y=(i%2?.1:-.1);
    k.box(`mirror-maze-frame-${i}`,maze,[x,2.4,z+.12],[.24,5.1,5.65],'metal');
  }
  const bridge=k.surface('mirror-bridge',{minX:4,maxX:12,minZ:-3,maxZ:4},0,'mirror',{active:false,mode:'mirror',thickness:.22});bridge.mesh.name='mirror-bridge';bridge.mesh.visible=false;
  const bridgeLight=k.group('mirror-bridge-reflection',k.scene,[8,.03,.5]);
  for(let i=0;i<7;i++)k.box(`mirror-bridge-glint-${i}`,bridgeLight,[-3+i,.02,0],[.18,.035,7],'cyan').visible=false;
  const clue=k.group('mirror-clue',k.scene,[-9,1.1,10]);k.box('mirror-clue-frame',clue,[0,0,0],[1.5,1.7,.12],'mirror');k.textScreen('mirror-clue-screen',clue,[0,0,.08],[1.2,1.3],'LOOK\nBEHIND',0x0c1014);
  const shards=k.group('mirror-shards',k.scene,[-8,0,-10]);
  for(let i=0;i<16;i++){const shard=k.cone(`mirror-shard-${i}`,shards,[-4+i*.55,.45+(i%3)*.2,Math.sin(i)*1.3],[.25,.9,.18],'mirror');shard.rotation.z=(i%2?.4:-.35);}
  const bed=k.group('mirror-hospital-bed',k.scene,[0,0,-21]);
  k.box('mirror-bed-frame',bed,[0,.62,0],[4,.28,1.6],'metal');k.box('mirror-bed-mattress',bed,[0,.95,0],[3.8,.38,1.45],'paper');human(k,bed,'mirror-bed-elias',[0,1.1,0],'cloth',{watch:true});
  return {maze,bridge,bridgeLight,shards,bed};
}

function buildControl(k:SceneKit){
  ground(k,'control','darkConcrete');
  const monitors=k.group('control-wall-monitors',k.scene,[0,0,-18]);
  for(let row=0;row<3;row++)for(let col=0;col<5;col++){
    const x=-10+col*5,z=0,y=3+row*2.6;
    k.box(`control-monitor-case-${row}-${col}`,monitors,[x,y,z],[4.2,2.2,.3],'metal');
    k.textScreen(`control-monitor-feed-${row}-${col}`,monitors,[x,y,z+.17],[3.8,1.8],`WORLD ${String(row*5+col+1).padStart(2,'0')}\nRECOVERED MEMORY`,0x091216);
  }
  const desk=k.group('control-console-bank',k.scene,[0,0,-4]);
  for(let i=0;i<6;i++){
    const x=-11+i*4.4;k.box(`control-console-desk-${i}`,desk,[x,1.1,0],[3.8,2.2,2.3],'metal',true);
    for(let j=0;j<3;j++)k.textScreen(`control-console-screen-${i}-${j}`,desk,[x-1.1+j*1.1,2.28,.9],[.9,.75],`E${i+1}\n03:17`,0x101820);
  }
  const first=human(k,k.scene,'control-the-first',[8,0,-4],'cloth',{watch:true});
  const chair=k.group('control-first-chair',k.scene,[8,0,-4]);k.box('control-chair-seat',chair,[0,.55,0],[1.2,.15,1.1],'metal');k.box('control-chair-back',chair,[0,1.5,-.45],[1.15,1.9,.16],'metal');
  const door=frame(k,k.scene,'control-final-door',[0,0,-22],4.2,5.6,'amber');light(k,k.scene,'control-door-light',[0,4.8,-21.5],0xffad55,32,16);
  return {monitors,desk,first,chair,door};
}

function buildWhite(k:SceneKit){
  ground(k,'white','whiteRoom');
  const chair=k.group('final-first-chair',k.scene,[0,0,-5]);
  k.box('final-chair-seat',chair,[0,.58,0],[1.45,.2,1.25],'metal');k.box('final-chair-back',chair,[0,1.65,-.48],[1.4,2.2,.2],'metal');
  for(const x of [-.52,.52])k.box(`final-chair-leg-${x}`,chair,[x,.28,.38],[.12,.58,.12],'metal');
  const first=human(k,k.scene,'final-the-first',[0,0,-3.2],'cloth',{watch:true});
  const door=frame(k,k.scene,'final-white-door',[0,0,-22],4,6,'white');
  const endingErase=k.group('ending-erase',k.scene,[0,0,-12]);endingErase.visible=false;
  for(let i=0;i<14;i++)k.box(`ending-erase-shard-${i}`,endingErase,[-6+(i%7)*2,1+Math.floor(i/7)*2,0],[1.8,2.1,.08],i%2?'white':'cyan');
  const endingSacrifice=human(k,k.scene,'ending-sacrifice',[0,0,-5],'cloth',{watch:true});endingSacrifice.visible=false;
  const endingLoop=k.group('ending-loop',k.scene,[0,0,-18]);endingLoop.visible=false;
  k.box('ending-loop-city-window',endingLoop,[0,3,0],[12,6,.2],'darkConcrete');k.textScreen('ending-loop-city-view',endingLoop,[0,3,.12],[11,5.2],'CITY\n03:17',0x131819);
  const desk=k.group('postcredit-desk',k.scene,[0,0,1]);desk.visible=false;
  k.box('postcredit-desk-top',desk,[0,.85,0],[4.5,.15,2.2],'wood');
  const phone=k.group('postcredit-phone',desk,[0,1.1,-.15]);k.box('postcredit-phone-case',phone,[0,0,0],[1.25,.12,.72],'metal');
  const screen=k.box('postcredit-phone-screen',phone,[0,.075,0],[1.06,.025,.53],'darkConcrete');screen.name='postcredit-phone-screen';
  k.textScreen('postcredit-phone-fallback',phone,[0,.095,0],[1,.48],'GAMEPLAY\nRECORDING\nUNAVAILABLE',0x080d10);
  k.torus('postcredit-pocket-watch',desk,[-1.25,1.02,.1],[.28,.28,.28],'amber');k.box('postcredit-watch-hand',desk,[-1.25,1.04,.1],[.016,.18,.01],'darkConcrete');
  const room=k.group('postcredit-dark-room',k.scene);room.visible=false;
  return {chair,first,door,endingErase,endingSacrifice,endingLoop,desk,phone,screen,room};
}

export function buildChapter(k:SceneKit,chapter:ChapterDefinition|null){
  const id=chapter?.id??0;
  if(id===0||id===1||id===10)return buildCity(k,id);
  if(id===2)return buildStation(k);
  if(id===3)return buildHouse(k);
  if(id===4)return buildOffice(k);
  if(id===5)return buildPark(k);
  if(id===6)return buildLab(k);
  if(id===7)return buildTemple(k);
  if(id===8)return buildMachine(k);
  if(id===9)return buildMirrors(k);
  if(id===11)return buildControl(k);
  return buildWhite(k);
}

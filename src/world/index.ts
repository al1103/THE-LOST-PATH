import * as THREE from 'three';
import {
  V2_LAYOUT, getExitPosition,
  type ChapterDefinition, type ChapterStep, type CinematicEvent, type CinematicShot,
  type GameAudio, type GameWorld, type InteractionDef, type SurfaceDefinition, type Vec3, type WorldContext, type WorldTarget,
} from '../contracts';
import { buildChapter } from './builders';
import { SceneKit } from './scene-kit';

const storyColor=(chapter:ChapterDefinition|null)=>{
  if(!chapter)return 0xc7a46b;
  if(/^#[\da-f]{6}$/i.test(chapter.color))return new THREE.Color(chapter.color).getHex();
  return 0xc7a46b;
};
const toVec=(value:Vec3)=>new THREE.Vector3(...value);
const lerpVec=(a:Vec3,b:Vec3,t:number):Vec3=>toVec(a).lerp(toVec(b),THREE.MathUtils.clamp(t,0,1)).toArray() as Vec3;

export function createWorld(chapter:ChapterDefinition|null):GameWorld{
  const scene=new THREE.Scene(),kit=new SceneKit(scene),chapterId=chapter?.id??0;
  scene.background=new THREE.Color(chapter?.fog&&/^#[\da-f]{6}$/i.test(chapter.fog)?chapter.fog:chapter?.id===12?0xe2e5e3:0x131b22);
  scene.fog=chapter?.id===12?null:new THREE.FogExp2(chapter?.fog&&/^#[\da-f]{6}$/i.test(chapter.fog)?chapter.fog:0x20292f,chapter?.theme==='station'?.029:.018);
  scene.add(new THREE.HemisphereLight(chapter?.id===12?0xffffff:0x91a6aa,0x111519,chapter?.id===12?1.4:.78));
  const key=new THREE.DirectionalLight(chapter?.id===10?0xff6041:0xb6c3c4,chapter?.id===12?1.1:1.35);
  key.position.set(-18,26,18);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left=-32;key.shadow.camera.right=32;key.shadow.camera.top=32;key.shadow.camera.bottom=-32;
  key.shadow.camera.near=.5;key.shadow.camera.far=80;key.shadow.bias=-.00025;scene.add(key);
  const assets=buildChapter(kit,chapter);
  const layout=chapter?V2_LAYOUT.find(item=>item.id===chapter.id):undefined;
  const targets:WorldTarget[]=[];
  const targetMaterial=new THREE.MeshStandardMaterial({color:storyColor(chapter),emissive:storyColor(chapter),emissiveIntensity:1.4,roughness:.34,metalness:.22});
  const optionalMaterial=new THREE.MeshStandardMaterial({color:0xb7d9ce,emissive:0x438f9b,emissiveIntensity:.7,roughness:.42});
  const exitMaterial=new THREE.MeshStandardMaterial({color:0x79d1ca,emissive:0x3da99d,emissiveIntensity:1.5,roughness:.3});
  const ownedMaterials=new Set<THREE.Material>([targetMaterial,optionalMaterial,exitMaterial]);
  const makeTarget=(definition:InteractionDef,style:'step'|'document'|'exit')=>{
    const target=new THREE.Group();target.name=`target-${definition.id}`;target.position.set(...definition.position);target.userData.targetId=definition.id;
    const material=style==='document'?optionalMaterial:style==='exit'?exitMaterial:targetMaterial;
    const marker=new THREE.Mesh(new THREE.OctahedronGeometry(style==='document'?.22:.28,0),material);marker.name=`target-marker-${definition.id}`;marker.castShadow=false;target.add(marker);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(style==='document'?.34:.46,.035,7,28),material);ring.name=`target-ring-${definition.id}`;ring.rotation.x=Math.PI/2;ring.castShadow=false;target.add(ring);
    target.visible=definition.memoryOnly!==true;scene.add(target);targets.push({id:definition.id,object:target,definition});
  };
  if(chapter){
    for(const step of layout?.steps??chapter.steps){
      const source=chapter.interactables.find(item=>item.id===step.id);
      makeTarget(source??{id:step.id,label:step.action,kind:'puzzle',position:step.position},'step');
    }
    const exitPosition=getExitPosition(chapter.id);
    const exit=chapter.interactables.find(item=>item.kind==='exit')??{id:'exit',label:'Exit',kind:'exit',position:exitPosition};
    makeTarget({...exit,position:exitPosition},'exit');
    for(const document of chapter.documents){
      const definition:InteractionDef={id:document.id,label:document.title,kind:'document',position:document.position??(chapter.id===1?[0,1.2,0]:[-13,1.2,13]),data:{documentId:document.id}};
      makeTarget(definition,'document');
    }
  }

  const temple=(chapter?.id===7?assets:null) as unknown as {block:{definition:SurfaceDefinition;mesh:THREE.Mesh};bridge1:{definition:SurfaceDefinition;mesh:THREE.Mesh};bridge2:{definition:SurfaceDefinition;mesh:THREE.Mesh};movedBlock:THREE.Group;guardian:THREE.Group;guardianRing:THREE.Mesh}|null;
  const house=(chapter?.id===3?assets:null) as unknown as {water:THREE.Mesh;raftSurface:{definition:SurfaceDefinition;mesh:THREE.Mesh};stepSurface:{definition:SurfaceDefinition;mesh:THREE.Mesh};raftDeck:THREE.Group;gate:THREE.Group;gateCollider:THREE.Box3;stepCollider:THREE.Box3;crate:THREE.Object3D}|null;
  const city=((chapter?.id===1||chapterId===0||chapter?.id===10)?assets:null) as unknown as {tower:THREE.Group;portal:THREE.Mesh;corridor:THREE.Group;phoneWall:THREE.Group;awake:THREE.Group;roofDouble:THREE.Group;bus:THREE.Group;fountain:THREE.Group;jet:THREE.Mesh;streetlights:THREE.Group;wave:THREE.Group|null}|null;
  const station=(chapter?.id===2?assets:null) as unknown as {train:THREE.Group;passengers:THREE.Group;staff:THREE.Group;panel:THREE.Group;tunnel:THREE.Group}|null;
  const office=(chapter?.id===4?assets:null) as unknown as {chair:THREE.Group;picture:THREE.Group;worker:THREE.Group;exitFrame:THREE.Group}|null;
  const park=(chapter?.id===5?assets:null) as unknown as {wheel:THREE.Group;cart:THREE.Group;mascots:THREE.Group;theater:THREE.Group}|null;
  const lab=(chapter?.id===6?assets:null) as unknown as {pods:THREE.Group;clones:THREE.Group;breaker:THREE.Group;terminal:THREE.Group}|null;
  const machine=(chapter?.id===8?assets:null) as unknown as {heart:THREE.Group;energy:THREE.Group;cooling:THREE.Group;control:THREE.Group;branch:THREE.Group}|null;
  const mirrors=(chapter?.id===9?assets:null) as unknown as {bridge:{definition:SurfaceDefinition;mesh:THREE.Mesh};bridgeLight:THREE.Group;shards:THREE.Group;bed:THREE.Group}|null;
  const control=(chapter?.id===11?assets:null) as unknown as {first:THREE.Group;chair:THREE.Group;door:THREE.Group}|null;
  const white=(chapter?.id===12?assets:null) as unknown as {first:THREE.Group;endingErase:THREE.Group;endingSacrifice:THREE.Group;endingLoop:THREE.Group;desk:THREE.Group;phone:THREE.Group;screen:THREE.Mesh;room:THREE.Group}|null;
  let localVideo:HTMLVideoElement|null=null,videoTexture:THREE.VideoTexture|null=null,disposed=false;
  const postPhone=white?.phone?.getObjectByName('postcredit-phone-screen') as THREE.Mesh|undefined;
  const fallback=white?.phone?.getObjectByName('postcredit-phone-fallback');
  if(postPhone){
    const mat=new THREE.MeshBasicMaterial({color:0x11191d});ownedMaterials.add(mat);postPhone.material=mat;
  }
  const enemy=chapter?.id===2||chapter?.id===5||chapter?.id===6||chapter?.id===9?kit.humanoid(scene,'world-threat-silhouette',[19,0,-18],'cloth',{mask:true}):null;
  if(enemy)enemy.visible=false;
  const updateTargetVisibility=(state:WorldContext['state'])=>{
    const completed=new Set(state.completedSteps);
    for(const target of targets){
      const step=chapter?.steps.find(s=>s.id===target.id);
      if(step){
        const index=chapter!.steps.findIndex(s=>s.id===target.id);
        target.object.visible=index===state.step&&!completed.has(step.id);
      }
      if(target.definition.kind==='exit')target.object.visible=!!chapter&&state.step>=chapter.steps.length;
    }
  };
  const allShots=(chapter?.cinematics?[...chapter.cinematics.intro,...chapter.cinematics.midpoint,...chapter.cinematics.outro]:[]) as CinematicShot[];
  const cameraFor=(event:CinematicEvent,time:number)=>{
    const shot=allShots.find(item=>item.event===event);
    if(shot){const t=THREE.MathUtils.clamp(time/Math.max(.001,shot.duration),0,1);return {position:lerpVec(shot.from,shot.to,t),target:shot.lookAt,fov:event==='awake'?72:65};}
    const defaults:Partial<Record<CinematicEvent,{from:Vec3;to:Vec3;look:Vec3}>>={
      awake:{from:[0,.3,18],to:[0,1.35,17],look:[0,2,-7]},phone:{from:[-5,2.5,13],to:[-8,2.2,10],look:[-8,1.3,11]},'tower-lights':{from:[0,3,9],to:[0,2,-2],look:[0,3,-8]},'tower-corridor':{from:[0,1.8,-3],to:[0,1.8,-17],look:[0,1.8,-20]},'roof-double':{from:[5,14,-8],to:[9,13,-12],look:[9,1.2,-15]},'ghost-train':{from:[0,2,14],to:[0,2,-9],look:[0,2,-20]},'passenger-turn':{from:[-5,1.7,5],to:[-7,1.7,6],look:[-13,1.5,4]},'train-power':{from:[5,2,-6],to:[8,2,-10],look:[8,1.4,-10]},'train-mask':{from:[0,2,13],to:[0,2,8],look:[0,1.6,3]},'album-memory':{from:[-4,1.8,14],to:[-8,1.8,11],look:[-8,1.2,11]},'office-loop':{from:[0,2,9],to:[0,2,-7],look:[0,1.8,-20]},'empty-chair':{from:[1,1.8,-13],to:[0,1.8,-18],look:[0,1.5,-20]},'mascot-wave':{from:[0,2,9],to:[-5,2,2],look:[0,1.8,-15]},'park-theater':{from:[0,2,-10],to:[0,3,-17],look:[0,3,-22]},'pods-awaken':{from:[0,2,17],to:[0,2,-2],look:[0,1.5,0]},'pods-open':{from:[-5,2,-7],to:[0,2,-15],look:[0,1,-21]},'temple-bell':{from:[-4,8,8],to:[0,7,-17],look:[0,5,-22]},'machine-overload':{from:[-3,3,9],to:[0,4,-9],look:[0,5,-2]},'mirror-shatter':{from:[-4,2,7],to:[-8,2,-10],look:[0,1,-21]},'apocalypse-wave':{from:[0,4,17],to:[0,4,-17],look:[0,1.8,-22]},'first-reveal':{from:[0,2,8],to:[8,2,-4],look:[8,1.5,-4]},'white-room':{from:[0,1.8,3],to:[0,1.8,-1],look:[0,1.4,-5]},erase:{from:[0,2,-2],to:[0,2,-12],look:[0,1,-18]},sacrifice:{from:[0,2,2],to:[0,2,-4],look:[0,1,-5]},loop:{from:[0,2,-2],to:[0,2,8],look:[0,1,-18]},postcredit:{from:[0,1.8,5],to:[0,1.6,-2],look:[0,1,-.2]},'postcredit-off':{from:[0,1.6,-2],to:[0,1.5,-4],look:[0,1,-.2]},
    };
    const preset=defaults[event];if(!preset)return null;
    const t=THREE.MathUtils.clamp(time/Math.max(1,chapter?.cinematics?.intro.find(s=>s.event===event)?.duration??4),0,1);
    return {position:lerpVec(preset.from,preset.to,t),target:preset.look,fov:event==='awake'?72:65};
  };
  const waterGate=house?.gateCollider;
  let cityLightsLit=false;
  const update=(dt:number,context:WorldContext)=>{
    if(disposed)return;
    const step=Math.min(Math.max(dt,0),.05),state=context.state;
    updateTargetVisibility(state);
    if(house?.water){
      house.water.position.y=state.water;
      house.raftSurface!.definition.height=state.water;house.raftSurface!.mesh.position.y=state.water-.15;
      const deck=house.raftDeck;if(deck)deck.position.y=state.water;
      if(house.crate){house.crate.position.y=state.water+.46;house.crate.position.x=-7+Math.sin(context.time*.45)*.28;}
      if(waterGate){const shouldBlock=state.water>.3,has=kit.colliders.includes(waterGate);if(shouldBlock&&!has)kit.colliders.push(waterGate);if(!shouldBlock&&has)kit.colliders.splice(kit.colliders.indexOf(waterGate),1);}
    }
    if(city){
      const cinematic=context.cinematic;
      if(city.awake){
        const wakeShot=allShots.find(shot=>shot.event==='awake'),duration=wakeShot?.duration??3;
        city.awake.visible=cinematic?.event==='awake';
        if(city.awake.visible){const p=THREE.MathUtils.clamp((cinematic?.time??0)/duration,0,1),ease=p*p*(3-2*p);city.awake.rotation.x=THREE.MathUtils.lerp(Math.PI/2,0,ease);city.awake.position.y=THREE.MathUtils.lerp(.18,0,ease);}
      }
      if(city.roofDouble)city.roofDouble.visible=cinematic?.event==='roof-double';
      if(city.streetlights){
        if(cinematic?.event==='tower-lights'){
          const lamps=city.streetlights.children;lamps.forEach((lamp,i)=>lamp.visible=cinematic.time>=i*.42);
          if(cinematic.time>=(lamps.length-1)*.42)cityLightsLit=true;
        }else if(state.completedSteps.includes('city-tower'))cityLightsLit=true;
        if(cityLightsLit)city.streetlights.children.forEach(lamp=>lamp.visible=true);
      }
      if(city.jet)city.jet.scale.y=.75+Math.sin(context.time*4)*.25;
      if(city.wave){const p=cinematic?.event==='apocalypse-wave'?cinematic.progress:0;city.wave.scale.setScalar(.25+p*2);}
      if(city.portal)city.portal.material=state.step>=1?kit.material('cyan',{transparent:true,opacity:.44}):kit.material('void');
      if(city.corridor)city.corridor.visible=chapter?.id===1&&context.cinematic?.event==='tower-corridor';
      if(city.bus)city.bus.visible=chapter?.id!==10;
    }
    if(station){
      if(station.train){const trainEvent=context.cinematic?.event==='ghost-train',run=trainEvent||state.completedSteps.includes('station-power');station.train.position.z=run?THREE.MathUtils.lerp(-3,-30,trainEvent?context.cinematic!.progress:1):-3;}
      if(station.passengers){const turn=context.cinematic?.event==='passenger-turn';station.passengers.children.forEach((passenger,i)=>{passenger.rotation.y=turn?THREE.MathUtils.damp(passenger.rotation.y,Math.PI,.9,step):(i%2?Math.PI:0);});}
      if(station.staff)station.staff.visible=context.threat>.05;
      if(station.panel){const screen=station.panel.getObjectByName('station-power-screen') as THREE.Mesh|null;if(screen)screen.visible=state.inventory.length>=3;}
    }
    if(office){const loop=state.loop; if(office.chair)office.chair.visible=loop<1;if(office.picture)office.picture.rotation.y=loop>1?Math.PI/2:0;if(office.worker)office.worker.visible=loop>2;}
    if(park){if(park.wheel)park.wheel.rotation.z=context.reducedMotion?0:context.time*.28;if(park.cart){park.cart.position.x=Math.sin(context.time*.7)*3;park.cart.position.z=Math.cos(context.time*.7)*3;}if(park.mascots)park.mascots.children.forEach((m,i)=>{m.rotation.z=context.reducedMotion?0:Math.sin(context.time*1.8+i)*.12;});}
    if(lab){const open=state.completedSteps.includes('lab-breaker')||context.cinematic?.event==='pods-open';if(lab.pods)lab.pods.children.forEach((pod,i)=>{const tank=pod.children.find(c=>c.name===`lab-pod-tank-${i+1}`);if(tank)tank.scale.y=open?Math.max(.05,1-(context.cinematic?.progress??0)):1;});if(lab.clones)lab.clones.children.forEach((clone,i)=>clone.visible=open&&i<Math.max(1,Math.ceil((context.cinematic?.progress??.5)*lab.clones.children.length)));}
    if(temple){
      const moved=state.blockMoved;if(temple.block){temple.block.definition.active=moved;temple.block.mesh.visible=moved;}
      for(const bridge of [temple.bridge1,temple.bridge2])if(bridge){bridge.definition.active=state.gravity;bridge.mesh.visible=state.gravity;}
      if(temple.movedBlock)temple.movedBlock.position.x=moved?-5:-10;
      if(temple.guardian)temple.guardian.rotation.y=context.cinematic?.event==='temple-bell'?(context.reducedMotion?0:Math.sin(context.cinematic.time*1.5)*.08):0;
      if(temple.guardianRing)temple.guardianRing.visible=context.cinematic?.event==='temple-bell'||state.step>=chapter!.steps.length-1;
    }
    if(machine){
      const active=state.systems.filter(Boolean).length;
      if(machine.heart)machine.heart.scale.setScalar(1+Math.sin(context.time*2.2)*(.025+active*.018));
      if(machine.energy)machine.energy.traverse(o=>{if(o.name.includes('lever-'))o.rotation.z=active>0?-.1:.4;});
      if(machine.cooling)machine.cooling.rotation.y=Math.sin(context.time*.5)*.08;
      if(machine.control)machine.control.traverse(o=>{if(o.name.includes('readout'))o.visible=active>=2;});
      if(machine.branch){const colors:Record<string,number>={shutdown:0xc63e32,restart:0xffd451,deeper:0x40d8ff};machine.branch.traverse(o=>{if(o.name.startsWith('machine-choice-indicator'))(o as THREE.Mesh).material=kit.material(state.machine??'darkConcrete',{color:colors[state.machine??'shutdown']??0xc63e32,emissive:colors[state.machine??'shutdown']??0xc63e32});});}
    }
    if(mirrors){const active=state.mirror;if(mirrors.bridge){mirrors.bridge.definition.active=active;mirrors.bridge.mesh.visible=active;}if(mirrors.bridgeLight)mirrors.bridgeLight.visible=active;if(mirrors.shards)mirrors.shards.rotation.z=context.reducedMotion?0:context.time*.15;}
    if(control){if(control.first){const choice=state.first;control.first.visible=true;control.first.position.x=choice==='trust'?5:choice==='reject'?12:0;control.first.position.z=choice==='trust'?-4:choice==='reject'?-10:-1;}if(control.door)control.door.visible=state.step>=chapter!.steps.length-1;}
    if(white){
      const ending=context.ending;
      if(white.endingErase)white.endingErase.visible=ending==='erase';if(white.endingSacrifice)white.endingSacrifice.visible=ending==='sacrifice';if(white.endingLoop)white.endingLoop.visible=ending==='loop';
      if(white.desk)white.desk.visible=context.postcredit>=0;if(white.room)white.room.visible=context.postcredit>=0;
      if(postPhone){
        const material=postPhone.material as THREE.MeshBasicMaterial;
        if(context.videoUrl&&context.postcredit>=0){
          if(!localVideo||localVideo.src!==context.videoUrl){localVideo?.pause();videoTexture?.dispose();localVideo=document.createElement('video');localVideo.src=context.videoUrl;localVideo.muted=true;localVideo.loop=true;localVideo.playsInline=true;void localVideo.play().catch(()=>{});videoTexture=new THREE.VideoTexture(localVideo);videoTexture.colorSpace=THREE.SRGBColorSpace;material.map=videoTexture;material.color.set(0xffffff);material.needsUpdate=true;}
          if(fallback)fallback.visible=false;
        }else{material.map=null;material.color.set(0x8fa8a3);material.needsUpdate=true;if(fallback)fallback.visible=true;}
      }
      const projection=cameraFor(context.postcredit>=0?(context.postcredit>=3?'postcredit-off':'postcredit'):ending??'white-room',context.time);
      white.room?.children.forEach(child=>child.visible=context.postcredit>=0);
      if(projection&&white.desk)white.desk.position.lerp(toVec(projection.position),.035);
      if(white.screen){const video=white.screen.material as THREE.MeshBasicMaterial;video.map=videoTexture;video.needsUpdate=true;}
    }
    if(enemy){enemy.visible=context.threat>.02;for(const child of enemy.children)if(child instanceof THREE.Mesh){const m=child.material as THREE.MeshStandardMaterial;if(m.transparent)m.opacity=THREE.MathUtils.clamp(context.threat,0,1)*.7;}}
    if(!context.reducedMotion){scene.traverse(object=>{if(object.name.startsWith('target-marker-')||object.name.startsWith('target-ring-'))object.rotation.y=Math.sin(context.time*1.5)*.05;});}
  };
  const setMemoryMode=(enabled:boolean)=>{
    for(const target of targets)if(target.definition.memoryOnly)target.object.visible=enabled;
    scene.traverse(object=>{if(object.userData.memoryEcho)object.visible=enabled;});
  };
  const getCinematicCamera=(event:CinematicEvent,time:number)=>cameraFor(event,time);
  const dispose=()=>{if(disposed)return;disposed=true;localVideo?.pause();if(localVideo){localVideo.removeAttribute('src');localVideo.load();}videoTexture?.dispose();scene.clear();kit.dispose();for(const material of ownedMaterials)material.dispose();targets.length=0;};
  const bounds={minX:-23,maxX:23,minZ:-24,maxZ:24};
  return {scene,spawn:[0,1.7,19],bounds,targets,colliders:kit.colliders,surfaces:kit.surfaces,enemy,update,setMemoryMode,dispose,getCinematicCamera};
}

export function createAudio():GameAudio{
  let audio:AudioContext|null=null,master:GainNode|null=null,ambience:OscillatorNode[]=[];
  let enabled=false,disposed=false,volume=.55,frequency=46,lastStep=0,lastEvent:CinematicEvent|null=null;
  const start=()=>{
    if(!enabled||disposed||audio)return;
    const Ctor=globalThis.AudioContext;if(!Ctor)return;
    try{
      audio=new Ctor();master=audio.createGain();master.gain.value=volume;master.connect(audio.destination);
      for(const [f,type,gain] of [[frequency,'sine',.065],[frequency*1.5,'triangle',.025],[frequency*.5,'sine',.03]] as const){const o=audio.createOscillator(),filter=audio.createBiquadFilter(),amp=audio.createGain();o.type=type;o.frequency.value=f;filter.type='lowpass';filter.frequency.value=250;amp.gain.value=gain;o.connect(filter);filter.connect(amp);amp.connect(master);o.start();ambience.push(o);}
      if(audio.state==='suspended')void audio.resume().catch(()=>{});
    }catch{stop();}
  };
  const stop=()=>{for(const o of ambience){try{o.stop();}catch{}try{o.disconnect();}catch{}}ambience=[];if(master){master.disconnect();master=null;}const previous=audio;audio=null;if(previous)void previous.close().catch(()=>{});};
  const cue=(kind:Parameters<GameAudio['cue']>[0],at?:number)=>{
    if(!enabled||disposed)return;start();if(!audio||!master)return;
    const now=at??audio.currentTime,osc=audio.createOscillator(),amp=audio.createGain(),filter=audio.createBiquadFilter();
    const tones:Record<typeof kind,[number,number,OscillatorType]>={interact:[440,.09,'sine'],success:[660,.24,'triangle'],error:[118,.2,'sawtooth'],memory:[310,.36,'sine'],door:[72,.8,'sine'],danger:[46,.48,'triangle'],step:[54,.055,'sine']};
    const [f,d,type]=tones[kind];osc.type=type;osc.frequency.setValueAtTime(f,now);if(kind==='door'||kind==='danger')osc.frequency.exponentialRampToValueAtTime(f*.54,now+d);
    filter.type='lowpass';filter.frequency.value=kind==='step'?1100:2400;amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(kind==='step'?.12:.2,now+.012);amp.gain.exponentialRampToValueAtTime(.0001,now+d);
    osc.connect(filter);filter.connect(amp);amp.connect(master);osc.start(now);osc.stop(now+d+.03);osc.onended=()=>{osc.disconnect();filter.disconnect();amp.disconnect();};
  };
  const motif=(event:CinematicEvent,time:number)=>{
    if(!enabled||disposed)return;start();if(!audio)return;
    const e=audio.currentTime;
    if(event!==lastEvent){lastEvent=event;const kind:Parameters<GameAudio['cue']>[0]=event==='awake'||event==='album-memory'||event==='passenger-turn'?'memory':event==='erase'||event==='sacrifice'||event==='loop'?'door':event==='apocalypse-wave'||event==='house-collapse'||event==='pods-open'?'danger':'interact';cue(kind,e);}
    const t=Math.max(0,time),rate=t%5;
    if((event==='tower-lights'||event==='ghost-train'||event==='passenger-turn')&&rate<.04)cue('step',e+.04);
    if((event==='temple-bell'||event==='white-room')&&rate<.06)cue('door',e+.06);
  };
  return {
    async resume(){if(disposed)return;enabled=true;start();if(audio?.state==='suspended')await audio.resume().catch(()=>{});},
    setVolume(value){volume=THREE.MathUtils.clamp(value,0,1);if(master&&audio)master.gain.setTargetAtTime(volume,audio.currentTime,.04);},
    setMood(chapter){frequency=chapter?({city:43,station:51,house:37,office:45,park:59,lab:42,temple:31,machine:28,mirrors:54,apocalypse:35,control:40,white:24}[chapter.theme]??43):43;if(audio)ambience.forEach((o,i)=>o.frequency.setTargetAtTime(frequency*[1,1.5,.5][i],audio!.currentTime,.7));},
    setCinematic(event,time){if(event)motif(event,time);else lastEvent=null;},
    update(dt,threat,moving){if(!enabled||disposed)return;start();if(!audio)return;const danger=THREE.MathUtils.clamp(threat,0,1);ambience.forEach((o,i)=>o.frequency.setTargetAtTime(frequency*[1-danger*.18,1.5,.5][i],audio!.currentTime,.2));lastStep+=dt;if(moving&&lastStep>.5){lastStep=0;cue('step');}},
    cue,
    dispose(){if(disposed)return;disposed=true;stop();},
  };
}

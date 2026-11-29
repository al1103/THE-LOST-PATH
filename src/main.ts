import * as THREE from 'three';
import {CHAPTERS,ENDING_DIALOGUE,FIRST_BRANCH_DIALOGUE,MACHINE_BRANCH_DIALOGUE,ENDING_CINEMATICS,POST_CREDIT_DIALOGUE} from './content/chapters';
import {createWorld,createAudio} from './world';
import {createUI} from './ui';
import {newSave,readSave,writeSave,completeChapter,commitChoice,resolveEnding,recordEnding,restartLoop} from './core/state';
import {Mechanics} from './core/mechanics';
import {CinematicTimeline} from './core/cinematic';
import {GameplayRecording} from './core/recording';
import {PlayerController} from './player/controller';
import {stepThreat} from './core/threat';
import {scheduleActionShots,outroShots,neutralOpening,canWake,shouldSilenceWhite} from './core/flow';
import type {ChapterDefinition,CinematicEvent,CinematicShot,CinematicState,EndingChoice,EndingResult,GameAudio,GameUI,GameWorld,Phase,Settings,UiSnapshot,Vec3,WorldTarget} from './contracts';
const defaults:Settings={volume:.55,brightness:1,sensitivity:1,reducedMotion:false};
function settingsValue(s:Partial<Settings>):Settings{const n=(v:unknown,min:number,max:number,f:number)=>typeof v==='number'&&Number.isFinite(v)?THREE.MathUtils.clamp(v,min,max):f;return {volume:n(s.volume,0,1,.55),brightness:n(s.brightness,.5,1.8,1),sensitivity:n(s.sensitivity,.2,3,1),reducedMotion:s.reducedMotion===true};}
function loadSettings(){try{return settingsValue(JSON.parse(localStorage.getItem('tfd-settings')??'null')??defaults);}catch{return {...defaults};}}
export function startGame(container:HTMLElement):()=>void{
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','3D game scene — click or drag to look');Object.assign(canvas.style,{position:'fixed',inset:'0',display:'block',width:'100%',height:'100%',outline:'none'});container.prepend(canvas);
 let settings=loadSettings(),save=readSave()??newSave(),checkpoint=structuredClone(save);const player=new PlayerController(canvas,settings),timeline=new CinematicTimeline();let recording=new GameplayRecording();
 let world:GameWorld=createWorld(null),chapter:ChapterDefinition|null=null,mechanics=new Mechanics('awakening',save),audio:GameAudio|null=null;
 try{audio=createAudio();audio.setVolume(settings.volume);audio.setMood(null);}catch(error){console.warn('Ambient audio unavailable',error);}
 let ui:GameUI,phase:Phase='menu',previousPhase:Phase='playing',choice:UiSnapshot['choice'],choiceTarget:WorldTarget|null=null,ending:EndingResult|undefined;
 let memory=false,flashlight=true,disposed=false,awakePending=false,awakeTime=0,worldTime=0,playTime=0,last=performance.now(),uiTime=0,saveTime=0,threat=0,midpointPlayed=false;
 const playedShots=new Set<string>(),visitedCells=new Set<string>();let officeThreatSpawned=false;const visitedPoints:THREE.Vector3[]=[];const cell=(x:number,z:number)=>Math.floor(x/5)+','+Math.floor(z/5);
 let creditsTime=0,postTime=0,afterCinema:()=>void=()=>{},lastSubtitle='',documentOpen=false;
 const gaze=new THREE.Vector3(),targetPosition=new THREE.Vector3(),enemyBefore=new THREE.Vector3(),ray=new THREE.Raycaster();
 const torch=new THREE.SpotLight(0xffebd0,45,29,.49,.62,1.5);torch.castShadow=false;
 const cue=(kind:Parameters<GameAudio['cue']>[0])=>{try{audio?.cue(kind);}catch{}};
 function resumeAudio(){try{void audio?.resume().catch(()=>ui?.toast('Audio unavailable. Subtitles remain available.'));}catch{}}
 function persist(){if(!writeSave(save))ui?.toast('Storage is unavailable. Keep this session open to retain progress.');}
 function setPhase(next:Phase){phase=next;player.enabled=next==='playing';if(!player.enabled){player.clear();if(document.pointerLockElement)document.exitPointerLock();}}
 function changeWorld(next:ChapterDefinition|null){world.dispose();world=createWorld(next);chapter=next;mechanics=new Mechanics(next?.mechanic??'awakening',save);memory=false;flashlight=true;threat=0;worldTime=0;playTime=0;midpointPlayed=false;playedShots.clear();visitedCells.clear();visitedPoints.length=0;officeThreatSpawned=false;choice=undefined;choiceTarget=null;documentOpen=false;world.setMemoryMode(false);player.reset(world.spawn);audio?.setMood(next);if(world.enemy){world.enemy.position.set(12,0,-10);world.enemy.visible=false;}}
 function startCinema(shots:CinematicShot[],done:()=>void){for(const shot of shots)playedShots.add(shot.id);timeline.start(shots);afterCinema=done;setPhase('cinematic');if(!timeline.active)finishCinema();}
 function finishCinema(){if(awakePending){wake();return;}timeline.skip();ui.subtitle(null);lastSubtitle='';const done=afterCinema;afterCinema=()=>{};done();}
 function enterChapter(id:number,withWake=id===1){const next=CHAPTERS.find(c=>c.id===id);if(!next||id>save.unlocked){ui.toast('Chapter data is unavailable.');return;}save.chapter=id;checkpoint=structuredClone(save);saveTime=0;persist();changeWorld(next);if(withWake){awakePending=true;awakeTime=0;timeline.skip();setPhase('cinematic');ui.subtitle(null);}else{awakePending=false;startCinema(introWithBranches(next),()=>{setPhase('playing');recording.start(canvas,next.id);});}}
 function contextualShot(id:string,lines:CinematicShot['lines'],event:CinematicEvent):CinematicShot{const source=chapter?.cinematics.intro[0];const from=player.camera.position.toArray() as Vec3;player.camera.getWorldDirection(gaze);return {id,event,duration:lines.reduce((sum,line)=>sum+(line.duration??3.5),0),from:source?.from??from,to:source?.to??from,lookAt:source?.lookAt??player.camera.position.clone().addScaledVector(gaze,8).toArray() as Vec3,lines,hideHUD:true};}
 function introWithBranches(next:ChapterDefinition){const shots=next.cinematics.intro.length?[...next.cinematics.intro]:neutralOpening(next);if(next.id>=9&&save.branches.machine)shots.push(contextualShot(`c${next.id}-machine-${save.branches.machine}`,MACHINE_BRANCH_DIALOGUE[save.branches.machine],'establish'));if(next.id===12&&save.branches.first)shots.push(contextualShot(`c12-first-${save.branches.first}`,FIRST_BRANCH_DIALOGUE[save.branches.first],'white-room'));return shots;}
 function wake(){if(!canWake(phase,awakePending))return;awakePending=false;resumeAudio();startCinema(chapter!.cinematics.intro,()=>{setPhase('playing');recording.start(canvas,chapter!.id);});}
 function resume(){documentOpen=false;choice=undefined;choiceTarget=null;setPhase(previousPhase==='cinematic'?'cinematic':'playing');}
 function pause(){if(['playing','cinematic','choice'].includes(phase)){previousPhase=phase==='choice'?'playing':phase;setPhase('paused');}}
 function journal(){if(phase==='journal'){resume();return;}if(phase==='playing'){previousPhase='playing';setPhase('journal');}}
 function toggleMemory(){if(phase!=='playing')return;memory=!memory;mechanics.state.mirror=memory;world.setMemoryMode(memory);cue('memory');}
 function jump(){if(awakePending){wake();return;}if(phase==='playing')player.jump();}
 function climb(){if(phase==='playing'){if(player.climb(world,mechanics.gravity,memory))cue('success');else ui.toast('Move beside a low climbable ledge, then press E. Space jumps.');}}
 function toggleGravity(){if(phase!=='playing'||chapter?.id!==7||!mechanics.state.completedSteps.includes('temple-gravity'))return;mechanics.state.gravity=!mechanics.state.gravity;cue('memory');}
 function targetEnabled(target:WorldTarget){if(target.definition.kind==='document')return !target.definition.memoryOnly||memory;if(target.definition.kind==='exit'||target.id==='exit')return mechanics.complete&&chapter?.id!==12;return target.id===mechanics.current?.id&&(!target.definition.memoryOnly||memory);}
 function nearest():WorldTarget|null{
  player.camera.getWorldDirection(gaze);let best:WorldTarget|null=null,bestDistance=3.5;
  for(const target of world.targets){if(!targetEnabled(target))continue;target.object.getWorldPosition(targetPosition);const delta=targetPosition.clone().sub(player.camera.position),distance=delta.length();if(distance>.01&&distance<=bestDistance&&delta.clone().normalize().dot(gaze)>.52){ray.set(player.camera.position,delta.normalize());const blocked=world.colliders.some(box=>{if(box.max.y<=player.feetY+.15)return false;const hit=ray.ray.intersectBox(box,new THREE.Vector3());return !!hit&&hit.distanceTo(player.camera.position)<distance-.55;});if(!blocked){best=target;bestDistance=distance;}}}return best;
 }
 function mechanicContext(){const focus=nearest();return {memory,crouching:player.crouching,documents:save.collected.length,flashlight,feetY:player.feetY,grounded:player.grounded,position:[player.camera.position.x,player.feetY,player.camera.position.z] as Vec3,near:!!focus&&focus.id===mechanics.current?.id,looking:!!focus&&focus.id===mechanics.current?.id,loop:mechanics.state.loop};}
 function choiceOptions(target:WorldTarget){const options=mechanics.options(target.id);const committed=target.id==='machine-decision'?save.branches.machine:target.id==='control-decision'?save.branches.first:null;return committed?options.filter(o=>o.id===committed):options;}
 function choiceText(){const step=mechanics.current?.id;const timing=['park-wheel','machine-control'].includes(step??'')?` Timing: ${mechanics.green?'GREEN':'WAIT'}.`:'';const hold=['house-album','machine-cooling','park-ride'].includes(step??'')?` Hold: ${(step==='park-ride'?mechanics.state.rideTime:mechanics.state.gazeTime).toFixed(1)}s.`:'';if(step==='control-records')return `Your recovered evidence: ${CHAPTERS.flatMap(c=>c.documents).filter(d=>save.collected.includes(d.id)).map(d=>d.title).join(' · ')||'No optional records recovered; compare the visible system records.'}`;return (chapter?.hint??'')+timing+hold;}
 function interact(){
  if(awakePending){wake();return;}if(phase!=='playing')return;if((chapter?.id===7&&mechanics.progress>=1||chapter?.id===3&&mechanics.progress>=4)&&player.climb(world,mechanics.gravity,memory)){cue('success');return;}const target=nearest();if(!target){if(chapter?.id===7||chapter?.id===3){climb();return;}ui.toast('Move closer and face the object.');return;}
  cue('interact');const doc=chapter?.documents.find(d=>d.id===target.id||d.id===target.definition.data?.documentId);
  if(doc){if(!save.collected.includes(doc.id)){save.collected.push(doc.id);checkpoint.collected=[...save.collected];if(doc.secret){save.flags.truth++;checkpoint.flags.truth=save.flags.truth;}persist();}previousPhase='playing';documentOpen=true;setPhase('journal');ui.showDocument(doc);return;}
  if(target.id==='exit'||target.definition.kind==='exit'){if(!mechanics.complete)return;transition();return;}
  choiceTarget=target;choice={title:target.definition.label,text:choiceText(),options:choiceOptions(target)};setPhase('choice');
 }
 function stepCinema(id:string,extra:CinematicShot[]=[]){
  const scheduled=scheduleActionShots(chapter!,id,playedShots);scheduled.push(...extra);if(scheduled.length)startCinema(scheduled,()=>setPhase('playing'));
 }
 function choose(id:string){if(phase!=='choice'||!choiceTarget)return;const actual=nearest();if(!actual||actual.id!==choiceTarget.id){choice=undefined;setPhase('playing');ui.toast('Return to the object.');return;}const targetId=choiceTarget.id;
  const committed=targetId==='machine-decision'?save.branches.machine:targetId==='control-decision'?save.branches.first:null;if(committed&&id!==committed){ui.toast('This run already committed that decision.');return;}
  const result=mechanics.act(targetId,id,mechanicContext());choice=undefined;choiceTarget=null;setPhase('playing');ui.toast(result.message);cue(result.ok?'success':'error');
  if(!result.ok)return;save.choices[`c${chapter!.id}:${targetId}`]=id;
  if(targetId==='machine-decision'||targetId==='control-decision'){save=commitChoice(save,chapter!.id,id);checkpoint.branches=structuredClone(save.branches);checkpoint.choices={...checkpoint.choices,...(targetId==='machine-decision'?{'machine-8':id}:{'first-11':id})};persist();}
  if(targetId==='final-choice'){beginEnding(mechanics.ending);return;}const extra=targetId==='machine-decision'&&save.branches.machine?[contextualShot('machine-choice-line',MACHINE_BRANCH_DIALOGUE[save.branches.machine],'machine-overload')]:targetId==='control-decision'&&save.branches.first?[contextualShot('first-choice-line',FIRST_BRANCH_DIALOGUE[save.branches.first],'first-reveal')]:[];stepCinema(targetId,extra);
 }
 function transition(){if(!chapter||!mechanics.complete)return;const id=chapter.id;startCinema(outroShots(chapter,playedShots),()=>{save=completeChapter(save,id);persist();enterChapter(Math.min(12,id+1),false);});}
 function beginEnding(value:EndingChoice){recording.stop();save=recordEnding(save,value);checkpoint=structuredClone(save);saveTime=0;ending=resolveEnding(save,value);persist();cue(value==='erase'?'door':value==='sacrifice'?'memory':'danger');awakePending=false;startCinema(ENDING_CINEMATICS[value].map(shot=>({...shot,lines:shot.lines.length?shot.lines:ENDING_DIALOGUE[value]})),()=>{if(value==='loop'){const city=CHAPTERS[0];changeWorld(city);startCinema(city.cinematics.intro,startCredits);}else startCredits();});}
 function startCredits(){creditsTime=0;setPhase('credits');}
 function startPostcredit(){recording.stop();changeWorld(CHAPTERS[11]);postTime=0;setPhase('postcredit');}
 function continueLoop(){if(phase!=='ending'||save.lastEnding!=='loop')return;save=restartLoop(save);ending=undefined;persist();enterChapter(1,true);}
 ui=createUI(container,{
  onStart(){resumeAudio();recording.dispose();recording=new GameplayRecording();save=newSave();ending=undefined;persist();enterChapter(1,true);},
  onContinue(){resumeAudio();const loaded=readSave();if(!loaded){ui.toast('No valid V2 checkpoint exists. V1 saves remain untouched.');return;}save=loaded;ending=undefined;if(save.lastEnding){ending=resolveEnding(save,save.lastEnding);startPostcredit();}else enterChapter(save.chapter,save.chapter===1);},
  onResume:resume,onRestartChapter(){save=structuredClone(checkpoint);persist();enterChapter(save.chapter,save.chapter===1);},onMenu(){awakePending=false;timeline.skip();ui.subtitle(null);changeWorld(null);setPhase('menu');ending=undefined;},onInteract:interact,onToggleMemory:toggleMemory,onChoice:choose,
  onSettings(next){settings=settingsValue(next);player.setSettings(settings);audio?.setVolume(settings.volume);try{localStorage.setItem('tfd-settings',JSON.stringify(settings));}catch{}},onJournal:journal,onSkipCinematic(){if(phase==='cinematic')finishCinema();},onSkipCredits(){if(phase==='credits')startPostcredit();},onContinueLoop:continueLoop,onJump:jump,onClimb:climb,onToggleGravity:toggleGravity,
 });
 function key(e:KeyboardEvent){if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return;if(e.repeat)return;
  if(awakePending&&['KeyE','KeyW','Space'].includes(e.code)){e.preventDefault();wake();return;}
  if(e.code==='Escape'){e.preventDefault();if(phase==='paused')resume();else if(phase==='choice'||phase==='journal'){previousPhase='playing';resume();}else pause();return;}
  if((e.code==='Space'||e.code==='Enter')&&phase==='credits'){e.preventDefault();startPostcredit();return;}
  if((e.code==='Space'||e.code==='Enter')&&phase==='cinematic'){e.preventDefault();finishCinema();return;}
  if((e.code==='Tab'||e.code==='KeyJ')&&['playing','journal'].includes(phase)){e.preventDefault();journal();return;}
  if(e.code==='KeyE')interact();else if(e.code==='KeyQ')toggleMemory();else if(e.code==='KeyF'&&phase==='playing')flashlight=!flashlight;else if(e.code==='KeyG')toggleGravity();
 }
 window.addEventListener('keydown',key);const resize=()=>{renderer.setSize(innerWidth,innerHeight);player.camera.aspect=innerWidth/innerHeight;player.camera.updateProjectionMatrix();};window.addEventListener('resize',resize);
 const blur=()=>pause();window.addEventListener('blur',blur);
 function snapshot():UiSnapshot{
  const focused=nearest(),m=mechanics,local=m.state;let objective=chapter?.objective??'A mystery in twelve worlds.';
  if(chapter&&m.current){const delta=new THREE.Vector3(...m.current.position).sub(player.camera.position);delta.y=0;const angle=Math.atan2(-delta.x,-delta.z)-player.yaw,bearing=Math.atan2(Math.sin(angle),Math.cos(angle));objective+=` ${Math.round(delta.length())}m ${Math.abs(bearing)<.35?'ahead':Math.abs(bearing)>2.7?'behind':bearing>0?'left':'right'}.`;}
  const cinematic=awakePending?{event:'awake' as const,time:0,duration:2,progress:0}:timeline.state;
  const hideHUD=awakePending||chapter?.id===12||phase==='cinematic'||phase==='credits'||phase==='postcredit';
  const postStage=postTime<4?0:postTime<8?1:postTime<11?2:3;
  return {phase,chapter,save,settings,objective,prompt:focused?`E · ${focused.definition.label}`:'',hint:chapter?.hint,memory,flashlight,crouching:player.crouching,stamina:player.stamina,danger:threat,progress:m.progress,total:m.total,
   resource:local.escapeTime>0?{label:'Escape time',value:local.escapeTime/(chapter?.id===3?60:chapter?.id===6?75:70)}:chapter?.id===3?{label:`Water ${local.water.toFixed(2)} m`,value:local.water/2}:undefined,
   choice,ending,journal:CHAPTERS.flatMap(c=>c.documents).filter(d=>save.collected.includes(d.id)),canContinue:!!readSave(),hideHUD,chapterState:local,cinematic,awaitingWake:awakePending,
   controlsHint:awakePending?(awakeTime>=2?'Press E, W or Space to stand up':undefined):playTime>8&&phase==='playing'?'WASD move · drag look · E interact/climb · Space jump · Q lens · G gravity':undefined,
   credits:phase==='credits'?{elapsed:creditsTime,duration:20,lines:['THE TWELVE FINAL DOORS','A procedural playable — 0.2.0','Twelve worlds. One responsibility.','Thank you for playing.']}:undefined,
   postcredit:phase==='postcredit'?{stage:postStage,message:postStage===0?'':postStage===1?POST_CREDIT_DIALOGUE[0].text:postStage===2?POST_CREDIT_DIALOGUE[1].text:'THE END',videoUrl:recording.url,fallback:'Gameplay recording unavailable — reconstructed local scene'}:undefined};
 }
 function threatActive(){if(!chapter)return false;return chapter.id===2?mechanics.progress>=4:chapter.id===4?mechanics.state.loop>0&&officeThreatSpawned:chapter.id===5?mechanics.progress>=1:chapter.id===6?mechanics.progress>=3:chapter.id===9?mechanics.progress>=1:false;}
 function updateAI(dt:number){
  if(!chapter||!world.enemy)return;const enemy=world.enemy;
  if(chapter.id===4&&mechanics.state.loop>0&&!officeThreatSpawned){const spawn=visitedPoints.find(p=>p.distanceTo(player.camera.position)>8&&p.distanceTo(player.camera.position)<18);if(spawn){enemy.position.set(spawn.x,0,spawn.z);officeThreatSpawned=true;ui.toast('Footsteps return from a corridor you have already crossed.');}}
  const active=threatActive(),visited=chapter.id!==4||visitedCells.has(cell(enemy.position.x,enemy.position.z));
  if(!active||!visited){enemy.visible=false;threat=0;return;}
  player.camera.getWorldDirection(gaze);const eye=enemy.position.clone().add(new THREE.Vector3(0,1.5,0)),delta=eye.clone().sub(player.camera.position);ray.set(player.camera.position,delta.clone().normalize());
  const los=!world.colliders.some(box=>{const hit=ray.ray.intersectBox(box,new THREE.Vector3());return !!hit&&hit.distanceTo(player.camera.position)<delta.length()-.4&&box.max.y>.4;});const old=enemy.position.clone();
  const state=stepThreat(enemy.position,player.camera.position,gaze,dt,[2,4,5].includes(chapter.id),mechanics.progress>=1,player.crouching,worldTime,{lineOfSight:los,flashlight,moving:player.moving,sprinting:player.moving&&(player.keys.has('ShiftLeft')||player.keys.has('ShiftRight')),visited,enabled:active});
  if(chapter.id===4&&!visitedCells.has(cell(enemy.position.x,enemy.position.z)))enemy.position.copy(old);
  enemy.visible=state.visible;threat=state.danger;enemy.lookAt(player.camera.position.x,enemy.position.y,player.camera.position.z);if(state.dead){setPhase('dead');cue('danger');}
 }
 function frame(now:number){
  if(disposed)return;const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;uiTime+=dt;const playing=phase==='playing',ticking=playing||phase==='choice',worldTick=!['paused','journal','dead','ending'].includes(phase);
  if(worldTick)worldTime+=dt;if(awakePending)awakeTime+=worldTick?dt:0;if(ticking){playTime+=dt;save.playtime+=dt;saveTime+=dt;}
  if(phase==='cinematic'&&!awakePending&&timeline.active){timeline.tick(dt);if(!timeline.active)finishCinema();}
  if(phase==='credits'){creditsTime+=dt;if(creditsTime>=20)startPostcredit();}if(phase==='postcredit'){postTime+=dt;if(postTime>=12)setPhase('ending');}
  const line=phase==='cinematic'&&!awakePending?timeline.line:null;const lineKey=line?line.speaker+'|'+line.text:'';if(lineKey!==lastSubtitle){lastSubtitle=lineKey;ui.subtitle(line);}
  const m=mechanics,local=m.state;local.mirror=memory;
  if(ticking){m.tick(dt,mechanicContext());if(m.dead){setPhase('dead');ui.toast('The escape route was lost. Retry the chapter checkpoint.');}}
  const cinema=awakePending?{event:'awake' as const,time:0,duration:2,progress:0}:phase==='postcredit'?{event:(postTime>=11?'postcredit-off':'postcredit') as CinematicEvent,time:postTime,duration:12,progress:postTime/12}:phase==='cinematic'||phase==='paused'&&previousPhase==='cinematic'?timeline.state??null:null;
  if(world.enemy)enemyBefore.copy(world.enemy.position);
  const context={time:worldTime,memory,progress:m.progress,gravity:local.gravity,threat:threatActive()?Math.max(.25,threat):0,water:local.water,player:player.camera.position.toArray() as Vec3,gaze:player.camera.getWorldDirection(gaze).toArray() as Vec3,state:local,cinematic:cinema,reducedMotion:settings.reducedMotion,ending:ending?.id??null,postcredit:phase==='postcredit'?Math.floor(postTime/4):-1,videoUrl:recording.url};
  world.update(worldTick?dt:0,context);if(world.enemy){world.enemy.position.copy(enemyBefore);if(!threatActive())world.enemy.visible=false;}
  for(const target of world.targets){if(target.definition.kind!=='document')target.object.visible=targetEnabled(target);else if(target.definition.memoryOnly)target.object.visible=memory;}
  if(playing){visitedCells.add(cell(player.camera.position.x,player.camera.position.z));if(!visitedPoints.length||visitedPoints.at(-1)!.distanceTo(player.camera.position)>1.5)visitedPoints.push(player.camera.position.clone());}
  const oldZ=player.camera.position.z;player.enabled=playing;player.update(dt,world,local.gravity,memory);local.deaths=player.falls;
  if(playing&&chapter?.id===4&&m.progress>=1&&m.progress<=3&&local.loop<m.progress&&oldZ>=0&&player.camera.position.z<0){local.loop=m.progress;player.camera.position.z=10;ui.toast('The corridor returns. A detail has changed.');}
  if(playing&&chapter?.id===1&&(Math.abs(player.camera.position.x)>21.5||player.camera.position.z>21.5)){player.camera.position.set(0,player.camera.position.y,8);ui.toast('The road bends back toward the tower. The same fountain, the same stopped minute.');}
  if(playing)updateAI(dt);
  if(playing&&chapter?.id===10&&local.escapeTime>0&&player.camera.position.z>22-(70-local.escapeTime)*.65){setPhase('dead');cue('danger');}
  if(phase==='choice'&&choice&&choiceTarget){choice.text=choiceText();choice.options=choiceOptions(choiceTarget);}
  if(torch.parent!==world.scene){world.scene.add(torch);world.scene.add(torch.target);}player.camera.getWorldDirection(gaze);torch.position.copy(player.camera.position);torch.target.position.copy(player.camera.position).addScaledVector(gaze,12);torch.visible=flashlight&&chapter?.id!==12&&phase!=='postcredit';
  renderer.toneMappingExposure=settings.brightness*(memory?1.22:1);let renderCamera:THREE.Camera=player.camera;
  if(awakePending){timeline.camera.aspect=innerWidth/innerHeight;timeline.camera.position.set(0,.18,18);timeline.camera.lookAt(0,.2,4);timeline.camera.updateProjectionMatrix();renderCamera=timeline.camera;}
  else if(phase==='cinematic'&&timeline.active)renderCamera=timeline.sample(world,settings.reducedMotion,innerWidth/innerHeight);
  else if(phase==='postcredit'){const camera=world.getCinematicCamera?.('postcredit',postTime);timeline.camera.aspect=innerWidth/innerHeight;timeline.camera.position.set(...(camera?.position??[0,1.3,3]));timeline.camera.lookAt(...(camera?.target??[0,1,-2]));timeline.camera.updateProjectionMatrix();renderCamera=timeline.camera;}
  if(phase==='paused'&&previousPhase==='cinematic')renderCamera=timeline.camera;
  try{audio?.setVolume(shouldSilenceWhite(chapter?.id,ending?.id)?0:settings.volume);audio?.setCinematic?.(cinema?.event??null,cinema?.time??0);audio?.update(worldTick?dt:0,threat,player.moving&&playing);}catch{}
  if(awakePending){renderer.setClearColor(0x000000);renderer.clear(true,true,true);}else renderer.render(world.scene,renderCamera);
  if(uiTime>.08){uiTime=0;ui.update(snapshot());}
  if(saveTime>=30){saveTime=0;checkpoint.playtime=save.playtime;writeSave(checkpoint);}
  requestAnimationFrame(frame);
 }
 player.reset(world.spawn);ui.update(snapshot());requestAnimationFrame(frame);
 return ()=>{disposed=true;recording.dispose();window.removeEventListener('keydown',key);window.removeEventListener('resize',resize);window.removeEventListener('blur',blur);player.dispose();world.dispose();audio?.dispose();ui.destroy();torch.dispose();renderer.dispose();canvas.remove();};
}
const app=document.querySelector<HTMLElement>('#app');if(app)try{startGame(app);}catch(error){console.error('Game startup failed',error);const p=document.createElement('p');p.textContent='Unable to initialize the 3D renderer. Update your graphics driver and restart. '+String(error);Object.assign(p.style,{color:'white',background:'#10171c',padding:'2rem',fontFamily:'sans-serif'});app.append(p);}











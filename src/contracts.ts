import type * as THREE from 'three';
export type Vec3=[number,number,number];
export type Theme='city'|'station'|'house'|'office'|'park'|'lab'|'temple'|'machine'|'mirrors'|'apocalypse'|'control'|'white';
export type Mechanic='awakening'|'fuses'|'water'|'loop'|'attractions'|'clones'|'platforms'|'systems'|'reflection'|'collapse'|'creator'|'final';
export type Phase='menu'|'hub'|'playing'|'cinematic'|'paused'|'journal'|'choice'|'dead'|'ending'|'credits'|'postcredit';
export type EndingChoice='erase'|'sacrifice'|'loop';
export type MachineChoice='shutdown'|'restart'|'deeper';
export type FirstChoice='trust'|'reject'|'control';
export interface DialogueLine{speaker:string;text:string;duration?:number}
export interface StoryDocument{id:string;title:string;text:string;position?:Vec3;secret?:boolean}
export interface InteractionDef{id:string;label:string;kind:string;position:Vec3;memoryOnly?:boolean;data?:Record<string,string|number|boolean>}
export interface ChapterStep{id:string;position:Vec3;action:string;optional?:boolean}
export interface ChapterLayout{id:number;theme:Theme;mechanic:Mechanic;steps:ChapterStep[]}
const s=(id:string,x:number,z:number,action:string,y=1.2):ChapterStep=>({id,position:[x,y,z],action});
export const V2_LAYOUT:ChapterLayout[]=[
{id:1,theme:'city',mechanic:'awakening',steps:[s('city-phone',-8,11,'read'),s('city-tower',0,-7,'enter'),s('city-corridor',0,-18,'walk')]},
{id:2,theme:'station',mechanic:'fuses',steps:[s('fuse-a',-10,10,'take'),s('fuse-b',10,5,'take'),s('fuse-c',-8,-5,'take'),s('station-power',8,-10,'install'),s('station-rail',-7,-17,'switch'),s('station-tunnel',0,-22,'open')]},
{id:3,theme:'house',mechanic:'water',steps:[s('house-album',-8,11,'gaze'),s('water-low',8,7,'lower'),s('basement-key',-8,-2,'take'),s('water-high',8,-6,'raise'),s('floating-raft',-7,-13,'cross',3.2),s('house-escape',0,-22,'escape')]},
{id:4,theme:'office',mechanic:'loop',steps:[s('office-login',-8,11,'login'),s('loop-chair',0,-4,'chair'),s('loop-picture',0,-4,'picture'),s('loop-worker',0,-4,'worker'),s('office-director',0,-19,'enter')]},
{id:5,theme:'park',mechanic:'attractions',steps:[s('park-wheel',-10,9,'stop'),s('park-mirror',9,0,'reflection'),s('park-ride',-8,-10,'ride'),s('park-theater',0,-21,'watch')]},
{id:6,theme:'lab',mechanic:'clones',steps:[s('lab-record',-8,11,'read'),s('pod-twelve',9,0,'inspect'),s('lab-breaker',-8,-10,'release'),s('lab-terminal',0,-21,'terminate')]},
{id:7,theme:'temple',mechanic:'platforms',steps:[s('temple-block',-5,12,'push'),s('bell-one',-5,6,'take',2.2),s('temple-gravity',-3,5,'invert',2.2),s('bell-two',9,-5,'take',4.2),s('bell-three',1,-13,'take',5.2),s('temple-guardian',-7,-17,'twelve',5.2),s('temple-bell',0,-22,'ring',5.2)]},
{id:8,theme:'machine',mechanic:'systems',steps:[s('machine-energy',-10,10,'101'),s('machine-cooling',9,2,'cool'),s('machine-control',-8,-8,'sync'),s('machine-decision',0,-20,'branch')]},
{id:9,theme:'mirrors',mechanic:'reflection',steps:[s('mirror-clue',-9,10,'inspect'),s('mirror-path',8,1,'cross'),s('mirror-shards',-8,-10,'dodge'),s('mirror-bed',0,-21,'look')]},
{id:10,theme:'apocalypse',mechanic:'collapse',steps:[s('apocalypse-record',-8,11,'read'),s('apocalypse-switch',9,2,'activate'),s('apocalypse-run',-8,-10,'escape'),s('apocalypse-roof',0,-22,'witness')]},
{id:11,theme:'control',mechanic:'creator',steps:[s('control-records',-9,10,'review'),s('control-first',9,-2,'reveal'),s('control-decision',-8,-12,'branch'),s('control-door',0,-22,'open')]},
{id:12,theme:'white',mechanic:'final',steps:[s('final-chair',0,-5,'listen'),s('final-choice',0,-5,'ending')]},
];
export function getExitPosition(chapterId:number):Vec3{return [0,chapterId===7?5.5:1.5,-22];}
export const EXIT_POSITION:Vec3=getExitPosition(1);
export const CITY_EVIDENCE=[{id:'c01-doc-1',position:[-14,1.2,4] as Vec3},{id:'c01-doc-2',position:[13,1.2,-4] as Vec3}];
export type CinematicEvent='establish'|'awake'|'phone'|'tower-lights'|'tower-corridor'|'roof-double'|'train-power'|'passenger-turn'|'ghost-train'|'train-mask'|'album-memory'|'house-collapse'|'child-accuse'|'office-loop'|'empty-chair'|'mascot-wave'|'park-theater'|'pods-awaken'|'pods-open'|'temple-bell'|'machine-overload'|'mirror-shatter'|'apocalypse-wave'|'first-reveal'|'white-room'|'erase'|'sacrifice'|'loop'|'postcredit'|'postcredit-off';
export interface CinematicShot{id:string;event:CinematicEvent;duration:number;from:Vec3;to:Vec3;lookAt:Vec3;lines:DialogueLine[];hideHUD?:boolean}
export interface ChapterDefinition{
id:number;roman:string;title:string;subtitle:string;theme:Theme;mechanic:Mechanic;emotion:string;objective:string;hint:string;secret:string;cliffhanger:string;color:string;fog:string;
intro:DialogueLine[];midpoint:DialogueLine[];outro:DialogueLine[];documents:StoryDocument[];interactables:InteractionDef[];steps:ChapterStep[];cinematics:{intro:CinematicShot[];midpoint:CinematicShot[];outro:CinematicShot[]};
}
export interface ChapterLocalState{step:number;completedSteps:string[];inventory:string[];water:number;gravity:boolean;mirror:boolean;loop:number;blockMoved:boolean;systems:[boolean,boolean,boolean];escapeTime:number;rideTime:number;gazeTime:number;deaths:number;machine:MachineChoice|null;first:FirstChoice|null}
export interface RunHistory{run:number;ending:EndingChoice;machine:MachineChoice|null;first:FirstChoice|null}
export interface SaveData{version:2;unlocked:number;chapter:number;completed:number[];collected:string[];flags:{truth:number;compassion:number;defiance:number};choices:Record<string,string>;playtime:number;run:number;history:RunHistory[];branches:{machine:MachineChoice|null;first:FirstChoice|null};lastEnding?:EndingChoice}
export interface EndingResult{id:EndingChoice;title:string;text:string}
export interface Settings{volume:number;brightness:number;sensitivity:number;reducedMotion:boolean}
export interface ChoiceOption{id:string;label:string;description?:string}
export interface CinematicState{event:CinematicEvent;time:number;duration:number;progress:number}
export interface SurfaceDefinition{id:string;minX:number;maxX:number;minZ:number;maxZ:number;height:number;climbable?:boolean;active?:boolean;mode?:'always'|'gravity'|'mirror'|'water'|'block'}
export interface UiSnapshot{phase:Phase;chapter:ChapterDefinition|null;save:SaveData;settings:Settings;objective:string;prompt:string;hint?:string;memory:boolean;flashlight:boolean;crouching:boolean;stamina:number;danger:number;progress:number;total:number;resource?:{label:string;value:number};choice?:{title:string;text:string;options:ChoiceOption[]};ending?:EndingResult;journal:StoryDocument[];canContinue:boolean;hideHUD:boolean;chapterState:ChapterLocalState;cinematic?:CinematicState;controlsHint?:string;awaitingWake?:boolean;credits?:{elapsed:number;duration:number;lines:string[]};postcredit?:{stage:number;message:string;videoUrl?:string;fallback:string}}
export interface UiCallbacks{onStart():void;onContinue():void;onResume():void;onRestartChapter():void;onMenu():void;onInteract():void;onToggleMemory():void;onChoice(id:string):void;onSettings(settings:Settings):void;onJournal():void;onSkipCinematic():void;onSkipCredits():void;onContinueLoop():void;onJump():void;onClimb():void;onToggleGravity():void}
export interface GameUI{update(snapshot:UiSnapshot):void;subtitle(line:DialogueLine|null):void;toast(text:string):void;showDocument(document:StoryDocument):void;destroy():void}
export interface WorldTarget{id:string;object:THREE.Object3D;definition:InteractionDef}
export interface WorldContext{time:number;memory:boolean;progress:number;gravity:boolean;threat:number;water:number;player:Vec3;gaze:Vec3;state:ChapterLocalState;cinematic:CinematicState|null;reducedMotion:boolean;ending:EndingChoice|null;postcredit:number;videoUrl?:string}
export interface GameWorld{scene:THREE.Scene;spawn:Vec3;bounds:{minX:number;maxX:number;minZ:number;maxZ:number};targets:WorldTarget[];colliders:THREE.Box3[];surfaces:SurfaceDefinition[];enemy:THREE.Group|null;update(dt:number,context:WorldContext):void;setMemoryMode(enabled:boolean):void;dispose():void;getCinematicCamera?(event:CinematicEvent,time:number):{position:Vec3;target:Vec3;fov?:number}|null}
export interface GameAudio{resume():Promise<void>;setVolume(value:number):void;setMood(chapter:ChapterDefinition|null):void;setCinematic?(event:CinematicEvent|null,time:number):void;update(dt:number,threat:number,moving:boolean):void;cue(kind:'interact'|'success'|'error'|'memory'|'door'|'danger'|'step'):void;dispose():void}





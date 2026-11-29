import {V2_LAYOUT} from '../contracts';
import type {ChapterLocalState,ChoiceOption,EndingChoice,Mechanic,SaveData} from '../contracts';
export interface MechanicContext{memory:boolean;crouching:boolean;documents:number;flashlight:boolean;feetY?:number;grounded?:boolean;near?:boolean;looking?:boolean;loop?:number;position?:[number,number,number]}
export interface ActionResult{ok:boolean;message:string}
export function newChapterState(save?:SaveData):ChapterLocalState{return {step:0,completedSteps:[],inventory:[],water:.55,gravity:false,mirror:false,loop:0,blockMoved:false,systems:[false,false,false],escapeTime:0,rideTime:0,gazeTime:0,deaths:0,machine:save?.branches.machine??null,first:save?.branches.first??null};}
const opts=(...pairs:string[][]):ChoiceOption[]=>pairs.map(([id,label])=>({id,label}));
export class Mechanics{
 readonly layout;readonly state:ChapterLocalState;elapsed=0;dead=false;ending:EndingChoice='erase';truth=0;compassion=0;defiance=0;
 constructor(readonly kind:Mechanic,save?:SaveData){const layout=V2_LAYOUT.find(l=>l.mechanic===kind);if(!layout)throw Error(`Unknown V2 mechanic ${kind}`);this.layout=layout;this.state=newChapterState(save);}
 get progress(){return this.state.step;}get total(){return this.layout.steps.length;}get complete(){return this.progress>=this.total;}get current(){return this.layout.steps[this.progress];}
 get gravity(){return this.state.gravity;}get resource(){return this.state.escapeTime;}get green(){return this.elapsed%4<1.5;}
 tick(dt:number,ctx:MechanicContext){if(this.dead)return;this.elapsed+=dt;this.state.mirror=ctx.memory;
  if(ctx.near&&ctx.looking){this.state.gazeTime+=dt;this.state.rideTime+=dt;}else {this.state.gazeTime=0;this.state.rideTime=0;}
  if(this.state.escapeTime>0&&!this.complete){this.state.escapeTime=Math.max(0,this.state.escapeTime-dt);if(this.state.escapeTime===0)this.dead=true;}
 }
 options(target:string|number):ChoiceOption[]{const step=typeof target==='number'?this.layout.steps[target-1]:this.layout.steps.find(s=>s.id===target);if(!step)return [];
  if(step.id==='machine-decision')return opts(['shutdown','Shut the machine down'],['restart','Restart the machine'],['deeper','Continue deeper']);
  if(step.id==='control-decision')return opts(['trust','Trust The First'],['reject','Reject The First'],['control','Take control yourself']);
  if(step.id==='final-choice')return opts(['erase','A — Erase the system'],['sacrifice','B — Take his place'],['loop','C — Refuse: begin the loop']);
  if(step.id.startsWith('loop-'))return opts(['chair','The chair is missing'],['picture','The picture is reversed'],['worker','An employee has appeared']);
  if(step.id==='machine-energy')return opts(['101','Route power 1–0–1'],['111','Route power 1–1–1'],['010','Route power 0–1–0']);
  if(step.id==='temple-guardian')return opts(['twelve','Twelve archived deaths'],['one','One death'],['none','None']);
  return opts([step.action,step.action==='take'?'Take the object':step.action==='gaze'?'Hold your gaze, then enter the memory':step.action==='stop'?'Stop the wheel in the lit sector':step.action==='ride'?'Stay with the ride for six seconds':step.action==='sync'?'Synchronize during the green pulse':step.action==='cool'?'Hold the coolant lever for three seconds':step.id==='temple-block'?'Push the stone into the gap':step.id==='temple-gravity'?'Invert gravity and raise the bridges':step.action==='listen'?'Listen to The First':step.id.replaceAll('-',' ')+' — '+step.action]);
 }
 act(target:string|number,choice:string,ctx:MechanicContext):ActionResult{
  const fail=(message:string)=>({ok:false,message});const step=this.current;const id=typeof target==='number'?this.layout.steps[target-1]?.id:target;
  if(this.dead)return fail('Return to the checkpoint.');if(!step||id!==step.id)return fail('Follow the current objective. Earlier actions cannot be repeated for rewards.');
  if(!this.options(id).some(o=>o.id===choice))return fail('Choose an available action.');
  if(ctx.near===false)return fail('Move close to the actual object.');
  if(id==='house-album'&&this.state.gazeTime<3)return fail('Keep the album in sight for three seconds.');
  if(id==='basement-key'&&this.state.water>.3)return fail('Lower the water before entering the basement.');
  if(id==='floating-raft'&&((ctx.feetY??0)<1.5||!ctx.grounded))return fail('Raise the water, then jump or climb onto the floating crate.');
  if(id.startsWith('loop-')){const required=this.progress;if((ctx.loop??this.state.loop)<required)return fail('Walk through the loop gate and inspect what changed.');if(choice!==step.action)return fail('That detail has not changed in this loop. Look again.');}
  if(['park-wheel','machine-control'].includes(id)&&!this.green)return fail('Wait for the lit timing window.');
  if(['park-mirror','mirror-path'].includes(id)&&!ctx.memory)return fail('Use Q to reveal the reflected route, then cross it.');
  if(id==='mirror-path'&&(!ctx.grounded||!ctx.position||ctx.position[0]<4||ctx.position[0]>12||ctx.position[2]<-3||ctx.position[2]>4||Math.abs(ctx.feetY??-99)>.2))return fail('Step onto the reflected bridge itself. Reaching it from the bank does not cross it.');
  if(id==='park-ride'&&this.state.rideTime<6)return fail('Stay close to the moving ride for six seconds.');
  if(id==='machine-cooling'&&this.state.gazeTime<3)return fail('Keep the coolant lever held in sight for three seconds.');
  if(id==='machine-energy'&&choice!=='101')return fail('The power routing disagrees with the diagram: 1–0–1.');
  if(id==='mirror-shards'&&!ctx.crouching)return fail('Crouch beneath the scattering glass.');

  const height=id==='bell-one'?1:id==='bell-two'?3:['bell-three','temple-guardian','temple-bell'].includes(id)?4:null;
  if(height!==null&&((ctx.feetY??0)<height-.2||!ctx.grounded))return fail('Reach this island physically before taking its memory.');
  if(id==='temple-guardian'&&choice!=='twelve')return fail('Read the twelve archived death symbols. This is not your current death count.');
  if(id.startsWith('fuse-'))this.state.inventory.push(id);
  if(id==='station-power'&&this.state.inventory.filter(v=>v.startsWith('fuse-')).length!==3)return fail('Three fuses are required.');
  if(id==='water-low')this.state.water=.15;if(id==='water-high')this.state.water=2.0;
  if(id==='basement-key')this.state.inventory.push('basement-key');if(id==='temple-block')this.state.blockMoved=true;if(id==='temple-gravity')this.state.gravity=true;
  if(id.startsWith('bell-'))this.state.inventory.push(id);
  if(id==='floating-raft')this.state.escapeTime=60;if(id==='lab-breaker')this.state.escapeTime=75;if(id==='apocalypse-switch')this.state.escapeTime=70;
  if(id==='machine-energy')this.state.systems[0]=true;if(id==='machine-cooling')this.state.systems[1]=true;if(id==='machine-control')this.state.systems[2]=true;
  if(id==='machine-decision'){this.state.machine=choice as ChapterLocalState['machine'];this.state.escapeTime=0;}
  if(id==='control-decision')this.state.first=choice as ChapterLocalState['first'];if(id==='final-choice')this.ending=choice as EndingChoice;
  this.state.completedSteps.push(id);this.state.step++;this.state.gazeTime=0;this.state.rideTime=0;
  return {ok:true,message:this.complete?'The way forward is open.':`Completed ${this.progress}/${this.total}.`};
 }
}


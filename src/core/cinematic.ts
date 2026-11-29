import * as THREE from 'three';
import type {CinematicShot,CinematicState,GameWorld} from '../contracts';
export class CinematicTimeline{
 readonly camera=new THREE.PerspectiveCamera(67,1,.08,240);private shots:CinematicShot[]=[];index=0;time=0;
 start(shots:CinematicShot[]){this.shots=shots;this.index=0;this.time=0;}
 get shot(){return this.shots[this.index];}get active(){return !!this.shot;}
 get state():CinematicState|undefined{const s=this.shot;return s?{event:s.event,time:this.time,duration:s.duration,progress:Math.min(1,this.time/s.duration)}:undefined;}
 tick(dt:number){if(!this.active)return;this.time+=dt;while(this.shot&&this.time>=this.shot.duration){this.time-=this.shot.duration;this.index++;}}
 skip(){this.index=this.shots.length;this.time=0;}
 sample(world:GameWorld,reduced:boolean,aspect:number){const s=this.shot;if(!s)return this.camera;const override=world.getCinematicCamera?.(s.event,this.time);this.camera.aspect=aspect;this.camera.fov=override?.fov??67;
  if(override){this.camera.position.set(...override.position);this.camera.lookAt(...override.target);}else{const a=new THREE.Vector3(...s.from),b=new THREE.Vector3(...s.to);this.camera.position.copy(a.lerp(b,reduced?0:THREE.MathUtils.smoothstep(Math.min(1,this.time/s.duration),0,1)));this.camera.lookAt(...s.lookAt);}
  this.camera.updateProjectionMatrix();return this.camera;
 }
 get line(){const s=this.shot;if(!s?.lines.length)return null;const durations=s.lines.map(l=>l.duration??s.duration/s.lines.length);const total=durations.reduce((a,b)=>a+b,0);let t=this.time/s.duration*total;for(let i=0;i<s.lines.length;i++){if(t<durations[i])return s.lines[i];t-=durations[i];}return s.lines.at(-1)??null;}
}

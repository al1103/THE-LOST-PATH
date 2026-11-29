import {Vector3,MathUtils} from 'three';
export interface ThreatPerception{lineOfSight?:boolean;flashlight?:boolean;moving?:boolean;sprinting?:boolean;visited?:boolean;enabled?:boolean}
export function stepThreat(enemy:Vector3,player:Vector3,gaze:Vector3,dt:number,gazeOnly:boolean,alerted:boolean,crouching:boolean,time:number,perception:boolean|ThreatPerception=true){
 const sense:ThreatPerception=typeof perception==='boolean'?{lineOfSight:perception,flashlight:true,visited:true,enabled:true}:perception;
 const toward=player.clone().sub(enemy).setY(0),distance=toward.length(),active=sense.enabled!==false&&sense.visited!==false;
 const light=sense.flashlight!==false,los=sense.lineOfSight!==false;
 const watched=active&&los&&(light||distance<5)&&gaze.clone().setY(0).normalize().dot(toward.clone().negate().normalize())>.58;
 if(!active)return {watched:false,danger:0,dead:false,visible:false};
 const noise=sense.sprinting?1:sense.moving?(crouching?.08:.55):0;
 const notices=distance<(light?20:9)+noise*10&&(los||noise>.2);
 if(gazeOnly){if(!watched&&distance>.001){const speed=notices?2.5+noise*1.1:.35;enemy.addScaledVector(toward.normalize(),Math.min(distance,speed*dt));}}
 else if(alerted&&notices&&distance>.001)enemy.addScaledVector(toward.normalize(),Math.min(distance,(crouching?.4:1.45+noise)*dt));
 else{const waypoint=new Vector3(8*Math.cos(time*.21),0,-10+6*Math.sin(time*.21));enemy.addScaledVector(waypoint.sub(enemy).setY(0).normalize(),.65*dt);}
 return {watched,danger:MathUtils.clamp(1-distance/15,0,1),dead:distance<1.1,visible:distance<(light?24:14)};
}

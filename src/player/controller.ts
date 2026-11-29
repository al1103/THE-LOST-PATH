import * as THREE from 'three';
import type {GameWorld,Settings,SurfaceDefinition,Vec3} from '../contracts';
export class PlayerController{
 readonly camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.08,240);readonly keys=new Set<string>();
 enabled=false;moving=false;crouching=false;stamina=1;yaw=0;pitch=0;feetY=0;velocityY=0;grounded=true;falls=0;
 private dragging=false;private bob=0;private eyeHeight=1.7;private safe=new THREE.Vector3();
 constructor(private canvas:HTMLCanvasElement,private settings:Settings){this.camera.rotation.order='YXZ';window.addEventListener('keydown',this.down);window.addEventListener('keyup',this.up);window.addEventListener('blur',this.clear);canvas.addEventListener('pointerdown',this.pointerDown);window.addEventListener('pointerup',this.pointerUp);window.addEventListener('mousemove',this.look);}
 setSettings(settings:Settings){this.settings=settings;}
 private down=(e:KeyboardEvent)=>{if(!this.enabled)return;this.keys.add(e.code);if(e.code==='Space'){if(!e.repeat)this.jump();e.preventDefault();}if(e.code.startsWith('Arrow'))e.preventDefault();};
 private up=(e:KeyboardEvent)=>{this.keys.delete(e.code);};
 clear=()=>{this.keys.clear();this.dragging=false;this.moving=false;};
 private pointerDown=()=>{if(!this.enabled)return;this.dragging=true;try{const req=this.canvas.requestPointerLock();if(req)void req.catch(()=>{});}catch{}};
 private pointerUp=()=>{this.dragging=false;};
 private look=(e:MouseEvent)=>{if(!this.enabled||(!this.dragging&&document.pointerLockElement!==this.canvas))return;this.yaw-=e.movementX*.0022*this.settings.sensitivity;this.pitch=THREE.MathUtils.clamp(this.pitch-e.movementY*.0022*this.settings.sensitivity,-1.35,1.35);};
 reset(spawn:Vec3){this.camera.position.set(...spawn);this.feetY=spawn[1]-1.7;this.velocityY=0;this.grounded=true;this.falls=0;this.yaw=0;this.pitch=0;this.bob=0;this.eyeHeight=1.7;this.safe.set(spawn[0],this.feetY,spawn[2]);this.stamina=1;this.clear();this.camera.rotation.set(0,0,0);}
 jump(){if(!this.enabled||!this.grounded)return false;this.velocityY=6.5;this.grounded=false;return true;}
 private active(s:SurfaceDefinition,gravity:boolean,mirror:boolean){return s.active!==false&&(s.mode!=='gravity'||gravity)&&(s.mode!=='mirror'||mirror);}
 climb(world:GameWorld,gravity=false,mirror=false){
  if(!this.enabled)return false;const p=this.camera.position;
  const ledge=world.surfaces?.find(s=>s.climbable&&this.active(s,gravity,mirror)&&s.height>this.feetY+.15&&s.height<=this.feetY+1.3&&p.x>=s.minX-.8&&p.x<=s.maxX+.8&&p.z>=s.minZ-.8&&p.z<=s.maxZ+.8);
  if(!ledge)return false;p.x=THREE.MathUtils.clamp(p.x,ledge.minX+.18,ledge.maxX-.18);p.z=THREE.MathUtils.clamp(p.z,ledge.minZ+.18,ledge.maxZ-.18);this.feetY=ledge.height;this.velocityY=0;this.grounded=true;p.y=this.feetY+this.eyeHeight;this.safe.set(p.x,this.feetY,p.z);return true;
 }
 update(dt:number,world:GameWorld,gravity=false,mirror=false){
  if(!this.enabled){this.moving=false;return;}const p=this.camera.position,b=world.bounds;
  this.crouching=this.keys.has('KeyC')||this.keys.has('ControlLeft')||this.keys.has('ControlRight');
  let x=Number(this.keys.has('KeyD')||this.keys.has('ArrowRight'))-Number(this.keys.has('KeyA')||this.keys.has('ArrowLeft'));
  let z=Number(this.keys.has('KeyS')||this.keys.has('ArrowDown'))-Number(this.keys.has('KeyW')||this.keys.has('ArrowUp'));
  const requested=!!(x||z),sprint=requested&&!this.crouching&&(this.keys.has('ShiftLeft')||this.keys.has('ShiftRight'))&&this.stamina>.03;
  this.stamina=THREE.MathUtils.clamp(this.stamina+(sprint?-.17:.13)*dt,0,1);const speed=this.crouching?2.1:sprint?7.1:4.3;if(requested){const n=Math.hypot(x,z);x/=n;z/=n;}
  const dx=(x*Math.cos(this.yaw)+z*Math.sin(this.yaw))*speed*dt,dz=(z*Math.cos(this.yaw)-x*Math.sin(this.yaw))*speed*dt;
  const blocked=(px:number,pz:number)=>world.colliders.some(c=>c.max.y>this.feetY+.12&&c.min.y<this.feetY+(this.crouching?1:1.65)&&px>c.min.x-.32&&px<c.max.x+.32&&pz>c.min.z-.32&&pz<c.max.z+.32);
  const nx=THREE.MathUtils.clamp(p.x+dx,b.minX+.35,b.maxX-.35),nz=THREE.MathUtils.clamp(p.z+dz,b.minZ+.35,b.maxZ-.35),ox=p.x,oz=p.z;
  if(!blocked(nx,p.z))p.x=nx;if(!blocked(p.x,nz))p.z=nz;this.moving=Math.hypot(p.x-ox,p.z-oz)>.0001;
  const surfaces=(world.surfaces??[]).filter(s=>this.active(s,gravity,mirror)&&p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ);
  const oldFeet=this.feetY;this.velocityY-=18*dt;let nextFeet=this.feetY+this.velocityY*dt;
  const support=surfaces.filter(s=>s.height<=oldFeet+.08&&s.height>=nextFeet-.02).sort((a,b)=>b.height-a.height)[0];
  if(support&&this.velocityY<=0){nextFeet=support.height;this.velocityY=0;this.grounded=true;if(support.mode!=='water'&&support.mode!=='mirror'&&support.mode!=='gravity')this.safe.set(p.x,nextFeet,p.z);}else this.grounded=false;
  this.feetY=nextFeet;
  if(this.feetY< -10){this.falls++;p.x=this.safe.x;p.z=this.safe.z;this.feetY=this.safe.y;this.velocityY=0;this.grounded=true;}
  this.eyeHeight=THREE.MathUtils.damp(this.eyeHeight,this.crouching?1.05:1.7,12,dt);this.bob+=this.moving&&this.grounded?dt*(sprint?14:9):0;
  p.y=this.feetY+this.eyeHeight+(this.settings.reducedMotion?0:this.moving&&this.grounded?Math.sin(this.bob)*.035:0);
  this.camera.rotation.set(this.pitch,this.yaw,this.settings.reducedMotion?0:THREE.MathUtils.damp(this.camera.rotation.z,gravity?.1:0,3,dt));
 }
 dispose(){window.removeEventListener('keydown',this.down);window.removeEventListener('keyup',this.up);window.removeEventListener('blur',this.clear);this.canvas.removeEventListener('pointerdown',this.pointerDown);window.removeEventListener('pointerup',this.pointerUp);window.removeEventListener('mousemove',this.look);}
}

import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { createFlashlight } from './index';
import { FlashlightContactError } from './contact';
import { PlayerController, advancePlayer } from '../core/player';
import { createWorld } from '../world';
import { createRunState } from '../core/state';
import type { FlashlightContext } from '../contracts';

const context: FlashlightContext = {torch:{on:true,charge:1,cells:0,replacedAt:0,toggledAt:0},phase:'playing',time:0,walking:false,sprinting:false,crouching:false,reducedMotion:true,occluders:[]};
const pitches=[0,.2,-.2,.4,-.4,.8,-.8,1.2,-1.2,1.4,-1.4];
const quantiles=(values:number[])=>{const a=values.slice().sort((a,b)=>a-b);return{count:a.length,p50:a[Math.floor(a.length*.5)]??0,p95:a[Math.floor(a.length*.95)]??0,max:a.at(-1)??0};};

function wall(distance:number,yaw:number,eye:number,material:THREE.Material) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(8,8,.07),material);
  mesh.rotation.y=yaw;mesh.position.set(Math.sin(yaw)*(-distance-.035),eye,Math.cos(yaw)*(-distance-.035));return mesh;
}

function assertGeometry(rig:ReturnType<typeof createFlashlight>,camera:THREE.PerspectiveCamera,walls:THREE.Mesh[]) {
  rig.group.updateWorldMatrix(true,true);
  const inverses=walls.map(w=>w.matrixWorld.clone().invert());
  const point=new THREE.Vector3();
  const lens=rig.lens.getWorldPosition(new THREE.Vector3());
  for(const matrix of inverses)expect(lens.clone().applyMatrix4(matrix).z-.035).toBeGreaterThanOrEqual(.018-1e-7);
  rig.group.traverse(object=>{
    if(!(object instanceof THREE.Mesh)||object.name==='torch-dust-beam')return;
    const positions=object.geometry.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(object.matrixWorld);
      for(const matrix of inverses)expect(point.clone().applyMatrix4(matrix).z-.035).toBeGreaterThanOrEqual(-1e-7);
      if(/torch-(head-shoulder|head-rim|head-protective-lip|glass-lens)/.test(object.name)){
        const p=point.clone().project(camera);expect(Math.max(Math.abs(p.x),Math.abs(p.y))).toBeLessThanOrEqual(.9400001);
      }
    }
  });
  expect(rig.group.scale.toArray()).toEqual([1,1,1]);
}

describe('verified bounded flashlight contact solver',()=>{
  it('validates actual geometry throughout the 660 player pitch/wall/corner/crouch cases',()=>{
    const scene=new THREE.Scene(),player=new PlayerController();player.camera.aspect=1.6;player.camera.updateProjectionMatrix();
    player.reset({position:[0,1.6,0],yaw:0,pitch:0,crouching:false});
    const rig=createFlashlight(player.camera,scene),material=new THREE.MeshBasicMaterial();
    const floor=new THREE.Mesh(new THREE.BoxGeometry(8,.07,8),material);floor.position.y=.02;scene.add(floor);
    const failures:unknown[]=[],profiles:Record<string,number[]>={};let passed=0;
    try{
      for(const pitch of pitches)for(const yaw of [0,Math.PI/8,-Math.PI/8,Math.PI/4,-Math.PI/4])for(const distance of [.23,.325])for(const corner of [0,1,-1])for(const eye of [1.6,.95]){
        const walls=[wall(distance,yaw,eye,material),...(corner?[wall(distance,yaw+corner*Math.PI/2,eye,material)]:[])];scene.add(...walls);
        player.reset({position:[0,eye,0],yaw:0,pitch,crouching:eye<1});
        try{
          const start=performance.now();rig.update(0,{...context,crouching:eye<1,occluders:[...walls,floor]});
          const elapsed=performance.now()-start,report=rig.group.userData.flashlightContact;
          (profiles[report.kind]??=[]).push(elapsed);assertGeometry(rig,player.camera,walls);passed++;
        }catch(error){failures.push({pitch,yaw,distance,corner,eye,error:String(error),report:rig.group.userData.flashlightContact});}
        for(const mesh of walls){mesh.removeFromParent();mesh.geometry.dispose();}
      }
    }finally{rig.dispose();floor.geometry.dispose();material.dispose();}
    writeFileSync('/tmp/mgl04d-runtime-matrix.json',JSON.stringify({passed,failed:failures.length,failures,profiles:Object.fromEntries(Object.entries(profiles).map(([kind,v])=>[kind,quantiles(v)]))},null,2));
    expect(failures,JSON.stringify(failures.slice(0,8))).toHaveLength(0);expect(passed).toBe(660);
  },120000);

  it('reports an explicit failure when the camera is enclosed inside solid geometry',()=>{
    const scene=new THREE.Scene(),player=new PlayerController();player.camera.aspect=1.6;player.camera.updateProjectionMatrix();
    const rig=createFlashlight(player.camera,scene),solid=new THREE.Mesh(new THREE.BoxGeometry(4,4,4),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));scene.add(solid);
    try{expect(()=>rig.update(0,{...context,occluders:[solid]})).toThrow(FlashlightContactError);expect(rig.group.userData.flashlightContact.status).toBe('blocked');}
    finally{rig.dispose();solid.geometry.dispose();(solid.material as THREE.Material).dispose();}
  });

  it('profiles actual level occluders, finite props and real doors without accepting a blocked pose',()=>{
    const world=createWorld(),player=new PlayerController();player.camera.aspect=1.6;player.camera.updateProjectionMatrix();player.reset(world.spawn);
    const rig=createFlashlight(player.camera,world.scene),state=createRunState();state.phase='playing';
    const failures:unknown[]=[],profiles:Record<string,number[]>={},samples:unknown[]=[];const occluderCount=world.occluders.length;let passed=0,skipped=0;
    const update=(label:string)=>{const started=performance.now();try{rig.update(0,{...context,crouching:player.crouching,occluders:world.occluders});const elapsed=performance.now()-started;const report=rig.group.userData.flashlightContact;(profiles[report.kind]??=[]).push(elapsed);samples.push({label,...report,updateMs:elapsed,position:player.camera.position.toArray(),pitch:player.pitch});passed++;}catch(error){failures.push({label,error:String(error),pose:player.pose(),report:rig.group.userData.flashlightContact});}};
    try{
      player.keys.add('KeyW');for(let frame=0;frame<80;frame++){advancePlayer(player,.05,world.colliders,true);if(frame%4===0)update(`spawn-walk-${frame}`);}
      for(const mode of ['closed','peek','open'] as const){for(const door of Object.values(state.doors))door.open=mode==='open';world.update(1,{state,time:0,peekingDoorId:mode==='peek'?'house-front':null});
        for(const name of ['house-front-door-leaf','village-gate-left-leaf','cart-wooden-wheel-left']){
          const object=world.scene.getObjectByName(name);if(!object)continue;const center=new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());const normal=new THREE.Vector3(0,0,1).applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
          for(const eye of [1.6,.95])for(const pitch of pitches){const position=center.clone().addScaledVector(normal,.36);position.y=eye;
            if(world.colliders.some(c=>c.max.y>.12&&c.min.y<eye&&position.x>c.min.x-.23&&position.x<c.max.x+.23&&position.z>c.min.z-.23&&position.z<c.max.z+.23)){skipped++;continue;}
            player.reset({position:position.toArray() as [number,number,number],yaw:Math.atan2(normal.x,normal.z),pitch,crouching:eye<1});update(`${mode}-${name}-${eye}-${pitch}`);
          }
        }
      }
      for(const aspect of [1,16/9,.75]){player.camera.aspect=aspect;player.camera.updateProjectionMatrix();player.reset(world.spawn);update(`resize-${aspect}`);}
    }finally{rig.dispose();world.dispose();}
    writeFileSync('/tmp/mgl04d-runtime-world.json',JSON.stringify({passed,skipped,failed:failures.length,failures,occluders:occluderCount,profiles:Object.fromEntries(Object.entries(profiles).map(([k,v])=>[k,quantiles(v)])),samples},null,2));
    expect(failures,JSON.stringify(failures.slice(0,5))).toHaveLength(0);
  },120000);
});

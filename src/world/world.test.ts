import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  CITY_EVIDENCE, EXIT_POSITION, V2_LAYOUT, getExitPosition,
  type ChapterDefinition, type ChapterLocalState, type CinematicEvent, type WorldContext,
} from '../contracts';
import { createWorld } from './index';
import { SceneKit } from './scene-kit';

const cleanState=():ChapterLocalState=>({step:0,completedSteps:[],inventory:[],water:.55,gravity:false,mirror:false,loop:0,blockMoved:false,systems:[false,false,false],escapeTime:0,rideTime:0,gazeTime:0,deaths:0,machine:null,first:null});
function chapter(id:number):ChapterDefinition{
  const layout=V2_LAYOUT.find(item=>item.id===id)!;
  const documents=id===1?CITY_EVIDENCE.map((e,i)=>({id:e.id,title:`Record ${i+1}`,text:`Record ${i+1}`,position:e.position})):[];
  const steps=layout.steps.map(step=>({...step}));
  return {id,roman:String(id),title:`Chapter ${id}`,subtitle:'',theme:layout.theme,mechanic:layout.mechanic,emotion:'',objective:'',hint:'',secret:'',cliffhanger:'',color:'#c99a5c',fog:'#10181d',intro:[],midpoint:[],outro:[],documents,steps,interactables:[...steps.map(step=>({id:step.id,label:step.action,kind:'puzzle',position:step.position})),{id:'exit',label:'Exit',kind:'exit',position:getExitPosition(id)}],cinematics:{intro:[],midpoint:[],outro:[]}};
}
function context(id:number,patch:Partial<WorldContext>={}):WorldContext{
  const state={...cleanState(),water:patch.water??patch.state?.water??.55,...patch.state};
  return {time:0,memory:false,progress:0,gravity:false,threat:0,water:.55,player:[0,1.7,19],gaze:[0,0,-1],cinematic:null,reducedMotion:false,ending:null,postcredit:0,...patch,state};
}
const object=(scene:THREE.Scene,name:string)=>scene.getObjectByName(name)!;

describe('V2 authored world scenes',()=>{
  it('transforms solid collider bounds through nested world position and rotation',()=>{
    const scene=new THREE.Scene(),kit=new SceneKit(scene),parent=kit.group('rotated-parent',scene,[12,0,-8]);
    parent.rotation.y=Math.PI/2;
    const wall=kit.box('nested-wall',parent,[0,0,-2],[.5,2,1],'metal',true);
    scene.updateMatrixWorld(true);
    const center=wall.getWorldPosition(new THREE.Vector3());
    expect(center.toArray()).toEqual([10,0,-8]);
    expect(kit.colliders.some(c=>c.containsPoint(center))).toBe(true);
    kit.dispose();
  });
  it('authors a walkable city with bus, lit 03:17 phones, optional shop/office, fountain and tower route',()=>{
    const data=chapter(1),world=createWorld(data);
    expect(object(world.scene,'city-bus')).toBeInstanceOf(THREE.Group);
    expect(object(world.scene,'city-phone-displays').children.length).toBeGreaterThanOrEqual(12);
    expect(object(world.scene,'city-store')).toBeDefined();
    expect(object(world.scene,'city-office')).toBeDefined();
    expect(object(world.scene,'city-fountain-water')).toBeDefined();
    expect(object(world.scene,'city-tower')).toBeDefined();
    expect(object(world.scene,'city-corridor')).toBeDefined();
    expect(world.targets.map(t=>t.id)).toEqual([...data.steps.map(s=>s.id),'exit',...data.documents.map(d=>d.id)]);
    expect(world.targets.find(t=>t.id==='city-phone')?.definition.position).toEqual([-8,1.2,11]);
    expect(world.surfaces.some(s=>s.id==='city-ground'&&s.height===0)).toBe(true);
    world.dispose();
  });

  it('keeps the waking pose in the world and supplies a separate ground-to-stand camera',()=>{
    const world=createWorld(chapter(1)),elias=object(world.scene,'awake-elias');
    const initial=elias.rotation.x;
    const camera=world.getCinematicCamera?.('awake',.5);
    world.update(.5,context(1,{cinematic:{event:'awake',time:.5,duration:3,progress:1/6}}));
    expect(elias.rotation.x).toBeLessThan(initial);
    expect(camera).not.toBeNull();
    expect(elias.position.y).toBeLessThan(1.7);
    world.dispose();
  });

  it('builds a real station with a moving train, twelve passenger silhouettes and three fuse targets',()=>{
    const data=chapter(2),world=createWorld(data),train=object(world.scene,'station-train');
    const before=train.position.clone();
    expect(object(world.scene,'station-passengers').children.length).toBe(12);
    expect(data.steps.filter(s=>s.id.startsWith('fuse-'))).toHaveLength(3);
    world.update(.5,context(2,{cinematic:{event:'ghost-train',time:.5,duration:3,progress:1/6}}));
    expect(train.position.distanceTo(before)).toBeGreaterThan(.1);
    expect(world.getCinematicCamera?.('passenger-turn',.5)).not.toBeNull();
    world.dispose();
  });

  it('uses house water as metres for the surface, raft and low/high gate states',()=>{
    const world=createWorld(chapter(3)),raft=object(world.scene,'house-raft'),water=object(world.scene,'rising-water');
    world.update(.016,context(3,{water:.55}));
    expect(water.position.y).toBeCloseTo(.55,2);
    expect(raft.position.y+.15).toBeCloseTo(.55,2);
    world.update(.016,context(3,{water:.15}));
    expect(world.colliders.some(c=>c.min.x<0&&c.max.x>0&&c.min.z< -8.8&&c.max.z> -8.8)).toBe(false);
    world.update(.016,context(3,{water:2}));
    expect(water.position.y).toBeCloseTo(2,2);
    expect(raft.position.y+.15).toBeCloseTo(2,2);
    const step=world.surfaces.find(s=>s.id==='raft-access-step')!,raftSurface=world.surfaces.find(s=>s.id==='house-raft')!;
    expect(step.height).toBeGreaterThanOrEqual(.9);expect(step.height).toBeLessThanOrEqual(1);
    expect(raftSurface.height).toBe(2);
    expect(raftSurface.height-step.height).toBeLessThanOrEqual(1.3);
    expect(object(world.scene,'raft-access-step')).toBeDefined();
    expect(world.colliders.some(c=>c.min.x<=step.minX&&c.max.x>=step.maxX&&c.max.y>=step.height)).toBe(true);
    expect(world.colliders.some(c=>c.min.x<0&&c.max.x>0&&c.min.z< -8.8&&c.max.z> -8.8)).toBe(true);
    world.dispose();
  });

  it('shows the actual office loop changes as readonly chapter state advances',()=>{
    const world=createWorld(chapter(4)),chair=object(world.scene,'office-loop-chair'),picture=object(world.scene,'office-loop-picture'),worker=object(world.scene,'office-loop-worker');
    world.update(.016,context(4,{state:{...cleanState(),loop:0}}));
    expect(chair.visible).toBe(true);expect(picture.rotation.y).toBeCloseTo(0);expect(worker.visible).toBe(false);
    world.update(.016,context(4,{state:{...cleanState(),loop:2}}));
    expect(chair.visible).toBe(false);expect(Math.abs(picture.rotation.y)).toBeGreaterThan(.5);expect(worker.visible).toBe(false);
    world.update(.016,context(4,{state:{...cleanState(),loop:3}}));
    expect(worker.visible).toBe(true);
    world.dispose();
  });

  it('raises the temple exit onto a visible island without a shared invisible floor',()=>{
    const world=createWorld(chapter(7)),exit=getExitPosition(7),island=world.surfaces.find(s=>s.id==='temple-island-3')!;
    expect(exit).toEqual([0,5.5,-22]);
    expect(island.height).toBe(4);
    expect(exit[0]).toBeGreaterThanOrEqual(island.minX);expect(exit[0]).toBeLessThanOrEqual(island.maxX);
    expect(exit[2]).toBeGreaterThanOrEqual(island.minZ);expect(exit[2]).toBeLessThanOrEqual(island.maxZ);
    expect(object(world.scene,'temple-island-3')).toBeDefined();
    expect(world.surfaces.some(s=>s.id==='city-ground'||s.id==='common-floor')).toBe(false);
    expect(EXIT_POSITION).toEqual([0,1.5,-22]);
    world.dispose();
  });

  it('keeps the reflection bridge physically absent until the mirror state is active',()=>{
    const world=createWorld(chapter(9)),bridge=world.surfaces.find(s=>s.id==='mirror-bridge')!;
    expect(bridge.mode).toBe('mirror');expect(bridge.active).toBe(false);
    world.update(.016,context(9,{state:{...cleanState(),mirror:false}}));
    expect(object(world.scene,'mirror-bridge').visible).toBe(false);
    world.update(.016,context(9,{state:{...cleanState(),mirror:true}}));
    expect(object(world.scene,'mirror-bridge').visible).toBe(true);
    expect(world.colliders.some(c=>c.min.x<4&&c.max.x>4&&c.min.z<0&&c.max.z>0)).toBe(false);
    world.dispose();
  });

  it('renders ending action and phone video only from local videoUrl with an honest fallback',()=>{
    const world=createWorld(chapter(12));
    const fallback=object(world.scene,'postcredit-phone-fallback');
    world.update(.016,context(12,{ending:'erase',postcredit:1,videoUrl:undefined}));
    expect(fallback.userData.text).toContain('RECORDING');
    world.update(.016,context(12,{ending:'sacrifice',postcredit:1}));
    expect(object(world.scene,'ending-sacrifice').visible).toBe(true);
    world.dispose();
  });

  it('does not move gameplay-owned threat actors from world.update',()=>{
    const world=createWorld(chapter(2)),enemy=world.enemy!;
    const start=enemy.position.clone();
    world.update(.05,context(2,{threat:1,gaze:[1,0,0]}));
    expect(enemy.position.distanceTo(start)).toBe(0);
    world.dispose();
  });
});

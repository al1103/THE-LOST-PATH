import {ACTION_SHOT_IDS,CHAPTERS} from '../content/chapters';
import type {ChapterDefinition,CinematicEvent,CinematicShot,EndingChoice,Phase,Vec3} from '../contracts';
const allShots=CHAPTERS.flatMap(c=>[...c.cinematics.intro,...c.cinematics.midpoint,...c.cinematics.outro]);
export const ACTION_EVENTS:Readonly<Record<string,CinematicEvent[]>>=Object.fromEntries(Object.entries(ACTION_SHOT_IDS).map(([action,ids])=>[action,ids.map(id=>{const shot=allShots.find(s=>s.id===id);if(!shot)throw Error('Missing authored action shot '+id);return shot.event;})]));
export function actionEvents(id:string):CinematicEvent[]{return [...(ACTION_EVENTS[id]??[])];}
export function scheduleActionShots(chapter:ChapterDefinition,action:string,played:ReadonlySet<string>):CinematicShot[]{const available=[...chapter.cinematics.intro,...chapter.cinematics.midpoint,...chapter.cinematics.outro];return (ACTION_SHOT_IDS[action]??[]).filter(id=>!played.has(id)).map(id=>{const shot=available.find(s=>s.id===id);if(!shot)throw Error(`Chapter ${chapter.id} is missing causal shot ${id}`);return shot;});}
export function outroShots(chapter:ChapterDefinition,played:ReadonlySet<string>):CinematicShot[]{return chapter.cinematics.outro.filter(s=>!played.has(s.id));}
// Neutral establishing cameras show the authored 3D landmarks without firing a later causal actor event.
export function neutralOpening(chapter:ChapterDefinition):CinematicShot[]{
 const views:Record<number,Array<[Vec3,Vec3,Vec3]>>={
  2:[[[0,2.5,20],[0,2.5,17],[0,2,-16]],[[12,2,12],[11,2,12],[9,1.8,0]],[[-10,1.7,14],[-10,1.7,13],[-10,1.2,10]],[[0,1.7,19],[0,1.7,19],[0,1.7,0]]],
  3:[[[0,.8,18],[0,.85,16],[0,.55,-5]],[[-11,1.7,14],[-10,1.7,13],[-8,1.2,11]],[[10,1.8,11],[9,1.8,11],[8,1.2,7]],[[0,1.7,19],[0,1.7,19],[0,1.7,0]]],
  4:[[[0,2,19],[0,2,16],[0,1.7,-12]],[[-10,1.8,14],[-9,1.8,14],[-8,1.2,11]],[[5,2,11],[4,2,11],[0,2,-2]],[[0,1.7,19],[0,1.7,19],[0,1.7,0]]],
  7:[[[-12,12,22],[-10,10,20],[0,2,-2]],[[0,2,17],[0,2,16],[-5,.65,9]],[[-6,2.5,9],[-6,2.5,8],[-5,2.2,6]],[[0,1.7,19],[0,1.7,19],[-5,1.2,12]]],
  8:[[[0,3,19],[0,3,16],[0,4,-8]],[[-10,2,14],[-10,2,13],[-10,1.2,10]],[[10,2,9],[10,2,8],[9,1.2,2]],[[0,1.7,19],[0,1.7,19],[0,3,-10]]],
  9:[[[0,2.2,19],[0,2.2,16],[0,1.7,-12]],[[10,1.7,14],[10,1.7,13],[8,1.5,1]],[[-11,1.7,13],[-10,1.7,13],[-9,1.2,10]],[[0,1.7,19],[0,1.7,19],[0,1.7,0]]],
  10:[[[0,4,20],[0,4,18],[0,8,-5]],[[12,3,13],[11,3,13],[0,4,0]],[[-10,1.7,14],[-9,1.7,14],[-8,1.2,11]],[[0,1.7,19],[0,1.7,19],[9,1.2,2]]],
  11:[[[0,3,19],[0,3,16],[0,3,-10]],[[-12,2,13],[-11,2,13],[-9,1.2,10]],[[7,2,10],[6,2,10],[3,3,0]],[[0,1.7,19],[0,1.7,19],[0,1.7,-10]]],
 };
 const frames=views[chapter.id]??views[2];return frames.map(([from,to,lookAt],index)=>({id:`c${chapter.id}-establish-${index+1}`,event:'establish',duration:2.4,from,to,lookAt,lines:[],hideHUD:true}));
}
export function canWake(phase:Phase,pending:boolean){return pending&&phase==='cinematic';}
export function shouldSilenceWhite(chapterId:number|undefined,ending:EndingChoice|undefined){return chapterId===12&&!ending;}

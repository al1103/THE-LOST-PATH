import type {EndingChoice,EndingResult,FirstChoice,MachineChoice,SaveData} from '../contracts';
export const SAVE_KEY='twelve-final-doors-save-v2';
const endings:EndingChoice[]=['erase','sacrifice','loop'];
const machines:MachineChoice[]=['shutdown','restart','deeper'];
const firsts:FirstChoice[]=['trust','reject','control'];
export function newSave():SaveData{return {version:2,unlocked:1,chapter:1,completed:[],collected:[],flags:{truth:0,compassion:0,defiance:0},choices:{},playtime:0,run:1,history:[],branches:{machine:null,first:null}};}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const integer=(v:unknown,min:number,max:number):v is number=>Number.isInteger(v)&&(v as number)>=min&&(v as number)<=max;
const branch=(v:unknown,list:readonly string[])=>v===null||typeof v==='string'&&list.includes(v);
export function parseSave(raw:string|null):SaveData|null{
 try{
  if(!raw||raw.length>750000)return null;const s:unknown=JSON.parse(raw);
  if(!record(s)||s.version!==2||!integer(s.unlocked,1,12)||!integer(s.chapter,1,s.unlocked)||!integer(s.run,1,1000000))return null;
  if(!Array.isArray(s.completed)||s.completed.length>12||!s.completed.every((id,i)=>id===i+1)||s.unlocked!==Math.min(12,s.completed.length+1))return null;
  if(!Array.isArray(s.collected)||s.collected.length>1000||s.collected.some(v=>typeof v!=='string'||!v||v.length>120)||new Set(s.collected).size!==s.collected.length)return null;
  if(!record(s.flags)||!['truth','compassion','defiance'].every(k=>integer((s.flags as Record<string,unknown>)[k],0,1000000)))return null;
  if(!record(s.choices)||Object.entries(s.choices).some(([k,v])=>!k||k.length>120||typeof v!=='string'||v.length>300)||Object.keys(s.choices).length>1000)return null;
  if(!record(s.branches)||!branch(s.branches.machine,machines)||!branch(s.branches.first,firsts))return null;
  if(s.branches.machine!==null&&(s.unlocked<8||s.choices['machine-8']!==s.branches.machine))return null;
  if(s.branches.first!==null&&(s.unlocked<11||s.choices['first-11']!==s.branches.first))return null;
  if(s.choices['machine-8']!==undefined&&s.choices['machine-8']!==s.branches.machine||s.choices['first-11']!==undefined&&s.choices['first-11']!==s.branches.first)return null;
  if(typeof s.playtime!=='number'||!Number.isFinite(s.playtime)||s.playtime<0||!Array.isArray(s.history)||s.history.length>10000)return null;
  let previous=0;for(const h of s.history){if(!record(h)||!integer(h.run,previous+1,s.run)||typeof h.ending!=='string'||!endings.includes(h.ending as EndingChoice)||!branch(h.machine,machines)||!branch(h.first,firsts))return null;previous=h.run;}
  if(s.lastEnding!==undefined&&(typeof s.lastEnding!=='string'||!endings.includes(s.lastEnding as EndingChoice)||s.completed.length!==12||s.history.at(-1)?.run!==s.run||s.history.at(-1)?.ending!==s.lastEnding))return null;
  if(s.history.at(-1)?.run===s.run&&s.lastEnding===undefined)return null;
  return structuredClone(s) as unknown as SaveData;
 }catch{return null;}
}
export function completeChapter(save:SaveData,id:number):SaveData{const next=structuredClone(save);if(!Number.isInteger(id)||id!==save.completed.length+1||id>save.unlocked||id>12)return next;next.completed.push(id);next.unlocked=Math.min(12,id+1);next.chapter=next.unlocked;return next;}
export function commitChapter(save:SaveData,id:number,flags:SaveData['flags']):SaveData{const next=completeChapter(save,id);if(next.completed.length>save.completed.length)for(const key of ['truth','compassion','defiance'] as const)next.flags[key]+=flags[key];return next;}
export function commitChoice(save:SaveData,chapter:number,choice:string):SaveData{
 const next=structuredClone(save);if(save.chapter!==chapter||save.unlocked<chapter)return next;
 if(chapter===8&&next.branches.machine===null&&machines.includes(choice as MachineChoice)){next.branches.machine=choice as MachineChoice;next.choices['machine-8']=choice;}
 if(chapter===11&&next.branches.first===null&&firsts.includes(choice as FirstChoice)){next.branches.first=choice as FirstChoice;next.choices['first-11']=choice;}return next;
}
export function availableEndings(save:SaveData):EndingChoice[]{return save.unlocked===12?[...endings]:[];}
export function resolveEnding(save:SaveData,choice:EndingChoice):EndingResult{
 if(!availableEndings(save).includes(choice))throw Error('The final door has not been reached.');
 const framing=save.branches.first==='trust'?'The First meets your eyes.':save.branches.first==='reject'?'The glass between you falls dark.':'The final decision is yours alone.';
 const results:Record<EndingChoice,EndingResult>={erase:{id:'erase',title:'A — Erase the System',text:`${framing} The twelve worlds dissolve in turn. Their instances are released. Elias steps across the last boundary. There is no restored Earth beyond it.`},sacrifice:{id:'sacrifice',title:'B — Take His Place',text:`${framing} The First leaves the chair. Elias stays to hold the system, and sits as the room grows dark. For the first time, the First is free to leave.`},loop:{id:'loop',title:'C — The Loop',text:`${framing} Elias refuses the final choice. The white room disappears. Wet pavement. An empty city. The watch still reads 03:17. This run is remembered.`}};
 return results[choice];
}
export function recordEnding(save:SaveData,choice:EndingChoice):SaveData{resolveEnding(save,choice);if(save.history.some(h=>h.run===save.run))return structuredClone(save);const next=completeChapter(save,12);next.lastEnding=choice;next.history.push({run:next.run,ending:choice,...next.branches});return next;}
export function restartLoop(save:SaveData):SaveData{if(save.lastEnding!=='loop'||!save.history.some(h=>h.run===save.run&&h.ending==='loop'))return structuredClone(save);return {...newSave(),run:save.run+1,history:structuredClone(save.history),collected:[...save.collected],playtime:save.playtime};}
export function readSave(storage?:Pick<Storage,'getItem'>):SaveData|null{try{return parseSave((storage??localStorage).getItem(SAVE_KEY));}catch{return null;}}
export function writeSave(save:SaveData,storage?:Pick<Storage,'setItem'>):boolean{try{const raw=JSON.stringify(save);if(!parseSave(raw))return false;(storage??localStorage).setItem(SAVE_KEY,raw);return true;}catch{return false;}}



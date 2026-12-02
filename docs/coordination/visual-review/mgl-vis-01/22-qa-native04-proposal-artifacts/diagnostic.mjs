import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium, expect as defaultExpect } from '@playwright/test';
import { aimAtOpenGateLeaf, startWithNativeMouseOrigin } from './candidate/tests/e2e/ma-giau-lac/native-door-aim.ts';
const expect=defaultExpect.configure({timeout:10000});
const root='/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH';
const dir='/tmp/mgl-qa-native04';
if(process.cwd()!==root)throw new Error('Wrong cwd');
const manifestPath=path.join(root,'docs/coordination/visual-review/mgl-vis-01/source-freeze-3-isolated-manifest.json');
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const guard=()=>{
 const inventory=fs.readdirSync(path.join(root,'src/ma-giau-lac'),{recursive:true,withFileTypes:true}).filter(p=>p.isFile()).map(p=>path.relative(root,path.join(p.parentPath??p.path,p.name))).sort();
 const files=Object.fromEntries(Object.entries(manifest.files).map(([p,h])=>[p,{expectedSHA256:h,actualSHA256:sha(path.join(root,p)),mtimeMS:fs.statSync(path.join(root,p)).mtimeMs}]));
 return {timeUTC:new Date().toISOString(),files,fileCount:Object.keys(files).length,mismatches:Object.entries(files).filter(([,v])=>v.expectedSHA256!==v.actualSHA256).map(([p])=>p),inventory,inventoryMatches:JSON.stringify(inventory)===JSON.stringify([...manifest.runtimeInventory].sort()),qaConfigSHA256:sha(manifest.qaConfig),qaConfigMatches:sha(manifest.qaConfig)===manifest.qaConfigSHA256,manifestSHA256:sha(manifestPath)};
};
const before=guard();assert.equal(before.mismatches.length,0);assert.equal(before.inventoryMatches,true);assert.equal(before.qaConfigMatches,true);
const result={task:'MGL-QA-NATIVE-04',description:'ONE supplemental native focus-return diagnostic, two planned paths; NOT a 10-test rerun, NOT applied or PRE-approved tests',startUTC:new Date().toISOString(),guardBefore:before,candidateMetadata:JSON.parse(fs.readFileSync(path.join(dir,'candidate-metadata.json'),'utf8')),cases:[]};
const browser=await chromium.launch({channel:'chrome',headless:true});
let failed=false;
try{
 for(const mode of ['doors-held-Q-center-E-close-return-reopen-Q-passage','UI-same-node-12RAF-Enter-aim-return']){
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await context.newPage();const item={mode,stages:[],nativeMoves:[],runtimeFaults:[],requests:[],graphicsWarnings:[]};result.cases.push(item);let phase='before-aim';let cursor=null;
  const originalMove=page.mouse.move.bind(page.mouse);
  page.mouse.move=async(x,y,options)=>{const entry={phase,from:cursor,to:{x,y},deltaX:cursor?x-cursor.x:null,deltaY:cursor?y-cursor.y:null};await originalMove(x,y,options);item.nativeMoves.push(entry);cursor={x,y};};
  const graphicsFailure=/GL_INVALID|INVALID_FRAMEBUFFER|framebuffer.*(?:incomplete|not complete|same size)|context (?:lost|creation failed)|WebGL: too many errors|cloneUniforms|Textures of render targets cannot be cloned/i;
  const graphicsWarning=/WebGL|GL Driver Message|THREE\./i;
  const harmless=[/GL Driver Message.*GPU stall due to ReadPixels/i,/Automatic fallback to software WebGL has been deprecated/i];
  page.on('pageerror',e=>item.runtimeFaults.push(`pageerror: ${e.message}`));
  page.on('console',m=>{const s=m.text();if(m.type()==='error'||graphicsFailure.test(s))item.runtimeFaults.push(`console.${m.type()}: ${s}`);else if(m.type()==='warning'&&graphicsWarning.test(s)){item.graphicsWarnings.push(s);if(!harmless.some(p=>p.test(s)))item.runtimeFaults.push(`graphics warning: ${s}`);}});
  page.on('requestfailed',r=>item.runtimeFaults.push(`requestfailed: ${r.url()} ${r.failure()?.errorText??''}`));
  page.on('request',r=>{const u=new URL(r.url());if(['http:','https:'].includes(u.protocol)){item.requests.push(u.href);if(u.origin!==manifest.baseURL)item.runtimeFaults.push(`external request: ${u.href}`);}});
  const save=()=>page.evaluate(()=>{const raw=localStorage.getItem('ma-giau-lac-save-v1');return raw?JSON.parse(raw):null;});
  async function stage(label){const s=await page.evaluate(label=>{const p=document.querySelector('[data-value="prompt"]');const c=document.querySelector('canvas');const gl=c?.getContext('webgl2');const raw=localStorage.getItem('ma-giau-lac-save-v1');return{label,save:raw?JSON.parse(raw):null,promptHidden:p?!p.getClientRects().length:true,promptText:p?.textContent??null,activeElement:document.activeElement?.tagName,pointerLocked:document.pointerLockElement===c,webgl:{available:!!gl,contextLost:gl?.isContextLost(),width:gl?.drawingBufferWidth,height:gl?.drawingBufferHeight}};},label);item.stages.push(s);console.log(JSON.stringify({mode,...s}));}
  try{
   await page.goto(manifest.baseURL);const origin=await startWithNativeMouseOrigin(page);cursor={...origin};item.mouseOrigin=origin;
   await expect(page.locator('canvas')).toBeFocused();
   await page.keyboard.down('w');await page.waitForTimeout(2200);await page.keyboard.up('w');
   const open=page.getByRole('button',{name:/Cổng phên tre đầu xóm: Mở cửa/});const close=page.getByRole('button',{name:/Cổng phên tre đầu xóm: Đóng cửa/});
   await expect(open).toBeVisible(mode.startsWith('doors')?{timeout:5000}:{});
   await stage('W2200-center-open-prompt');
   if(mode.startsWith('doors')){
    await expect(page.getByText('Giữ Q để hé cửa, nhấn E để mở.')).toBeVisible();
    await page.keyboard.down('q');await page.waitForTimeout(220);await page.keyboard.press('e');
   }else{
    await open.focus();const node=await open.elementHandle();assert(node);
    await page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))));await page.waitForTimeout(200);
    item.focusFrames=await node.evaluate(async n=>{const out=[];for(let i=0;i<12;i++){await new Promise(res=>requestAnimationFrame(res));out.push({connected:n.isConnected,focused:document.activeElement===n});}return out;});
    expect(item.focusFrames).toEqual(Array.from({length:12},()=>({connected:true,focused:true})));await expect(open).toBeFocused();await node.dispose();await page.keyboard.press('Enter');
   }
   await expect.poll(async()=>(await save())?.state?.doors?.['village-gate']?.open).toBe(true);
   expect((await save()).state.doors['village-gate'].open).toBe(true);
   if(mode.startsWith('doors'))await page.keyboard.up('q');
   await expect(page.locator('[data-value="prompt"]')).toBeHidden();
   expect(await page.evaluate(()=>!document.activeElement?.closest('button,input,select,textarea'))).toBe(true);
   await page.keyboard.press('e');expect((await save()).state.doors['village-gate'].open).toBe(true);
   expect(item.nativeMoves).toHaveLength(0);await stage('open-true-empty-center-E-did-not-close-no-preaim');
   phase='aim-left';const restore=await aimAtOpenGateLeaf(page,origin);item.aimStepCount=item.nativeMoves.length;
   try{
    await expect(close).toBeVisible();await stage('real-leaf-close-action-acquired');
    if(mode.startsWith('doors')){await page.keyboard.press('e');await expect.poll(async()=>(await save())?.state?.doors?.['village-gate']?.open).toBe(false);expect((await save()).state.doors['village-gate'].open).toBe(false);await stage('E-on-leaf-earned-closed');}
   }finally{phase='restore-native-reverse';await restore();}
   const dx=item.nativeMoves.reduce((s,m)=>s+(m.deltaX??0),0);const dy=item.nativeMoves.reduce((s,m)=>s+(m.deltaY??0),0);item.nativeDeltaSum={x:dx,y:dy};expect(item.nativeDeltaSum).toEqual({x:0,y:0});expect(cursor).toEqual(origin);expect(item.nativeMoves.length).toBe(item.aimStepCount*2);
   if(mode.startsWith('doors')){
    await expect(open).toBeVisible();await stage('returned-center-closed-open-prompt');
    await page.keyboard.press('e');await expect.poll(async()=>(await save())?.state?.doors?.['village-gate']?.open).toBe(true);
    await page.waitForTimeout(400);await page.keyboard.down('q');await page.keyboard.down('w');await page.waitForTimeout(1700);await page.keyboard.up('w');await page.keyboard.up('q');
    await expect(page.locator('[data-value="prompt"]')).toBeHidden();expect((await save()).state.doors['village-gate'].open).toBe(true);await stage('old-reopen-Qignored-W1700-passage-final-assertions');
   }else{
    await expect(page.locator('[data-value="prompt"]')).toBeHidden();expect((await save()).state.doors['village-gate'].open).toBe(true);await stage('UI-restored-center-gap-open-true');
   }
   expect(item.runtimeFaults).toEqual([]);item.passed=true;
  }catch(error){item.passed=false;item.error=String(error?.stack??error);failed=true;console.log('DIAGNOSTIC_CASE_ERROR '+JSON.stringify({mode,error:item.error}));}
  finally{await context.close();if(item.runtimeFaults.length){failed=true;item.passed=false;}item.requestCount=item.requests.length;}
 }
}finally{
 await browser.close();result.endUTC=new Date().toISOString();result.guardAfter=guard();result.sourceStable=Object.entries(before.files).every(([p,v])=>v.actualSHA256===result.guardAfter.files[p].actualSHA256&&v.mtimeMS===result.guardAfter.files[p].mtimeMS);result.exitCode=failed?1:0;
 if(!result.sourceStable||result.guardAfter.mismatches.length||!result.guardAfter.inventoryMatches||!result.guardAfter.qaConfigMatches)result.exitCode=2;
 fs.writeFileSync(path.join(dir,'diagnostic-result.json'),JSON.stringify(result,null,2)+'\n');console.log('DIAGNOSTIC_RESULT '+JSON.stringify({exitCode:result.exitCode,sourceStable:result.sourceStable,cases:result.cases.map(c=>({mode:c.mode,passed:c.passed,aimSteps:c.aimStepCount,deltaSum:c.nativeDeltaSum,faults:c.runtimeFaults,error:c.error}))}));process.exitCode=result.exitCode;
}

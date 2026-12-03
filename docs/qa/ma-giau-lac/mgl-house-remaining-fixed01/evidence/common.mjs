import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
export {fs,path,assert};
export const ROOT='/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH';
export const BASE='http://127.0.0.1:5174';
export const OUT='/tmp/mgl-house-remaining-fixed01';
export const OLD_OUT='/tmp/mgl-house-feedback-closeup02-successor';
export const MANIFEST=path.join(ROOT,'docs/coordination/narrative-campaign/mgl-opening-player-p02/source-freeze-14-manifest.json');
export const MANIFEST_SHA='243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58';
export const AUTHORITY=path.join(ROOT,'docs/coordination/SOURCE-AUTHORITY-ISOLATED.json');
export const COORD=path.join(ROOT,'docs/coordination/visual-review/mgl-house-remaining-fixed01');
export const QA_CONFIG='/tmp/mgl-isolated-qa.config.ts';
export const QA_CONFIG_SHA='9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9';
export const VITE_CONFIG='/tmp/mgl-isolated-vite.config.mts';
export const VITE_CONFIG_SHA='e0268c78c63b7599a441fd21d61ac526dd314af4268e3a85a8cbfe782a73980f';
export const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export const utc=()=>new Date().toISOString();
export const json=s=>JSON.parse(s.toString().replace(/("mtime_ns"\s*:\s*)(\d+)/g,'$1"$2"'));
export const writeJSON=async(p,v)=>fs.writeFile(p,JSON.stringify(v,null,2)+'\n');
export const METHODS={
 'proposal.md':'c14435182a55985772523f0622b35ea41b8001568c7c0f7431b1ed569a1b337a',
 '01-pre-review.md':'e6a8e0bc1d3f89dadcf8d7d0c906d9889d372b89872f31cb504aeff9102c42a9',
 '02-root-implementation-notes.md':'7b6e79c3633edcdb82e01113d3000dbd36ed5f4670389bde85180d08b04e6116'
};
export async function assertNative14(){
 const p=path.join(OLD_OUT,'native-result.json'),b=await fs.readFile(p);assert.equal(sha(b),'44c0feaa02083c3ed65f36cf921a8903c7c156dfb7896599c4642239096e5248');const n=JSON.parse(b);assert(n.all10ActualPASS&&n.actualNodeExitCode===0&&n.reportedPassed===10&&n.after54MetadataInventory41Matched);assert.equal(n.sourceFreezeSHA256,MANIFEST_SHA);assert.equal(n.bindingSHA256,'f57685598b717954c731242a5c1fc0b08f42ed899f1dae6900f65c5e015b85d5');assert.equal(sha(await fs.readFile(path.join(OLD_OUT,'native-stdout.log'))),'ee0abe1ae1f38a7312c8ac545d99e05f92d82363904e3c0d974dbb8bf5edf8d8');
 const rp=path.join(OLD_OUT,'harness-readiness.json'),rb=await fs.readFile(rp);assert.equal(sha(rb),'386e9cf5c649e2376db9bd0d431db65ca8b072e350a044fa23749d213710c8d4');for(const row of JSON.parse(rb).files)assert.equal(sha(await fs.readFile(row.path)),row.sha256);
 return{resultPath:p,resultSHA256:sha(b),sourceFreezeSHA256:MANIFEST_SHA,actual10PASS:true,reusedNotRerun:true,oldReadinessSHA256:sha(rb)};
}
export async function authorization(bindingFile,bindingSHA){
 assert.equal(path.resolve(bindingFile??''),path.join(COORD,'03-root-execution-binding.json'),'Exact Root03 binding required');
 assert(/^[a-f0-9]{64}$/.test(bindingSHA??''),'Fresh Root binding SHA argument required');
 const raw=await fs.readFile(bindingFile);assert.equal(sha(raw),bindingSHA);const binding=json(raw);
 assert(binding.GO,'Root03 GO required after F1 formalSTOP; human must read F1 evidence in binding');
 assert.equal(binding.sourceRoot,ROOT);assert.equal(path.resolve(ROOT,binding.sourceFreeze),MANIFEST);assert.equal(binding.sourceFreezeSHA256,MANIFEST_SHA);
 assert.equal(binding.metadataCount,54);assert.equal(binding.runtimeInventoryCount,41);assert(/^[a-f0-9]{64}$/.test(binding.authoritySHA256??''));
 for(const [name,h] of Object.entries(METHODS))assert.equal(sha(await fs.readFile(path.join(COORD,name))),h,name);
 assert(/^[a-f0-9]{64}$/.test(binding.harnessReadinessSHA256??''),'Root03 must pin readiness SHA');const readinessFile=path.join(OUT,'harness-readiness.json');const rr=await fs.readFile(readinessFile);assert.equal(sha(rr),binding.harnessReadinessSHA256);const readiness=JSON.parse(rr);for(const row of readiness.files)assert.equal(sha(await fs.readFile(row.path)),row.sha256,row.path);
 return{file:bindingFile,sha256:bindingSHA,raw:JSON.parse(JSON.stringify(binding)),authoritySHA256:binding.authoritySHA256,readinessFile,readinessSHA256:binding.harnessReadinessSHA256,harnessFiles:readiness.files};
}
async function inventory(dir){const a=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())a.push(...await inventory(p));else{assert(e.isFile(),'Unexpected namespace symlink/special entry: '+p);a.push(path.relative(ROOT,p));}}return a.sort();}
export async function guard(auth){
 const reusedNative14=await assertNative14();
 assert.equal(sha(await fs.readFile(auth.readinessFile)),auth.readinessSHA256);for(const row of auth.harnessFiles)assert.equal(sha(await fs.readFile(row.path)),row.sha256,row.path);
 const mr=await fs.readFile(MANIFEST);assert.equal(sha(mr),MANIFEST_SHA);const m=json(mr);assert.equal(m.sourceRoot,ROOT);
 const ar=await fs.readFile(AUTHORITY);assert.equal(sha(ar),auth.authoritySHA256);const a=json(ar);assert.deepEqual(a.permittedWrites,[]);assert.equal(path.resolve(ROOT,a.freezeManifest),MANIFEST);assert.equal(a.freezeManifestSHA256,MANIFEST_SHA);assert(!/^NONE\b/.test(String(a.qaBrowserAuthorization)),'Browser authorization NONE');
 const rows=[];for(const [name,e] of Object.entries(m.fileMetadata)){const p=path.join(ROOT,name),s=await fs.stat(p,{bigint:true}),actual={sha256:sha(await fs.readFile(p)),size:Number(s.size),mtime_ns:s.mtimeNs.toString()};rows.push({path:name,expected:{...e,mtime_ns:String(e.mtime_ns)},actual,matched:actual.sha256===e.sha256&&actual.size===e.size&&actual.mtime_ns===String(e.mtime_ns)});}
 const inv=await inventory(path.join(ROOT,'src/ma-giau-lac'));assert.equal(rows.length,54);assert(rows.every(x=>x.matched),'Source metadata drift');assert.equal(inv.length,41);assert.deepEqual(inv,[...m.runtimeInventory].sort());
 const configs=[];for(const [p,h] of [[QA_CONFIG,QA_CONFIG_SHA],[VITE_CONFIG,VITE_CONFIG_SHA]]){const actual=sha(await fs.readFile(p));assert.equal(actual,h);configs.push({path:p,sha256:actual,matched:true});}
 const oldRaw=await fs.readFile(path.join(ROOT,'docs/coordination/audio/mgl-opening-media-b06/source-freeze-13-manifest.json'));assert.equal(sha(oldRaw),'90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381');const old=json(oldRaw);
 const delta=Object.keys(m.fileMetadata).filter(n=>JSON.stringify(m.fileMetadata[n])!==JSON.stringify(old.fileMetadata[n])).sort();
 const expected={'src/ma-giau-lac/core/player.test.ts':'6df15deb1fe773c8c4dc9af7dd5ec1cfc8535a8670198261dca9d2be13ffdef3','src/ma-giau-lac/core/player.ts':'da986dbe91c4b168fc214273584c79fc61610d9dd6ba8fc0568867ab7e669f10','src/ma-giau-lac/main.ts':'bfd4cf677dbc9f952535fea8a3d41e04a35f0fa6a361f32589aa9edfd5895189'};
 assert.deepEqual(delta,Object.keys(expected).sort());for(const[n,h]of Object.entries(expected))assert.equal(m.fileMetadata[n].sha256,h);
 const icon=m.iconSupplementCurrentOnly;assert(icon&&!Object.hasOwn(m.fileMetadata,icon.path));assert.equal(icon.sha256,'6122d56ae2cf75218c90ad8c497f559588262b602d4503a9a314ae803d9bc64d');assert.equal(icon.size,454);assert.equal(String(icon.mtime_ns),'1796032192807596631');
 const ip=path.join(ROOT,icon.path),is=await fs.lstat(ip,{bigint:true});assert(is.isFile()&&!is.isSymbolicLink());assert.equal(await fs.realpath(ip),ip);const actualIcon={sha256:sha(await fs.readFile(ip)),size:Number(is.size),mtime_ns:is.mtimeNs.toString()};assert.deepEqual(actualIcon,{sha256:icon.sha256,size:454,mtime_ns:String(icon.mtime_ns)});
 return{UTC:utc(),reusedNative14,manifestPath:MANIFEST,manifestSHA256:MANIFEST_SHA,authoritySHA256:sha(ar),metadataCount:54,matchedCount:54,files:rows,runtimeInventory:inv,inventoryCount:41,inventoryMatched:true,authorizedDelta:delta,protectedMetadataUnchanged:51,configs,iconCurrentOnly:{path:icon.path,actual:actualIcon,matched:true,oldWindowProvenance:'UNKNOWN'}};
}
export async function health(auth,deadlineEpochMS){
 const rows=[];for(const route of ['/','/src/ma-giau-lac/main.ts','/src/ma-giau-lac/ui/index.ts','/src/ma-giau-lac/ui/style.css','/@vite/client']){
 const allowed=Math.min(3000,deadlineEpochMS-Date.now()-2000);assert(allowed>0,'No processbudget for health');const startedUTC=utc();const response=await fetch(BASE+route,{signal:AbortSignal.timeout(Math.max(1,Math.floor(allowed)))});const body=Buffer.from(await response.arrayBuffer());const row={route,startedUTC,endedUTC:utc(),status:response.status,headers:Object.fromEntries(response.headers),bytes:body.length,sha256:sha(body)};rows.push(row);assert.equal(response.status,200,route);
 if(route==='/')assert(body.includes(Buffer.from('/src/ma-giau-lac/main.ts')));if(route==='/src/ma-giau-lac/main.ts'){assert(body.includes(Buffer.from('createGameRenderPipeline')));assert(body.includes(Buffer.from('player.requestPointerLock()')));}
 const rootRow=(auth.raw.health??auth.raw.healthNoFaviconGET??[]).find(x=>(x.path??x.route)===route);if(rootRow?.sha256)assert.equal(row.sha256,rootRow.sha256,'Served successor hash differs from fresh Root binding: '+route);
 }return{UTC:utc(),faviconGET:false,passed:true,rows};
}
export async function snapshot(auth,dir){await fs.mkdir(dir,{recursive:false});const m=json(await fs.readFile(MANIFEST));const inputs=Object.keys(m.fileMetadata).map(n=>[path.join(ROOT,n),n]);inputs.push([path.join(ROOT,m.iconSupplementCurrentOnly.path),m.iconSupplementCurrentOnly.path],[MANIFEST,'binding/freeze14.json'],[AUTHORITY,'binding/authority.json'],[auth.file,'binding/root03.json'],[QA_CONFIG,'config/qa.ts'],[VITE_CONFIG,'config/vite.mts']);for(const n of Object.keys(METHODS))inputs.push([path.join(COORD,n),'method/'+n]);for(const n of ['common.mjs','runner.mjs','supervisor.py','harness-readiness.json'])inputs.push([path.join(OUT,n),'harness/'+n]);for(const n of ['native-result.json','native-stdout.log','native-stderr.log','native-guard-before.json','native-guard-after.json','native-command.json','harness-readiness.json'])inputs.push([path.join(OLD_OUT,n),'reused-native14/'+n]);const rows=[];for(const[p,n]of inputs){const d=path.join(dir,n);await fs.mkdir(path.dirname(d),{recursive:true});const b=await fs.readFile(p);await fs.writeFile(d,b);const h=sha(await fs.readFile(d));assert.equal(h,sha(b));rows.push({source:p,copy:d,bytes:b.length,sha256:sha(b),copySHA256:h,matched:true});}return rows;}

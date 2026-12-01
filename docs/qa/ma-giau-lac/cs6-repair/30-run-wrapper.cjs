const fs=require('node:fs'),cp=require('node:child_process');
const QA='docs/qa/ma-giau-lac/cs6-repair';
const args=["node_modules/@playwright/test/cli.js","test","cs6-route\\.spec\\.ts$","--config=playwright.cam02-local.config.ts","--workers=1","--retries=0","--output=docs/qa/ma-giau-lac/cs6-repair/30-playwright-results"];
const startPath=QA+'/30-run-start.json';
const start={timestamp:new Date().toISOString(),wrapperPid:process.pid,node:process.execPath,cwd:process.cwd(),command:['node',...args],freeze7Sha256:'4f292af01df54483030f07848acf5071098b3edbb11f5b258586bef01162576a',cap:1};
fs.writeFileSync(startPath,JSON.stringify(start,null,2)+'\n',{flag:'wx'});
const log=fs.createWriteStream(QA+'/30-playwright.log',{flags:'wx'});
let child;
try { child=cp.spawn(process.execPath,args,{cwd:process.cwd(),stdio:['ignore','pipe','pipe'],windowsHide:true}); }
catch(error) { fs.writeFileSync(QA+'/30-wrapper-launch-error.json',JSON.stringify({timestamp:new Date().toISOString(),error:String(error)},null,2),{flag:'wx'});log.end();throw error; }
child.stdout.on('data',chunk=>{log.write(chunk);process.stdout.write(chunk);});
child.stderr.on('data',chunk=>{log.write(chunk);process.stderr.write(chunk);});
child.on('spawn',()=>{const data={...start,pid:child.pid,spawnedAt:new Date().toISOString()};fs.writeFileSync(QA+'/30-run-spawned.json',JSON.stringify(data,null,2)+'\n',{flag:'wx'});process.stdout.write('QA30_SPAWN '+JSON.stringify(data)+'\n');});
child.on('error',error=>{fs.writeFileSync(QA+'/30-wrapper-child-error.json',JSON.stringify({timestamp:new Date().toISOString(),error:String(error)},null,2),{flag:'wx'});});
child.on('close',(code,signal)=>{const done={timestamp:new Date().toISOString(),pid:child.pid,exitCode:code,signal};fs.writeFileSync(QA+'/30-playwright-exit.txt',String(code)+'\n',{flag:'wx'});fs.writeFileSync(QA+'/30-run-end.json',JSON.stringify(done,null,2)+'\n',{flag:'wx'});log.end(()=>{process.stdout.write('QA30_EXIT '+JSON.stringify(done)+'\n');process.exit(code===null?1:code);});});

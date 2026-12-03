from pathlib import Path
import hashlib,json,os,signal,stat,subprocess,time,urllib.request,datetime,traceback,sys
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH')
BASE=Path('/tmp/mgl-favicon-network-diagnostic01')
HARNESS=Path('/tmp/mgl-favicon-network-diagnostic01.mjs')
EXPECTED_HARNESS='9b3620deed9811d10272169745c0308816ed1dcce8283e21a4f0d712f0d894bc'
BINDING=ROOT/'docs/coordination/visual-review/mgl-favicon-network-diagnostic01/03-root-execution-binding.json'
MANIFEST=ROOT/'docs/coordination/audio/mgl-opening-media-b06/source-freeze-13-manifest.json'
AUTHORITY=ROOT/'docs/coordination/SOURCE-AUTHORITY-ISOLATED.json'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def utc(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def dump(p,data): p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def guard():
 assert sha(MANIFEST)=='90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381'
 assert sha(AUTHORITY)=='7c599695a82b4c23c0e1d5b1fe8b9c75f6a0e5f31cfd055515983a232b4ad6ee'
 a=json.loads(AUTHORITY.read_text()); assert a['status']=='SOURCE_FREEZE_13_FAVICON_DIAGNOSTIC01' and a['permittedWrites']==[]
 m=json.loads(MANIFEST.read_text()); rows=[]
 for n,e in m['fileMetadata'].items():
  p=ROOT/n; s=p.stat(); actual={'sha256':sha(p),'size':s.st_size,'mtime_ns':s.st_mtime_ns}; rows.append({'path':n,'expected':e,'actual':actual,'matched':actual==e})
 inv=sorted(str(p.relative_to(ROOT)) for p in (ROOT/'src/ma-giau-lac').rglob('*') if p.is_file())
 configs=[]
 for p,h in [(Path('/tmp/mgl-isolated-qa.config.ts'),'9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9'),(Path('/tmp/mgl-isolated-vite.config.mts'),'e0268c78c63b7599a441fd21d61ac526dd314af4268e3a85a8cbfe782a73980f')]:
  configs.append({'path':str(p),'sha256':sha(p),'expectedSHA256':h,'matched':sha(p)==h})
 assert len(rows)==54 and all(x['matched'] for x in rows) and len(inv)==41 and inv==sorted(m['runtimeInventory']) and all(x['matched'] for x in configs)
 return {'UTC':utc(),'manifestSHA256':sha(MANIFEST),'authoritySHA256':sha(AUTHORITY),'fileCount':len(rows),'matchedCount':sum(x['matched'] for x in rows),'files':rows,'runtimeInventory':inv,'inventoryCount':len(inv),'inventoryMatched':True,'configs':configs}
def icon():
 b=json.loads(BINDING.read_text()); e=b['iconSupplementCurrentOnly']; p=ROOT/e['path']; s=p.lstat(); assert stat.S_ISREG(s.st_mode) and not p.is_symlink() and p.resolve()==p
 v={'sha256':sha(p),'size':s.st_size,'mtime_ns':s.st_mtime_ns}; assert v=={k:e[k] for k in v}
 return {'UTC':utc(),'path':e['path'],'expected':e,'actual':v,'currentOnly':True,'previousFailedRunProvenance':'UNKNOWN'}
def snapshot():
 dest=BASE/'input-snapshot'; dest.mkdir(exist_ok=False); m=json.loads(MANIFEST.read_text()); inputs=[(ROOT/n,n) for n in m['fileMetadata']]
 inputs += [(ROOT/'public/ma-giau-lac-icon.svg','public/ma-giau-lac-icon.svg'),(MANIFEST,'binding/source-freeze-13-manifest.json'),(AUTHORITY,'binding/SOURCE-AUTHORITY-ISOLATED.json'),(BINDING,'binding/03-root-execution-binding.json'),(ROOT/'docs/coordination/visual-review/mgl-favicon-network-diagnostic01/02-implementation-clarifications.md','binding/02-implementation-clarifications.md'),(Path('/tmp/mgl-isolated-qa.config.ts'),'config/mgl-isolated-qa.config.ts'),(Path('/tmp/mgl-isolated-vite.config.mts'),'config/mgl-isolated-vite.config.mts'),(Path('/tmp/mgl-favicon-network-diagnostic01-proposal.md'),'method/proposal.md'),(HARNESS,'method/diagnostic.mjs'),(Path(__file__),'method/supervisor.py')]
 rows=[]
 for p,n in inputs:
  d=dest/n; d.parent.mkdir(parents=True,exist_ok=True); data=p.read_bytes(); d.write_bytes(data); rows.append({'source':str(p),'copy':str(d),'sha256':sha(p),'copySHA256':sha(d),'bytes':len(data),'matched':sha(p)==sha(d)})
 assert all(r['matched'] for r in rows); dump(BASE/'input-copy-readback.json',rows)
def health():
 binding=json.loads(BINDING.read_text()); rows=[]
 for old in binding['healthNoFaviconGET']:
  route=old['path']; assert 'icon' not in route
  t=utc(); start=time.monotonic(); req=urllib.request.Request('http://127.0.0.1:5174'+route)
  with urllib.request.urlopen(req,timeout=3) as res: body=res.read(); status=res.status; headers=dict(res.headers)
  row={'path':route,'startedUTC':t,'endedUTC':utc(),'wallSeconds':time.monotonic()-start,'status':status,'headers':headers,'sha256':hashlib.sha256(body).hexdigest(),'bytes':len(body),'rootBindingBodySHA256':old['sha256']}
  row['sameAsRootBinding']=row['sha256']==old['sha256']; rows.append(row)
  assert status==200 and row['sameAsRootBinding'],row
  if route=='/': assert b'/src/ma-giau-lac/main.ts' in body
  if route=='/src/ma-giau-lac/main.ts': assert b'createGameRenderPipeline' in body
 return {'UTC':utc(),'faviconGET':False,'rows':rows,'passed':len(rows)==5}
assert not (BASE/'run').exists(),'Do not overwrite or rerun'
assert sha(HARNESS)==EXPECTED_HARNESS
assert sha(BINDING)=='c62c0510368d26f97438c900dce7e39d8183cd6af4668f7bbd27125d11516421'
assert sha(ROOT/'docs/coordination/visual-review/mgl-favicon-network-diagnostic01/02-implementation-clarifications.md')=='719877f7ff5c020de3327aef42ee53996db41c79684c1e9a0498979a71c2e478'
assert sha(Path('/tmp/mgl-favicon-network-diagnostic01-proposal.md'))=='d689053d5c3475be8603605ab9657c92f367272b66b3d059ec780796cbd134b6'
dump(BASE/'guard-before-supervisor.json',guard());dump(BASE/'icon-before-supervisor.json',icon());snapshot()
dump(BASE/'git-before.json',{'UTC':utc(),'status':subprocess.run(['git','status','--short'],cwd=ROOT,capture_output=True,text=True).stdout})
dump(BASE/'health-preflight.json',health())
dump(BASE/'guard-immediately-before-browser.json',guard());dump(BASE/'icon-immediately-before-browser.json',icon())
command=['node',str(HARNESS)]; started=utc(); t0=time.monotonic(); timedout=False; signals=[]; error=None
with (BASE/'stdout.txt').open('w') as out,(BASE/'stderr.txt').open('w') as err:
 p=subprocess.Popen(command,cwd=ROOT,stdout=out,stderr=err,start_new_session=True)
 pgid=os.getpgid(p.pid); assert pgid==p.pid
 dump(BASE/'owned-process.json',{'UTC':utc(),'PID':p.pid,'PGID':pgid,'startNewSession':True,'command':command,'cwd':str(ROOT),'absoluteBudgetSeconds':45,'deadlineMonotonic':t0+45})
 print(json.dumps({'stage':'LAUNCHED_ONE_DIAGNOSTIC','UTC':started,'ownedPID':p.pid,'ownedPGID':pgid,'harnessSHA256':sha(HARNESS)}),flush=True)
 try: code=p.wait(timeout=max(.001,45-(time.monotonic()-t0)))
 except subprocess.TimeoutExpired:
  timedout=True
  if p.poll() is None:
   assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGTERM);signals.append({'UTC':utc(),'signal':'SIGTERM','ownedPGID':pgid,'wallSeconds':time.monotonic()-t0})
  try: code=p.wait(timeout=.25)
  except subprocess.TimeoutExpired:
   if p.poll() is None:
    assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGKILL);signals.append({'UTC':utc(),'signal':'SIGKILL','ownedPGID':pgid,'wallSeconds':time.monotonic()-t0})
   code=p.wait(timeout=1)
 ended=utc(); wall=time.monotonic()-t0
postgood=False
try:
 dump(BASE/'guard-after-supervisor.json',guard());dump(BASE/'icon-after-supervisor.json',icon());postgood=True
except Exception as e:error={'message':str(e),'traceback':traceback.format_exc()}
dump(BASE/'git-after.json',{'UTC':utc(),'status':subprocess.run(['git','status','--short'],cwd=ROOT,capture_output=True,text=True).stdout})
r={'actualCommand':command,'cwd':str(ROOT),'startedUTC':started,'endedUTC':ended,'wallSeconds':wall,'NodeExitCode':code,'deadlineExceeded':timedout,'signals':signals,'ownedPID':p.pid,'ownedPGID':pgid,'sourceAndSupplementPostGuardMatched':postgood,'error':error,'supervisorExitCode':0 if code==0 and not timedout and postgood else 1,'previousNative13':'UNCHANGED_FAIL_0PASS_1FAIL_9NOTRUN','diagnosticRuns':1}
dump(BASE/'supervisor-result.json',r);print(json.dumps(r,ensure_ascii=False),flush=True);sys.exit(r['supervisorExitCode'])

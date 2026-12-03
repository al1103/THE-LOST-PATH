from pathlib import Path
import subprocess,sys,os,signal,time,json,datetime,hashlib
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH')
OUT=Path('/tmp/mgl-house-remaining-fixed01')
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat()
start=time.monotonic();started=utc();deadline_epoch_ms=int(time.time()*1000)+180000
assert len(sys.argv)==3,'Root03 bindingpath and SHA required'
assert Path(sys.argv[1]).resolve()==ROOT/'docs/coordination/visual-review/mgl-house-remaining-fixed01/03-root-execution-binding.json'
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()==sys.argv[2]
(OUT/'launch-once').mkdir(exist_ok=False)
cmd=['node',str(OUT/'runner.mjs'),sys.argv[1],sys.argv[2]]
env={**os.environ,'MGL_FIXED_OWNED_SUPERVISOR':'1','MGL_FIXED_DEADLINE_EPOCH_MS':str(deadline_epoch_ms)}
signals=[];expired=False
with (OUT/'stdout.log').open('x') as out,(OUT/'stderr.log').open('x') as err:
 p=subprocess.Popen(cmd,cwd=ROOT,stdin=subprocess.DEVNULL,stdout=out,stderr=err,start_new_session=True,env=env)
 pgid=os.getpgid(p.pid);assert pgid==p.pid
 (OUT/'owned-process.json').write_text(json.dumps({'startedUTC':started,'ownedPID':p.pid,'ownedPGID':pgid,'command':cmd,'cwd':str(ROOT),'absoluteMS':180000,'deadlineEpochMS':deadline_epoch_ms,'startNewSession':True,'stdin':'DEVNULL','stdout':'stdout.log','stderr':'stderr.log'},indent=2)+'\n')
 print(json.dumps({'type':'FIXED01_ONE_PROCESS_LAUNCHED','ownedPID':p.pid,'ownedPGID':pgid,'startedUTC':started,'deadlineEpochMS':deadline_epoch_ms}),flush=True)
 try:code=p.wait(timeout=max(.001,180-(time.monotonic()-start)))
 except subprocess.TimeoutExpired:
  expired=True
  if p.poll() is None:
   assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGTERM);signals.append({'signal':'SIGTERM','UTC':utc(),'ownedPGID':pgid})
  try:code=p.wait(timeout=.25)
  except subprocess.TimeoutExpired:
   if p.poll() is None:
    assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGKILL);signals.append({'signal':'SIGKILL','UTC':utc(),'ownedPGID':pgid})
   code=p.wait(timeout=1)
r={'startedUTC':started,'endedUTC':utc(),'wallSeconds':time.monotonic()-start,'actualNodeExitCode':code,'hardDeadlineExceeded':expired,'signals':signals,'ownedPID':p.pid,'ownedPGID':pgid,'cleanupClaim':'TIMEOUT_UNKNOWN' if expired else 'Inspect rawclosemarkers;noGPUdisposalclaim','supervisorExitCode':0 if code==0 and not expired else 1}
(OUT/'supervisor-result.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({'type':'FIXED01_OWNED_PROCESS_STOP',**r}),flush=True);sys.exit(r['supervisorExitCode'])

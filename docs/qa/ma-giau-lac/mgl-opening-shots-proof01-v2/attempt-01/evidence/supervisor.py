from pathlib import Path
import subprocess,sys,os,signal,time,json,datetime,hashlib
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH');OUT=Path('/tmp/mgl-opening-shots-proof01-v2')
start=time.monotonic();epoch=int(time.time()*1000);started=datetime.datetime.now(datetime.timezone.utc).isoformat()
assert len(sys.argv)==3
assert Path(sys.argv[1]).resolve()==ROOT/'docs/coordination/visual-review/mgl-opening-shots-proof01-v2/03-root-execution-binding.json'
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()==sys.argv[2]
(OUT/'launch-once').mkdir(exist_ok=False)
env={**os.environ,'MGL_PROOF_OWNED_SUPERVISOR':'1','MGL_PROOF_SETUP_END_EPOCH_MS':str(epoch+60000),'MGL_PROOF_BATCH_END_EPOCH_MS':str(epoch+360000)}
cmd=['node',str(OUT/'runner.mjs'),sys.argv[1],sys.argv[2]];signals=[];expired=False
with (OUT/'stdout.log').open('x') as out,(OUT/'stderr.log').open('x') as err:
 p=subprocess.Popen(cmd,cwd=ROOT,stdin=subprocess.DEVNULL,stdout=out,stderr=err,start_new_session=True,env=env);pgid=os.getpgid(p.pid);assert pgid==p.pid
 (OUT/'owned-process.json').write_text(json.dumps({'startedUTC':started,'ownedPID':p.pid,'ownedPGID':pgid,'command':cmd,'cwd':str(ROOT),'setupMS':60000,'batchMS':360000,'caseMS':30000,'absoluteEpochMS':epoch+360000,'startNewSession':True},indent=2)+'\n');print(json.dumps({'type':'PROOF01V2_OWNED_PROCESS_STARTED','ownedPID':p.pid,'startedUTC':started}),flush=True)
 try:code=p.wait(timeout=max(.001,360-(time.monotonic()-start)))
 except subprocess.TimeoutExpired:
  expired=True
  if p.poll() is None:
   assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGTERM);signals.append({'signal':'SIGTERM','ownedPGID':pgid})
  try:code=p.wait(timeout=.25)
  except subprocess.TimeoutExpired:
   if p.poll() is None:
    assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGKILL);signals.append({'signal':'SIGKILL','ownedPGID':pgid})
   code=p.wait(timeout=1)
r={'startedUTC':started,'endedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'wallSeconds':time.monotonic()-start,'actualNodeExitCode':code,'deadlineExceeded':expired,'signals':signals,'ownedPID':p.pid,'ownedPGID':pgid,'cleanupClaim':'TIMEOUT_UNKNOWN' if expired else 'See actualcleanup;noresourceleakproof','supervisorExitCode':0 if code==0 and not expired else 1}
(OUT/'supervisor-result.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({'type':'PROOF01V2_OWNED_PROCESS_STOP',**r}),flush=True);sys.exit(r['supervisorExitCode'])

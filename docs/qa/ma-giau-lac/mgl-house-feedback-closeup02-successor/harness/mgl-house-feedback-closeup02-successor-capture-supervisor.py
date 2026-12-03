from pathlib import Path
import subprocess,sys,os,signal,time,json,datetime,hashlib
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH')
OUT=Path('/tmp/mgl-house-feedback-closeup02-successor')
assert len(sys.argv)==3,'Root03 bindingpath and SHA required'
assert Path(sys.argv[1]).resolve()==ROOT/'docs/coordination/visual-review/mgl-house-feedback-closeup02-successor/03-root-execution-binding.json'
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()==sys.argv[2]
assert not (OUT/'capture-supervisor-result.json').exists(),'No completed stage replay'
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat()
cmd=['node','/tmp/mgl-house-feedback-closeup02-successor-capture.mjs',sys.argv[1],sys.argv[2]]
start=time.monotonic();started=utc();signals=[];expired=False
p=subprocess.Popen(cmd,cwd=ROOT,stdin=sys.stdin,stdout=sys.stdout,stderr=sys.stderr,start_new_session=True)
pgid=os.getpgid(p.pid);assert pgid==p.pid
(OUT/'capture-owned-process.json').write_text(json.dumps({'startedUTC':started,'ownedPID':p.pid,'ownedPGID':pgid,'command':cmd,'absoluteMS':600000,'startNewSession':True},indent=2)+'\n')
try:code=p.wait(timeout=max(.001,600-(time.monotonic()-start)))
except subprocess.TimeoutExpired:
 expired=True
 if p.poll() is None:
  assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGTERM);signals.append({'signal':'SIGTERM','UTC':utc(),'ownedPGID':pgid})
 try:code=p.wait(timeout=.25)
 except subprocess.TimeoutExpired:
  if p.poll() is None:
   assert os.getpgid(p.pid)==pgid==p.pid;os.killpg(pgid,signal.SIGKILL);signals.append({'signal':'SIGKILL','UTC':utc(),'ownedPGID':pgid})
  code=p.wait(timeout=1)
r={'startedUTC':started,'endedUTC':utc(),'wallSeconds':time.monotonic()-start,'actualNodeExitCode':code,'hardDeadlineExceeded':expired,'signals':signals,'ownedPID':p.pid,'ownedPGID':pgid,'cleanupClaim':'TIMEOUT_UNKNOWN' if expired else 'See actualclosemarkers/result;noGPUdisposalclaim','supervisorExitCode':0 if code==0 and not expired else 1}
(OUT/'capture-supervisor-result.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({'type':'OWNED_CAPTURE_SUPERVISOR_STOP',**r}),flush=True);sys.exit(r['supervisorExitCode'])

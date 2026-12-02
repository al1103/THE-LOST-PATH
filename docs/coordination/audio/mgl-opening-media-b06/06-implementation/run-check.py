from pathlib import Path
import subprocess,json,datetime,time,sys
root=Path('/tmp/mgl-opening-media-b06-implementation');label=sys.argv[1];cmd=sys.argv[2:];repo='/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH'
assert not (root/(label+'.result.json')).exists(),'preserve completed stages'
start=datetime.datetime.now(datetime.timezone.utc).isoformat();t=time.monotonic();p=subprocess.run(cmd,cwd=repo,capture_output=True,text=True,timeout=180);end=datetime.datetime.now(datetime.timezone.utc).isoformat();(root/(label+'.stdout.log')).write_text(p.stdout);(root/(label+'.stderr.log')).write_text(p.stderr);result={'command':cmd,'cwd':repo,'startUTC':start,'endUTC':end,'wallSeconds':time.monotonic()-t,'exitCode':p.returncode};(root/(label+'.result.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result));print(p.stdout);print(p.stderr);raise SystemExit(p.returncode)

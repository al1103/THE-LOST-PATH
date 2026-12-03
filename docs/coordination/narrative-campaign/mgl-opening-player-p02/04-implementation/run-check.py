from pathlib import Path
import sys,subprocess,json,datetime,time,shlex
root=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH');out=Path('/tmp/mgl-opening-player-p02-implementation')
name=sys.argv[1];argv=sys.argv[2:];assert argv
log=out/'logs'/(name+'.log');record=out/'logs'/(name+'.json');assert not log.exists() and not record.exists()
start=datetime.datetime.now(datetime.timezone.utc).isoformat();clock=time.monotonic()
with log.open('wb') as f:
 p=subprocess.run(argv,cwd=root,stdout=f,stderr=subprocess.STDOUT)
result={'stage':name,'command':shlex.join(argv),'argv':argv,'cwd':str(root),'startUTC':start,'endUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'elapsedSeconds':round(time.monotonic()-clock,6),'exitCode':p.returncode,'log':str(log)}
record.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result));print(log.read_text())
sys.exit(p.returncode)

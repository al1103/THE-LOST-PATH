import json, math, time, hashlib
from pathlib import Path
import numpy as np
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH')
FILES=['src/ma-giau-lac/flashlight/index.ts','src/ma-giau-lac/flashlight/geometry.ts','src/ma-giau-lac/contracts.ts','src/ma-giau-lac/core/player.ts']
def source_manifest():return {p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in FILES}
MANIFEST=source_manifest()
assert MANIFEST[FILES[0]]=='08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce'
assert MANIFEST[FILES[1]]=='f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092'
D=json.loads(Path('/tmp/mgl04e2-geometry.json').read_text());P=np.array([p['v'] for p in D['points']]);F=np.array([p['focus'] for p in D['points']]);H=np.array([p['head'] for p in D['points']]);HAND=np.array([p['hand'] for p in D['points']]);LENS=np.array(D['lens']);PALM=next(m for m in D['meshes'] if m['name']=='right-palm-forearm')
PIV=np.array([.066,-.023,.088]);END=np.array([.223,-.247,.43]);A=(END-PIV)/np.linalg.norm(END-PIV);LAT=np.array([1.,0,0])-A*A[0];LAT/=np.linalg.norm(LAT);DEV=np.cross(A,LAT)
MOVE=np.array([(i-PALM['start']>=60 and i-PALM['start']!=120) if p['mesh']=='right-palm-forearm' else p['mesh'] in ['right-sleeve-cuff','right-sleeve-stitched-seam'] for i,p in enumerate(D['points'])])
CENTERS=np.array([[.068,-.034,.111],[.075,-.05,.137],[.084,-.066,.163],[.129,-.132,.265],[.223,-.247,.43]])
TAN=math.tan(math.radians(34));WIDTH=TAN*1.6;EYE=.95
LIMIT=11200;CPU_LIMIT=30.;WALL_LIMIT=45.;count=0;pool=[];best_merit=None;best_physical=None;rounds=[];budget_reason=None;active_weight=1000.;start_cpu=None;start_wall=None;CURRENT_SEED=-1
# Exp-map SO(3), no Euler grid. Matrix convention: row points times R.T.
def skew(v):return np.array([[0.,-v[2],v[1]],[v[2],0.,-v[0]],[-v[1],v[0],0.]])
def aa(axis,angle):
 K=skew(axis);return np.eye(3)+math.sin(angle)*K+(1-math.cos(angle))*(K@K)
def exp(v):
 n=float(np.linalg.norm(v));return np.eye(3)+skew(v) if n<1e-10 else aa(v/n,n)
def align(a,b):
 cross=np.cross(a,b);n=np.linalg.norm(cross);dot=float(np.clip(a@b,-1,1))
 if n<1e-10:return np.eye(3) if dot>0 else aa(np.array([1.,0,0]) if abs(a[0])<.9 else np.array([0.,0,1.]),math.pi)
 return aa(cross/n,math.atan2(n,dot))
def deformation(alpha,beta):
 J=aa(LAT,alpha)@aa(DEV,beta);V=P.copy();V[MOVE]=(P[MOVE]-PIV)@J.T+PIV;return V,J

def seed_q(alpha,beta,target):
 _,J=deformation(alpha,beta);r=align(J@A,np.array([0.,-1.,0.]));beam=r@np.array([0.,0.,-1.]);theta=math.atan2(target[0],target[1])-math.atan2(beam[0],beam[2]);return aa(np.array([0.,1.,0.]),theta)@r

def seed_t(R,alpha,beta):
 V,J=deformation(alpha,beta);V=V@R.T;head=V[H];lens=R@LENS;cs=((CENTERS-PIV)@J.T+PIV)@R.T
 lo=np.array([-.228-V[:,0].min(),.057-EYE-V[:,1].min(),-.228-V[:,2].min()]);hi=np.array([.228-V[:,0].max(),10.,.228-V[:,2].max()]);lo[[0,2]]=np.maximum(lo[[0,2]],-.210-lens[[0,2]]);hi[[0,2]]=np.minimum(hi[[0,2]],.210-lens[[0,2]]);lo[1]=max(lo[1],.075-EYE-lens[1]);lo[0]=max(lo[0],-cs[:,0].min());hi[2]=min(hi[2],-.036-head[:,2].max(),-.036-V[MOVE,2].max())
 z=lo[2]+.0005 if lo[2]+.001<hi[2] else (lo[2]+hi[2])/2
 hd=-head[:,2]-z;lo[0]=max(lo[0],np.max(-.94*WIDTH*hd-head[:,0]));hi[0]=min(hi[0],np.min(.94*WIDTH*hd-head[:,0]));lo[1]=max(lo[1],np.max(-.94*TAN*hd-head[:,1]));hi[1]=min(hi[1],np.min(.94*TAN*hd-head[:,1]));return np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,z])

BEST=json.loads(Path('/tmp/mgl04e2-continuous-result.json').read_text())['bestFeasible'];seeds=[(np.array(BEST['rotationMatrix']),np.array(BEST['position']),0.,0.,'rigid-best-warm')]
DESIGNS=[(-60,-20,(-1,0)),(60,20,(-1,0)),(-75,-10,(-1,0)),(75,10,(-1,0)),(-80,-25,(-1,0)),(80,25,(-1,0)),(-70,0,(-.7,-.7)),(70,0,(-.7,-.7)),(-75,20,(-.25,-.97)),(75,-20,(-.25,-.97)),(50,20,(-1,0))]
for alpha,beta,target in DESIGNS:
 a,b=math.radians(alpha),math.radians(beta);R=seed_q(a,b,target);seeds.append((R,seed_t(R,a,b),a,b,f'geometry-down-{alpha}-{beta}-{target}'))
class BudgetDone(Exception):pass

def evaluate(x,seed,register=True):
 global count,pool,best_merit,best_physical,budget_reason
 if count>=LIMIT:budget_reason='evaluation_limit';raise BudgetDone()
 if time.process_time()-start_cpu>=CPU_LIMIT:budget_reason='cpu_limit';raise BudgetDone()
 if time.monotonic()-start_wall>=WALL_LIMIT:budget_reason='wall_limit';raise BudgetDone()
 count+=1;R0,t0,alpha0,beta0,name=seed;R=exp(x[:3])@R0;t=t0+x[3:6];alpha=alpha0+x[6];beta=beta0+x[7];V,J=deformation(alpha,beta);W=V@R.T+t;L=R@LENS+t;dep=-W[:,2];good=(dep>.035)&(dep<90);safe_dep=np.maximum(dep,1e-8);nx=W[:,0]/safe_dep/WIDTH;ny=W[:,1]/safe_dep/TAN;inside=good&(np.abs(nx)<1)&(np.abs(ny)<1);hd=dep[H];head_max=max(float(np.max(np.abs(nx[H]))),float(np.max(np.abs(ny[H]))));min_body=float(np.min(.23-np.abs(W[:,[0,2]])));min_floor=float(W[:,1].min()+EYE-.055);min_lens=float(min(.23-abs(L[0]),.23-abs(L[2]),L[1]+EYE-.055));vis=F&good
 if vis.any():area=float(np.ptp(np.clip(nx[vis],-1,1))*np.ptp(np.clip(ny[vis],-1,1))/4)
 else:area=4.
 counts=[];areas=[];visibility_viol=[]
 for i in range(5):
  m=HAND==i;counts.append(int(inside[m].sum()));visible_index=np.maximum(np.maximum(np.abs(nx[m]),np.abs(ny[m])),np.where(good[m],0.,1000.));k=7 if i==0 else 99;visibility_viol.append(max(0.,float(np.partition(visible_index,k)[k])-1)*.04);visible=m&good
  areas.append(float(np.ptp(np.clip(nx[visible],-1,1))*np.ptp(np.clip(ny[visible],-1,1))/4) if visible.any() else 0.)
 forearm=((END-PIV)@J.T)@R.T;cs=((CENTERS-PIV)@J.T+PIV)@R.T+t;min_move_depth=float(dep[MOVE].min());end_dy=float(forearm[1]);min_right=float(cs[:,0].min());joint_bound=max(0.,abs(alpha)-math.radians(80),abs(beta)-math.radians(25));viol=np.array([max(0,.002-min_body),max(0,.002-min_floor),max(0,.020-min_lens),max(0,.036-hd.min()),max(0,head_max-.94)*.10,max(0,area-.40)*.08,*visibility_viol,*[max(0,.001-a)*10 for a in areas[1:]],max(0,end_dy+.05),max(0,-min_right),max(0,.036-min_move_depth),joint_bound*.05]);score=area+active_weight*float(viol@viol)
 # Exact raw hard comparisons, never pick a penalty-only winner.
 physical=min_body>=.002 and min_floor>=.002 and min_lens>=.020
 projection=hd.min()>.035 and head_max<=.94 and area<=.4 and counts[0]>=8 and min(counts[1:])>=100 and min(areas[1:])>=.001
 anatomy=end_dy<=-.05 and min_right>=0 and min_move_depth>=.036 and joint_bound<=1e-12
 raw={'seed':name,'evaluation':count,'score':score,'area':area,'counts':counts,'fingerBboxPixels':[a*1280*800 for a in areas[1:]],'headMax':head_max,'minHeadDepth':float(hd.min()),'bodyMinimumWall':min_body,'bodyMinimumFloor':min_floor,'lensMinimumSolid':min_lens,'forearmEndDeltaYBodyWorld':end_dy,'forearmCenterlineMinXBodyWorld':min_right,'movedForearmMinCameraDepth':min_move_depth,'alphaDeg':math.degrees(alpha),'betaDeg':math.degrees(beta),'rotationMatrix':R.tolist(),'translation':t.tolist(),'x':x.tolist(),'violations':viol.tolist(),'physical':physical,'projection':projection,'anatomyGuards':anatomy,'scope':'PhaseA only; body/world axes equal camera axes at pitch0/yaw0. Not torso/triangle-selfintersection proof.'}
 if best_merit is None or (sum(viol**2),area)<(sum(np.array(best_merit['violations'])**2),best_merit['area']):best_merit=raw
 if physical and anatomy and (best_physical is None or area<best_physical['area']):best_physical=raw
 if physical and projection and anatomy:
  duplicate=any(np.linalg.norm(np.array(c['translation'])-t)<.003 and np.linalg.norm(np.array(c['rotationMatrix'])-R)<.03 and abs(c['alphaDeg']-raw['alphaDeg'])<2 and abs(c['betaDeg']-raw['betaDeg'])<2 for c in pool)
  if not duplicate:pool.append(raw);pool.sort(key=lambda c:c['area']);pool=pool[:8]
 return score

def nm(x,seed,maxeval,step):
 before=count;n=len(x);simp=[x.copy()]+[x+np.eye(n)[i]*step[i] for i in range(n)];values=[evaluate(p,seed) for p in simp]
 while count-before<maxeval:
  idx=np.argsort(values);simp=[simp[i] for i in idx];values=[values[i] for i in idx];middle=np.mean(simp[:-1],axis=0);r=2*middle-simp[-1];fr=evaluate(r,seed)
  if count-before>=maxeval:break
  if fr<values[0]:
   e=3*middle-2*simp[-1];fe=evaluate(e,seed);simp[-1],values[-1]=(e,fe) if fe<fr else (r,fr)
  elif fr<values[-2]:simp[-1],values[-1]=r,fr
  else:
   c=middle+.5*((r if fr<values[-1] else simp[-1])-middle);fc=evaluate(c,seed)
   if fc<min(fr,values[-1]):simp[-1],values[-1]=c,fc
   else:
    for j in range(1,n+1):
     if count-before>=maxeval:break
     simp[j]=simp[0]+.5*(simp[j]-simp[0]);values[j]=evaluate(simp[j],seed)
  if np.max(np.abs(np.array(simp)-simp[0]))<1e-7:break
 return simp[int(np.argmin(values))]

start_wall=time.monotonic();start_cpu=time.process_time();started=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime());status='BATCH_COMPLETE_NO_CERTIFIED_CANDIDATE'
try:
 for si,seed in enumerate(seeds):
  CURRENT_SEED=si;x=np.zeros(8);begin=count
  for weight in [1000.,10000.,100000.,1000000.]:
   active_weight=weight;step=np.array([.10,.10,.10,.012,.012,.012,.10,.07]) if weight==1000 else np.array([.025,.025,.025,.003,.003,.003,.025,.015]);x=nm(x,seed,200,step)
  rounds.append({'seed':seed[4],'evaluations':count-begin,'endX':x.tolist(),'candidateCount':len(pool),'bestPhysicalArea':best_physical['area'] if best_physical else None})
 # Refinement cap uses current strongest raw-feasibility point; at most4x400.
 for refinement in range(4):
  pick=(pool[0] if pool else best_physical if best_physical else best_merit);seed=next(s for s in seeds if s[4]==pick['seed']);active_weight=1000000.;x=nm(np.array(pick['x']),seed,400,np.array([.015,.015,.015,.0015,.0015,.0015,.015,.008]));rounds.append({'refinement':refinement,'evaluations':count,'candidateCount':len(pool)})
except BudgetDone:status='BOUNDED_SEARCH_STOPPED_'+str(budget_reason)
finally:
 cpu=time.process_time()-start_cpu;wall=time.monotonic()-start_wall;after=source_manifest();out={'status':status,'startedUTC':started,'endedUTC':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'evaluations':count,'cpuSeconds':cpu,'wallSeconds':wall,'budget':{'maxEvaluations':LIMIT,'maxCpuSeconds':CPU_LIMIT,'maxWallSeconds':WALL_LIMIT,'stopReason':budget_reason},'sourceRoot':str(ROOT),'sourceBefore':MANIFEST,'sourceAfter':after,'sourceStable':after==MANIFEST,'restGeometryHash':hashlib.sha256(Path('/tmp/mgl04e2-geometry.json').read_bytes()).hexdigest(),'qAndTReoptimized':True,'jointLimitsDeg':{'flex':[-80,80],'deviation':[-25,25]},'geometry':{'vertices':len(P),'movedVertices':int(MOVE.sum()),'removedMeshes':0,'restIndicesUnchanged':True,'scale':1},'coordinateFrame':'Body/world axes, phaseA pitch0/yaw0 coincide with camera. Right=+X,up=+Y,forward=-Z. No all-pitch claim.','fixture':{'eye':.95,'faceDistance':.23,'floorTop':.055,'fov':68,'viewport':[1280,800],'near':.035},'poolStatus':'UNCERTIFIED: physical+projection+anatomy-proxy only. Await full-solid counterexample/selfintersection/torso proof. No SAFE label.','candidatePool':pool,'bestPhysicalAnatomy':best_physical,'leastConstraintViolation':best_merit,'rounds':rounds}
 Path('/tmp/mgl04e3-search-result.json').write_text(json.dumps(out,indent=2));print(json.dumps({k:v for k,v in out.items() if k not in ['candidatePool','rounds','leastConstraintViolation']},indent=2),flush=True)
 if not after==MANIFEST:raise RuntimeError('source drift')

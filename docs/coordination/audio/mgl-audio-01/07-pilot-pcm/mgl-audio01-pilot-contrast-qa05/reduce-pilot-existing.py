from pathlib import Path
import hashlib,json,datetime
import numpy as np

OUT=Path('/tmp/mgl-audio01-pilot-contrast-qa05')
# QA05 adaptation of Agent06 existing-PCM reducer; no source execution/render/playback.
import sys
ROOT=Path('/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH')
MANIFEST=ROOT/'docs/coordination/audio/mgl-audio-01/source-freeze-8-audio-pilot-manifest.json'
EXPECTED_MANIFEST='eb8f692cab414d603dae2d3a6496734a951166da1fcd2f91e1bcfa55253f0dbd'
CONTRACT_AFTER='8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b'
ALLOWED_ADDITIONS={'src/ma-giau-lac/content/cutscene-text.ts','src/ma-giau-lac/content/cutscene-text.test.ts'}
FROZEN=json.loads(MANIFEST.read_text())
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def source_guard():
    records=[]
    for name,expected in FROZEN['fileMetadata'].items():
        if name=='src/ma-giau-lac/contracts.ts': continue
        p=ROOT/name; st=p.stat(); actual={'sha256':sha(p),'mtime_ns':st.st_mtime_ns,'size':st.st_size}
        records.append({'path':name,'expected':expected,'actual':actual,'matched':actual==expected})
    inventory=sorted(str(p.relative_to(ROOT)) for p in (ROOT/'src/ma-giau-lac').rglob('*') if p.is_file())
    missing=sorted(set(FROZEN['runtimeInventory'])-set(inventory)); extras=sorted(set(inventory)-set(FROZEN['runtimeInventory']))
    result={'files':records,'matchedCount':sum(r['matched'] for r in records),'expectedExistingNonContractCount':43,'runtimeInventory':inventory,'base31AllPresent':not missing,'missingBasePaths':missing,'authorizedAdditionsObserved':extras,'unexpectedExtras':sorted(set(extras)-ALLOWED_ADDITIONS),'actualInventoryCount':len(inventory),'contractsAuthorizedAfterHash':sha(ROOT/'src/ma-giau-lac/contracts.ts'),'contractsAfterBindingMatches':sha(ROOT/'src/ma-giau-lac/contracts.ts')==CONTRACT_AFTER,'manifestSHA256':sha(MANIFEST)}
    result['allMatched']=len(records)==43 and all(r['matched'] for r in records) and not missing and not result['unexpectedExtras'] and result['contractsAfterBindingMatches'] and result['manifestSHA256']==EXPECTED_MANIFEST
    if not result['allMatched']: raise RuntimeError('STOP unrelated-source/inventory drift: '+json.dumps(result,ensure_ascii=False))
    return result

(OUT/'before-guard.json').write_text(json.dumps(source_guard(),ensure_ascii=False,indent=2)+'\n')
ROOTS={44100:Path('/tmp/mgl-audio01-pilot-pcm'),48000:Path('/tmp/mgl-audio01-pilot-pcm')}
BEDS={44100:Path('/tmp/mgl-audio01-pilot-pcm'),48000:Path('/tmp/mgl-audio01-pilot-pcm')}
DURATIONS={'interact':.12,'map-found':.38,'torch-toggle':.055}

def db(x): return float(20*np.log10(x)) if x>0 else None

def stat(x):
    if x.size==0: return None
    peak=float(np.max(np.abs(x))); rms=float(np.sqrt(np.mean(x*x)))
    return {'peak':peak,'peakDbFS':db(peak),'rms':rms,'rmsDbFS':db(rms),'mean':float(np.mean(x)),'nonFinite':int(np.count_nonzero(~np.isfinite(x)))}

def pair(c,b):
    d=c-b; cs=stat(c); bs=stat(b); ds=stat(d)
    return {'composite':cs,'bedScaled':bs,'incrementalResidual':ds,'compositeOverBedDb':cs['rmsDbFS']-bs['rmsDbFS'] if cs['rmsDbFS'] is not None and bs['rmsDbFS'] is not None else None,'residualOverBedDb':ds['rmsDbFS']-bs['rmsDbFS'] if ds['rmsDbFS'] is not None and bs['rmsDbFS'] is not None else None}

inputs=[]; rows=[]; runNotes=[]; alignment=[]
for rate,folder in ROOTS.items():
    traces=[]
    for line in (folder/'trace.log').read_text().splitlines():
        if line.startswith('PCM_TRACE '): traces.append(json.loads(line[10:]))
    traces=[t for t in traces if t['sampleRate']==rate and t['recipe']=='near-cues']
    warm=any(t['stage']=='warmup:interact:origin' and t['time']==0 for t in traces)
    if not warm: raise RuntimeError('STOP expected actual interact warm-up at0 missing')
    switch=next(t['time'] for t in traces if t['stage']=='action:12')
    if switch!=next(t['time'] for t in traces if t['stage']=='volume:0.55'): raise RuntimeError('STOP volume/action trace mismatch')
    files=[BEDS[rate]/f'{rate}-bed-ch{ch}.f32le' for ch in range(2)]+[folder/f'{rate}-near-cues-ch{ch}.f32le' for ch in range(2)]
    for file in [*files,Path('/tmp/mgl-audio01-pilot-render.mjs'),folder/'trace.log',folder/'run-result.json',folder/'results.json',folder/'scope.json']:
        inputs.append({'path':str(file),'bytes':file.stat().st_size,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()})
    c=np.stack([np.fromfile(files[ch+2],dtype='<f4').astype(np.float64) for ch in range(2)])
    b=np.stack([np.fromfile(files[ch],dtype='<f4')[:c.shape[1]].astype(np.float64) for ch in range(2)])
    times=np.arange(c.shape[1],dtype=np.float64)/rate
    gain=1-.45*np.clip((times-switch)/.008,0,1)
    b*=gain
    events=[t for t in traces if t['stage'].startswith('cue:')]
    first=int(round(events[0]['time']*rate))
    alignment.append({'sampleRate':rate,'warmupAtZero':warm,'preFirstCue':stat(c[:,int(.35*rate):first-int(.003*rate)]-b[:,int(.35*rate):first-int(.003*rate)]),'settledQuietAfterRamp':stat(c[:,int((switch+.04)*rate):int((switch+.4)*rate)]-b[:,int((switch+.04)*rate):int((switch+.4)*rate)]),'volumeSwitchTraceTime':switch,'baselineVolumeEnvelope':'1 before trace switch; linear 1->.55 during 8ms; .55 afterwards'})
    touch=1 if warm else 0
    for e in events:
        _,cue,label,volume=e['stage'].split(':'); level=float(volume.removeprefix('volume'))
        if level not in (1.,.55): raise RuntimeError('STOP unexpected trace volume')
        variant=touch%2 if cue=='interact' else 0
        if cue=='interact': touch+=1
        t=e['time']; start=int(round(t*rate)); duration=DURATIONS[cue]; end=int(round((t+duration+.08)*rate))
        cw=c[:,start:end]; bw=b[:,start:end]; dw=cw-bw
        active=np.flatnonzero(np.max(np.abs(dw),axis=0)>=.001)
        activeResult=None
        if active.size:
            i=int(active[0]); j=int(active[-1]+1)
            activeResult={'firstSeconds':t+i/rate,'lastSecondsExclusive':t+j/rate,'onsetDelayMs':i/rate*1000,'durationMs':(j-i)/rate*1000,**pair(cw[:,i:j],bw[:,i:j])}
        width=int(round(.02*rate)); hop=max(1,int(round(.005*rate))); frames=[]
        for off in range(0,max(1,cw.shape[1]-width+1),hop):
            if off+width>cw.shape[1]: break
            frames.append({'startSeconds':t+off/rate,**pair(cw[:,off:off+width],bw[:,off:off+width])})
        strongest=max(frames,key=lambda f:f['incrementalResidual']['rms']); off=int(round((strongest['startSeconds']-t)*rate))
        taper=np.hanning(width); df=np.fft.rfft(dw[:,off:off+width]*taper,axis=1); bf=np.fft.rfft(bw[:,off:off+width]*taper,axis=1); freq=np.fft.rfftfreq(width,1/rate)
        bands=[]
        for low,high in [(50,300),(300,1000),(1000,2000),(2000,4000),(1000,4000),(4000,8000)]:
            mask=(freq>=low)&(freq<high); de=float(np.sum(np.abs(df[:,mask])**2)); be=float(np.sum(np.abs(bf[:,mask])**2))
            bands.append({'Hz':[low,high],'residualToBedEnergyDb':float(10*np.log10(de/be)) if de>0 and be>0 else None})
        preStart=max(0,start-int(.05*rate)); preEnd=max(preStart,start-int(.003*rate))
        row={'sampleRate':rate,'warmupAtZero':warm,'cue':cue,'fixture':label,'volume':level,'touchVariant':variant if cue=='interact' else None,'traceActionSeconds':t,'sourceDurationSeconds':duration,'position':{'missing':None,'origin':[0,0,0],'one-metre':[0,0,-1],'reach':[0,0,-2.2]}.get(label),'baselineScale':level,'beforeActionResidual':stat(c[:,preStart:preEnd]-b[:,preStart:preEnd]),'searchWindow':{'startSeconds':t,'endSeconds':t+duration+.08,**pair(cw,bw)},'activeMinus60dBFSProxy':activeResult,'strongest20ms':strongest,'strongest20msBands':bands}
        rows.append(row)
    runNotes.append({'sampleRate':rate,'harness':json.loads((folder/'run-result.json').read_text()),'scope':json.loads((folder/'scope.json').read_text()),'completedNearResults':json.loads((folder/'results.json').read_text())})
result={'createdUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'QA05 adaptation of Agent06 reducer. Pilot actual module42ca; both-rate public interact warm-up at0. Existing PCM only. Actual trace action times; stereo RMS; scaled bed output after volume switch. D=C-B is nonlinear incremental residual, not isolated stem. Active max-ear abs(D)>=.001 bounding preserves internal gaps. Strongest20ms selected by residual RMS, hop5ms, diagnostic only. No source import/execution, render, playback or source changes.','inputs':inputs,'alignment':alignment,'runNotes':runNotes,'rows':rows}
p=OUT/'near-contrast-results.json'; p.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'output':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'rows':len(rows),'alignment':alignment},ensure_ascii=False))
for r in rows:
    a=r['activeMinus60dBFSProxy']; w=r['strongest20ms']; mid=next(v['residualToBedEnergyDb'] for v in r['strongest20msBands'] if v['Hz']==[1000,4000])
    print(json.dumps({'rate':r['sampleRate'],'cue':r['cue'],'fixture':r['fixture'],'volume':r['volume'],'variant':r['touchVariant'],'time':r['traceActionSeconds'],'preResidualPeak':r['beforeActionResidual']['peakDbFS'],'activeMs':a['durationMs'] if a else None,'activeResidualRms':a['incrementalResidual']['rmsDbFS'] if a else None,'activeDoverB':a['residualOverBedDb'] if a else None,'activeCoverB':a['compositeOverBedDb'] if a else None,'strong20DoverB':w['residualOverBedDb'],'strong20Dpeak':w['incrementalResidual']['peakDbFS'],'strong20_1to4kRatio':mid},ensure_ascii=False))

# Controls: same reducer windows, exact action traces, only isolated-in-time first
# footstep(.5) and toggle(1); stress later is a multi-cue composite, not a stem.
controlRows=[]; controlAlignment=[]
alltraces=[json.loads(line[10:]) for line in Path('/tmp/mgl-audio01-pilot-pcm/trace.log').read_text().splitlines() if line.startswith('PCM_TRACE ')]
for rate in (44100,48000):
    folder=Path('/tmp/mgl-audio01-pilot-pcm')
    traces=[t for t in alltraces if t['sampleRate']==rate and t['recipe']=='controls-stress']
    if not any(t['stage']=='warmup:interact:origin' and t['time']==0 for t in traces): raise RuntimeError('STOP controls expected public warm-up missing')
    controlsFiles=[folder/f'{rate}-controls-stress-ch{ch}.f32le' for ch in range(2)]
    for file in controlsFiles: inputs.append({'path':str(file),'bytes':file.stat().st_size,'sha256':sha(file)})
    c=np.stack([np.fromfile(file,dtype='<f4').astype(np.float64) for file in controlsFiles])
    b=np.stack([np.fromfile(folder/f'{rate}-bed-ch{ch}.f32le',dtype='<f4')[:c.shape[1]].astype(np.float64) for ch in range(2)])
    if c.shape!=(2,rate*8): raise RuntimeError('STOP controls PCM shape')
    first=next(t['time'] for t in traces if t['stage']=='action:0.5')
    controlAlignment.append({'sampleRate':rate,'warmupAtZero':True,'preFirstCue':stat(c[:,int(.35*rate):int(round(first*rate))-int(.003*rate)]-b[:,int(.35*rate):int(round(first*rate))-int(.003*rate)]),'baselineVolumeEnvelope':'1 throughout analyzed first footstep/toggle; analyzed windows end before pause/mute/stress'})
    for stage,cue,duration in [('action:0.5','footstep',.14),('action:1','torch-toggle',.055)]:
        event=next(t for t in traces if t['stage']==stage); t=event['time']; start=int(round(t*rate)); end=int(round((t+duration+.08)*rate)); cw=c[:,start:end]; bw=b[:,start:end]; dw=cw-bw
        active=np.flatnonzero(np.max(np.abs(dw),axis=0)>=.001); activeResult=None
        if active.size:
            i=int(active[0]); k=int(active[-1]+1)
            activeResult={'firstSeconds':t+i/rate,'lastSecondsExclusive':t+k/rate,'onsetDelayMs':i/rate*1000,'durationMs':(k-i)/rate*1000,**pair(cw[:,i:k],bw[:,i:k])}
        width=int(round(.02*rate)); hop=max(1,int(round(.005*rate))); frames=[]
        for off in range(0,max(1,cw.shape[1]-width+1),hop):
            if off+width>cw.shape[1]: break
            frames.append({'startSeconds':t+off/rate,**pair(cw[:,off:off+width],bw[:,off:off+width])})
        strongest=max(frames,key=lambda f:f['incrementalResidual']['rms']); off=int(round((strongest['startSeconds']-t)*rate)); taper=np.hanning(width); df=np.fft.rfft(dw[:,off:off+width]*taper,axis=1); bf=np.fft.rfft(bw[:,off:off+width]*taper,axis=1); freq=np.fft.rfftfreq(width,1/rate); bands=[]
        for low,high in [(50,300),(300,1000),(1000,2000),(2000,4000),(1000,4000),(4000,8000)]:
            mask=(freq>=low)&(freq<high); de=float(np.sum(np.abs(df[:,mask])**2)); be=float(np.sum(np.abs(bf[:,mask])**2)); bands.append({'Hz':[low,high],'residualToBedEnergyDb':float(10*np.log10(de/be)) if de>0 and be>0 else None})
        preStart=max(0,start-int(.05*rate)); preEnd=max(preStart,start-int(.003*rate))
        controlRows.append({'sampleRate':rate,'cue':cue,'fixture':'controls-first-cue','volume':1.,'position':None,'stepVariant':0 if cue=='footstep' else None,'warmupAtZero':True,'traceStage':stage,'traceActionSeconds':t,'sourceDurationSeconds':duration,'beforeActionResidual':stat(c[:,preStart:preEnd]-b[:,preStart:preEnd]),'searchWindow':{'startSeconds':t,'endSeconds':t+duration+.08,**pair(cw,bw)},'activeMinus60dBFSProxy':activeResult,'strongest20ms':strongest,'strongest20msBands':bands,'binding':'Actual pilot harness5864ea: action:0.5 invokes public cue(footstep), action:1 invokes cue(torch-toggle). No source execution in reducer.'})
(OUT/'controls-contrast-results.json').write_text(json.dumps({'method':result['method'],'rows':controlRows,'alignment':controlAlignment},ensure_ascii=False,indent=2)+'\n')
oldNearPath=Path('/tmp/mgl-audio01-near-contrast/near-contrast-results.json'); oldControlPath=Path('/tmp/mgl-audio01-contrast/existing-pcm-contrast.json'); oldNear=json.loads(oldNearPath.read_text()); oldControls=json.loads(oldControlPath.read_text())
key=lambda r:(r['sampleRate'],r['cue'],r['fixture'],r['volume'])
oldByKey={key(r):r for r in oldNear['rows']}; comparisons=[]
for row in rows:
    old=oldByKey[key(row)]; a=row['activeMinus60dBFSProxy']; oa=old['activeMinus60dBFSProxy']; sameVariant=row['touchVariant']==old['touchVariant']
    comparisons.append({'sampleRate':row['sampleRate'],'cue':row['cue'],'fixture':row['fixture'],'volume':row['volume'],'oldTouchVariant':old['touchVariant'],'newTouchVariant':row['touchVariant'],'variantMatched':sameVariant,'comparisonCaveat':'44.1kHz interact variant changed due new public warm-up; paired numerical delta is confounded' if not sameVariant else 'Same fixture/time/variant; nonlinear whole-output comparison, not isolated gain causality','oldActiveDoverB':oa['residualOverBedDb'] if oa else None,'newActiveDoverB':a['residualOverBedDb'] if a else None,'deltaActiveDoverB':a['residualOverBedDb']-oa['residualOverBedDb'] if a and oa else None,'oldStrongest20msDoverB':old['strongest20ms']['residualOverBedDb'],'newStrongest20msDoverB':row['strongest20ms']['residualOverBedDb'],'deltaStrongest20msDoverB':row['strongest20ms']['residualOverBedDb']-old['strongest20ms']['residualOverBedDb'],'oldActiveDurationMs':oa['durationMs'] if oa else None,'newActiveDurationMs':a['durationMs'] if a else None})
controlComparisons=[]
for row in controlRows:
    old=next(r for r in oldControls['rows'] if r['sampleRate']==row['sampleRate'] and r['cue']==row['cue']); a=row['activeMinus60dBFSProxy']; oa=old['activeMinus60dBFSBounding']
    controlComparisons.append({'sampleRate':row['sampleRate'],'cue':row['cue'],'oldActiveDoverB':oa['residualOverBedDb'],'newActiveDoverB':a['residualOverBedDb'],'deltaActiveDoverB':a['residualOverBedDb']-oa['residualOverBedDb'],'oldStrongest20msDoverB':old['strongest20msByResidualRms']['residualOverBedDb'],'newStrongest20msDoverB':row['strongest20ms']['residualOverBedDb'],'oldDurationMs':oa['durationSeconds']*1000,'newDurationMs':a['durationMs'],'caveat':'New controls recipe has real interact warm-up at0; same footstep variant0/toggle variant0, pre-action residual measured. Whole-output residual includes compressor.'})
oldBedResults=[]
for file in [Path('/tmp/mgl-audio01-real-pcm/results.json'),Path('/tmp/mgl-audio01-real-pcm-attempt2/results.json')]:
    oldBedResults.extend(r for r in json.loads(file.read_text()) if r['recipe']=='bed'); inputs.append({'path':str(file),'bytes':file.stat().st_size,'sha256':sha(file)})
newResults=json.loads(Path('/tmp/mgl-audio01-pilot-pcm/results.json').read_text()); bedComparisons=[]
for rate in (44100,48000):
    old=next(r for r in oldBedResults if r['sampleRate']==rate); newBed=next(r for r in newResults if r['sampleRate']==rate and r['recipe']=='bed')
    bedComparisons.append({'sampleRate':rate,'oldSteadyRmsDbFS':old['steady']['rmsDbFS'],'newSteadyRmsDbFS':newBed['steady']['rmsDbFS'],'deltaDb':newBed['steady']['rmsDbFS']-old['steady']['rmsDbFS']})
for file in [oldNearPath,oldControlPath,Path('/tmp/mgl-audio01-near-contrast-analysis.md'),Path('/tmp/mgl-audio01-contrast-analysis.md'),Path('/tmp/mgl-audio01-near-contrast/reduce-existing-near.py')]: inputs.append({'path':str(file),'bytes':file.stat().st_size,'sha256':sha(file)})
inputs=list({r['path']:r for r in inputs}.values())
(OUT/'before-after-comparison.json').write_text(json.dumps({'method':'Paired same rate/cue/fixture/volume. Eight44.1kHz interact pairs have changed variant; not isolated gain delta. Old data retained unchanged.','nearComparisons':comparisons,'controlComparisons':controlComparisons,'bedComparisons':bedComparisons,'variantMismatchedCount':sum(not r['variantMatched'] for r in comparisons)},ensure_ascii=False,indent=2)+'\n')
(OUT/'input-hashes.json').write_text(json.dumps({'inputs':inputs},ensure_ascii=False,indent=2)+'\n')
after=source_guard(); after['inputReadOnlyGuard']=[{'path':r['path'],'matched':sha(r['path'])==r['sha256']} for r in inputs]
if not all(r['matched'] for r in after['inputReadOnlyGuard']): raise RuntimeError('STOP PCM/method input changed')
(OUT/'after-guard.json').write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n')
print('SUMMARY '+json.dumps({'nearRows':len(rows),'controlRows':len(controlRows),'variantMismatchPairs':sum(not r['variantMatched'] for r in comparisons),'bedComparisons':bedComparisons,'controls':controlComparisons,'sourceGuard43':after['matchedCount'],'actualInventoryCount':after['actualInventoryCount'],'authorizedAdditionsObserved':after['authorizedAdditionsObserved']},ensure_ascii=False))

from pathlib import Path
import hashlib,json,datetime
import numpy as np

OUT=Path('/tmp/mgl-audio01-near-contrast')
ROOTS={44100:Path('/tmp/mgl-audio01-real-pcm-near'),48000:Path('/tmp/mgl-audio01-real-pcm-near-attempt2')}
BEDS={44100:Path('/tmp/mgl-audio01-real-pcm'),48000:Path('/tmp/mgl-audio01-real-pcm-attempt2')}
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
    warm=any(t['stage']=='warmup-actual-interact-before-render' for t in traces)
    switch=next(t['time'] for t in traces if t['stage']=='action:12')
    files=[BEDS[rate]/f'{rate}-bed-ch{ch}.f32le' for ch in range(2)]+[folder/f'{rate}-near-cues-ch{ch}.f32le' for ch in range(2)]
    for file in [*files,folder/'harness-before.mjs',folder/'trace.log',folder/'run-result.json',folder/'results.json',folder/'scope.json']:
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
        _,cue,label,volume=e['stage'].split(':'); level=.55 if volume=='volume.55' else 1.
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
result={'createdUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'Existing PCM only. Actual trace action times; stereo RMS; scaled bed output after volume switch. D=C-B is nonlinear incremental residual, not isolated stem. Active max-ear abs(D)>=.001 bounding preserves internal gaps. Strongest20ms selected by residual RMS, hop5ms, diagnostic only. No source import/execution, render, playback or source changes.','inputs':inputs,'alignment':alignment,'runNotes':runNotes,'rows':rows}
p=OUT/'near-contrast-results.json'; p.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'output':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'rows':len(rows),'alignment':alignment},ensure_ascii=False))
for r in rows:
    a=r['activeMinus60dBFSProxy']; w=r['strongest20ms']; mid=next(v['residualToBedEnergyDb'] for v in r['strongest20msBands'] if v['Hz']==[1000,4000])
    print(json.dumps({'rate':r['sampleRate'],'cue':r['cue'],'fixture':r['fixture'],'volume':r['volume'],'variant':r['touchVariant'],'time':r['traceActionSeconds'],'preResidualPeak':r['beforeActionResidual']['peakDbFS'],'activeMs':a['durationMs'] if a else None,'activeResidualRms':a['incrementalResidual']['rmsDbFS'] if a else None,'activeDoverB':a['residualOverBedDb'] if a else None,'activeCoverB':a['compositeOverBedDb'] if a else None,'strong20DoverB':w['residualOverBedDb'],'strong20Dpeak':w['incrementalResidual']['peakDbFS'],'strong20_1to4kRatio':mid},ensure_ascii=False))

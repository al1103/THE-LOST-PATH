import type { GameAudio, PlayerPose, SoundCue, Vec3 } from './contracts';
import voiceSeconds from './audio-durations.json';

export function getVoiceDuration(id: string): number | undefined {
  return (voiceSeconds as Record<string, number>)[id];
}

type Clip = { file: string; gain: number; rate?: number; duration?: number };
const CUES: Record<SoundCue, Clip | null> = {
  'torch-click': { file: 'flashlight-click.wav', gain: .34 },
  'battery-replace': { file: 'battery.wav', gain: .34 },
  footstep: { file: 'tile-step.wav', gain: .23 },
  'door-open': { file: 'door-creak.wav', gain: .22 },
  'door-close': { file: 'door-creak.wav', gain: .2, rate: .85 },
  lock: { file: 'flashlight-click.wav', gain: .28, rate: .73 },
  unlock: { file: 'flashlight-click.wav', gain: .28, rate: 1.13 },
  drawer: { file: 'door-creak.wav', gain: .1, rate: 1.27, duration: .7 },
  'light-switch': { file: 'flashlight-click.wav', gain: .28, rate: 1.3 },
  pickup: { file: 'pickup.wav', gain: .3 },
  knock: { file: 'knock.wav', gain: .65 },
  telephone: { file: 'telephone.wav', gain: .37 },
  radio: { file: 'radio.wav', gain: .22 },
  altar: { file: 'pickup.wav', gain: .16, rate: .85 },
  'night-start': null,
  'night-complete': { file: 'pickup.wav', gain: .12, rate: .8 },
  fail: { file: 'door-creak.wav', gain: .25, rate: .7 },
  truth: { file: 'wind.wav', gain: .08, duration: 2.5 },
};

export function createAudio(): GameAudio {
  const base = new URL(`${import.meta.env.BASE_URL}uncle-bay/audio/`, document.baseURI);
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let started = false;
  let disposed = false;
  let paused = false;
  let volume = .75;
  let muted = false;
  let loopsStarted = false;
  let voiceSequence = 0;
  let currentVoice: AudioBufferSourceNode | undefined;
  let nextDog = 19;
  let nextMotorbike = 49;
  const buffers = new Map<string, Promise<AudioBuffer | null>>();
  const sources = new Set<AudioBufferSourceNode>();
  const warned = new Set<string>();
  let voices: Promise<Record<string, { file: string }>> | undefined;

  function warnOnce(key: string, error: unknown) {
    if (!disposed && !warned.has(key)) { warned.add(key); console.warn(`Uncle Bay audio: ${key}`, error); }
  }

  function buffer(file: string): Promise<AudioBuffer | null> {
    let pending = buffers.get(file);
    if (pending) return pending;
    pending = (async () => {
      try {
        const response = await fetch(new URL(file, base));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.arrayBuffer();
        if (disposed || !context) return null;
        return await context.decodeAudioData(data);
      } catch (error) { warnOnce(file, error); return null; }
    })();
    buffers.set(file, pending);
    return pending;
  }

  function voiceManifest() {
    voices ??= fetch(new URL('voice-manifest.json', base), { cache: 'no-cache' }).then(async response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json() as Record<string, { file: string }>;
    }).catch(error => { warnOnce('voice manifest unavailable', error); return {}; });
    return voices;
  }

  async function play(clip: Clip, position?: Vec3, loop = false, sequence?: number) {
    if (!started || disposed || !context || !master) return;
    const ctx = context;
    const decoded = await buffer(clip.file);
    if (!decoded || disposed || ctx.state === 'closed' || (sequence !== undefined && sequence !== voiceSequence)) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = decoded;
    source.loop = loop;
    source.playbackRate.value = clip.rate ?? 1;
    gain.gain.value = clip.gain;
    source.connect(gain);
    let panner: PannerNode | undefined;
    if (position) {
      panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 2;
      panner.maxDistance = 32;
      panner.rolloffFactor = 1;
      panner.positionX.value = position[0]; panner.positionY.value = position[1]; panner.positionZ.value = position[2];
      gain.connect(panner); panner.connect(master);
    } else gain.connect(master);
    if (sequence !== undefined) {
      try { currentVoice?.stop(); } catch { /* An already ended utterance needs no cleanup. */ }
      currentVoice = source;
    }
    sources.add(source);
    source.onended = () => {
      sources.delete(source); source.disconnect(); gain.disconnect(); panner?.disconnect();
      if (currentVoice === source) currentVoice = undefined;
    };
    if (!loop && clip.duration !== undefined) source.start(0, 0, Math.min(clip.duration, decoded.duration));
    else source.start();
  }

  function ambience() {
    if (loopsStarted) return;
    loopsStarted = true;
    void play({ file: 'crickets.wav', gain: .25 }, [0, 1, 12], true);
    void play({ file: 'wind.wav', gain: .16 }, [-8, 2, 2], true);
    void play({ file: 'rain-roof.wav', gain: .1 }, [0, 3.5, 1], true);
    void play({ file: 'fan.wav', gain: .12 }, [-4, 1, 3], true);
  }

  function applyVolume() {
    if (master && context && context.state !== 'closed') master.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, .025);
  }

  return {
    async start() {
      if (disposed) return;
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = muted ? 0 : volume;
        master.connect(context.destination);
      }
      started = true;
      await context.resume();
      if (disposed) return;
      if (paused) await context.suspend();
      ambience();
      void voiceManifest();
    },
    cue(id, position) {
      if (!started || disposed || paused) return;
      if (id === 'night-start') {
        voiceSequence++;
        try { currentVoice?.stop(); } catch { /* It may have ended between frames. */ }
        ambience(); return;
      }
      const clip = CUES[id];
      if (clip) void play(clip, position);
    },
    voice(id, position) {
      if (!started || disposed || paused || !/^[a-zA-Z0-9_-]+$/.test(id)) return;
      const sequence = ++voiceSequence;
      void voiceManifest().then(manifest => {
        const entry = manifest[id];
        if (!entry || !/^voice-[a-zA-Z0-9_-]+\.wav$/.test(entry.file)) { warnOnce(`voice ${id} unavailable`, 'See packaged voice manifest.'); return; }
        if (!disposed && sequence === voiceSequence) void play({ file: entry.file, gain: .88 }, position, false, sequence);
      });
    },
    update(listener: PlayerPose) {
      if (!context || disposed || context.state === 'closed') return;
      const audioListener = context.listener;
      audioListener.positionX.value = listener.position[0];
      audioListener.positionY.value = listener.position[1];
      audioListener.positionZ.value = listener.position[2];
      audioListener.forwardX.value = -Math.sin(listener.yaw) * Math.cos(listener.pitch);
      audioListener.forwardY.value = Math.sin(listener.pitch);
      audioListener.forwardZ.value = -Math.cos(listener.yaw) * Math.cos(listener.pitch);
      audioListener.upX.value = Math.sin(listener.yaw) * Math.sin(listener.pitch);
      audioListener.upY.value = Math.cos(listener.pitch);
      audioListener.upZ.value = Math.cos(listener.yaw) * Math.sin(listener.pitch);
      if (!started || paused) return;
      if (context.currentTime >= nextDog) {
        nextDog = context.currentTime + 37;
        void play({ file: 'distant-dog.wav', gain: .21 }, [-10, 1, 20]);
      }
      if (context.currentTime >= nextMotorbike) {
        nextMotorbike = context.currentTime + 91;
        void play({ file: 'distant-motorbike.wav', gain: .16 }, [12, 1, 23]);
      }
    },
    setVolume(value, mute) {
      volume = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : .75;
      muted = mute;
      applyVolume();
    },
    setPaused(value) {
      if (paused === value) return;
      paused = value;
      if (context && context.state !== 'closed') {
        void (paused ? context.suspend() : context.resume()).catch(error => warnOnce('pause state', error));
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      voiceSequence++;
      for (const source of sources) { try { source.stop(); } catch { /* Already ended. */ } source.disconnect(); }
      sources.clear(); buffers.clear();
      master?.disconnect();
      if (context && context.state !== 'closed') void context.close();
    },
  };
}

import type { OpeningMedia, OpeningMediaArmResult, OpeningMediaPrepareResult, OpeningMediaSample, OpeningMediaTimeline } from '../contracts';
import { openingBundle } from './opening-bundle';

type ClipId = 'an-a' | 'an-b' | 'child-count' | 'an-c';
type Clip = Readonly<{ id: ClipId; base64: string; sha256: string; byteLength: number; frames: number }>;
export interface ApprovedOpeningBundle {
  readonly version: 'cs1-audio-v1';
  readonly approvalRef: string;
  readonly timeline: OpeningMediaTimeline;
  readonly clips: readonly [Clip, Clip, Clip, Clip];
}
export interface OpeningGraph {
  readonly context: AudioContext;
  readonly generation: number;
  readonly input: AudioNode;
  readonly ready: boolean;
}
export interface OpeningBridge {
  start(): Promise<void> | void;
  graph(): OpeningGraph | null;
  paused(): boolean;
  pauseForPreparation(): void;
  retireLegacy(): void;
}
export interface OpeningMediaController {
  readonly api: OpeningMedia;
  holds(): boolean;
  cancelArmedOrPlaying(): void;
  invalidate(reason?: Failure): void;
  dispose(): void;
}

type Failure = 'media-error' | 'clock-error';
type OwnedSource = { source: AudioBufferSourceNode; endSeconds: number; retired: boolean };
type Attempt = {
  token: string;
  generation: number;
  requestedAtMs: number;
  lastWallMs: number;
  deadlineAtWallMs: number;
  status: 'preparing' | 'ready' | 'playing' | 'ended';
  promise: Promise<OpeningMediaPrepareResult>;
  settle(result: OpeningMediaPrepareResult): void;
  timer?: ReturnType<typeof setTimeout>;
  graph?: OpeningGraph;
  buffers?: AudioBuffer[];
  sources: OwnedSource[];
  gain?: GainNode;
  epochAudioSeconds: number;
  lastAudioSeconds: number;
  elapsedSeconds: number;
  terminal?: OpeningMediaPrepareResult;
};
type Cache = { graph: OpeningGraph; buffers: AudioBuffer[] };
const LIMIT_BYTES = 1024 * 1024;
const IDS = ['an-a', 'an-b', 'child-count', 'an-c'] as const;
const CUE_IDS = ['cs-text-01-opening-a', 'cs-text-01-opening-b', 'cs-text-01-a'] as const;
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const sameGraph = (a: OpeningGraph | null | undefined, b: OpeningGraph | null | undefined) => !!a && !!b && a.context === b.context && a.generation === b.generation;

function copyTimeline(value: OpeningMediaTimeline): OpeningMediaTimeline {
  return {
    durationSeconds: value.durationSeconds,
    cues: [
      { id: value.cues[0].id, startSeconds: value.cues[0].startSeconds, endSeconds: value.cues[0].endSeconds },
      { id: value.cues[1].id, startSeconds: value.cues[1].startSeconds, endSeconds: value.cues[1].endSeconds },
      { id: value.cues[2].id, startSeconds: value.cues[2].startSeconds, endSeconds: value.cues[2].endSeconds },
    ],
    child: { startSeconds: value.child.startSeconds, endSeconds: value.child.endSeconds },
  };
}

function validBundle(raw: ApprovedOpeningBundle | null): ApprovedOpeningBundle | null {
  try {
    if (!raw || raw.version !== 'cs1-audio-v1' || typeof raw.approvalRef !== 'string' || !raw.approvalRef.length) return null;
    const t = raw.timeline;
    if (!finite(t.durationSeconds) || t.durationSeconds < 20 || t.durationSeconds > 25 || !Array.isArray(t.cues) || t.cues.length !== 3 || !Array.isArray(raw.clips) || raw.clips.length !== 4) return null;
    const windows = [t.cues[0], t.cues[1], t.child, t.cues[2]];
    for (let i = 0; i < 3; i++) if (t.cues[i]!.id !== CUE_IDS[i]) return null;
    for (let i = 0; i < 4; i++) {
      const w = windows[i]!, c = raw.clips[i]!;
      if (!w || !finite(w.startSeconds) || !finite(w.endSeconds) || w.startSeconds < .05 || w.endSeconds <= w.startSeconds || w.endSeconds > t.durationSeconds) return null;
      if (i && windows[i - 1]!.endSeconds > w.startSeconds) return null;
      if (!c || c.id !== IDS[i] || typeof c.base64 !== 'string' || typeof c.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(c.sha256)) return null;
      if (!Number.isSafeInteger(c.byteLength) || c.byteLength < 44 || c.byteLength > LIMIT_BYTES || c.base64.length !== Math.ceil(c.byteLength / 3) * 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(c.base64)) return null;
      if (!Number.isSafeInteger(c.frames) || c.frames <= 0 || c.frames > 8 * 48000 || Math.abs(c.frames / 48000 - (w.endSeconds - w.startSeconds)) > 1 / 48000) return null;
    }
    if (t.child.endSeconds >= t.cues[2].startSeconds || raw.clips.reduce((sum, c) => sum + c.byteLength, 0) > 4 * LIMIT_BYTES || raw.clips.reduce((sum, c) => sum + c.frames, 0) > 16 * 48000) return null;
    return { version: raw.version, approvalRef: raw.approvalRef, timeline: copyTimeline(t), clips: raw.clips.map(c => ({ ...c })) as unknown as ApprovedOpeningBundle['clips'] };
  } catch { return null; }
}

function bytesFor(clip: Clip): ArrayBuffer {
  const binary = globalThis.atob(clip.base64);
  if (binary.length !== clip.byteLength) throw new Error('opening bytes');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const text = (at: number, value: string) => [...value].every((c, i) => bytes[at + i] === c.charCodeAt(0));
  if (!text(0, 'RIFF') || !text(8, 'WAVE') || view.getUint32(4, true) + 8 !== bytes.length) throw new Error('opening RIFF');
  let at = 12, dataAt = -1, format = false;
  while (at + 8 <= bytes.length) {
    const size = view.getUint32(at + 4, true), end = at + 8 + size;
    if (end > bytes.length) throw new Error('opening chunk');
    if (text(at, 'fmt ')) {
      if (format || size < 16 || view.getUint16(at + 8, true) !== 3 || view.getUint16(at + 10, true) !== 1 || view.getUint32(at + 12, true) !== 48000 || view.getUint32(at + 16, true) !== 192000 || view.getUint16(at + 20, true) !== 4 || view.getUint16(at + 22, true) !== 32) throw new Error('opening format');
      format = true;
    }
    if (text(at, 'data')) {
      if (dataAt !== -1 || size !== clip.frames * 4) throw new Error('opening data');
      dataAt = at + 8;
    }
    at = end + (size & 1);
  }
  if (!format || dataAt < 0 || at !== bytes.length) throw new Error('opening WAV');
  for (let i = 0; i < clip.frames; i++) {
    const sample = view.getFloat32(dataAt + i * 4, true);
    if (!finite(sample) || Math.abs(sample) >= 1) throw new Error('opening PCM');
  }
  return bytes.buffer;
}

export function createOpeningMedia(bridge: OpeningBridge): OpeningMediaController {
  const bundle = validBundle(openingBundle);
  let active: Attempt | undefined, cache: Cache | undefined;
  let generation = 0, disposed = false, nativeSlot: object | undefined;
  let errorLatch: { token: string; reason: Failure } | undefined;
  const live = (a: Attempt) => !disposed && active === a && a.generation === generation;

  function clearTimer(a: Attempt) {
    if (a.timer !== undefined) clearTimeout(a.timer);
    a.timer = undefined;
  }
  function retire(item: OwnedSource, stop: boolean) {
    if (item.retired) return;
    item.retired = true;
    item.source.onended = null;
    if (stop) { try { item.source.stop(); } catch {} }
    try { item.source.disconnect(); } catch {}
    try { item.source.buffer = null; } catch {}
  }
  function cleanup(a: Attempt) {
    clearTimer(a);
    if (a.gain) { try { a.gain.gain.value = 0; } catch {} }
    for (const item of a.sources) retire(item, true);
    a.sources.length = 0;
    if (a.gain) { try { a.gain.disconnect(); } catch {} }
    a.gain = undefined; a.buffers = undefined;
  }
  function terminate(a: Attempt, result: OpeningMediaPrepareResult, reason?: Failure) {
    if (!live(a)) return;
    generation++;
    active = undefined;
    if (reason) errorLatch = { token: a.token, reason };
    a.terminal = result;
    a.settle(result);
    cleanup(a);
  }
  function cancel(token: string) {
    if (active?.token === token) terminate(active, { status: 'cancelled' });
    if (errorLatch?.token === token) errorLatch = undefined;
  }
  function invalidate(reason?: Failure) {
    const token = active?.token;
    if (active) terminate(active, reason ? { status: 'error', reason } : { status: 'cancelled' }, reason);
    generation++;
    errorLatch = token && reason ? { token, reason } : undefined;
    cache = undefined;
  }
  function wall(a: Attempt, timer = false): boolean {
    if (!live(a)) return false;
    let wallNowMs: number;
    try { wallNowMs = performance.now(); } catch { wallNowMs = NaN; }
    if (!finite(wallNowMs) || wallNowMs < a.lastWallMs) {
      terminate(a, { status: 'error', reason: 'clock-error' }, 'clock-error');
      return false;
    }
    a.lastWallMs = wallNowMs;
    if (wallNowMs > a.deadlineAtWallMs || timer && wallNowMs === a.deadlineAtWallMs) {
      terminate(a, { status: 'timeout' });
      return false;
    }
    return true;
  }
  function scheduleTimeout(a: Attempt) {
    const check = () => {
      a.timer = undefined;
      if (!wall(a, true)) return;
      a.timer = setTimeout(check, Math.max(0, a.deadlineAtWallMs - a.lastWallMs));
    };
    a.timer = setTimeout(check, Math.max(0, a.deadlineAtWallMs - a.lastWallMs));
  }
  function checkpoint(a: Attempt, pinned?: OpeningGraph | null): OpeningGraph | null {
    if (!wall(a)) return null;
    const graph = bridge.graph();
    if (!graph || pinned && !sameGraph(graph, pinned) || !graph.ready || graph.context.state !== 'running') {
      terminate(a, { status: 'error', reason: 'media-error' }, 'media-error');
      return null;
    }
    return graph;
  }
  function checkDecoded(buffer: AudioBuffer, clip: Clip, graph: OpeningGraph): number {
    if (buffer.numberOfChannels !== 1 || buffer.sampleRate !== graph.context.sampleRate || !finite(buffer.duration) || !Number.isSafeInteger(buffer.length) || buffer.length <= 0 || Math.abs(buffer.length - clip.frames * buffer.sampleRate / 48000) > 2) throw new Error('opening decode');
    const pcm = buffer.getChannelData(0);
    if (pcm.length !== buffer.length) throw new Error('opening channel');
    for (const x of pcm) if (!finite(x) || Math.abs(x) >= 1) throw new Error('opening decoded PCM');
    return buffer.length * 4;
  }
  async function work(a: Attempt, slot: object) {
    try {
      const starting = bridge.start(), pinned = bridge.graph();
      await starting;
      const graph = checkpoint(a, pinned);
      if (!graph || !bundle) return;
      if (!finite(graph.context.sampleRate) || graph.context.sampleRate < 8000 || graph.context.sampleRate > 192000) throw new Error('opening sample rate');
      a.graph = graph;
      if (cache && sameGraph(cache.graph, graph)) a.buffers = cache.buffers;
      else {
        cache = undefined;
        const decoded: AudioBuffer[] = [];
        let bytes = 0;
        for (const clip of bundle.clips) {
          if (!checkpoint(a, graph)) return;
          const data = bytesFor(clip);
          const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
          if (!checkpoint(a, graph)) return;
          const hash = [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
          if (hash !== clip.sha256) throw new Error('opening checksum');
          const buffer = await graph.context.decodeAudioData(data);
          if (!checkpoint(a, graph)) return;
          bytes += checkDecoded(buffer, clip, graph);
          if (bytes > 16 * LIMIT_BYTES) throw new Error('opening decoded cap');
          decoded.push(buffer);
        }
        if (!checkpoint(a, graph)) return;
        cache = { graph, buffers: decoded }; a.buffers = decoded;
      }
      if (!checkpoint(a, graph)) return;
      a.status = 'ready'; a.settle({ status: 'ready' });
    } catch {
      if (live(a)) { cache = undefined; terminate(a, { status: 'error', reason: 'media-error' }, 'media-error'); }
    } finally {
      if (nativeSlot === slot) nativeSlot = undefined;
    }
  }
  function prepare(token: string, requestedAtMs: number): Promise<OpeningMediaPrepareResult> {
    const copy = (p: Promise<OpeningMediaPrepareResult>) => p.then(result => ({ ...result }));
    if (active?.token === token) return copy(active.promise);
    if (disposed || !bundle || active || nativeSlot || typeof token !== 'string' || !token.length || typeof globalThis.atob !== 'function' || typeof globalThis.crypto?.subtle?.digest !== 'function') return Promise.resolve({ status: 'unavailable' });
    let wallNowMs: number;
    try { wallNowMs = performance.now(); } catch { wallNowMs = NaN; }
    if (!finite(wallNowMs) || !finite(requestedAtMs) || requestedAtMs > wallNowMs) return Promise.resolve({ status: 'error', reason: 'clock-error' });
    if (wallNowMs - requestedAtMs > 5000) return Promise.resolve({ status: 'timeout' });
    let resolve!: (result: OpeningMediaPrepareResult) => void, settled = false;
    const promise = new Promise<OpeningMediaPrepareResult>(done => { resolve = done; });
    const a: Attempt = {
      token, generation: ++generation, requestedAtMs, lastWallMs: wallNowMs, deadlineAtWallMs: requestedAtMs + 5000,
      status: 'preparing', promise, settle(result) { if (!settled) { settled = true; resolve(result); } },
      sources: [], epochAudioSeconds: 0, lastAudioSeconds: 0, elapsedSeconds: 0,
    };
    active = a; errorLatch = undefined;
    const slot = {}; nativeSlot = slot;
    try {
      scheduleTimeout(a); bridge.pauseForPreparation();
      if (!live(a)) { nativeSlot = undefined; return copy(promise); }
      bridge.retireLegacy();
      if (live(a)) void work(a, slot);
      else nativeSlot = undefined;
    } catch {
      nativeSlot = undefined;
      terminate(a, { status: 'error', reason: 'media-error' }, 'media-error');
    }
    return copy(promise);
  }
  function armFailure(a: Attempt): OpeningMediaArmResult {
    if (a.terminal?.status === 'timeout') return { status: 'timeout' };
    if (a.terminal?.status === 'error') return { ...a.terminal };
    return { status: 'stale' };
  }
  function arm(token: string): OpeningMediaArmResult {
    const a = active;
    if (!a || a.token !== token || disposed) return { status: 'stale' };
    if (a.status === 'playing' || a.status === 'ended') return { status: 'started' };
    if (!wall(a)) return armFailure(a);
    const graph = a.graph;
    if (a.status !== 'ready' || !a.buffers || !graph || bridge.paused()) return { status: 'not-ready' };
    if (!checkpoint(a, graph) || !bundle) return armFailure(a);
    const starts = [bundle.timeline.cues[0].startSeconds, bundle.timeline.cues[1].startSeconds, bundle.timeline.child.startSeconds, bundle.timeline.cues[2].startSeconds];
    try {
      const context = graph.context;
      const gain = context.createGain(); a.gain = gain;
      gain.gain.value = 0; gain.connect(graph.input);
      for (let i = 0; i < 4; i++) {
        const source = context.createBufferSource();
        const item: OwnedSource = { source, endSeconds: 0, retired: false }; a.sources.push(item);
        source.buffer = a.buffers[i]!; source.loop = false; source.playbackRate.value = 1; source.detune.value = 0;
        source.connect(gain);
        source.onended = () => {
          if (item.retired) return;
          if (live(a) && context.currentTime + 2 / context.sampleRate < item.endSeconds) terminate(a, { status: 'error', reason: 'media-error' }, 'media-error');
          else retire(item, false);
        };
      }
      const epochAudioSeconds = context.currentTime;
      if (!finite(epochAudioSeconds) || epochAudioSeconds < 0) {
        terminate(a, { status: 'error', reason: 'clock-error' }, 'clock-error');
        return armFailure(a);
      }
      for (let i = 0; i < 4; i++) {
        const item = a.sources[i]!;
        item.endSeconds = epochAudioSeconds + starts[i]! + a.buffers[i]!.duration;
        item.source.start(epochAudioSeconds + starts[i]!);
      }
      if (!checkpoint(a, graph)) return armFailure(a);
      const audioNowSeconds = context.currentTime;
      if (!finite(audioNowSeconds) || audioNowSeconds < epochAudioSeconds) {
        terminate(a, { status: 'error', reason: 'clock-error' }, 'clock-error');
        return armFailure(a);
      }
      if (audioNowSeconds >= epochAudioSeconds + starts[0]!) throw new Error('opening lead');
      gain.gain.setValueAtTime(.5, audioNowSeconds);
      a.epochAudioSeconds = epochAudioSeconds; a.lastAudioSeconds = epochAudioSeconds; a.elapsedSeconds = 0; a.status = 'playing'; clearTimer(a);
      return { status: 'started' };
    } catch {
      terminate(a, { status: 'error', reason: 'media-error' }, 'media-error');
      return { status: 'error', reason: 'media-error' };
    }
  }
  function sample(token: string): OpeningMediaSample | null {
    if (errorLatch?.token === token) return { status: 'error', reason: errorLatch.reason };
    const a = active;
    if (!a || a.token !== token || !a.graph || !bundle || a.status !== 'playing' && a.status !== 'ended') return null;
    const graph = bridge.graph(), audioNowSeconds = a.graph.context.currentTime;
    const elapsedSeconds = audioNowSeconds - a.epochAudioSeconds;
    if (!sameGraph(graph, a.graph) || graph?.context.state !== 'running' || !finite(audioNowSeconds) || audioNowSeconds < a.lastAudioSeconds || !finite(elapsedSeconds) || elapsedSeconds < a.elapsedSeconds || elapsedSeconds < 0) {
      terminate(a, { status: 'error', reason: 'clock-error' }, 'clock-error');
      return { status: 'error', reason: 'clock-error' };
    }
    if (!graph?.ready) {
      terminate(a, { status: 'error', reason: 'media-error' }, 'media-error');
      return { status: 'error', reason: 'media-error' };
    }
    a.lastAudioSeconds = audioNowSeconds; a.elapsedSeconds = elapsedSeconds;
    if (elapsedSeconds >= bundle.timeline.durationSeconds) { a.status = 'ended'; cleanup(a); }
    return { status: a.status, elapsedSeconds, childActive: a.status === 'playing' && elapsedSeconds >= bundle.timeline.child.startSeconds && elapsedSeconds < bundle.timeline.child.endSeconds };
  }
  return {
    api: { getTimeline: () => disposed || !bundle ? null : copyTimeline(bundle.timeline), prepare, arm, sample, cancel },
    holds: () => !!active,
    cancelArmedOrPlaying() { if (active?.status === 'playing') cancel(active.token); },
    invalidate,
    dispose() { if (disposed) return; invalidate(); disposed = true; },
  };
}

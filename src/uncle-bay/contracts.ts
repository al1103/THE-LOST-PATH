import type * as THREE from 'three';

// Metres, seconds, radians; charge is 0..1. +Y up, front of house is +Z.
export type Vec3 = [number, number, number];
export type Phase = 'menu' | 'playing' | 'paused' | 'inspect' | 'journal' | 'night-complete' | 'dead' | 'ending';
export type DoorId = 'front-door' | 'bedroom-door' | 'storage-door' | 'kitchen-door' | 'side-gate';
export type LightId = 'living-light' | 'bedroom-light' | 'storage-light' | 'kitchen-light' | 'porch-light';
export type ActionId = 'inspect' | 'take' | 'open' | 'close' | 'lock' | 'unlock' | 'switch' | 'search' | 'listen' | 'peek' | 'respect' | 'answer' | 'tune' | 'use' | 'rest' | 'shine' | 'extinguish' | 'relight' | 'turn' | 'wait';
export const TARGET_ANCHORS = {
  'front-door': [0, 1.05, 7], 'door-gap': [0.43, 1.35, 6.92],
  'bedroom-door': [-3, 1.05, 0], 'storage-door': [3, 1.05, 0],
  'kitchen-door': [3, 1.05, -7], 'side-gate': [7, 1.05, 7],
  'living-switch': [1.2, 1.2, 6.7], 'bedroom-switch': [-2.1, 1.2, -0.2],
  'storage-switch': [3.9, 1.2, -0.2], 'kitchen-switch': [3.9, 1.2, -7.2], 'porch-switch': [1.1, 1.2, 7.25],
  'clock': [-1.8, 1.7, 6.8], 'telephone': [-4.4, 0.95, 2.2], 'radio': [4.5, 1, -9.5],
  'altar': [-4.5, 1.15, 5.8], 'tea-table': [0, 0.65, 3], 'chair': [2, 0.8, 3],
  'cabinet': [4.7, 1, 1.5], 'drawer': [-4.3, 0.75, -3.5],
  'family-photo': [-3, 1.1, -4], 'old-letter': [4.4, 1, -3.5],
  'death-record': [4.4, 0.95, -9], 'storage-key': [-4.3, 0.9, -3.5],
  'front-key': [4.4, 1, -3.5], 'battery-living': [0.5, 0.75, 3],
  'battery-bedroom': [-4.2, 0.85, -4], 'battery-kitchen': [4.6, 0.95, -10.5],
  'bed': [-3, 0.7, -5.5], 'window': [-5.85, 1.45, -3],
  'kitchen-window': [5.85, 1.4, -9.5], 'courtyard': [0, 1, 11],
  'incense': [-4.4, 1.15, 5.5], 'water-bowl': [3.5, 0.9, -10],
} as const satisfies Record<string, Vec3>;
export type TargetId = keyof typeof TARGET_ANCHORS;
export const TARGET_ACTIONS: Record<TargetId, ActionId[]> = {
  'front-door': ['open', 'close', 'lock', 'unlock', 'listen', 'peek'], 'door-gap': ['peek', 'listen'],
  'bedroom-door': ['open', 'close'], 'storage-door': ['open', 'close', 'lock', 'unlock'],
  'kitchen-door': ['open', 'close'], 'side-gate': ['open', 'close', 'listen'],
  'living-switch': ['switch'], 'bedroom-switch': ['switch'], 'storage-switch': ['switch'], 'kitchen-switch': ['switch', 'inspect'], 'porch-switch': ['switch'],
  'clock': ['inspect'], 'telephone': ['answer', 'listen'], 'radio': ['tune', 'use', 'listen'],
  'altar': ['respect', 'use', 'inspect'], 'tea-table': ['inspect', 'use'], 'chair': ['inspect', 'listen'],
  'cabinet': ['search', 'open', 'close'], 'drawer': ['open', 'close', 'search'],
  'family-photo': ['inspect', 'use'], 'old-letter': ['inspect'], 'death-record': ['inspect'],
  'storage-key': ['take'], 'front-key': ['take'], 'battery-living': ['take'], 'battery-bedroom': ['take'], 'battery-kitchen': ['take'],
  'bed': ['rest'], 'window': ['peek', 'listen'], 'kitchen-window': ['peek', 'listen'], 'courtyard': ['inspect', 'listen'], 'incense': ['respect'], 'water-bowl': ['take', 'inspect'],
};
export const PLAYER_SPAWN: PlayerPose = { position: [0, 1.6, 3.8], yaw: Math.PI, pitch: 0, crouching: false };
export const INTERACT_REACH = 2.2;
export const DOOR_KEYS: Partial<Record<DoorId, string>> = { 'front-door': 'front-key', 'storage-door': 'storage-key' };
export const SWITCH_LIGHTS: Partial<Record<TargetId, LightId>> = { 'living-switch': 'living-light', 'bedroom-switch': 'bedroom-light', 'storage-switch': 'storage-light', 'kitchen-switch': 'kitchen-light', 'porch-switch': 'porch-light' };

export interface PlayerPose { position: Vec3; yaw: number; pitch: number; crouching: boolean }
export interface TorchState { on: boolean; charge: number; cells: number; toggledAt: number; replacedAt: number }
export interface DoorState { open: boolean; locked: boolean }
export type FigurePlace = 'hidden' | 'gap' | 'porch' | 'chair' | 'window' | 'kitchen' | 'altar' | 'courtyard';
export interface FigureState { place: FigurePlace; visible: boolean; pose?: 'standing' | 'sitting' | 'reaching'; position?: Vec3 }
export interface GameState {
  phase: Phase; night: number; stage: number; completedNights: number[];
  torch: TorchState; doors: Record<DoorId, DoorState>; lights: Record<LightId, boolean>;
  drawers: Record<string, boolean>; inventory: string[]; evidence: string[];
  flags: Record<string, boolean>; figure: FigureState; playtime: number;
  ending?: string; deathReason?: string;
}
export interface Settings { volume: number; muted: boolean; sensitivity: number; reducedMotion: boolean; subtitles: boolean }
export interface SaveData { version: 1; product: 'uncle-bay'; checkpoint: Omit<GameState, 'phase' | 'deathReason'> }
export interface VoiceLine { id: string; text: string; speaker: string; delivery?: string }
export interface EvidenceDefinition { id: string; title: string; text: string; target: TargetId }
export type Condition =
  | { kind: 'item' | 'evidence' | 'flag' | 'door-open' | 'door-locked' | 'light-on'; id: string; value?: boolean }
  | { kind: 'torch-on' | 'torch-off' }
  | { kind: 'illuminated' | 'looking' | 'away'; target: TargetId; seconds?: number }
  | { kind: 'wait'; seconds: number };
export type Effect =
  | { kind: 'item' | 'remove-item' | 'evidence'; id: string }
  | { kind: 'flag'; id: string; value: boolean }
  | { kind: 'door'; id: DoorId; open?: boolean; locked?: boolean }
  | { kind: 'light'; id: LightId; on: boolean }
  | { kind: 'drawer'; id: string; open: boolean }
  | { kind: 'figure'; value: FigureState }
  | { kind: 'cells'; count: number }
  | { kind: 'sound'; id: SoundCue; position?: Vec3 }
  | { kind: 'voice'; id: string }
  | { kind: 'ending'; id: string };
export interface NightStep {
  id: string; objective: string; target: TargetId; action: ActionId;
  trigger?: 'interact' | 'observe'; requires?: Condition[]; effects?: Effect[];
  voice?: string; subtitle?: string; warning?: string;
}
export interface NightDefinition { id: number; title: string; introduction: string; start?: Effect[]; steps: NightStep[]; conclusion: string }
export interface InteractionDef { id: TargetId; label: string; actions: ActionId[]; object: THREE.Object3D; position: Vec3; reach?: number }
export interface ActionOutcome { ok: boolean; message?: string; sounds: { id: SoundCue; position?: Vec3 }[]; voices: string[]; inspect?: EvidenceDefinition }
export interface WorldContext { state: Readonly<GameState>; time: number }
export interface GameWorld {
  scene: THREE.Scene; spawn: PlayerPose; targets: InteractionDef[];
  // Arrays retain identity. update() mutates dynamic Box3s and opaque mesh transforms.
  colliders: THREE.Box3[]; occluders: THREE.Object3D[];
  update(dt: number, context: WorldContext): void; dispose(): void;
}
export interface LensPose { position: Vec3; direction: Vec3 }
export interface FlashlightContext {
  torch: Readonly<TorchState>; phase: Phase; time: number;
  walking: boolean; sprinting: boolean; crouching: boolean;
  reducedMotion: boolean; occluders: THREE.Object3D[];
}
export interface FlashlightRig {
  group: THREE.Group; lens: THREE.Object3D; light: THREE.SpotLight;
  update(dt: number, context: FlashlightContext): void;
  getLensPose(): LensPose; dispose(): void;
}
export type SoundCue = 'torch-click' | 'battery-replace' | 'footstep' | 'door-open' | 'door-close' | 'lock' | 'unlock' | 'drawer' | 'light-switch' | 'pickup' | 'knock' | 'telephone' | 'radio' | 'altar' | 'night-start' | 'night-complete' | 'fail' | 'truth';
export interface GameAudio {
  start(): Promise<void> | void;
  cue(id: SoundCue, position?: Vec3): void; voice(id: string, position?: Vec3): void;
  update(listener: PlayerPose): void; setVolume(volume: number, muted: boolean): void;
  setPaused(paused: boolean): void; dispose(): void;
}
export interface UISnapshot {
  state: Readonly<GameState>; settings: Settings; canContinue: boolean;
  title: string; objective: string;
  prompt?: { target: TargetId; label: string; actions: ActionId[] };
  inspection?: EvidenceDefinition; journal: EvidenceDefinition[];
  subtitle?: { speaker: string; text: string }; controlsHint?: string;
}
export interface UICallbacks {
  onStart(): void; onContinue(): void; onResume(): void; onRetry(): void;
  onInteract(action?: ActionId): void; onNextNight(): void; onClose(): void;
  onJournal(): void; onPause(): void; onMenu(): void;
  onSettings(settings: Partial<Settings>): void;
}
export interface GameUI { update(snapshot: UISnapshot): void; toast(message: string): void; dispose(): void }
// Factories (implemented by their owners): createWorld(): GameWorld;
// createFlashlight(camera: THREE.PerspectiveCamera, scene: THREE.Scene): FlashlightRig;
// createUI(container: HTMLElement, callbacks: UICallbacks): GameUI; createAudio(): GameAudio.
// content.ts exports NIGHTS: NightDefinition[], EVIDENCE: EvidenceDefinition[], VOICE_LINES: VoiceLine[].

import { DOOR_KEYS, type ActionId, type DoorId, type GameState, type SaveData } from '../contracts';

export const SAVE_KEY = 'chu-bay-save-v1';
export const SETTINGS_KEY = 'chu-bay-settings-v1';
export const BATTERY_SECONDS = 720;
export function createState(): GameState {
  return { phase: 'menu', night: 1, stage: 0, completedNights: [],
    torch: { on: false, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 },
    doors: { 'front-door': { open: false, locked: false }, 'bedroom-door': { open: false, locked: false }, 'storage-door': { open: false, locked: true }, 'kitchen-door': { open: false, locked: false }, 'side-gate': { open: false, locked: false } },
    lights: { 'living-light': false, 'bedroom-light': false, 'storage-light': false, 'kitchen-light': false, 'porch-light': false },
    drawers: {}, inventory: [], evidence: [], flags: {}, figure: { place: 'hidden', visible: false }, playtime: 0 };
}
export function drainTorch(state: GameState, dt: number) {
  if (state.phase !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
  state.playtime += dt;
  if (state.torch.on) {
    state.torch.charge = Math.max(0, state.torch.charge - dt / BATTERY_SECONDS);
    if (!state.torch.charge) state.torch.on = false;
  }
}
export function toggleTorch(state: GameState, time: number) {
  if (state.phase !== 'playing' || state.torch.charge <= 0) return false;
  state.torch.on = !state.torch.on; state.torch.toggledAt = time; return true;
}
export function replaceCell(state: GameState, time: number) {
  if (state.phase !== 'playing' || state.torch.cells < 1 || state.torch.charge >= .999) return false;
  state.torch.cells--; state.torch.charge = 1; state.torch.replacedAt = time; return true;
}
export function setDoor(state: GameState, id: DoorId, action: ActionId): boolean {
  if (state.phase !== 'playing') return false;
  const door = state.doors[id], key = DOOR_KEYS[id];
  if (!door) return false;
  if (action === 'open') { if (door.locked) return false; door.open = true; return true; }
  if (action === 'close') { door.open = false; return true; }
  if (action === 'unlock') {
    if (!door.locked) return true;
    if (!key || !state.inventory.includes(key)) return false;
    door.locked = false; return true;
  }
  if (action === 'lock') {
    if (door.open || !key || !state.inventory.includes(key)) return false;
    door.locked = true; return true;
  }
  return false;
}
export function advanceNight(state: GameState) {
  if (state.phase !== 'night-complete') return false;
  if (!state.completedNights.includes(state.night)) state.completedNights.push(state.night);
  if (state.night === 12) { state.phase = 'ending'; state.ending ??= 'truth'; return true; }
  state.night++; state.stage = 0; state.phase = 'playing';
  state.torch.on = false; state.torch.charge = Math.max(.55, state.torch.charge);
  state.figure = { place: 'hidden', visible: false }; return true;
}
export function die(state: GameState, reason: string) { state.phase = 'dead'; state.deathReason = reason; }
export function retryFrom(checkpoint: GameState): GameState {
  const next = structuredClone(checkpoint); next.phase = 'playing'; delete next.deathReason;
  // Retry is an explicit rewind, including resources, not a fabricated completion.
  if (next.torch.charge <= 0 && !next.torch.cells) next.torch.charge = .35;
  return next;
}
export function makeSave(state: GameState): SaveData {
  const { phase: _phase, deathReason: _death, ...checkpoint } = structuredClone(state);
  return { version: 1, product: 'uncle-bay', checkpoint };
}
export function parseSave(text: string | null): SaveData | null {
  try {
    if (!text || text.length > 200_000) return null;
    const save = JSON.parse(text) as SaveData, s = save.checkpoint;
    if (save.version !== 1 || save.product !== 'uncle-bay' || !s || !Number.isInteger(s.night) || s.night < 1 || s.night > 12 || !Number.isInteger(s.stage) || s.stage < 0 || s.stage > 100) return null;
    const strings = (v: unknown): v is string[] => Array.isArray(v) && v.length <= 200 && v.every(x => typeof x === 'string' && x.length < 150) && new Set(v).size === v.length;
    if (!strings(s.inventory) || !strings(s.evidence) || !Array.isArray(s.completedNights) || !s.completedNights.every((n, i) => n === i + 1) || !(s.completedNights.length === s.night - 1 || s.night === 12 && s.completedNights.length === 12 && typeof s.ending === 'string')) return null;
    const t = s.torch;
    if (!t || typeof t.on !== 'boolean' || !Number.isFinite(t.charge) || t.charge < 0 || t.charge > 1 || !Number.isInteger(t.cells) || t.cells < 0 || t.cells > 100 || !Number.isFinite(t.toggledAt) || !Number.isFinite(t.replacedAt) || t.on && t.charge === 0 || !Number.isFinite(s.playtime) || s.playtime < 0) return null;
    const defaults = createState();
    if (!s.doors || !Object.keys(defaults.doors).every(id => { const d = s.doors[id as DoorId]; return d && typeof d.open === 'boolean' && typeof d.locked === 'boolean' && !(d.open && d.locked); })) return null;
    const boolMap = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).length < 1000 && Object.entries(v).every(([k, x]) => k.length < 180 && typeof x === 'boolean');
    if (!boolMap(s.flags) || !boolMap(s.drawers) || !boolMap(s.lights) || !Object.keys(defaults.lights).every(k => k in s.lights)) return null;
    if (!s.figure || !['hidden', 'gap', 'porch', 'chair', 'window', 'kitchen', 'altar', 'courtyard'].includes(s.figure.place) || typeof s.figure.visible !== 'boolean') return null;
    if (s.figure.position && (!Array.isArray(s.figure.position) || s.figure.position.length !== 3 || !s.figure.position.every(Number.isFinite))) return null;
    return save;
  } catch { return null; }
}
export function loadSave(): SaveData | null { try { return parseSave(localStorage.getItem(SAVE_KEY)); } catch { return null; } }
export function storeSave(state: GameState): boolean { try { localStorage.setItem(SAVE_KEY, JSON.stringify(makeSave(state))); return true; } catch { return false; } }

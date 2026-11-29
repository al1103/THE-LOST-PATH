import { SWITCH_LIGHTS, type ActionId, type ActionOutcome, type Condition, type DoorId, type Effect, type EvidenceDefinition, type GameState, type NightDefinition, type TargetId } from '../contracts';
import { die, setDoor } from './state';
export interface Perception { looking(id: TargetId): boolean; illuminated(id: TargetId): boolean; near(id: TargetId): boolean }
const outcome = (): ActionOutcome => ({ ok: false, sounds: [], voices: [] });
export class Rules {
  private dwell = 0;
  constructor(readonly state: GameState, readonly nights: NightDefinition[], readonly evidence: EvidenceDefinition[]) {}
  get night() { return this.nights.find(n => n.id === this.state.night); }
  get step() { return this.night?.steps[this.state.stage]; }
  start(): ActionOutcome { this.dwell = 0; const out = outcome(); this.effects(this.night?.start ?? [], out); out.ok = true; return out; }
  private condition(c: Condition, p: Perception): boolean {
    const s = this.state, value = 'value' in c ? c.value ?? true : true;
    switch (c.kind) {
      case 'item': return s.inventory.includes(c.id) === value;
      case 'evidence': return s.evidence.includes(c.id) === value;
      case 'flag': return !!s.flags[c.id] === value;
      case 'door-open': return !!s.doors[c.id as DoorId]?.open === value;
      case 'door-locked': return !!s.doors[c.id as DoorId]?.locked === value;
      case 'light-on': return !!s.lights[c.id as keyof typeof s.lights] === value;
      case 'torch-on': return s.torch.on && s.torch.charge > 0;
      case 'torch-off': return !s.torch.on;
      case 'illuminated': return p.illuminated(c.target);
      case 'looking': return p.looking(c.target);
      case 'away': return !p.looking(c.target);
      case 'wait': return true;
    }
  }
  effects(effects: Effect[], out: ActionOutcome) {
    const s = this.state;
    for (const e of effects) switch (e.kind) {
      case 'item': if (!s.inventory.includes(e.id)) s.inventory.push(e.id); break;
      case 'remove-item': s.inventory = s.inventory.filter(id => id !== e.id); break;
      case 'evidence': if (!s.evidence.includes(e.id)) s.evidence.push(e.id); break;
      case 'flag': s.flags[e.id] = e.value; break;
      case 'door': Object.assign(s.doors[e.id], e.open === undefined ? {} : { open: e.open }, e.locked === undefined ? {} : { locked: e.locked }); break;
      case 'light': s.lights[e.id] = e.on; break;
      case 'drawer': s.drawers[e.id] = e.open; break;
      case 'figure': s.figure = structuredClone(e.value); break;
      case 'cells': s.torch.cells = Math.max(0, s.torch.cells + e.count); break;
      case 'sound': out.sounds.push({ id: e.id, position: e.position }); break;
      case 'voice': out.voices.push(e.id); break;
      case 'ending': s.ending = e.id; break;
    }
  }
  private finish(out: ActionOutcome, pickupAlreadyAwarded = false) {
    const step = this.step; if (!step) return;
    this.effects((step.effects ?? []).filter(e => !pickupAlreadyAwarded || !(e.kind === 'cells' || e.kind === 'item' && e.id === step.target)), out); if (step.voice) out.voices.push(step.voice);
    const clue = step.effects?.find(e => e.kind === 'evidence');
    if (clue?.kind === 'evidence') out.inspect = this.evidence.find(e => e.id === clue.id);
    if (step.subtitle) out.message = step.subtitle;
    this.state.stage++; this.dwell = 0; out.ok = true;
    if (this.state.stage >= (this.night?.steps.length ?? Infinity)) {
      this.state.phase = this.state.ending ? 'ending' : 'night-complete';
      if (this.state.ending && this.state.night === 12 && !this.state.completedNights.includes(12)) this.state.completedNights.push(12);
      out.sounds.push({ id: this.state.ending ? 'truth' : 'night-complete' });
    }
  }
  tick(dt: number, p: Perception): ActionOutcome {
    const out = outcome(), step = this.step;
    if (this.state.phase !== 'playing' || !step) return out;
    if (!(step.requires ?? []).every(c => this.condition(c, p))) { this.dwell = 0; return out; }
    this.dwell += Math.max(0, dt);
    const hold = Math.max(0, ...(step.requires ?? []).map(c => 'seconds' in c ? c.seconds ?? 0 : 0));
    const collected = step.action === 'take' && (this.state.flags[`picked:${this.state.night}:${step.target}`] || this.state.inventory.includes(step.target));
    if (this.dwell >= hold && (step.trigger === 'observe' || collected)) this.finish(out, !!collected); return out;
  }
  act(id: TargetId, action: ActionId, p: Perception): ActionOutcome {
    const s = this.state, out = outcome();
    if (s.phase !== 'playing' || !p.near(id) || !p.looking(id)) return out;
    const step = this.step, matches = step?.target === id && step.action === action && step.trigger !== 'observe';
    const hold = Math.max(0, ...(step?.requires ?? []).map(c => 'seconds' in c ? c.seconds ?? 0 : 0));
    if (matches && (!(step.requires ?? []).every(c => this.condition(c, p)) || this.dwell < hold)) { out.message = 'Chưa đủ điều kiện. Hãy làm theo điều Tú đang nhớ.'; return out; }
    if ((id === 'front-door' || id === 'side-gate') && action === 'open' && !s.flags['exterior-safe'] && !s.doors[id].locked) {
      const key = `warned:${s.night}:${id}`;
      if (!s.flags[key]) { s.flags[key] = true; out.message = step?.warning ?? 'Chú Bảy đã mất. Đừng mở cửa khi chưa biết ai ở ngoài. Mở thêm lần nữa sẽ gặp nguy hiểm.'; out.voices.push('ub-door-bay-warning'); return out; }
      die(s, 'Tú mở cửa cho tiếng gọi chưa rõ nguồn. Hãy thử lại và kiểm tra trước khi mở.'); out.sounds.push({ id: 'fail' }); out.ok = true; return out;
    }
    if (id in s.doors && ['open', 'close', 'lock', 'unlock'].includes(action)) {
      out.ok = setDoor(s, id as DoorId, action);
      if (!out.ok) { out.message = action === 'unlock' || action === 'lock' ? s.doors[id as DoorId].open ? 'Đóng cửa trước khi khóa.' : 'Cần đúng chìa khóa, Tú vẫn giữ chìa sau khi dùng.' : 'Cửa đang khóa hoặc chưa thể làm vậy.'; return out; }
      out.sounds.push({ id: action === 'open' ? 'door-open' : action === 'close' ? 'door-close' : action === 'unlock' ? 'unlock' : 'lock' });
    } else if (SWITCH_LIGHTS[id] && action === 'switch') {
      const light = SWITCH_LIGHTS[id]!; s.lights[light] = !s.lights[light]; out.ok = true; out.sounds.push({ id: 'light-switch' });
    } else if (id === 'drawer' || id === 'cabinet') {
      s.drawers[id] = action === 'close' ? false : action === 'open' ? true : !s.drawers[id]; out.ok = true; out.sounds.push({ id: 'drawer' });
    } else if (action === 'take') {
      const key = `picked:${s.night}:${id}`;
      if (s.flags[key]) { out.message = 'Tú đã lấy món này rồi.'; if (matches) this.finish(out, true); return out; }
      s.flags[key] = true;
      if (id.startsWith('battery-')) { if (!(matches && step.effects?.some(e => e.kind === 'cells'))) s.torch.cells++; }
      else if (!s.inventory.includes(id)) s.inventory.push(id);
      out.ok = true; out.sounds.push({ id: 'pickup' });
    } else {
      out.ok = true;
      if (action === 'answer') out.sounds.push({ id: 'telephone' });
      if (action === 'tune') out.sounds.push({ id: 'radio' });
      if (action === 'respect') out.sounds.push({ id: 'altar' });
      const evidence = [...this.evidence].reverse().find(e => e.target === id && s.evidence.includes(e.id));
      if (evidence && ['inspect', 'search', 'use'].includes(action)) {
        out.inspect = evidence;
      } else if (!matches) out.message = action === 'listen' ? 'Tú nín thở lắng nghe bên ngoài.' : action === 'peek' ? 'Tú nhìn qua khe cửa, không mở chốt.' : action === 'respect' ? 'Tú chắp tay trước bàn thờ.' : 'Tú nhìn kỹ vật quen thuộc trong nhà.';
    }
    if (matches && out.ok) this.finish(out);
    return out;
  }
}

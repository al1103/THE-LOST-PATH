import { describe, expect, it } from 'vitest';
import * as content from '../src/uncle-bay/content';
import { TARGET_ANCHORS } from '../src/uncle-bay/contracts';
import type { EvidenceDefinition, NightDefinition, VoiceLine } from '../src/uncle-bay/contracts';
import { Rules } from '../src/uncle-bay/core/rules';
import { createState } from '../src/uncle-bay/core/state';

function published<T>(name: 'NIGHTS' | 'EVIDENCE' | 'VOICE_LINES'): T[] {
  const value: unknown = Reflect.get(content, name);
  expect(Array.isArray(value), `${name} must be published under the S1 contract`).toBe(true);
  return value as T[];
}

describe('Uncle Bay authored content — data validation, not scene acceptance', () => {
  it('publishes unambiguous Vietnamese voice text for Tú and the deceased chú Bảy', () => {
    const lines = published<VoiceLine>('VOICE_LINES');
    expect(new Set(lines.map(line => line.id)).size).toBe(lines.length);
    for (const line of lines) {
      expect(line.id.trim()).not.toBe(''); expect(line.speaker.trim()).not.toBe(''); expect(line.text.trim()).not.toBe('');
      expect(line.text).not.toMatch(/\bElias\b|PROJECT ELIAS|The Twelve Final Doors/i);
    }
    expect(lines.some(line => line.speaker === 'Chú Bảy' && /Tú.*về sớm.*[Mm]ở cửa cho chú/.test(line.text))).toBe(true);
    expect(lines.some(line => line.speaker === 'Tú' && /chú Bảy.*mất.*năm/.test(line.text))).toBe(true);
  });

  it('authors twelve distinct action sequences instead of twelve Next cards', () => {
    const nights = published<NightDefinition>('NIGHTS');
    expect(nights.map(night => night.id)).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    const meaningful = new Set(['inspect', 'take', 'open', 'close', 'lock', 'unlock', 'switch', 'search', 'listen', 'peek', 'respect', 'answer', 'tune', 'use', 'shine', 'extinguish', 'relight', 'turn']);
    const sequences: string[] = [];
    for (const night of nights) {
      for (const text of [night.title, night.introduction, night.conclusion]) expect(text.trim()).not.toBe('');
      expect(night.steps.length).toBeGreaterThan(0);
      expect(night.steps.some(step => meaningful.has(step.action)), `Night ${night.id} requires a meaningful action`).toBe(true);
      expect(new Set(night.steps.map(step => step.id)).size).toBe(night.steps.length);
      for (const step of night.steps) {
        expect(step.objective.trim()).not.toBe(''); expect(step.id.trim()).not.toBe('');
        expect(TARGET_ANCHORS[step.target], `${step.id} has an actual authored house target`).toBeDefined();
      }
      sequences.push(JSON.stringify(night.steps.map(step => ({ target: step.target, action: step.action, requires: step.requires, effects: step.effects }))));
    }
    expect(new Set(sequences).size, 'Renaming identical cards is not twelve authored nights').toBe(12);
  });

  it('resolves every evidence and voice reference and supplies an authored final action', () => {
    const nights = published<NightDefinition>('NIGHTS'), evidence = published<EvidenceDefinition>('EVIDENCE'), voices = published<VoiceLine>('VOICE_LINES');
    const evidenceIds = new Set(evidence.map(item => item.id)), voiceIds = new Set(voices.map(line => line.id));
    expect(evidenceIds.size).toBe(evidence.length);
    for (const item of evidence) {
      expect(item.id.trim()).not.toBe(''); expect(item.title.trim()).not.toBe(''); expect(item.text.trim()).not.toBe('');
      expect(TARGET_ANCHORS[item.target]).toBeDefined();
    }
    for (const night of nights) {
      for (const effect of [...(night.start ?? []), ...night.steps.flatMap(step => step.effects ?? [])]) {
        if (effect.kind === 'voice') expect(voiceIds.has(effect.id), effect.id).toBe(true);
        if (effect.kind === 'evidence') expect(evidenceIds.has(effect.id), effect.id).toBe(true);
      }
      for (const step of night.steps) {
        if (step.voice) expect(voiceIds.has(step.voice), step.voice).toBe(true);
        for (const condition of step.requires ?? []) if (condition.kind === 'evidence') expect(evidenceIds.has(condition.id), condition.id).toBe(true);
      }
    }
    expect(nights.at(-1)!.steps.some(step => step.effects?.some(effect => effect.kind === 'ending')), 'The final night supplies an authored ending effect').toBe(true);
  });

  it('publishes one short timed hint for each night and keeps every authored step responsive', () => {
    const nights = published<NightDefinition>('NIGHTS');
    const hints = Reflect.get(content, 'NIGHT_HINTS') as Array<{ stepId: string; afterSeconds: number; text: string }>;
    expect(Array.isArray(hints), 'NIGHT_HINTS is the content-side timed hint export').toBe(true);
    expect(hints).toHaveLength(12);
    expect(new Set(hints.map(hint => hint.stepId)).size).toBe(12);
    for (const hint of hints) {
      expect(hint.afterSeconds).toBeGreaterThanOrEqual(12);
      expect(hint.afterSeconds).toBeLessThanOrEqual(30);
      expect(hint.text.length).toBeGreaterThan(8);
      expect(nights.flatMap(night => night.steps).some(step => step.id === hint.stepId)).toBe(true);
    }
    for (const night of nights) {
      for (const step of night.steps) {
        expect(
          Boolean(step.subtitle || step.voice || (step.effects && step.effects.length)),
          `${step.id} needs a visible, voiced, or state response after its action`,
        ).toBe(true);
      }
    }
  });

  it('makes the N1 open-door choice legible before the core warning/death branch', () => {
    const n1 = published<NightDefinition>('NIGHTS').find(night => night.id === 1)!;
    const warning = n1.steps.map(step => step.warning).find(Boolean) ?? '';
    expect(warning).toMatch(/lần đầu/i);
    expect(warning).toMatch(/lần hai/i);
    expect(warning).toMatch(/chết|mất đêm|thử lại/i);
    expect(warning).toMatch(/giữ cửa|khe cửa|đèn pin/i);
  });

  it('keeps N1 visual payoff ordered from gap to empty gap to chair', () => {
    const n1 = published<NightDefinition>('NIGHTS').find(night => night.id === 1)!;
    const ids = n1.steps.map(step => step.id);
    expect(ids.slice(1, 6)).toEqual(['ub-n01-peek', 'ub-n01-shine', 'ub-n01-off', 'ub-n01-on', 'ub-n01-turn']);
    const shine = n1.steps.find(step => step.id === 'ub-n01-shine')!;
    const off = n1.steps.find(step => step.id === 'ub-n01-off')!;
    const relight = n1.steps.find(step => step.id === 'ub-n01-on')!;
    expect(shine.effects).toEqual(expect.arrayContaining([{ kind: 'flag', id: 'ub-saw-outside', value: true }]));
    expect(off.effects).toEqual(expect.arrayContaining([{ kind: 'figure', value: { place: 'hidden', visible: false, pose: 'standing' } }]));
    expect(relight.effects).toEqual(expect.arrayContaining([{ kind: 'figure', value: { place: 'chair', visible: true, pose: 'sitting' } }]));
  });
});

describe('Night 12 ending — Rules component fixture, NOT an actual twelve-night route', () => {
  function finalNight() {
    const state = createState();
    // Explicit unit precondition representing earlier truth/key acquisition.
    // This fixture never writes a save or counts as earned browser progress.
    state.phase = 'playing'; state.night = 12;
    state.flags['ub-truth-earned'] = true;
    state.evidence.push('ub-ev-truth'); state.inventory.push('front-key');
    const rules = new Rules(state, published<NightDefinition>('NIGHTS'), published<EvidenceDefinition>('EVIDENCE'));
    rules.start();
    const perceive = (target: string) => ({ near: (id: string) => id === target, looking: (id: string) => id === target, illuminated: () => false });
    return { state, rules, perceive };
  }

  it('cannot skip unfinished final-night actions by resting early', () => {
    const { state, rules, perceive } = finalNight();
    rules.act('bed', 'rest', perceive('bed'));
    expect(state.stage).toBe(0); expect(state.phase).toBe('playing');
    expect(state.ending).toBeUndefined(); expect(state.completedNights).not.toContain(12);
    expect(state.flags['ub-dawn']).not.toBe(true);
  });

  it('earns the authored rest ending only after the preceding household actions', () => {
    const { state, rules, perceive } = finalNight();
    const act = (target: Parameters<Rules['act']>[0], action: Parameters<Rules['act']>[1]) => rules.act(target, action, perceive(target));
    act('altar', 'respect'); expect(state.stage).toBe(1);
    act('water-bowl', 'take'); rules.tick(.01, perceive('water-bowl')); expect(state.stage).toBe(2);
    act('altar', 'use'); expect(state.flags['ub-water-offered']).toBe(true); expect(state.inventory).not.toContain('water-bowl');
    act('family-photo', 'use'); expect(state.flags['ub-photo-returned']).toBe(true);
    act('front-door', 'close'); act('front-door', 'lock');
    expect(state.doors['front-door']).toEqual({ open: false, locked: true });
    expect(state.inventory).toContain('front-key');
    act('living-switch', 'switch'); rules.tick(.5, perceive('living-switch'));
    expect(state.stage).toBe(7); expect(state.flags['ub-last-light-touched']).toBe(true);
    expect(state.ending).toBeUndefined(); expect(state.phase).toBe('playing');
    expect(act('bed', 'rest').ok).toBe(true);
    expect(state.phase).toBe('ending'); expect(state.ending).toBe('ngu-yen');
    expect(state.completedNights).toEqual([12]); expect(state.flags['ub-dawn']).toBe(true);
    expect(state.figure.visible).toBe(false);
  });
});

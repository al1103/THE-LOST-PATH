import { describe, expect, it } from 'vitest';
import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_INTRO_IDS, CAMPAIGN_MISSION_ORDER,
  CAMPAIGN_WORLD_FACT_IDS, STORY_CLUE_IDS, type CampaignCapabilities,
  type CampaignIntroStartContext, type CampaignProgress,
} from '../contracts';
import { cloneCampaignProgress, createCampaignProgress } from './campaign-progress';
import { getCampaignAutoplayCandidate, getCampaignReplayIds, markCampaignIntroProvided, suppressCampaignAutoplayOnRestore } from './campaign-intros';

const caps = (): CampaignCapabilities => ({
  schema: 'campaign-1', revision: 'fixture-only', missions: [...CAMPAIGN_MISSION_ORDER], checkpoints: [...CAMPAIGN_CHECKPOINT_IDS],
  boundaries: [...CAMPAIGN_BOUNDARY_IDS], worldFacts: [...CAMPAIGN_WORLD_FACT_IDS], tutorialOpportunity: true,
  shrineNameTransaction: true, resolvedExitState: true, realPlayerExitTrigger: true,
});
const context = (mode: 'auto' | 'replay' = 'auto'): CampaignIntroStartContext => ({
  phase: 'playing', origin: mode === 'auto' ? 'mission-unlock' : 'manual-replay', presentationOwnership: 'granted', presentationStartReady: true,
});
function stage(n: number): CampaignProgress {
  const c = [0, 0, 1, 2, 2, 3, 3, 3, 3][n];
  return { ...createCampaignProgress(), completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n), clues: STORY_CLUE_IDS.slice(0, c), tutorialProvided: n >= 2,
    resolved: n >= 7, checkpoint: (['gate-start', 'village-inner', 'well-paper', 'rear-lane', 'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved'] as const)[n] };
}
function frozen(p: CampaignProgress) {
  for (const value of Object.values(p)) if (Array.isArray(value)) Object.freeze(value);
  return Object.freeze(p);
}
function independent(a: CampaignProgress, b: CampaignProgress) {
  expect(a).not.toBe(b);
  for (const key of ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const) expect(a[key]).not.toBe(b[key]);
}

describe('CAM03A intro receipt versus autoplay suppression', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('exposes only unlocked intro IDs and one current candidate at n%i', n => {
    const p = frozen(stage(n));
    expect(getCampaignReplayIds(p)).toEqual(CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)));
    expect(getCampaignAutoplayCandidate(p, context())).toBe(n === 8 ? null : CAMPAIGN_INTRO_IDS[n]);
    expect(getCampaignAutoplayCandidate(p, { ...context(), phase: 'menu' })).toBeNull();
    expect(getCampaignAutoplayCandidate(p, { ...context(), origin: 'restore' })).toBeNull();
  });
  it('records a start receipt once, lets skip count provided and manual replay remain available', () => {
    const p = frozen(stage(1));
    const started = markCampaignIntroProvided(p, 'cs2', 'auto', context(), caps());
    expect(started).toMatchObject({ status: 'accepted', receipt: 'added' }); independent(started.progress, p);
    expect(started.progress.tutorialProvided).toBe(false); expect(started.progress.clues).toEqual([]);
    const repeat = markCampaignIntroProvided(frozen(started.progress), 'cs2', 'auto', context(), caps());
    expect(repeat.status).toBe('repeat'); independent(repeat.progress, started.progress);
    const replay = markCampaignIntroProvided(frozen(repeat.progress), 'cs2', 'replay', context('replay'), caps());
    expect(replay).toMatchObject({ status: 'accepted', receipt: 'existing' });
    expect(replay.progress.providedIntros).toEqual(['cs2']); expect(replay.progress).toEqual(started.progress);
    independent(replay.progress, repeat.progress);
  });
  it('suppresses restore without inventing receipts and permits future newly unlocked intros', () => {
    const p = stage(4); p.providedIntros = ['cs1', 'cs3'];
    const suppressed = suppressCampaignAutoplayOnRestore(frozen(p));
    expect(suppressed.autoplaySuppressedThrough).toBe(5); expect(suppressed.providedIntros).toEqual(['cs1', 'cs3']); independent(suppressed, p);
    expect(suppressCampaignAutoplayOnRestore(frozen(suppressed))).toEqual(suppressed);
    expect(getCampaignAutoplayCandidate(suppressed, context())).toBeNull();
    expect(markCampaignIntroProvided(suppressed, 'cs5', 'auto', context(), caps()).status).toBe('locked');
    const replay = markCampaignIntroProvided(suppressed, 'cs5', 'replay', { ...context('replay'), phase: 'paused' }, caps());
    expect(replay).toMatchObject({ status: 'accepted', receipt: 'added' });
    const later = stage(5); later.autoplaySuppressedThrough = 5;
    expect(getCampaignAutoplayCandidate(later, context())).toBe('cs6');
  });
  it('rejects future, stale/current mismatch, unsupported capabilities or unavailable presentation without mutation', () => {
    const p = frozen(stage(2));
    const unavailable = [
      { ...context(), phase: 'paused' as const }, { ...context(), phase: 'ending' as const },
      { ...context(), origin: 'restore' as const }, { ...context(), origin: 'manual-replay' as const },
      { ...context(), presentationOwnership: 'blocked' as const }, { ...context(), presentationStartReady: false },
    ];
    for (const ctx of unavailable) {
      const r = markCampaignIntroProvided(p, 'cs3', 'auto', ctx, caps());
      expect(r.status).toBe('unavailable'); expect(r.progress).toEqual(p); independent(r.progress, p);
    }
    for (const id of ['cs1', 'cs8', 'foreign'] as const) expect(markCampaignIntroProvided(p, id as 'cs1', 'auto', context(), caps()).status).toBe('locked');
    expect(markCampaignIntroProvided(p, 'cs8', 'replay', context('replay'), caps()).status).toBe('locked');
    const blocked = markCampaignIntroProvided(p, 'cs3', 'auto', context(), { ...caps(), checkpoints: [] });
    expect(blocked.status).toBe('capability-blocked'); independent(blocked.progress, p); expect(blocked.progress.providedIntros).toEqual([]);
  });
  it('manual replay at resolved/completed cannot change quest or ending facts', () => {
    for (const n of [7, 8]) for (const phase of ['playing', 'paused', 'ending'] as const) {
      const p = frozen(stage(n));
      const r = markCampaignIntroProvided(p, 'cs8', 'replay', { ...context('replay'), phase }, caps());
      expect(r.status).toBe('accepted');
      const expected = cloneCampaignProgress(p); expected.providedIntros.push('cs8');
      expect(r.progress).toEqual(expected); expect(r.progress.resolved).toBe(true);
    }
  });
});

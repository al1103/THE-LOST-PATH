import {
  CAMPAIGN_INTRO_IDS,
  type CampaignCapabilities, type CampaignIntroId, type CampaignIntroStartContext,
  type CampaignIntroStartResult, type CampaignProgress,
} from '../contracts';
import {
  checkCampaignCapabilities, cloneCampaignProgress, getUnlockedCampaignMissions,
  validateCampaignProgress,
} from './campaign-progress';

export function getCampaignReplayIds(p: Readonly<CampaignProgress>): CampaignIntroId[] {
  return validateCampaignProgress(p) ? CAMPAIGN_INTRO_IDS.slice(0, getUnlockedCampaignMissions(p).length) : [];
}

export function getCampaignAutoplayCandidate(
  p: Readonly<CampaignProgress>, context: Readonly<CampaignIntroStartContext>,
): CampaignIntroId | null {
  if (!validateCampaignProgress(p) || context.phase !== 'playing'
    || !['new-run', 'mission-unlock'].includes(context.origin)
    || context.presentationOwnership !== 'granted' || context.presentationStartReady !== true) return null;
  const index = p.completedMissions.length;
  const id = CAMPAIGN_INTRO_IDS[index];
  return id && index + 1 > p.autoplaySuppressedThrough && !p.providedIntros.includes(id) ? id : null;
}

export function markCampaignIntroProvided(
  p: Readonly<CampaignProgress>, id: CampaignIntroId, mode: 'auto' | 'replay',
  context: Readonly<CampaignIntroStartContext>, capabilities: Readonly<CampaignCapabilities>,
): CampaignIntroStartResult {
  const denied = (status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'): CampaignIntroStartResult => ({
    status, progress: cloneCampaignProgress(p),
  });
  if (context.presentationOwnership !== 'granted' || context.presentationStartReady !== true
    || (mode === 'auto' && (context.phase !== 'playing' || !['new-run', 'mission-unlock'].includes(context.origin)))
    || (mode === 'replay' && (context.origin !== 'manual-replay' || !['playing', 'paused', 'ending'].includes(context.phase)))
    || (mode !== 'auto' && mode !== 'replay')) return denied('unavailable');
  if (!checkCampaignCapabilities(p, capabilities)) return denied('capability-blocked');
  if (!getCampaignReplayIds(p).includes(id)) return denied('locked');
  if (mode === 'auto') {
    const index = p.completedMissions.length;
    if (CAMPAIGN_INTRO_IDS[index] !== id || index + 1 <= p.autoplaySuppressedThrough) return denied('locked');
    if (p.providedIntros.includes(id)) return denied('repeat');
  }
  const next = cloneCampaignProgress(p);
  const existing = next.providedIntros.includes(id);
  if (!existing) next.providedIntros.push(id);
  if (!checkCampaignCapabilities(next, capabilities)) return denied('capability-blocked');
  return { status: 'accepted', receipt: existing ? 'existing' : 'added', progress: next };
}

export function suppressCampaignAutoplayOnRestore(p: Readonly<CampaignProgress>): CampaignProgress {
  const next = cloneCampaignProgress(p);
  next.autoplaySuppressedThrough = getUnlockedCampaignMissions(p).length;
  return next;
}

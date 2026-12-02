import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_INTRO_IDS,
  CAMPAIGN_MISSION_ORDER, CAMPAIGN_WORLD_FACT_IDS, STORY_CLUE_IDS,
  type CampaignCapabilities, type CampaignCheckpointId, type CampaignEvent,
  type CampaignMissionId, type CampaignObservation, type CampaignProgress,
  type CampaignRequirements, type CampaignTransitionResult, type StoryClueId,
} from '../contracts';

const PROGRESS_KEYS = [
  'completedMissions', 'clues', 'checkpoint', 'tutorialProvided', 'resolved',
  'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
];
const CHECKPOINTS: CampaignCheckpointId[] = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane', 'pond-porch',
  'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved',
];
const CLUE_RANGES = [[0, 0], [0, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 3], [3, 3], [3, 3]];
const BOUNDARY_COUNTS = [1, 2, 3, 4, 5, 6, 6, 7, 7];

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function members<T extends string>(value: unknown, allowed: readonly T[]): value is T[] {
  return Array.isArray(value) && new Set(value).size === value.length
    && Array.from(value).every(id => typeof id === 'string' && allowed.includes(id as T));
}

export function createCampaignProgress(): CampaignProgress {
  return {
    completedMissions: [], clues: [], checkpoint: 'gate-start', tutorialProvided: false,
    resolved: false, worldFacts: [], providedIntros: [], autoplaySuppressedThrough: 0,
  };
}

export function cloneCampaignProgress(p: Readonly<CampaignProgress>): CampaignProgress {
  return {
    completedMissions: [...p.completedMissions], clues: [...p.clues], checkpoint: p.checkpoint,
    tutorialProvided: p.tutorialProvided, resolved: p.resolved, worldFacts: [...p.worldFacts],
    providedIntros: [...p.providedIntros], autoplaySuppressedThrough: p.autoplaySuppressedThrough,
  };
}

export function validateCampaignProgress(value: unknown): CampaignProgress | null {
  if (!record(value) || !PROGRESS_KEYS.every(key => Object.hasOwn(value, key))) return null;
  if (!members(value.completedMissions, CAMPAIGN_MISSION_ORDER)
    || !value.completedMissions.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
  const n = value.completedMissions.length;
  if (!members(value.clues, ['paper-map', ...STORY_CLUE_IDS])) return null;
  const c = value.clues.filter(id => id !== 'paper-map').length;
  if (c < CLUE_RANGES[n][0] || c > CLUE_RANGES[n][1]
    || !STORY_CLUE_IDS.slice(0, c).every(id => value.clues instanceof Array && value.clues.includes(id))) return null;
  const checkpoint = n === 1 && c === 1 ? 'well-paper' : CHECKPOINTS[n];
  if (value.checkpoint !== checkpoint || typeof value.tutorialProvided !== 'boolean'
    || (n === 0 && value.tutorialProvided) || (n >= 2 && !value.tutorialProvided)
    || value.resolved !== (n >= 7)) return null;
  if (!members(value.worldFacts, CAMPAIGN_WORLD_FACT_IDS)
    || !members(value.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)))
    || typeof value.autoplaySuppressedThrough !== 'number'
    || !Number.isInteger(value.autoplaySuppressedThrough) || value.autoplaySuppressedThrough < 0
    || value.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
  const clues = value.clues;
  const facts = value.worldFacts;
  const provided = value.providedIntros;
  return {
    completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n),
    clues: [...(clues.includes('paper-map') ? ['paper-map' as const] : []), ...STORY_CLUE_IDS.slice(0, c)],
    checkpoint, tutorialProvided: value.tutorialProvided, resolved: value.resolved,
    worldFacts: CAMPAIGN_WORLD_FACT_IDS.filter(id => facts.includes(id)),
    providedIntros: CAMPAIGN_INTRO_IDS.filter(id => provided.includes(id)),
    autoplaySuppressedThrough: value.autoplaySuppressedThrough,
  };
}

export function getUnlockedCampaignMissions(p: Readonly<CampaignProgress>): CampaignMissionId[] {
  return CAMPAIGN_MISSION_ORDER.slice(0, Math.min(8, p.completedMissions.length + 1));
}

export function getCurrentCampaignMission(p: Readonly<CampaignProgress>): CampaignMissionId | null {
  return CAMPAIGN_MISSION_ORDER[p.completedMissions.length] ?? null;
}

export function isCampaignLethalEligible(p: Readonly<CampaignProgress>): boolean {
  const n = p.completedMissions.length;
  return n >= 2 && n <= 6 && p.tutorialProvided && !p.resolved;
}

export function getCampaignClueAccess(p: Readonly<CampaignProgress>, id: StoryClueId): 'owned' | 'eligible' | 'locked' {
  if (!(STORY_CLUE_IDS as readonly string[]).includes(id)) return 'locked';
  if (p.clues.includes(id)) return 'owned';
  const mission = p.completedMissions.length;
  return ((mission === 1 && id === STORY_CLUE_IDS[0])
    || (mission === 2 && id === STORY_CLUE_IDS[1])
    || (mission === 4 && id === STORY_CLUE_IDS[2])) ? 'eligible' : 'locked';
}

export function getCampaignRequirements(p: Readonly<CampaignProgress>): CampaignRequirements | null {
  const valid = validateCampaignProgress(p);
  if (!valid) return null;
  const n = valid.completedMissions.length;
  return {
    missions: getUnlockedCampaignMissions(valid), checkpoint: valid.checkpoint,
    boundaries: CAMPAIGN_BOUNDARY_IDS.slice(0, BOUNDARY_COUNTS[n]), worldFacts: [...valid.worldFacts],
    tutorialOpportunity: n >= 1, shrineNameTransaction: n >= 6,
    resolvedExitState: n >= 7, realPlayerExitTrigger: n >= 7,
  };
}

export function checkCampaignCapabilities(p: Readonly<CampaignProgress>, capabilities: Readonly<CampaignCapabilities>): boolean {
  const requirements = getCampaignRequirements(p);
  if (!requirements || !record(capabilities) || capabilities.schema !== 'campaign-1'
    || typeof capabilities.revision !== 'string' || capabilities.revision.trim().length === 0
    || !members(capabilities.missions, CAMPAIGN_MISSION_ORDER)
    || !members(capabilities.checkpoints, CAMPAIGN_CHECKPOINT_IDS)
    || !members(capabilities.boundaries, CAMPAIGN_BOUNDARY_IDS)
    || !members(capabilities.worldFacts, CAMPAIGN_WORLD_FACT_IDS)) return false;
  for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger'] as const) {
    if (!Object.hasOwn(capabilities, key) || typeof capabilities[key] !== 'boolean'
      || (requirements[key] && !capabilities[key])) return false;
  }
  return requirements.missions.every(id => capabilities.missions.includes(id))
    && capabilities.checkpoints.includes(requirements.checkpoint)
    && requirements.boundaries.every(id => capabilities.boundaries.includes(id))
    && requirements.worldFacts.every(id => capabilities.worldFacts.includes(id));
}

function result(p: Readonly<CampaignProgress>, status: CampaignTransitionResult['status']): CampaignTransitionResult {
  return { status, progress: cloneCampaignProgress(p), newlyUnlocked: [], introCandidate: null, checkpointChanged: false };
}

function nextBoundaryStep(p: Readonly<CampaignProgress>, event: CampaignEvent, observation: CampaignObservation, initialN: number): CampaignProgress | null {
  const n = p.completedMissions.length;
  const at = (index: number) => observation.playerBoundaries.includes(CAMPAIGN_BOUNDARY_IDS[index]);
  const eligible = [
    () => at(0),
    () => p.clues.includes(STORY_CLUE_IDS[0]) && p.tutorialProvided && at(1),
    () => p.clues.includes(STORY_CLUE_IDS[1]) && observation.hunt === 'inactive' && at(2),
    () => at(3),
    () => p.clues.includes(STORY_CLUE_IDS[2]) && observation.hunt === 'inactive' && at(4),
    () => at(5),
    () => false,
    () => initialN === 7 && event.type === 'reevaluate-boundaries' && p.resolved && at(6),
  ];
  if (n >= 8 || !eligible[n]()) return null;
  const next = cloneCampaignProgress(p);
  next.completedMissions.push(CAMPAIGN_MISSION_ORDER[n]);
  next.checkpoint = CHECKPOINTS[n + 1];
  return next;
}

export function reduceCampaignProgress(
  p: Readonly<CampaignProgress>, event: CampaignEvent, observation: Readonly<CampaignObservation>,
  capabilities: Readonly<CampaignCapabilities>,
): CampaignTransitionResult {
  if (observation.phase !== 'playing' || observation.gameplayInputAvailable !== true
    || !['inactive', 'active', 'unknown'].includes(observation.hunt)
    || !members(observation.playerBoundaries, CAMPAIGN_BOUNDARY_IDS)) return result(p, 'unavailable');
  if (!checkCampaignCapabilities(p, capabilities)) return result(p, 'capability-blocked');
  let draft = cloneCampaignProgress(p);
  const n = p.completedMissions.length;
  switch (event.type) {
    case 'map-inspected':
      if (!draft.clues.includes('paper-map')) draft.clues.push('paper-map');
      break;
    case 'collect-paper':
      if (getCampaignClueAccess(p, event.id) === 'locked') return result(p, 'locked');
      if (!draft.clues.includes(event.id)) {
        draft.clues.push(event.id);
        if (event.id === STORY_CLUE_IDS[0]) draft.checkpoint = 'well-paper';
      }
      break;
    case 'tutorial-provided':
      if (!['well-approach', 'yard-fallback'].includes(event.opportunity)) return result(p, 'locked');
      if (!draft.tutorialProvided && n !== 1) return result(p, 'locked');
      draft.tutorialProvided = true;
      break;
    case 'route-fact-earned':
      if (!(CAMPAIGN_WORLD_FACT_IDS as readonly string[]).includes(event.id)) return result(p, 'locked');
      if (!draft.worldFacts.includes(event.id)) draft.worldFacts.push(event.id);
      break;
    case 'shrine-resolved':
      if (n >= 7) return result(p, 'repeat');
      if (n !== 6) return result(p, 'locked');
      draft.completedMissions.push(CAMPAIGN_MISSION_ORDER[6]);
      draft.checkpoint = 'shrine-resolved';
      draft.resolved = true;
      break;
    case 'reevaluate-boundaries':
      break;
    default:
      return result(p, 'locked');
  }
  if (!checkCampaignCapabilities(draft, capabilities)) return result(p, 'capability-blocked');
  if (event.type !== 'shrine-resolved') {
    for (let step = 0; step < 8; step += 1) {
      const next = nextBoundaryStep(draft, event, observation, n);
      if (!next) break;
      if (!checkCampaignCapabilities(next, capabilities)) return result(p, 'capability-blocked');
      draft = next;
    }
  }
  const oldUnlocked = getUnlockedCampaignMissions(p).length;
  const newlyUnlocked = getUnlockedCampaignMissions(draft).slice(oldUnlocked);
  const introCandidate = newlyUnlocked.length ? CAMPAIGN_INTRO_IDS[oldUnlocked + newlyUnlocked.length - 1] : null;
  if (introCandidate) draft.autoplaySuppressedThrough = Math.max(draft.autoplaySuppressedThrough, oldUnlocked + newlyUnlocked.length - 1);
  if (!checkCampaignCapabilities(draft, capabilities)) return result(p, 'capability-blocked');
  if (JSON.stringify(draft) === JSON.stringify(cloneCampaignProgress(p))) return result(p, 'repeat');
  return { status: 'changed', progress: draft, newlyUnlocked, introCandidate, checkpointChanged: draft.checkpoint !== p.checkpoint };
}

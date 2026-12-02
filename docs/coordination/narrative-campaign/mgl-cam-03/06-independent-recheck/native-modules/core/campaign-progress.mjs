import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_INTRO_IDS,
  CAMPAIGN_MISSION_ORDER, CAMPAIGN_WORLD_FACT_IDS, STORY_CLUE_IDS,
                                                                           
                                                                          
                                                                             
} from '../contracts.mjs';

const PROGRESS_KEYS = [
  'completedMissions', 'clues', 'checkpoint', 'tutorialProvided', 'resolved',
  'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
];
const CHECKPOINTS                         = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane', 'pond-porch',
  'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved',
];
const CLUE_RANGES = [[0, 0], [0, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 3], [3, 3], [3, 3]];
const BOUNDARY_COUNTS = [1, 2, 3, 4, 5, 6, 6, 7, 7];

function record(value         )                                   {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function ownDataFields(value         , keys                   )                                 {
  try {
    if (!record(value)) return null;
    const fields                          = {};
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
      fields[key] = descriptor.value;
    }
    return fields;
  } catch { return null; }
}

function memberValues                  (value         , allowed              )             {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const length = Object.getOwnPropertyDescriptor(value, 'length');
    if (!length || !Object.hasOwn(length, 'value') || !Number.isInteger(length.value)
      || length.value < 0 || length.value > allowed.length) return null;
    const values      = [];
    for (let index = 0; index < length.value; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
      const id          = descriptor.value;
      if (typeof id !== 'string' || !allowed.includes(id     ) || values.includes(id     )) return null;
      values.push(id     );
    }
    return values;
  } catch { return null; }
}

export function createCampaignProgress()                   {
  return {
    completedMissions: [], clues: [], checkpoint: 'gate-start', tutorialProvided: false,
    resolved: false, worldFacts: [], providedIntros: [], autoplaySuppressedThrough: 0,
  };
}

export function cloneCampaignProgress(p                            )                   {
  return {
    completedMissions: [...p.completedMissions], clues: [...p.clues], checkpoint: p.checkpoint,
    tutorialProvided: p.tutorialProvided, resolved: p.resolved, worldFacts: [...p.worldFacts],
    providedIntros: [...p.providedIntros], autoplaySuppressedThrough: p.autoplaySuppressedThrough,
  };
}

export function validateCampaignProgress(value         )                          {
  const fields = ownDataFields(value, PROGRESS_KEYS);
  if (!fields) return null;
  const completed = memberValues(fields.completedMissions, CAMPAIGN_MISSION_ORDER);
  if (!completed || !completed.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
  const n = completed.length;
  const clues = memberValues(fields.clues, ['paper-map', ...STORY_CLUE_IDS]);
  if (!clues) return null;
  const c = clues.filter(id => id !== 'paper-map').length;
  if (c < CLUE_RANGES[n][0] || c > CLUE_RANGES[n][1]
    || !STORY_CLUE_IDS.slice(0, c).every(id => clues.includes(id))) return null;
  const checkpoint = n === 1 && c === 1 ? 'well-paper' : CHECKPOINTS[n];
  if (fields.checkpoint !== checkpoint || typeof fields.tutorialProvided !== 'boolean'
    || (n === 0 && fields.tutorialProvided) || (n >= 2 && !fields.tutorialProvided)
    || fields.resolved !== (n >= 7)) return null;
  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
  const provided = memberValues(fields.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)));
  if (!facts || !provided || typeof fields.autoplaySuppressedThrough !== 'number'
    || !Number.isInteger(fields.autoplaySuppressedThrough) || fields.autoplaySuppressedThrough < 0
    || fields.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
  return {
    completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n),
    clues: [...(clues.includes('paper-map') ? ['paper-map'         ] : []), ...STORY_CLUE_IDS.slice(0, c)],
    checkpoint, tutorialProvided: fields.tutorialProvided, resolved: fields.resolved,
    worldFacts: CAMPAIGN_WORLD_FACT_IDS.filter(id => facts.includes(id)),
    providedIntros: CAMPAIGN_INTRO_IDS.filter(id => provided.includes(id)),
    autoplaySuppressedThrough: fields.autoplaySuppressedThrough,
  };
}

export function getUnlockedCampaignMissions(p                            )                      {
  return CAMPAIGN_MISSION_ORDER.slice(0, Math.min(8, p.completedMissions.length + 1));
}

export function getCurrentCampaignMission(p                            )                           {
  return CAMPAIGN_MISSION_ORDER[p.completedMissions.length] ?? null;
}

export function isCampaignLethalEligible(p                            )          {
  const n = p.completedMissions.length;
  return n >= 2 && n <= 6 && p.tutorialProvided && !p.resolved;
}

export function getCampaignClueAccess(p                            , id             )                                  {
  if (!(STORY_CLUE_IDS                     ).includes(id)) return 'locked';
  if (p.clues.includes(id)) return 'owned';
  const mission = p.completedMissions.length;
  return ((mission === 1 && id === STORY_CLUE_IDS[0])
    || (mission === 2 && id === STORY_CLUE_IDS[1])
    || (mission === 4 && id === STORY_CLUE_IDS[2])) ? 'eligible' : 'locked';
}

export function getCampaignRequirements(p                            )                              {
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

export function checkCampaignCapabilities(p                            , capabilities                                )          {
  const requirements = getCampaignRequirements(p);
  const fields = ownDataFields(capabilities, [
    'schema', 'revision', 'missions', 'checkpoints', 'boundaries', 'worldFacts',
    'tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger',
  ]);
  if (!requirements || !fields || fields.schema !== 'campaign-1'
    || typeof fields.revision !== 'string' || fields.revision.trim().length === 0) return false;
  const missions = memberValues(fields.missions, CAMPAIGN_MISSION_ORDER);
  const checkpoints = memberValues(fields.checkpoints, CAMPAIGN_CHECKPOINT_IDS);
  const boundaries = memberValues(fields.boundaries, CAMPAIGN_BOUNDARY_IDS);
  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
  if (!missions || !checkpoints || !boundaries || !facts) return false;
  for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger']         ) {
    if (typeof fields[key] !== 'boolean' || (requirements[key] && !fields[key])) return false;
  }
  return requirements.missions.every(id => missions.includes(id))
    && checkpoints.includes(requirements.checkpoint)
    && requirements.boundaries.every(id => boundaries.includes(id))
    && requirements.worldFacts.every(id => facts.includes(id));
}

function result(p                            , status                                    )                           {
  return { status, progress: cloneCampaignProgress(p), newlyUnlocked: [], introCandidate: null, checkpointChanged: false };
}

function nextBoundaryStep(p                            , event               , observation                     , initialN        )                          {
  const n = p.completedMissions.length;
  const at = (index        ) => observation.playerBoundaries.includes(CAMPAIGN_BOUNDARY_IDS[index]);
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
  p                            , event               , observation                               ,
  capabilities                                ,
)                           {
  const observed = ownDataFields(observation, ['phase', 'gameplayInputAvailable', 'hunt', 'playerBoundaries']);
  const boundaries = observed ? memberValues(observed.playerBoundaries, CAMPAIGN_BOUNDARY_IDS) : null;
  if (!observed || !boundaries || observed.phase !== 'playing' || observed.gameplayInputAvailable !== true
    || (observed.hunt !== 'inactive' && observed.hunt !== 'active' && observed.hunt !== 'unknown')) return result(p, 'unavailable');
  const currentObservation                      = {
    phase: 'playing', gameplayInputAvailable: true, hunt: observed.hunt, playerBoundaries: boundaries,
  };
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
      if (!(CAMPAIGN_WORLD_FACT_IDS                     ).includes(event.id)) return result(p, 'locked');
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
      const next = nextBoundaryStep(draft, event, currentObservation, n);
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

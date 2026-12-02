import {
  CAMPAIGN_MISSION_ORDER,
                                                                               
                                                                                    
} from '../contracts.mjs';
import { parseRunSave } from './state.mjs';
import { checkCampaignCapabilities, createCampaignProgress, validateCampaignProgress } from './campaign-progress.mjs';
import { suppressCampaignAutoplayOnRestore } from './campaign-intros.mjs';

const RESERVED_LEGACY = new Set([
  'schema', 'progress', 'campaign', 'completedMissions', 'tutorialProvided',
  'resolved', 'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
]);
const CAMPAIGN_PATH_KEYS                                    = {
  '$': ['product', 'version', 'schema', 'state'],
  '$.state': ['progress', 'playTimeSeconds'],
  '$.state.progress': [
    'completedMissions', 'clues', 'checkpoint', 'tutorialProvided', 'resolved',
    'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
  ],
};
const STRUCTURAL = new Set([
  ...RESERVED_LEGACY, 'product', 'version', 'state', 'playTimeSeconds', 'clues', 'checkpoint',
  'phase', 'completedLandmarks', 'doors', 'ghost', 'deathReason',
]);

function record(value         )                                   {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function jsonTree(value         , ancestors = new Set        ())          {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if ((!record(value) && !Array.isArray(value)) || ancestors.has(value)) return false;
  if (Array.isArray(value)) {
    if (Object.getPrototypeOf(value) !== Array.prototype) return false;
    const length = Object.getOwnPropertyDescriptor(value, 'length');
    if (!length || !Object.hasOwn(length, 'value') || !Number.isInteger(length.value) || length.value < 0) return false;
    for (let index = 0; index < length.value; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return false;
    }
  }
  ancestors.add(value);
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Object.getOwnPropertySymbols(value).length || Object.values(descriptors).some(d => !Object.hasOwn(d, 'value'))) return false;
  const valid = Object.entries(descriptors).every(([key, descriptor]) =>
    (Array.isArray(value) && key === 'length') || jsonTree(descriptor.value, ancestors));
  ancestors.delete(value);
  return valid;
}

function structuralKeysValid(value         , campaign         , path = '$')          {
  if (!record(value) && !Array.isArray(value)) return true;
  return Object.getOwnPropertyNames(value).every(key => {
    if (campaign ? STRUCTURAL.has(key) && !CAMPAIGN_PATH_KEYS[path]?.includes(key) : RESERVED_LEGACY.has(key)) return false;
    return structuralKeysValid(Object.getOwnPropertyDescriptor(value, key)?.value, campaign, `${path}.${key}`);
  });
}

function rawGuard(raw         , legacyOnly = false)                                                                {
  if (!record(raw)) return 'invalid-save';
  const descriptor = Object.getOwnPropertyDescriptor(raw, 'schema');
  const marked = Object.hasOwn(raw, 'schema');
  if (marked && (!descriptor || !Object.hasOwn(descriptor, 'value') || legacyOnly || descriptor.value !== 'campaign-1')) return 'unsupported-schema';
  if (!jsonTree(raw) || !['product', 'version', 'state'].every(key => Object.hasOwn(raw, key))
    || raw.product !== 'ma-giau-lac' || raw.version !== 1
    || !structuralKeysValid(raw, marked)) return 'invalid-save';
  return marked ? 'campaign' : 'legacy';
}

function campaignData(raw         )                          {
  if (!record(raw) || !record(raw.state)
    || !['progress', 'playTimeSeconds'].every(key => Object.hasOwn(raw.state          , key))) return null;
  const progress = validateCampaignProgress(raw.state.progress);
  const time = raw.state.playTimeSeconds;
  if (!progress || typeof time !== 'number' || !Number.isFinite(time) || time < 0) return null;
  return { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: time } };
}

function migrateGuardedLegacy(raw         )                          {
  let legacy;
  try { legacy = parseRunSave(JSON.stringify(raw)); } catch { return { ok: false, reason: 'invalid-save' }; }
  if (!legacy) return { ok: false, reason: 'invalid-save' };
  const state = legacy.state;
  const n = state.completedLandmarks.length;
  if (state.phase === 'ending' || n > 1) return { ok: false, reason: 'own-legacy-advanced-migration-blocked' };
  const progress = createCampaignProgress();
  if (state.clues.includes('paper-map')) progress.clues.push('paper-map');
  if (n === 1) {
    progress.completedMissions = [CAMPAIGN_MISSION_ORDER[0]];
    progress.clues.push('clue-well-youngest');
    progress.checkpoint = 'well-paper';
  }
  progress.autoplaySuppressedThrough = n + 1;
  return {
    ok: true, source: n === 0 ? 'own-legacy-gate' : 'own-legacy-well',
    save: { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: state.playTimeSeconds } },
  };
}

export function migrateOwnLegacySave(raw         )                          {
  try {
    const kind = rawGuard(raw, true);
    if (kind !== 'legacy') return { ok: false, reason: kind === 'campaign' ? 'unsupported-schema' : kind };
    return migrateGuardedLegacy(raw);
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function parseCampaignSave(text        )                          {
  try {
    const raw          = JSON.parse(text);
    const kind = rawGuard(raw);
    if (kind === 'legacy') return migrateGuardedLegacy(raw);
    if (kind !== 'campaign') return { ok: false, reason: kind };
    const save = campaignData(raw);
    return save ? { ok: true, source: 'campaign', save } : { ok: false, reason: 'invalid-save' };
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function makeCampaignSave(
  p                            , time        , capabilities                                ,
)                          {
  const progress = validateCampaignProgress(p);
  if (!progress || typeof time !== 'number' || !Number.isFinite(time) || time < 0) return { ok: false, reason: 'invalid-save' };
  if (!checkCampaignCapabilities(progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
  return { ok: true, save: { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: time } } };
}

export function prepareCampaignRestore(
  save                  , capabilities                                , reason                      ,
)                        {
  try {
    if (!['continue', 'retry'].includes(reason) || rawGuard(save) !== 'campaign') return { ok: false, reason: 'invalid-save' };
    const valid = campaignData(save);
    if (!valid) return { ok: false, reason: 'invalid-save' };
    if (!checkCampaignCapabilities(valid.state.progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
    const progress = suppressCampaignAutoplayOnRestore(valid.state.progress);
    if (!checkCampaignCapabilities(progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
    const playTimeSeconds = valid.state.playTimeSeconds;
    return progress.completedMissions.length === 8
      ? { ok: true, plan: { kind: 'completed', progress, playTimeSeconds } }
      : { ok: true, plan: { kind: 'checkpoint', progress, checkpoint: progress.checkpoint, playTimeSeconds } };
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function retryCampaignFromCheckpoint(save                  , capabilities                                )                        {
  return prepareCampaignRestore(save, capabilities, 'retry');
}

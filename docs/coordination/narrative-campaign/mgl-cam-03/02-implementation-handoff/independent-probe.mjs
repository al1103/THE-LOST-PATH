import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
import { pathToFileURL } from 'node:url';
const root = '/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH';
const output = '/tmp/mgl-campaign-contract-implementation/probe-modules';
const files = ['contracts.ts', 'core/state.ts', 'core/campaign-progress.ts', 'core/campaign-intros.ts', 'core/campaign-save.ts'];
const hashes = {};
for (const name of files) {
  const source = fs.readFileSync(path.join(root, 'src/ma-giau-lac', name), 'utf8');
  hashes[name] = crypto.createHash('sha256').update(source).digest('hex');
  const code = stripTypeScriptTypes(source).replace(/from '(\.\.?\/[^']+)'/g, (_, specifier) => `from '${specifier}.mjs'`);
  const destination = path.join(output, name.replace(/\.ts$/, '.mjs'));
  fs.mkdirSync(path.dirname(destination), { recursive: true }); fs.writeFileSync(destination, code);
}
const C = await import(pathToFileURL(path.join(output, 'contracts.mjs')).href);
const P = await import(pathToFileURL(path.join(output, 'core/campaign-progress.mjs')).href);
const S = await import(pathToFileURL(path.join(output, 'core/campaign-save.mjs')).href);
const L = await import(pathToFileURL(path.join(output, 'core/state.mjs')).href);
const I = await import(pathToFileURL(path.join(output, 'core/campaign-intros.mjs')).href);
const capabilities = { schema: 'campaign-1', revision: 'independent-data-fixture', missions: [...C.CAMPAIGN_MISSION_ORDER], checkpoints: [...C.CAMPAIGN_CHECKPOINT_IDS], boundaries: [...C.CAMPAIGN_BOUNDARY_IDS], worldFacts: [...C.CAMPAIGN_WORLD_FACT_IDS], tutorialOpportunity: true, shrineNameTransaction: true, resolvedExitState: true, realPlayerExitTrigger: true };
const oracle = [
  { counts: [0], cp: 'gate-start' }, { counts: [0, 1], cp: null }, { counts: [1, 2], cp: 'well-paper' },
  { counts: [2], cp: 'rear-lane' }, { counts: [2, 3], cp: 'pond-porch' }, { counts: [3], cp: 'jetty' },
  { counts: [3], cp: 'shrine-bank' }, { counts: [3], cp: 'shrine-resolved' }, { counts: [3], cp: 'shrine-resolved' },
];
let matrix = 0, accepted = 0, roundTrips = 0;
for (let n = 0; n <= 8; n++) for (let c = 0; c <= 3; c++) for (const tutorial of [false, true]) for (const resolved of [false, true])
for (const checkpoint of C.CAMPAIGN_CHECKPOINT_IDS) for (let suppression = 0; suppression <= 9; suppression++) for (const map of [false, true]) {
  const progress = { completedMissions: C.CAMPAIGN_MISSION_ORDER.slice(0, n), clues: [...(map ? ['paper-map'] : []), ...C.STORY_CLUE_IDS.slice(0, c)].reverse(), checkpoint, tutorialProvided: tutorial, resolved, worldFacts: [], providedIntros: [], autoplaySuppressedThrough: suppression };
  const expected = oracle[n].counts.includes(c) && checkpoint === (n === 1 ? (c === 0 ? 'village-inner' : 'well-paper') : oracle[n].cp)
    && (n === 1 || tutorial === (n >= 2)) && resolved === (n >= 7) && suppression <= Math.min(8, n + 1);
  const actual = P.validateCampaignProgress(progress);
  assert.equal(actual !== null, expected, JSON.stringify(progress)); matrix++;
  if (actual) {
    accepted++; const built = S.makeCampaignSave(progress, 6.25, capabilities); assert.equal(built.ok, true);
    const parsed = S.parseCampaignSave(JSON.stringify(built.save)); assert.equal(parsed.ok, true); assert.deepEqual(parsed.save, built.save); roundTrips++;
  }
}
let schemaCases = 0;
for (const marker of ['campaign-1', 'campaign-future', null, false, '', 0, {}, [], undefined]) {
  const raw = { ...L.makeRunSave(L.createRunState()), schema: marker };
  assert.equal(S.migrateOwnLegacySave(raw).ok, false); schemaCases++;
  if (marker !== undefined) { assert.equal(S.parseCampaignSave(JSON.stringify(raw)).ok, false); schemaCases++; }
}
let behaviorCases = 0;
let p = P.createCampaignProgress();
const at = { phase: 'playing', gameplayInputAvailable: true, hunt: 'inactive', playerBoundaries: [] };
const event = { type: 'route-fact-earned', id: 'jetty-bridge-lowered' };
let earned = P.reduceCampaignProgress(p, event, at, capabilities);
assert.deepEqual(earned.progress.worldFacts, ['jetty-bridge-lowered']); assert.equal(earned.status, 'changed'); behaviorCases++;
assert.equal(P.reduceCampaignProgress(earned.progress, event, at, capabilities).status, 'repeat'); behaviorCases++;
let blocked = P.reduceCampaignProgress(p, event, at, { ...capabilities, worldFacts: [] });
assert.equal(blocked.status, 'capability-blocked'); assert.deepEqual(blocked.progress, p); assert.notEqual(blocked.progress.clues, p.clues); behaviorCases++;
p = { ...P.createCampaignProgress(), completedMissions: C.CAMPAIGN_MISSION_ORDER.slice(0, 6), clues: [...C.STORY_CLUE_IDS], checkpoint: 'shrine-bank', tutorialProvided: true };
const sameObservation = { ...at, playerBoundaries: ['exit-player-trigger'] };
const solved = P.reduceCampaignProgress(p, { type: 'shrine-resolved' }, sameObservation, capabilities);
assert.equal(solved.progress.completedMissions.length, 7); behaviorCases++;
assert.equal(P.reduceCampaignProgress(solved.progress, { type: 'map-inspected' }, sameObservation, capabilities).progress.completedMissions.length, 7); behaviorCases++;
assert.equal(P.reduceCampaignProgress(solved.progress, { type: 'reevaluate-boundaries' }, sameObservation, capabilities).progress.completedMissions.length, 8); behaviorCases++;
const saved = S.makeCampaignSave(solved.progress, 12, capabilities).save;
assert.equal(S.prepareCampaignRestore(saved, { ...capabilities, resolvedExitState: false }, 'continue').ok, false); behaviorCases++;
const restored = S.prepareCampaignRestore(saved, capabilities, 'continue');
assert.equal(restored.plan.progress.completedMissions.length, 7); assert.deepEqual(restored.plan.progress.providedIntros, []); behaviorCases++;
assert.equal(I.getCampaignAutoplayCandidate(restored.plan.progress, { phase: 'playing', origin: 'mission-unlock', presentationOwnership: 'granted', presentationStartReady: true }), null); behaviorCases++;
console.log(JSON.stringify({ status: 'PASS', matrix, accepted, roundTrips, schemaCases, behaviorCases, sourceHashes: hashes, limitation: 'Pure trusted DTO only; observation provenance/freshness and actual world/AI/camera remain separate integration PRE.' }, null, 2));

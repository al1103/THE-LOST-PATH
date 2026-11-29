# MA GIẤU — LẠC Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Each milestone must pass its read-only Claude Code review and relevant verification before the next milestone begins.

**Goal:** Replace the active Chú Bảy game with a single-player offline 3D horror escape game in a historical Vietnamese village, with Vietnamese in-game text, a house with usable doors, and a fair hide-and-seek ghost.

**Architecture:** Add a clean runtime under `src/ma-giau-lac/` and point the existing Vite/Electron shell to it only after the first scene compiles. Keep product state, save format, world rendering, interaction, ghost logic, and UI separate. Reuse the existing tested FPS controller and physical flashlight only through their narrow Three.js/input interfaces; do not import Chú Bảy narrative, state, rules, save, or UI modules.

**Tech Stack:** TypeScript, Three.js 0.187, Vite 8, Electron 45, Vitest 5, Playwright 1.65; all runtime assets local/offline.

**Spec:** `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md`

## Global Constraints

- Product: `MA GIẤU — LẠC`; Electron app ID `vn.magiau.lac`; one game in the Windows app.
- Version `0.1.0`; QA packages only in `release/ma-giau-lac/0.1.0-test/`; accepted installer only in `release/ma-giau-lac/0.1.0/`. Never write into old Uncle Bay outputs or V2/0.1.0 archives.
- New runtime: `src/ma-giau-lac/`; no Uncle Bay content, voices, Continue state, or UI in the new bundle.
- Single-player, offline Windows game; target one 20–30 minute route in late 1980s–early 1990s rural Vietnam: bamboo gate → well → communal yard → pond/empty house → shrine → provincial road.
- All in-game copy, objectives, clues, dialogue, and subtitles are natural Vietnamese; in-world props and sounds match the historical rural setting, with paper map/old motorbike/lanterns rather than modern phone or reflective traffic markers.
- At least one Vietnamese village house contains two playable rooms and working 3D doors; E toggles fully closed/90° open, holding Q cracks a closed door to 18° (~0.25 m geometric gap) and releasing Q restores it. E overrides a held Q-peek and opens to 90°; Q does nothing on an open door until released and pressed again. Closed and cracked doors block bodies; fully open doors rotate their collider clear. Real rays/flashlight pass through only the geometric gap, and wood blocks them.
- The ghost cannot manipulate doors in this version; it may traverse only doors fully opened by the player.
- Difficulty ramp: well is one scripted nonlethal tutorial approach; communal yard enables real hunts with two authored routes; pond opens the full multi-route graph and repeat hunts. The 5 m warning, 3 s minimum and 1.1 m catch radius never tighten.
- Ghost uses an authored graph of hiding anchors. Visibility is sampled at head, torso and shoulder points; any visible point through a real door gap counts as observed and freezes the ghost. It relocates only while outside the view frustum plus 12° guard and all samples are blocked by opaque geometry. Closed/peeking doors block route edges; only fully open doors permit traversal. No legal hidden route means it waits.
- A hunt cues at ≥5 m; capture is forbidden for 3 seconds after the cue and occurs only within 1.1 m while unseen. The well encounter is nonlethal. Checkpoints are the start gate and each completed well/communal-yard/pond marker.
- A wrong shrine name triggers a warned hunt; the player must evade before retrying the choice. Required clues gate the choice.
- Run four read-only Claude Code reviews at the four milestone gates, address justified findings, rerun affected checks, and record the response under `docs/reviews/ma-giau-lac/` before continuing.
- This workspace is not currently a Git repository. Do not invent commit steps; preserve a hash manifest and a recoverable milestone ZIP before changing the active entry or release identity.

## Review Focus

1. A previous Chú Bảy localStorage save must not appear as Continue; test a populated old key beside an empty new profile. Preserve old installer/archive paths while verifying new output folders.
2. Positive horizontal mouse input at the new spawn must turn the camera/world to the player’s right; test the actual spawn bearing, not only yaw arithmetic.
3. First W/D press after clicking Begin must move immediately, including when a menu button had focus; test native browser input.
4. Door swing, body collider, flashlight ray and opaque occluder must agree for closed, Q-peek at 18° and fully-open poses; test the door hinge at both sides, E overriding held Q, Q ignored while open until released, and inspect/shine through the real gap.
5. The ghost must not relocate during the 12° boundary, through an opaque wall, into an invalid anchor, or during a long frame; tests must prove it waits or freezes instead.

---

### Task 1: Create isolated game contracts, state, save and tests

**Files:**
- Create: `src/ma-giau-lac/contracts.ts`
- Create: `src/ma-giau-lac/core/state.ts`
- Create: `src/ma-giau-lac/core/state.test.ts`
- Create: `vitest.ma-giau-lac.config.ts`
- Create: `tsconfig.ma-giau-lac.json`
- Modify: `package.json` scripts only for the new test/typecheck commands; keep the old commands available as `test:legacy` during migration.

**Interfaces:**
- `LandmarkId = 'well' | 'communal-yard' | 'pond'`; `CheckpointId = 'gate' | LandmarkId | 'shrine'`.
- `GamePhase = 'menu' | 'playing' | 'paused' | 'dead' | 'ending'`.
- `DoorId = 'village-gate' | 'house-front' | 'inner-room'`; `DoorState { open: boolean }`. `RunState` owns ordered landmark progress, earned clues, current checkpoint, these door states, ghost phase/anchor, play time, phase and death reason. The temporary Q-peek pose is input state, not a saved progression award.
- `createRunState(): RunState`, `makeRunSave(state): SaveData`, `parseRunSave(text): SaveData | null`, `loadRunSave(): SaveData | null`, `storeRunSave(state): boolean`, `retryFromCheckpoint(state): RunState`.
- Save key must be `ma-giau-lac-save-v1`; product discriminator `ma-giau-lac`; validate checkpoint/landmark ordering and reject all malformed or foreign saves.

- [ ] **Step 1: Write failing state/save tests** for new game initialization, ordered landmark/checkpoint progress, retry restoration and legacy Chú Bảy save rejection.
- [ ] **Step 2: Run** `npm run test:ma-giau-lac -- src/ma-giau-lac/core/state.test.ts`; confirm the expected missing-module failures.
- [ ] **Step 3: Implement** contracts, state helpers and isolated test/typecheck configuration with no imports from `src/uncle-bay/`.
- [ ] **Step 4: Run** `npm run test:ma-giau-lac -- src/ma-giau-lac/core/state.test.ts` and `npm run typecheck:ma-giau-lac`; require all tests and strict typecheck to pass.

### Task 2: Build the new menu, HUD and first playable roadside slice

**Files:**
- Create: `src/ma-giau-lac/main.ts`
- Create: `src/ma-giau-lac/ui/index.ts`
- Create: `src/ma-giau-lac/ui/style.css`
- Create: `src/ma-giau-lac/ui/check-ui.mjs`
- Create: `src/ma-giau-lac/audio/index.ts` for bundled opening/interaction cues, extended in Task 6.
- Create: `src/ma-giau-lac/world/index.ts`
- Create: `src/ma-giau-lac/world/world.test.ts`
- Create: `src/ma-giau-lac/core/player-adapter.ts` only if the existing controller needs a thin structural adapter.
- Modify: `index.html` entry, language/title/metadata/CSP; leave Electron/package release identity until a bootable scene exists.

**Interfaces:**
- `createWorld(): GameWorld` returns a Three.js scene, player spawn, named interaction targets, stable mutable `Box3[]` colliders, opaque occluders and `update/dispose` methods.
- `InteractionTarget` has `id`, `label`, `actions`, `object`, `position` and optional `reach`; `GameWorld` has `scene`, `spawn`, `targets`, `colliders`, `occluders`, `update(dt, context)` and `dispose()`.
- `createUI(container, callbacks): GameUI`; callbacks: start, continue, resume, pause, interact, retry and menu.
- `startGame(container?): { stop(): void }` composes the world, existing FPS controller, existing physical flashlight, audio, new state and new UI.
- `createAudio()` initially exposes `start()`, `cue(id, position?)`, `setPaused(paused)`, `setVolume(volume, muted)` and `dispose()`; later story cues extend the same local-only interface.
- The roadside scene shows An’s stalled period-appropriate old motorbike, bamboo gate, oil lantern/cloth trail marker, and one paper-map objective. The menu explicitly says MA GIẤU — LẠC in Vietnamese and has no Chú Bảy copy.

- [ ] **Step 1: Write failing scene/UI contract tests** for spawn, visible objective target, menu identity and old-save Continue behavior.
- [ ] **Step 2: Run** the focused Vitest command and UI checker; confirm failures before implementation.
- [ ] **Step 3: Implement** the first renderable scene, simple HUD/menu, start/resume/retry phases and the safe FPS/torch adapters.
- [ ] **Step 4: Run** focused tests, strict typecheck, and `node src/ma-giau-lac/ui/check-ui.mjs`; manually start Vite and confirm Begin → roadside scene with zero page errors.
- [ ] **Step 5: Milestone 1 Claude review.** Review only the new runtime, menu/entry diff and test output. Fix justified findings and rerun changed checks before Task 3.

### Task 3: Build the guided village route and functional house doors

**Files:**
- Create: `src/ma-giau-lac/world/geometry.ts`
- Create: `src/ma-giau-lac/world/doors.ts`
- Create: `src/ma-giau-lac/world/doors.test.ts`
- Modify: `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/world/world.test.ts`, `src/ma-giau-lac/ui/index.ts`, `src/ma-giau-lac/ui/style.css`.

**Interfaces:**
- `createDoor(spec, colliderIndex, occluders): DoorRuntime` yields a hinged Three.js group, state-driven update, stable collider slots and opaque mesh registrations.
- `DoorRuntime` exposes `update(open: boolean, peeking: boolean, dt: number): void`; it animates the actual panel about its hinge to 0°, 18° or 90°; door `open` state stays authoritative in `RunState`, Q-peek is transient held input.
- At least the house entrance and one interior door have visible frame, leaf, hinge and handle; E toggles closed/open; holding Q while looking at a closed door opens the real 18° gap, release closes it. A closed/peeking collider prevents body passage; the fully-open collider rotates clear. Tests raycast sight/light through the actual gap and against the opaque leaf.
- Route has readable ground, two rooms, sightline-safe width, three sequential marker locations and clear return path. Within-area detours are optional and do not reorder objectives.

- [ ] **Step 1: Write failing door/world tests** for panel hinge rotation at 0°/18°/90°, closed/peek/open collision, E overriding held Q, Q ignored while fully open, ray obstruction through wood, torch visibility through the real door gap and body-width route clearance.
- [ ] **Step 2: Run** the focused world tests; confirm each new assertion fails against the absent door runtime.
- [ ] **Step 3: Implement** house geometry, routes, two functional doors and the first in-world objectives.
- [ ] **Step 4: Run** door/world tests, typecheck and native/browser walk-through; inspect open/closed door and gap views.

### Task 4: Implement the fair hiding/approach/capture ghost

**Files:**
- Create: `src/ma-giau-lac/core/ghost.ts`
- Create: `src/ma-giau-lac/core/ghost.test.ts`
- Create: `src/ma-giau-lac/world/ghost-actor.ts`
- Modify: `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/core/state.ts`, `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/ui/index.ts`.

**Interfaces:**
- Ghost phase: `'hidden' | 'approaching' | 'warning' | 'exposed' | 'caught'`.
- `updateGhost(state: RunState, dt: number, sense: GhostSense): GhostEvent[]` consumes only world-authored legal hidden routes, visibility/occlusion, player distance and elapsed time; it returns phase/anchor changes and cue events, never mutates the world or invents a destination.
- `GhostSense` includes observed/occluded flags for head, torso and both shoulders, `playerDistance`, `warningElapsed`, and authored graph routes; any visible sample freezes the ghost. Route relocation requires every sample occluded, destination outside frustum + 12°, and all graph edges collision-free with only fully-open doors traversable.
- Ghost actor is a visible 3D silhouette with shadows and real occlusion; movement freezes if any sampled point becomes visible. Warning cues begin at ≥5 m; capture cannot occur until 3 seconds later and only at ≤1.1 m while unseen. The first encounter is nonlethal until the well checkpoint. Retry uses `retryFromCheckpoint`. Closed and Q-peeking doors block authored graph edges; fully-open doors allow them, and the ghost never opens a door.
- If E is pressed while Q-peek is held, E cancels Q-peek and sets the target pose to 90°; angles never add together. Releasing Q without E restores the previously closed pose. Q is ignored while open until it is released and pressed again.

- [ ] **Step 1: Write failing deterministic tests** for visible freeze, the 12° boundary, opaque-wall requirement, no-route wait, clear-path movement, 5 m warning cue, ≥3 s minimum, 1.1 m capture threshold, nonlethal well tutorial, yard/pond graph ramp, escape/recovery and Retry.
- [ ] **Step 2: Run** the ghost tests and confirm RED for the new rules.
- [ ] **Step 3: Implement** pure ghost transitions, route sensing and the visible actor; add focused offline audio cues without reusing Chú Bảy voices.
- [ ] **Step 4: Run** ghost/world tests and a real-input encounter through one closed and one open door.
- [ ] Continue focused door and ghost checks through Task 5; review the complete second milestone at the Task 5 gate.

### Task 5: Add sequential landmarks and real checkpoints

**Files:**
- Create: `src/ma-giau-lac/content/route.ts`
- Create: `src/ma-giau-lac/core/progression.ts`
- Create: `src/ma-giau-lac/core/progression.test.ts`
- Modify: `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/ui/index.ts`, `src/ma-giau-lac/main.ts`.

**Interfaces:**
- Route content contains three authored landmarks in order: well, communal yard, pond/empty house; each has a short objective, visible clue, interaction target and earned checkpoint.
- `completeLandmark(state, id): ProgressResult` only advances the next expected landmark, records its clue and checkpoint once, and returns a user-facing message; duplicate/out-of-order interactions never grant future progress.
- HUD displays the current step and next physical direction cue; journal/map recap only shows clues already earned.

- [ ] **Step 1: Write failing tests** for order, duplicate activation, checkpoint persistence, Retry preservation and future-clue spoiler prevention.
- [ ] **Step 2: Run** the focused tests and confirm RED.
- [ ] **Step 3: Implement** landmark content/progression and its world interactions.
- [ ] **Step 4: Run** progression/world tests and a native-input route from gate through all three checkpoints.
- [ ] **Step 5: Milestone 2 Claude review.** Review the house, doors, ghost fairness, ordered landmarks and earned-checkpoint evidence. Resolve justified findings and rerun before Task 6.

### Task 6: Complete the mystery, name-choice ending, death and sound arc

**Files:**
- Create: `src/ma-giau-lac/content/story.ts`
- Create: `src/ma-giau-lac/core/ending.ts`
- Create: `src/ma-giau-lac/core/ending.test.ts`
- Modify: `src/ma-giau-lac/audio/index.ts`
- Create: `src/ma-giau-lac/audio/audio.test.ts`
- Create: local game audio assets only as needed under `public/ma-giau-lac/audio/`.
- Modify: `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/ui/index.ts`, `src/ma-giau-lac/ui/style.css`, `src/ma-giau-lac/main.ts`.

**Interfaces:**
- Earned clues reconstruct one child’s name; `chooseName(state, nameId): EndingResult` only lets the shrine choice conclude after required clues. Correct choice unlocks the exit; wrong choice is explained and increases warning pressure without instant death.
- `createAudio(): GameAudio` exposes start, positional cue, update(listener), volume, pause and dispose; all requests resolve to bundled relative assets or local WebAudio, never network URLs.
- Narrative reveals the hide-and-seek tragedy through environmental evidence, short subtitles and sound cues; no long exposition dump or Chú Bảy dialogue.

- [ ] **Step 1: Write failing tests** for clue-gated name choice, wrong/right responses, warned wrong-name hunt and evade-before-retry, escape completion, death screen, Retry checkpoint, subtitle safety and offline audio URL resolution.
- [ ] **Step 2: Run** the focused tests and confirm RED.
- [ ] **Step 3: Implement** the story, ending, death/retry flow and authored ambience/cues.
- [ ] **Step 4: Run** core/UI/audio tests and native-input completion plus death/retry routes.
- [ ] **Step 5: Milestone 3 Claude review.** Resolve justified story/gameplay/audio findings and rerun before release integration.

### Task 7: Cut over product identity and verify the Windows app

**Files:**
- Modify: `index.html`, `package.json`, `electron/main.cjs`, `vite.config.ts` only if required, root icon assets under `build/`, E2E configuration/specs under `tests/e2e/ma-giau-lac/`.
- Modify: `tsconfig.ma-giau-lac.json`, `vitest.ma-giau-lac.config.ts`; default `npm test` and `npm run build` to MA GIẤU while retaining an explicit legacy test command during migration.
- Create: `playwright.ma-giau-lac.config.ts`, `scripts/verify-ma-giau-lac-win.mjs`, and release evidence under `release/ma-giau-lac/`.
- Keep: `src/uncle-bay/**` and old release directories outside the new app entry/bundle as rollback material until acceptance.

- [ ] **Step 1: Add failing identity and packaged-flow tests** for MA GIẤU window/app ID, local file URL, fresh profile, no old-story UI/assets, new save Continue, door route, ghost encounter, ending and Retry.
- [ ] **Step 2: Run** tests to confirm the identity/route checks expose the remaining Chú Bảy shell metadata.
- [ ] **Step 3: Implement** version `0.1.0`, MA GIẤU Electron/app/installer identity, new build/test scripts, local icon and Windows verification helper. QA writes to `release/ma-giau-lac/0.1.0-test/`; accepted installer writes to `release/ma-giau-lac/0.1.0/`.
- [ ] **Step 4: Verify** full new Vitest suite, strict TypeScript, UI checker, selected E2E, `npm run build`, packaged offline smoke, door/ghost route and artifact hash.
- [ ] **Step 5: Milestone 4 Claude review.** Review the frozen final diff, all test logs, package manifest and limitations; fix justified release findings and rerun affected checks.
- [ ] **Step 6: Only after packaged acceptance**, remove the legacy 12-night story from active project distribution; retain the already-built old installer as a separate historical artifact and record what was removed.

## Milestone Gates

| Gate | Included tasks | Required evidence before Claude review | Progress after review |
|---|---|---|---|
| 1 — Playable opening | 1–2 | strict typecheck, focused state/UI tests, menu → roadside, no runtime errors | Address findings, verify, then build house/doors and ghost |
| 2 — House, ghost and checkpoints | 3–5 | door poses/LOS tests, ghost visibility graph and ≥5 m/3 s/1.1 m rules, ordered markers and earned Retry | Address findings, verify, then complete ending/audio |
| 3 — Complete story | 6 | clues → name choice → exit; wrong-name warned hunt; death/Retry; offline audio | Address findings, verify, then cut over release identity |
| 4 — Windows release | 7 | full suite, build, packaged file:// route, no external requests/errors, manifest/hash, old archives untouched | Address findings, verify release artifact; report limits |

## Plan Self-Review

- Spec coverage: app identity/version/output/save isolation (Tasks 1, 2, 7); first-person/torch/menu (Task 2); readable village/functional two-room house/doors (Task 3); fair new ghost and quantified warning/capture (Task 4); three ordered objectives/checkpoints (Task 5); mystery/name ending, risky wrong choice and sound (Task 6); offline Windows/release and removal of active old story without overwriting historical artifacts (Task 7).
- Input cases pinned: stale save, actual right-turn and first movement, door collision/occlusion at multiple openings, ghost boundary/occlusion/no-route, long-frame catch-up and packaged offline asset loading.
- Shared interfaces are introduced in Task 1 before world/UI/ghost consumers. Old runtime remains isolated and is never imported as narrative/state/UI.
- The plan intentionally does not contain implementation bodies or force an art style beyond the approved Vietnamese village horror direction.


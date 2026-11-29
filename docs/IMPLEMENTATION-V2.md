# Chapter canon 0.2.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Existing workspace delegation policy wins: reuse the five specialists through coordinator 00; do not create replacement agents.

**Goal:** Implement the user's new twelve-chapter story, physical chapter mechanics, three distinct endings and post-credit in an offline Windows 0.2.0 playable.

**Architecture:** Extend the current Three.js/Electron app and its content/world/gameplay/UI contracts. Start chapter 1 directly and transition sequentially; keep a true authored tower corridor event. Use bounded chapter-specific scene builders and camera/event timelines rather than replacing cinematic actions with subtitle text.

**Tech Stack:** Existing pinned TypeScript/Three.js/Vite/Electron/Playwright, no new dependency without a demonstrated need.

**Spec:** `docs/CHAPTER_SPEC_V2.md`; supersedes the 0.1 chapter order/endings. `MASTER_SPEC.md` still defines A–H and storytelling quality.

## Global constraints

Các tọa độ, số bước, thời gian và quy ước ID trong contract là lựa chọn triển khai có thể điều chỉnh để chơi được; không được dùng chúng thay cho hành vi người dùng yêu cầu. Không đặt quota tài liệu chung cho mọi chương. Chỉ bắt buộc các vật chứng và điều kiện cụ thể của từng chương; mọi quy định thêm về gating ending/lịch sử loop phải phục vụ trải nghiệm được yêu cầu.

- Exactly 00 + the existing 01–05 IDs. 00 assigns/reads/accepts their work. Root owns packaging/version/foundation and independent visual/app verification.
- The user supplied an actionable chapter specification; implement it under existing authorization, no repeated design/platform approval.
- No Git repository exists, so no Git worktree is possible. Work in the shared workspace with disjoint leases; verified 0.1 source ZIP and existing 0.1 installer preserve rollback.
- 0.1 installer stays byte-for-byte untouched. 0.2 package output goes to `release/0.2.0`; source save gets a separate v2 key/version, preserving old player data and settings.
- No concurrent build/dist/package writes. Root alone builds/packages once runtime is stable. Tests/noEmit/dev are allowed; do not rerun completed stages absent changes/failures.
- No public deployment, fabricated pass claims, placeholder code or text-only mechanics. Explicitly distinguish production backlog from actual procedural playable.
- Game remains English; user-facing progress/docs Vietnamese. No CDN, remote requests or player telemetry.

## Review focus

1. Old saves/settings: old key is never overwritten or interpreted as the new reordered story. New parse/version/choices validation rejects corrupt or unearned progression.
2. Sequence/skip/retry: starting and exiting, cinematic skips, death/retry, reload, credits skip and loop must preserve the right chapter/state without double rewards or soft locks.
3. Physical mechanics: jump landing, climb, gravity platforms, water gates/buoyant object and reflected-only paths need actual spatial/visual effects and collision, not only option labels.
4. Narrative branches: machine8 and First11 choices persist and visibly change later scenes/ending framing; all three final choices remain available and distinct.
5. Low motion/offline: black/no-HUD openings still progress/read inputs; reduced motion and skipped credits retain essential information; recording/replay stays local, bounded and has a clear fallback if unsupported.

## Task 1 — Contract and progression foundation (02 via 00, urgent)

**Files:** lease `src/contracts.ts` to 02 for V2; `src/core/state.ts`, `src/core/mechanics.ts`, `src/core/threat.ts`, `src/player/controller.ts`, `src/main.ts`, `tests/state.test.ts`.

**Interfaces:** Retain module exports `createWorld(chapter|null)`, `createAudio()`, `createUI(container,callbacks)`, `CHAPTERS` and `startGame`. 02 publishes exact V2 contract before 01/03/04 substantive runtime edits. Root will not edit leased contracts concurrently.

- [ ] Write failing V2 save isolation, new chapter sequence, branch/ending and physical-controller regressions.
- [ ] Publish contract: twelve new themes/mechanics; variable-length chapter steps/interaction IDs; cinematic event/time/camera hooks; physical surface/climb data; new ending choice `erase|sacrifice|loop`; UI state for hidden HUD/credits/postcredit as needed.
- [ ] Keep types small and concrete. Resolve common contract with 00; record exact keys/steps in `docs/coordination/V2-CONTRACT.md` so the other owners do not guess.
- [ ] Implement mechanics and chapter-local state; world renders that state, gameplay owns threat/collision-authoritative state. Do not duplicate enemy movement in world/main.
- [ ] Implement direct city new game, actual stand-up interaction with delayed tutorial, sequential transitions, no hub reset between every chapter, correct milestone cinematics, dynamic objective/total.
- [ ] Implement jump/climb/gravity as physical movement using world surface metadata; meaningful water/loop/mirror/escape conditions.
- [ ] Implement save v2, committed choices, three endings and loop restart; credits/post-credit state. Optional local bounded canvas gameplay recording may supply actual video to 03/04; unsupported recording must be reported honestly.
- [ ] Run targeted tests/noEmit; hand off stable source/contract and reproduction actions.

## Task 2 — Content and complete A–H adaptation (01 via 00)

**Files:** `src/content/chapters.ts`, `docs/chapters/`, `docs/game-design/`.

**Interfaces:** Use 02's exact contract. Data contains all required mandatory and optional evidence, English dialogue faithful to V2 spec, ordered puzzle steps/positions/events and branch-reactive content.

- [ ] Build a requirement/beat matrix for all 12 chapters, flag present vs implemented vs production-only.
- [ ] Replace the old chapter canon in runtime data, not just titles; remove incompatible old endings, reveals and hospital/archive/orchard/school/convoy arcs from current docs.
- [ ] Supply each chapter's opening/middle/climax, exact cliffhanger/next transition, concrete mandatory interactions and optional environmental stories.
- [ ] Rewrite the 12 A–H dossiers and narrative/acceptance/backlog files; archive old dossiers only in the 0.1 source ZIP instead of retaining duplicate active chapter numbering.
- [ ] Resolve clues before twists: 03:17 stays mysterious; twelve archived deaths vs current player's death count; no resurrection of Earth; simulation disclosure paced through 6/8/10/11.
- [ ] Verify content contract/beat matrix, hand off real action sequence to QA.

## Task 3 — Authored chapter worlds, actors and cinematic actions (03 via 00)

**Files:** `src/world/` (may split scene builders by chapter responsibility).

**Interfaces:** Exact world/context/camera/surface hooks from task 1, content IDs/positions from task 2. Preserve existing createWorld/createAudio exports.

- [ ] Add failing scene/collider/state assertions for required landmarks, accessible targets, floor heights and event animations.
- [ ] Build recognizable spaces: city/bus/store/office/fountain/tower corridor; station/passengers/train; five-room flooded house; looping office; neon park/three attractions/theater; numbered 12-pod lab; floating temple; machine heart; mirror maze; destroyed city reuse; control monitors; white room and dark postcredit desk.
- [ ] Distinct silhouettes/material/lighting and usable navigation, no giant placeholder blocks filling every theme or hiding target approach. No invisible common floor under the temple void.
- [ ] Animate required actions: stand-up/phone/lights/roof double, passenger head turns and train, water/memory/floating crate, corridor changes, mascots/CCTV, pods open/clones escape, bell/island freeze/twelve doubles, machine subsystems, mirror/shard avoidance, timed collapse/energy wave, First chair/exit and ending-specific dissolves.
- [ ] Provide actual camera positions/targets per event; synchronize event timing with dialogue. Respect Reduced Motion through core context, never block controls on a needed camera angle.
- [ ] Post-credit phone uses actual locally recorded gameplay when available; identify any fallback accurately in docs. Do not use external player data.
- [ ] Scene tests/noEmit, hand off stable visuals and areas requiring root review.

## Task 4 — UI, immersion and finale presentation (04 via 00)

**Files:** `src/ui/`, integration notes only.

**Interfaces:** Task 1 UI snapshot/callbacks; same createUI export, preserved settings storage.

- [ ] Update menu/version/story description and help for jump/climb/new mechanics.
- [ ] Hide tutorial/HUD during waking and white-room silent sections, preserve essential accessible actions after intentional delay. Display variable step count/objective/resources and collected-only evidence.
- [ ] Render machine8/First11 and final A/B/C choices clearly, choices have actual callbacks and no hidden score gating of final choices.
- [ ] Distinct ending presentation in sync with world cinematic; credits and post-credit messages in correct order, Skip credits still reaches post-credit, return/restart loop can be used by keyboard.
- [ ] UI-specific regression/checker, small-window/readability/reduced-motion review, stable handoff.

## Task 5 — Beat-based QA and real-input new journey (05 via 00)

**Files:** `tests/content.test.ts`, `tests/e2e/`, `playwright.config.ts`, `docs/qa/`, `README.md`.

**Interfaces:** Consume actual contract, canon and owner handoffs. Separate V2 reports/evidence from historical V1 verification. Do not use V1 test IDs/order/actions as V2 acceptance.

- [ ] Write failing checks for all required chapters/beats/three endings, real physical mechanics and save separation. Update tests for changed semantics; do not delete meaningful validation to get green.
- [ ] Per-owner regression tests as code arrives, report concrete reproduction and expected/actual to 00.
- [ ] Real-input journey from city waking through 12 in new order, no manufactured save or teleport. Geometry planner is allowed for movement only; export earned browser profile/checkpoints for retries and preserve coverage.
- [ ] Verify optional city shop/office, three fuses, water-level accessibility, changing-corridor recognition, park games, 12 pods, temple jump/climb and void fall, machine branches and later consequences, mirror path, collapsing city, First choice.
- [ ] Verify all A/B/C endings + credits/post-credit including loop's actual return to city; start from legitimately earned final checkpoint for alternate choices. Include death→Retry and reload→Continue regressions.
- [ ] Root final binary offline launch verification has its own proof. Do not claim clean-machine NSIS install, full packaged playthrough or hardware FPS unless actually tested.
- [ ] Final README/QA/coverage with failures and honest unimplemented beats; no repeated checks that already passed unchanged.

## Task 6 — Root integration and Windows deliverable

**Files:** `package.json`, lockfile, packaging config, `scripts/verify-windows.mjs`, visual capture helpers, V2 release report/manifest.

- [x] Preserve 0.1 source: `release/Twelve-Final-Doors-Source-0.1.0.zip`, 107 entries, integrity verified; original installer untouched.
- [ ] Set version 0.2.0 and output `release/0.2.0`; reuse installed dependencies.
- [ ] Independent review of new content/contracts/source integration and changed scenes. Do not take subtitle-only claims as implemented cinematic actions.
- [ ] Once source stable, root exclusively runs new unit/TypeScript/build and NSIS packaging; fix actual failures through owners.
- [ ] Launch actual 0.2 packaged binary offline with fresh profile and assert start into chapter 1; inspect rendered changed pages/scenes and all ending evidence. Verify old installer stays unchanged.
- [ ] Record actual version/artifact size/hash and exact tested scope; final Vietnamese handoff with install path and remaining production limits.

No Git commits apply in this non-Git workspace. No new approval is required for authorized local reversible implementation; do not publish externally.

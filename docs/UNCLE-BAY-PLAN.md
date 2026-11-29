# Uncle Bay Implementation Plan

> Agentic workers: use the existing coordinator and five existing specialists. User authorization to implement is already given. Do not create threads, seek design reapproval, or stop after the plan. Current source ownership below supersedes the old V2 task leases once 00 confirms a safe boundary.

**Goal:** Ship a playable offline Windows 3D Vietnamese horror game with twelve nights and a physical, animated right-hand flashlight.

**Architecture:** Keep Three.js/Vite/Electron. Put new product runtime in `src/uncle-bay/`; preserve existing Elias modules. One shared contract and one authoritative state. House supplies mesh interactions/collision; core owns player/state/rules; viewmodel owns hand/torch geometry and lens-anchored real light; UI displays the actual snapshot; root supplies packaged Vietnamese sound. No alternate debug game is a substitute for the actual entry point.

**Spec:** `docs/UNCLE-BAY-SPEC.md`, current user prompt. Stack versions remain the installed lockfile; no new framework needed.

## Global constraints and ownership

- Only root changes package/lock/config/index/Electron/scripts/build assets and runs build/pack/dist. New product 0.3.0, app ID `vn.chubay.twelvenights`, output `release/uncle-bay/0.3.0`. Preserve 0.1.0 and archive in-progress V2 before changing entry/product files.
- 00 coordinates the same five UUIDs; writes TEAM, agents metadata and coordination docs; audits handoffs and honest evidence. No documentation-governance detour blocking gameplay.
- 02 owns `src/uncle-bay/contracts.ts`, `core/`, `main.ts`, `tests/uncle-bay-state.test.ts`. Publishes exact contract early and coordinates target transforms/door geometry with 03 and flashlight state/rig with 04.
- 01 owns `src/uncle-bay/content.ts`, `docs/uncle-bay/` narrative/interaction matrix. Twelve playable nights, specific evidence/dialogue, not chapter cards only.
- 03 owns `src/uncle-bay/world/`: authentic Vietnamese house, props, door/drawer/figure animation, room lights, interaction positions and physical colliders. No old-city/Western-mansion assets. No audio edits in this iteration.
- 04 owns `src/uncle-bay/flashlight/` and `ui/`: hero hand/torch/switch animation, actual lens light/beam/shadows, minimal localized UI. Priority hero rig first, UI second. No world/audio/core edits.
- Root owns `src/uncle-bay/audio.ts`, `public/uncle-bay/audio/`, packaging and independent visual/packaged QA. Root reads the shared contract before audio implementation.
- 05 owns `tests/uncle-bay-*` except state tests owned by 02, `docs/qa/uncle-bay/`, release README. Actual-input gameplay plus lighting/hand images and battery tests. No generated saves, teleport or test-only shortcuts in acceptance route. Narrow component tests can directly set conditions when clearly attributed.
- Root dev5174 remains available; when entry changes it becomes the new game. Do not start parallel build writers or unnecessary servers.

## Review focus

1. Camera looks up/down/turns and approaches a wall: hand remains naturally held, spotlight stays on lens, beam/shadow meet actual objects.
2. Empty/low battery, pause, blur and menu: no negative charge, phantom light, drain while paused, held-key input leakage or irreversible resource starvation.
3. Hinged/slightly opened/locked doors and cabinet drawers: geometry, interaction point, reach/occlusion and collider remain mutually consistent; never interact through a wall.
4. Repeated F, UI focus, lost pointer lock, death/Continue and next night: consistent rig/light/audio/event state and no leaked resources/listeners.
5. Twelve nights: distinct objectives really change the world; recollections have evidence/payoff; source-only tests do not certify the packaged app.

## Task 0 — Safe transition and rollback (00 + root)

- 00 requests all five finish only current in-flight writes and report safe idle, files and unfinished work. No further V2 tests/builds.
- Root snapshots existing source/config/docs before switching product entry and isolated compiler config; verify ZIP entries and version. Preserve old installers.
- 00 records the new five leases above. Avoid changing unrelated historical V2 evidence to appear completed.

## Task 1 — Shared runtime contract and state (02, first dependency)

- Publish `contracts.ts` + `docs/coordination/UNCLE-BAY-CONTRACT.md` with exact factory signatures for world, flashlight, UI, audio and content. Cover input/player pose, colliders, interaction descriptors/action outcome, doors/room lights, night/local progression, torch charge/on/cells/toggle time, horror figure position/visibility, inspect journal, phases, save and sound events. Choose concrete units (metres, seconds, charge 0..1).
- World and flashlight use authoritative snapshot/context; light belongs to flashlight module, environment lights to world. Define how world provides raycast occluders so beam and interaction cannot traverse walls.
- Define localized UI callbacks once. Voice manifest can be `Record<string,string>` imported from root audio; core emits semantic sound/voice IDs. `createAudio()` supports start-after-user-gesture, cue, listener/world position, volume/mute, pause/dispose. Root implements exact exported interface after reading.
- Add small state tests before implementation for battery drain/pause/depletion/replacement, door locks/key consumption, ordered night advancement, save isolation and death/retry. Do not enforce authored implementation numbers as user requirements.
- Wire actual main entry with moving FPS camera/renderer and integrated modules as soon as they exist. No completed-game claim on a stub room.

## Task 2 — Authored twelve-night game (01 + 02)

- 01 reads contract then writes twelve night definitions, Vietnamese natural dialogue and inspectable evidence. Each has unique meaningful actions, staged reveal, clear objective and true ending. Map every offered prompt to a core action and visible response.
- 02 implements those rules, real pickup/search/light/door/phone/radio/altar actions, F on/off and R replacement, figure events based on actual light/gaze/progress, minimal head motion, collision and save/continue/retry.
- Test each new nontrivial rule once, then actual player journey is 05's job. No new rules to fake success or hide incomplete beats.

## Task 3 — Vietnamese house (03)

- Author the house plan/semantic prop IDs in agreement with 02 before multiplying geometry. Human-scale living room/altar front, kitchen, bedroom, storage, porch/courtyard, tiled roof, real doors/windows. Use actual gaps/surfaces, colliders outside navigable openings.
- Create required recognizable props with purpose/support. Set fixed independent warm practical lights and cool moon. Cast/receive shadows on wood, floors, doors, furniture and ceramics.
- Implement actual doors/drawers, fan motion, shifted photos/objects and Uncle Bay figure variants from shared state. Respect unlit dark corners without making room unreadable.
- First integrated actual house/porch image for root review before broad polish. Then fix geometry/readability/target access defects, not just test tolerances.

## Task 4 — Physical flashlight + hand and UI (04)

- Read 3dviz lighting/scale and object-craft guidance. Build 3D right hand gripping aged-metal flashlight, thumb over visible switch. Use stable joined transforms and finger contacts; no flat sprites or floating barrels.
- Allocate reusable rig geometry/materials once. Lens-anchored spotlight, physically sensible falloff and real shadows, beam fade/collision clipping. Fixed renderer exposure. Walking/crouch/sprint sway small; toggle thumb/switch and torch movement visibly synchronized with actual light/click. Respect reduced motion.
- Component checks for pose/lens direction/toggle, zero battery/no light, fixed ambient across F, raycast clipping; actual images at rest/up/down/toggle/on/off reviewed by root and 05.
- Vietnamese menu/pause/settings/journal/inspection/night objectives, discreet battery/cells indicator, mouse control hint, subtitles and accessible buttons. No giant UI blocking viewmodel or key scene.

## Task 5 — Offline Vietnamese audio (root)

- Generate/source local natural Vietnamese male voice for authored Uncle Bay lines, no account/key assumption and no runtime network. Document generator/provenance and fallback limitations; do not present synthetic placeholder tones as speech.
- Author quiet rural ambience and specific localized cues (wooden knock/hinge, tile steps, fan/radio, torch click). Mix at restrained levels with spatial cues; implement mute/pause/dispose and audio gesture start. Use source assets bundled under public/uncle-bay/audio.
- Verify file decode and listen to representative voice/knock/click. Use actual audio manifest IDs agreed with 01/02. Voice availability cannot stall first render.

## Task 6 — Integration, actual QA and packaging (05 + root)

- 05 starts with spec/state/light tests; then actual main-input first-night route and fixed-exposure screenshots on/off/door/floor/ceiling/furniture/thumb. Resolve fixture bugs by trace before filing game defects.
- Real-input twelve-night route, earned Continue, failure/retry, replacement battery, all interaction classes, low/empty flashlight, pauses and household lights independent. Write exact scope in evidence.
- All owners source-stable -> root one sequential typecheck/test/build/dist. New NSIS install file at versioned new product path; no install over user's running game. Packaged file:// forced-offline first night and flashlight checks with fresh app profile.
- Root inspect actual images, confirm old artifact unchanged and new hash/size, write release report. Clean-machine NSIS installation and unsigned status are separate limits. Close root dev only after QA releases it. Deliver actual installer link and concise Vietnamese controls.

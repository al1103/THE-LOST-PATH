# BUILD-V2-02 integration / recovery note

Scope:02 contracts/main/core/player/tests-state; no package/Electron/world/UI edits, no root build/dist commands. Canon docs/CHAPTER_SPEC_V2.md. Contract docs/coordination/V2-CONTRACT.md and V2_LAYOUT.

## Implemented source
- version2 isolated save/key; prefix progression, immutable/idempotent chapter completion, committed machine-8/first-11 choices, distinct erase/sacrifice/loop, per-run ending history. Loop returns actual city with history/evidence/playtime retained; explicit NewGame resets.
- Variable-step Mechanics, threefuses, gaze/dwell,timedwheel/control, watermetres/key/raftheight,actualofficewrap recognition,templeblock/gravity/elevatedfragments,reflectionbridgephysicalposition gate,collapse clocks,threeungatedfinalchoices.
- Player feetY/vertical velocity/jump/landing/climb, active visible support metadata, void recovery to safe non-dynamic ledge; actual WASD/sprint/crouch/mouse/pointerlock/drag/sensitivity/reducedmotion.
- Main direct city with BLACK renderer.clear and WAIT E/W/Space; cinematic timeline uses separate camera, preserves live player pose. World dt positive in cinema; actualpause dt0 and frozen event/time retained.
- Explicit ACTION_EVENTS only; power/passenger afterinstall,ghosttrain afterrail,maskoutro. Played shot IDs dedup including skip. Authored branch dialogue/endings/postcredit exports consumed, no hardcoded empty finale.
- First/machine branches passed through state to later worlds; authored lines in9–12 /white. White prechoice silence only; ending audio restored and distinct fallback cues plus optional03setCinematic hook.
- AI active gating/visited-onlyoffice/pillarLOS/flashlight/noise/sprint/crouch causality. World never owns AI movement; main restores its position after world animation.
- Actual local MediaRecorder slices6s/chapter1–4,max8MB; URL lifetime until run disposal, asyncdisposedguard. videoUrl passed world/UI; unsupported/reload fallback labelled reconstructed, never fabricated real earlier footage.
- Credits20s ->postcredit12s ->THE END. Skipcredits stillpostcredit. Loopcinema transitions actualcity awake scene then credits; startPostcredit rebuildsWHITE/darkdesk forALLbranches beforepostcredit; ContinueLoop starts real new run awake, preserves history.

## Actual evidence so far
- tests/state.test.ts23/23 green after relevant RED runs; V2 save/controller/mechanics/cinema/perception/physicalreflection regression.
- QA001 initialfixtureINVALID: Space focusedResume is correct nativeactivation. Unnecessarycaptureguard REMOVED. canWake phaseguard retained. NativefocusedResume+Space actualChrome PASS.05correctedfixture passed; do not labelproductbugfix.
- Native Chrome MediaRecorder captured live gamecanvas, Blob loaded native video metadata1280x720; dispose-before-asyncstop leavesURLnull. Capability proof only, NOT proof recordedallfourV2chapters.
- M2 citywait test attempted once, blocked at world.surfaces=0 because03index stillV1 export at14:30. Do not call firstnewcity verified yet.23targettests do NOT prove12chaptertraversal.

## Current handoff / next steps
- Wait03 V2index export and builder type fixes (Vec3 pairs/V2_LAYOUT import), then noEmit and targeted actualfirstcity controls. Do not add fake floor to mask integration.
- Root00 owns independent review;05 owns real-input12journey/finales/earnedprofile; onlyroot build/package/offlinebinary.
- Check newworld target raycast approaches, temple support/height and mirrorbridge traversal with actual input. Investigate concrete reproduction before source change; keep owners disjoint.
- No new sessions/agents. SameUUID recovery docs/SESSION_RECOVERY.md if needed.


## R1 final exact-ID correction / current status
- ACTION_SHOT_IDS is the scheduler authority, not raw event-name filtering.36/36 targettests green, including13 RED->GREEN timing cases. Neutral establish event supplies four actual camera definitions for emptyintros2/3/4/7/8/9/10/11; no causal action aliases. Runtime visual proof of these cameras stillpendingworldintegration.
- TargetedstrictTypeScript core/player/contracts/content/tests exit0 with --ignoreConfig --allowImportingTsExtensions --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck. FullprojectNoEmit remains blocked by03worldmigration, not called green.
- Final source core-ready pendingworld export. No rootbuild/dist commands. Firstcitytestoncefailedsurfaces0; rerun onlywhen03V2indexactuallypublishes.

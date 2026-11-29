# V2 exact contract — 02, published 2026-11-29

Authority: src/contracts.ts. Only02 changes it under root lease. Keep exports CHAPTERS/startGame/createWorld/createAudio/createUI. This is contract publication, not finished runtime. Existing V1 modules temporarily type-red until adopted.

## Exact IDs/positions/actions for01/03
- Import V2_LAYOUT runtime constant. It fixes ALL12 theme/mechanic pairs, ordered mandatory IDs, positions and canonical action strings. ChapterDefinition.steps copies matching layout.steps; interactables include EVERY step with same id/position,kind=puzzle,plus exit at getExitPosition(chapter.id) (temple5.5m,other1.5m;z-22). No fixed node-1/2/3 assumption.
- Current required step only is interactable; documents remain optional. Repeated-coordinate office/final targets intentional: future/past steps hidden/ignored.
- Spawn[0,1.7,19]. Evidence authored per canon with cNN-doc-N IDs; no blanket document count. City optional shop photo c01-doc-1 at[-14,1.2,4],office computer c01-doc-2 at[13,1.2,-4]. Other evidence must use supported visible room/island positions authored by01/03. kind=document,data.documentId. No city evidence gate.
- Exit after all steps, direct next chapter. null world is title city preview only; no hub between chapters. Ch1 outro must render12-door corridor/roof double.

## Gameplay semantics
1. city-phone read -> tower enter -> corridor walk; optional shop/office independent.
2. take3fuses -> power install -> rail switch -> tunnel open. World renders gaze enemy;02 owns AI position.
3. album gaze3s -> water-low .15 -> key(water<.3) -> water-high 2.0m -> cross actual raft eye3.2/surface2 -> escape. Initialwater0.55m; raft starts60s collapse timer.
4. office-login -> cross z0 loop gate three times, each returns player to z10 once. Current index1/2/3 recognizes chair/picture/worker; world visibly removes chair/flips picture/adds employee by state.loop. Current target atz-4 after crossing; wrap only once per recognized stage, so player walks back for next loop.
5. wheel stop during elapsed modulo4<1.5; mirror requires Q; ride hold6s near cart; theater. World actually animates wheel/cart/mascots.
6. read -> inspectpod12 -> breaker releases clones -> terminal before75s escape timer. Actual pod opening, no fake gameover.
7. pushblock -> bell1 -> invertgravity -> bell2 -> bell3 -> guardian twelve -> ring. Space jumps,E near climbable lip climbs,G toggles gravity after unlock. Guardian12 refers archived deaths,not run deaths.
8. energy chooses101; cooling hold3s; control sync at modulo4<1.5; machine decision shutdown|restart|deeper.
9. mirror clue -> Q reflection-only physical path -> crouch to dodge shards -> hospitalbed reflection.
10. read -> activate ->70s collapse escape -> roof. Activation by Elias caused system failure/world destruction.
11. review actually collected records (no artificial minimum) -> reveal -> trust|reject|control -> finaldoor. First choice persists and changes scene12 framing.
12. listen full dialogue -> ungated erase|sacrifice|loop -> respective3D cinematic -> credits20s -> postcredit12s -> THE END. Loop button actually enters city preserving history; only NewGame clears history.

## Physical world for03 / controller02
- GameWorld.surfaces required. Each VISIBLE support supplies id/minX/maxX/minZ/maxZ/height/climbable?/active?/mode?. inactive surfaces cannot support player. Box3 colliders are vertical obstacles,not floor. Ordinary scenes floor[-23,23]top0;temple NEVER common floor.
- Temple REQUIRED visible support bounds(x/z/top): start[-6,6]/[10,23]/0; block[-6,-4]/[8,10]/.65 when state.blockMoved; island1[-8,-2]/[3,8]/1 climbable; gravitybridge[-3,5]/[-1,4]/2 aftergravity; island2[5,12]/[-8,2]/3; gravitybridge2[0,7]/[-14,-7]/4 aftergravity; island3[-10,5]/[-24,-12]/4. Add visible stepping edges if necessary and report exact changes; no invisible support.
- Feet=cameraY-eyeHeight1.7/crouch1.05. Jump impulse6.5,gravity18;climb nearby climbable lip max1.3m. Fall below-10 returns safeledge and increments deaths. G activates physical bridges and rotates landmarks.
- House raft x[-10,-4],z[-16,-10],height=water,climbable. Render buoyant object sameheight; basement gate collider whenwater>.3, key onlylow. Highwater reaches raft targeteye3.2.
- Mirror bridge x[4,12],z[-3,4],height0 active onlystate.mirror; no permanent floor covering gap. Split normalfloor around gap.
- WorldContext.state is readonly gameplay authority; world updates render/surfaceheight/colliders eachframe, never steps/AI movement. World animation dt continues during cinematic; actualpause dt0 and cinetime frozen.
- state.machine in9-12: shutdown=dark auxiliary/red warning,restart=amber reboot displays,deeper=cyan heartbeat. state.first in12: trust=stands beside exit,reject=behindglass/distant framing,control=playerownsconsole/emptychair. Actual changed scene+dialogue,not flagsalone.

## Cinematic / UI04
- ChapterDefinition.cinematics intro/midpoint/outro arrays: id,event,duration,from,to,lookAt,lines,hideHUD?. Use exact CinematicEvent union.03 implements actors/events and can override camera via getCinematicCamera.02 uses SEPARATE cinema camera; never resets playercamera/pose.
- Special ending events erase|sacrifice|loop,then postcredit,postcredit-off. context.ending retains branch. White/awake hideHUD. Controls hint only intro+8s. ReducedMotion static framing but essential events retained.
- Snapshot hideHUD/chapterState/cinematic/credits{elapsed,duration,lines}/postcredit{stage,message,videoUrl?,fallback}. New phases credits/postcredit; ending afterpostcredit. onSkipCredits always reachespostcredit,onContinueLoop entersactualcityforloop. Enter/Space skip cinematic/credits. onJump/onClimb/onToggleGravity callbacks available.
- Optional bounded local canvas video by02; videoUrl if available. Fallback MUST say Gameplay recording unavailable — reconstructed local scene. No externaldata, no claim reconstruct=actual recording.

## Save / sequencing
- version2,key twelve-final-doors-save-v2. Never read/write V1key. Settings stays tfd-settings.
- Keep publicnewSave/parseSave/completeChapter/availableEndings/resolveEnding/readSave/writeSave. Adds run/history/branches/lastEnding. Completed prefix,immutable,idempotent; every ending available atunlocked12. Loop clears currentrunprogress only,preserves history/evidence/playtime; no doublecredits/reward.
- Source noEmit/test failures expected until owner adoption. Root alone build/dist/package;02 only tests/noEmit/dev5174.

## Execution ledger
- M1 correction: use getExitPosition(chapter.id), not a universal exit. Default[0,1.5,-22],temple[0,5.5,-22] on final island top4. EXIT_POSITION remains default alias for non-temple. Content/world must call helper for temple. All exits within supported scene area; repeated-coordinate laststep/exit intentional and runtime filters by stage.
- M1 contract published. Ruling: no Git/worktree/skillworkspace files because plan explicitly requires shared disjoint leases and noGit exists. This contract ledger records02 decisions; existing00/root/05 perform independent review, no new subagent.
- M1 root correction: WATER IS METRES everywhere. Initial0.55,low0.15,high2.0. House raft/support/render height=state.water directly, NOT multiplied2.35. Low gate/key threshold<0.3 unchanged; raft targeteye3.2 accessible from top2m. Update world meshes accordingly.
- M1 root correction: NewGame city black must WAIT player E/W/Space, then play stand-up cinematic. Snapshot.awaitingWake boolean and delayed controlsHint expose accessible affordance after2s; no tutorial immediately. onInteract/onJump while awaitingWake begins stand-up; onSkipCinematic cannot bypass this input requirement automatically.
- M1 root correction: no blanket2documents/chapter and no invented count gate at control-records. CITY_EVIDENCE stays exact optionalprops; all other evidence authored as canon needs. White room may have zero documents/props outside chair/First. Review uses actual collected evidence, including honest empty journal, without blocking chapter11.
- M1 temple-gravity correction: V2_LAYOUT temple-gravity moved from[4,3.2,1] to[-3,2.2,5],reachable island1 top1 BEFOREgravity bridges unlock. This prevents circular dependency. All consumers read V2_LAYOUT, do not bake oldposition.
- Save branch keys are exactly choices['machine-8'] and choices['first-11'], mirrored by save.branches.machine/first. Both validated and committed by state API. Gameplay choices additionally use cN:interaction-id for thisrun.
- ReviewR1 action scheduling is explicit in src/core/flow.ts ACTION_EVENTS. No generic halfway cinematic. station-power -> train-power then passenger-turn; station-rail -> ghost-train; train-mask only outro. Played shot IDs deduplicated including skip. Missing authored action-event gets a separate3s world-event shot at currentpose, not a generic narrative dump.
- ReviewR3 optional GameAudio.setCinematic(event|null,time) hook published for03. Main mutes only white BEFOREending; erase/sacrifice/loop afterchoice restore uservolume and use distinct door/memory/danger fallback cues.03 can add event-specific procedural schedules via optionalhook without breakingexisting exports.

- Ending-chain correction: Loop refusal -> changeWorld(actual city1) + authored city awake cinematic -> credits -> startPostcredit ALWAYS changeWorld(white12 with dark desk/phone) -> THE END -> ContinueLoop actualnewrun city1. No text plane substitutes for city. Recording URL retained across scene changes until run disposal.
- R1 exact-ID correction: main now consumes content ACTION_SHOT_IDS through scheduleActionShots, not event-name filtering. Distinct same-event milestones stay separated (lab terminal/machine warning/mirror bed/apocalypse roof/First boundary). played IDs deduplicate transition shots.
- Neutral new CinematicEvent `establish`:03 must apply NO causal actor action for this event and return null camera override so02 authored neutral cameras render. Empty intros2/3/4/7/8/9/10/11 get four real 2.4s establishing camera views; no power/album/bell/shatter aliased early. Existing authored intros unchanged.
- White-room canon clarification: BEFOREthefinalchoice onlychair+First, no added console/glass/screens/documents. Machinebranch changes ambient tint/framing only in12; full displays remain9–11. trust=First nearerchair/reassuring framing;reject=First farther across emptywhite space (NOTglass);control=chair/player-authorized framing without addingconsole. Branchintro lines use neutral establish event, never overload a later world.

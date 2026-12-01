# CAM02-BRIDGE-WORLD — PRE42, nối authority vào cơ cấu thật

## Phần chính xác, owner và baseline

Agent03 chỉ sửa bốn files world/index.ts,world/world.test.ts,world/cutscenes.ts,world/cutscenes.test.ts. Không main/core/contracts/content/UI/levelgeometry mới/doorwiring/graph/cameraB-C. Part này đọc bridgeReleased đã có từPRE40 và chuẩn bị cơ cấu/cameraA cho manualE integration PREriêng; KHÔNG tựsetflag/khôngclaimEđãhoạtđộngquađây.

Worktree C:/Users/phamt/.codex/worktrees/b306/game;MAINSTOPWRITE. Baseline actual:
`docs/coordination/narrative-campaign/mgl-cam-02/40-state-contract-after-manifest.json`
SHA256 (64hex):
```text
195fe326a2971a5fc19d7ff134b9c2354f43c6c524d4abf20cbaf9d45fc3a4c2
```
71refs=49source+10e2e+12root. PRE40owner02FINALSTOPWRITE358tests/type/UI/build/diffExit0;peer40readonly0P0/P1/P2FINALSTOPWRITE.01/09/07đềuSTOPWRITE,41exactprosePASSnhưngchưaruntimewrite. Mọnguồn/tests/configđóng. G0rootfresh71hash/pathset/copies42-before-*exclusive/ghiPASSledgerTRƯỚCdispatch03;driftthìdừngkhôngrevert. Sau03STOPWRITErootactualpost-snapshot mới beforePRE43manualhandler;khôngbịahashfuture.

## 1. Named binding, không thêm resource/hình học

SauLEVEL_BUILDERSđãchạy,hợpnhấtmộtlầnbindingactualunique/nonempty: Group level06-fold-bridge-leaf;MeshBoxGeometry level06-bridge-lever-pawl vàGroup level06-bridge-lever,targetlevel06-bridge-lever. UniqueactualBox3 colliderbằngleafBoxclosed vàuniqueleverColliderbằngleverBoxclosed phảikhớpmộtobjecttrongcolliders. Nếuassumptionsmissing/duplicate/wronggeometry/collidernonunique thìfail-fast cómessage,khôngsilentfallbackđểsaveauthoritykhácrender. Khôngđổiexistingnames/parents/cachedgeometry/material. Lookupchỉmộtlầntạifactory,khôngscan2896mesh mỗiRAF. Allnamedconsumersđãrgsrctestsởcuốiproposal;03re-rg/readngaytrướcwrite.

Cache rest localposition/quaternioncủapawl,restleafrotationx=.085,restlevercollider/orderindex/oldtargetlabel. Hinge point của pawl trong leverlocal = restPosition + (0,−height/2,0) rotated byrestQuaternion, heightlấytừactualBoxGeometry(.26). Lower-capcenterfixedlàmhinge;khôngtựdờipost/ratchet/grip hoặc tạoobject/pinmới.

Update đọc booleancontext.state.bridgeReleased,khôngmutatestate/save/progress/seen/mission. false giữ/restoretấtcảresttransformsđúngbytefloatpose. true đặtleaf.rotation.x=−PI/2 tức thời quanhpivotđãcó;khônganim/simulation/timer/frame-dependentdampmới. Pawlrelease bằngdelta quaternionrotlocalY=−PI/2 trongleverframe: newPos=hinge+delta*(restPos−hinge),newQuat=delta*restQuat. Parent/name/dims/materialđềugiữ. Đây swingbảnlẫyrakhỏimặtplatevềbêntráitrụ,khôngthửsize/color/light. Khôngđổigeometrygrip/rope/landinglight/globalpost/cameraFOV.

false→true→true→false phảirestoreexact/re-entrantkhôngdrift; cóthểchỉupdatekhiboolđổiđểkhôngtraverseBoxmỗiRAF. targetfalsegiữlabelgốc/actions['use'];trueactions['inspect']/label'Chốt cầu đã nhả',reach/targetposition/objectgiữ. Core/manualEhandlerđợiPRE43,khôngđưa vào03.

## 2. Navigation collider role của cầu, occluder luôn thật

LeaffullBox cache phảicậpnhậtsetFromObject sauupdateWorldMatrix(true,true) ởCẢhaitrạngthái. LeverBoxcolliderluônregistered/refreshđúngactualleverpose (pawlswingcóthểmởboundsởreleased,khôngđóngbăngboxcũ). Khi false,leafBoxregisteredđúngmộtlầnởoriginalorder. Khi true,leaftrởthànhwalkabledeck nên leafBox KHÔNG làNAVIGATIONBARRIERtrongworld.colliders;removechínhboxrefduynhất,khôngempty/cropBoxchoqua. Restoretừtrue→falseinsertlạicùngobject/originalindexkhôngduplicate;cachedboxvẫnbằngactualmeshBoxngaycảkhôngregistered.

Cơsởpolicy:nativePlayerController(core/player.ts:127–138) coicácBoxcómaxY>.12làwallchoXZ,khôngstepheight/terrainfloor;horizontalleafactualpeak>.12nếugiữfullBox sẽtạo'invisiblewall'. Existingfloor-slab/porchDeck/groundkhôngnavigationcollider. Cầuopenlàmwalksurfacecùngquyướcđó,KHÔNGsửaplayerthreshold. Khôngthêmbộvật lý/fall/navmesh/teleport/forcedposition. Doorskhôngnằmtrongpolicy này:mọicửavẫnfullBox0/18/90invariant,khôngtắt/cropcửacollider.

Mọi mesh bridge luônvisible vàgiữoriginaloccluderreferences,khôngremove/hide/re-register,shadow/raycasttheoactualmatrices. Khôngdùngnavigationremovalđểlàmsángxuyênplank. Khôngaddgeometry/material/texture/light/listener/AudioContext. Disposalexistingphảisạch. Khôngclaimdecklàphysicsfloorwithgravity/playerheightsimulation,khôngclaimcầulàđườngduynhất;đâyoptionalshortcutđúngspec.

## 3. Camera A khi cầu đã nhả, giữ false/B/C

UnionAlookvẫntâmactualBox3củagrip+level06-bridge-lever-pawl+leaf. GiữcurrentfalsecameraAcodepositionunion+(2,absoluteY1.6,2) vàmọifallbackkhácnguyên. Khiactualleaflocalrotationx=−PI/2trong1e−6,chọneyeposeanchoredGRIPMESHorigin(getWorldPosition,KHÔNGBoxcenterdo7-sidedgeometry):
- eye.x=gripWorld.x+1.084393305704022
- eye.y=1.6
- eye.z=gripWorld.z+1.21109025931476
lookvẫnactualopenedunion. CácsốoffsetcalibrateoldA2closedeye[-14.825606694295978,1.6,-15.68890974068524]trừactualgripmeshworldorigin[-15.91,1.425,-16.9],giữeyeopenởcùngoldclosedworldposewithin1e−6thayvìkéoeyevềphíacầusaukhihạ. Khônglấylatchbooltừangleđểsetauthority/narration:chỉchọnframingtừactualpose;bool/state/physicsboundởworldupdatechứkhôngcamera.

Lýdo:newopenedleafkéoAABBcenterraxa;eyeunion+2cóthểđẩygriprafrustum. Heldoldposegiữcameraởđịađiểmđãkiểmclosed,gócnhìnđổitheounion. Đâyboundedproposal1method,KHÔNGgrid/thửFOV/cameraCsearch. Unitactualopened/closedbothaspectsphảiquaall8corners,targetpixelsnhưexistingframingtestkhônghạthreshold. NếufailthìSTOPreportkhôngtựđổioffset/threshold;PREfollowupneeded. B/C/kháccutsceneđềugiữnguyên. C35NONE/nhánhdừngkhôngmởlại.

## 4. TDD và self-verification thực

TestsREDoldworld vớicanonicalcreateRunState bridgeReleasedtrue phảifailtransform/collidernavigationrole/pose,targetstate;khôngSyntaxError/skipped. GREENsaucode:
- false/true/repeatedtrue/false;leafangle vàpawlactualquaternionformula/fixedhinge/parent/material/dims giữ;RunState deepfreeze khôngmutation. RefleafBox/leverBoxđượcfinduniqueactualbaseline;leverregisteredactualBoxởcảstates;cachedleaffullBoxđúngactual,registerediffclosed1/open0,countsbaseline/open−1/restore,khôngduplicate.
- Occluderrefsetvàmeshvisibility/geometry/material/textureinventorykhôngđổi,closedP33grip/pawllook/colliderinvariantssẵnphảigiữ. Resource/disposalexistingtestsfullrun.
- ActualPlayerController/advancePlayer vớifullworld.colliders:probeđứngy1.6,yaw0,x=bridgehingeworldX−.25,z=hingeZ+.45,Wwalkspeedhiệncó,2squa4×.5sadvance. Falsebịláverticalcảnđúnglane,trueđiquafarendactualdeckminZ−.15,khôngignorecollidersotherthanwalkabledeckroleđãđịnhnghĩa. NếuinitialprobeởforeigncolliderhoặcbịobjectkháccảnthìSTOP/rawreport,khôngdờifurniture/tunetestđểqua. Pointprobechỉmộtlane,khôngfullnavmeshproof.
- CameraAactualpresenter.begin/atmiddleA ở1280x720/800,trongcảfalse/true;finite/frustum/pixelsngưỡngexisting,expectedfalseoldeye1e−6,openeyecùngoldpose1e−6,targetactualunion. NoregressB/C/otherfactorytests/fallback.
- NativeAABBselfreviewtrướcsau:pawl vsratchet/collar/post/arm/grip/leaf;ratchethingecontactintentional,collarverticalpenetration≤.005m;khôngnewforeignsolidpenetration/floaters;overlapcoarsearmBoxkhôngđủđểclaimtriangleintersection. Reportactualmatrices/hingeendpoint/colliderbounds/registrycounts/state/inputtestdistance/worldDisposed.

Freshfulltypecheck/npmtest/UIchecker/build/diffExit0newsource,actualcounts/REDGREEN/toolhistory.358làbaselineđãxongkhônglặptrướcwrite. Khôngbrowsercũ/48/36/grids. Actualgameplaycapture chỉkhi manualEhandlerđượcnốiởPRE43vàsourcecoherentfrozen/05GOriêng:khôngseedflag/renderstudiođểgọilàgameproof. CóthểnghiệmthuCODE42trongphạmviwhilefunctionalbridgevisualE/CS6openA cònPENDING,khôngmarkfullydonehoặcbỏloopQA trướcchuyểnmốc. Nếuunit/collision/framingfailphảigiữP1/chờPREfix,khôngclaimGate.

## Handoff/gating

03readactualfiles/LEASES ngaytrướcwrite,checkdiff/mtimeschốngngoàighiđè.Only4worldpathshashchange,khôngpathadd/delete;67refskhácgiữ,trừsnapshotpost40đãbaseline. Rootexactdelta/independentcode review/actualpost71hashsnapshotreadbackAFTERownerSTOPWRITE,khôngfakehashfuture. Mọisource/tests/configSTOPWRITEvàSELFref34khôngđượcchạybrowsertrênbảnmới. ChỉsauPRE43main/manual+UI/contentintegrationđúngowner/freezeactual mớiactualearnedQA. Khôngsave/schema/AIwarning/hunt/doorangles/globalrender/narrativetext/commit/merge/maincheckout/releasechange.

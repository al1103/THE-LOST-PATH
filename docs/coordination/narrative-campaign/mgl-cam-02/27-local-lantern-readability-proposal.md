# CAM02-CS6-LOCAL-LANTERN-01 — PRE27

## Phần sắp làm và bằng chứng nguyên nhân

QualityloopcậnA: actual23 đãearnedCS6/Exit0/1passed, root+QA mởảnhA vàcùngthấybridge/framingđãcải thiện nhưnggrip/pawlquátối. KhôngảnhgửiClaude. CameraA2/B1giữnguyên, Ccộtchevẫnopen. KhôngtựchọnA3theogu/rerunđổiPoseđểnénguyênnhân.

Source06hiệncó duy nhấtlamp tại level06-landing-lantern-glow, newTHREE.PointLight(0xffa24e,0,3.8,2), childlampy-.01; ctx.addLanternLight(lanternGlow,3.0,1.7). Groupcageworld[-13.42,1.725,-16.3], lightworld[-13.42,1.715,-16.3]. ActualbridgeleafBBoxcenter x-17.14,y1.3383,z-18.3436, cáchđènkhoảng4.263m, NGAYngoàirange3.8; farBBoxcornerkhoảng5.20m. Đây làthiếureachthật chođèncótrongcụm, khôngchỉcameraoriginbugđãsửa. Grip/pawldùngrustedIron0x43352c; torchgắnvớiđầungườichơivẫnđúngaim/state vàcóthểchiếuhướngkhác, khôngđượcquay/bật/boostđènplayerđểđọcphim. Khôngkhẳngđịnhmọipixelchỉdovấnđềnày; actualảnhmớiquyếtđịnh.

## Exactscope03 — cân đúng một đèn môi trường hiện có, thường trực

Chỉ2argumenttrong src/ma-giau-lac/world/levels/06-ben-ao.ts: PointLightdistance3.8→6.0m; addLanternLightbase3.0→9.0. Giữnguyêncolor0xffa24e,decay2,worldpose/name/uuidlifecycle/parent/flickerphase1.7/castShadow/mọiobject/geometry/material/collider. Khôngthêmnguồnsáng/texture/mesh, khôngreparent, khôngglobalambient/renderer/post/exposure, khôngflashlight/main/state/save/door/bridge/camera/content/UIchanges. Existingflickerformula base±(.45+.22) nênintensityluôn[8.33,9.67]. Chỉnhthườngtrực ởmôitrườngbến tronggameplaylẫnphim/replay, KHÔNGcinematicoverride/force/bậtđèn/theocamera. Chiếusángcục bộmax6m, vẫnthấpsoflashlight420intensity/range24; khôngdùngso sánhsốđólàvisualPASSdominance. Worldcácđènđãcóbase9.5/10.5/12/14.5; đây làtuningcục bộmộtlamp, khôngredesignart.

Mụctiêu: đèn dầu thực ởbếnđủreachbề mặtchốt/cầutạiA2khiplayerFoff/beamelsewhere, giữmảngtốigầnđenngoàivùngđèn/sepia/cel/ink. Nếuthêmreachvẫntốisátđenhoặclàmphẳngcảnh/torchmấtvai thìFAILảnh, khôngtựkýhoặctựnângsángthêm. Mọitham sốkhácphảiquayvềproposalPREriêng. C/Fallback/state/Gatevẫnngoàiscopenày.

03chỉđượcghihai06argumentsvàworld/world.test.ts thêmtest. UnitREDtrênsourcecũ bằngworldthật: center+8cornersBBoxleaf/grip/pawl nằmtrong0.9×distance củachínhlampvàintensityflickerbảotoàncóbound[8.33−1e-6,9.67+1e-6]tạit0,.25,.5,1,2quaactualcosmetics; oldrange3.8phảifailreach, khôngchỉtestliteral. Nonempty/uniqueobjects trướcassert. Testnêuđúngreach/parameterinvariant KHÔNGnóiraycastprovesGPUlighting. Giữposition/color/decay/flicker existing, khôngthêmresource/objectcounts; fulltypecheck/npmtest/UIchecker/build/diffcheckxongsauwrite rồiSTOPWRITE. Đọclạifiles/lease/hash/rgmọiconsumer trướcwrite; nếuunexpecteddrift dừngkhôngrevert. Sourcecamera4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d/flashlight566d807…a6fdgiữbyte.

## Exactscope05 — freshactualon/offA trênsourcethayđổi

Chỉcs6-route.spec.ts+QA27artifacts, giữnguyênrouteearned/Resume2s/atomicendobserver/literalA2B1/Clinefit/savepose/inputasserts. Prefix27/REFERENCE28-freeze6-before-manifest.json71refs49sourceSELF. Khôngđụngtest-support/config/runtime. Mởrộngread-onlyprofilethêmchínhlampuuid/position/intensity/distance/decay/color vàtorchspotlightvisible/intensity/effectiveancestorflags; snapshotsbefore/after captures, khôngsửascene. Assertlampdistance6/pos[-13.42,1.715,-16.3]distanceerror≤1e-6m/decay2/color0xffa24e/intensitybound8.33±1e-6đến9.67±1e-6, sameuuidgiữqua2presentations; khôngđòiFonfull420vìpin/clipthậtkhácnhau.

Đúng1newtest480000ms/Chrome5197/1worker/retries0. FirstpassactualearnedCS6F-onquaFthật như23, chụpABCkhôngseek. Sauphimtrảgame, tắtF bằngactualKeyF(đọctorchstateđểkhôngtogglemù), Escape→UIreplayCS6đãearnedthật(táidùnglocatorstừcutscene-lifecycle.spec.ts), KHÔNGseedseen/save/state. ChụpAoffkhicamerađúngA2distance≤1e-4m sauít nhất2nativeRAFvàvẫntrong5scậnA; asserttorchvisiblefalse/intensity0; lampgiữnguyênprofilebounds/position/distance/uuid, actualcomposer/camera. SauảnhskipbằngSpacevàasserttrảpaused/pose/save earned/focus/input nhưreplaycontracthiệncó. Khôngđổiđồnghồ/AI/collision/torchcharge/bậtforcekhôngUI/playerpose. Captureon/offgiữnguyênworldscene/chỉtrạngtháiFthậtkhác, khôngánhstudio/renderer/mockup.

NếuReplaylocator/flowkhôngkhớpSOURCE thì05báoPREscopeblockerchứkhôngtựsửaruntimehoặcdùngcallbackharness. Khôngrunbrowsertrước03/05STOPWRITE+rootfreeze6, giữ24refs/49sourcecũđểguardchỉ2source+SELFđượcđổitrongwritewindow. Khôngghiđè19/21/23artifacts. Onfailuregiữexit/log/trace/ảnh/guarddừngđúng1run, khôngblindrerun. Cácstage318unit/48framing/36parityđãxongkhôngreruntrênsourcecũ; after2lightargumentsfullprojectchecks03làfreshsourcehợplệ, rootkhônglặpđểlấylạilog. Camera/hìnhhọcgiữnênkhônggridAB675/audit12/36paritylại.

## Đóng qualityloop

RootghiClaudePASS trướcdispatch,03TDD+05harnessđộcfile songsongnhưngbrowserđợifreeze. Rootđọcdiff/exactscope/hash, độc lậpreviewcode, mởảnhAon/AoffvàfullABC thực vớiQA. PASSchỉkhiselfreviewthấygrip/pawlvàcầuđọcđược trongchiaroscuro/rust/sepia-to-black, khônggiảbridgeđãhạ/doorstate; BpartialocclusionvàC/fallback/state/replayculling/weak-orientationmatrix/wholeCS6/Gatekhôngđượcsuyquadiện. Nếuchưađạt tiếpdiagnose/đúngowner/PRE, khônghỏiuserpermissionchung. KhôngảnhClaude. Khôngcommit/merge/release/mainwrite.

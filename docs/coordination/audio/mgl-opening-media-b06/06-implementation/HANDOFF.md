# B06 — Bàn giao cơ chế media CS1, production bundle null

**06 READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN.** Không compiler/test/browser/inference còn chạy. Chỉ canonical dea0, không ghi Documents gốc. Đây là cơ chế và fixture tests, chưa VO hay opening được kích hoạt.

## 1. Phạm vi thực thi

Đã đọc actual B06v2 A02/B06/OVERALL PASS và04-order, A02handoff đầy đủ, LEASES/authority/baseline51 ngay trước apply. Contract cac064e5… được02 bàn giao trước06. Đúng5production paths: index.ts/audio.test.ts và3new opening.ts/opening.test.ts/opening-bundle.ts; không sửa contracts/main/core/UI/world/asset/deps.

- Worker chỉCS1 qua private bridge dùng AudioContext và cueBus hiện có; public API đúng năm methods đãA02PASS. Production `openingBundle=null`, timeline null/prepare unavailable, không fakegiọng/emptyasset/caption/readiness.
- Giữ hai clock: performance.now/ms cho gesture/5sdeadline; context.currentTime/s cho epoch/sourceoffsets/elapsed/half-open child. Mute/volume0 không suspend. MainC02 chưa được nối.
- Một underlying prepare pipeline, một logical waiter/timer/session; token/graph generation checks sau await; cancel/timeout settle public độc lập native promise. Native promise có thể treo mãi; slot vẫn1, prepare khác immediateunavailable/0nativework/noqueue. Cancel cho phép legacy cue trở lại dù slot cũ còn bận.
- Arm4sources+1gain chỉsau4clipsha/header/decode/finite checks; source giữ fullbuffer/playbackRate1/detune0;50mslead trongplan; gain0 trước localchecks rồi.5. Localfault rollback, không hứa hardreal-time atomic vớiC02/GC. Childflag chỉ real scheduled fixture event đúngtoken; actualproductionnull không có sựkiệntrẻ.
- setPaused(true) gọi privatecancelArmedOrPlaying trước cachedpaused equality; prepare outputpaused không tựcanceldecode. Old16oneshots retire trước4media, bed3giữ; modes19legacy/7openingkhôngchồng. clearGraph invalidate và dropcache; dispose idempotent, stop/disconnect/buffernull/handlernull; matchingerror latch được giữ qua actualsetterfault.

## 2. Kiểm chứng đã chạy

Cwd canonical; logs/result lưu từng command/UTC/wall/exit. Kết quảcuối saumọichỉnhsource:

| Lệnh/stage | Kết quả thật |
| --- | --- |
|Focused audio/opening tests (`11-lifecycle-focus`)|**139/139,2files,Exit0**; gồm55legacy cũ+2guardtests mới và82mediafixturetests.07:17:19.320→07:17:20.187UTC.|
|`npm run typecheck` (`12-lifecycle-typecheck`)|**Exit0**,07:17:20.218→07:17:20.567UTC.|
|`npm test` (`13-lifecycle-full`)|**728/728,18files,Exit0**,07:17:20.596→07:17:31.592UTC,wall10.998s.|
|`node src/ma-giau-lac/ui/check-ui.mjs`|**Exit0**,staticcontract only.|
|`git diff --check`|**Exit0**.|
|Readback/guard/inverse/ownedwhitespace check|**Exit0**,54metadata/41runtime inventory,49unrelatedstable,3newonly.|

Focused banđầu109/109 vàtypecheck0; bổsungboundary fixtures sauđó phát hiện/fix hai vấn đề dưới. Full727 trướclastlifecyclefix được giữ riêng, không dùng thayfinal728. Không lặp lại stage đã xong để lấy result; chỉ rerun khi source/test sửa cólýdo.

### Failure history giữ nguyên

- `03-focused-boundaries`:132PASS/1FAIL,Exit1. Fixturedecoded799 soexpected800 nằm trongapproved±2samples, runtime ready làđúng; sửa invalidfixture797 vàthêm valid798..802. Đây là lỗi test, không nới criterion.
- `04-focused-corrected`:136PASS/2FAIL,Exit1 tại±2boundary. Runtime so bằngseconds chịu floatingerror; sửa so actualintegerdecodedframes với expectedresampledframes, vẫn rejectdifference>2. Green138 saufix vàfull728 cuối cùng bao gồm các boundary.
- Ràsource saufull727 tìm privateinvalidate('media-error') xóa errorlatch ngay sau terminate. Đã sửa giữ matchingtoken/reason, thêm actualcreateAudio outputsetterfault test; focused139/full728 finalgreen. Không đổi API/design/scope.

## 3. Bằng chứng bảo toàn và scope guard

`preservation-proof.json`: bỏ đúng B06 integration hooks khỏiindex final thì bằng baseline42ca085c… **byte-for-byte**, chứng minhDSP/gains/seeds/cap/bed generation không bịretune. Diffaudio.test chỉinsertions,55oldassertions giữnguyên. Index không reformat/rebuild.

`final-manifest.json`: **49/49 unrelated SHA+mtime_ns+size nguyên**,54files toàn bộ, inventory38→41 đúng3newaudiofiles. Contracts cac064e5/main e4343/renderpipeline/world/UI/content không đổi. Mtime tấtcả5ownedfile trước lúc finalfulltest bắtđầu; đã đọc lạigitdiff/source/lifecycle sau >2phút. Freshall-consumer inventory toànsrc/tests lưu `all-consumers-after.log`; newOpeningMedia refs chỉcontracts/audio vàexistingmainGameAudio, không mainactivation.

Finalproduction snapshots ở `final/audio/`, exact fivefilepatch ở `b06-exact.patch`, baseline2files ở `index.ts.before`/`audio.test.ts.before`, source guards, commands/rawlogs, failures, gitdiff/status vàcandidate scratchbanđầu đều giữ.

## 4. Những gì chưa được chứng minh

Fixture WAV/decodedAudioContext/crypto bridge đều là unit doubles/in-memory; không phải giọng đã nghe, nativebrowser decode hay realPCM/WebAudio/file:// proof. Không browser/capture/build/offlineWindows/inference/voicegeneration/assetpromotion trongB06. Productionbundle null, B0/B1 originals không được chọn/chép; naturalness, childage, literal/âmcuối, finalmix/cue/shot timeline, captionready và filmcomplete vẫnOPEN.

C02 implementation debt: desiredgeneration/synchronousarm-corecommit/cancel-exception, UI failuremessage+paused/Resume, noautoloop/freshgesture recheck, input/camera/torch/doorrestore/ACK, realStart→FPS timing chưa cócode. Nativepromise slot cóthểgiữ mãi nhưng legacy/Resume khôngđượcchờ; cần02/05integration acceptance thật. Visual03/06UNVERIFIED/P1/Gates không đóng bởimechanismchecks.

**06 formal STOPWRITE / STOPRUN.** Root reviewactualsource/guards rồiđiềuphốifreeze/nextowner. Không tựactivatecutscene/chọnasset hoặc báogameđãcóVO.

## Final source SHA256

- `src/ma-giau-lac/audio/index.ts`: `7c59b344f6b000a6939bef3bc8f285ece40e81ac6a00c4236d11028af8f91a73`
- `src/ma-giau-lac/audio/audio.test.ts`: `49b58258b9128dc8f40c8f83bd3c253302b9d62489c5b0fd0095fbb4a47f02ea`
- `src/ma-giau-lac/audio/opening.ts`: `c6c356787889b724d6cf4c8b6f3819a58c5dff5d7fda525305dcf208dce5841f`
- `src/ma-giau-lac/audio/opening.test.ts`: `33ea696dfdd4117837b308bffcd298cfed78aed40ab6f3743ecd2c1b900999b3`
- `src/ma-giau-lac/audio/opening-bundle.ts`: `f571a296eda479ab55a89ebf8f208852e317c9d270c7a660d24e717c44342a05`

Finalmanifest SHA256 `6fc47ee440e2726a31fad5f65fa976ad3b76fa3cf34daf39a373044c9cb217ec`.

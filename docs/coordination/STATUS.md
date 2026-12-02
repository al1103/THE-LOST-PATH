# MA GIẤU — LẠC · Bảng Trạng thái Điều phối (`0.1.0`)

## 1. Tổng quan Hệ thống

- **Sản phẩm:** **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`)
- **Kiến trúc đội ngũ:** `00` Chief + 5 Lead nòng cốt (`01`–`05`) + 3 Chuyên gia kiểm soát mới (`06` Offline Audio, `07` Spatial & Fairness Auditor, `08` Independent Milestone Gate Reviewer) + bộ subagent `.claude/agents/mgl-*.md`.
- **Tài liệu nền tảng:** Đã chuẩn hóa sạch tại `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, `docs/agents/00..08.md` và `docs/coordination/HANDOFF-TEMPLATE.md`.

## 2. Bằng chứng đã kiểm chứng ở worktree cách ly

Nguồn duy nhất của đội phiên này: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, server riêng `127.0.0.1:5174`. Không gán kết quả cho thư mục chính đang có writer ngoài phiên. Bảng ghi đúng từng baseline đã kết thúc; UI đang thay đổi nên không tự gán các checks cũ sang source hiện tại.

| Phạm vi đã kết thúc | Kết quả thực tế | Bằng chứng |
| --- | --- | --- |
| CAM03B dữ liệu save/progress, Freeze6 | Owner240 tests;08 độc lập22.578+104 ca, zero hooks; DATA-B1-01 CLOSED | `docs/reviews/ma-giau-lac/milestone-cam-03b-review.md` |
| AudioA pilot, index42ca085c… |55audio/290full tests,typecheck/UI/diff Exit0 | `audio/mgl-audio-01/05-pilot-implementation/` |
| PCM native của AudioPilot, Freeze8 |6recipes44,1/48kHz;bedsteady≈−35,5dBFS;worstsample−6,18dBFS;pause/mute/volume0 windows0;0nonfinite/pageerror | `/tmp/mgl-audio01-pilot-pcm/`, source manifest8 |
| Independent4×32tap reconstructed peak | Exit0;worst≈−6,18dBFS;ước lượng, không meterITU hoặc audition | `/tmp/mgl-audio01-pilot-pcm/fir-reduction-results.json` |
| Native gameplay regression trên AudioPilot42ca |10PASS/0FAIL/0SKIP,Exit0,đúng1lượt26,073s;44metadata/inventory31 giữ | `docs/qa/ma-giau-lac/mgl-audio01-pilot-native-report.md` |
| A02 text/UI optional types | Chỉcontracts8e00d8ee…;typecheck/290tests/UI/diff0;43unrelatedmetadata giữ | `narrative-campaign/mgl-cs-data-01/05-types-a02-handoff/` |
| B01 pure text producer |119producer tests;final409/409(14files)/typecheck/UI/diff0;44baseline giữ,2newfiles/inventory33 | `narrative-campaign/mgl-cs-data-01/06-producer-b01-handoff/` |

B01 initial test typecheck Exit1/TS2367 được giữ; sửa assertion sangObject.is, finaltypecheck/fulltestsExit0. Historical attempt3(8/2) vàattempt4(10/0) giữ nguyên. Native10 mới không là opening/camera/voice/spatial/fullcampaign/Windowsfile:// hoặc visual/GatePASS.

**Audio contrast vẫn OPEN:** QA05 phân tích40near+4control từPCMpilot;32cặp cùngvariant cải thiện, nhưnginteract reach/default vàtoggle còn thấp theoincrementalD/B proxy. C−B gồmcompressor modulation, khôngisolatedstem; chưanghethật/naturalness/spatial/fileacceptance. Không tănggain tiếp hoặc hạchuẩn để lấyPASS.

## 3. Công việc đang thực hiện

1. **Authority hiện tại `LIMITED_THAW_OPENING_UI_B04`.**04 sole production writer đúng4existing UI/rig files+1newmasktest theoUIv2+Rootv3 đãClaudePASS. Snapshotbaseline46files/inventory33 trướcUI; chờownerfullchecks/readback/handoff. Khôngsửa geometry/contact/main/audio/world.
2. **B01 đã vào source vàSTOP:** mộtpublicproducer/private8boards/8cue/4silent;CS1đúng3câuAn,canonicalearnedguard/freshcopies. Mainchưaconsume, chưaautoplay hoặcfullcampaignactivation.
3. **B02 pure controller v3 đãClaudePASS**,02 đangcandidate/tmp chỉ2newcorefiles; chưaproduction/testexecution/activation. Clock/issueprecedence/hold/restorecases đãchốt, khôngfakeVO/plan24smeasured.
4. **VoiceB0 candidate workflow đãClaudePASS với3clarifications đãghitrướcGO.**06 đượcgiao bootstrap+synthesis đúng4candidates trong/tmp, exactpins/allowlist/networkdeny/2threads/4calls/budgets. BaAnlines+childcount'Một... hai... ba...' đã01/09+ClaudePASS nội dung; chưacóhandoff4WAV/naturalchild/audition/finalassetreadiness hoặcB06mediaAPI. KhôngruntimeTTS/mạng/sourcepromotion.
5. **Door prepare:** phát hiệnMenu→Startcóthểgiữgócphysicalcũkhiupdate0; A02oneoptionalmethodPASS, D03v1BLOCKED vìthiếubằngchứngconsumer. Rootđãđọcactualcorefixtures(createDoorfactory, khôngmanualDoorRuntime) vàThreeBox3 cache; v2clarification đangPRE. Chưadoorpreparecode/maincaller.
6. **Claude khôngcònbịchặnbởiquota cũ15:40 ngày01/12/2026.** CácactualtechnicalPREsđãchạyvàcókếtluậnriêng. Oldquotaerror/no-verdictattemptsđượcgiữtronghồsơ, khôngđổithànhPASS.
7. Shot6profiles/geometry/luma/actualmedia-clock/VO/mainactivation/nativeopeningQA cònphụthuộc. UIcomponentQA05 mớiproposal, chưaharness/run. Saucácpartđượchandoff sẽđithứtựtypes→consumers→controller/media/shotproof→main→QA, khônghỏixácnhậnchung.

**Gate2 chưaPASS.** P1torch/contact/visual vẫnOPEN;04E3chưaSAFE,04E4mớioutline. Giữchỉđạokhôngchụp/gửiảnhmới, khôngnhậnVISPASStừtests/sốđo. Chưanativehànhtrìnhtámmàn/AIđầytủ/Windowsforcedofflinefile:// hoặcGate3/4.

Cập nhật UTC: 2026-12-01T09:53:43.455529+00:00

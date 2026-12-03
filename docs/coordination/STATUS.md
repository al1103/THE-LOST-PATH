# MA GIẤU — LẠC · Bảng Trạng thái Điều phối (`0.1.0`)

## 1. Tổng quan Hệ thống

- **Sản phẩm:** **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`)
- **Kiến trúc đội ngũ:** `00` Chief + 5 Lead nòng cốt (`01`–`05`) + 3 Chuyên gia kiểm soát mới (`06` Offline Audio, `07` Spatial & Fairness Auditor, `08` Independent Milestone Gate Reviewer) + bộ subagent `.claude/agents/mgl-*.md`.
- **Tài liệu nền tảng:** Đã chuẩn hóa sạch tại `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, `docs/agents/00..08.md` và `docs/coordination/HANDOFF-TEMPLATE.md`.

## 2. Bằng chứng đã kiểm chứng ở worktree cách ly

Nguồn duy nhất của đội phiên này: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, server riêng `127.0.0.1:5174`. Nguồn khóa **Freeze14:54 metadata/inventory41**, mọi production writer STOP. P02 ba file đã26focused/753full18files/types/UI/diff0,Rootbuild0 và08 COMPONENTPASS. **Native14 mới10/10 actualPASS/27,680s** trên cùng nguồn; không thay lịch sử Native13 faviconFAIL/UNKNOWN hoặc DIAGtiminggap. HouseSuccessor đã chụp3ảnh thật,05+00 mở đủ; foregroundfloor hotspot thấy rõ nhưng sàn dưới bàn thờ/phải xa vẫn đen, treejunction chưa đủ. Capture dừng do05 quá60s xem ảnh, không runtimefault, không có Fpair/O2. Phương pháp chụp đúng phần còn thiếu với4khung cố định/không WAIT đãClaudePREPASS, đang05prep; chưa executionGO. F1finite đã chạy xong và chưa có productionwitness. Camera9fallback đãPREPASS phương pháp,03helpers code-ready/chưa thực thi;05 chuẩn bị fixture riêng.

| Phạm vi đã kết thúc | Kết quả thực tế | Bằng chứng |
| --- | --- | --- |
| CAM03B dữ liệu save/progress, Freeze6 | Owner240 tests;08 độc lập22.578+104 ca, zero hooks; DATA-B1-01 CLOSED | `docs/reviews/ma-giau-lac/milestone-cam-03b-review.md` |
| AudioA pilot, index42ca085c… |55audio/290full tests,typecheck/UI/diff Exit0 | `audio/mgl-audio-01/05-pilot-implementation/` |
| PCM native của AudioPilot, Freeze8 |6recipes44,1/48kHz;bedsteady≈−35,5dBFS;worstsample−6,18dBFS;pause/mute/volume0 windows0;0nonfinite/pageerror | `/tmp/mgl-audio01-pilot-pcm/`, source manifest8 |
| Independent4×32tap reconstructed peak | Exit0;worst≈−6,18dBFS;ước lượng, không meterITU hoặc audition | `/tmp/mgl-audio01-pilot-pcm/fir-reduction-results.json` |
| Native gameplay regression trên AudioPilot42ca |10PASS/0FAIL/0SKIP,Exit0,đúng1lượt26,073s;44metadata/inventory31 giữ | `docs/qa/ma-giau-lac/mgl-audio01-pilot-native-report.md` |
| A02 text/UI optional types | Chỉcontracts8e00d8ee…;typecheck/290tests/UI/diff0;43unrelatedmetadata giữ | `narrative-campaign/mgl-cs-data-01/05-types-a02-handoff/` |
| B01 pure text producer |119producer tests;final409/409(14files)/typecheck/UI/diff0;44baseline giữ,2newfiles/inventory33 | `narrative-campaign/mgl-cs-data-01/06-producer-b01-handoff/` |
| B02 opening controller thuần |127 ca tập trung;545/545 toàn dự án, typecheck/UI/diff Exit0; chưa nối main | `narrative-campaign/mgl-opening-runtime-01/03-core-b02-implementation/` |
| Door A02/D03 chuẩn bị cửa |57 ca mới;602/602 toàn dự án, typecheck/UI/diff Exit0; caller main chưa nối | `narrative-campaign/mgl-opening-doors-prepare-01/06-d03-implementation/` |
| UI component QA02 run02 |58/58 PASS,0FAIL/0NOT-RUN,Node0;58 HTTP200/HMR,0fault; hai lần lỗi hạ tầng trước giữ nguyên | `../qa/ma-giau-lac/mgl-opening-ui-component-qa02/attempt-02/report.md` |
| Renderer factory + main sử dụng |42 ca mocked;644/644 toàn dự án, typecheck/UI/diff Exit0;00 chạy độc lập toàn bộ và build Exit0 | `narrative-campaign/mgl-opening-render-pipeline-01/03-implementation/` |
| B06 media types + cơ chế default-null, Freeze12 |139focused/728full(18files)/typecheck/UI/diff Exit0;00 build Exit0;08 limitedCOMPONENTPASS nhưng còn P2 whitelist cần sửa | `audio/mgl-opening-media-b06/06-implementation/`, `../reviews/ma-giau-lac/milestone-opening-media-b06-review.md` |
| B06 whitelist fix, Freeze13 |2RED→2GREEN;141focused/730full18files/typecheck/UI/diff0,Rootbuild0;08 CLOSED B06-R08-01 | `audio/mgl-opening-media-b06/08-whitelist-fix-implementation/`, `../reviews/ma-giau-lac/milestone-opening-media-b06-review.md` |
| House01 gameplay thật, Freeze12 |10/10 native mới, Exit0/26,781s;2journey/7PNG/0fault, Exit0/37,550s;05+00 đã mở đủ7ảnh | `../qa/ma-giau-lac/mgl-house-native-route01/report.md`, `visual-review/mgl-house-native-route01/03-root-image-review.md` |
| P02 owned input lifecycle, Freeze14 |4OLDAPIsemanticRED→26focused/753full18files/types/UI/diff0;Rootbuild0,51protectedmetadata giữ;08review đang thực hiện | `narrative-campaign/mgl-opening-player-p02/` |
| Native14 +HouseSuccessor, Freeze14 |10/10native/Node0/27,680s;capture3PNG/0runtimefault/Node1 vìQA reviewtimeout60s;05+00mở đủ,feedbackOPEN | `../qa/ma-giau-lac/mgl-house-feedback-closeup02-successor/report.md`, `visual-review/mgl-house-feedback-closeup02-successor/04-root-image-review.md` |
| CONTACT04-F1 finite, Freeze14 |16states/432slots/216regions/156endpoints,Node0/0,961s;4selectedraw,0productionwitness;P1OPEN | `visual-review/mgl-viewmodel-contact04-f1/05-f1-execution-evidence/HANDOFF.md` |
| VoiceB1 thử nghiệm |4 inference/9WAV,Exit0;chưa audition, chưa đưa vào game | `audio/mgl-opening-voice-b1/03-candidate-handoff/` |

B01 initial test typecheck Exit1/TS2367 được giữ; sửa assertion sangObject.is, finaltypecheck/fulltestsExit0. Historical attempt3(8/2) vàattempt4(10/0) giữ nguyên. Native10 mới không là opening/camera/voice/spatial/fullcampaign/Windowsfile:// hoặc visual/GatePASS.

**Audio contrast vẫn OPEN:** QA05 phân tích40near+4control từPCMpilot;32cặp cùngvariant cải thiện, nhưnginteract reach/default vàtoggle còn thấp theoincrementalD/B proxy. C−B gồmcompressor modulation, khôngisolatedstem; chưanghethật/naturalness/spatial/fileacceptance. Không tănggain tiếp hoặc hạchuẩn để lấyPASS.

## 3. Công việc đang thực hiện

1. **B06-R08-01 CLOSED bởi08:**06 sửa đúng hai tệp whitelist;2RED→2GREEN,141focused/730full18files/typecheck/UI/diff0;00 đọc/inverse/36artifacts/37copy và build Exit0/0,989s.08 đọc độc lập, giữ14650byteprefix review, đóngfinding đúng component/default-null;52metadata ngoài phạm vi/inventory41 nguyên. Closure không là audition,mainopening hoặc GatePASS.
2. **Nhà/cây/nội thất vẫn OPEN:** House01 Freeze12 có7ảnh,05+00+07 mở. SuccessorFreeze14 Native10 mới10/10PASS;3ảnh O1a1/O1a2/P-floor-on1 được05+00 mở. Khoảng hay/nhà tách trong gócO1a2; tree/banana trunk và junction toàn phần còn tối/crop, O2 chưa chạy. Preview mới chứng minh hotspot trên sàn gần với altar/wallbase/interiorcontext, nhưng underaltar/rightfar vẫn đen.05 quyết định sau60s→REVIEW_TIMEOUT_UNVERIFIED,không lỗi game; intendeddx−40/dy160 NOTAPPLIED/FpairNOTRUN.00verify111artifacts/642JSONLevents deep-equal/105copyreadbacks và54/41/PIDsabsent. Recovery **HOUSE-REMAINING-FIXED01 methodPREPASS** chỉ4khung O2/preview/I0/I1 cốđịnh/khôngWAIT/posthocselfreview,không lặp completedNative14/O1;05prep,awaitfreshbindingGO. OldNative13FAIL/DIAGgap giữ.
3. **Camera phim tĩnh:** PROOF01V2 method3fallback×3viewport/9ảnh component đãactualClaudePREPASS.03 đã chuẩn bị3helper clip/fulltrianglebindings/exactrecipes+HOLD metadata, chưa parser/import/selfcheck/factory/HTTP/browser.05 còn tích hợp actualworld/rig/UI/CSS/renderfactory/Raycaster/PNG fixture;chưa renderGO. Sourcepose/required/protected sets không tự đổi khi thiếu framing; primary/micro-pan/DPR2/replay vẫn OPEN. Đây chưa phim trong main.
4. **B06 cơ chế đã triển khai, chưa kích hoạt phim:** A02 hợp đồng trước,06 cơ chế sau, đúng PREV2PASS. Production bundle vẫn null; không giả voice-ready từ text hoặc nhạc nền. P2 whitelist đã sửa và08 đóng, không thay API. Logical timeout không tự hủy native promise; giới hạn này và C02 recovery còn phải giữ trong tích hợp.
5. **VoiceB0/B1:** B1 đã4inference/9WAV từ trước;Root lưu9candidate bản sao byte-exact bền vững tại `audio/mgl-opening-voice-b1/05-unauditioned-candidate-archive/` (index4324cffd…). Một thử nghiệm capability xuất proxyPCM16/16k nhận phản hồi thật **audio input unsupported**;không ai tự nhận đã nghe từ waveform/metrics. Tất cả còn CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED, chưa giọng tự nhiên/đúng tuổi/âm cuối/asset production. Không lặp synthesis hoặc phát proxy để giả audition.
6. **C02 và tay–đèn pin:** C02 đã nhận đề xuất, chưaPRE/GO; còn mediaaudition/timeline vàcamera proof. P02component+Native14grantedpath đã đạt đúngphạmvi; denied/unsupported/lateactualgrant còn nợ. F1finite16states/9fixtures hoàn tất,4selectedmetricspass nhưngsurface/clothsolid+attachmentunproven,0productionwitness;corner/pitch0/fourwall chưa cówitness trongfinitefamily. Không gọi36changed-restpairs là36xuyênmới. F2A hollowcuff prototypePRE **BLOCKED**, cầnchốtproximalcontinuity/epsilon/predicates;04 chỉV2addendum chưaCPU/source. Bắt đầu vẫn FPS trực tiếp, chưa opening thực chạy.
7. **Hành trình hoàn chỉnh chưa xong:** producer, controller, UI/mask, renderer và chuẩn bị cửa đã có kiểm thử; cốt truyện nhiều màn, camera cutscene, thoại, nhánh chơi và nghiệm thu cuối còn phải ghép và kiểm thật. Không gán các checks lịch sử sang nguồn mới.

**Gate2 chưa PASS.** P1 đèn pin/contact/visual vẫn mở; chưa full campaign hoặc Windows file:// Gate3/4. Chỉ dẫn AGENTS.md người dùng gửi lại ngày02/12/2026 yêu cầu chụp gameplay thật và agent tự xem khi sửa hiển thị; áp dụng cho các thay đổi thị giác tiếp theo, không gửi ảnh cho Claude. Không coi các báo cáo cũ cấm capture là quyền hạ tiêu chí mới.

Cập nhật UTC: 2026-12-03T08:59:32.976739+00:00

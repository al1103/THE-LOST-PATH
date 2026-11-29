# Trạng thái điều phối — BUILD 0.2.0

Cập nhật 2026-11-29. Đặc tả: CHAPTER_SPEC_V2.md + IMPLEMENTATION-V2.md. Nhiệm vụ: [BUILD-V2.md](BUILD-V2.md). Bản 0.1.0 đã chốt và có ZIP rollback; không dùng bằng chứng 0.1 để nghiệm thu V2.

## Năm phiên hiện có

00 Chief: 01a225d5-bee1-70e2-9fd6-9f76b21ea098. Đã đọc cả năm phiên idle trước khi giao, gửi đủ năm nhiệm vụ thực tế và đọc xác nhận tất cả active. Không tạo phiên mới.

| Owner | UUID | Công việc và trạng thái |
| --- | --- | --- |
| 01 | 01a225c9-2f3c-75a3-8cc5-f21f0b0637b2 | Data/docs module accepted;12A–H/57beat matrix/27content pass;owner idle |
| 02 | 01a225c9-2ec1-7b02-8b4a-2ddd750903a4 | CORE_READY_PENDING_INTEGRATION;36targeted tests/core strictTypeScript0;actualworld regressions còn chờ |
| 03 | 01a225c9-2efe-7e30-8275-94d4aced0fd5 | V2world exported/cityrender actual;đang sửa7TS/runtime station + wakeproxy/windows/lamps |
| 04 | 01a225c9-2fc0-78b2-9e52-c0f2bae93ca7 | Module UI đã bàn giao/accepted;idle;actualjourney/endings QA còn chờ |
| 05 | 01a225c9-2f81-7ff0-b57b-561c4dff8a9a | Cityblack/wakeactualPASS;27content+5modulecasesPASS;routejournalclose đangđọctrace,journey0/12 |

Root giữ riêng build/dist/package, version/config/Electron/scripts và kiểm hình ảnh/app. Dev 5174 do root chạy. Các owner được sửa nguồn trong lease, chạy tests/noEmit/dev; không được build hoặc ghi dist. 02 được lease riêng src/contracts.ts và docs/coordination/V2-CONTRACT.md; root không sửa đồng thời.

## Mốc

- M0 ĐẠT: đọc năm phiên idle → ghi nhiệm vụ → gửi đủ 5/5 → đọc xác nhận active.
- M1 ĐẠT: exactcontract/GO đã hoàn tất;exit/watermetres/gravity/manualwake/audio/establish/exactshot deltas đãpublish. Consumer/actualscene correctness vẫn phải kiểm.
- M2 MỘT PHẦN: M2a actualcity black→manualwake→playing/surfaces>0/0pageerrors đãRoot+05xácminh. M2b city→station chưaqua;rootvisualgaps vàstationimport/types đang sửa.
- M3 CHỜ: globalnoEmit đang7worlderrors,sceneregressionscònđỏ;chưanguồnổnđịnhđểrootbuild.
- M4 CHỜ: actualnewjourney0/12,chưaearnedstation/white;3finale/loop/packaged0.2chưakiểm. Modulepasseskhôngthayhànhtrình.

Các module logic/UI/content đã có bằng chứng riêng; chưa nhận actual new-world integration/12journey/installerV2. Không cần xin phê duyệt lại.

## Kiểm tra phụ thuộc trước triển khai

| Task hoặc cặp task | Giao tiếp / kiểm tra | Kết luận |
| --- | --- | --- |
| 02 | Types, state, mechanics, controller, main và tests/state.test.ts cùng owner | Nhất quán; contract khẩn phải xuất trước phần tích hợp đầy đủ |
| 01 | Canon runtime + hồ sơ A–H + ma trận beat | Docs bắt đầu ngay; runtime dùng exact keys/positions của 02 |
| 03 | Scene, surfaces, colliders, actors, cinematic và audio | Dữ liệu vật lý chuyển qua contract; gameplay giữ quyền quyết định physics/threat |
| 04 | Snapshot/callbacks, HUD, credits/postcredit | Giữ createUI export; hidden HUD không được làm mất hành động truy cập cần thiết |
| 05 | Tests, hành trình, báo cáo/README | Không đụng tests/state.test.ts của 02; tách V2 evidence khỏi V1 |
| 02 ↔ 01/03/04/05 | Interaction IDs, variable steps, event/time/camera, surfaces, save/choices/endings | Publish V2-CONTRACT rồi mới ghi runtime phụ thuộc, tránh đoán chữ ký |
| 01 ↔ 03 ↔ 05 | Nội dung, vị trí, điều kiện tiếp cận và bằng chứng | Dùng cùng contract; beat matrix không tự xem subtitle là scene đã thực hiện |
| 02 ↔ 03 | Player pose, cinematic camera, collision, AI authority | World tiếp tục animation trong cinematic; gameplay không cập nhật movement; không double-move enemy |
| 02 ↔ 04 | Cinematic/paused/credits/postcredit/loop | Skip và pause cần trạng thái xác định; all three final choices không score gate |
| Root ↔ các owner | dist/assets và packager cùng dữ liệu đầu ra | Chỉ root build/dist/package để tránh lỗi ENOENT của đợt trước |

## Nhật ký và quyết định

- M0: công cụ send_message_to_thread xác nhận đúng năm UUID; read_thread tiếp theo xác nhận cả năm active, không có lỗi turn cap.
- Áp dụng hướng dẫn subagent-driven-development, dispatching-parallel-agents và verification-before-completion trong giới hạn đội hiện có.
- Ruling: yêu cầu người dùng ưu tiên việc tái sử dụng đúng năm phiên, nên không tạo implementer/reviewer mới theo mẫu skill. 00 đọc và đánh giá bàn giao, 05 kiểm hành vi, root kiểm độc lập hình ảnh/app.
- Ruling: workspace không có Git và plan đã xác nhận rollback ZIP 0.1; dùng nhiệm vụ/nhật ký/tệp bằng chứng thay Git worktree/commit scripts. Rủi ro thiếu diff Git được bù bằng kiểm nguồn và artifact hash khi nghiệm thu.


## M1 — contract đã xuất và được 00 đọc
- Đã đọc toàn bộ src/contracts.ts và V2-CONTRACT.md; exact V2_LAYOUT có 12 cặp theme/mechanic mới, step IDs/positions/actions biến độ dài, surface/camera/cinematic hooks, save2/branches/history, ba ending và credits/postcredit.
- Đã gửi GO thực tế cho runtime01/03/04 và báo05 nối tests theo contract. 03/04 khảo sát hoàn tất; UI plan src/ui/V2-PLAN.md đã được00 đọc. Root đã nhận thông báo M1.
- Phát hiện hợp đồng cần sửa sớm: temple island3 top4 nhưng EXIT_POSITION chung y1.5 nằm dưới sàn;00 đã chuyển02 sở hữu fix chapter-aware exit,03 phối hợp support/bounds,05 kiểm reachable. Không sửa hộ owner.
- 05 đã chạy RED V2 đầu: content1fail/25genericpass; v2-contract5/5 đỏ (save/version/endings/temple/water). Đây là baseline trước triển khai, không phải V2 pass. Logs docs/qa/v2/red-*.log.
- Root xác nhận foundation0.2/output release/0.2.0 và Blob media sẵn; hướng dẫn bounded local recording đã chuyển02/03. M2 first integrated city render vẫn CHỜ.

### M1 review bổ sung từ root
- GO runtime đã gửi ngay, không chặn tất cả vì sửa cục bộ.
- City: sau black phải chờ E/W/Space do người chơi khởi động stand-up, không tự chạy intro;02 giữ timeline/input,03 camera/action,04 affordance theo snapshot sau delay.
- Ruling water units: state/context dùng mét để visual/collision/controller cùng đơn vị. Initial0.55m,low0.15m,high2.0m; raft/support=water; key/lowgate<0.3m. 02 cập nhật exactcontract,03 phối hợp và05 kiểm nhân quả thật.
- Không áp minimum2docs mọi chương hoặc hidden ending gate tự đặt. Props/phát hiện được spec yêu cầu vẫn phải có, journal chỉ collected; counts/coords/timers là lựa chọn triển khai có thể chỉnh để chơi được.
- Ưu tiên first playable city→station để root kiểm render thật, rồi mở rộng đủ12chapter. Tất cả owner đã nhận steering qua công cụ.


### Phục hồi QA và delta đã chốt
- QA05 chạm session_turn_limit_exceeded105.00 audit3turn không có write dở, dùng native codex resume cùng UUID và /compact; màn hình xác nhận Context compacted1m39s,read_thread cùngUUID idle/completed/error:null. Không tạo phiên, không lặp baseline.
- 02 đã áp dụng getExitPosition, awaitingWake, water units và temple-gravity[-3,2.2,5].00 đã đọc controller physical implementation;02 báo15/15targeted tests xanh, main đang viết lại, chưa phải toànV2xanh.
- 00 phát hiện highraft2m cần bậc trung gian thấy được do climbmax1.3/jump~1.17; đã giao03 thêm visible step/support cùng collision,05 sẽ kiểm route thật.

### M2 trước render — main source đã xuất
- 02 đã viết main V2;00 đọc main/mechanics/controller. Có direct city, wake input, sequential transition, timeline camera riêng, bounded recording sau stand-up, state/save/choices/endings/credits/postcredit.
- Báo02 có16targeted tests gồm camera/pose (không phải tổng V2). World/content/UI đang adoption; chưa rendererintegration thực và chưa M2đạt.
-00 review nguồn 3 điểm trong V2-MAIN-REVIEW-1.md: cinematic theo action thay halfway, wake input không xuyên pause, white silence không mute toàn ending. Đã chuyển02/01/05; chưa có browserrepro hoặc kết luận đã sửa.

### Cập nhật tích hợp sau M1
- Content01 đã xuất CHAPTERS V2 đủ12/53bước và22tài liệu; có ENDING_DIALOGUE, FIRST_BRANCH_DIALOGUE, MACHINE_BRANCH_DIALOGUE, ENDING_CINEMATICS,POST_CREDIT_DIALOGUE.00 đã đọc exports và yêu cầu02 tiêu thụ dữ liệu branch/finale thật.
- UI04 checker source5174 đã qua city1/awakewait/đứngdậy/pause/settings/journal0pageerrors; đây là kiểm UIflow, chưa nghiệm thu geometry/cinematic V2.
- Review1 R1/R2/R3:02 báo RED→GREEN17+3targettests;00 đọc flow.ts/main thay đổi actionEvents/canWake/shouldSilenceWhite và GameAudio.setCinematic optional. Chưa phải bằng chứng browser12chapter;05 tiếp kiểm.
- QA05 đã resume unfinished sau compact cùngUUID, đang nối tests physical/cinematic; baseline cũ không chạy lại.

### Review2 từ root / bàn giao UI04
- 04 đã final module UI stable, checker Chrome + sourceflow/noEmit riêng đạt;00 đọc final turn và INTEGRATION-V2.md. Chưa nhận toàn game; UI không tự kiểm scene/cinematic/12journey.
-04gap có ảnh: awakePending vẫn thấy city, chưa initialblack. Đã chuyển02/03 hoàn thiện runtime/world, không dựng cảnh báo lỗi thay hoạt cảnh.
-RootReview2 chuyển02: AI phải nhận flashlight/noise/sprint/coverLOS/visited-state, visibility trướcactive cần sửa; recording chapter1only chưa đủhànhtrình trướcpark, cầnbounded slices1–4; dispose async onstop khôngtạo leakedURL.05 đã nhận để kiểm nhân quả.
-02đã tiêu thụ authored ENDING_CINEMATICS/DIALOGUE, FIRST/MACHINE_BRANCH_DIALOGUE và POST_CREDIT_DIALOGUE; noEmit cònworld migration.00 chưa nhậnactualfinale hoặcfirstworldrender.

## ORCH-001
-00Chief/01Narrative-Level/02Gameplay/03Environment/04Visual-Audio/05QA-Integration Lead;6UUID và leaseV2 giữ nguyên. Audio03/UI04/buildroot không chuyển.
-Đã ghi ORCHESTRATION,taskledger,LEASES,TEAM,agents,sáuroledocs bằng nativepatch/lô ngắn sauOS206;validation/readback đã đạt.
-QA001 đã05rút claim và CLOSED-AS-INVALID:Space kíchhoạtnative Resume đangfocus,không E xuyênpause. CorrectedfixturePASS1/1;02đượcyêucầukhôngchặnnativebuttonkeys.002collider vẫnOPEN.


ORCH-001 VERIFIED: JSON parsed;6sameUUID/roles/role docs;11unique tasks;DAG acyclic;critical leases/root0.2output/immutable0.1 no-write validated. See ORCH-001-validation.json. ORCH declared writes coordinator docs/agentsjson only;current runtime owners continue,no new dispatch/session/source edits from this scope.

QA update:002collider RED16.9257m→worldboundsmatch,05retest1/1GREEN đóng002;chưaclaimcitynavigation. NativeResumeSpace1/1PASS,001closed-as-invalid. Recordingmodule2/2PASS actualMediaRecorder/RGBdecoded4slices/bounds/dispose;khôngthayactualjourneyCCTVproof.02báo23targettests vàphysicalmirrorbridgeactualpositionguard;M2stillblockedcreateWorldsurfaces0.


ORCH-001 REVIEW VERIFIED: exact seven-state enum + separate Progress; dependencies all existing task IDs; matching acyclic DAG; ORCH-001 Done child of V2-00-COORD; every Lead decomposes/tracks/reviews/flags/hands to05;04 visual/audio direction,03 current audio files. JSON/leases revalidated after edits; no new agent/source writes.

### Điểm nghẽn M2 và trạng thái hiện tại
-03 vẫn là writer duy nhất src/world, không chuyển index.ts cho04,không dispatch04. Đã kiểm04idle và hỏi03 operation; yêu cầu ORCH chỉdocs/giữlease được giữ nguyên.03 cần nối createWorld V2 với SceneKit/buildChapter sau write đang chạy.
-02actualcitycase bị chặn world.surfaces=0 do indexV1; không thêm syntheticfloor để vượttest. Builders/SceneKit có nhưng chưa là integratedworld.
-05 modulehandoff:27contentpass +5newmodule/browsercases pass (recording2,collider1,correctedPause1,nativeResume1). Discovery20tests không phải20passes. Runtime57beats/input NOT-TESTED, actualnewjourney0/12, chưa earnedstation/whiteprofile. Parent05 chưaDone.
-01handoff data/docs đọc xong; ACTION_SHOT_IDS22mapping và11schedule mismatches đã chuyển02;8openingcamera cần neutralcausalhooks.02 đangcurrentparent,không tạo taskchồng.
-02 source endingchain đã sửa actualcityawake trướccredits và rebuildwhitepostcreditdesk cho cả3nhánh; chưaactualchainproof. Root khôngbuild trướcsource stable.

### M2a actual first render / M2b còn lỗi
-Actualcase PASS13.4s: hơn11s đen chờkhôngautoplay,Eđứngdậy→playingCH1,surfaces>0,0pageerrors. Ảnh city-black-opening.png/city-awaiting-input.png;first-city-window.log đã00đọc:1pass/1fail,không gọi toànwindowpass.
-Cityroute fail tạiđóngoptionalrecord:expectedplaying/actualjournal,line27;05đọctrace trước xác định lỗi sản phẩm. Chưa tới station; không gán sai lỗiimport làm nguyên nhâncase này.
-Rootcomponentstation ReferenceError V2_LAYOUT missingruntimeimport;00globalnoEmitfresh7errors trongbuilder/index. Log test-artifacts/v2-first-world-tsc.log.03đã nhận;briefsnapshotpauseđược00releaseđểfixruntime/typing/darkCH1windows trước city→stationwindow kếtiếp.
-01 data/docs module accepted sau đọc12filenames/matrix/handoff/review;27contentpass.02đãexactACTION_SHOT_IDS,36targetedregressions/noEmitcore;57scene/inputbeats vẫnchờQAactual,khônglấydata/docs thayhànhtrình.


V2-QA-003 Ready child03: city-corridor bắt buộc và office c01-doc2 không có approach hợp lệ (700+allbearings/body/LOS), mesh/collider spire/highrise chôn target;browser0HMR/hashsame xác nhận.03 sửa đường đi/geometry thật,không nới range/xóa toàn collider. Journal runnerđãsửa,không productbug;photo1collected thật. Ledger thêm12thtask,DAG depsgiữmatching,Status enumvalid;03solewriter.

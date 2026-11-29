# BUILD V2 — 00 Coordinator / THE TWELVE FINAL DOORS

Ngày 2026-11-29. Đã được phép thực hiện 0.2.0 theo docs/CHAPTER_SPEC_V2.md và docs/IMPLEMENTATION-V2.md. Đây là canon/cơ chế mới, không phải đổi tên 0.1.
00 đã đọc trạng thái đúng năm UUID trong agents.json: tất cả idle, bàn giao 0.1 đã hoàn tất. Không tạo phiên mới. Khi gặp turn cap, dùng docs/SESSION_RECOVERY.md, phục hồi cùng UUID và kiểm tra thao tác dở trước khi gửi lại.

## Quyền và phụ thuộc
- Root giữ package/version/dependencies/config/Electron/scripts/output/installer; chỉ root build/ghi dist/package. Output 0.2.0 ở release/0.2.0. Không chạy npm run build, vite build, pack hoặc dist. Tests/noEmit/dev được phép. Root dev5174 đang chạy, dùng source thay previewdist cũ.
- 0.1 installer/source ZIP là rollback bất biến. Save mới dùng key/version riêng; settings giữ nguyên.
- 00 giữ TEAM/agents/coordination, theo dõi bằng chứng và chuyển lỗi đúng owner. Ngoại lệ rõ: 02 được lease src/contracts.ts và docs/coordination/V2-CONTRACT.md cho mốc contract; root không cùng sửa.
- Giữ exports CHAPTERS, startGame, createWorld(chapter|null), createAudio(), createUI(container,callbacks).
- Chỉ 02 sửa contract. Sau khi publish V2-CONTRACT, 00 kiểm tra rồi gửi go cho runtime 01/03/04. Trước đó 01 làm docs;03/04 inspect/plan trong phạm vi mình;05 viết tests spec-first. Không đoán chữ ký.
- Một nhiệm vụ V2 đang thực hiện mỗi owner; milestone/bug steering là cùng nhiệm vụ, không giao trùng.
- Không dùng subtitle/option label thay hành động vật lý/diễn hoạt. Hình học thủ tục được phép nhưng phải là cảnh chơi đọc được, tiếp cận được và có nhân quả.
- Cinematic: gameplay/input movement có thể tạm dừng, world animation/timeline vẫn chạy; giữ nguyên player pose và dùng cinematic camera riêng. Reduced Motion giảm chuyển động, không mất essential beats. Pause thật phải dừng đúng timeline.
- Cinematic skip, credits skip, death/retry/reload, loop đều phải có trạng thái xác định và không double reward.

## BUILD-V2-02 — hợp đồng khẩn, rồi gameplay tích hợp
Phạm vi: src/contracts.ts (lease), src/main.ts, src/core/, src/player/, tests/state.test.ts, docs/coordination/V2-CONTRACT.md (lease).
Đọc Task1/ReviewFocus của IMPLEMENTATION-V2. Trước hết viết exact types/keys và publish V2-CONTRACT, báo00 ngay, không chờ hoàn thiện toàn runtime.
Contract phải cho 12 themes/mechanics mới; interaction IDs/steps biến độ dài; local chapter state; cinematic event/time/camera; surfaces/platform/climb/gravity/water/mirror/collision; choice machine8,First11; ending erase|sacrifice|loop; credits/postcredit/hideHUD.
Chốt IDs/coordinates/action semantics đủ để content/world/UI không tự đoán. Có explicit document/optional evidence IDs và stage events.
Sau publish: implement new direct-city awake→playing, sequential1–12 (không hub lặp), state-authoritative physical mechanics/threat, isolated validated savev2/committed choices/settings, endings/credits/postcredit/loop lịch sử. All final choices available. Physical jump/climb/gravity actual heights/surfaces; water gates/buoyant block; recognize corridor changes; reflection paths; fair collapse escape. Machine8/First11 branch consequences in later scene/framing.
Bounded local gameplay recording nếu dùng, offline/fallback trung thực; phối hợp03/04. Regression RED→GREEN cho progression/save/controller/branch. Chỉ target tests/noEmit, báo contract/first integration/stable.

## BUILD-V2-01 — canon runtime + 12 hồ sơ A–H
Phạm vi src/content/chapters.ts, docs/chapters/, docs/game-design/. Bắt đầu ma trận beat + rewrite docs ngay, runtime sau contractgo.
Đọc Task2 và đầy đủ spec. Thứ tự city/train/house/office/park/lab/temple/machine/mirrors/apocalypse/control/white room. Không giữ arc/ending V1 trái canon. English ingame, Vietnamese docs.
Ma trận từng beat: requirement→interaction/event→scene/action→test/evidence→status implemented/partial/production-only. Không tự đánh implemented chỉ vì chuỗi thoại tồn tại.
12 A–H đủ opening/middle/climax, optional evidence, lời thoại, puzzles/hazards, transitions đúng thứ tự, machine/First/endings consequences và hành động QA.
Đồng bộ exact keys/positions từ02, báo semantic conflict trước ghi runtime. Mystery03:17, reveal6/8/10/11 và responsibility10 đúng spec. All3 ending/postcredit đủ thoại. Không giữ duplicate active chapter numbering V1 (archive đã trong ZIP).
Báo content first export sớm, docs final + kiểm chứng sau.

## BUILD-V2-03 — world/actors/audio/cinematic
Phạm vi src/world/ (có thể tách builders/tests), assets nếu cần. Bắt đầu đọc spec/plan + inventory, runtime sau contractgo.
Theo Task3 toàn bộ landmarks/actors/actions, không reused generic blocks đổi màu. Cảnh1city/bus/shops/fountain/tower/corridor thật;2train/passengers/fuses/gaze;3five-room water/album/memory/buoyancy;4observable looping office;5three playable attractions/mascot/theater;6twelve numbered pods/clone escape;7islands/void/jump/climb/gravity/bell/guardian;8machine subsystems;9mirrors/shards;10destroyed city reuse/collapse/energy;11controlmonitors/First;12white room/three endings/darkdesk postcredit.
Actual event animation + camera hooks đúng timeline, vẫn update khi cinematic, không reset/rotate playercamera. Surface/collider metadata đồng bộ02, không invisible common temple floor, actual collision/height/path conditions.
Threat authority02; world render/animation không double-move AI. IDs/coords theo contract/content. No giant foreground occlusion, target approaches hợp lệ, readable escape route. Audio offline, reducedmotion respected.
Video phone actual recorded gameplay nếu có; fallback phải ghi chính xác, không giả ảnh dựng là video hành trình.
Publish first cityscene sớm, screenshots/source tests/noEmit; stable handoff với beat gaps trung thực.

## BUILD-V2-04 — UI/HUD/finale
Phạm vi src/ui/, notes/checker cùng thư mục. Bắt đầu inventory/plan, runtime sau contractgo.
Theo Task4: menu0.2, help jump/climb/gravity, hidden tutorial trong awake/white silence nhưng accessible essential controls sau delay. Variable steps/resources/objectives, collected-only journal.
Machine8/First11 real callbacks + persisted consequences. All A/B/C finalchoices không scoregate; cinematic/credits/postcredit/skipcredits giữ đúng ordering và keyboard. Loop quay actual city, không xóa choice history ngầm.
Separate cinematic presentation khỏi gameplaypause, no focus churn perframe, smallwindow/reducedmotion/readability. Keep settings oldkey. Check with Chrome/system browser/source5174, no distwrites.
Publish integrationchecker + UI stable/evidence; don't claim unseen worlds implemented.

## BUILD-V2-05 — QA V2 độc lập, actualinput journey
Phạm vi tests/content.test.ts, tests/e2e/, playwright.config.ts, docs/qa/ (trừ root release report/manifest), README.md.
Task5: tests spec-first ngay, contractadapt sau publish. Tách V2 evidence/report khỏi V1; giữ root V1release artifacts không đổi. Không xóa validation meaningful chỉ để xanh.
Failing V2 content/canon/saveisolation/sequence/physicalscene/ending tests, phối hợp02 tránh cùng tests/state.test.ts. Browser channel chrome, source dev5174. No build/dist/package.
Kiểm actual objects/causality: city optionalshop+office,3fuses,water access/buoyancy,officechanges,3park games,12pods,templejump/climb/void/gravity,machinebranches,mirrors,collapse,Firstchoices,cinematicworldanimation/playerpose.
Sau runtime sẵn: journey actual WASD/E/mouse/actions chapter1–12 mới, earned checkpoint/profile persists; no teleport/save fabrication. Planner allowed movement only. Test3finalchoices từ earnedfinalcheckpoint +credits/skip/postcredit/actualloopreturn/deathretry/reloadcontinue. Report sourcejourney vs packagedroot separately. Promptly reproduce bugs to00 by owner, không sửa source người khác.
Không chạy lặp stages đạt và unchanged. Final README/QA ghi đúng thực tế/gaps/productionlimit/unsigned/cleaninstallnotperformed.

## Milestones và nghiệm thu
M0: readfiveidle + taskfilewritten + dispatch5 actual.
M1:02 publishes exact V2-CONTRACT;00reads;go01/03/04;notifyroot signature/keys.
M2:first integrated newcity renderer +actualBegin/awakeplay +0errors;notifyroot capturepath/steps; không gọi docs là first-render.
M3:all source stable/targettests/noEmit;00readsfiles+QA evidence;root alone build/packaging.
M4:actual12journey +3endings/postcredit/loop +regressions và root offline0.2app proof; finalstatusactualgaps.
Không báo complete khi mới có contract/docs/đổi tên. Báo milestone sớm và rõ thiếu gì.


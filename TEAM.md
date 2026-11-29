## Current delivery window — 0.3.0

Runtime source freeze now records the reviewed N7 beam fix: flashlight contactPose retains base yaw while the whole hand translates around an open-door probe. Root verified the exact one-line reverse diff, 13/13 focused and 56/56 full isolated Vitest, strict tsc exit0. Native QA may resume from earned N7stage4/completed [1–6]; no replay, build or package until handoff.

README.md remains exclusively01; current dated snapshot reports5/12,N6stage5 from run11-38Z. Native later advanced to6/12,N7stage4; see STATUS and current validation.05 does not edit README during journey.

# Current autonomy authority —2026-11-29

Latest user authority supersedes historical no-extra-agent/06-only/Chief-only-dispatch restrictions below. Preserve Chief00 and original five Lead UUIDs as the core. Leads may autonomously create/manage useful workers and arrange needed skills/apps/tools across all project areas, including audio, without per-task user/root approval. Before source writes, register worker UUID/parent/task, exact brief, inputs/outputs, one-file-owner lease, dependencies/AC/handoff with00; avoid overlap and duplicate/filler/replayed completed work. Chief maintains global ownership/dependency/integration inventory; Leads track/review their delegated outputs and flag blockers. Root handles current installations/build/release; coordinate shared tool/dependency writes rather than racing. No public publishing/external messaging implied.

Current worker inventory: 06 Content Improvement Specialist (Done); 07 Spatial Layout & 3D Visual Design Specialist (Done), parent03, completed a read-only visual audit with one report file. Useful art parallelism still uses02 as one-file character-factory contributor under03, with03 sole world writer and04 owning hand/torch/UI. Current task ledger and exact leases are authoritative.

# CHÚ BẢY — MƯỜI HAI ĐÊM / BUILD0.3.0

User pivot2026-11-29 thay nhiệm vụ Elias. Đọc UNCLE-BAY-SPEC.md và UNCLE-BAY-PLAN.md. Root đã xác nhận ZIP V2 rollback7,591,276bytes/194entries/testzipOK/version0.2/sourcehashunchanged;archiveGO đã phát. V2dừngở1/12,không nhậnhoàn tất;không tiếp tests/build cũ.

00 Chief và năm Lead giữ nguyên UUID trong agents.json. Worker06 Content Improvement Specialist dưới Lead01 đã Done; worker07 Spatial Layout & 3D Visual Design Specialist dưới Lead03 đã được tạo và đang review chỉ đọc. Cả hai là workers, không phải Lead mới; quyền ghi chính xác nằm trong agents.json và LEASES.json. UUID07:01a227d7-ff24-7283-854d-0d620494f1f3.

| Owner | Scope mới |
|---|---|
|00 Chief|TEAM/agents/coordination/role docs;không sửa game source|
|01 Narrative/Level|src/uncle-bay/content.ts,docs/uncle-bay/|
|02 Gameplay|src/uncle-bay/contracts.ts,main.ts,core/,tests/uncle-bay-state.test.ts,UNCLE-BAY-CONTRACT.md|
|03 Environment|src/uncle-bay/world/ ONLY;nhà/props/figure/doors/collision/lights;không audio|
|04 Rig/UI|src/uncle-bay/flashlight/ vàui/;HERO HAND/TORCH trước,UI sau;không audio|
|05 QA/Integration|tests/uncle-bay-*.test.ts trừstate02,tests/e2e/uncle-bay/,docs/qa/uncle-bay/,releaseREADME|
|06 Content Improvement Specialist, dưới01|Chỉ docs/uncle-bay/content-improvement-review.md; đề xuất story/voice/pacing/clue/choice, không sửa canon hoặc tài liệu khác của01|
|Root|src/uncle-bay/audio.ts,public/uncle-bay/audio/,package/config/index/Electron/scripts/build/dist/release|

Game tiếngViệt: Tú/cănnhànôngthôn02:00/ChúBảy đãmất/12đêm chơi thật. Tayphải3D nắmđèn vật lý,ngóncái/côngtắc/lensSpotLight/shadow/beamclipping;statepin/đèn/gaze/horror chung;nhàhuman-scale,cửa/collider/interactionkhớp. Không Elias/Westernmansion/12thẻNext.

Rootonlybuild/package. Dev5174rootđangtạiđó;entry chỉRootswitch khi newmainexists. Dùng tsconfig.uncle-bay.json,vitest.uncle-bay.config.ts,playwright.uncle-bay.config.ts;không framework/server/dependency mới. Asset relative BASE_URL/document.baseURI chạyfile://;không /public absolute.
Rootownsallaudio,newproduct0.3/appIDvn.chubay.twelvenights/outputrelease/uncle-bay/0.3.0. Oldinstallers/saves/sourcekhôngđụng.

Chief chỉdispatchagentidle,sameUUID;Leadđềxuất/theodõi/review/báoblocker/handoff05,khôngtựgiao việc hoặc tạoagent. Mọi báo cáo làactualfiles/commands/evidence/gaps. No governance detour blocking gameplay.

## Bằng chứng năm Lead thực sự sửa code

| Lead | Tệp đã xuất và bàn giao | Bằng chứng / giới hạn |
|---|---|---|
|01|src/uncle-bay/content.ts; docs/uncle-bay/handoff.md|12 nights/75 steps/16 evidence/38 voice lines; typed Rules preflight, không thay actual route.|
|02|src/uncle-bay/contracts.ts,main.ts,core/;tests/uncle-bay-state.test.ts|18 own regressions/typecheck0; actual native controls/audio smoke trong core/integration-evidence.|
|03|src/uncle-bay/world/index.ts vàworld.test.ts|Nhà/geometry/collider/đèn; architecture A5tests/type0; B physical flags đang triển khai, chưa stable.|
|04|src/uncle-bay/flashlight/ vàui/|Rig7tests/type0; root actual off/on views nhận hand style; không tự sửa world/core/audio.|
|05|tests/uncle-bay-*.test.ts;tests/e2e/uncle-bay/;docs/qa/uncle-bay/|Test source và native earned2/12; checkpoint N3 đã giữ. Component/source/packaged scope tách riêng.|

00 điều phối và kiểm bàn giao, không phải người viết toàn bộ source. Năm Lead có writer scope riêng; không có khẳng định cả năm cùng review mọi dòng. Worker06 chỉ review đề xuất trong tệp mới;01 review kết quả, canonical integration chỉ theo source window, không chặn B/QA/build hiện tại.

## Song song an toàn khi giao06

Dispatch mới thực tế:1 worker06. Hai nhánh chuyên môn độc lập chạy đồng thời:03 sửa world B,06 chỉ viết review nội dung.01 chờ đầu ra06;02/04 giữ module đã bàn giao;05 giữ checkpoint N3 vì phụ thuộc B. Không bịa việc trùng để lấp đầy agent idle. Chief giao task Ready độc lập sau kiểm UUID idle/lease/đầu vào; task Blocked không được đánh thức để sửa cùng file hoặc chạy native trên source đang đổi.


## New authorized bounded art pass and review handoff

Root supplied UNCLE-BAY-ART-POLISH.md;00 read fully and applied installed3dviz object/contact/gameplay-view guidance.03 existing active parent steered to finish B contact fix, then bounded Chú Bảy/tea/chair/altar/wood-door refinement.04 actual idle verified then UB-04-ART dispatched for hand/torch shape/joints/grip/trim refinement. Prior04 visual acceptance is preserved as before evidence, but new user request reopens this scope. Mechanical lens/F/battery/beam/retract/light behavior stays authoritative. Existing source leases unchanged; root owns any skill installation, no new dependency/thread/build. Native N3 HOLD continues until BOTH coherent03/04 handoffs; no broad opening or completed-night replay.

06 review file read: five prioritized proposals, all38 distinct ub-IDs present in content.ts, canon/voice text frozen, no runtime claim. Worker task Done, same UUID idle.01 idle verified then dispatched only content-improvement-decisions.md to accept/defer/reject/future tests, no source/cue/voice edit and nonblocking release.02 numeric contact task Done and result recorded verbatim UB-02-CONTACT-RESULT.md. Actual new work dispatch this phase:04 art and01 Lead review; active03 receives steering within existing parent. No second world writer or additional worker.

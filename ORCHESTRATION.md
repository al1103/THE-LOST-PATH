# Current autonomy authority —2026-11-29

Latest user authority supersedes historical no-extra-agent/06-only/Chief-only-dispatch restrictions below. Preserve Chief00 and original five Lead UUIDs as the core. Leads may autonomously create/manage useful workers and arrange needed skills/apps/tools across all project areas, including audio, without per-task user/root approval. Before source writes, register worker UUID/parent/task, exact brief, inputs/outputs, one-file-owner lease, dependencies/AC/handoff with00; avoid overlap and duplicate/filler/replayed completed work. Chief maintains global ownership/dependency/integration inventory; Leads track/review their delegated outputs and flag blockers. Root handles current installations/build/release; coordinate shared tool/dependency writes rather than racing. No public publishing/external messaging implied.

Current worker inventory:06 Content Improvement Specialist (Done) and07 Spatial Layout & 3D Visual Design Specialist (In Progress under03 for a read-only review). Useful art parallelism uses existing02 as one-file character-factory contributor under03, with03 sole world writer;04 owns hand/torch/UI. Current tasks/leases are authoritative over historical text.

# Current product pivot0.3.0

UNCLE-BAY-SPEC/PLAN and TEAM/LEASES supersede V2 source scope below. V2 is paused by user, not completed. ALL new audio belongs root;03 world only;04 flashlight/UI. Current task IDs/deps in TASK-LEDGER.md and diagram below. No governance wait before gameplay.

## User-authorized extension2026-11-29: worker06

Người dùng cho phép thêm đúng một Content Improvement Specialist06 dưới Narrative/Level Lead01. Giữ nguyên Chief và năm Lead/UUID/lease hiện hữu; không có Lead mới hoặc quyền tạo thêm agent. Worker được ghi riêng trong agents.json.workers với parentLead01; UUID lấy từ create_thread thật, không tự đặt. Ngoại lệ này thay câu cấm cấp dưới cũ bên dưới chỉ đối với worker06 đã yêu cầu.

06 chỉ ghi docs/uncle-bay/content-improvement-review.md theo UB-06-CONTENT-REVIEW; không sửa canon/source/audio hoặc tài liệu khác của01. Lease01 chỉ thêm exclude chính xác cho tệp mới này, mọi tệp hiện hữu giữ owner cũ.01 nhận/review và tích hợp quyết định; mọi integration vào canonical content vẫn cần đúng lease/source window, không sửa runtime đang đóng băng. Nhánh review độc lập, không thêm dependency vào release0.3/B/earned journey. Chief tạo và dispatch đúng một lần sau khi ghi brief/lease; kiểm actual UUID và overlap trước bàn giao.

Worker06 actual UUID:01a2269e-5a31-7852-8aef-8ae9e9a61184. Original Chief+five Lead UUIDs unchanged; agents.json keeps Leads in agents and subordinate workers in workers.

## Current user-authorized extension2026-11-29: worker07

Người dùng yêu cầu thêm một Spatial Layout & 3D Visual Design Specialist dưới Environment Lead03 để phân tích cách sắp xếp vật thể và lý do hình ảnh hiện tại trông như primitives ghép lại. Giữ nguyên Chief/năm Lead UUID; agent07 chỉ đọc scene/UI/evidence đã lưu và chỉ ghi `docs/coordination/UB-07-VISUAL-ARRANGEMENT-REVIEW.md`. Brief, task ID, output path và exclude/lease riêng đã được đăng ký trước dispatch. UUID/thread thật: `01a227d7-ff24-7283-854d-0d620494f1f3`. Không viết runtime/UI, không mở hoặc reload game đang được QA.

### Dynamic worker/task rules

-Lead đề xuất subtask có ID duy nhất, parent/owner, files, exact dependency task IDs, AC, deliverable, status và progress note. Chief phân công; worker không tự tạo/dispatch người khác.
-Mỗi tệp đúng một writer hiệu lực. Tệp mới dưới glob Lead phải có exclude chính xác và lease riêng trước dispatch; không chuyển owner tệp đang có hoặc đổi lease runtime để chạy song song.
-Đọc UUID/status trước giao việc mới cho phiên hiện hữu. Chỉ dispatch task Ready khi dependency đủ và owner idle; một parent active mỗi Lead. Steering cùngparent không là nhiệm vụ ghi chồng.
-Các task Ready độc lập về scope/đầu vào được dispatch đồng thời. Không bắt mọi agent cùng review một dòng; không tạo việc trùng/rerun stage đã xong chỉ để tăng active count. Báo số dispatch và số nhánh thực chạy.
-Tạo worker mới chỉ trong ủy quyền cụ thể của người dùng; hiện có ủy quyền cụ thể cho06 và07. Không thêm worker thứ ba nếu không có ủy quyền mới. Ghi brief/lease trước create, UUID từ kết quả tool, kiểm JSON/overlap; create không chắc phải đọc lại, không tạo lại mù.
-Lead review output, ghi accept/defer/reject và handoff Chief/05. Canon/runtime integration giữ đúng owner/source window; review branch không tự chặn release.

# ORCHESTRATION — Chief và năm Lead

ORCH-001, được người dùng cho phép ngày 2026-11-29. Game kinh dị 3D THE TWELVE FINAL DOORS tiếp tục BUILD0.2.0 theo CHAPTER_SPEC_V2.md / IMPLEMENTATION-V2.md. Quy tắc mới giữ nguyên nhiệm vụ, UUID và lease V2 đang chạy.

## Đội hiện có
| Mã | Vai trò | UUID |
|---|---|---|
|00|Chief|01a225d5-bee1-70e2-9fd6-9f76b21ea098|
|01|Narrative/Level Lead|01a225c9-2f3c-75a3-8cc5-f21f0b0637b2|
|02|Gameplay Lead|01a225c9-2ec1-7b02-8b4a-2ddd750903a4|
|03|Environment Lead|01a225c9-2efe-7e30-8275-94d4aced0fd5|
|04|Visual/Audio Lead|01a225c9-2fc0-78b2-9e52-c0f2bae93ca7|
|05|QA/Integration Lead|01a225c9-2f81-7ff0-b57b-561c4dff8a9a|

Đúng sáu UUID; không tạo phiên/agent thay thế hoặc cấp dưới. Root/phiên nguồn hỗ trợ foundation/đóng gói theo lease hiện hữu, không thêm Lead vào danh bạ. Phiên chỉ hoạt động khi nhận việc.
Tên Lead không tự mở quyền ghi: audioV2/createAudio vẫn thuộc03 trong src/world, còn04 ghi src/ui. QA/Integration Lead kiểm tích hợp nhưng không tự sửa main/world/UI.

## Nguồn chuẩn và quyền
Người dùng chốt mục tiêu/canon/phạm vi. Chief phân rã task/AC/dependency, giữ lease, dispatch và xét bàn giao.
agents.json là danh bạ; docs/coordination/LEASES.json là lease; TASK-LEDGER.md là nhiệm vụ/AC; STATUS.md là tóm tắt và nhật ký bằng chứng. Brief BUILD-V2.md và các task đã gửi vẫn có hiệu lực, không tái giao việc đã xong.
Mỗi Lead phân rã thành subtasks, đề xuất Chief; theo dõi các việc đã được Chief giao, review đầu ra được bàn giao, nêu blocker/phụ thuộc và bàn giao module cho05 QA/Integration Lead. Lead không tự dispatch hoặc tạo cấp dưới. 04 sở hữu định hướng và đặc tả visual/audio; implementation audio V2 vẫn thuộc03 theo lease.

Status trong ledger chỉ dùng Backlog / Ready / In Progress / Blocked / Review / Integration / Done; Progress note lưu mốc chi tiết. Dependency là task ID chính xác. DAG dưới đây thể hiện dependencies, không trộn parent/accountability. ORCH-001 có parent V2-00-COORD và đã Done.

## Giao việc
1. Proposal có parent/mục tiêu/owner đề nghị/files/deps/AC/deliverables/checks/rủi ro.
2. Chief đọc read_thread/wait_threads của đúng UUID hiện có. Chỉ giao việc mới khi agent phù hợp idle và không có thao tác dở chưa rõ kết quả.
3. Ghi ID duy nhất/brief/lease trước send_message_to_thread; kiểm scope không giao nhau.
4. Một parent task active mỗiLead. Steering/bug cùngparent không là nhiệm vụ độc lập chạy chồng; ghi childissue liên kếtparent.
5. Đọc báo cáo/tệp/log/exit/evidence trước nhận. Module accepted không đồng nghĩa toàngameverified.
6. Proposal chưa được giao giữ proposed, không bắt đầu ghi file. Không đánh thức agent chỉ để lặp acknowledgment.
Turn cap: SESSION_RECOVERY.md, compact đúng UUID, kiểm thao tác dở rồi chỉ tiếp phần chưa xong.

## DAG hiện tại — Chú Bảy 0.3.0
~~~mermaid
flowchart TD
  U0["UB-00-COORD"]
  U1["UB-ROOT-ARCHIVE"]
  U2["UB-02-CONTRACT"]
  U3["UB-01-CONTENT"]
  U4["UB-02-GAMEPLAY"]
  U5["UB-03-HOUSE"]
  U6["UB-04-RIG-UI"]
  U7["UB-05-QA"]
  U8["UB-ROOT-AUDIO"]
  U9["UB-ROOT-RELEASE"]
  U10["UB-06-CONTENT-REVIEW"]
  U11["UB-01-IMPROVEMENTS"]
  U12["UB-05-SAVE-PREFIX-AUDIT"]
  U13["UB-02-CONTACT-PROPOSAL"]
  U14["UB-03-CONTACT-FIX"]
  U15["UB-03-ART"]
  U16["UB-04-ART"]
  U17["UB-02-CHARACTER-MODEL"]
  U18["UB-03-MODEL-HOOK"]
  U19["UB-ART-MODEL-01"]
  U20["UB-ART-PROPS-01"]
  U21["UB-ART-POSE-01"]
  U22["UB-01-README-03"]
  U23["UB-02-N3-NAV-DIAG"]
  U24["UB-05-N7-BEAM-REG"]
  U25["UB-04-N7-BEAM-FIX"]
  U1 --> U2
  U1 --> U3
  U2 --> U4
  U2 --> U5
  U2 --> U6
  U1 --> U7
  U1 --> U8
  U3 --> U9
  U4 --> U9
  U5 --> U9
  U6 --> U9
  U7 --> U9
  U8 --> U9
  U3 --> U10
  U10 --> U11
  U3 --> U12
  U2 --> U12
  U2 --> U13
  U13 --> U14
  U14 --> U15
  U2 --> U16
  U14 --> U17
  U17 --> U18
  U14 --> U19
  U14 --> U20
  U14 --> U21
  U17 --> U21
  U3 --> U22
  U1 --> U23
  U2 --> U23
  U2 --> U24
  U16 --> U24
  U24 --> U25
  U2 --> U22
  U8 --> U22
  U2 --> U23
  U1 --> U23
~~~
Content export tương ứng đủ để dựngworld, không buộc chờ toàn bộ docs. ORCH-001 cập nhật quản trị song song, không chặn V2.

## Song song / tích hợp / xung đột
- Song song khi scope rời nhau và đầu vào đủ; một file/một writer. Contract02 xuất trước consumer runtime.
- Chỉ02 sửa src/contracts.ts và V2-CONTRACT.md; exactdelta báo consumer. World render/metadata, gameplay quyết định physics/AI; không double-move enemy.
- Chỉroot package/config/dependencies/Electron/scripts/build-assets/dist/release và chạy build/package. Tests/noEmit/dev được phép theo scope.
- Bản0.1 installer/sourceZIP bất biến; outputmới release/0.2.0, savev2 riêng/settingsgiữ.
- Source freeze cho journey/packaging phải ghi phạm vi/snapshot/owner/điều kiện release. Dừng đúng overlap, phần độc lập tiếp tục.
- Lease mới/handoff chỉ sau Chief kiểm writer cũ hết write dở và writer mới idle, ghi ledger rồi gửi rõ. Đổi tên vai trò không chuyển lease.
- Xung đột nội dung theo canon người dùng; API theo contract published. Chief ghi ruling/lý do/rủi ro nếu sai.
- Write lỗi/timeout: đọc lại tệp trước retry. Stale layout/artifact phải xác định snapshot trước gọi regression. Không sửa hộ owner.

## CI và bằng chứng
Hiện không có Git/remote CI; các gate là local commands có log, không nhận đã có CI server. ORCH-001 không thêm workflow/config/dependency.
- Module gate: tests đúng scope/noEmit cần thiết, báo command+exit/count+source snapshot.
- Integration gate: cùng source dev5174; không dùng previewdist cũ kiểm source mới.
- Cơ chế/scene/cinematic phải có hành động/vật thể/va chạm thật; subtitle/fixture không thay gameplayproof.
- Cinematic world animate khi gameplay tạm dừng, camera riêng giữplayerpose; pause thật đóng băng timeline; reducedmotion giữ thông tin.
- QA gate: actualinput 12canon mới, earnedprofiles/checkpoints, không teleport/dựngsave;3ending/credits/postcredit/loop/retry/reload/branch consequences.
- Release gate: root alone build, freshprofile offline binary đúngversion/city1, installerhash/visualevidence. Sourcejourney khác packagedfulljourney.
- Chỉ rerun khi source đổi/failure/nghi vấn mới. Báo đúng unsigned/cleaninstall chưatest/unplayedbranches/assetproductionlimits.

## Báo cáo
Mốc PROPOSAL / CONTRACT / FIRST_RENDER / STABLE / BLOCKER / HANDOFF.
Báo TaskID,parent,UUID/owner,kết quả thực,files,deps,command+exit,evidence/snapshot,gaps,bàn giao.
Bug có ID/parent/owner/repro/expected/actual/log; gửi Chief để giao sửa đúngscope.
Trao đổi/docs tiếngViệt; gameEnglish; không công khai phát hành hoặc tác động ngoài scope từ quyềnbuildlocal.


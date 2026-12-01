# CAM02-CS6-STATE — PRE37, kiểm toán mã chỉ đọc

## Phần chính xác cần duyệt

Rà soát mối nối giữa trạng thái gameplay/lưu và hình học thật của cầu bến ao, cửa nhà bên ao khi kiếm/chạy/replay CS6. Không sửa mã, tests, nội dung, save, mesh/collider/occluder; không chạy gameplay hoặc sửa camera. Root giao một phiên02 đọc độc lập, trả báo cáo văn bản để00 lưu trong docs/coordination/narrative-campaign/mgl-cam-02/;02 không tự ghi tệp. Đây là chẩn đoán trước đề xuất implementation riêng, chưa cấp quyền đổi hợp đồng.

Worktree duy nhất C:/Users/phamt/.codex/worktrees/b306/game; MAIN STOPWRITE. Freeze8 actual34-freeze8-before-manifest.json SHA256 b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572,71reference/49source.03/05/07 đã FINALSTOPWRITE, QA33 xong đúng1run. Root/QA đã mở ảnh và chấp nhận scopedA2grip/pawl readability; B/C và state còn mở. PRE35 C một angularpose là NONE do path8/9 và forbidden12sample-events, nhánh đã dừng. Audit37 không tìm góc C mới, không dùng dữ liệu này để hạ tiêu chí C.

## Dấu hiệu đã có, cần xác minh call chain

- CS6 hiện có câu báo chốt cầu đã gỡ/lối mở, trong ảnh gameplay33 lá cầu vẫn gập; ghi nhận ảnh không tự xác định state-authority hoặc nguyên nhân code.
- `level06-bridge-lever` định nghĩa interaction trong06-ben-ao.ts, action `use` có thể chỉ đi nhánh cue âm thanh. Cần đọc chính xác main/progression và spec trigger, không kết luận chỉ từ tên.
- DOOR_IDS hiện gồm village-gate,house-front,pond-house-front,pond-house-room; ghost-graphs dùng hai pond IDs. Cần kiểm liệu cả hai có actual DoorRuntime, target, mesh bản lề, collider, occluder và update từ cùng state hay chỉ tồn tại trong graph/save. Root rg hiện thấy createDoor callsites trong world/index.ts và code dùng IDs; chưa coi thiếu chuỗi literal là bằng chứng đủ.

## Cách kiểm toán đã khóa

Đọc docs/README.md, ARCHITECTURE.md, QUALITY-GATES.md, docs/agents/02-gameplay-developer.md, LEASES/TEAM; spec và implementation plan CAM02/CS6 liên quan trong docs/superpowers, không đọc lại toàn repo không cần thiết. Dùng rg toàn src/ma-giau-lac và tests để lập đủ definitions/consumers cho lever,foldbridge,pond-door IDs,WorldContext/RunState/SaveData,progression/clue-pond-brothers và CS6 trigger. Đọc đúng các hàm gọi, không suy semantics từ grep. Đọc contracts.ts/main.ts/core state/save/progression/door-input,world index/doors/level05/06 và tests liên quan; không khởi động app/importworld để đo lại hình học.

Lần theo từng trạng thái: newgame→trước kiếm pond clue→nhận clue/CS6 tự chạy→CS6 finish/Skip→E lever/door→Pause replay→Continue sau load→retry checkpoint. Với mỗi bước, chỉ báo việc code thực làm với RunState/savedata và mesh/collider/occluder/target. Ghi NOTPROVEN nếu không đủ static evidence; không giả screenshot hay function execution. Đặc biệt chỉ ra CÁI GÌ hiện là source-of-truth để cầu hạ/cửa mở; nếu spec không định nghĩa rõ thì nêu mơ hồ thay vì tự thêm persistent bit hoặc trigger.

Đối chiếu bất biến: keyma-giau-lac-save-v1/đúngproduct/version; không nhận save ngoại lai; cửa0°/18°Q/90°E, E hủyQ, Q khi mở bỏ qua; transform/collider/occluder đồng bộ; disposal geometry/material/texture/events đúngownership; offline. Không đổi bất biến, narrative, actorAI hoặc safe-window policy. Không lấy code audit thay mesh physics/visual/Gate.

Kết quả gồm: (1) call-chain bảng references file:line và runtime semantics hiện tại, (2) findings P0/P1/P2 thật với một thao tác cụ thể người chơi gặp, ảnh33 chỉ làm bằng chứng quan sát đã có, (3) tests hiện có/thiếu nhưng không chạy lặp325/48/36 hay browser cũ, (4) lựa chọn sửa nhỏ nhất căn cứ spec, rõ tradeoff và phần chưa biết, (5) mọi API/type/name/save key dự kiến đụng cùng đầy đủ consumers, và (6) thứ tự leases đề xuất hợp đồng02 trước nếu cần→world03 consumers→main/core02→QA05→spatial07/reviewer08. Đây chỉ thứ tự đề xuất để00 soạn PRE implementation; không dispatch bất kỳ writer nào.

Guard actual paths+hash71/49 trước/sau đúng freeze8 và manifest hash; source/tests/config bất ngờ đổi thì dừng báo, không revert. Chỉ commands read-only rg/Get-Content/git diff/hash với exit thật; không npmtest/build/browser/grid/nativegeometry đã làm xong. Trả handoff audit đầy đủ và FINALSTOPWRITE.00 lưu/readback/hash báo cáo trong lease điều phối, ghi ClaudePASS37 trước giao đọc. Mọi phương án implementation phải có PRE mới đúng phạm vi trước sửa; không tự sửa narration để che state bug, không thay đổi SaveData/DOOR_IDS ngay trong audit. Không ảnh gửi Claude, không commit/merge/mainwrite/release. SauPASS tự chạy audit theo phạm vi, không hỏi xác nhận chung.

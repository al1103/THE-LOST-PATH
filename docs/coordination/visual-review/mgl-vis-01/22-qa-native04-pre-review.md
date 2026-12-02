# Review PRE — MGL-QA-NATIVE-04 (chỉ đọc)

**Đúng bản:** proposal SHA `501a7b024a0fb8bd9661db03a49cb5c9f8cdebbcf02e6615a9a934b5aa3bbd66`, patch SHA `fc9553b88c8a6e239bcf3086ea2dce9ab8d85a7b0c016c3430c42fd37dad3e23`.
**Phạm vi review:** đúng ba file (`doors.spec.ts`, `ui.spec.ts`, `native-door-aim.ts` mới); không nhận xét runtime/config/timeout.

## 1. Đúng nguyên nhân kỹ thuật được sửa
Patch khớp chẩn đoán attempt-3: ray tâm màn hình đi xuyên qua khe khi cửa mở 90°, không còn trúng cánh đã xoay sang bên bản lề — đây là sai lệch *giữa test và hình học thật*, không phải lỗi game. Việc thêm `aimAtOpenGateLeaf` để tìm đúng cánh vật lý trước khi đòi `Đóng cửa` là hướng sửa đúng gốc, không phải che giấu bằng sticky-target/proxy. Không có `force`, không `evaluate` đọc/ghi state nội bộ, không mock input.

## 2. Fail-closed đúng yêu cầu
- `aimAtOpenGateLeaf`: nếu không tìm thấy action trong `maxSteps`, `throw` sau khi đã cố `restore()` — không nuốt lỗi, không tuyên bố "đã phục hồi" khi thất bại.
- Nếu `restore()` tự thất bại (mất pointer lock giữa chừng), lỗi đó propagate lên (trong `catch` của hàm, hoặc trong `finally` ở hai spec) — test FAIL, không có nhánh nào coi suite là PASS khi restore hỏng. Đạt đúng tiêu chí "restore thất bại thì FAIL chứ không coi là recovered".
- `maxSteps = Math.min(32, Math.floor((origin.x - 8) / 20))` tính từ biên viewport thật, không hardcode 15/22 đã quan sát — đúng yêu cầu "không hardcode số bước".

## 3. Coverage có phản ánh người chơi thật
- Giữ nguyên toàn bộ chuỗi gốc: W2200 → Q-hold 220ms → E (center, không pre-aim) → earned-save poll → nhả Q → **E tại khe không đóng** (assertion mới, đúng hành vi thật) → tìm cánh thật bằng chuột native có pointer-lock thật → `Đóng cửa` hiện đúng tại cánh → E đóng → earned-save `false` → restore native đảo chiều về tâm → `Mở cửa` hiện lại → E mở lại → wait 400ms → Q+W 1700ms (qua cổng, Q-ignored-khi-mở) → prompt ẩn → save `true`. Không cắt bất kỳ assertion đóng/mở/qua cổng/Q-ignored nào, chỉ chèn thêm bước xác nhận target thật trước khi đóng — **không mất coverage**, ngược lại coverage chặt hơn bản gốc (thêm kiểm tra E-tại-khe là no-op).
- Bài `ui.spec.ts`: giữ nguyên `expectStableFocusThroughFrames` (12 RAF trên cùng node) y hệt byte-for-byte trước Enter; sau Enter chỉ thêm xác nhận save/khe/no-op-E rồi tìm cánh thật để xác nhận action `Đóng cửa` *tồn tại* (không ép đóng, đúng như bài gốc kết thúc ở trạng thái mở) — không tạo yêu cầu UI mới, không đòi focus mới sau action.
- Không có fake target, không whitelist mới, giữ nguyên các timeout/duration quy định (2200/220/400/1700/10000/45000).

## 4. Rủi ro còn lại cần theo dõi ở bước sau (không phải blocker của chính patch này)
1. **Biên độ quét sát giới hạn:** diagnostic tìm thấy cánh đúng ở bước 15/15 (giới hạn tối đa cho phép bởi khoảng cách tới mép viewport), tức gần hết biên cho phép. Đây là rủi ro ổn định giữa các lần chạy/máy khác tốc độ khác nhau — nhưng do bị chặn bởi biên viewport thật (không mở rộng tuỳ tiện), nếu không đủ sẽ **fail đóng**, không tạo false-positive. Cần chính 10 E2E rerun ở SOURCE FREEZE 4 để xác nhận ổn định, như mục 7 proposal đã tự đặt ra — không bỏ qua bước đó.
2. **Giả định mouse-look tuyến tính/đối xứng khi `restore`** (đảo đúng từng bước để yaw trả về tâm) không được xác minh độc lập từ `core/player.ts` (không có trong gói review này). Diagnostic cho kết quả delta tổng bằng 0 và quan sát trả đúng trạng thái "Mở cửa" ở tâm — đủ làm bằng chứng thực nghiệm một lần, nhưng không phải chứng minh toán học. Cần giữ nguyên yêu cầu 10 lượt rerun để tăng độ tin cậy.
3. Diagnostic `diagnostic.mjs` dùng harness riêng ngoài Playwright test runner (import thẳng helper qua Node native TS), **không chạy qua `test-support.ts` fixture `runtimeFaults`**. Đây không phải chứng minh suite thật đã pass — đúng như proposal đã tự nhận ("một diagnostic không phải PASS của suite"). Không được dùng diagnostic này thay cho lượt `test:e2e` thật sau khi apply.

Không điểm nào ở trên là blocker của bản thân patch/proposal — chúng là điều kiện đã được chính proposal §7 đặt ra cho bước freeze4/10-run kế tiếp, và review này xác nhận các điều kiện đó là đủ chặt, không bị bỏ qua ở bất kỳ đâu trong code.

## Kết luận

**OVERALL PASS** cho đúng proposal SHA `501a7b0…` và patch SHA `fc9553b8…` ở trên — trong phạm vi helper + hai bài E2E, fail-closed đúng, không fake target, không hardcode bước quét, không cắt coverage, phản ánh đúng hành vi hình học thật (khe vs cánh) thay vì nới lỏng assertion. Chưa apply được phép theo kết luận này; việc apply, lift freeze 3 và chạy đủ 10 E2E rerun ở freeze 4 độc lập vẫn là điều kiện bắt buộc tiếp theo như proposal §7 đã nêu, không bị thay thế bởi PASS này.

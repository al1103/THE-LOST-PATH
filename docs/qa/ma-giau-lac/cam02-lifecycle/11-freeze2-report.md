# QA05 — MGL-CAM-02, SOURCE FREEZE 2

Ngày 2026-12-01. Worktree `C:/Users/phamt/.codex/worktrees/b306/game`, HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1` + delta PRE06/PRE07 chưa commit. Phạm vi là persistence/session/pointer/focus, không phải campaign, AI-safe-window hoặc Gate.

## Nguồn bằng chứng

Manifest Root `docs/coordination/narrative-campaign/mgl-cam-02/11-freeze2-before-manifest.json`, SHA-256 `ae0ff7341666736b4c3989e671e4a19109c14f913ed53e98cd5a94185852e575`.

67 tệp source/tests/config khớp trước và sau cả ba nhóm kiểm thử và tại bàn giao cuối. Mỗi nhóm có `*-source-before.json`, `*-source-after.json`, `*-result.json`; `11-freeze2-final-source-after.json` là đối chiếu cuối. Không sửa source/test/config trong freeze; chỉ ghi artifact QA. Main checkout vẫn STOPWRITE.

## Kết quả thực tế

| Nhóm | Pass | Fail | Exit | Thời gian |
| --- | ---: | ---: | ---: | --- |
| Lifecycle | 7 | 0 | 0 | 38.9 s |
| UNIT component | 3 | 0 | 0 | 6.6 s |
| Existing first-slice/doors/UI | 6 | 2 | 1 | CLI 43.9 s |

Lượt regression CLI thực tế thu thập 11 ca: 9 pass, 2 fail. Lý do mẫu file `ui.spec.ts` cũng khớp `cutscene-ui.spec.ts`, nên ba component cases đã chạy thêm trong nhóm đó và đều pass. Các con số 6/2 là riêng 8 existing regression cases; không che hai lỗi hoặc đổi assertion. Không chạy lại chỉ để đổi cách đếm.

### Lệnh đã chạy

- `npx playwright test --config playwright.cam02-local.config.ts cutscene-lifecycle.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/11-freeze2-lifecycle-results`
- `npx playwright test --config playwright.cam02-local.config.ts cutscene-ui.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/11-freeze2-component-results`
- `MGL_SKIP_SCREENSHOTS=1; npx playwright test --config playwright.cam02-local.config.ts first-slice.spec.ts doors.spec.ts ui.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/11-freeze2-regression-results`

Log/result có prefix tương ứng `11-freeze2-lifecycle`, `11-freeze2-component`, `11-freeze2-regressions`. CLI nhóm regression Exit1 được giữ nguyên.

## Những hành vi đã tới assertion chính

- CS1 được ghi seen trong save khi phim còn visible; reload giữa phim và Continue không tự lặp CS1.
- Lỗi ghi đúng save key không mở phim, không chiếm movement/canvas input và không retry theo RAF. Deliberate pause-save rearm đúng một claim; storage phục hồi + resume drain pending mà không đi lại zone, không save lần hai lúc skip.
- Save cũ earned còn hợp lệ cho Continue nhưng không cấp durable ack cho claim mới thất bại ở NewGame.
- Pointer lock được release khi movie visible; mouse Skip thật hoạt động. Click canvas thật lấy lại lock và rê chuột sang phải quay phải.
- Earned CS1 replay từ pause ẩn pause controls; skip và natural completion đều trả paused, Resume nhận focus, không frame playing trước Resume, không ghi save/progress hoặc đổi pose. Sau Resume canvas/movement hoạt động.
- Deliberate DOM fault-click hidden Resume/Retry/Menu trong replay không phá ownership, phase/save/write-count giữ nguyên. Đây là kiểm guard được PRE07 cho phép, không gọi hàm nội bộ game để nhảy tiến độ.
- UNIT component cùng-turn cleanup không có active snapshot nay trả focus Resume; ca chuyển playing/menu không bị focus Resume. Đây là fixture thành phần riêng, không phải bằng chứng gameplay hoặc save earned. RED trước sửa được giữ trong `10-qa-red-*`.

## Hai lỗi có sẵn vẫn còn

`doors.spec.ts:22` và `ui.spec.ts:39`: không thấy prompt `Cổng phên tre đầu xóm: Đóng cửa` sau mở bằng E/Enter. Hai lỗi này cũng tái hiện 2/2 trên main sạch HEAD a77d7ff, 63 tệp main + 5 harness/test hash không đổi, theo `baseline-regression-attempt2-result.json` và log cùng prefix. Vì vậy không do delta PRE06/PRE07 mới tạo; chưa sửa nguyên nhân và không coi bộ existing regressions xanh.

## Ảnh gameplay thật và tự review

Đã mở xem cả ba ảnh 1280×800 từ game thật, pipeline/camera/presenter đang chạy của bản frozen. File root được giữ cho Root review; bản archive cố định trong `11-freeze2-captures/`. Hash đầy đủ nằm tại `11-freeze2-images-manifest.json`.

- `01-cs1-durable-while-visible.png`: CS1 visible, letterbox/subtitle/Skip và focus ring rõ; không gameplay HUD hoặc pause panel xuyên overlay. Góc cận xe kéo/cổng sepia tối với viền đen, không dùng ảnh này để xác nhận framing hoặc toàn bộ art.
- `02-paused-replay-visible.png`: replay visible; không pause menu hay các nút Resume/Retry/Menu xuyên vào phim; subtitle và Skip đọc được.
- `03-paused-menu-restored.png`: pause menu đã trở lại và Resume có focus vàng; cinematic bars/subtitle/Skip đã biến mất. **Hạn chế thị giác:** nền cảnh và linework nhìn xuyên panel, chữ phụ/tiêu đề menu tối và tương phản thấp; F9 telemetry toast vẫn đang hiện từ bước đo pose thật. Chưa xác nhận khả năng đọc toàn bộ pause menu đạt. Không sửa CSS hoặc xử lý ảnh để che lỗi.

Ảnh CS1 từ freeze1 đã được bảo toàn tại `freeze1-captures/01-cs1-durable-while-visible.png` với hash gốc `805a91967e325417208299c57f8133534ef7993b77dccd5c881f2099c0f3cef8`; root filename 01 hiện là capture freeze2.

## Bàn giao và giới hạn

QA05 STOPWRITE source/tests/config; tiếp tục chỉ artifact QA nếu điều phối yêu cầu. Kết quả scoped lifecycle/component đã xanh; hai baseline close-prompt failures vẫn tồn tại và menu pause còn hạn chế tương phản trong ảnh. Không có kết luận Gate, fairness, toàn hành trình, framing/campaign hay art toàn game. Root/reviewer độc lập quyết định phạm vi tiếp theo theo hồ sơ và bằng chứng này.

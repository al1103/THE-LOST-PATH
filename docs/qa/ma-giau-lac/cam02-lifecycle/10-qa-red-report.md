# QA05 — PRE07 RED và phân loại baseline cửa/UI

Ngày 2026-12-01. Worktree `b306`, HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1` + delta PRE06. PASS07 do Root xác minh trước khi QA ghi test. Không có kết luận Gate hoặc nghiệm thu toàn hành trình.

## Baseline read-only MAIN

Attempt1 bị lỗi collection do nạp hai instance Playwright giữa main/worktree, zero tests. Giữ nguyên `baseline-regression-attempt1-e2e.log` và `baseline-regression-attempt1-result.json`; không dùng để phân loại sản phẩm.

Sau Root sửa harness dùng worktree test byte-identical (doors/ui/test-support) và chỉ serve MAIN bằng Vite port5198, attempt2 chạy đúng hai ca: Exit1, 2FAIL. Cả hai tái hiện cùng lỗi `Đóng cửa` không xuất hiện tại `doors.spec.ts:22` và `ui.spec.ts:39`.

MAIN sạch trước/sau, HEAD giữ `a77d7ff`; 63 tệp main và 5 tệp harness/test giữ hash trước/sau. Vì vậy hai lỗi close-prompt đã có ở baseline, không do delta PRE06 tạo ra. Đây chỉ là phân loại nguồn gốc của lỗi, không xác định hoặc sửa nguyên nhân của cửa.

Lệnh: `MGL_SKIP_SCREENSHOTS=1; npx playwright test --config playwright.cam02-baseline.config.ts doors.spec.ts ui.spec.ts -g '(opens and closes|keeps the real gate)'`. Bằng chứng `baseline-regression-attempt2-e2e.log`, `baseline-regression-attempt2-result.json`, manifests main/harness/git trước/sau và `baseline-regression-test-comparison.json`.

## Component RED trước khi 04 sửa UI

Thêm `cutscene-ui.spec.ts`: UNIT COMPONENT FIXTURE với `createUI` thật và container riêng. Snapshot/callback fixture mô tả main cleanup kết thúc đồng bộ, không có active snapshot. State này không đi vào game thật hoặc storage; không dùng làm bằng chứng chơi game hoặc tiến độ.

Lệnh: `npx playwright test --config playwright.cam02-local.config.ts cutscene-ui.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/10-qa-red-results`.

Kết quả thật: Exit1, 1FAIL/2PASS, 14.5 giây. Ca paused fail đúng assertion `Synchronous cleanup must return focus from Replay to Resume`: Resume inactive sau callback replay và update paused; ca chuyển playing/menu không focus Resume đều PASS.

53 input hash không đổi trước/sau RED; UI SHA-256 `2b9f56d547a8ac080e7b91b5f6edd94f12db94a64c310caf3eecf7ea80797600`. Root đã nhận RED và có thể mở owner02/04 ghi source theo PASS07. Log `10-qa-red-e2e.log`, kết quả `10-qa-red-result.json`, manifests `10-qa-red-inputs-before.json`/`after.json`, DOM context trong `10-qa-red-results/`.

## Lifecycle test sẵn cho freeze2

Giữ nguyên helper mouse-click skip và mọi assertion cũ. Bổ sung một ca pointer-lock null khi phim visible, mouse skip, click canvas thật lấy lại lock và rê phải quay phải. Bộ lifecycle hiện có 7 ca.

Bổ sung fault injection DOM click lên hidden Resume/Retry/Menu trong paused replay, kiểm phim/phase/save/write-count giữ nguyên. Đây là test guard có chủ đích được PRE07 cho phép; luồng gameplay/cutscene còn lại vẫn real input và earned save.

Chưa chạy lại lifecycle sau ghi các assertion mới; chờ 02/04 STOPWRITE và SOURCE FREEZE 2. Không sửa CSS/config/runtime hoặc existing tests.

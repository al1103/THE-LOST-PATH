# QA05 — MGL-CAM-02 PRE06, SOURCE FREEZE 1

Ngày 2026-12-01. Worktree `C:/Users/phamt/.codex/worktrees/b306/game`, HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1` cộng patch chưa commit. Đây là kết quả kiểm thử có lỗi; không phải Gate hoặc nghiệm thu toàn chiến dịch/hình ảnh.

## Nguồn đã kiểm

Manifest Root: `docs/coordination/narrative-campaign/mgl-cam-02/08-freeze-before-manifest.json`, SHA-256 `ce3a4a9d8363fe1a5e8eac0f8edc52e9996b5776c772f5d1abddbc9e9311cdf2`.

64 tệp src/tests/config trong manifest khớp trước và sau cả hai lượt. Bằng chứng: `lifecycle-source-before.json`, `lifecycle-source-after.json`, `regressions-source-before.json`, `regressions-source-after.json`; hai result JSON đều `sourceStable: true`. QA không sửa source/test/config trong freeze.

## Lệnh và kết quả thật

- `MGL_SKIP_SCREENSHOTS=1; npx playwright test --config playwright.cam02-local.config.ts cutscene-lifecycle.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/lifecycle-results`: Exit 1; 3 pass, 3 timeout; 3.3 phút. Log `lifecycle-e2e.log`, kết quả `lifecycle-result.json`.
- `MGL_SKIP_SCREENSHOTS=1; npx playwright test --config playwright.cam02-local.config.ts first-slice.spec.ts doors.spec.ts ui.spec.ts --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/regression-results`: Exit 1; 6 pass, 2 fail; 45.6 giây. Log `regressions-e2e.log`, kết quả `regressions-result.json`.

### Lifecycle

PASS: CS1 seen đã nằm trong save khi phim còn visible, reload/Continue không lặp; lỗi storage không chiếm input/không retry theo RAF, pause save rearm đúng một claim; storage phục hồi + pause/save/resume drain pending không cần reenter zone, skip không save lần hai.

TIMEOUT: old earned save, pause replay skip, pause replay natural. Cả ba chưa chạm phần chính sau bước skip của fresh CS1. Stack xác nhận `skipToGameplay` dòng 104, thao tác chuột lên skip bị canvas chặn pointer events trong initial pointer lock, rồi phim tự hết và nút hidden. Giữ nguyên mouse-click và assertions theo Root: đây cũng là lỗi nút Bỏ qua đối với người dùng; không đổi test sang Space để xanh. Chờ PRE07 và source freeze mới.

Stack đầy đủ trong `lifecycle-e2e.log`. Error context tại `lifecycle-results/cutscene-lifecycle-an-olde-b2366-edge-a-failed-new-run-claim/error-context.md` và hai thư mục `cutscene-lifecycle-pause-r-b5986-ocus-before-explicit-Resume`, `cutscene-lifecycle-natural-ca834-s-the-canvas-only-on-Resume`.

### Existing regressions

PASS: cả 5 ca first-slice; UI paused Retry bằng Tab/Enter giữ checkpoint earned.

FAIL: `doors.spec.ts:22` và `ui.spec.ts:39` cùng không thấy prompt `Cổng phên tre đầu xóm: Đóng cửa` sau E/Enter mở cổng. Snapshot vẫn là HUD playing, không có cutscene overlay. Assertion đọc save nằm sau assertion lỗi nên lượt này không xác minh trạng thái cửa tại điểm thất bại. Chưa quy kết là lỗi mới do patch hoặc lỗi baseline. Chi tiết trong `regression-results/**/error-context.md`. Không sửa test/source/config.

## Tự xem ảnh gameplay thật

Đã mở `01-cs1-durable-while-visible.png` (1280×800), SHA-256 `805a91967e325417208299c57f8133534ef7993b77dccd5c881f2099c0f3cef8`.

Ảnh từ pipeline game thật: khung CS1 có thanh letterbox, skip ở góc phải trên và focus ring; phụ đề trắng rõ, không cắt chữ, không HUD/pause panel xuyên overlay. Cảnh xe kéo/cổng dùng mảng sepia tối và viền đen. Góc cận xe chiếm phần lớn khung nên ảnh này chỉ xác nhận lớp UI bị tác động, không xác nhận framing hoặc toàn cảnh đạt art. Hai ảnh replay và menu-restored chưa chụp được vì ca bị chặn trước replay; sẽ chụp lại sau sửa sản phẩm và freeze mới.

## Giới hạn

Không kiểm safe gate AI; PRE06 không sửa policy đó. Chưa có kết luận replay natural/skip hoặc old-save claim vì bị lỗi click chặn trước bước kiểm. Không ký Gate. Root đã được báo cả hai lượt và đang điều phối PRE07; QA chờ nguồn mới, giữ nguyên evidence lỗi.

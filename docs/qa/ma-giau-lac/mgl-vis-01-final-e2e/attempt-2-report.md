# QA05 — E2E lần 2 trên SOURCE FREEZE 2

- Ngày: 2026-11-30; thời gian UTC `2026-11-30T08:34:11.954866+00:00` → `2026-11-30T08:35:22.268189+00:00`; thời lượng 70.313 giây (giờ Việt Nam 15:34:11 → 15:35:22).
- Phạm vi authority: **B7 + NAR02A/B baseline, trước 04D/C1**; không phải nghiệm thu toàn game/04D/Gate.
- Kết quả thực tế: **Playwright Exit 1 — 6 passed / 4 failed**.
- Lệnh: `MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-vis-qa.config.ts --workers=1`.
- Dùng Chrome đã cài qua `channel: 'chrome'`, context Playwright riêng; reuse Vite `127.0.0.1:5173`. Không mở browser CLI của điều phối, không khởi tạo Vite mới. Screenshot/trace/video off, `MGL_SKIP_SCREENSHOTS=1`.
- Chỉ ghi bằng chứng QA; không sửa test, runtime hoặc config trong freeze. Lần 1 vẫn được bảo toàn riêng là lỗi thiếu browser trước assertions; không replay hoặc đổi nhãn lần 1.

## Kết quả đủ 10 bài

| Test | Kết quả | Điều đã kiểm / điểm dừng |
| --- | --- | --- |
| doors.spec.ts:3 | FAIL | Sau W2200ms, chờ nút Mở cổng tại dòng14 trong 5000ms nhưng không có element. |
| first-slice.spec.ts:3 | PASS | Menu tiếng Việt, Start, canvas focus và input của bài mở đầu. |
| first-slice.spec.ts:22 | PASS | Save legacy ngoại lai không mở Continue. |
| first-slice.spec.ts:37 — malformed JSON | PASS | JSON hỏng dưới key hiện tại không mở Continue. |
| first-slice.spec.ts:37 — foreign product/current key | PASS | Product ngoại lai dưới key hiện tại không mở Continue. |
| first-slice.spec.ts:44 | FAIL | Sau W2200ms, chờ nút Mở cổng tại dòng50 trong 10000ms nhưng không có element; chưa earn/mở cổng/restore Continue. |
| rendering.spec.ts:3 | PASS | Resize liên tiếp 1280×800 → 960×640 → 1920×1080; dwell 2RAF+200ms, context/pixel samples/canvas bounds. |
| rendering.spec.ts:28 | PASS | F thay đổi độ sáng cảnh thật; input chuột/phím trong bài vẫn usable. |
| ui.spec.ts:24 | FAIL | Chưa có nút Mở cổng tại dòng33 sau W2200ms, timeout10000ms; chưa tới kiểm DOM identity/focus/Enter. |
| ui.spec.ts:42 | FAIL | Chưa có nút Mở cổng tại dòng49 sau W2200ms, timeout10000ms; chưa tới paused Tab/Retry/Enter. |

## Bốn lỗi chung — quan sát thực tế

```text
Error: expect(locator).toBeVisible() failed
Locator: getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })
Expected: visible
Error: element(s) not found
```

Error-context của cả bốn bài vẫn có HUD chơi, objective xem tờ họa đồ trên xe kéo và nút Tạm dừng; không có interaction prompt. Bằng chứng này chưa xác định nguyên nhân là quãng đường/thời lượng native-input, collider, camera/target hay vấn đề khác. Không tự tăng thời gian, hạ assertion hoặc sửa nguồn để làm xanh. Đã gửi lỗi, vị trí và kết quả cho điều phối trước kết thúc freeze.

Trong log không có failure từ fixture runtime/offline (pageerror/console.error/GL-framebuffer/requestfailed/external HTTP). Điều đó không chứng minh bốn hành vi bị chặn đã hoạt động. Cảnh báo Node NO_COLOR/FORCE_COLOR là output CLI, không phải lỗi browser/gameplay và không bị bỏ qua bằng thay test.

## Guard hash trước/sau

- **35/35 tệp authority khớp manifest trước và sau**, 0 mismatch; manifestFilesUnchanged true.
- Toàn bộ inventory `src/ma-giau-lac`, bộ test và config tạm không thay đổi trong khoảng chạy.
- Manifest gốc: `docs/coordination/visual-review/mgl-vis-01/source-freeze-2-manifest.json`.
- Manifest SHA256: `64564489d3d1663002b3acc3a7824b3f1305676743eb774c97b1c9c7fc796ba6`.
- Temp-config SHA256 trước/sau/authority: `5e2ed012a363b6c97e5cc512689da9cd7c30339c50b9ef9d473dd7d2e042e545`.
- Baseline chính: world `0bc7052fd423ed4dc22d6ec750c86d172a1080fa2e162bf31e5b87484379c561`; contracts `e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698`; narrative `086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962`; torch `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`.
- Kết luận chỉ áp dụng phiên nguồn trên trong khoảng chạy; nguồn đổi sau đó cần chạy lại bài bị ảnh hưởng.

## Artifact lần 2

- `attempt-2-playwright.log`: stdout/stderr thực tế và summary 6/4.
- `attempt-2-result.json`: command, range UTC, Exit1 và guards.
- `attempt-2-hashes-before.json`, `attempt-2-hashes-after.json`: SHA256 toàn bộ authority/source/test/config.
- `attempt-2-source-freeze-manifest.json`: snapshot manifest authority.
- `attempt-2-temp-config.ts.txt`: snapshot cấu hình đã dùng (không sửa config).
- `attempt-2-reporter-results/`: 4 error-context và last-run, không có ảnh/trace/video.

**Bàn giao: BLOCKED đối với suite 10/10; điều phối quyết định điều tra/sửa đúng lease sau khi kết thúc freeze.** Chưa chứng minh Q→E/đi qua cổng, earned Continue, stable focused action hoặc paused Retry bằng E2E này. P1 pitch/contact 04D đã biết không được các bài này nghiệm thu; chưa ký Gate hoặc visual PASS.

# MGL-VIS-01 — QA preflight trước SOURCE FREEZE

- Ngày: 2026-11-30.
- Người kiểm tra: QA05 (`visual_qa_finish`); phạm vi chỉ đọc runtime, ghi test/bằng chứng QA theo lease.
- Trạng thái: **READY cho bộ 8 test hiện tại; chưa chạy E2E cuối, chưa ký Gate hoặc visual PASS.**
- Pre-review dùng cho phạm vi resize/runtime: `docs/coordination/visual-review/mgl-vis-01/09-qa-pre-review.md` (PASS).
- Chưa sửa test trong lượt preflight này. Phần focus prompt ổn định và paused Retry đã gửi thiết kế cho điều phối; chỉ viết sau pre-review riêng + ledger.

## Kết quả thực tế

| Lệnh | Exit | Kết quả |
| --- | --- | --- |
| `npm run typecheck` | 0 | Runtime TypeScript sạch tại lúc chạy; đây chưa phải bằng chứng cho source cuối sau freeze. |
| `npx playwright test --config playwright.ma-giau-lac.config.ts --list` | 0 | 8 tests / 3 spec files; chỉ discovery, không mở browser hoặc Vite. |
| `npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --types node tests/e2e/ma-giau-lac/*.ts` | 0 | Bộ test/support biên dịch strict. |
| `curl -Is --max-time 5 http://127.0.0.1:5173/` | 0 | HTTP/1.1 200 OK. |

Lệnh kiểm kiểu test đầu tiên thiếu `--ignoreConfig` trả Exit 1 với TS5112 của TypeScript 7; đã chạy lại bằng lệnh hợp lệ ở bảng trên. Không hạ strict hoặc thay config project.

## Độ phủ hiện có

- Menu tiếng Việt → Start → canvas focus; input bàn phím/chuột thật.
- Save legacy ngoại lai, product ngoại lai dưới key hiện tại và JSON hỏng đều phải khóa Continue.
- Đi W đến cổng thật, mở E, đọc save đã kiếm được; reload và Continue khôi phục cửa mở/checkpoint gate.
- Cổng Q → E, đóng/mở E và đi W qua khi Q giữ ở trạng thái mở.
- Resize 1280×800 → 960×640 → 1920×1080; mỗi lần chờ 2 RAF + 200 ms, kiểm 32 mẫu pixel vùng trung tâm được chiếu đèn, contextLost false, canvas đúng viewport.
- F bật/tắt bằng chênh độ sáng cảnh render thật.
- Fixture tự áp mọi test: pageerror, console.error, GL/framebuffer/context-loss warning, requestfailed và request HTTP(S) ngoài origin dev được phép đều làm test trượt. Blob/data được phép; chỉ whitelist GPU ReadPixels stall và thông báo software-WebGL deprecation đã liệt kê rõ trong code.
- `MGL_SKIP_SCREENSHOTS=1` tắt ảnh chủ động trong suite; điều phối giữ riêng pipeline ảnh gameplay. Bộ test không khẳng định phong cách thị giác từ pixel/test xanh.

## Hash SHA256 bộ test khi preflight

```text
a4266c1598c821e7c5d0047fe64184be2993cbc636c665b7d29bfda9da5dee28  doors.spec.ts
8b63da83ee218a1c4952f67d08dbbf5ddf7d2574c4941ec06e1e29c127acf299  first-slice.spec.ts
2e034f0470639ba803ebf66dd4026c081f94978f228d04044cd6721c08aa8dfd  rendering.spec.ts
1178cfac7e1de8a2ee62cb9bf09431ec452c66650972d63631ddf8b55c0eaf96  test-support.ts
```

## Đầu vào cần cho lần E2E cuối

1. Điều phối xác nhận source fixes đã xong và phát SOURCE FREEZE kèm source hash.
2. Root cung cấp config `/tmp/mgl-vis-qa.config.ts`: import Playwright absolute từ repo, testDir absolute, baseURL `http://127.0.0.1:5173`, workers 1, không `webServer`, screenshot/trace/video `off`; dùng Vite hiện có, không khởi động instance thứ hai.
3. Lệnh đề xuất: `MGL_SKIP_SCREENSHOTS=1 npx playwright test --config /tmp/mgl-vis-qa.config.ts --workers=1`.
4. Nếu source đổi giữa chạy, bằng chứng E2E phải chạy lại cho bản hash mới. Chưa xác nhận death/ghost/progression/endgame hoặc Windows offline file:// ở preflight này.


## Bổ sung QA_UI đã pre-review — READY cho 10 test

- Review: `docs/coordination/visual-review/mgl-vis-01/11-code-and-fixes-pre-review.md`, `PRE_MGL_VIS_QA_UI: PASS có điều kiện`; điều phối đã ghi TASK-LEDGER và giao triển khai trước khi ghi test.
- Tệp mới duy nhất: `tests/e2e/ma-giau-lac/ui.spec.ts`; không sửa runtime, config, support hoặc 3 spec có sẵn.
- Test 1 đi W đến cổng thật, focus nút Mở cửa thật, giữ ElementHandle gốc; sau 2 RAF + 200 ms kiểm node còn connected/focused tại từng RAF trong 12 frame tiếp. Enter phải mở cổng thật, đổi prompt sang Đóng cửa và save `village-gate.open=true`.
- Test 2 đi W đến cổng rồi E mở thật để earn save; Escape tạm dừng, Tab từ Resume sang Retry; kiểm node/focus tương tự 12 RAF, Enter phải về playing/canvas focus và reset cửa đóng; checkpoint/clues/completedLandmarks khớp save đã earn. Test chỉ đọc save, không tự dựng checkpoint hoặc gọi callback nội bộ.
- Không có lệnh chụp ảnh mới; giữ nguyên `MGL_SKIP_SCREENSHOTS=1` của suite. Fixture runtime/offline hiện có tự áp dụng hai test mới.
- Read-back tệp mới đã khớp; kiểm SHA256 của bốn tệp cũ vẫn khớp preflight ban đầu, không phát hiện ghi đè test ngoài kiểm soát.

| Lệnh sau bổ sung | Exit | Kết quả |
| --- | --- | --- |
| `npm run typecheck` | 0 | Typecheck runtime tại lúc chuẩn bị. |
| `npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --types node tests/e2e/ma-giau-lac/*.ts` | 0 | Toàn bộ test/support strict sạch. |
| `npx playwright test --config playwright.ma-giau-lac.config.ts --list` | 0 | **10 tests / 4 spec files**, chỉ discovery; không mở browser/Vite. |
| `git diff --check -- tests/e2e/ma-giau-lac docs/qa/ma-giau-lac` | 0 | Không lỗi whitespace trong diff đã theo dõi; tệp mới đã đọc lại đầy đủ. |

SHA256 tệp UI mới: `a709d2847d9a62ac4e4add6c39c026f64adce5134fa2be2ab14db86a23cd0895`.

**Bàn giao READY_FOR_REVIEW:** bộ 10 test đã chuẩn bị xong, chưa chạy E2E thật và chưa khẳng định hai hành vi mới đã PASS. Chờ source fixes UI cache (04B) và guard Retry (02R) hoàn tất, điều phối SOURCE FREEZE kèm hash và config `/tmp` reuse Vite 5173 trước final run. Không tự ký Gate hoặc visual PASS.

# QA05 — FINAL E2E, lần 1

- Ngày: 2026-11-30; khoảng chạy UTC `07:50:30.728810` → `07:50:35.957005` (giờ Việt Nam 14:50:30 → 14:50:35).
- Trạng thái: **BLOCKED môi trường browser, chưa có kết quả gameplay**. Playwright Exit **1**, báo 10 failed trước khi tạo page vì thiếu browser executable.
- Lệnh thực tế: `MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-vis-qa.config.ts --workers=1`.
- Config giữ nguyên: reuse Vite `127.0.0.1:5173`, không webServer, screenshot/trace/video off. Không sửa runtime/tests/config trong SOURCE FREEZE.

## Lỗi nguyên văn chung cho 10 bài

```text
browserType.launch: Executable doesn't exist at /Users/tuanpa/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell
```

Không coi đây là lỗi gameplay hoặc PASS của bất kỳ assertion nào. Đã báo điều phối chọn sửa môi trường/config do Root sở hữu, chưa tự đổi test để vượt qua lỗi. Các bài bị chặn: doors ×1; first-slice ×5; rendering ×2; ui ×2.

## Chứng cứ nguồn và artifact

- `hashes-before.json` và `hashes-after.json`: **19/19 tệp nguồn khớp manifest**, 0 mismatch, sourceUnchanged/testsUnchanged/configUnchanged đều true.
- `source-freeze-manifest.json`: bản sao manifest áp dụng.
- `playwright.log`: toàn bộ stdout/stderr cùng lỗi browser và tóm tắt 10 failed.
- `result.json`: mã thoát, thời gian UTC và guard hashes.
- `reporter-results/`: error-context.md của từng test và .last-run.json; không có screenshot/trace/video.

Lần chạy này chưa xác nhận menu, input, resize, Q/E/F, Continue hoặc Retry do browser chưa launch. Không ký Gate hoặc visual PASS.

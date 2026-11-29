# MA GIẤU — LẠC · Trạng thái hiện tại (0.1.0)

## Tổng quan

- Sản phẩm duy nhất đang phát triển: **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`).
- `src/ma-giau-lac/` tự chủ hoàn toàn (bao gồm `core/player.ts` và `flashlight/`), không phụ thuộc bất kỳ module ngoài nào trừ `three`.

## Trạng thái các hạng mục

| Hạng mục | Tệp chính | Trạng thái |
| --- | --- | --- |
| Contracts, State & Save | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/core/state.ts` | Đã hoàn tất và có unit test |
| FPS Controller & Đèn pin 3D | `src/ma-giau-lac/core/player.ts`, `src/ma-giau-lac/flashlight/` | Đã chuyển riêng sang `src/ma-giau-lac/` |
| UI, Menu & Audio mở đầu | `src/ma-giau-lac/ui/`, `src/ma-giau-lac/audio/` | Đã hoạt động cho lát cắt mở đầu |
| Cảnh mở đầu & Cửa 3D | `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/world/doors.ts` | Đang triển khai Mốc 2 (tuyến làng & nhà có cửa) |
| Kiểm thử E2E lát cắt đầu | `tests/e2e/ma-giau-lac/first-slice.spec.ts` | Sẵn sàng với `playwright.ma-giau-lac.config.ts` |

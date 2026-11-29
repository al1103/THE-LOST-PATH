# MA GIẤU — LẠC · TEAM & LEASES (0.1.0)

Sản phẩm hiện tại: **MA GIẤU — LẠC** (`vn.magiau.lac`), phiên bản `0.1.0`, chạy ngoại tuyến trên Windows x64.
Đặc tả và kế hoạch: `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md` và `docs/superpowers/plans/2026-11-29-ma-giau-lac.md`.

## Phân vùng sở hữu (Leases)

| Owner | Phạm vi |
| --- | --- |
| 00 Chief | `TEAM.md`, `agents.json`, `docs/coordination/`, `docs/agents/`; không sửa mã nguồn game |
| 01 Narrative / Level Lead | Tuyến màn chơi, manh mối và văn bản tiếng Việt trong game |
| 02 Gameplay Lead | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/core/` |
| 03 Environment Lead | `src/ma-giau-lac/world/` (làng quê, nhà hai phòng, cửa 3D, va chạm, điểm ẩn nấp) |
| 04 Visual / UI Lead | `src/ma-giau-lac/flashlight/`, `src/ma-giau-lac/ui/` |
| 05 QA / Integration Lead | `tests/e2e/ma-giau-lac/`, `docs/qa/ma-giau-lac/`, kiểm thử tích hợp |
| Root | `src/ma-giau-lac/audio/`, `package.json`, `tsconfig.ma-giau-lac.json`, `vitest.ma-giau-lac.config.ts`, `playwright.ma-giau-lac.config.ts`, `index.html`, `electron/`, `scripts/`, `build/`, `dist/`, `release/ma-giau-lac/` |

## Nguyên tắc kỹ thuật

- Một sản phẩm duy nhất trong ứng dụng Windows: **MA GIẤU — LẠC**.
- Toàn bộ tài nguyên chạy cục bộ qua đường dẫn tương đối để hoạt động dưới `file://` trong bản đóng gói Electron.

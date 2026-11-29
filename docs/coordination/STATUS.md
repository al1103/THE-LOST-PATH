# MA GIẤU — LẠC · Bảng Trạng thái Điều phối (`0.1.0`)

## 1. Tổng quan Hệ thống

- **Sản phẩm:** **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`)
- **Kiến trúc đội ngũ:** `00` Chief + 5 Lead nòng cốt (`01`–`05`) + 3 Chuyên gia kiểm soát mới (`06` Offline Audio, `07` Spatial & Fairness Auditor, `08` Independent Milestone Gate Reviewer) + bộ subagent `.claude/agents/mgl-*.md`.
- **Tài liệu nền tảng:** Đã chuẩn hóa sạch tại `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, `docs/agents/00..08.md` và `docs/coordination/HANDOFF-TEMPLATE.md`.

## 2. Trạng thái Kiểm chứng Hiện tại

| Kiểm tra | Lệnh thực thi | Kết quả gần nhất |
| --- | --- | --- |
| Kiểm tra kiểu nghiêm ngặt | `npm run typecheck` | `PASS` (Exit `0`) |
| Kiểm tra hợp đồng UI tiếng Việt & Offline | `node src/ma-giau-lac/ui/check-ui.mjs` | `PASS` (Exit `0`) |
| Unit tests (`state`, `audio`, `doors`, `world`) | `npm test` | `PASS` (`4/4` tệp, `24/24` tests) |
| Build sản phẩm Vite | `npm run build` | `PASS` (`dist/` sạch) |

## 3. Bước Kế tiếp theo DAG (`ORCHESTRATION.md`)

1. Hoàn thiện tích hợp hai cửa nhà bỏ trống (`world/doors.ts` → `world/index.ts` & phím `Q`/`E` trong `main.ts`) thuộc `MGL-03-DOORS`.
2. Triển khai `MGL-04-GHOST` (`core/ghost.ts` + `world/ghost-actor.ts`) và `MGL-05-ROUTE` (`content/route.ts` + `core/progression.ts`).
3. Chạy kiểm toán không gian `07` (`MGL-AUDIT-SPATIAL`) và cổng nghiệm thu `Gate 2` (`05` + `08`).

# Orchestration & DAG — MA GIẤU — LẠC (`0.1.0`)

Tài liệu này quy định luồng điều phối phụ thuộc (DAG) và điểm chặn kiểm định giữa `00 Coordinator`, 5 Lead (`01`–`05`), 3 Specialist (`06`–`08`) và `Root`.

## 1. Sơ đồ Luồng Phụ thuộc & Cổng Kiểm định

```mermaid
flowchart TD
  M1_CODE["Mốc 1: Contracts, State, FPS, Flashlight, UI & Cảnh Cổng Tre (02, 03, 04, 06)"] --> G1["Gate 1: QA E2E + Gate Review Độc lập (05 + 08)"]
  G1 -->|PASS| M2_PARALLEL["Mốc 2: Tuyến 3 Dấu mốc + Nhà 2 Phòng & Cửa 3D + AI Thực thể (01, 02, 03)"]
  M2_PARALLEL --> AUDIT_07["Kiểm toán Không gian, Cửa & Đồ thị Ma (07)"]
  AUDIT_07 -->|CLEARED| G2["Gate 2: E2E Cửa/Chạm trán/Retry + Gate Review (05 + 08)"]
  G2 -->|PASS| M3_PARALLEL["Mốc 3: Miếu Bài vị + Ghép Tên + Âm thanh Đầy đủ & Kết thúc (01, 02, 04, 06)"]
  M3_PARALLEL --> G3["Gate 3: Full Source Playthrough + Audio/Gate Review (06 + 05 + 08)"]
  G3 -->|PASS + SOURCE FREEZE| M4_PACK["Mốc 4: Build & Đóng gói Electron Windows Offline (Root)"]
  M4_PACK --> G4["Gate 4: Forced-Offline file:// Smoke + SHA256 + Final Sign-off (05 + 08 + 00)"]
```

## 2. Quy tắc Thực thi Song song An toàn

- **Nhánh được phép chạy đồng thời (không giao tệp):**
  - `01` soạn `content/` ∥ `02` viết `core/ghost.ts` & `core/progression.ts` ∥ `03` dựng `world/doors.ts` & `world/geometry.ts` ∥ `04` hoàn thiện `ui/` & `flashlight/` ∥ `06` xây dựng `audio/`.
- **Điểm đồng bộ bắt buộc (Sync Barriers):**
  1. Thay đổi `src/ma-giau-lac/contracts.ts` hoặc `src/ma-giau-lac/main.ts` do `02` thực hiện tuần tự, không chạy song song với tích hợp runtime.
  2. `07` chỉ kiểm toán sau khi `03` và `02` đã chốt tọa độ cửa/collider/graph và `npm test` xanh.
  3. `05` chạy E2E nghiệm thu và `08` xuất biên bản cổng mốc trên cùng một trạng thái mã nguồn tĩnh (không ai được ghi đè `src/` giữa lúc đang chạy cổng).

## 3. Tiêu chuẩn Báo cáo & Lưu vết

- Trạng thái tổng thể cập nhật tại `docs/coordination/STATUS.md`.
- Danh sách đầu việc và phụ thuộc cập nhật tại `docs/coordination/TASK-LEDGER.md`.
- Biên bản kiểm toán & review cổng mốc lưu tại `docs/reviews/ma-giau-lac/`.
- Ảnh chụp và kết quả kiểm thử lưu tại `docs/qa/ma-giau-lac/`.

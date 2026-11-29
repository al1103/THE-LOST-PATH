# Task Ledger — MA GIẤU — LẠC (`0.1.0`)

| Task ID | Mốc | Owner | Kiểm định bởi | Mô tả & Tiêu chí hoàn thành | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| `MGL-01-STATE` | Mốc 1 | `02` | `05`, `08` | Contracts, `RunState`, cô lập save `ma-giau-lac-save-v1`, `retryFromCheckpoint` + unit test | — | `Done` |
| `MGL-02-SLICE` | Mốc 1 | `02`, `03`, `04`, `06` | `05`, `08` | Menu/HUD tiếng Việt, cảnh cổng tre + xe máy cũ + bản đồ giấy, FPS `player.ts` & đèn pin 3D `flashlight/` tự chủ | `MGL-01-STATE` | `Done` |
| `MGL-GATE-1` | Gate 1 | `08` | `00` | Review độc lập lát cắt mở đầu, xác nhận `0` lỗi P0/P1 trước khi mở rộng Mốc 2 | `MGL-02-SLICE` | `Ready` |
| `MGL-03-DOORS` | Mốc 2 | `03` | `07`, `05` | Tuyến làng 3 dấu mốc (`well` → `communal-yard` → `pond`) & nhà hai phòng có cửa 3D (`0°`/`18°`/`90°`, collider + occluder thật) | `MGL-02-SLICE` | `In Progress` |
| `MGL-04-GHOST` | Mốc 2 | `02`, `03` | `07`, `05`, `08` | AI thực thể trốn tìm tất định (4 điểm nhìn, frustum `12°`, cảnh báo `≥5 m`/`≥3 s`/`≤1.1 m`, lùi `≤0.8 m/s`) + actor 3D | `MGL-03-DOORS` | `Pending` |
| `MGL-05-ROUTE` | Mốc 2 | `01`, `02`, `03` | `07`, `05` | Dữ liệu `content/route.ts`, `core/progression.ts`, checkpoint tuần tự và Retry bảo toàn manh mối | `MGL-03-DOORS` | `Pending` |
| `MGL-AUDIT-SPATIAL` | Gate 2 | `07` | `00`, `08` | Kiểm toán thông thủy `≥0.90 m`, tiếp xúc mặt đỡ `≤0.01 m`, raycast khe cửa `18°` và đồ thị rút lui của ma | `MGL-04-GHOST`, `MGL-05-ROUTE` | `Pending` |
| `MGL-GATE-2` | Gate 2 | `05`, `08` | `00` | E2E qua cửa/chạm trán/Retry + biên bản Gate 2 `PASS` | `MGL-AUDIT-SPATIAL` | `Pending` |
| `MGL-06-SHRINE` | Mốc 3 | `01`, `02`, `04`, `06` | `06`, `05`, `08` | Miếu bài vị, ghép tên từ manh mối, săn cảnh báo khi chọn sai, âm thanh làng quê offline đầy đủ & kết thúc | `MGL-GATE-2` | `Pending` |
| `MGL-GATE-3` | Gate 3 | `05`, `08` | `00` | Playthrough hoàn chỉnh từ cổng tre tới thoát ra tỉnh lộ + nhánh chết/Retry + biên bản Gate 3 `PASS` | `MGL-06-SHRINE` | `Pending` |
| `MGL-07-RELEASE` | Mốc 4 | `Root`, `05`, `08` | `00` | Source Freeze, đóng gói Electron NSIS `release/ma-giau-lac/0.1.0/`, `verify:win` forced-offline `file://` & SHA256 | `MGL-GATE-3` | `Pending` |

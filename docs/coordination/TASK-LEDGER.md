# Task Ledger — MA GIẤU — LẠC (0.1.0)

| Task ID | Owner | Mô tả | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- | --- |
| MGL-01-STATE | 02 | Contracts, RunState, Save (`ma-giau-lac-save-v1`) và unit test | — | Done |
| MGL-02-SLICE | 02, 03, 04, Root | Menu/HUD tiếng Việt, cảnh cổng tre, xe máy cũ, điều khiển FPS & đèn pin 3D độc lập | MGL-01-STATE | Done |
| MGL-03-DOORS | 03 | Tuyến làng 3 dấu mốc và nhà hai phòng có cửa 3D (`0°`/`18°`/`90°`) | MGL-02-SLICE | In Progress |
| MGL-04-GHOST | 02, 03 | AI thực thể trốn tìm công bằng theo graph điểm ẩn nấp | MGL-03-DOORS | Pending |
| MGL-05-SHRINE | 01, 02, 04, Root | Miếu nhỏ, giải tên bài vị, âm thanh đầy đủ và kết thúc | MGL-04-GHOST | Pending |
| MGL-06-RELEASE | 05, Root | Kiểm thử E2E đầy đủ và đóng gói Windows `release/ma-giau-lac/0.1.0/` | MGL-05-SHRINE | Pending |

# MA GIẤU — LẠC · 0.1.0

Game kinh dị 3D góc nhìn thứ nhất lấy bối cảnh xóm quê Việt Nam đói nghèo cổ xưa **những năm 1900** (nhà tranh mái lá, vách đất bùn trát rơm, liếp cửa tre sờn cũ), dành cho **Windows x64, chơi ngoại tuyến**.

Người chơi vào vai **An** lạc bước bên cổng phên tre đầu xóm cùng chiếc xe kéo gỗ gãy bánh giữa đêm vắng. Dựa theo tờ họa đồ giấy dó ố vàng và những ngọn đèn dầu leo lét dọc lối bùn, An phải lần qua ba dấu mốc trong xóm (**giếng làng → sân đình → bờ ao / nhà tranh bỏ trống**) tới **miếu nhỏ** để tìm lối thoát, đồng thời quan sát và tránh thực thể chơi trốn tìm chỉ di chuyển khi khuất tầm nhìn.

## Lệnh phát triển và kiểm thử

```powershell
npm run dev
npm run typecheck
npm test
npm run test:e2e
npm run build
```

## Đóng gói Windows

```powershell
npm run pack:win
npm run dist:win
```

Bản đóng gói xuất ra `release/ma-giau-lac/0.1.0/` với App ID `vn.magiau.lac`.

## Điều khiển trong game

| Thao tác | Phím / cách dùng |
| --- | --- |
| Đi bộ | `W A S D` hoặc các phím mũi tên |
| Nhìn xung quanh | Nhấp vào cảnh để khóa chuột hoặc giữ chuột kéo |
| Chạy | `Shift` trái |
| Cúi người | `C` hoặc `Ctrl` trái |
| Tương tác | `E` khi đứng gần và nhìn vào vật thể |
| Hé cửa quan sát | Giữ `Q` khi đứng trước cửa đang đóng |
| Bật / tắt đèn pin | `F` |
| Xem lại mục tiêu | `J` |
| Tạm dừng / tiếp tục | `Esc` |

## Tài liệu thiết kế

- Đặc tả thiết kế: [2026-11-29-ma-giau-lac-design.md](docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md)
- Kế hoạch triển khai: [2026-11-29-ma-giau-lac.md](docs/superpowers/plans/2026-11-29-ma-giau-lac.md)

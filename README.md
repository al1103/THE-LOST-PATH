# MA GIẤU — LẠC · 0.1.0

Game kinh dị 3D góc nhìn thứ nhất lấy bối cảnh làng quê Việt Nam xưa (cuối thập niên 1980 – đầu thập niên 1990), dành cho **Windows x64, chơi ngoại tuyến**.

Người chơi vào vai **An** bị hỏng xe máy cạnh cổng tre giữa đêm vắng. Dựa theo tấm bản đồ giấy cũ và những ngọn đèn dầu dọc ngõ, An phải lần qua ba dấu mốc trong làng (**giếng làng → sân đình → bờ ao / nhà bỏ trống**) tới **miếu nhỏ** để tìm lối ra tỉnh lộ, đồng thời quan sát và tránh thực thể chơi trốn tìm chỉ di chuyển khi khuất tầm nhìn.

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

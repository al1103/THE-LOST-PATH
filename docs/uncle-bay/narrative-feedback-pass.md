# Narrative / Quest feedback pass

Phạm vi lượt này chỉ là nội dung Chú Bảy: `src/uncle-bay/content.ts` và tài liệu narrative. Contract/action ID hiện tại được giữ nguyên; không sửa `main`, `core`, world hoặc UI.

## Mục tiêu và nhịp 12 đêm

Mỗi đêm có một việc mở đầu cụ thể, một clue nối sang việc kế tiếp, điều kiện authored và phản hồi ngay sau thao tác. Các bước mở/đóng cửa trước đây chỉ đổi trạng thái nay có subtitle ngắn xác nhận không gian mới; các evidence/voice/effect cũ vẫn giữ nguyên.

`NIGHT_HINTS` trong content là 12 hint ngắn, gắn vào step ID thật và thời điểm 16–24 giây. Hint nói việc kế tiếp hoặc clue đã thấy, không kể đáp án dài. Runtime hiện chưa có trường timed-hint trong `NightStep`/`UISnapshot`, nên export này là nguồn nội dung chờ 02 nối vào lớp hint; không tự tạo một API giả trong core.

| Đêm | Step hint | Mốc | Mạch clue |
| --- | --- | ---: | --- |
| 1 | `ub-n01-clock` | 16s | Đồng hồ → khe cửa → ánh sáng làm lộ sự đổi chỗ |
| 2 | `ub-n02-table` | 18s | Vòng nước → tách sứt → chiếc ghế |
| 3 | `ub-n03-room` | 18s | Ngăn kéo → chìa kho → sổ/pin |
| 4 | `ub-n04-phone` | 18s | Điện thoại → hiên/bếp → radio |
| 5 | `ub-n05-front` | 20s | Mặt trước → mặt sau → trả ảnh/bàn thờ |
| 6 | `ub-n06-kitchen` | 18s | Radio → lối hông → vị trí ngoài sân |
| 7 | `ub-n07-living-on` | 18s | Đèn nhà → đèn pin → dấu điện |
| 8 | `ub-n08-storage` | 18s | Sổ sửa → chén nước → mặt trong chốt |
| 9 | `ub-n09-side` | 18s | Lối hông → dép trẻ → tiếng vọng trong nhà |
| 10 | `ub-n10-photo` | 20s | Ảnh/vị trí → tập ghi → lý do quay vào |
| 11 | `ub-n11-latch` | 20s | Chốt + nhân chứng + vị trí → sự thật |
| 12 | `ub-n12-respect` | 24s | Kính lễ → nước/ảnh → đóng, khóa, tắt đèn |

## N1: tín hiệu, giá và nhánh mở cửa

Khi Chú Bảy gọi, người chơi nghe knock/voice và thấy figure ở khe. Warning authored nói rõ: lần mở đầu chỉ nhận cảnh báo; mở lần hai khi chưa làm rõ sẽ khiến Tú chết và phải thử lại đêm. Nhánh an toàn là giữ cửa đóng, nhìn khe, dùng F để soi, tắt rồi bật lại đèn pin và quay về ghế. Core vẫn sở hữu cơ chế cảnh báo/chết; content chỉ cung cấp thông điệp và giữ IDs/effects tương thích.

Payoff thị giác bắt buộc theo đúng thứ tự:

1. `ub-n01-peek` xác nhận khe cửa.
2. `ub-n01-shine` giữ Chú Bảy ở khe (`ub-saw-outside`).
3. `ub-n01-off` tắt đèn làm figure biến mất.
4. `ub-n01-on` bật lại làm figure chuyển vào ghế.
5. `ub-n01-turn` buộc Tú nhìn thấy vị trí mới trong nhà.

## Kiểm tra bàn giao

- `tests/uncle-bay-content.test.ts`: kiểm `NIGHT_HINTS`, phản hồi từng step, wording nhánh mở cửa và thứ tự payoff N1.
- Chạy targeted: `npx vitest run --config vitest.uncle-bay.config.ts tests/uncle-bay-content.test.ts`.
- Cần 02/00 quyết định điểm tích hợp timed hint (Rules tick → UI subtitle/toast) trước khi gọi hint là runtime-complete. Không được biến hint thành Next card hoặc thêm thoại giải thích dài.

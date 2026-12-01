# PRE19 — Tự xem ảnh CS6 hiện tại (QA05)

Ảnh từ Playwright run2, gameplay thật qua scene/composer/camera/pipeline tại `/?profile=1`, viewport 1280×800. Đã mở và xem cả ba PNG; không gửi ảnh cho Claude, không render riêng hoặc chỉnh ảnh. Đèn pin F thật; torchOn=true ở trước/sau từng ảnh. Camera phim khác camera người chơi ở toàn bộ ba khoảng chụp.

| Cận | Ảnh | Nativeframe trước→sau | SHA256 |
| --- | --- | --- | --- |
| A | `19-cs6-current-a.png` | 7783 → 7791 | `2760d94fed2439754873414dd3ac09c23d0d65f6ee3fc84a60d6a60c6c821c7c` |
| B | `19-cs6-current-b.png` | 8011 → 8020 | `aa4904aa82c69d4b4892f4de00509ac0fbf7cdd5d28fde064ebecdf321645581` |
| C | `19-cs6-current-c.png` | 8224 → 8232 | `5e45ef1ed24b743accb7a789d39f2eda3585860eafc83fec5fc425d1152cdcb0` |

- **A — chưa đạt framing (P1 phần camera):** máy nhìn thấp vào chân trụ và vòng dây trên đất. Tay nắm/chốt ở cao không đọc được; cầu chỉ còn các thanh/ván cắt ngang, chưa đủ nhận biết cả cầu và chốt. Nền rất tối. Không có bằng chứng chốt đã được thao tác; bridge/door state chưa nghiệm thu.
- **B — chưa đạt framing (P1 phần camera):** tường/cột chiếm gần hết hình; chỉ có một phần khung cửa bên phải và vệt ngang trên tường, thiếu toàn cảnh cửa gian ngoài. Cột giữa che thêm nội dung. Mép trái dưới có chi tiết sáng hình giấy mang các vạch đen; chưa định danh object chỉ từ ảnh này, cần đối chiếu trước kết luận lộ vật chứng. Ảnh giữa shot không chứng minh đường camera không xuyên mái/xà; audit07 là bằng chứng riêng.
- **C — đèn nhận biết được, lối miếu chưa nghiệm thu:** đèn dầu rõ ở trung tâm nhưng trụ lớn chiếm dải giữa/phải, che một phần khung nhìn. Hướng/lối sang miếu chưa đọc rõ ở ảnh giữa cận; không ký visual PASS cho C hay fallback.

Có viền mực đen toàn cảnh, mảng cel-shading rời và palette sepia→gần đen. Nhận xét ảnh cụ thể không thay nghiệm thu whole CS6/state/fallback/low-light/campaign/Gate. Test không sửa geometry; ảnh chưa đủ loại trừ mọi chồng lấn/occlusion.

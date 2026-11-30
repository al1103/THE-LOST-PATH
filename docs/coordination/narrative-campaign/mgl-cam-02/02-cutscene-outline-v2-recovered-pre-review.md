# Claude PRE — MGL-CAM-02 v2 (recovered)

CLI Exit 0

Outline SHA256: d47ffbb819b004f15d0ec4e9c1a88191bece8a16db1142550b7879c80ba3141f

# Review độc lập — MGL-CAM-02 v2 (recovered), SHA256 `d47ffbb8...ba3141f`

## 0. Quy tắc chung (0.1–0.4)

Đầy đủ, nhất quán với baseline CAM-01 và các bất biến bắt buộc. Không phát hiện mâu thuẫn với: mission-gated trigger, không early terrain, không mutate clue/cửa/cầu/ma, tách camera trình bày khỏi FPS/AI frustum, dừng sạch mọi đồng hồ gameplay khi giữ input, skip tức thì không giữ phím/không xác nhận lần hai, clear held input hai chiều, Retry/Continue không ép xem lại/không queue từ save cũ, replay không tiến nhiệm vụ. **PASS cho phần này.**

## 1. Ba điểm BLOCKED của v1 — đối chiếu v2

**(1) Viewmodel/vỏ đèn pin khi camera khác góc FPS** — §0.2 đã chốt đúng nguyên tắc: chỉ ẩn hình học viewmodel tay + vỏ đèn pin theo visibility gốc đã snapshot; không ẩn world/ma/vật cản/nguồn sáng/beam thật; không dựng beam giả; khôi phục visibility đúng ở hết/skip/replay/lỗi; cơ chế layer/renderer cụ thể để lại đúng chỗ cho PRE riêng của 02/04. **Đã giải quyết.**

**(2) Proof ảnh primary/fallback** — §0.2 yêu cầu đủ: ảnh từ pipeline thật, source hash, pose vào/ra, trạng thái cửa/cầu, đèn pin bật/tắt, pin yếu, hướng beam; 03/07 kiểm góc xuyên hình học và kiểm cả thiếu sáng thật; cấm chữa thiếu sáng bằng tự bật đèn/đổi pin/dời beam/tăng ambient-studio/chấp nhận khung đen; fallback chỉ cục bộ cùng vai trò, PRE riêng, không dùng fallback chung để che lỗi. **Đã giải quyết.**

**(3) CS6 ba cận độc lập** — Mục CS6 chốt đúng ba cận A (chốt/cầu) / B (dấu nước + cửa gian ngoài nhà ao) / C (đèn dầu/mép lối sang miếu), tường minh cấm dùng một góc nhà→đình/gian trong bị khuất, cấm pan/drone xuyên địa hình; yêu cầu 03/07 đo/kiểm hình học và ánh sáng thật trước build, cả cho track chính lẫn fallback cục bộ từng cận. **Đã giải quyết.**

## 2. CS1–CS8 — kiểm riêng từng mục

- **CS1**: Trigger đúng (mission 1 mở, không ở menu/Retry/Continue). Không tiết lộ vượt mức cho phép (chỉ "có lối vào + dấu hiệu có trẻ"). Pose/skip/replay hợp lệ. Không BLOCKED.
- **CS2**: Rõ ràng xác nhận phim **không** thay thế tutorial nhìn ma, không bật săn dù đã xem/skip. Không lộ chữ giấy dưới gờ giếng. Không BLOCKED.
- **CS3**: Tách rõ cảnh báo săn thật (sự kiện gameplay sau khi trả điều khiển) khỏi không khí phim; bảo toàn thời gian cảnh báo nếu đang có qua phim, không tự tiêu/đặt lại. Không BLOCKED.
- **CS4**: Không tự mở cửa/hoàn thành shortcut; giữ đúng pose dù đi tắt. Không BLOCKED.
- **CS5**: Không đọc tên/giấy thứ ba trước người chơi; không dựng cảnh trẻ chết; giữ nguyên chính sách lớp đọc an toàn của CAM-01. Không BLOCKED.
- **CS6**: Xem mục 1.(3) ở trên — đã đạt yêu cầu then chốt. Dư âm readable-without-audio và không gate nghe/xem/camera để qua bờ miếu — đúng yêu cầu. Không BLOCKED.
- **CS7**: Không giải tên, không hiển thị 3 lựa chọn sớm, không tô nổi đáp án; giao diện chọn tên chỉ mở do tương tác gameplay hợp lệ. Không BLOCKED.
- **CS8**: Chỉ kích sau resolved hợp lệ; không tự đóng vai "đã ra ngoài"; ending vẫn chờ player thật đi qua trigger cổng (camera shot/replay/save-reload không tính). Không có scripted hunt/revenge mới. Không BLOCKED.

## 3. Mục 9–10 (nghiệm thu chung, delta CAM-01)

Thứ tự phụ thuộc giao việc (00→02→01/09→03/07→04→06→02→05/07/08) hợp lý, không giao ghi shared API song song thiếu kiểm soát. Delta với CAM-01 được nêu rõ là đề xuất, không sửa trực tiếp hai spec gốc, giữ đúng phạm vi pre-outline (chưa thoại/shot coordinates/schema/code). Không BLOCKED.

## Ghi chú không chặn (đã đúng chỗ, chỉ nhắc để theo dõi ở PRE sau)

- Cơ chế layer/renderer viewmodel, Q-peek timeout, seen-flags/migration, nhãn phím skip, câu chữ/dư âm CS6, lời giải production cho bến — đều được giao đúng cho 02/04/06/01+09 PRE riêng, không bị lẫn vào outline này. Đây là điểm mạnh, không phải thiếu sót.

## Kết luận

**PASS** cho MGL-CAM-02 v2 (recovered), SHA256 `d47ffbb819b004f15d0ec4e9c1a88191bece8a16db1142550b7879c80ba3141f`, đúng phạm vi: cấp phép cho `01` (và các Lead liên quan theo thứ tự ở Mục 9) tiến hành **viết spec thiết kế chi tiết trung thành với outline này** cho lifecycle chung và CS1–CS8 cùng delta CAM-01. PASS này **không** cấp phép code/scene/audio/copy literal, không thay Gate, QA hay chữ ký nghiệm thu hình ảnh/runtime. Nếu phạm vi, cách làm hoặc tiêu chí thay đổi so với bản đã review (hash trên), phải gửi PRE lại trước khi tiếp tục.

# Claude — pre-review B3 kết cấu nhà

Exit0; chỉ text, không ảnh mới theo yêu cầu người dùng.

## Review độc lập — MGL-VIS-01B3 (nền/tường bên/mái nóc/đà hiên nhà chính)

**Xác nhận chẩn đoán từ mã hiện tại (khớp với mô tả lỗi):**
- `houseCenterZ` thực tế = (2.4 + -4.2)/2 = **-0.9**, nhưng side-wall và plinth đang đặt z=0 → side-wall lệch +0.9 so với tâm thật: hở ở góc tường sau (~0.9m, không phải phủ kín tới backZ=-4.2), đồng thời thừa ra phía trước. Plinth cùng lỗi → không phủ hết đế phía sau (ảnh hưởng chân bàn thờ/đồ nội thất sau).
- Mái: `roofLengthZ=8.15` tâm z=0.18 → cạnh sau mái chỉ tới z≈-3.895, ngắn hơn backZ=-4.2 khoảng 0.3m (chưa phủ tới tường sau), trong khi cạnh trước lại thừa ~1.85m — xác nhận "thò trước, thiếu phủ sau".
- Nóc 4.28 so với đỉnh 2 mái dốc tính ra ≈4.43 (side=-1) và ≈4.38 (side=1, do sagShift+rotation riêng) → hở nối nóc-mái đúng như mô tả, do các giá trị y/angle đang hard-code độc lập thay vì suy ra từ cùng hệ ridge/eave.
- Đà hiên: `house-eave-fascia-timber-front/back` ở y=2.63 (thuộc `house`) và `house-eave-fascia-front` ở y=3.2 cộng purlin y=3.12 (thuộc `porch`) → đúng là 2 tầng cao/thấp rời rạc, không có hệ eaveY thống nhất.

Chẩn đoán khớp thực tế → cách làm (tham số hóa houseCenterZ, floorTop/porchTop, roofOverhang, roofEaveY/ridgeY, slopeLength=hypot(run,rise)) là hướng đúng để giải quyết root cause, không phải vá từng offset.

**Rủi ro/mơ hồ cần tự quyết khi triển khai (không cần hỏi lại user):**
1. Phải tách rõ hai lớp mái: (a) slope base box — phần kết cấu chịu collider/occluder, bắt buộc khớp chính xác với ridge theo công thức mới; (b) rafter/sag lệch trang trí (vết gãy có chủ đích) — không mang collider, không được dùng để tính sai số hở nóc. Nếu lẫn lộn, test "hệ rafter-end không hở >0.01m" sẽ fail sai hoặc che giấu lỗi thật.
2. Overhang đối xứng trước/sau >=0.4m với houseCenterZ=-0.9 và front/back wall giữ nguyên pose — cần tính lại roofLengthZ & tâm mái theo outer-face tường (không phải center tường) để overhang đo đúng từ mặt ngoài tường, tránh sai số ~0.11-0.22m (nửa độ dày tường 0.22).
3. Ngưỡng "không bật collider cho bậc >0.12m" và "cột chôn trong đế <=0.01m là chủ đích" cần được mã hóa thành rule số cụ thể trong test (ví dụ khoảng penetration cho phép [-0.05, 0.01]) để QA/07 không tự đoán — hiện chỉ là mô tả bằng lời.
4. Code altar hiện chưa thấy phần chân/leg cụ thể trong đoạn trích (group altar đang rỗng) — nếu các mesh chân bàn thờ nằm ở phần code khác chưa hiển thị, cần tự kiểm tra lại footprint margin 0.02m sau khi đổi plinth, đừng giả định đã an toàn chỉ vì đoạn trích không có.
5. Cobweb/vine/scorch-scar đã tham số theo houseBackZ/houseFrontZ sẵn (không đổi) nên không cần sửa — nhưng cần double-check chúng không bị penetrate bởi plinth mới sau khi recenter.
6. Giữ frontWallInnerX/doorWidth không đổi → cửa 0.9m/raycast không ảnh hưởng, nhưng vẫn phải chạy regression vì side-wall dịch có thể đổi điểm occluder sample gần góc cửa.

**Thiếu nhưng không chặn (implementer tự bổ sung):** công thức chính xác cho "overlap mỏng cố ý với nóc" chưa có số cụ thể — nên định nghĩa 1 hằng số (ví dụ `ridgeOverlap=0.03–0.05m`) thay vì để ngầm định.

Không có mơ hồ nào buộc phải hỏi user — toàn bộ nằm trong quyền quyết định tham số của agent 03 theo đúng ghi chú nhiệm vụ.

**PRE_REVIEW_MGL_VIS_01B3: PASS**

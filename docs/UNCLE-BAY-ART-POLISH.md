# Art polish — yêu cầu bổ sung của người dùng

Ngày 2026-11-29, người dùng yêu cầu: “các model hình vẽ phải được chăm chuốt tỉ mỉ hơn”. Đây là yêu cầu nâng chất lượng hình ảnh thật trong bản game hiện tại, không chỉ viết nhận xét hoặc đổi ánh sáng để che model. Giữ phong cách low-poly có chủ đích và nhà quê Việt; không đổi sang đồ họa phương Tây hoặc thêm đồ vật ngẫu nhiên.

## Phạm vi thực hiện

- **03 — môi trường và nhân vật:** hoàn tất lỗi tiếp xúc hiện có trước, rồi làm một lượt model hữu hạn cho nhân vật Chú Bảy, bộ bàn ghế/bộ trà, bàn thờ và cửa gỗ. Kiểm tra phần đã có; giữ chi tiết đang tốt, bổ sung chi tiết thật sự còn thiếu. Đầu, thân và tay chân có tỷ lệ nhất quán; tư thế ngồi có hông, đùi, đầu gối, cẳng chân và bàn chân nối liền, đặt lên ghế/sàn hợp lý. Nhân vật không xuyên cột hay lưng ghế. Đồ gốm có độ dày vành, đế, quai/vòi rõ; bộ trà đúng tỷ lệ đồ gia dụng. Đồ gỗ có khung, đố, mép vát hoặc nẹp nhỏ, mối nối và dấu mòn tiết chế. Bàn thờ có bố cục rõ, đồ đặt vững và không giao nhau; không dùng nhiều khối trang trí che lỗi tiếp xúc.
- **04 — viewmodel tay và đèn pin:** được mở lại phạm vi hình ảnh đã chấp nhận để đáp ứng yêu cầu mới. Chăm hình bàn tay, khớp/ngón cái, móng và mép cổ tay áo; tránh ngón tay như que rời hoặc móng như miếng dán lớn. Đèn có hình chuyển tiếp thân–đầu, vòng kim loại, nút nguồn, kính và chóa đọc rõ ở góc gameplay; vết xước/mòn đặt có chủ đích. Giữ tiếp xúc ngón tay với đèn. Giữ nguyên hướng lens, vị trí thấp bên phải, cơ chế pin, F, spotlight, bóng, beam và cơ chế chống xuyên tường đã được kiểm tra.
- **02:** giữ core/contract; hoàn thành đề xuất tiếp xúc chỉ đọc đang có. Chỉ sửa tích hợp khi có lỗi cụ thể và lease từ 00.
- **01/06:** nhận xét tính Việt và cách bố trí theo phạm vi hiện có; không đổi lời thoại/âm thanh/nội dung chuẩn đang đóng băng, không tạo thêm yêu cầu mỹ thuật vô hạn.
- **05:** ưu tiên kiểm các model đã thay đổi, tiếp xúc, LOS/tầm tương tác, đèn pin và tải tài nguyên. Giữ checkpoint chơi thật N3; sau khi 03/04 chốt nguồn thì tiếp tục N3–12. Test component không thay cho tuyến chơi thật.

Chú Bảy cần đọc được như một người hàng xóm lớn tuổi: khuôn mặt có mũi, gò má, tai và nét lông mày/mí mắt tiết chế, tóc điểm bạc; quần áo có cổ, nẹp/cúc hoặc túi hợp lý. Tránh đầu cầu trơn không nét mặt, thân hộp không cổ và bàn tay cầu. Giữ sự đáng sợ bằng tư thế, bóng và hành vi, không thêm máu hoặc khuôn mặt quái vật để thay cho tạo hình.

00 điều phối cùng UUID hiện có, giữ một người ghi mỗi tệp. 03 vẫn là người ghi world; 04 chỉ ghi flashlight/UI của mình. Nếu công cụ 03 hỏng, phải có xác nhận không còn thao tác ghi và chuyển lease rõ ràng trước khi root thực thi patch đã thống nhất. Không làm hai bản world song song. Chưa build cho đến khi có nguồn ổn định. Không đổi entry hoặc audio chỉ vì lượt polish này.

## Tiêu chí hình ảnh và kiểm chứng

1. Các góc nhìn bình thường trong game phải thấy hình khối, vật liệu và chi tiết vừa bổ sung. Không chỉ có ảnh studio sáng đẹp.
2. Mỗi nhóm model có ảnh trước/sau cùng góc hoặc góc tương đương và ghi phạm vi đã đổi. Chấp nhận dưới ánh sáng gameplay, thêm góc sáng trung tính chỉ để kiểm hình học.
3. Không nổi khỏi sàn, không xuyên đồ vật, không ghép chi rời, không sai tỷ lệ bộ trà hoặc có vành gốm đặc kín. Giữ va chạm và target đi cùng model thật.
4. Phong cách nhất quán: gỗ nâu cũ, tường vàng, gạch đỏ, gốm gia dụng và ánh sáng đêm. Chi tiết đủ đọc; tránh hạt nhiễu và vết bẩn phủ đều mọi vật.
5. Không đổi exposure theo phím F hoặc thêm đèn toàn cảnh chỉ để làm viewmodel đẹp. Giữ tâm nhìn thoáng và chuyển động nhẹ, không tăng rung camera.
6. Đồng bộ type/check liên quan, không có lỗi shader hoặc asset. Kiểm lại case sát cửa nếu silhouette/kích thước tay–đèn thay đổi; không lặp toàn bộ các đêm đã chơi chỉ để lấy ảnh.

Lượt polish này bổ sung vào mục tiêu game Windows hiện tại. Không báo game hoàn tất khi mới xong model; vẫn cần kiểm tuyến 12 đêm, gói app offline và bản cài thật.

## Skill đã cài và kiểm nội dung

Root đã cài `threejs-geometry` và `threejs-materials` từ `CloudAI-X/threejs-skills`, pin commit `0e181866f095b5f06d005133876e926515390d95`. Đã đọc nội dung và đối chiếu SHA256 bản cài với bản đã xem; cả hai trùng nhau. Đường dẫn lần lượt là `C:/Users/phamt/.codex/skills/threejs-geometry/SKILL.md` và `C:/Users/phamt/.codex/skills/threejs-materials/SKILL.md`.

03/04 đọc đầy đủ phần hướng dẫn trước khi áp dụng. Ưu tiên profile Lathe/Shape/Extrude/Tube cho hình có chủ đích, normal/UV đúng, dùng chung tài nguyên và vật liệu có roughness/metalness hợp lý. Skill là tài liệu tham khảo; kiểm API bằng phiên bản Three.js đang cài. Giữ renderer WebGL hiện tại, không chuyển WebGPU hoặc thay điều khiển/ánh sáng vì ví dụ mẫu trong skill. Cài skill không có nghĩa là lượt sửa model đã hoàn tất.

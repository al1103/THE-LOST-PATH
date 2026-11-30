# Claude PRE — MGL-CAM-02 v1

CLI Exit 0

# Review PRE — MGL-CAM-02 v1 (SHA aa2c07a4…)

## Kết luận tổng quan
Review này **không cấp PASS toàn bộ**. Kết luận theo từng phần như yêu cầu. PASS ở bất kỳ mục nào **chỉ** cấp phép viết spec thiết kế trung thành outline (không code/scene/audio/copy literal), và vẫn phải qua `02/03/04/06` PRE riêng, QA `05`, kiểm toán `07`, Gate `08` trước triển khai thật.

---

## CAM02.0 — Lifecycle chung (§0.1–0.4)

**§0.1 (trigger/thông tin), §0.3 (pause/skip), §0.4 (retry/save/replay): PASS.**
Ba mục này tự giới hạn đúng phạm vi outline: nêu yêu cầu kết quả (không mở nhiệm vụ sau, dừng mọi clock, skip tức thì, không auto-queue từ save cũ...) và **tường minh đẩy phần cơ chế/field/API xuống `02` PRE riêng**, không tự chốt implementation. Đây là cách làm đúng cho một outline — không bị coi là thiếu vì chưa có schema.

**§0.2 (camera/pose/thế giới): BLOCKED một điểm cụ thể — thiếu nguyên tắc viewmodel/đèn pin FPS khi camera trình bày khác góc FPS.**
Toàn bộ 8 CS đều mô tả camera pan/dịch chuyển qua nhiều vật thể (không phải góc nhìn thứ nhất của An), nghĩa là viewmodel tay/đèn pin FPS hiện có trong gameplay chắc chắn không khớp các góc này. Outline không có một dòng nào quyết định: viewmodel có được ẩn trong lúc camera trình bày hay không, và nếu ẩn thì ẩn bằng cơ chế nào mà không phải là "ẩn world/ma/lights để che sai" (đúng như rủi ro (b) đã nêu). Đây là câu hỏi mức dàn ý (quyết định có/không, không phải field/API), nên cần outline bổ sung một dòng nguyên tắc trước khi bất kỳ CS nào được soạn thiết kế chi tiết về shot, vì nó ảnh hưởng đồng loạt cả 8 cảnh.
→ Yêu cầu sửa: thêm vào §0.2 một câu kiểu "Khi camera trình bày khác pose FPS, viewmodel tay/đèn pin được giữ ẩn nhất quán theo quy ước trình bày thống nhất ở PRE runtime của `02/04`; không tự vẽ tay/beam trôi nổi trước ống kính khác, không dùng việc ẩn world/ma/nguồn sáng thật để che hình ảnh sai."

**§0.2 — rủi ro (a) ánh sáng theo trạng thái đèn pin thật: PASS có điều kiện, cần siết lại diện áp dụng.**
Outline đã có câu đúng hướng ("không tự bật/tắt đèn pin... không dựng ánh sáng studio khác game") và có cơ chế shot dự phòng khi hình học không hợp lệ, nhưng cơ chế dự phòng đó hiện chỉ neo vào lý do **che khuất hình học** ("Nếu vị trí/thế giới thực tế làm góc dự kiến không hợp lệ"), chưa neo rõ vào lý do **thiếu sáng vì đèn pin đang tắt/pin yếu/chiếu hướng khác tại thời điểm trigger**. CS1 và CS5 có nhắc "không bật đèn pin hộ" nhưng CS2/3/4/6/7/8 thì không, dù cùng rủi ro. Yêu cầu bổ sung: mở rộng điều kiện shot dự phòng ở §0.2 để áp dụng tường minh cho cả trường hợp ánh sáng thật không đủ (không chỉ hình học), và nêu rõ đây phải được `03/07` kiểm bằng ảnh thật theo từng shot, không chỉ ở CS1/CS5.

**§0.1 — rủi ro (c) trạng thái ban đầu (Q/cảnh báo/đọc/pause/save cũ): PASS.**
Outline đúng mức: không tự giải quyết, giao hẳn cho `02` PRE ("Cách chuyển quyền trình bày... phải do 02/04 PRE riêng"), không tự mute/resume ngầm. Đủ rõ để không bị triển khai ẩu trước khi có hợp đồng.

---

## CS1 — Cổng: **PASS**
Nhịp, props, ranh giới tiết lộ, pose vào/ra đều khớp quy tắc chung và CAM-01 §3. Không có mâu thuẫn.

## CS2 — Giếng: **PASS**
Tách rõ "xem/skip phim" khỏi "cơ hội tutorial" đúng yêu cầu CAM-01 §4 (tutorial vẫn phải xảy ra riêng trên tuyến tiếp cận). Không gate nonlethal của màn 2.

## CS3 — Sân đình: **PASS**
Giữ đúng đồng hồ cảnh báo 5 m/3 giây qua phim, không dùng thời lượng phim thay cảnh báo thật. Khớp CAM-01 §5.

## CS4 — Ngõ sau đình: **PASS**
Không tự mở cửa/chốt, giữ đúng "không đưa lời giải trọn tuyến". Khớp CAM-01 §6.

## CS5 — Nhà bên ao: **PASS, có điều kiện đã nêu ở §0.2(a) phải áp dụng ở đây.**
Nội dung đúng: không đọc hộ giấy ba, có phương án "ngoài hiên" khi không chụp được nội thất hợp lệ. Nhưng y hệt rủi ro (a) — ánh sáng "ánh gian ngoài/mép cửa tối" phải được xác nhận có đủ sáng bằng đèn pin/đèn dầu thật tại đúng vị trí trigger, không giả định. Đây là điều kiện đi kèm PASS, không phải lý do BLOCKED riêng phần này vì outline đã tự nêu phương án dự phòng.

## CS6 — Bến: **BLOCKED một phần — góc camera "nhà → đình/gian trong khuất" chưa đủ căn cứ hình học để khẳng định khả thi.**
Đây là cảnh rủi ro cao nhất: 18–20 giây, đòi hỏi một góc liên hệ không gian (nhà ao thấy được hướng đình và gian trong khuất) mà bản thân outline cũng thừa nhận có thể không hợp lệ ("Nếu hình học không hỗ trợ góc liên hệ, chặn nghiệm thu shot đó"). Nội dung tường thuật (dư âm, sự thật cũ, không thêm thủ phạm...) đã đủ rõ ràng để `01` soạn literal sau khi `03/07` xác nhận góc — nhưng **phần dàn cảnh/camera của riêng CS6 chưa đủ căn cứ để coi là an toàn triển khai** cho đến khi có xác nhận hình học thực tế (ảnh/đo đạc), vì nếu góc không tồn tại, cả nhịp 18–20s phải viết lại từ đầu bằng một cấu trúc khác.
→ Yêu cầu: `03/07` đo/chụp thử góc liên hệ nhà→đình trên world hiện tại **trước khi** `01` viết chi tiết CS6; nếu không khả thi, CS6 phải quay lại outline để đổi cấu trúc shot (không chỉ đổi "shot dự phòng" generic).
Phần nội dung tường thuật của CS6 (sự thật cũ, không thêm chi tiết mới, có kênh xem lại, không gate nghe/xem) thì **PASS**.

## CS7 — Miếu: **PASS**
Không giải hộ tên, không montage đáp án, readiness tách biệt khỏi phim. Khớp CAM-01 §9.

## CS8 — Lối ra: **PASS**
Đúng nguyên tắc "ending chỉ xảy ra khi player thật vượt cổng", camera không được dùng để kích trigger thoát.

---

## Delta so với CAM-01: **PASS**
Mục 10 của outline không sửa spec truyện/campaign nền, chỉ mở rộng chính sách an toàn pause sang toàn bộ cutscene và giao đúng phần phụ thuộc mới (schema/seen-flags/migration) cho `02` PRE riêng — không tự chốt field. Không phát hiện xung đột với baseline CAM-01.

---

## Tóm tắt hành động cần trước khi `01` soạn chi tiết
1. Bổ sung một dòng nguyên tắc viewmodel/đèn pin FPS vào §0.2 (áp dụng toàn bộ 8 CS) — **bắt buộc trước khi soạn bất kỳ CS nào**, vì đây là quyết định mức dàn ý, không phải field kỹ thuật.
2. Mở rộng điều kiện "shot dự phòng" ở §0.2 để tường minh bao gồm cả thiếu sáng thật (không chỉ che khuất hình học), áp dụng cho mọi CS chứ không chỉ CS1/CS5.
3. `03/07` xác nhận bằng đo đạc/ảnh thật khả thi của góc "nhà → đình/gian trong khuất" trong CS6 trước khi `01` viết chi tiết nhịp đó; nếu bất khả thi, CS6 phải được PRE lại cấu trúc shot.

Sau khi 3 điểm trên được bổ sung/giải quyết, phần còn lại của outline đủ điều kiện để chuyển `01` soạn thiết kế chi tiết trung thành dàn ý này, không code/scene/audio/copy literal.

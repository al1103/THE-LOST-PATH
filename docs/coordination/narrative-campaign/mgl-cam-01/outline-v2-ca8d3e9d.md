# MGL-CAM-01 v2 — Dàn ý chiến dịch tám màn liên thông

`09` đã chốt **`READY_FOR_CLAUDE` cho `MGL-CAM-01 v2`**, đóng C1–C3 ở vòng 2. Dưới đây là dàn ý sạch để Root gửi PRE. Chưa viết spec chi tiết hoặc sửa runtime.

Campaign gồm **tám khu liên thông**, mỗi khu có nhiệm vụ chủ đạo, phát hiện và điều kiện hoàn tất riêng. Giữ Cò = Trần Văn Lâm, em Văn Lộc, đêm nước lên, ba giấy và câu đố tên cũ. Họa đồ không trở thành vật chứng thứ tư.

1. **Cổng tre — bước vào xóm**

   Hướng dẫn theo từng vị trí: đi/nhìn bên xe; bật đèn khi tới đoạn tối; tương tác khi nhìn vào họa đồ hoặc cổng. Mỗi lúc chỉ có một hướng dẫn. Họa đồ chỉ giếng; tiếng đếm tạo tò mò, chưa hé tên hoặc tai nạn.

   **Hoàn tất → khu sau:** qua cổng thật bằng đường hợp lệ thì mở nhiệm vụ giếng. Họa đồ và thao tác F không thành khóa bắt buộc nếu người chơi đã tìm được đường. Có thể quay lại xe. Không săn gây chết.

2. **Giếng — người đang trốn**

   Tìm giấy thứ nhất: Cò là em út. Gặp bóng trẻ trong tutorial quan sát bằng hình ảnh và chữ, không phụ thuộc tiếng. Người chơi có cơ hội thấy nhìn thẳng ngăn bước tiến rồi khiến thực thể lùi đúng luật; không cần làm đúng ngay hoặc chờ hết thoại.

   **Hoàn tất → khu sau:** đã nhận giấy, đã được cung cấp hướng dẫn nonlethal và tới ranh giới sân đình thì hoàn tất màn 2, mở nhiệm vụ màn 3. `CPwell` chỉ lưu giấy, **không tự bật săn gây chết**. Đi sang sân đình quá sớm vẫn nonlethal và quay lại được. Toàn giai đoạn màn 2 không gây chết. Câu hỏi còn mở: vì sao đứa trẻ vẫn chờ người tìm?

3. **Sân đình — một nhà còn thiếu người**

   Tìm giấy thứ hai dưới hiên: Cò thuộc nhà họ Trần bên ao. Sân nhỏ có hai vòng nối lại để người mới đọc đường lùi. Lượt săn gây chết đầu tiên chỉ đủ điều kiện sau khi hoàn tất màn 2, đã có cơ hội nhận hướng dẫn và bước vào màn 3; không kích chỉ vì có giấy giếng. Lần đầu dùng một hướng tiếp cận dễ nhận biết.

   **Hoàn tất → khu sau:** nhận giấy đình, không còn lượt săn đang hoạt động và qua cửa/lối sau đình thật thì mở nhiệm vụ ngõ sau đình. Cửa mở bằng E bình thường. Đi qua sớm chỉ là khám phá trước, không nhảy tiến trình hoặc nhận giấy nhà ao; lối quay lại đình/giếng vẫn còn. Hạt tò mò: nhà họ Lê đủ người, còn đứa thiếu của nhà họ Trần ở đâu?

4. **Ngõ sau đình — đọc những lối bị che khuất**

   Đường thẳng tới nhà ao bị tường sập chặn thật. Người chơi tìm tuyến qua hai sân/nhà bỏ hoang, đối chiếu họa đồ, hướng bờ ao và dùng khe cửa để chọn đường. Dấu nước cao trên cột bắt đầu gợi biến cố. Không thêm giấy tên hoặc nhiệm vụ kiếm khóa.

   **Hoàn tất → khu sau:** sau màn 3, tới hiên nhà ao bằng bất kỳ tuyến hợp lệ nào thì mở nhiệm vụ nhà ao. Không bắt giữ Q hoặc bấm chốt nếu đã tìm được đường khác. Đường tắt mở từ phía tới chỉ giúp quay lại đình thuận tiện. Checkpoint đề xuất ở hiên có đường rút. Độ khó tăng bằng tìm đường và quyết định góc quan sát.

5. **Nhà bên ao — lời dặn người anh**

   Khám phá gian ngoài có bàn thờ rồi gian trong với phản và giấy thứ ba. Giữ nguyên lời dặn Văn Lộc trông em Văn Lâm. Người chơi có đủ dữ kiện tự ghép tên; UI không chọn hộ. Dấu nước và giấy xác nhận đêm nước lên. Đọc chủ động không được khiến người chơi chết vì bị khóa điều khiển.

   **Hoàn tất → khu sau:** nhận giấy ao, không còn săn đang hoạt động và ra cửa hậu tới bến thì mở nhiệm vụ bến ao. Cửa hậu vẫn mở bằng E; tới bến sớm không kích phần tiết lộ hoặc checkpoint tương lai và còn quay vào nhà được. Nếu đã đứng đúng ranh giới khi điều kiện vừa đủ, ghi nhận ngay, không bắt đi qua lại.

   Câu móc được sửa: **người lớn đã tưởng hai anh em đi đâu, trong khi Cò vẫn trốn và chờ?** Không hứa một tuyến điều tra thủ phạm mới.

6. **Bến ao — căn nhà bị bỏ lại sau lưng**

   Miếu nằm ở bờ bên kia, tuyến thẳng đã hỏng. Người chơi quan sát bờ cao, phần cầu còn đứng và đường rút; hạ nhịp cầu gỗ gập bằng chốt có sẵn tại bến, không đi tìm phụ tùng hoặc vượt QTE.

   Bến đem lại phát hiện riêng: góc nhìn ngược nối nhà ao với hướng đình nhưng cho thấy gian trong khuất phía sau. Một dư âm/hồi ức vô danh ngắn, có chữ khi tắt tiếng, xác nhận đúng sự thật nền: người lớn lo đưa người ra đình và tưởng hai anh em đã đi cùng. Chưa viết câu thoại cụ thể ở bước outline.

   Người chơi hiểu đây là một lần bỏ sót giữa cảnh chạy nước; Cò vẫn chờ trong vai đứa trốn. Gọi tên ở miếu vì thế trở thành hành động **tìm thấy em**, vượt khỏi việc nhập một mật mã. Không thêm thủ phạm, giấy tên, clue ID, tên đầy đủ hoặc cảnh chết.

   **Hoàn tất → khu sau:** sau màn 5, qua một tuyến hợp lệ tới bờ miếu thì mở nhiệm vụ miếu. Phát hiện xuất hiện trên tuyến và xem lại được, không khóa bằng nghe/chờ. Nếu đã tìm được đường vòng hợp lệ, ghi nhận tương đương, không ép hạ cầu thừa. Cầu/lối lui không đóng sau lưng.

7. **Miếu — gọi tên đứa đang trốn**

   Đỉnh suy luận: xem lại ba giấy và chọn tên theo câu đố cũ. Kiểm readiness giống nhau trước khi so đáp án của cả ba tên. Chưa sẵn sàng thì còn đóng bảng, điều khiển, lùi ra và thử lại. Sai dẫn tới săn chuẩn; chỉ mở lựa chọn lại sau khi hệ thống xác nhận đã thoát hoặc qua Retry.

   **Hoàn tất → khu sau:** gọi đúng tên thì tiếng đếm dứt, cổng thoát mở thật và nhiệm vụ lối ra xuất hiện. Lưu trạng thái đã giải đúng; không yêu cầu vật phẩm, đáp án hoặc nhiệm vụ mới. Chưa chuyển ending. Đường rút gồm sân miếu và tuyến cầu.

8. **Lối ra — đi nốt con đường đã mở**

   Dùng những mốc đã học để định hướng tới cổng thoát qua phần đường cuối. Không thêm khóa hoặc câu đố đáp án. Ma không săn trả đũa sau khi cuộc chơi đã kết thúc; đây là nhịp giải tỏa sau đỉnh màn 7.

   **Hoàn tất:** đã giải đúng và vượt trigger cổng thật mới phát câu đáp cuối rồi ending. Chưa qua cổng vẫn quay lại được; Continue/Retry dùng checkpoint đã giải ở màn 7.

Quy tắc chung đã chốt với `09`:

- **Mở nhiệm vụ chính khác với đi vào địa hình.** Khám phá sớm được phép ở nơi cửa/đường đã đi được, nhưng không cấp giấy, toàn văn tương lai hoặc checkpoint sau. Mục tiêu hiện tại và đường quay lại phải rõ; không đổi độ rõ giấy hoặc dựng rào ảo.
- Đi tắt hợp lệ tới đích được công nhận tương đương; không ép quay lại làm thao tác đã vô nghĩa.
- Tám đơn vị tiến trình/checkpoint là phần mở rộng cần `02` review schema, save, Retry và migration riêng. Không nhồi vào ba `LandmarkId`; giữ khóa `ma-giau-lac-save-v1`.
- Giữ mọi ngưỡng ma/cửa, offline và dispose. Art giữ bê tông mốc, đế đá loe, mái xà lộ, viền mực, cel-shading, sepia → đen.
- Dư âm bến là **cách trình bày mới của sự thật cũ**, cần review triển khai cảnh/âm thanh riêng; không coi outline đã có gameplay.
- Khoảng **40–60 phút** chỉ là mục tiêu thăm dò chờ playtest, không kéo dài bằng chờ đợi.

Hash baseline và `02B` đã kiểm lại, không đổi. Chưa có Claude PRE PASS cho outline hoặc chữ ký Gate; bước tiếp theo là Root gửi đúng `v2` này cùng biên bản `09` sang Claude.

## Delta C1–C3 đã chốt ở vòng 2

- **C1:** Chia onboarding màn 1 theo từng vị trí; giữ toàn bộ màn 2 nonlethal. `CPwell` không tự kích săn gây chết. Chỉ sau hoàn tất màn 2, được cung cấp cơ hội nhận hướng dẫn bằng chữ/hình và bước vào sân đình màn 3 mới đủ điều kiện mở săn gây chết; không bắt nghe/chờ hoặc làm đúng tutorial.
- **C2:** Đổi câu móc cuối màn 5 thành người lớn đã tưởng hai anh em đi đâu. Bến ao cung cấp góc nhìn nhà → đình và dư âm có chữ, xác nhận lần bỏ sót khi chạy nước từ sự thật cũ. Không thêm thủ phạm, vật chứng tên thứ tư hoặc lời thoại cụ thể trước PRE; phần trình bày cảnh/âm thanh cần review riêng.
- **C3:** Chốt điều kiện hoàn tất → ranh giới cho cả tám màn; phân biệt mở nhiệm vụ chính với quyền đi vào địa hình. Tới sớm không cấp giấy/chữ/checkpoint tương lai và còn quay lại được. Đi tắt hợp lệ được ghi nhận tương đương; đủ điều kiện ngay tại ranh giới thì ghi ngay, không ép đi qua lại hoặc làm thao tác thừa.

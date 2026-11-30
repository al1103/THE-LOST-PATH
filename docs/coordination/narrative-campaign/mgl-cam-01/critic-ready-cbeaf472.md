# Phản biện 01 ↔ 09 — MGL-CAM-01

- **Người phản biện:** `09`, UUID vai trò `01a22810-4b16-7a04-9c14-9d70e5040009`.
- **Ngày:** 2026-11-30. Chủ đề: mở rộng tuyến truyện thành 8 khu/màn liên thông, tăng khám phá và độ khó, mở đầu dễ tiếp cận.
- **Phạm vi:** Dàn ý `MGL-CAM-01` do `01` gửi trực tiếp qua thông điệp điều phối. Chưa có spec chi tiết hoặc runtime chiến dịch để nghiệm thu. Chỉ ghi biên bản này theo lease `09`; không sửa spec, source hay tài liệu điều phối.
- **Nền đã đối chiếu:** `AGENTS.md`, hồ sơ `09`, `LEASES.json`, `ARCHITECTURE.md`, `QUALITY-GATES.md`; truyện nền `2026-11-30-ma-giau-lac-narrative.md` SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6` và biên bản `narrative-debate-mgl-nar-01.md`. Bản nền được kiểm hash thực tế, chưa đổi bởi vòng này.
- **Giới hạn quy trình:** Tối đa 2 vòng `01 ↔ 09`; `READY_FOR_CLAUDE` chỉ cho phép chuyển dàn ý đúng phiên bản sang review độc lập, không thay Claude `PASS`, QA, hình ảnh, âm thanh, kiểm toán hình học hoặc chữ ký Gate.

## Vòng 1 — CHALLENGE

**Đầu vào:** Outline `MGL-CAM-01 v1` trong thông điệp của `01`, chưa ghi thành tệp spec. Chuỗi khu được đề xuất:

1. Cổng tre: di chuyển/nhìn, đèn pin, tương tác họa đồ và mở cổng.
2. Giếng: giấy Cò/em út và tutorial quan sát ma không gây chết.
3. Sân đình: giấy họ Trần/nhà ao và lượt săn đầu với đường lùi dễ đọc.
4. Ngõ sau đình: tìm tuyến vòng qua hai sân/nhà, tập hé cửa, mở lối tắt.
5. Nhà bên ao: hai gian, giấy Văn Lộc/Văn Lâm, dấu nước và đủ dữ kiện tên.
6. Bến ao/cầu gỗ: đọc địa hình, thao tác chốt tại chỗ hạ cầu, qua bờ miếu.
7. Miếu: ghép tên, kiểm sẵn sàng đồng nhất, sai thì săn chuẩn, đúng mở cổng.
8. Lối ra: định hướng rồi đi qua cổng thật; giải tỏa, không săn trả đũa hoặc thêm đáp án.

### Những điểm đã có cơ sở

- Giữ xương sống Cò = Trần Văn Lâm, em Văn Lộc, trận nước dâng và ba giấy; không thêm chìa khóa, kho đồ, vật hiến tế hoặc vật chứng tên thứ tư.
- Hai khu mới có hành động dự kiến ngoài đọc giấy: định hướng/đọc khe cửa và thao tác kết cấu mở đường. Không mô tả 8 lần lặp lại cùng một việc lấy khóa.
- Giếng được nêu là không gây chết; độ khó dự kiến tăng bằng bố cục, suy luận và chọn đường. Các hằng số quan sát, cảnh báo, bắt giữ và cửa được giữ nguyên trong dàn ý.
- Màn miếu giữ phép kiểm sẵn sàng áp dụng giống nhau trước so đáp án; trả lời đúng không đòi nhiệm vụ mới. Lối ra là nhịp hạ căng thẳng hợp lý sau đỉnh miếu.
- Tác giả nói rõ checkpoint/save mở rộng phải qua `02` và review tương thích; không ép 8 màn vào ba `LandmarkId` cũ. Giữ khóa save, offline, dispose và hướng bê tông mốc/toon hiện hành.
- Mục tiêu thời lượng chỉ là giả thuyết cần playtest. Không có đo thời lượng, ảnh gameplay hoặc bằng chứng runtime cho dàn ý này.

### C1 — CHALLENGE: ranh giới tutorial và săn chết phải là một điều kiện rõ

**Vị trí:** màn 1–3. Màn 2 nói toàn màn không gây chết nhưng cấp `CPwell` ngay khi nhận giấy; màn 3 lại mô tả săn đầu sau `CPwell`. Nếu hai câu được triển khai riêng, nhận giấy có thể bật nguy hiểm ngay khi người mới còn ở giếng hoặc chưa nhận được hướng dẫn quan sát.

**Tiêu chí đóng ở mức dàn ý:** Chốt săn gây chết chỉ được mở khi đã chuyển sang màn 3 và đã có cơ hội nhận hướng dẫn cần thiết; chỉ nhận giấy/đạt `CPwell` không đủ. Toàn màn 2 giữ nonlethal, kể cả tutorial chưa làm đúng hoặc người chơi đi nhanh; không buộc đứng nhìn hết thoại hay chờ timer. Màn 1 chia nhịp học đi/nhìn rồi đèn pin/tương tác, tránh dồn cả đi, nhìn, F, E vào một hướng dẫn đầu tiên. Chưa cần đặc tả state hoặc thời gian chi tiết trước Claude PRE.

### C2 — CHALLENGE: bến ao phải đem lại một phát hiện riêng sau khi tên đã giải được

**Vị trí:** cuối màn 5 và màn 6. Sau giấy thứ ba, người chơi đã biết tên và đêm nước lên. Màn 6 hiện mô tả cầu hỏng/chốt tại chỗ và dấu lũ lặp lại, trong khi câu móc cuối màn 5 là “ai đã để đứa em chờ một mình?” nhưng chưa có phần trả lời hoặc chuyển nghĩa cụ thể.

**Rủi ro:** đường vòng trước miếu trở thành một thao tác kéo dài sau đáp án; hoặc người chơi chờ một thủ phạm/twist mà câu chuyện không cung cấp. Đây là rủi ro của dàn ý, chưa phải kết luận một màn đã triển khai là filler.

**Tiêu chí đóng:** Nêu chính xác ở một vài câu người chơi hiểu/thấy thêm điều gì tại bến từ sự thật nền đã có, và vì sao điều ấy thay đổi cảm nhận khi vào miếu. Có thể dùng dấu tích/cảnh quan sát, không cần giấy tên mới hay cơ chế mới. Không bịa thêm thủ phạm, vật chứng ghép tên thứ tư hoặc một cuộc giải đáp thứ hai sau gọi đúng tên. Nếu không định trả lời “ai”, đổi câu móc sang câu hỏi mà nhịp bến/miếu thực sự hoàn tất. Hoạt động mở đường phải gắn với phát hiện đó và có đường lùi, không yêu cầu đi xa kiếm phụ tùng.

### C3 — CHALLENGE: chỉ rõ hoàn tất màn mở khu sau bằng cách nào

**Vị trí:** các chuyển 2→3, 3→4 và 5→6; quy tắc chung “completion = objective + đến boundary”. Dàn ý đồng thời cho cửa sau đình mở bằng E bình thường, không chặn cửa hậu nhà ao vì chưa đọc giấy và không dùng rào vô hình. Đây là chủ trương tốt cho không gian thật, nhưng chưa giải thích được quan hệ giữa hoàn tất màn và quyền khám phá khu kế tiếp theo yêu cầu mới.

**Tiêu chí đóng:** Ghi một dòng cho mỗi ranh giới cần thiết: hành động hoàn tất → cách mở/tiếp cận khu sau → xử lý nếu tới sớm hoặc đi tắt hợp lệ. Hoàn tất tương đương qua một đường hợp lệ được công nhận, không bắt quay lại bấm chốt vô nghĩa. Nếu có thể tới vùng tương lai sớm, phải còn đường quay lại, không cấp trước vật chứng/chữ tương lai và không kẹt checkpoint; không dùng tường vô hình hoặc đổi độ rõ chữ để giả khóa. Dàn ý cần nói rõ 8 màn là 8 đơn vị tiến trình thật, thay vì chỉ gắn nhãn cho các đoạn đi tự do. Chưa đòi viết hợp đồng/state trước Claude PRE.

### Điều kiện phải giữ khi sửa

- Các nhịp tắt âm vẫn chơi được; chữ bắt buộc nằm trong lớp đọc/nhật ký, không phải nét nhỏ trên texture. Hint tùy chọn không tiết lộ trước; cảnh báo và đường lùi rõ.
- Giữ 4 điểm mẫu + frustum đệm 12°, dừng tối đa 2 giây rồi lùi không quá 0.8 m/s; cảnh báo ít nhất 5 m và tối thiểu 3 giây; bắt trong 1.1 m khi khuất nhìn. Cửa 0°/18°/90° đúng ưu tiên E/Q, ma không tự mở cửa.
- Không kéo dài sau khi gọi đúng tên bằng khóa/đáp án/vật phẩm mới; kết thúc cảm xúc, không bạo lực hoặc xác trẻ.
- Các checkpoint chỉ được gọi là đề xuất cho thiết kế mới; `02` phải chốt save/retry/migration trước các nơi tiêu thụ. Bản nền và các phần 02A/B chưa bị dàn ý này thay đổi.

## Bàn giao vòng 1

- **Kết luận:** `CHALLENGE`; chưa `READY_FOR_CLAUDE`. Đã chuyển C1–C3 cho `01` và báo `00`; chờ outline v2 để kiểm vòng cuối.
- **Kiểm tra thực tế:** lệnh đọc tệp nền và `shasum -a 256` Exit `0`; lease `09` được đọc lại ngay trước tạo biên bản. Không chạy typecheck/unit/E2E vì không sửa runtime; các lệnh ấy cũng không chứng minh được chất lượng dàn ý.
- Không gửi Claude, không xem/chụp ảnh, không ký Gate, không công bố thời lượng đã đo. Không sửa ngoài biên bản này.

## Vòng 2 — READY_FOR_CLAUDE

**Đầu vào đã đọc:** Thông điệp trực tiếp của `01` mang nhãn `MGL-CAM-01 v2 — vòng 2, chỉ dàn ý READONLY`, kế thừa v1 ngoài phần sửa C1–C3 và bảng hoàn tất 8 màn. Chưa có tệp outline chuẩn hóa nên biên bản không gán một hash tệp tưởng tượng. Khi `00` lưu gói PRE, cần giữ cả dàn ý v1 và delta v2 hoặc bản hợp nhất đúng các nội dung dưới đây.

| Mã | Đối chiếu bản v2 | Quyết định |
| --- | --- | --- |
| C1 | Màn 1 chia theo vị trí: đi/nhìn ở xe, F lúc tới vùng tối, E trước họa đồ/cổng; mỗi lúc chỉ một hướng dẫn, họa đồ/F không thành khóa mới. Toàn màn 2 luôn nonlethal. `CPwell` chỉ lưu giấy; săn gây chết còn đòi hoàn tất màn 2, cơ hội nhận hướng dẫn chữ+hình và bước vào sân đình/màn 3. Tới sớm không bật săn, không buộc nghe hết hoặc bấm đúng. | Đóng ở mức dàn ý. `02` còn phải chốt trạng thái và kiểm các đường đi nhanh/Retry thực tế ở phần gameplay. |
| C2 | Câu móc đổi sang việc người lớn đã tưởng hai anh em đi đâu. Tại bến, góc nhìn ngược nối nhà ao→đình/gian trong khuất; một dư âm/hồi ức vô danh ngắn có chữ xác nhận người lớn đưa người ra đình và tưởng hai anh em đi cùng. Hạ cầu gắn góc nhìn nhà bị bỏ lại với hành động sang miếu. | Đóng: bến bổ sung ý nghĩa của việc tìm thấy Cò, không chỉ nhắc lại tên/lũ. Đây là cách trình bày sự thật nền, không thêm thủ phạm hoặc vật chứng tên thứ tư. Phần cảnh/âm thanh/chữ cụ thể vẫn cần review riêng. |
| C3 | Có điều kiện hoàn tất riêng cho cả 8 màn; nhiệm vụ chính/checkpoint tuần tự được tách khỏi khả năng đi vào địa hình. Tới sớm chỉ khám phá và rút về, không chữ/vật chứng tương lai hoặc checkpoint sau. Đi tắt hợp lệ được ghi tương đương; khi đã đứng đúng ranh giới lúc vừa đủ điều kiện thì ghi ngay, không buộc đi qua lại. Cầu/lối lui không đóng sau lưng. | Đóng ở mức dàn ý: không còn chỉ dựa nhãn vị trí. Gói PRE phải nói rõ mô hình mở nhiệm vụ chính tuần tự và cho khám phá địa hình sớm, không được diễn giải thành mọi khu đều bị khóa vật lý. |

### Chuỗi hoàn tất đã được chốt trong v2

| Màn | Điều kiện hoàn tất / mở nhiệm vụ kế tiếp |
| --- | --- |
| 1 — Cổng tre | Qua cổng thật bằng đường hợp lệ → nhiệm vụ giếng. Họa đồ tùy chọn, không là clue thứ tư. |
| 2 — Giếng | Giấy giếng + cơ hội nhận tutorial nonlethal + đến ranh giới sân đình → nhiệm vụ 3. Một điều kiện riêng lẻ không đủ; đến sớm còn được quay giếng và chưa mở săn chết. |
| 3 — Sân đình | Giấy đình + không còn lượt săn đang hoạt động + qua lối/cửa sau đình thật → nhiệm vụ 4. Đi sớm không nhảy trạng thái hoặc mở giấy nhà ao; lối quay đình còn nguyên. |
| 4 — Ngõ sau đình | Sau màn 3, tìm được tuyến hợp lệ đến hiên nhà ao → nhiệm vụ 5. Không bắt dùng Q hay bấm chốt lối tắt nếu đã tới bằng tuyến hợp lệ. |
| 5 — Nhà bên ao | Giấy ao + không còn săn đang hoạt động + ra cửa hậu đến bến → nhiệm vụ 6. Đến sớm không mở dư âm hoặc checkpoint sau; còn quay vào nhà. |
| 6 — Bến ao | Sau màn 5, có đường sang miếu đi được và đã qua bờ miếu → nhiệm vụ 7. Đường vòng hợp lệ được công nhận thay hạ cầu; phát hiện trên tuyến có thể xem lại, không khóa bằng thời gian nghe/đọc. |
| 7 — Miếu | Gọi đúng tên qua phép kiểm sẵn sàng đồng nhất → mở cổng thật/nhiệm vụ 8, lưu resolved. Sai chưa hoàn tất; không thêm vật phẩm hoặc bước trả đồ. |
| 8 — Lối ra | Đã resolved + qua trigger cổng thật → ending. Không có săn trả đũa hoặc đáp án/khóa mới. |

### Kết luận chốt

**`READY_FOR_CLAUDE` cho đúng outline MGL-CAM-01 v2 nêu trên.** Đã đóng C1–C3 trong phạm vi dàn ý; không còn bất đồng văn phong cần vòng thứ ba. Việc mở nhiệm vụ tuần tự, cho khám phá địa hình sớm, giữ cửa thường và công nhận đường tắt đã được nêu minh bạch để Claude PRE kiểm đúng phạm vi.

Nhịp tổng thể có hành động riêng: học điều khiển → học nhìn ma → tiếp cận giấy trong lượt săn dễ đọc → định hướng qua cửa/khe → đọc quan hệ hai anh em trong nhà → nối địa hình với lần bỏ sót giữa cảnh chạy nước → gọi tên → rời xóm. Độ khó có đỉnh ở miếu và nhịp giải tỏa ở lối ra; không cần ép màn 8 nguy hiểm hơn để giả tăng độ khó.

Các ràng buộc chuyển bước:

- Dư âm bến phải có chữ đầy đủ khi tắt tiếng, không ngụ ý thủ phạm cố ý bỏ trẻ, không khẳng định người anh ác ý, không biến thành manh mối thứ tư để chọn tên. Không viết hoặc sản xuất thoại/cảnh ngoài phiên bản được PRE duyệt.
- `02` phải review riêng hợp đồng tiến trình/checkpoint/save/retry/migration; giữ khóa `ma-giau-lac-save-v1`, product/version hợp lệ và không nhập nhằng với ba LandmarkId nền. Những ghi chú checkpoint hiện chỉ là đề xuất.
- Lớp đọc không gây chết vì khóa điều khiển; hint tùy chọn, chữ đọc được, cảnh báo khi tắt âm, đường rút và không kẹt các ranh giới phải thành tiêu chí cụ thể trong phần tương ứng. Dàn ý chưa chứng minh các tiêu chí ấy đã chạy.
- Giữ toàn bộ hằng số ma/cửa, offline/dispose, kiến trúc bê tông mốc/mái xà lộ và toon sepia→đen. Khó bằng suy luận, đường đi và quản lý tầm nhìn, không giảm thời gian/cự ly công bằng.
- Mục tiêu thăm dò 40–60 phút chưa đo bằng playtest; không khóa chờ, không dùng nó làm lý do thêm việc sau khi gọi đúng tên. Kết thúc vẫn là một lời đáp sau khi qua cổng, không bạo lực hoặc xác trẻ.

### Kiểm chứng và bàn giao vòng 2

- Đã đọc lại biên bản và `LEASES.json` ngay trước bổ sung vòng 2; hash truyện nền được kiểm lại vẫn là `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6` — lệnh đọc/kiểm hash Exit `0`.
- Chỉ thay biên bản phản biện này; không thay spec, source, TEAM, LEASES hay bản tích hợp 02A/B. Không chạy typecheck/unit/E2E, không chụp ảnh, không gửi Claude và không đo thời lượng cho công việc phản biện dàn ý.
- Đã gửi kết luận vòng 2 cho `01` và `00`. `00` lưu ledger/gói PRE đúng v2 và tự động tiếp tục quy trình Claude review; đây chưa phải Claude `PASS`, nghiệm thu runtime hoặc ký Gate.

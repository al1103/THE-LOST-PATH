# THE TWELVE FINAL DOORS — chapter canon 0.2.0

Nguồn: CHAPTER DEVELOPMENT PROMPTS người dùng cung cấp ngày 2026-11-29. Đây là đặc tả mới được phép triển khai, ưu tiên hơn thứ tự chương/cốt truyện/ending của 0.1.0. Đọc cùng `MASTER_SPEC.md`; các nguyên tắc A–H, kể chuyện môi trường, cinematic, lựa chọn có hậu quả và không lạm dụng jumpscare vẫn có hiệu lực.

## Quyết định triển khai

- Nền tảng giữ nguyên: app Windows x64 offline, Electron/Three.js/TypeScript. Nội dung game tiếp tục bằng tiếng Anh, trung thành nghĩa các câu thoại tiếng Việt dưới đây; tài liệu và trao đổi tiếng Việt.
- Mục tiêu 0.2.0 là đưa các phân đoạn này vào bản chơi thật, không chỉ đổi tên hoặc viết thêm tóm tắt. Hình học/nhân vật/âm thanh vẫn là tài nguyên thủ tục tiền sản xuất; không nhận là photoreal/mocap/voice acting.
- New Game bắt đầu tại thành phố của chương 1, không tại hub chọn 12 màn. Các chương nối tiếp theo cảnh chuyển của đặc tả. Hành lang 12 cửa là một cảnh thật trong kết chương 1; không dùng hub lặp lại để thay mọi transition.
- Bảo toàn installer/source 0.1.0. Dữ liệu 0.2.0 phải có version/key riêng; không ánh xạ save cũ vào những chapter ID đã đổi nghĩa. Giữ settings của người chơi.
- Gameplay phải có tương tác môi trường, điều kiện và hậu quả thật. Jump/climb/đổi trọng lực của chương 7, thay đổi mực nước của chương 3 và nhận ra thay đổi hành lang chương 4 phải được thực thi; không chỉ là lời thoại hoặc tên lựa chọn.
- Tiếp tục có pause, accessibility/reduced motion, journal chỉ tài liệu đã thu, death/retry/checkpoint và save validation. Không chuyển động/âm thanh nền quá mạnh khi Reduced Motion bật.

## 01 — The City Without People / Thành phố không có người

Mở đen, tiếng thở gấp, kim loại và còi xa; camera mở từ mặt đường ướt, Elias tự đứng dậy. Không hiện tutorial ngay khi tỉnh. Thành phố hiện đại trống không, mọi cửa sổ cao tầng tối. Xe buýt mở cửa có hàng chục điện thoại phát sáng, tất cả 03:17.

Tương tác điện thoại trên ghế: “Đừng bước vào tòa tháp.” rồi “Đừng tin giọng nói đang gọi cậu.” Người gửi: Elias. Tạo khu mở nhỏ có quảng trường, bến xe, cửa hàng tiện lợi, văn phòng, đài phun nước và lối vào tháp. Hai khám phá tùy chọn thật: ảnh gia đình rách mất mặt cha trong cửa hàng; máy tính văn phòng ghi “PROJECT ELIAS — TEST 01”.

Gần tháp, ambience tắt dần, đèn đường bật tuần tự dẫn vào cửa. Loa: “Elias. Cậu đến muộn rồi.” Có thể quay lại khám phá nhưng những đường rời thành phố đưa về khu tháp bằng không gian lặp có dấu hiệu. Cửa mở vào hành lang dài 12 cửa; cửa đầu tự mở, Elias bước qua. Shot nhìn lại thành phố, bóng người giống Elias đứng trên mái nhà. Không tiết lộ nguyên nhân thế giới trống hoặc ý nghĩa 03:17 ở đây.

## 02 — The Train Without a Destination / Chuyến tàu không có điểm đến

Ga tàu điện ngầm rộng/lạnh, bảng “CHUYẾN CUỐI — 03:17”. Tìm điện mở lối. Điện bật làm các toa sáng; hàng chục hành khách bất động, mặt chìm trong bóng. Một người có đồng hồ giống Elias: “Anh không nên quay lại.” Tất cả đồng loạt quay đầu.

Tìm và thu đủ **3 cầu chì**, khôi phục nguồn, kích hoạt panel, chuyển ray và mở cửa hầm. Tàu ma chạy qua nơi không có ray. Nhân viên ga không mặt chỉ tiến khi người chơi không nhìn trực tiếp; có cột che khuất, đèn tắt, di chuyển chậm/cúi và tiếng động ảnh hưởng nguy hiểm. Không biến thành combat.

Kết: Elias lên tàu; hành khách đứng lên, một người tháo mặt nạ lộ mặt Elias: “Chúng ta đã từng đi chuyến tàu này.” Tàu vào đường hầm không tồn tại trên bản đồ, nối vào căn nhà chương 3.

## 03 — The House Beneath the Water / Căn phòng chìm dưới nước

Tàu mở ra căn nhà cũ ngập tới đầu gối; có phòng khách, ngủ, bếp, phòng trẻ em, tầng hầm. Ánh sáng và phản chiếu méo mó trên nước. Album trong phòng khách có Elias lúc nhỏ cùng phụ nữ; nhìn giữ đủ lâu chuyển sang ký ức khô ráo, ghế trở về vị trí. Giọng nữ: “Con đã hứa sẽ quay về.”

Puzzle van **đổi mực nước thật**, lối đi theo mức thấp, vật nổi dịch chuyển khi mức cao, ánh sáng/phản chiếu và cửa khóa có quan hệ nhân quả. Trẻ quay lưng trong phòng: “Anh có nhớ ngày đó không?” Chỉ hé tai nạn qua ký ức rời.

Cao trào nhà sụp/nước dâng nhanh, thoát tầng hầm qua hành lang đổi cấu trúc; luôn có đường thoát có thể đọc được. Ngoài nhà, đứa trẻ: “Anh đã để em chết.” rồi biến mất. Không khẳng định trọn tai nạn trước chương 10.

## 04 — Floor Zero / Tầng 0

Văn phòng hiện đại, nhân viên bất động trước máy tính, nhiều hồ sơ tên Elias. Đăng nhập hệ thống tìm ngày thử nghiệm, kết quả, trạng thái ý thức, thất bại và mã phiên bản. Bản ghi chủ chốt: “TEST 04 — SUBJECT FAILED TO ACCEPT REALITY.”

Hành lang lặp thật; mỗi vòng có thay đổi quan sát được: ghế biến mất, tranh lật, nhân viên xuất hiện, cửa mở. Phải nhận ra thay đổi để mở lối, không chỉ đi lặp một khoảng thời gian. Nhân viên đáng sợ chỉ xuất hiện trong khu đã ghé; quay camera lại thấy gần hơn, được báo trước để có thể né.

Phòng giám đốc, ghế quay lưng, tiếng “Cuối cùng cậu cũng đến.” Ghế quay lại trống. Ảnh trên bàn chụp Elias trước tháp từ sau lưng, nối motif đang bị quan sát của chương 5.

## 05 — The Park of Smiles / Công viên của những nụ cười

Công viên neon, nhạc vui lệch nhịp dần, mascot vẫy chào nhưng không khách. Ba khu chơi có tương tác riêng: vòng quay may mắn, nhà gương, tàu ma; mỗi khu cho một mảnh ký ức và biến đổi bất thường sau khi hoàn thành.

Camera/CCTV hiển thị hình hành trình đã qua; không được bịa là video thật nếu chỉ dùng ảnh dựng. Mascot theo ở khoảng cách, đứng khi nhìn, tiến khi quay đi. Nhà hát có tất cả mascot ngồi thành hàng; màn hình cho thấy Elias ở máy tính điều khiển mô phỏng. Loa: “Khán giả đang chờ chương tiếp theo.” Shot chuyển sang góc nhìn người đang xem game, không xác định một người chơi có thật ngoài game.

## 06 — Experiment Twelve / Thí nghiệm số 12

Cơ sở nghiên cứu, tài liệu trên tường và 12 bồn đánh số TEST 01…12. Elias trong các bồn khác tuổi/vết thương/đồng phục bệnh viện; một phiên bản mở mắt. Nhật ký nói phục hồi ký ức, chưa giải thích đầy đủ vì sao thất bại.

Bồn 12 còn hoạt động chứa Elias; bản trong bồn đập kính: “Đừng để họ tạo ra cậu lần thứ 13!” Mất điện, bồn mở lần lượt, các phiên bản di chuyển và người chơi thoát phòng lab qua nguy hiểm có đường đi thật. Màn điều khiển cuối: “TEST 12 — TERMINATED.” rồi “PREPARING TEST 13.” Đây là trạng thái thử nghiệm/tiến trình, không biến thành một màn Game Over giả làm mất save.

## 07 — The Temple Above / Ngôi đền trên bầu trời

Đảo đá bay giữa mây, vực sâu, tàn tích cổ. Cầu hỏng, platform có thể kích hoạt, khối đá di chuyển được, cơ chế nhảy/leo/đổi trọng lực tạo đường đi **có va chạm và độ cao thật**. Có hồi phục tại bờ an toàn khi rơi, không cho đi trên khoảng không chỉ vì sàn vô hình.

Tìm ba mảnh chuông, mỗi mảnh chứa ký ức thử nghiệm thất bại. Người canh giữ khổng lồ không tấn công: “Cậu đã chết bao nhiêu lần?” Trả lời bằng các biểu tượng đã thấy trên tường. Chuông vang, thế giới dừng, 12 Elias trên 12 đảo. “Cậu đã chết ở đây 12 lần.” Cửa xuất hiện giữa trời. Số 12 nói về hồ sơ tử vong đã lưu của thử nghiệm, không phải bộ đếm chết của lượt chơi hiện tại; cần dấu hiệu trước câu hỏi.

## 08 — The Heart of the Machine / Trái tim của cỗ máy

Xuống dưới tháp, kiến trúc cổ chuyển thành máy móc/ống khổng lồ có nhịp tim. Khôi phục ba hệ: **năng lượng, làm mát, điều khiển**, mỗi hệ puzzle riêng và có thay đổi scene/âm thanh. Nhật ký cho thấy Elias cố ngăn thảm họa.

The First: “Tôi đã cố ngăn cậu.” Elias: “Ngươi là ai?” The First: “Cậu biết câu trả lời rồi.” Máy quá tải, chọn **tắt / khởi động lại / tiếp tục tiến sâu**. Lựa chọn được lưu và đổi chi tiết quan sát được ở các chương sau, không chỉ tăng một điểm vô hình. Cửa “REALITY ACCESS”, cảnh báo “NO SURVIVING WORLD DETECTED.”

## 09 — The Man in the Mirror / Người trong gương

Mê cung gương, các Elias già/bị thương/khóc. Cửa và hành lang chỉ thấy trong gương phải tạo thông tin hoặc đường đi thật khác với view thường. Một Elias khác: “Tôi là người đã sống sót.” Elias: “Vậy tôi là ai?” — “Cậu chỉ là bản sao.” Đây là lời của nhân vật, không tự nhận là lời giải cuối của narrator.

Elias kia đập gương; né mảnh kính và thoát bằng nhận thức, không boss đánh nhau. Gương cuối cho thấy Elias nằm giường bệnh nối máy vào đầu. The First phía sau: “Đừng nhìn vào chiếc gương tiếp theo.” Dẫn trực tiếp ký ức thành phố chương 10.

## 10 — The First Apocalypse / Ngày tận thế đầu tiên

Tái dùng landmark thành phố chương 1 nhưng trời đỏ, công trình sụp, xe bị hất. Ký ức nối: lab, Elias kích hoạt hệ thống, cảnh báo, sơ tán, nút đỏ. **Elias trực tiếp kích hoạt hệ thống nhằm cứu nhân loại, lỗi của hệ thống gây hủy diệt thế giới thật; mô phỏng giữ ý thức những người còn lại.** Không giữ lời kể 0.1.0 ám chỉ anh hoàn toàn vô can.

Sóng năng lượng tiến đến, đường sập theo thời gian, chạy thoát có checkpoint công bằng; camera điện ảnh vẫn đọc được lối. Trên mái, Elias khác nhấn nút. “Tại sao tôi lại làm điều đó?” — The First: “Vì cậu muốn cứu tất cả.” Shot trả motif bóng trên mái chương 1.

## 11 — The Creator of Twelve Worlds / Người tạo ra 12 thế giới

Trung tâm điều khiển lớn với nhiều màn hiển thị thế giới. AI giải thích tải ý thức, thử các bản thể để tìm người chấp nhận sự thật; kết hợp xem/đối chiếu vật chứng đã thu thay vì một đoạn thuyết minh dài.

Mười một thử nghiệm theo thứ tự: thành phố/nhận thức; ga/ký ức; nhà/cảm xúc; văn phòng/danh tính; công viên/sự quan sát; lab/bản thể; đền/cái chết; máy/sự thật; gương/bản sao; tận thế/trách nhiệm; trung tâm/lựa chọn. The First lộ diện là phiên bản đầu đã qua mọi thử nghiệm, biết thế giới mất và muốn bảo vệ Elias khỏi đau đớn.

Chọn **tin The First / từ chối The First / tự kiểm soát hệ thống**; lựa chọn ảnh hưởng đến ending như yêu cầu người dùng. Cửa cuối mở: “Chỉ một trong chúng ta được bước ra.” Không thêm diễn giải Trái Đất sống lại trái cảnh báo chương 8.

## 12 — The Final Door / Cánh cửa cuối cùng

Phòng trắng, không vật ngoài ghế/The First, không âm thanh và không HUD gameplay; camera chậm. Thoại đầy đủ:

1. First: “Tôi đã sống trong căn phòng này rất lâu.”
2. Elias: “Thế giới thật còn tồn tại không?”
3. First: “Không.”
4. Elias: “Vậy tại sao chúng ta vẫn tiếp tục?”
5. First: “Vì cậu chưa từng chấp nhận rằng mình đã thất bại.”

Hiện ba hành động rõ ràng sau khoảng im lặng/đối thoại:

- **A — Xóa hệ thống / Erase:** thế giới lần lượt mất, phiên bản được giải phóng, Elias bước qua cửa. Lưu định danh riêng `erase`.
- **B — Hy sinh / Sacrifice:** Elias ở lại thay First, First bước ra, Elias ngồi, phòng tối dần. Lưu `sacrifice`.
- **C — Vòng lặp / Loop:** từ chối lựa chọn, phòng trắng biến mất, Elias tỉnh lại thành phố chương 1, đồng hồ 03:17. Lưu `loop`, thực sự có luồng bắt đầu lại, không giả thành “accept”.

Mỗi nhánh có cinematic 3D/hành động/ánh sáng/âm thanh riêng thay vì chỉ đổi đoạn ending text. Sau credits của **cả ba nhánh**: điện thoại phát video gameplay của chính game, camera lùi ra phòng tối, đồng hồ trên bàn 03:17. Tin nhắn lần lượt “Bạn đã hoàn thành 12 chương.” rồi “Nhưng ai đang chơi game này?” Màn tắt, THE END. Có Skip credits, vẫn tới post-credit; có thể đọc phụ đề/giảm chuyển động. Không thu/đọc dữ liệu ngoài app để làm yếu tố meta.

## Nghiệm thu

Kiểm tra từng beat: có trong docs, có code/scene thật, điều kiện chơi được và bằng chứng. Không lấy unit logic hoặc xuất hiện trong một chuỗi subtitle làm bằng chứng toàn bộ cảnh/cơ chế đã triển khai. QA đi thật đủ 12 chương theo đúng thứ tự mới; nhánh machine/First phải có hậu quả kiểm chứng. Test cả ba final choice/credits/post-credit/loop restart. App Windows đóng gói phải được kiểm offline riêng. Không chạy build song song với packager; chỉ root đóng gói.

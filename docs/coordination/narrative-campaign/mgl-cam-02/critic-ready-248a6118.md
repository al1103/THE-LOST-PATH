# Phản biện 01 ↔ 09 — MGL-CAM-02

- **Ngày:** 2026-11-30. Người phản biện `09`, UUID vai trò `01a22810-4b16-7a04-9c14-9d70e5040009`.
- **Phạm vi:** Dàn ý tám cutscene mở đầu nhiệm vụ, chưa phải storyboard chi tiết, câu chữ sản xuất, schema, asset hoặc runtime. Chỉ ghi biên bản này theo lease `09`; không sửa proposal, hai spec nền hoặc source.
- **Đầu vào thực đọc:** `/tmp/mgl-cam02-cutscene-outline-v1.md`, 145 dòng, SHA256 `aa2c07a48c4c47ef01c716a367c3e3f4a06f0ce9c9cf46a991134f564ffd7a07`.
- **Nền được đọc/kiểm lại:** campaign SHA256 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; truyện SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`. Nội dung nền không bị task này sửa.
- **Quy trình:** Tối đa 2 vòng, không bắt buộc tạo vòng thứ hai nếu bản đầu đã đủ điều kiện chuyển review. `READY_FOR_CLAUDE` không phải Claude `PASS`, giấy phép ghi source hoặc chữ ký Gate.

## Vòng 1 — READY_FOR_CLAUDE

### Đối chiếu tám cảnh và ranh giới tiết lộ

| Cảnh | Vai trò và nhịp riêng | Ranh giới đã được giữ |
| --- | --- | --- |
| CS1 — Cổng | Xe kéo gãy/họa đồ → cổng/đèn dầu → ngõ tối; từ đồ vật gần đến tiếng trẻ chưa rõ. | Chỉ sau mở nhiệm vụ 1 ở lượt mới, không menu/Retry/Continue. Không đọc hộ họa đồ, mở cổng, quay cả làng hoặc nói tên/lũ/miếu. Trả pose spawn thật rồi mới tới hướng dẫn đi/nhìn. |
| CS2 — Giếng | Dải vải → gờ đá mòn/hình giấy gấp → khoảng trống đối diện; gợi người còn chờ. | Chưa Cò/em út hay nội dung giấy; không diễn ma dừng/lùi để thay tutorial. Xem/skip đều không nhận giấy hoặc tính cơ hội tutorial; toàn màn 2 nonlethal, `CPwell` không bật săn. |
| CS3 — Sân đình | Mép sân/hiên và một dịch chuyển ngang ngắn gợi hai lối lui; chuẩn bị đọc không gian. | Chỉ khi nhiệm vụ 3 mở hợp lệ, không riêng `CPwell`/địa hình sớm. Chưa họ Trần/Lê/nhà ao. Không actor chạy ngang, cue săn giả hoặc xem toàn graph. Trả điều khiển trước cảnh báo săn thật; giữ đồng hồ 5 m/3 giây và luật nhìn. |
| CS4 — Ngõ sau đình | Tường sập → khe sáng giữa sân → cửa thường; đặt bài toán tìm tuyến. | Đã biết nhà họ Trần bên ao nhưng chưa tên anh/em hoặc toàn diễn biến lũ. Không mở cửa/chốt/shortcut, không camera xuyên nhà hoặc chỉ sẵn lời giải trọn tuyến; không ép bấm Q sau phim. |
| CS5 — Nhà ao | Chân cột/đế đá → ánh gian ngoài → mép cửa tối; ngưỡng không gian gia đình. | Chưa đọc Văn Lộc/Văn Lâm/giấy ba hoặc quay dưới phản dựng cái chết. Cửa đóng chặn shot như gameplay; có phương án ngoài hiên thay vì xuyên tường. Không nhận giấy hoặc thay chính sách đọc an toàn. |
| CS6 — Bến | Chốt/cầu đúng trạng thái → liên hệ nhà/đình/gian khuất → bờ miếu; đưa tên đã suy được tới ý nghĩa tìm thấy đứa trẻ. | Sau mở nhiệm vụ bến; chỉ sự thật cũ về lần bỏ sót khi chạy nước. Không thuyền, thủ phạm, ác ý, người/trẻ dựng lại hoặc clue tên thứ tư. Không hạ cầu trong phim; skip/không replay/đi tắt vẫn sang miếu; có nội dung xem lại sau unlock. |
| CS7 — Miếu | Đèn dầu/chân bàn → vùng tên mất nét → khoảng yên trước lựa chọn. | Không phục hồi chữ, gọi tên đúng, montage ghép đáp án, tô một lựa chọn hoặc phát câu cuối. Chọn tên vẫn qua tương tác gameplay/readiness sau trả input. Sai/Retry không tự chạy lại; replay không phục hồi săn hay tiếng đếm đã kết thúc trong gameplay. |
| CS8 — Lối ra | Đèn dầu/lối đi → cổng mở nhìn từ trong xóm; nhịp yên sau giải đúng. | Chỉ sau resolved và hậu quả gameplay đã mở cổng. Không camera qua cổng để kích ending, không lời đáp cuối/thông báo đã thoát, không săn trả đũa. Trả nguyên pose ở miếu/vị trí thật; player còn phải tự vượt trigger. |

Các cảnh có chức năng khác nhau, không lặp tám đoạn bay giới thiệu toàn khu. Mỗi nhịp giữ một câu hỏi/hành động gameplay cho người chơi tự làm sau khi lấy lại điều khiển. Khoảng 10–20 giây/cảnh chỉ là mục tiêu dựng chưa đo, có skip từ khung đầu; không cộng phim vào bằng chứng đạt thời lượng gameplay.

### Tính chặt chẽ và công bằng xuyên suốt

1. **Trigger theo nhiệm vụ:** mở nhiệm vụ chính là điều kiện, không phải tọa độ khu. Cutscene không tự nhận giấy, hoàn tất nhiệm vụ, mở cửa/cầu, đổi checkpoint tương lai hoặc tác động trạng thái ma. Save cũ/đã vượt nhiều mốc không được xếp tám phim thành hàng chờ bù.
2. **Không biến camera thành công cụ dò ma:** camera trình bày tách camera dùng cho AI/frustum; không thay pose/FOV/cúi của player hoặc đưa actor tới shot. Góc phải hợp lệ với cửa/geometry/thế giới thật; nếu không hợp lệ thì dùng shot dự phòng được duyệt, không sửa thế giới cho vừa phim.
3. **An toàn lúc giữ input:** dừng đồng bộ AI/di chuyển/quan sát/bắt, cảnh báo, pin/sạc/thay pin và clock gameplay/playtime. Chỉ thời gian phim/cosmetic chạy; không cộng bù khi resume, hồi pin, xóa săn hoặc dùng thời gian phim làm ba giây cảnh báo.
4. **Bỏ qua và trả điều khiển:** có bàn phím/nút UI từ khung đầu, không giữ phím/chờ/xác nhận lần hai. Clear held inputs, tiêu thụ input skip, phục hồi đúng pose/focus/input context trước nguy hiểm; không để skip thành E/F/di chuyển/chọn tên. Q-peek tạm thời được giao đúng cho hợp đồng `02` review, không tự lưu phím hoặc toggle cửa.
5. **Không chồng quyền giữ input:** reader/pause/modal không bị phim tự đóng hoặc tự unpause; chuyển quyền phải có kiểm soát. Kết thúc/skip thu hồi audio/listener/camera tạm, không để cue săn giả hoặc phụ đề phim bám gameplay.
6. **Save/Retry/replay:** phim đã bắt đầu dù skip không bị ép lặp; Continue giữa phim không ghi pose camera trình bày thành player, không mất nhiệm vụ hoặc tạo vòng tự phát. Replay tự chọn chỉ phần đã mở, không mở tương lai/đáp án, không thay clue/resolved hoặc phục hồi săn.
7. **Trợ năng và hình ảnh:** chữ/âm sản xuất dùng tiếng Việt; tắt tiếng vẫn nhận thông tin; reduced-motion dùng góc tĩnh/crossfade, không rung/FOV giật/strobe. Không bật đèn hoặc đổi pin hộ, không ánh studio riêng; giữ bê tông mốc/mái xà lộ/toon/chiaroscuro/sepia→đen.

### Kết luận

**`READY_FOR_CLAUDE` cho đúng MGL-CAM-02 v1 có SHA256 trên.** Không phát hiện CHALLENGE bắt buộc về logic truyện, thứ tự tiết lộ hoặc tiêu chí an toàn ở mức dàn ý. Không tạo vòng hai chỉ để đủ số vòng; nếu có thay đổi phạm vi hoặc phản hồi Claude cần sửa, phiên bản mới phải được ghi nhận và review đúng phần.

Đây là dàn ý đủ rõ để gửi PRE cho từng phần sắp viết, chưa chứng minh shot nhìn được, art đạt, clock thực sự dừng, skip/focus hoạt động hoặc save tương thích. Các tiêu chí hiện phải giữ nguyên khi chuyển sang spec; không được thu hẹp chúng thành chỉ pause AI mà để timer/pin chạy ngầm.

### Phụ thuộc phải giữ cho PRE sau

- `02` chốt riêng eligibility một lần, xử lý cơ hội bị trì hoãn bởi modal, restore/save cũ/nhiều mốc, đồng bộ save, quyền input/camera và Q-peek. Không đặt field seen hoặc API trong biên bản này.
- `03/07` kiểm từng track và shot dự phòng theo trạng thái cửa/cầu/actor thực; kiểm ánh sáng hiện hữu ở mọi góc, không lấy camera xa đèn pin rồi tự thêm nguồn sáng khác game để cứu shot. CS6 cần chứng minh góc nhà → đình/gian trong bằng hình học/ảnh thực.
- `01` chỉ sản xuất lời/thoại dư âm sau tranh biện và Claude review riêng; giữ ba giấy và câu đáp cuối cũ. `04` review UI phụ đề/skip/focus/reduced-motion/replay; `06` review cue/audio offline và lifetime.
- QA phải thử skip khung đầu/giữa/cuối, tắt tiếng, hướng nhìn ngược/cúi/đường tắt, reader/pause đang giữ input, save/đóng giữa phim, Retry/Continue, resolved và các clock nguy hiểm. Các bài này là yêu cầu tương lai; không phải kết quả đã chạy.

## Kiểm chứng và bàn giao

- Đã chạy lệnh đọc proposal, hai spec nền, lease và `shasum -a 256` thực tế — Exit `0`; hash đầu vào/baseline khớp các giá trị đầu báo cáo. Kiểm lại lease `09` và tình trạng chưa tồn tại biên bản ngay trước tạo tệp.
- Chỉ tạo biên bản này. Không sửa proposal/spec/source, không gửi Claude hoặc hình ảnh, không chạy typecheck/E2E để giả làm bằng chứng chất lượng dàn ý và không ghi nhãn Gate/visual PASS.
- Đã báo `01` và Root: `READY_FOR_CLAUDE`, đủ chuyển gói PRE đúng v1 sang quy trình tiếp theo; chưa phải Claude `PASS` hoặc cho phép triển khai runtime.

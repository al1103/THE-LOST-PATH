# Phản biện 01 ↔ 09 — MGL-CAM-02

- **Ngày:** 2026-11-30. Người phản biện `09`, UUID vai trò `01a22810-4b16-7a04-9c14-9d70e5040009`.
- **Phạm vi:** Dàn ý tám cutscene mở đầu nhiệm vụ, chưa phải storyboard chi tiết, câu chữ sản xuất, schema, asset hoặc runtime. Chỉ ghi biên bản này theo lease `09`; không sửa proposal, hai spec nền hoặc source.
- **Đầu vào thực đọc:** `/tmp/mgl-cam02-cutscene-outline-v1.md`, 145 dòng, SHA256 `aa2c07a48c4c47ef01c716a367c3e3f4a06f0ce9c9cf46a991134f564ffd7a07`.
- **Nền được đọc/kiểm lại:** campaign SHA256 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; truyện SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`. Nội dung nền không bị task này sửa.
- **Quy trình:** Tối đa 2 vòng, không bắt buộc tạo vòng thứ hai nếu bản đầu đã đủ điều kiện chuyển review. `READY_FOR_CLAUDE` không phải Claude `PASS`, giấy phép ghi source hoặc chữ ký Gate.
- **Tình trạng mới nhất:** Vòng 2 `READY_FOR_CLAUDE` cho v2 `ed65a641…be0ac91`, chỉ để Root gửi lại Claude PRE toàn v2 + delta. Claude đã `BLOCKED` v1; kết luận `09` vòng 1 dưới đây được giữ làm lịch sử, không cho phép viết spec hoặc bỏ qua kết quả độc lập đó.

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

## Vòng 2 — READY_FOR_CLAUDE sau Claude BLOCKED v1

### Đầu vào và phạm vi vòng cuối

- Đã đọc toàn văn `/tmp/mgl-cam02-cutscene-outline-v2.md`, 163 dòng, SHA256 `ed65a641cee10d11f67c1da91dd01f895675f7a523be8048ccc9c4b8dbe0ac91`, cùng delta mục 11 và diff trực tiếp v1→v2.
- Đã đọc kết quả thực tế tại `docs/coordination/narrative-campaign/mgl-cam-02/01-cutscene-outline-pre-review.md`: Claude PRE v1 `BLOCKED` nguyên tắc viewmodel tại §0.2 và cấu trúc primary CS6; yêu cầu mở rộng kiểm ánh sáng thật cho mọi primary/fallback. Các PASS riêng không phải PASS tổng.
- Root chọn đổi primary CS6; vòng này kiểm đúng bản đổi, không coi một fallback chung là cách hợp thức hóa cấu trúc cũ. Không mở vòng phản biện thứ ba, không sửa proposal/spec/source hoặc tự gửi Claude.

### Đối chiếu ba điểm sửa

| Điểm | Điều v2 đã chốt | Quyết định ở mức dàn ý |
| --- | --- | --- |
| Viewmodel/camera chung | Cả 8 cảnh cùng dùng camera trình bày khác FPS nên ẩn nhất quán chỉ hình học tay/vỏ đèn FPS. Mọi lối thoát hết/skip/replay/lỗi khôi phục đúng visibility gốc trước resume, không bật hiện mặc định. Không ẩn world/ma/vật cản/nguồn sáng/beam thật; không beam giả trước camera phim, không sửa clipping gameplay bằng ẩn. `02/04` vẫn PRE cơ chế riêng. | Đã bổ sung quyết định còn thiếu ở v1. Đây là quy ước trình bày, chưa chứng minh rig/layer/renderer thực sự tách được geometry với light/beam. |
| Góc và ánh sáng mọi cảnh | Primary lẫn fallback của CS1–CS8 đều phải có ảnh pipeline thật, source hash, pose/cửa/torch và nguồn sáng hiện hữu. Bao gồm F-off, pin yếu và beam khác hướng; thiếu sáng cũng kích điều kiện xem xét fallback cục bộ. Không auto-F, đổi pin, dời beam/light, tăng sáng riêng hoặc nhận khung đen là đạt. Chưa có proof thì track chưa đủ điều kiện nghiệm thu/build theo ràng buộc v2. | Đã siết diện áp dụng và điều kiện thiếu sáng; không còn chỉ trông vào CS1/CS5 hoặc hình học bị che. Proof vẫn là dependency, không được biên bản này coi là đã có. |
| Primary CS6 | Ba cận độc lập qua cut/crossfade: A chốt/cầu; B dấu nước/cửa gian ngoài nhà ao; C đèn dầu/mép lối sang miếu. Mỗi phần có phương án cục bộ riêng; 12–18 giây chỉ mục tiêu chưa đo. Không một điểm nhìn nhà→đình/gian trong khuất, pan/drone xuyên địa hình hoặc khẳng định góc đã đo. | Đây là đổi cấu trúc primary thực sự theo Root chọn, không phải giữ góc cũ rồi đẩy mọi khó khăn sang fallback. Cả A/B/C và phương án thay vẫn cần `03/07` PRE/ảnh thật trước build track. |

### Vai trò cảm xúc và các ranh giới còn giữ

- Montage CS6 nối cái chốt/đường đi, dấu tích nhà và lối sang miếu; ý nghĩa “lần bỏ sót giữa cảnh chạy nước” được chuyển bằng dựng nối và dư âm về sự thật nền. Không ngụ ý ba địa điểm cùng trục nhìn hoặc dựng một sự kiện lịch sử mới.
- Dư âm vẫn chỉ người lớn đưa người ra đình, tưởng hai anh em đã đi cùng; không thủ phạm, thuyền sơ tán, ác ý, tên mới, giấy thứ tư hoặc montage giải hộ tên. Chưa có literal/giọng thu được sản xuất.
- CS6 vẫn chỉ sau mở nhiệm vụ bến hợp lệ; có phụ đề/xem lại kể cả skip; không yêu cầu nghe/chờ/xác nhận/góc camera, không ép quay lại bến hoặc hạ cầu khi đã có tuyến hợp lệ. Skip giữa shot/crossfade còn phải trả pose/focus/viewmodel đúng trước resume.
- A luôn theo trạng thái cầu/chốt thực đã được v2 quy định. Tên vai trò “con đường chưa mở” không cho phép reset một cầu đã mở, diễn lại thao tác đã làm hoặc ép thao tác thừa khi đi tắt. Đây là hệ quả của quy tắc actual-state/non-mutation hiện có, không thêm một điều kiện gameplay mới.
- Các phần còn lại của tám cảnh và quy tắc mission unlock, pause mọi danger/battery/playtime clock, clear held inputs, skip tức thì, Retry/Continue/replay/no-queue, reduced-motion và ending qua player trigger vẫn giữ từ v1; diff không thay ba giấy hoặc sự thật cốt truyện.

### Kết luận chốt vòng 2

**`READY_FOR_CLAUDE` cho TOÀN MGL-CAM-02 v2 có hash `ed65a641cee10d11f67c1da91dd01f895675f7a523be8048ccc9c4b8dbe0ac91`.** Không còn lỗi bắt buộc ở mức dàn ý cần một vòng phản biện thứ ba. Kết luận này chỉ để Root gửi lại toàn v2 cùng delta và kết quả BLOCKED cũ cho Claude PRE.

**Chưa cho phép `01` viết spec CAM-02 hoặc bắt đầu sản xuất.** Claude phải trả kết luận mới cho đúng v2; PASS riêng v1 hoặc kết luận của `09` không thay bước đó. Các PRE kỹ thuật, proof từng shot, câu chữ/âm, QA, hình học và Gate sau vẫn còn nguyên.

### Kiểm chứng và bàn giao vòng 2

- Lệnh đọc proposal/PRE/lease/hash thực tế Exit `0`. Lệnh `diff -u` trả Exit `1` vì hai phiên bản khác nhau như dự kiến; không ghi nhầm thành lỗi test hoặc Exit `0`.
- Đọc lại biên bản ngay trước ghi và kiểm SHA256 `248a6118214e715b0abd2145392d691d54bf42e4e22436b16dfda724cdc67f0c` khớp lượt ghi trước của `09`, không phát hiện nội dung bị writer khác đổi. Lease `09` được kiểm lại.
- V1 vẫn đúng hash `aa2c07a4…ffd7a07`; campaign nền `91d6ac9c…8c3a6c03` và truyện nền `27c69348…ee82a8a6` được kiểm lại, không đổi. Chỉ bổ sung trạng thái mới nhất/vòng 2 vào biên bản này.
- Đã báo `01` và Root: READY chỉ để PRE lại toàn v2, chưa được viết spec. Không typecheck/E2E/runtime/ảnh/đo thời lượng/Gate nào được nhận là đã chạy trong tác vụ phản biện này.

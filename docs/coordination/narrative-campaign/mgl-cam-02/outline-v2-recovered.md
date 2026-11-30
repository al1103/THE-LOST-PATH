# MGL-CAM-02 v2 (recovered) — Dàn ý cutscene mở đầu tám màn

- Ngày 2026-11-30; tác giả `01`; trạng thái: proposal để `01 ↔ 09` tối đa hai vòng rồi Root gửi Claude PRE, chưa được triển khai.
- Yêu cầu mới: tự mở một cutscene ở đầu cả tám nhiệm vụ. Đề xuất cinematic realtime từ chính cảnh 3D và pipeline game, không phải video/ảnh dựng ngoài hoặc tệp tải mạng.
- Baseline bất biến: spec campaign `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; spec truyện `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`. Không sửa hai spec, NAR-02B hoặc runtime ở task dàn ý.
- Mỗi phim nhắm khoảng 10–20 giây nếu xem hết, là mục tiêu nhịp dựng chưa đo; bản này giữ nguyên outline v1 và áp dụng đúng các delta v2 đã được 09 ghi nhận. Bỏ qua được tức thì, không cần xem đủ mới qua màn. Không cộng thời gian phim vào lý do kéo dài gameplay 40–60 phút.
- Chưa viết thoại/phụ đề literal, shot coordinates, API, field save, seen flags hoặc schema. Mọi câu chữ mới, đạo diễn camera/geometry, UI, audio, resource lifecycle và runtime phải được review đúng phạm vi sau PRE dàn ý.

## 0. Quy tắc chung áp dụng cho CS1–CS8

### 0.1. Trigger và thông tin

- Chỉ tự mở sau lần mở nhiệm vụ chính tương ứng trong một lượt chơi mới; không dựa vào việc đi vào địa hình sớm. CS1 theo lần bắt đầu lượt mới và nhiệm vụ 1 đã được mở, không chạy ở menu.
- Chỉ vào phim khi được quyền tạm giữ FPS input, không chồng reader, pause hoặc một modal khác. Cách chuyển quyền trình bày/chờ điểm hợp lệ phải do `02/04` PRE riêng; không giữ người chơi trong vòng chờ hoặc tự đóng một lớp đang đọc. Replay yêu cầu chuyển quyền có kiểm soát, không hai lớp cùng giữ input và không tự unpause nếu ngữ cảnh trước vẫn đang pause.
- Cutscene không tự mở nhiệm vụ sau, nhận giấy, giải câu đố, cấp checkpoint tương lai, mở cửa/hạ cầu hoặc thay đổi trạng thái ma. Mọi hậu quả gameplay của nhiệm vụ trước đã được xác lập hợp lệ trước khi phim bắt đầu.
- Nội dung chỉ dùng thông tin người chơi được phép có ngay đầu nhiệm vụ đó. Không đọc hộ giấy của nhiệm vụ đang bắt đầu hoặc quay sát texture để lấy chữ tương lai. Camera không xuyên cửa/tường, không dò vị trí ma hay cho nhìn từ sau vật che để thành radar.
- Những chi tiết cốt truyện bắt buộc có phụ đề tiếng Việt và kênh xem lại sau khi nhiệm vụ đã mở; bỏ qua vẫn được cung cấp kênh này. Mọi thoại/chữ sản xuất theo tiếng Việt của game, không dùng generic video default tiếng Anh. Replay chỉ cho phần đã mở, không liệt kê/tiết lộ nội dung các màn tương lai và không thành vật chứng tên thứ tư.

### 0.2. Camera, pose và thế giới

- Mỗi phim dùng camera trình bày riêng; pose vào là snapshot vị trí, yaw/pitch, FOV và tư thế đứng/cúi thực tế của người chơi tại lúc trigger, kể cả đường tắt hoặc khi đang nhìn hướng khác.
- Khi camera trình bày khác góc FPS, cả tám cảnh chỉ ẩn hình học viewmodel tay và vỏ đèn pin FPS theo visibility gốc đã snapshot; không ẩn world, ma, vật cản, nguồn sáng hoặc beam thật, không dựng beam giả. Hết, skip, replay và lỗi đều khôi phục đúng visibility trước khi gameplay resume; cơ chế layer/renderer cụ thể vẫn thuộc PRE riêng của 02/04.
- Pose ra, dù hết phim, bỏ qua hay xem lại, trả đúng snapshot ấy; không teleport người chơi, đổi hướng đầu, thay tư thế hoặc đặt họ tới vị trí quay. Camera phim không thay camera dùng cho đánh giá nhìn thấy/frustum của AI.
- Không diễn lại bằng cách di chuyển/teleport ma, tua cảnh báo, khởi động săn hoặc đổi trạng thái cửa/cầu. Chuyển động chủ yếu là camera; chỉ cho cosmetic không tác động gameplay, ví dụ bụi/ánh đèn sẵn có. Không ẩn/di chuyển ma hoặc vật cản để làm đẹp shot.
- Mỗi primary và fallback của CS1–CS8 phải có ảnh từ pipeline gameplay thật, source hash, pose vào/ra, trạng thái cửa/cầu, đèn pin bật/tắt, pin yếu và hướng beam; 03/07 kiểm góc không xuyên hình học, không lộ actor/giấy ngoài mức tiết lộ và kiểm cả thiếu sáng thật. Thiếu sáng không được chữa bằng tự bật đèn, đổi pin, dời beam/light, tăng ambient/studio hoặc nhận khung đen là đạt. Nếu primary không hợp lệ, chỉ dùng fallback cục bộ cùng vai trò đã được PRE riêng; không sửa thế giới, bắt chờ hay dùng một fallback chung để che lỗi.
- Không tự bật/tắt đèn pin hoặc đổi pin để chiếu sáng phim; không dựng ánh sáng studio khác game. Giữ toon, viền mực toàn cảnh, cel-shading, đèn pin/đèn dầu hiện hữu, chiaroscuro và sepia → đen. Không camera rung mạnh, flash/strobe hoặc chuyển động gây khó chịu; reduced-motion dùng góc tĩnh/crossfade thay pan/orbit mạnh; không strobe, rung giật hoặc giật FOV, vẫn bỏ qua ngay được.

### 0.3. Tạm dừng, bỏ qua và hoàn trả điều khiển

- Trong toàn bộ thời gian phim giữ input gameplay, dừng đồng bộ simulation và các đồng hồ liên quan: AI/di chuyển/quan sát ma, bắt giữ, cảnh báo, suy giảm/sạc/thay pin, gameplay/playtime và các survival timer nếu có trong phần đã được duyệt. Không tự thêm cơ chế survival mới. Chỉ đồng hồ trình bày phim/cosmetic được chạy.
- Không để camera phim làm tăng thời gian bị nhìn hoặc cho ma đổi chỗ. Không dùng phim để tiêu hết ba giây cảnh báo, hồi đầy pin hoặc xóa lượt săn. Khi bỏ qua/kết thúc, trả pose và điều khiển trước khi nguy hiểm tiếp tục từ đúng trạng thái/thời gian đã dừng, không cộng bù thời gian phim.
- Có thao tác bỏ qua bằng bàn phím và nút UI từ khung hình đầu tiên, không giữ phím/chờ logo/cảnh quan trọng hoặc xác nhận lần hai. UI phải có focus và dùng được khi tắt tiếng; thiết kế phím/nhãn sản xuất do `04` PRE riêng.
- Khi chuyển vào/ra phim phải clear held inputs và tiêu thụ input bỏ qua; không để phím giữ hoặc sự kiện dồn lọt thành mở cửa, di chuyển, bật đèn hoặc chốt tên khi phim đóng. Trả đúng pose và focus/input context trước khi nguy hiểm được resume; xử lý Q-peek tạm thời theo hợp đồng input/cửa do `02` PRE riêng, không tự toggle E/F hoặc lưu phím vào save. Hết/bỏ qua dừng sạch audio riêng của phim và listener/camera tạm, không để cue săn giả hoặc phụ đề phim tiếp tục phủ gameplay.

### 0.4. Retry, Continue, save và replay

- Mỗi đầu nhiệm vụ chỉ có một cơ hội tự phát trong lượt chơi; đã bắt đầu rồi bỏ qua vẫn không tự phát lại. Retry/Continue không ép xem lại phim đang dở hoặc phim của nhiệm vụ đã mở; vẫn có replay tự chọn.
- Với save cũ hoặc tiến trình đã qua nhiều mốc, không xếp các phim đã lỡ thành chuỗi tự phát, không phát cảnh tương lai/spoiler để bù. `02` phải giải quyết eligibility/đồng bộ các trường hợp này ở PRE contracts/migration, không tự đặt default seen flags trong dàn ý.
- Save/đóng game giữa phim không làm mất nhiệm vụ, đổi pose hoặc tạo vòng lặp tự phát khi Continue. Restore phục hồi gameplay hợp lệ, không serialize camera trình bày thành pose người chơi. Phần checkpoint, seen/migration/đồng bộ save thuộc `02` PRE riêng; dàn ý không đặt tên field hoặc thuật toán lưu.
- Replay chỉ do người chơi yêu cầu, không tiến nhiệm vụ, đổi clue/đáp án hoặc làm sống lại săn sau resolved. Replay chịu cùng pause/skip/pose rules, không thành cách dò nội dung tương lai. Phần thông tin cần thiết không bị khóa bởi việc đã xem hết hay chưa.

## 1. CS1 — Cổng và một tiếng đếm chưa rõ

- **Thời điểm:** Nhiệm vụ 1 đã mở trong lượt mới; trước hướng dẫn gameplay đầu tiên. Không tự phát khi vào menu, Retry hoặc Continue.
- **Vai trò/nhịp:** Khoảng 12–15 giây. Mở bằng chi tiết bánh xe kéo gãy và mép họa đồ, chuyển qua cánh cổng tre/đèn dầu rồi dừng ở khoảng ngõ tối. Từ một đồ vật có thật tới khoảng trống có tiếng trẻ; không bay qua cả làng hoặc khoe tất cả khu.
- **Props/hành động:** Xe kéo, giấy dó, cổng tre mục và đèn dầu sẵn trong cảnh; camera chuyển chậm, thế giới gameplay không thay đổi. Không tự mở cổng hay cầm họa đồ hộ An.
- **Được phép/không tiết lộ:** Chỉ cho biết có lối vào và dấu hiệu có trẻ trong xóm. Không ba giấy, họ/tên trẻ, nước dâng, nhà ao, miếu, đáp án hoặc vị trí ma.
- **Chữ/âm dự kiến:** Gió, gỗ/tre và tiếng đếm mang không khí theo nội dung được phép ở mở đầu; phụ đề tiếng Việt, chưa soạn literal mới. Không narration kể trước sự thật. Chữ họa đồ chỉ được đọc khi tương tác gameplay hợp lệ.
- **Pose vào/ra:** Từ pose spawn thực tế được xác nhận cho lượt mới, trả nguyên pose ấy; không đặt người chơi qua cổng hoặc xoay sẵn về tờ giấy.
- **Skip/Retry/save/replay:** Theo mục 0; bỏ qua không nhận họa đồ hoặc đánh dấu đã học đi/F/E. Replay chỉ giữ nội dung mở đầu, không thêm shot tương lai theo số giấy đã kiếm.
- **Acceptance/art/geometry:** Nhìn rõ đồ vật cũ trong bảng màu game mà không bật đèn pin hộ; không chữ tương lai đọc được trên shot. Từ hết phim/skip đều vào cùng nhịp hướng dẫn đi/nhìn, không săn và không lọt input mở cổng.

## 2. CS2 — Mặt giếng và khoảng trống bên kia

- **Thời điểm:** Nhiệm vụ giếng vừa mở sau màn 1; không khi chỉ tới địa hình giếng quá sớm. Phim không thay cơ hội tutorial gameplay ở vòng giếng.
- **Vai trò/nhịp:** Khoảng 10–12 giây. Từ dải vải dẫn đường tới gờ giếng, mép đá mòn và khoảng trống đối diện; gợi có người chờ trong một nơi tưởng trống vắng. Không diễn minh họa ma dừng/lùi trong phim.
- **Props/hành động:** Đá giếng, vải, bóng tối và giấy chỉ ở mức một hình gấp dưới gờ, không nhìn thấy chữ. Không di chuyển actor ma hoặc đặt bóng giả thành vị trí thật để người chơi tra cứu.
- **Được phép/không tiết lộ:** Có vật để kiểm tra ở giếng; chưa tự nói Cò/em út, họ, tên thật, nhà ao hoặc lũ trước khi nhận giấy. Không quay xuống một hình ảnh chết chóc trong giếng.
- **Chữ/âm dự kiến:** Không khí gió/tiếng trẻ ở mức được phép, chưa câu thoại literal mới; không dùng phụ đề hướng âm làm radar. Hướng dẫn nhìn ma thuộc gameplay sau phim, dùng nội dung đã duyệt ở đúng cơ hội tutorial.
- **Pose vào/ra:** Pose thật lúc nhiệm vụ giếng mở, có thể còn ở đoạn ngõ; trả nguyên vị trí/hướng ấy, không chuyển An tới vành giếng hoặc tự đưa giấy vào vùng tương tác.
- **Skip/Retry/save/replay:** Theo mục 0. Xem hết hay bỏ qua đều KHÔNG tính là đã nhận cơ hội tutorial gameplay hoặc đã nhận giấy. Toàn màn 2 vẫn nonlethal; CPwell/phim đã xem không bật săn.
- **Acceptance/art/geometry:** Không lộ chữ dưới gờ; camera không xuyên đá/nước/che khuất. Sau skip nhanh, tutorial vòng giếng và fallback trước đình vẫn hoạt động, không chết hoặc bị buộc xem lại.

## 3. CS3 — Sân đình trống nhưng có hai lối lui

- **Thời điểm:** Màn 2 đã hoàn tất và nhiệm vụ 3 vừa mở tại ranh giới hợp lệ; không vì có CPwell hoặc đứng ở đình sớm. Phim xong mới trả điều khiển rồi mới cho nguy hiểm tiếp tục theo điều kiện đã duyệt.
- **Vai trò/nhịp:** Khoảng 12–15 giây. Khung thấp thấy mép sân và hiên, một dịch chuyển ngang ngắn gợi hai lối thông nhau, kết ở tờ giấy còn chưa đọc được dưới mái. Chuẩn bị người chơi đọc không gian trước nhịp căng đầu tiên, không cho đáp án đường chạy đầy đủ.
- **Props/hành động:** Cột bê tông mốc, hiên gỗ, khoảng sân và tờ tìm trẻ. Không diễn lượt săn, đặt ma ở một hướng hoặc cho ai chạy ngang sân trong khi simulation dừng.
- **Được phép/không tiết lộ:** Chỉ dùng những gì đã biết ở giếng; chưa đọc hộ họ Trần/họ Lê hoặc nhà ao từ giấy thứ hai. Không reveal vị trí ma hay cho xem toàn graph hai vòng từ trên cao.
- **Chữ/âm dự kiến:** Gió và tiếng kết cấu hiên mang tính không khí, không giả cue săn đang hoạt động. Phụ đề khi có nội dung nghe được; chưa literal mới. Cảnh báo săn thật bằng hình/chữ 5 m/3 giây là sự kiện gameplay riêng sau khi đã lấy lại điều khiển.
- **Pose vào/ra:** Giữ pose tại ranh giới mở nhiệm vụ, không đưa An lên hiên hoặc xoay camera FPS về hướng ma. Nếu có cảnh báo đang được bảo toàn ở biến thể sau này, thời gian còn lại giữ nguyên qua phim, không tự tiêu hoặc đặt lại.
- **Skip/Retry/save/replay:** Theo mục 0; skip không kích săn tức thời, không hoàn tất tutorial thay hoặc nhận giấy. Retry/Continue không lặp phim và không bỏ các điều kiện cảnh báo.
- **Acceptance/art/geometry:** Hai khoảng thoáng thực sự tồn tại từ góc hợp lệ; không xuyên cột hay cho chữ giấy đọc được. Kiểm snapshot đồng hồ và luật 4 điểm/frustum; sau điều khiển mới có cue săn thật, không lẫn audio phim với cảnh báo.

## 4. CS4 — Đường thẳng đã sập

- **Thời điểm:** Nhiệm vụ ngõ sau đình vừa mở sau giấy đình, hết săn đang hoạt động và ranh giới hợp lệ; tới ngõ trước đó không phát.
- **Vai trò/nhịp:** Khoảng 10–12 giây. Từ mảng tường sập chặn lối tới khe sáng rất hẹp giữa hai sân rồi dừng trước một cánh cửa thường. Đặt bài toán đường vòng, không chỉ đường giải trọn tuyến tới nhà ao.
- **Props/hành động:** Tường sập thật, chân cột mốc, cửa ván, dấu nước cao ở mức gợi ý đã được CAM-01 cho phép. Không tự mở cửa, gỡ chốt hoặc hoàn thành đường tắt.
- **Được phép/không tiết lộ:** Đã có thông tin nhà họ Trần bên ao từ giấy đình, có thể định hướng không gian đó; chưa tên hai anh em, nguyên nhân lũ được kể đầy đủ hoặc cận giấy ao. Không quay xuyên nhà để làm vô nghĩa khám phá.
- **Chữ/âm dự kiến:** Gió qua khe và tiếng vật liệu cũ, không thêm lời giải thao tác hay câu thoại tên mới. Không dùng tiếng bước chân giả như vị trí thật của ma.
- **Pose vào/ra:** Giữ nguyên pose lúc mở nhiệm vụ dù người chơi đi từ tuyến tắt; không đặt trước cánh cửa trong shot hoặc hướng sẵn về đường đúng.
- **Skip/Retry/save/replay:** Theo mục 0; không cấp checkpoint hiên nhà ao hoặc đánh dấu đã dùng Q/mở shortcut. Replay không biến thành bản đồ toàn tuyến.
- **Acceptance/art/geometry:** Tường sập/cửa/khe trong shot trùng mesh/collider/occluder thật; góc không lộ actor hoặc route ngoài nhiệm vụ. Sau skip vẫn tự chọn tuyến hợp lệ, không bị buộc bấm Q theo phim.

## 5. CS5 — Ngưỡng cửa căn nhà bên ao

- **Thời điểm:** Nhiệm vụ nhà ao vừa mở sau khi tìm được đường tới hiên; không vì đứng trước nhà từ sớm.
- **Vai trò/nhịp:** Khoảng 15–18 giây. Bắt đầu ở chân cột/đế đá có dấu cũ, tới ánh đèn dầu nơi gian ngoài rồi dừng ở đường mép cửa dẫn về bóng tối gian trong. Tạo cảm giác bước tới không gian riêng của gia đình, chưa thay việc tự mở hai gian và đọc giấy.
- **Props/hành động:** Cột cao mốc nứt, đế đá loe, mái xà tối và bàn thờ/đèn dầu nhìn từ phần không gian hợp lệ. Không di chuyển cửa/bàn thờ hoặc đưa người chơi vào phòng. Không quay dưới phản để dựng cảnh trẻ chết.
- **Được phép/không tiết lộ:** Đã biết nhà họ Trần bên ao; dấu nước tiếp tục gợi biến cố. Chưa đọc tên Văn Lộc/Văn Lâm, giấy thứ ba hoặc khẳng định diễn biến đêm nước lên trước khi người chơi đọc. Không đáp án đầy đủ ở vật thể nào.
- **Chữ/âm dự kiến:** Âm nhà vắng và giọt nước nếu được duyệt trong cảnh; chưa câu chữ mới hoặc lời người lớn. Không biến tiếng nước thành yêu cầu phải nghe để tiến.
- **Pose vào/ra:** Nguyên pose trên hiên lúc mở nhiệm vụ, giữ hướng ngắm/cúi/đèn pin thật; không tự quay vào gian trong, bật đèn hoặc thay pin.
- **Skip/Retry/save/replay:** Theo mục 0; không ghi đã đọc giấy ao hoặc completed pond. Phim xong không thay chính sách lớp đọc an toàn của CAM-01; hai loại giữ input đều phải dừng nguy hiểm đúng.
- **Acceptance/art/geometry:** Không xuyên tường/cửa đang đóng để nhìn bàn thờ/phản; góc dự phòng ngoài hiên nếu thế giới hiện tại không cho góc nội thất. Kiểm không rò tên từ texture và không có input dư tự tương tác cửa/giấy khi trả gameplay.

## 6. CS6 — Nhìn lại căn nhà bị bỏ sót

- **Thời điểm:** Nhiệm vụ bến ao vừa mở sau đủ ba giấy, hết săn đang hoạt động và ranh giới nhà → bến hợp lệ. Không phát ở bến khi tới sớm; đi tắt hợp lệ không bị buộc quay lại điểm dựng phim.
- **Vai trò/nhịp:** Khoảng 12–18 giây, là mục tiêu chưa đo. Primary gồm ba cận độc lập nối bằng cut/crossfade: **A** chốt/cầu đúng trạng thái thực; **B** dấu nước và cửa gian ngoài nhà ao; **C** đèn dầu/mép lối sang miếu. Không dùng một điểm nhìn nhà → đình/gian trong bị khuất, không pan/drone xuyên địa hình.
- **Props/hành động:** Cầu, lối bờ, nhà ao, cửa gian ngoài, đèn dầu và bờ miếu là vật thật trong cảnh. Không hạ cầu, mở cửa, dựng dòng lũ mới, di chuyển actor ma hoặc thêm người/trẻ trên màn hình. Mỗi primary có phương án thay cục bộ cùng vai trò nếu góc thật không hợp lệ; phương án đó phải qua 03/07 PRE/ảnh riêng.
- **Được phép/không tiết lộ:** Giữ đúng sự thật cũ: người lớn lo đưa người ra đình, tưởng hai anh em đã đi cùng; Cò vẫn trốn và chờ. Không thêm thuyền sơ tán, thủ phạm, ác ý của anh, tên mới hoặc vật chứng thứ tư. Không montage ba giấy ghép sẵn đáp án.
- **Chữ/âm dự kiến:** Dư âm vô danh ngắn có phụ đề đầy đủ, chỉ chuyển đạt sự thật nền; câu chữ/giọng thu cụ thể phải qua tranh biện và PRE riêng, chưa sản xuất literal ở dàn ý. Không có giọng dẫn toàn tri kể thêm.
- **Pose vào/ra:** Nguyên pose thật lúc nhiệm vụ bến mở hoặc tại đường tắt hợp lệ; camera từng cận không xoay đầu An, không đổi vị trí player, không tự bật đèn hoặc thay pin. Skip giữa shot/crossfade vẫn trả pose/focus/viewmodel đúng trước resume.
- **Skip/Retry/save/replay:** Theo mục 0. Dư âm có bản phụ đề/nội dung xem lại sau unlock kể cả bỏ qua. Không có điều kiện đã nghe/đã xem/xác nhận/camera để qua bờ miếu. Không bắt hạ cầu thừa hoặc trở lại bến vì đã đi tắt hợp lệ; Retry/Continue không tự kể lại.
- **Acceptance/art/geometry:** 03/07 phải đo/kiểm A, B, C và fallback cục bộ trên hình học, cửa/cầu, actor/occluder và ánh sáng hiện hữu, gồm F-off, pin yếu và beam khác hướng. Nếu không có góc hợp lệ hoặc thiếu sáng thật, track bị chặn và phải sửa cấu trúc/shot rồi PRE lại; không di chuyển công trình, xuyên tường hoặc dùng camera giả để đạt.
## 7. CS7 — Bài vị chưa có lời đáp

- **Thời điểm:** Nhiệm vụ miếu vừa mở sau màn 6 bằng tuyến hợp lệ, trước giao diện chọn tên. Không phát vì thăm miếu sớm hoặc mỗi lần chọn sai/Retry.
- **Vai trò/nhịp:** Khoảng 10–12 giây. Từ chân bàn/đèn dầu lên vùng tên đã mất nét trên bài vị rồi giữ một khoảng trống yên. Đây là ngưỡng phải tự quyết định, không là lời giải bằng montage.
- **Props/hành động:** Miếu, bài vị mất nét, ánh đèn dầu hiện hữu; không phục hồi chữ, đổi nét theo tiến trình, dựng mặt trẻ hoặc đổi ma/đường săn cho shot.
- **Được phép/không tiết lộ:** Có thể nhắc ở mức ý nghĩa rằng cần tìm đúng đứa đang trốn; không đọc tên đúng, hiển thị ba lựa chọn sớm, tô nổi một tên hoặc ghép journal thành đáp án thay người chơi. Không phát câu An gọi đúng hoặc lời đáp cuối.
- **Chữ/âm dự kiến:** Không khí tối giản, khoảng ngừng có chủ ý; nếu có chữ chỉ nội dung được review riêng, không lời giải. Tiếng đếm không bị cutscene tự kết thúc như thể đã resolved.
- **Pose vào/ra:** Nguyên pose bờ/sân miếu lúc mở nhiệm vụ; không đưa An vào reach bài vị hoặc quay đầu trực diện. Giao diện chọn tên chỉ mở do tương tác gameplay hợp lệ sau khi điều khiển trở lại.
- **Skip/Retry/save/replay:** Theo mục 0; không gửi lựa chọn/đánh giá readiness/đáp án trong phim. Skip không trở thành phím chọn tên; lần sai không tự phát lại CS7. Replay sau resolved không khôi phục tiếng đếm hoặc lượt săn đã chấm dứt trong gameplay.
- **Acceptance/art/geometry:** Bài vị thật vẫn mất nét, không có full name trong khung/phụ đề/âm thanh. Kiểm chốt cả ba tên sau phim vẫn cùng readiness và luật săn; phim không tự mở cổng hoặc tạo trạng thái đã giải.

## 8. CS8 — Lối đã mở, người chơi vẫn phải bước qua

- **Thời điểm:** Nhiệm vụ lối ra vừa mở SAU khi gọi đúng tên/resolved hợp lệ; cửa thoát đã được hậu quả gameplay mở. Người chơi có thể vẫn đứng ở miếu. Không kích khi chỉ thăm cổng, chọn sai hoặc Continue.
- **Vai trò/nhịp:** Khoảng 10–12 giây. Từ một ngọn đèn dầu trên lối tới phần cổng thoát đã mở nhìn từ phía trong xóm; nhịp chậm và yên hơn. Chỉ xác nhận có đường đi, không dựng hành trình An đã ra ngoài hoặc chạy camera qua cổng làm ending sớm.
- **Props/hành động:** Đường và cổng ở đúng trạng thái đã mở; không diễn mở cửa như một mutation của phim. Không đuổi ma, cho ma săn trả đũa hoặc dựng một bóng đe dọa mới ở đường lớn.
- **Được phép/không tiết lộ:** Tiếng đếm đã chấm dứt vì kết quả đúng trước phim; có thể cho cảm nhận khoảng yên ấy. Không phát lời đáp cuối của trẻ, màn kết hoặc thông báo An đã thoát trước khi player thật qua trigger cổng.
- **Chữ/âm dự kiến:** Gió/không gian yên, giảm lớp tiếng đếm theo trạng thái resolved có sẵn; chưa chữ mới. Lời đáp và dòng ending cũ chỉ dành cho sự kiện vượt cổng thật sau gameplay.
- **Pose vào/ra:** Trả đúng pose lúc giải xong ở miếu hoặc vị trí thực đã mở nhiệm vụ 8; tuyệt đối không dịch chuyển An tới lối ra, quay đầu về cổng hoặc ghi camera shot thành spawn.
- **Skip/Retry/save/replay:** Theo mục 0; giữ resolved và cửa mở, không tự ending. Retry/Continue không lặp tự động, không mất lời giải hoặc bật lại săn; replay không dùng camera phim để kích exit trigger.
- **Acceptance/art/geometry:** Sau phim/skip vẫn phải tự đi qua cổng; camera shot, manual replay hoặc save/reload không tính là player vượt cổng. Không nhạc/cue/hình báo một lượt săn mới, không cổng tự đóng hoặc nhiệm vụ bổ sung.

## 9. Nghiệm thu chung và phụ thuộc

- QA phải thử đủ tám trigger khi mở nhiệm vụ thật, không phát ở early terrain. Skip ngay khung đầu/giữa/cuối, tắt tiếng, reduced-motion, người chơi nhìn ngược/cúi hoặc tới từ đường tắt đều không mất pose/input và không lỗi tiến trình.
- So snapshot trước/sau từng phim và replay: player pose, clue/checkpoint/đáp án, ma, trạng thái bền vững của cửa/cầu và các đồng hồ gameplay giữ đúng trạng thái đã xác lập trước phim; chỉ cơ hội trình bày/replay hợp lệ có thể được ghi theo schema được duyệt sau. Không tự reset danger hoặc nhận một phần nhiệm vụ.
- Kiểm save cũ, restore giữa phim, skip qua nhiều mốc, yêu cầu phim khi reader/pause đang giữ input: không auto-queue tám phim, không phát spoiler, không chồng modal hoặc sai focus.
- Kiểm áp sát/capture, exposure/frustum, cảnh báo, pin/sạc và mọi clock gameplay trong thời gian input bị giữ. Không chạy ngầm, không cộng bù khi resume; input được trả trước nguy hiểm, skip không lọt thành E/F/di chuyển/chọn tên.
- Kiểm bằng cảnh realtime/pipeline game đang chạy, đúng art và geometry thực; không dùng mockup/video cũ/render chiếu sáng riêng làm bằng chứng. Agent tự xem ảnh/đoạn ghi, không gửi ảnh cho Claude. Điều kiện offline `file://`, dispose camera/listener/audio/assets tạm phải được review/kiểm thực tế, không do dàn ý chứng nhận.
- Thứ tự phụ thuộc: `00` ghi review/ledger và chia task; `02` PRE hợp đồng unlock/pause/camera restore/skip/checkpoint/replay/migration trước consumers; `01` cùng `09`/Claude duyệt chữ/thoại riêng khi có; `03/07` PRE/kiểm từng track và shot dự phòng; `04` PRE UI phụ đề/skip/accessibility/replay; `06` PRE âm thanh offline/cue lifetime; `02` tích hợp main đúng lease; `05/07/08` QA/kiểm toán/Gate khi source ổn định. Không tự giao ghi shared API song song thiếu thứ tự.

## 10. Delta đề xuất với CAM-01, chưa sửa spec cũ

- Bổ sung lớp trình bày tự động ở lần mở cả tám nhiệm vụ, không thay điều kiện hoàn tất, quyền khám phá sớm, thứ tự ba giấy hoặc kết thúc.
- Mở rộng chính sách an toàn khi mất input sang toàn bộ cutscene và mọi clock gameplay; giữ chính sách đọc an toàn riêng của nhà ao. Camera phim tách pose/FOV/gameplay frustum; không dùng cinematic để thay tutorial nhìn ma.
- CS2 không tính cơ hội tutorial; CS3 không dùng thời gian phim làm cảnh báo săn; CS5 không đọc hộ giấy thứ ba; CS7 không giải hộ tên; CS8 chỉ sau resolved và vẫn chờ player qua cổng thật mới ending.
- Nhịp phát hiện bến của CAM-01 được đề xuất cung cấp lần đầu bằng CS6 khi nhiệm vụ bến mở, vẫn có kênh xem lại và không gate nghe/xem/camera. Không thêm sự thật hoặc câu chữ literal ở bước này; cách kể bến/copy sản xuất cần review riêng.
- Thêm yêu cầu skip tức thì, không tự lặp Retry/Continue, replay phần đã mở, clear held inputs/restore focus và không auto-queue phim từ save cũ/tiến trình bỏ nhiều mốc. Dữ liệu hỗ trợ/save/seen flags/migration là phụ thuộc mới cần `02` PRE, không chốt field và không nhồi vào ba LandmarkId hiện có.
- Không tự thêm 80–160 giây phim vào mục tiêu thời lượng để chứng minh campaign dài; 10–20 giây/cảnh và 40–60 phút chơi chỉ là mục tiêu chưa đo. Chưa video asset, storyboard chi tiết, thoại, source hoặc Gate nào được hoàn tất bằng dàn ý này.

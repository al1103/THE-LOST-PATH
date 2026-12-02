# MA GIẤU — LẠC: cutscene mở đầu tám màn

- **Task:** `MGL-CAM-02`; ngày 2026-11-30; tác giả Lead `01`.
- **Trạng thái:** Spec thiết kế theo outline v2 đã qua Claude PRE; chưa có cinematic runtime, video asset, shot coordinates hoặc nghiệm thu hình ảnh/Gate.
- **Yêu cầu:** Tự mở một cutscene đầu mỗi nhiệm vụ trong cả tám màn; cinematic realtime từ chính cảnh 3D/pipeline của game, phụ đề tiếng Việt, bỏ qua tức thì và không bắt xem lại khi Retry/Continue.
- **Phạm vi:** Ý đồ từng cảnh, camera/ánh sáng/visibility, điều kiện trigger, pose/input/pause, save/replay và tiêu chí nghiệm thu. Không chọn API, field/schema, cơ chế renderer/rig/beam, tọa độ track, tài sản hoặc thoại literal mới.
- **Nguồn soạn có quyền ghi:** Worktree cô lập `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, theo [source authority](../../coordination/SOURCE-AUTHORITY-ISOLATED.json) và [leases](../../coordination/LEASES.json). Không ghi tài liệu này vào thư mục chính đang có writer ngoài phiên.

## Nguồn duyệt, ưu tiên và giới hạn

1. `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md` giữ quyền ưu tiên về công bằng, vật lý, offline, dispose, phong cách và quy trình.
2. [Truyện nền](2026-11-30-ma-giau-lac-narrative.md), SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`, cùng dữ liệu NAR-02B giữ nguyên sự thật, ba giấy, tên/lựa chọn và kết thúc đã duyệt.
3. [Chiến dịch tám màn](2026-11-30-ma-giau-lac-campaign.md), SHA256 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`, giữ thứ tự nhiệm vụ, điều kiện hoàn tất, khám phá sớm/đường tắt và tiến trình.
4. [Biên bản `01 ↔ 09`](../../reviews/ma-giau-lac/narrative-debate-mgl-cam-02.md) chốt vòng 2 `READY_FOR_CLAUDE` cho outline v2 SHA256 `ed65a641cee10d11f67c1da91dd01f895675f7a523be8048ccc9c4b8dbe0ac91`.
5. [Claude PRE v2](../../coordination/narrative-campaign/mgl-cam-02/02-cutscene-outline-v2-pre-review.md), CLI Exit `0`, PASS riêng global, CS1–CS8 và delta; [ledger](../../coordination/TASK-LEDGER.md) đã ghi/đọc lại trước khi giao viết spec.

**Ưu tiên riêng CS6:** Phần dàn cảnh của tài liệu này THAY đề xuất góc nhìn liên thông nhà ao → đình/gian trong khuất tại CAM-01 §8 bằng PRIMARY ba cận cảnh cục bộ độc lập A chốt/cầu → B dấu nước/cửa gian ngoài nhà ao → C đèn dầu/lối sang miếu, nối cut/crossfade. Không còn yêu cầu một điểm nhìn liên thông đó; không chỉnh vị trí công trình hoặc quay xuyên world để thực hiện đề xuất cũ. Đây là thay cách trình bày đã được Root/09/Claude duyệt, không đổi facts, giấy, điều kiện nhiệm vụ bến hoặc khả năng đi tắt của CAM-01. Bản CAM-01 cũ được giữ nguyên để bảo toàn lịch sử, không âm thầm sửa.

Mỗi cutscene nhắm khoảng 10–20 giây nếu xem hết; CS6 nhắm 12–18 giây. Tất cả là mục tiêu nhịp dựng chưa đo, không cam kết và không cộng thời gian phim để chứng minh gameplay đạt 40–60 phút. Bỏ qua không phụ thuộc độ dài hoặc cảnh quan trọng. Các nhãn CS1–CS8 là nhãn thiết kế trong tài liệu, chưa là ID runtime hoặc schema.

Các proof từng primary/fallback về hình học, torch variants và nguồn sáng thật CHƯA có trong spec này. `03/07` phải PRE/kiểm bằng ảnh realtime trước build track; `02/04` PRE renderer/rig/viewmodel/beam/input và schema riêng; `06` PRE âm thanh riêng. PASS dàn ý không chứng nhận các phần đó đã sẵn sàng.

## 0. Quy tắc chung áp dụng cho CS1–CS8

### 0.1. Trigger và thông tin

- Chỉ tự mở sau lần mở nhiệm vụ chính tương ứng trong một lượt chơi mới; không dựa vào việc đi vào địa hình sớm. CS1 theo lần bắt đầu lượt mới và nhiệm vụ 1 đã được mở, không chạy ở menu.
- Chỉ vào phim khi được quyền tạm giữ FPS input, không chồng reader, pause hoặc một modal khác. Cách chuyển quyền trình bày/chờ điểm hợp lệ phải do `02/04` PRE riêng; không giữ người chơi trong vòng chờ hoặc tự đóng một lớp đang đọc. Replay yêu cầu chuyển quyền có kiểm soát, không hai lớp cùng giữ input và không tự unpause nếu ngữ cảnh trước vẫn đang pause.
- Cutscene không tự mở nhiệm vụ sau, nhận giấy, giải câu đố, cấp checkpoint tương lai, mở cửa/hạ cầu hoặc thay đổi trạng thái ma. Mọi hậu quả gameplay của nhiệm vụ trước đã được xác lập hợp lệ trước khi phim bắt đầu.
- Nội dung chỉ dùng thông tin người chơi được phép có ngay đầu nhiệm vụ đó. Không đọc hộ giấy của nhiệm vụ đang bắt đầu hoặc quay sát texture để lấy chữ tương lai. Camera không xuyên cửa/tường, không dò vị trí ma hay cho nhìn từ sau vật che để thành radar.
- Những chi tiết cốt truyện bắt buộc có phụ đề tiếng Việt và kênh xem lại sau khi nhiệm vụ đã mở; bỏ qua vẫn được cung cấp kênh này. Mọi thoại/chữ sản xuất theo tiếng Việt của game, không dùng generic video default tiếng Anh. Replay chỉ cho phần đã mở, không liệt kê/tiết lộ nội dung các màn tương lai và không thành vật chứng tên thứ tư.

### 0.2. Camera, pose và thế giới

- Mỗi phim dùng camera trình bày riêng; pose vào là snapshot vị trí, yaw/pitch, FOV và tư thế đứng/cúi thực tế của người chơi tại lúc trigger, kể cả đường tắt hoặc khi đang nhìn hướng khác.
- Pose ra, dù hết phim, bỏ qua hay xem lại, trả đúng snapshot ấy; không teleport người chơi, đổi hướng đầu, thay tư thế hoặc đặt họ tới vị trí quay. Camera phim không thay camera dùng cho đánh giá nhìn thấy/frustum của AI.
- Quyết định trình bày thống nhất cho CẢ CS1–CS8: vì cả tám dùng camera trình bày khác FPS, giữ ẩn nhất quán phần hình học viewmodel tay và vỏ đèn pin FPS trong toàn bộ phim. Khi hết, skip, replay hoặc thoát lỗi phải khôi phục đúng trạng thái hiển thị viewmodel trước phim, trước khi resume gameplay; không mặc định bật hiện nếu trước đó nó đã ẩn.
- Việc ẩn chỉ áp dụng viewmodel FPS, tuyệt đối không ẩn world, ma, vật cản, nguồn sáng thật hoặc beam thật; không tắt SpotLight/beam theo việc ẩn vỏ đèn, không tạo beam giả gắn trước camera trình bày. Đây không phải cách chữa clipping tay/đèn trong gameplay. Cơ chế layer/renderer/tách bề mặt viewmodel khỏi light/beam phải do `02/04` PRE riêng; spec này không chọn API hay sửa cấu trúc rig.
- Không diễn lại bằng cách di chuyển/teleport ma, tua cảnh báo, khởi động săn hoặc đổi trạng thái cửa/cầu. Chuyển động chủ yếu là camera; chỉ cho cosmetic không tác động gameplay, ví dụ bụi/ánh đèn sẵn có. Không ẩn/di chuyển ma hoặc vật cản để làm đẹp shot.
- Mỗi shot chính VÀ shot dự phòng trong CẢ CS1–CS8 phải có góc/hình học và ánh sáng thật đủ cho mục đích kể chuyện được `03/07` kiểm bằng ảnh realtime của chính pipeline game. Không chỉ kiểm lúc đèn pin sáng và chiếu thuận: phải thử F đang tắt, pin yếu và beam chiếu hướng khác tại đúng trigger/pose thực. Không xuyên hình học, lộ actor/giấy quá mức hoặc giả định đèn dầu ở một góc chưa có trong world.
- Hai lý do độc lập để xét fallback: góc bị che/hình học không hợp lệ, HOẶC ánh sáng thật không đủ do các trạng thái torch trên. Chỉ cần một lý do xảy ra; không yêu cầu đồng thời cả hai. Chỉ chọn chi tiết cục bộ cùng vai trò từ world/nguồn sáng có thật của game, được PRE theo từng shot; không chuyển đèn pin, nguồn sáng, vật cản hoặc tăng sáng riêng để cứu cảnh, không chờ người chơi bật F/đổi pin/quay beam. Nếu cả primary và fallback chưa được chứng minh hợp lệ/đủ sáng thì chặn nghiệm thu track đó và quay lại phần review tương ứng, không gọi khung đen là đạt hoặc dùng fallback generic để bỏ qua một cấu trúc primary đã BLOCKED.
- `03/07` phải cung cấp bằng chứng shot-specific, trạng thái torch/pose/cửa, nguồn sáng hiện hữu, source hash và ảnh thật cho các biến thể hỗ trợ trước khi build track; chưa có bằng chứng ấy trong spec này. Không ảnh mockup, studio light, auto-F hoặc ánh sáng render riêng. CS6 dùng primary mới cụ thể tại mục 6, không còn phụ thuộc một góc liên thông nhà → đình.
- Không tự bật/tắt đèn pin hoặc đổi pin để chiếu sáng phim; không dựng ánh sáng studio khác game. Giữ toon, viền mực toàn cảnh, cel-shading, đèn pin/đèn dầu hiện hữu, chiaroscuro và sepia → đen. Không camera rung mạnh, flash/strobe hoặc chuyển động gây khó chịu; reduced-motion dùng góc tĩnh/crossfade thay pan/orbit mạnh; không strobe, rung giật hoặc giật FOV, vẫn bỏ qua ngay được.

### 0.3. Tạm dừng, bỏ qua và hoàn trả điều khiển

- Trong toàn bộ thời gian phim giữ input gameplay, dừng đồng bộ simulation và các đồng hồ liên quan: AI/di chuyển/quan sát ma, bắt giữ, cảnh báo, suy giảm/sạc/thay pin, gameplay/playtime và các survival timer nếu có trong phần đã được duyệt. Không tự thêm cơ chế survival mới. Chỉ đồng hồ trình bày phim/cosmetic được chạy.
- Không để camera phim làm tăng thời gian bị nhìn hoặc cho ma đổi chỗ. Không dùng phim để tiêu hết ba giây cảnh báo, hồi đầy pin hoặc xóa lượt săn. Khi bỏ qua/kết thúc, trả pose và điều khiển trước khi nguy hiểm tiếp tục từ đúng trạng thái/thời gian đã dừng, không cộng bù thời gian phim.
- Có thao tác bỏ qua bằng bàn phím và nút UI từ khung hình đầu tiên, không giữ phím/chờ logo/cảnh quan trọng hoặc xác nhận lần hai. UI phải có focus và dùng được khi tắt tiếng; thiết kế phím/nhãn sản xuất do `04` PRE riêng.
- Khi chuyển vào/ra phim phải clear held inputs và tiêu thụ input bỏ qua; không để phím giữ hoặc sự kiện dồn lọt thành mở cửa, di chuyển, bật đèn hoặc chốt tên khi phim đóng. Trả đúng pose và focus/input context trước khi nguy hiểm được resume; xử lý Q-peek tạm thời theo hợp đồng input/cửa do `02` PRE riêng, không tự toggle E/F hoặc lưu phím vào save. Hết/bỏ qua dừng sạch audio riêng của phim và listener/camera tạm, không để cue săn giả hoặc phụ đề phim tiếp tục phủ gameplay.

### 0.4. Retry, Continue, save và replay

- Mỗi đầu nhiệm vụ chỉ có một cơ hội tự phát trong lượt chơi; đã bắt đầu rồi bỏ qua vẫn không tự phát lại. Retry/Continue không ép xem lại phim đang dở hoặc phim của nhiệm vụ đã mở; vẫn có replay tự chọn.
- Với save cũ hoặc tiến trình đã qua nhiều mốc, không xếp các phim đã lỡ thành chuỗi tự phát, không phát cảnh tương lai/spoiler để bù. `02` phải giải quyết eligibility/đồng bộ các trường hợp này ở PRE contracts/migration, không tự đặt default seen flags trong spec này.
- Save/đóng game giữa phim không làm mất nhiệm vụ, đổi pose hoặc tạo vòng lặp tự phát khi Continue. Restore phục hồi gameplay hợp lệ, không serialize camera trình bày thành pose người chơi. Phần checkpoint, seen/migration/đồng bộ save thuộc `02` PRE riêng; spec này không đặt tên field hoặc thuật toán lưu.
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
- **Vai trò/nhịp:** Primary mới khoảng 12–18 giây, vẫn trong mục tiêu 10–20 giây chưa đo. BA cận cảnh cục bộ độc lập, nối bằng cut/crossfade: (A) chốt/cầu đang đúng trạng thái thực → (B) dấu nước/cửa gian ngoài nhà ao → (C) đèn dầu/lối sang miếu. Mỗi shot có một vùng nhìn cục bộ riêng; không pan/orbit/drone qua địa hình để nối chúng. Không kéo dài chỉ để giữ 18–20 giây của bản cũ.
- **Primary A — cái chốt và trạng thái lối qua:** Cận chốt tại đầu cầu và một phần ván/khớp cầu trong cùng khu vực; chỉ nhận diện thao tác mở đường sẽ do người chơi làm sau. Không hạ cầu, kéo dây hoặc cập nhật trạng thái vật lý trong phim. Nếu cầu đã mở hoặc người chơi đã tìm được đường tắt hợp lệ, chỉ quay trạng thái thực hiện tại; không reset cầu, dựng lại trở ngại hoặc ép thao tác thừa để giống shot. Góc dự phòng riêng của A chỉ đổi sang cận phần ván/khớp ở cùng đầu cầu khi đã chứng minh có ánh sáng thật, không thay bằng cảnh toàn bến.
- **Primary B — dấu tích căn nhà:** Cut/crossfade tới cận dấu nước trên cột sát cửa gian ngoài nhà ao; shot đứng yên hoặc dịch rất ngắn tại chỗ. Không nhìn xuyên cửa, vào gian trong, xuống phản hoặc cần thấy đình trong cùng khung. Góc dự phòng riêng của B là chi tiết ngưỡng/cánh cửa gian ngoài có dấu cũ trong cùng căn nhà, với ánh sáng thực đã được chứng minh; không hồi phục chữ hay đưa giấy tên vào khung. Liên hệ cảm xúc do dựng nối và nội dung dư âm, không khẳng định các địa điểm đang cùng một trục nhìn.
- **Primary C — còn một lối để đi tìm:** Cut/crossfade tới cận đèn dầu và mép lối sang miếu ở khu hiện tại. Không cần nhìn thấy toàn miếu, không bay qua cầu/cổng, không đưa player sang bờ bên kia. Góc dự phòng riêng của C là chân đèn và mép lối trong cùng vùng sáng thật nếu góc rộng hơn không hợp lệ; không bổ sung nguồn sáng chỉ cho phim.
- **Props/hành động:** Các props thuộc cảnh game khi được dựng/PRE hợp lệ; hiện chưa có chứng minh shot hoặc nguồn sáng của bến/đình. Chỉ camera trình bày đổi giữa ba vị trí qua cut/crossfade; player/ma/cầu/cửa/beam thật không di chuyển hoặc đổi trạng thái để diễn cảnh. Không dựng dòng lũ mới, đám người hoặc trẻ bị bỏ lại trên màn hình. Viewmodel FPS ẩn/restore đúng chính sách chung, không kéo theo tắt đèn hay beam thật.
- **Được phép/không tiết lộ:** Giữ đúng sự thật cũ: người lớn lo đưa người ra đình, tưởng hai anh em đã đi cùng; Cò vẫn trốn và chờ. Không thêm thuyền sơ tán, thủ phạm, ác ý của anh, tên mới hoặc vật chứng thứ tư. Không montage ba giấy ghép sẵn đáp án để chọn hộ. Shot B không là bằng chứng rằng đứng tại bến thật có thể nhìn xuyên thấy gian trong hay đình.
- **Chữ/âm dự kiến:** Dư âm vô danh ngắn có phụ đề đầy đủ, chỉ chuyển đạt sự thật trên; câu chữ/giọng thu cụ thể phải qua tranh biện và PRE riêng, chưa sản xuất literal ở spec này. Không giọng dẫn toàn tri thêm sự thật; nhịp dựng nối ba cận cảnh không tạo một sự kiện lịch sử mới.
- **Pose vào/ra:** Nguyên pose thật lúc nhiệm vụ bến mở hoặc tại đường tắt hợp lệ; không xoay đầu An hoặc đổi vị trí sang đầu cầu/cửa trong shot. Ba vị trí camera trình bày không là tọa độ/spawn người chơi. Không còn yêu cầu có một điểm nhìn liên hệ nhà → đình/gian trong khuất, không drone pan, tween xuyên world hoặc khẳng định góc ấy đã đo.
- **Skip/Retry/save/replay:** Theo mục 0. Dư âm có bản phụ đề/nội dung xem lại sau unlock kể cả bỏ qua. Không có điều kiện đã nghe/đã xem/xác nhận/camera để qua bờ miếu. Không bắt hạ cầu thừa hoặc trở lại bến vì đã đi tắt hợp lệ; Retry/Continue không tự kể lại. Skip ở bất kỳ shot/crossfade nào vẫn restore pose/focus/viewmodel chính xác trước resume.
- **Acceptance/art/geometry:** Primary ba shot A/B/C và các phương án cục bộ cụ thể phải được `03/07` PRE/kiểm bằng ảnh thật trước build, bao gồm F-off/pin yếu/beam hướng khác và nguồn sáng hiện hữu của từng nơi; không tự coi chúng đã hợp lệ vì gần đồ vật. Không cần hoặc thay thế ngầm bằng một góc liên thông nhà → đình. Không có ánh sáng hợp lệ cho một shot/phương án thì chặn nghiệm thu track tương ứng, review lại, không auto-F hoặc đèn studio. `05` vẫn thử muted, skip frame đầu/giữa crossfade, reduced-motion, bỏ replay, đi tắt và không hạ cầu nếu đã có đường khác: tiến miếu đúng CAM-01, không clue/đáp án mới hoặc mutation cầu/cửa/ma.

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
- Kiểm cho CẢ tám CS việc viewmodel tay/vỏ đèn ẩn nhất quán chỉ ở camera trình bày và restore đúng trạng thái trước phim; world/ma/vật cản/nguồn sáng/beam thật không bị ẩn. Đây không thay QA clipping FPS trong gameplay.
- Kiểm primary/fallback từng shot bằng ảnh thật ở F-off, pin yếu và beam khác hướng với nguồn sáng game hiện hữu; không dùng fallback generic để tuyên bố primary CS6 cũ đã hợp lệ.
- Kiểm bằng cảnh realtime/pipeline game đang chạy, đúng art và geometry thực; không dùng mockup/video cũ/render chiếu sáng riêng làm bằng chứng. Agent tự xem ảnh/đoạn ghi, không gửi ảnh cho Claude. Điều kiện offline `file://`, dispose camera/listener/audio/assets tạm phải được review/kiểm thực tế, không do spec này chứng nhận.
- Thứ tự phụ thuộc: `00` ghi review/ledger và chia task; `02` PRE hợp đồng unlock/pause/camera restore/skip/checkpoint/replay/migration trước consumers; `01` cùng `09`/Claude duyệt chữ/thoại riêng khi có; `03/07` PRE/kiểm từng track và shot dự phòng; `04` PRE UI phụ đề/skip/accessibility/replay; `06` PRE âm thanh offline/cue lifetime; `02` tích hợp main đúng lease; `05/07/08` QA/kiểm toán/Gate khi source ổn định. Không tự giao ghi shared API song song thiếu thứ tự.

## 10. Điều chỉnh CAM-01 và phạm vi áp dụng

- Bổ sung lớp trình bày tự động ở lần mở cả tám nhiệm vụ, không thay điều kiện hoàn tất, quyền khám phá sớm, thứ tự ba giấy hoặc kết thúc.
- Mở rộng chính sách an toàn khi mất input sang toàn bộ cutscene và mọi clock gameplay; giữ chính sách đọc an toàn riêng của nhà ao. Camera phim tách pose/FOV/gameplay frustum; không dùng cinematic để thay tutorial nhìn ma.
- CS2 không tính cơ hội tutorial; CS3 không dùng thời gian phim làm cảnh báo săn; CS5 không đọc hộ giấy thứ ba; CS7 không giải hộ tên; CS8 chỉ sau resolved và vẫn chờ player qua cổng thật mới ending.
- Nhịp phát hiện bến của CAM-01 được đề xuất cung cấp lần đầu bằng CS6 khi nhiệm vụ bến mở, vẫn có kênh xem lại và không gate nghe/xem/camera. Không thêm sự thật hoặc câu chữ literal ở bước này; câu chữ/thoại sản xuất của nhịp bến cần review riêng. Primary CS6 v2 đổi phần trình bày góc liên hệ không gian sang montage ba cận cảnh độc lập, không còn đòi một điểm nhìn nhà → đình/gian trong khuất như hình ảnh đề xuất trước; delta này đã qua PRE v2 về thiết kế, không âm thầm sửa CAM-01 hoặc khẳng định world đã đáp ứng.
- Thêm yêu cầu skip tức thì, không tự lặp Retry/Continue, replay phần đã mở, clear held inputs/restore focus và không auto-queue phim từ save cũ/tiến trình bỏ nhiều mốc. Dữ liệu hỗ trợ/save/seen flags/migration là phụ thuộc mới cần `02` PRE, không chốt field và không nhồi vào ba LandmarkId hiện có.
- Không tự thêm 80–160 giây phim vào mục tiêu thời lượng để chứng minh campaign dài; 10–20 giây/cảnh và 40–60 phút chơi chỉ là mục tiêu chưa đo. Chưa video asset, storyboard chi tiết, thoại, source hoặc Gate nào được hoàn tất bằng spec này.

## 11. Ma trận nghiệm thu trước triển khai và trước bàn giao

### 11.1. Hai nguyên nhân fallback là điều kiện độc lập

| Góc/hình học của primary | Ánh sáng thật của primary | Yêu cầu kết quả |
| --- | --- | --- |
| Hợp lệ | Đủ cho vai trò shot | Chỉ dùng primary nếu mọi giới hạn tiết lộ/visibility khác cũng được proof. |
| Không hợp lệ | Đủ | Xét fallback riêng đã PRE/proof; không đợi có thêm lỗi thiếu sáng. |
| Hợp lệ | Không đủ | Xét fallback riêng đã PRE/proof; không auto-F, đổi pin, quay beam hoặc thêm đèn studio. |
| Không hợp lệ | Không đủ | Chỉ dùng fallback nếu chính fallback đủ góc/ánh sáng/giới hạn tiết lộ; không có phương án đạt thì track chưa đủ điều kiện nghiệm thu. |

Không dùng một khung gần như đen, một câu mô tả hoặc generic fallback để gắn nhãn đã đạt. Fallback cũng là shot thật có điều kiện riêng, không được miễn proof hoặc làm cớ giữ primary CS6 v1 đã bị chặn.

### 11.2. Gói proof cho mọi primary và fallback

- `03/07` nêu định danh thiết kế của shot, vai trò, trạng thái cửa/cầu liên quan, vị trí và hướng torch thực, nguồn sáng game hiện hữu, biến thể pin/đèn và source hash của cảnh/probe. Các thông số dựng cụ thể thuộc PRE tiếp theo, không được tài liệu này tự điền.
- Chụp ảnh probe realtime bằng đúng renderer/post-process/material/lighting của game ở primary và phương án dự phòng, không chỉ shot thuận lợi có đèn pin bật. F-off, pin yếu và beam khác hướng là các biến thể bắt buộc kiểm; ghi rõ điều kiện nào dùng primary, điều kiện nào dùng fallback hoặc bị chặn.
- Viewmodel chỉ ẩn phần hình học tay/vỏ đèn theo chính sách trình bày. Các ảnh/probe phải bảo toàn world/ma/vật cản/nguồn sáng/beam thật, không dùng ẩn vật cản hoặc tăng sáng riêng để tạo góc đẹp. QA clipping FPS vẫn là bài kiểm khác, không được xóa P1 của gameplay vì cutscene đã ẩn viewmodel.
- CS6 nộp proof riêng A, B, C và từng phương án cục bộ được chọn. Không nộp một ảnh toàn cảnh thay cả ba; không tuyên bố một góc liên thông nhà → đình đã được đo. Khả thi của từng shot mới được chốt sau khi cảnh/nguồn sáng liên quan thực sự tồn tại và có bằng chứng.
- Agent mở và tự xem nội dung ảnh/đoạn ghi, đánh giá tỷ lệ, tiếp xúc, clipping, ánh sáng, chữ ngoài ý muốn, outline toàn cảnh/cel-shading/chiaroscuro/sepia. Không gửi ảnh cho Claude và không dùng grep shader hoặc tests xanh làm nghiệm thu hình ảnh.

### 11.3. Gói kiểm chức năng và an toàn

| Nhóm case | Tiêu chí bắt buộc |
| --- | --- |
| Tám intro | Mỗi nhiệm vụ mở hợp lệ trong lượt mới có đúng một cơ hội auto intro; early terrain không phát. CS1 không chạy ở menu; CS2 không cấp tutorial credit; CS7 không giải tên; CS8 không gây ending sớm. |
| Quyền input | Reader/pause/modal đang giữ quyền không bị chồng phim hoặc tự đóng; replay chuyển quyền có kiểm soát. Không treo ở pending intro, không tự unpause một ngữ cảnh còn pause. |
| Skip | Bỏ qua từ frame đầu, giữa shot và giữa cut/crossfade bằng bàn phím/nút UI; không chờ/giữ/xác nhận hai lần. Clear held inputs, tiêu thụ phím skip; không phát E/F/Q, di chuyển hoặc submit tên dồn khi ra phim. |
| Pose/focus | Mở ở hướng bất kỳ, đứng/cúi, đường tắt hoặc replay vẫn trả đúng snapshot vị trí/yaw/pitch/FOV/tư thế và focus/input context. Không ghi camera trình bày thành player spawn/pose. |
| Viewmodel | Ban đầu hiện hoặc ẩn đều restore đúng trước resume; hết/skip/replay/lỗi không để tay/vỏ đèn ở camera khác hoặc làm mất chúng ở gameplay. Không tắt/ẩn nguồn sáng/beam thật cùng vỏ đèn. |
| Pause đồng hồ | Snapshot player/AI/ma/capture/exposure/frustum/warning/pin/sạc/gameplay/playtime và các survival timer đã có; giữ nguyên khi input bị giữ, không chạy ngầm/cộng bù/reset để được lợi. Trả điều khiển trước tiếp tục nguy hiểm. |
| Ma/cửa/cầu | Không teleport/move ma hoặc đổi trạng thái bền vững cửa/cầu cho phim; xử lý Q-peek tạm theo hợp đồng đã PRE, mesh/collider/occluder đồng bộ. Camera phim không kích logic AI hoặc exit trigger. |
| Save/Continue/Retry | Giữa phim, sau skip, save cũ thiếu dữ liệu trình bày hoặc qua nhiều mốc không auto-queue các phim đã lỡ, không lặp khi Continue/Retry, không mất nhiệm vụ hoặc phát spoiler. `02` phải chốt tương thích/migration trước consumers. |
| Replay/thông tin | Chỉ phần đã mở, không tiến mission/clue/đáp án; nội dung bắt buộc xem lại được kể cả skip. CS6 không buộc nghe/chờ/xác nhận/camera, không yêu cầu trở lại bến/hạ cầu thừa khi đã đi tắt. |
| Âm/chữ | Tắt tiếng vẫn hiểu thông tin được phép; phụ đề Việt, không đọc hộ giấy. Audio phim dừng đúng khi skip/ra; không cue săn giả, radar âm, lời đáp cuối hoặc dòng ending trước trigger thật. |
| Accessibility | Reduced-motion dùng góc tĩnh/crossfade, không strobe/giật FOV; skip và focus-visible/điều hướng bàn phím có thể dùng ngay. Không buộc camera người chơi quay theo shot khi trở lại. |
| Offline/lifecycle | Tất cả hoạt động dưới `file://`, không request mạng ngoài; camera/listener/audio/material/texture/track resource tạm được thu hồi đúng `dispose()`/`stop()`, không nhân đôi qua replay/start/stop. |

Luật công bằng gameplay giữ nguyên: bốn điểm mẫu và frustum +12°, dừng tối đa 2 giây rồi lùi không quá 0.8 m/s; cảnh báo ít nhất 5 m/tối thiểu 3 giây; bắt chỉ ở tối đa 1.1 m khi khuất nhìn. Cửa 0°/18°/90° giữ ưu tiên E/Q; cutscene không thay các luật ấy hoặc biến 10–20 giây phim thành cảnh báo đã đủ. Hai màn đầu vẫn nonlethal, chỉ xem/skip CS2 không thay cơ hội tutorial gameplay của CAM-01.

## 12. Thứ tự phụ thuộc, quyền ghi và bước chặn

| Thứ tự | Chủ sở hữu | Phần phải được review/kiểm trước khi tiêu thụ |
| --- | --- | --- |
| 1 | `00` | Ghi bằng chứng/PRE/ledger và giao phần nhỏ theo lease ở source authority hiện hành; không lấy PASS tài liệu để cho phép mọi module ghi cùng lúc. |
| 2 | `02`, `00` | PRE hợp đồng unlock/eligibility, input/pause ownership, pose/focus restore, skip, replay, checkpoint/seen/migration/save cũ và failure paths. Grep hết consumers; shared contract đi trước nơi tiêu thụ, cập nhật kiến trúc theo owner. |
| 3 | `01`, `09` | Khi có nhu cầu copy/thoại mới, tranh biện/review đúng phạm vi và Claude trước sản xuất; giữ nguyên ba giấy/đáp án. Spec hiện tại chỉ cho ý nghĩa/giới hạn, không thay approval của literal mới. |
| 4 | `03`, `07` | PRE từng primary/fallback/local camera intent, hình học và nguồn sáng; proof ảnh actual game theo mục 11 trước build track. Chưa proof thì không certify shot hoặc asset, không tự dời công trình cho camera. |
| 5 | `02`, `04` | PRE renderer/camera/rig/viewmodel-only visibility/light/beam channels, UI phụ đề/skip/replay/accessibility/focus/input và restoration; không làm mất nguồn sáng thật hoặc dùng hide sửa gameplay clipping. |
| 6 | `06` | PRE audio/cue/voice lifecycle, nội dung đã duyệt, phụ đề khi muted và offline; không để audio phim giả cảnh báo hoặc chạy tiếp sau skip. |
| 7 | `02`, `04`, `03`, `06` | Sau hợp đồng/proof/asset approval tương ứng, tích hợp theo thứ tự `00` giao, mỗi tệp một writer. `main.ts` thuộc `02`; không nhập module ngoài ranh giới kiến trúc hoặc tự thực hiện schema mới từ tài liệu. |
| 8 | `05`, `07`, `08`, `00` | Nguồn ổn định/freeze, kiểm chức năng, ảnh, geometry/fairness/lifecycle/offline; review độc lập đúng Gate, chặn P0/P1. Không lấy một intro đạt hoặc các test data làm bằng chứng tám phim/campaign đã xong. |

Các phần độc lập chỉ chạy song song khi `00` xác định không chồng lease và API dùng chung đã ổn định. Bộ kiểm runtime tương ứng phải có lệnh/Exit thực, snapshot/hash và artifact phù hợp với phần source được nghiệm thu. Docs-only spec này không chạy thay các bài kiểm đó hoặc xác nhận nguồn của một writer khác.

## 13. Lịch sử duyệt và ranh giới bàn giao

- V1 giữ nguyên kết luận Claude BLOCKED global camera/viewmodel và primary CS6 phụ thuộc góc liên thông chưa có proof; không lấy các PASS riêng v1 làm phép triển khai.
- V2 quyết định viewmodel-only hide/restore cho cả tám cảnh; mở rộng fallback cho thiếu sáng HOẶC góc không hợp lệ độc lập; đổi thật primary CS6 sang ba cận cảnh A/B/C. `09` vòng 2 READY và Claude PRE toàn v2 PASS đã được `00` ghi trước khi giao viết tài liệu này.
- Chỉ spec thiết kế được hoàn tất trong lần bàn giao này. Chưa shot coordinates, API/field/schema, asset/voice literal, track/runtime, proof ảnh/nguồn sáng, số đo thời lượng hoặc chữ ký Gate nào được tạo bởi việc viết spec.
- CAM-01, truyện nền và NAR-02B được giữ byte-exact. Tài liệu này nêu rõ phần staging CS6 thay đề xuất cũ; facts, mission completion, đường tắt, ba giấy và yêu cầu player thật qua cổng để ending không đổi.
- Nếu cách triển khai định đổi camera intent, phạm vi thông tin, an toàn input/pause hoặc các điều kiện đã duyệt, dừng phần đổi để PRE lại trước khi làm. Không tự nới spec để hợp thức hóa thiếu sáng, clipping, góc không có thật hoặc kết quả tests.

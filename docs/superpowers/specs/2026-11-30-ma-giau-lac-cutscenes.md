# MA GIẤU — LẠC: đặc tả cutscene mở đầu tám màn

- **Task:** `MGL-CAM-02`; Lead `01`; ngày 2026-12-01.
- **Trạng thái:** Đặc tả thiết kế sau Claude PRE; chưa triển khai runtime, scene, UI, âm thanh hoặc tài sản nghe nhìn; chưa ký Gate.
- **Outline nguồn:** `docs/coordination/narrative-campaign/mgl-cam-02/outline-v2-recovered.md`, SHA256 `d47ffbb819b004f15d0ec4e9c1a88191bece8a16db1142550b7879c80ba3141f`.
- **Review nguồn:** Claude PRE Exit `0`, kết luận `PASS`, lưu tại `docs/coordination/narrative-campaign/mgl-cam-02/02-cutscene-outline-v2-recovered-pre-review.md`.
- **Baseline giữ nguyên:** campaign `2026-11-30-ma-giau-lac-campaign.md` SHA256 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; narrative `2026-11-30-ma-giau-lac-narrative.md` SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`.

## 1. Phạm vi, nguồn và thứ tự ưu tiên

Đặc tả này chuyển outline CAM-02 v2 thành yêu cầu thiết kế có thể bàn giao. Nó mô tả lifecycle trình bày, ranh giới thông tin, pose, hành vi khi bỏ qua, replay, save/Continue/Retry và vai trò của tám cutscene (`CS1`–`CS8`). Các cutscene là cinematic realtime từ cảnh 3D và pipeline offline của game; không phải video/ảnh dựng ngoài hoặc tài nguyên tải mạng.

Thứ tự ưu tiên là `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, narrative nền, campaign CAM-01, rồi đặc tả này. Khi một yêu cầu cinematic xung đột với luật cửa, ma, save, đèn pin, dispose, offline hoặc công bằng, luật nền được giữ và cutscene phải đổi cách trình bày.

Đặc tả này không tạo `StoryClueId`, `CheckpointId`, trường save, cờ đã xem, API, tọa độ shot, layer renderer, vật liệu, asset âm thanh, câu thoại/phụ đề literal hay logic gameplay mới. Các phần đó chỉ được chốt trong PRE riêng của `02`, `03/07`, `04`, `06` và khi cần `01/09`.

## 2. Nguyên tắc chung cho mọi cutscene

### 2.1. Điều kiện mở và thông tin được phép

Mỗi cutscene chỉ tự phát một lần khi nhiệm vụ chính tương ứng vừa được mở trong một lượt chơi mới. Việc người chơi đi sớm vào địa hình, đứng gần đạo cụ, Retry hoặc Continue không tự mở phim. `CS1` gắn với lần bắt đầu lượt mới sau khi nhiệm vụ đầu tiên đã mở; không chạy ở menu.

Nhiệm vụ được mở theo điều kiện campaign. Mở nhiệm vụ là sự kiện tiến trình hợp lệ, khác với việc người chơi đi vào khu vực. Cutscene không được mở nhiệm vụ sau, nhận giấy, cấp clue, ghi checkpoint tương lai, hoàn tất tương tác, mở cửa/cầu, thay trạng thái ma, thay trạng thái săn hoặc chuyển phase kết thúc.

Mỗi phim chỉ dùng thông tin người chơi đã được phép biết tại đầu nhiệm vụ đó. Camera không đọc hộ giấy của nhiệm vụ đang bắt đầu, không zoom texture để lộ chữ tương lai, không nhìn xuyên cửa/tường, không dò vị trí ma và không đặt người xem sau vật che để biến góc quay thành radar. Phụ đề tiếng Việt và kênh xem lại chỉ chứa phần nội dung đã mở; bỏ qua không làm mất quyền xem lại. Không liệt kê nội dung các màn tương lai và không biến cutscene thành vật chứng thứ tư.

### 2.2. Camera, pose và viewmodel

Khi trigger, hệ thống chụp lại pose chơi thực tế: vị trí, hướng nhìn, góc nhìn và tư thế đứng/cúi. Pose này có hiệu lực dù người chơi tới từ đường tắt, nhìn ngược, đang cúi hoặc đang ở hướng khác với hướng cinematic. Camera trình bày là camera riêng; nó không thay camera dùng cho frustum, visibility và đánh giá công bằng của AI.

Trong lúc camera trình bày khác góc FPS, chỉ hình học viewmodel tay và vỏ đèn pin được ẩn theo visibility đã chụp trước đó. Không ẩn world, ma, vật cản, nguồn sáng hoặc beam thật; không dựng beam giả để cứu shot. Khi hết, skip, replay hoặc lỗi, visibility của viewmodel phải trở lại đúng giá trị trước phim trước khi gameplay tiếp tục. Cơ chế layer/renderer cụ thể thuộc PRE của `02/04`.

Cutscene không teleport người chơi, đổi hướng đầu, đổi tư thế, đổi vị trí spawn hoặc đặt camera trình bày thành vị trí gameplay. Kết thúc và bỏ qua đều trả đúng pose đã chụp. Chuyển động chủ yếu là camera; chỉ được dùng cosmetic không tác động gameplay như bụi hoặc ánh đèn đã có trong cảnh. Không di chuyển ma, vật cản, cửa, cầu hoặc đạo cụ để làm đẹp.

Mỗi shot chính và fallback cục bộ phải được kiểm bằng pipeline gameplay thật ở nguồn ổn định. Bằng chứng phải ghi source hash, pose vào/ra, cửa/cầu, trạng thái đèn pin, tình trạng pin và hướng beam. `03/07` kiểm tra không xuyên hình học, không lộ actor hoặc giấy ngoài ranh giới, và kiểm cả trường hợp thiếu sáng thật. Không tự bật đèn pin, đổi pin, dời beam, tăng ambient/studio, dựng ánh sáng thay thế hoặc chấp nhận khung đen để che lỗi. Fallback chỉ thay đúng shot hoặc cận không hợp lệ, giữ nguyên vai trò thông tin, và phải qua PRE riêng; không dùng một fallback chung để che lỗi nhiều cảnh.

Toàn bộ phim giữ phong cách toon/graphic-novel kinh dị của game: viền mực toàn cảnh, cel-shading phẳng, chiaroscuro, đèn pin/đèn dầu thật và palette sepia → đen. Không rung mạnh, flash, strobe, giật FOV hoặc chuyển động gây khó chịu. Reduced-motion dùng góc tĩnh hoặc crossfade thay pan/orbit mạnh nhưng vẫn giữ nội dung, pose và skip tức thì.

### 2.3. Giữ input, đồng hồ và nguy hiểm

Chỉ vào phim khi gameplay đã giao quyền trình bày hợp lệ và không có reader, pause hoặc modal khác giữ input. Nếu điều kiện chưa hợp lệ, không giữ người chơi trong vòng chờ; gameplay tiếp tục theo trạng thái trước đó hoặc yêu cầu thao tác hợp lệ theo hợp đồng runtime. Replay cũng phải có quyền trình bày riêng, không chồng lớp và không tự unpause ngữ cảnh cũ.

Trong toàn bộ thời gian giữ input gameplay, dừng đồng bộ simulation và mọi đồng hồ gameplay đã tồn tại: di chuyển/quan sát ma, relocation, bắt giữ, cảnh báo, playtime, pin/sạc/thay pin và survival timer. Chỉ đồng hồ trình bày/cosmetic được chạy. Camera không làm ma đổi chỗ, không kéo dài thời gian bị nhìn, không tiêu ba giây cảnh báo, không hồi pin và không xóa lượt săn.

Trước khi vào phim, khi skip, khi kết thúc và khi lỗi, phải clear held input và tiêu thụ input dùng để skip. Phím giữ hoặc sự kiện dồn không được lọt thành đi, mở cửa, peek, bật đèn, đọc giấy hoặc chọn tên khi phim đóng. Q-peek, E, F và tương tác cửa tuân hợp đồng `02`; cutscene không tự toggle hoặc lưu phím. Focus UI/gameplay được trả trước khi nguy hiểm resume.

Phim có thao tác skip bằng bàn phím và nút UI từ khung hình đầu tiên, không logo chặn, không chờ xác nhận lần hai. Skip ở đầu, giữa hoặc cuối đi cùng đường hoàn trả pose, input, visibility và phụ đề. Audio/cue/listener/camera tạm của phim dừng sạch khi skip hoặc kết thúc, không để phụ đề hay cue phim đè gameplay.

### 2.4. Retry, Continue, save và replay

Mỗi nhiệm vụ chỉ có một lần tự phát trong lượt chơi. Xem hết hoặc bỏ qua đều không tự phát lại. Retry/Continue không ép xem phim đang dở, không phát lại phim của nhiệm vụ đã mở và không xếp chuỗi phim để bù cho save cũ hoặc tiến trình đã qua nhiều mốc.

Save/đóng game giữa phim phải phục hồi tiến trình gameplay hợp lệ, không lưu camera cinematic thành pose người chơi, không làm mất nhiệm vụ và không tạo vòng lặp tự phát khi Continue. Eligibility, seen flags, migration, checkpoint và tương thích save cũ do `02` chốt trong PRE contracts; không đặt tên field hoặc thuật toán ở đây. Khóa `ma-giau-lac-save-v1`, discriminator và version nền giữ nguyên.

Replay chỉ do người chơi chọn sau khi phần tương ứng đã mở. Replay không tiến nhiệm vụ, cấp clue, đổi đáp án, mở cửa/cầu, làm sống lại săn hoặc tính là đã vượt cổng. Replay chịu cùng luật pause, skip, pose, viewmodel, thông tin, offline và dispose; không thể dùng để dò nội dung tương lai.

## 3. CS1 — Cổng và tiếng đếm chưa rõ

- **Trigger:** Nhiệm vụ 1 vừa mở trong lượt mới, trước hướng dẫn gameplay đầu tiên; không ở menu, Retry, Continue hoặc khi chỉ đứng gần cổng.
- **Mục tiêu trình bày:** Dẫn mắt từ bánh xe kéo gãy và mép họa đồ tới cổng tre, đèn dầu và khoảng ngõ tối. Nhịp mục tiêu 12–15 giây, không bay qua toàn làng.
- **Thông tin được phép:** Chỉ gợi có lối vào xóm và dấu hiệu có trẻ. Không lộ ba giấy, họ/tên trẻ, nước dâng, nhà ao, miếu, đáp án hoặc vị trí ma.
- **Đạo cụ/hành động:** Dùng xe kéo, họa đồ, cổng tre mục và đèn dầu thật. Camera không cầm họa đồ hộ An, không mở cổng hoặc biến một đạo cụ thành tương tác đã hoàn tất.
- **Pose và kết thúc:** Vào/ra từ pose spawn thực tế; không xoay người chơi về giấy hoặc đưa qua cổng. Sau phim/skip đi vào nhịp hướng dẫn đi/nhìn/bật đèn/E theo gameplay; không săn và không lọt input.
- **Kiểm tra:** Đạo cụ cũ nhìn rõ trong palette game, không bật đèn pin hộ và không có chữ tương lai trong khung. Fallback nếu cần vẫn chỉ là cận môi trường cùng vai trò và phải giữ ranh giới tiết lộ.

## 4. CS2 — Mặt giếng và khoảng trống bên kia

- **Trigger:** Nhiệm vụ giếng mở sau màn 1; không mở chỉ vì đi sớm tới giếng. Cutscene không thay cơ hội tutorial nhìn ma ở vòng giếng.
- **Mục tiêu trình bày:** Từ dải vải tới gờ giếng đá mòn và khoảng trống đối diện, gợi có người chờ trong nơi trống. Nhịp mục tiêu 10–12 giây.
- **Thông tin được phép:** Cho biết có vật cần kiểm tra ở giếng nhưng chưa nói Cò/em út, họ, tên, nhà ao hoặc lũ trước khi nhận giấy. Không đưa hình ảnh chết chóc từ trong giếng.
- **Đạo cụ/hành động:** Đá giếng, dải vải, bóng tối và hình gấp dưới gờ ở mức không đọc được chữ. Không di chuyển ma, dựng bóng giả, đưa giấy vào vùng tương tác hoặc dùng hướng âm làm radar.
- **Pose và kết thúc:** Giữ pose lúc nhiệm vụ mở, kể cả còn ở đoạn ngõ; không đặt An vào vành giếng. Xem hết/skip không nhận giấy, không tính tutorial và không bật săn; màn 2 vẫn nonlethal.
- **Kiểm tra:** Không xuyên đá, nước hoặc che khuất; sau skip tutorial giếng và fallback trước đình vẫn hoạt động. Đèn pin, pin và thiếu sáng phải được kiểm bằng trạng thái thật.

## 5. CS3 — Sân đình trống nhưng có hai lối lui

- **Trigger:** Màn 2 hoàn tất, nhiệm vụ 3 mở tại ranh giới hợp lệ; không mở vì có CPwell hoặc đứng sớm ở đình.
- **Mục tiêu trình bày:** Khung thấp cho thấy mép sân và hiên, dịch ngang ngắn gợi hai lối thông, kết ở tờ giấy chưa đọc. Nhịp mục tiêu 12–15 giây; không cho toàn graph từ trên cao.
- **Thông tin được phép:** Chỉ dùng điều đã biết ở giếng. Không đọc hộ họ Trần/họ Lê hoặc nhà ao từ giấy thứ hai, không chỉ vị trí ma hay hướng chạy đầy đủ.
- **Đạo cụ/hành động:** Dùng cột bê tông mốc, hiên, sân và tờ tìm trẻ thật. Không diễn lượt săn, đặt ma vào shot hoặc cho actor chạy khi simulation dừng.
- **Pose và nguy hiểm:** Vào/ra tại ranh giới mở nhiệm vụ. Nếu trạng thái có cảnh báo đang được bảo toàn, thời gian còn lại đi qua phim không đổi. Cảnh báo 5 m/3 giây là gameplay sau khi trả điều khiển, không phải thời lượng phim.
- **Kiểm tra:** Hai khoảng thoáng tồn tại trong góc hợp lệ, không xuyên cột và không đọc chữ giấy. Kiểm snapshot đồng hồ, bốn điểm mẫu/frustum và việc cue phim không lẫn cue săn.

## 6. CS4 — Đường thẳng đã sập

- **Trigger:** Nhiệm vụ ngõ sau đình mở sau giấy đình, ở ranh giới hợp lệ và ngoài một lượt săn đang hoạt động; tới ngõ sớm không phát.
- **Mục tiêu trình bày:** Từ mảng tường sập tới khe sáng hẹp giữa hai sân rồi dừng trước cửa ván. Nhịp mục tiêu 10–12 giây, đặt bài toán đường vòng thay vì đưa lời giải.
- **Thông tin được phép:** Có thể định hướng nhà họ Trần bên ao theo điều đã biết từ giấy đình. Chưa nêu tên hai anh em, kể đủ nguyên nhân lũ hoặc đọc cận giấy ao.
- **Đạo cụ/hành động:** Tường sập, chân cột, cửa ván và dấu nước là vật thật. Không mở cửa, gỡ chốt, hoàn tất shortcut hoặc dùng tiếng bước chân giả để chỉ vị trí ma.
- **Pose và kết thúc:** Giữ pose lúc nhiệm vụ mở dù người chơi đi từ tuyến tắt; không đặt trước cửa hoặc xoay sẵn về đường đúng. Skip không cấp checkpoint hiên nhà ao, không đánh dấu đã dùng Q.
- **Kiểm tra:** Mesh/collider/occluder của tường, cửa và khe phải trùng nhau. Sau skip người chơi vẫn tự chọn tuyến hợp lệ, không bị ép bấm Q hoặc chờ camera.

## 7. CS5 — Ngưỡng cửa căn nhà bên ao

- **Trigger:** Nhiệm vụ nhà ao mở sau khi tìm được đường tới hiên; không phát chỉ vì đứng trước nhà từ sớm.
- **Mục tiêu trình bày:** Từ chân cột/đế đá có dấu cũ tới ánh đèn dầu gian ngoài, dừng ở mép cửa dẫn vào bóng tối gian trong. Nhịp mục tiêu 15–18 giây; không thay việc tự mở hai gian và đọc giấy.
- **Thông tin được phép:** Củng cố nhà họ Trần bên ao và dấu nước. Chưa đọc Văn Lộc/Văn Lâm, giấy thứ ba hoặc khẳng định đầy đủ diễn biến nước lên; không dựng trẻ chết dưới phản.
- **Đạo cụ/hành động:** Dùng cột bê tông mốc, đế đá loe, mái xà tối, bàn thờ và đèn dầu trong góc hợp lệ. Không di chuyển cửa/bàn thờ, đưa người chơi vào phòng hoặc tự bật đèn/thay pin.
- **Pose và kết thúc:** Giữ pose hiên, hướng nhìn/cúi và trạng thái đèn pin thật. Skip không ghi đã đọc giấy ao hay completed pond; chính sách lớp đọc an toàn của CAM-01 vẫn áp dụng.
- **Kiểm tra:** Không xuyên tường/cửa đóng để thấy bàn thờ hoặc phản. Fallback ngoài hiên chỉ dùng khi đã được 03/07 PRE; không rò tên từ texture, không lọt input cửa/giấy khi trả gameplay.

## 8. CS6 — Nhìn lại căn nhà bị bỏ sót

- **Trigger:** Nhiệm vụ bến ao mở sau đủ ba giấy, hết săn và ranh giới nhà → bến hợp lệ; tới bến sớm không phát. Đi tắt hợp lệ không buộc quay lại điểm dựng phim.
- **Mục tiêu trình bày:** Nhịp mục tiêu 12–18 giây, gồm ba cận độc lập nối bằng cut hoặc crossfade, không dùng một pan/drone liên tục.
- **Cận A:** Chốt/cầu ở đúng trạng thái thực. Cho thấy điều kiện đường đi hiện tại mà không hạ cầu, mở cửa hoặc thay hình học.
- **Cận B:** Dấu nước và cửa gian ngoài nhà ao. Gợi căn nhà bị bỏ sót mà không đọc giấy, không lộ chữ tương lai và không nhìn xuyên gian trong.
- **Cận C:** Đèn dầu và mép lối sang miếu. Mở câu hỏi về bờ miếu mà không chỉ đường bằng radar, không dựng ma hoặc trẻ mới.
- **Thông tin được phép:** Giữ sự thật nền rằng người lớn lo đưa người ra đình, tưởng hai anh em đi cùng; Cò vẫn trốn và chờ. Không thêm thuyền sơ tán, thủ phạm, ác ý của anh, tên mới hoặc vật chứng thứ tư. Dư âm có phụ đề readable-without-audio nhưng câu chữ/giọng cụ thể phải qua review riêng.
- **Fallback và kiểm tra:** Mỗi cận có fallback cục bộ cùng vai trò, không fallback chung. `03/07` đo A/B/C trên hình học thật với cửa/cầu, actor/occluder, F-off, pin yếu và beam khác hướng. Nếu primary hoặc fallback không hợp lệ hoặc thiếu sáng thật, track bị chặn và phải đổi shot rồi PRE lại; không dời công trình, xuyên tường hoặc bắt chờ.
- **Pose và kết thúc:** Không xoay đầu An theo từng cận, không đổi vị trí player, không bật đèn/thay pin. Skip giữa cận trả pose, focus và viewmodel trước resume. Không có điều kiện nghe/xem/xác nhận/camera để qua bờ miếu.

## 9. CS7 — Bài vị chưa có lời đáp

- **Trigger:** Nhiệm vụ miếu mở sau màn 6 bằng tuyến hợp lệ, trước giao diện chọn tên; không phát vì thăm miếu sớm, chọn sai hoặc Retry.
- **Mục tiêu trình bày:** Từ chân bàn/đèn dầu tới vùng tên đã mất nét trên bài vị, rồi giữ một khoảng yên. Nhịp mục tiêu 10–12 giây, tạo quyết định chứ không đưa lời giải.
- **Thông tin được phép:** Chỉ nhắc ở mức cần tìm đúng đứa đang trốn. Không phục hồi chữ, không hiện ba lựa chọn, không tô đáp án, không ghép journal thành lời giải và không phát câu gọi đúng.
- **Đạo cụ/hành động:** Bài vị mất nét và đèn dầu thật; không đổi nét theo tiến trình, dựng mặt trẻ, đổi ma hoặc đổi đường săn.
- **Pose và kết thúc:** Giữ pose bờ/sân miếu, không đưa An vào reach bài vị hoặc quay đầu trực diện. Chọn tên chỉ mở do tương tác gameplay sau khi focus và input trở lại.
- **Kiểm tra:** Không có full name trong khung, phụ đề hoặc âm thanh. Ba tên sau phim dùng cùng readiness và luật săn; phim không mở cổng hay tạo trạng thái đã giải.

## 10. CS8 — Lối đã mở, người chơi vẫn phải bước qua

- **Trigger:** Nhiệm vụ lối ra mở sau khi gọi đúng tên và resolved hợp lệ; cửa thoát đã mở bằng gameplay. Không kích khi chỉ thăm cổng, chọn sai hoặc Continue.
- **Mục tiêu trình bày:** Từ đèn dầu trên lối tới cổng thoát mở nhìn từ trong xóm. Nhịp mục tiêu 10–12 giây, yên hơn sau khi tiếng đếm chấm dứt; chỉ xác nhận đường đi.
- **Đạo cụ/hành động:** Cổng và đường ở trạng thái đã mở thật. Không diễn lại mutation mở cổng, đuổi ma, tạo săn trả đũa hoặc dựng bóng đe dọa mới.
- **Thông tin được phép:** Có thể cho cảm nhận khoảng yên sau kết quả đúng. Không phát lời đáp cuối, màn kết hoặc thông báo đã thoát trước khi player thật qua trigger cổng.
- **Pose và kết thúc:** Trả pose tại miếu hoặc vị trí thực lúc nhiệm vụ 8 mở; không dịch chuyển, quay đầu về cổng hoặc lưu camera shot thành spawn. Qua phim/skip, player vẫn phải tự đi qua cổng.
- **Kiểm tra:** Camera shot, replay và save/reload không tính là vượt cổng. Không cổng tự đóng, cue săn mới, ending sớm hoặc nhiệm vụ sau.

## 11. Delta CAM-01 và ranh giới không thay đổi

CAM-02 thêm lớp trình bày tự động khi tám nhiệm vụ mở; không thay điều kiện hoàn tất, quyền khám phá sớm, thứ tự ba giấy, lựa chọn tên, retry, săn hoặc ending của CAM-01. `CS2` không tính tutorial nhìn ma; `CS3` không dùng thời lượng phim làm cảnh báo; `CS5` không đọc hộ giấy thứ ba; `CS7` không giải hộ tên; `CS8` chỉ sau resolved và vẫn chờ người chơi qua cổng thật.

CAM-02 mở rộng chính sách an toàn khi giữ input cho cả cutscene: pause mọi clock gameplay, clear input, trả focus/pose/viewmodel, skip tức thì, replay phần đã mở và không auto-queue từ save cũ. Nhịp phát hiện bến được cung cấp lần đầu bằng `CS6` khi nhiệm vụ bến mở, có kênh xem lại và không gate nghe/xem/camera.

Các mục tiêu 10–20 giây mỗi cảnh và 40–60 phút chiến dịch chỉ là mục tiêu chưa đo. Không kéo dài gameplay bằng chờ phim, đi lại hoặc thoại thừa; không dùng đặc tả này để chứng minh thời lượng.

## 12. Bàn giao theo lease và tiêu chí nghiệm thu

1. `02` phải PRE riêng contracts/runtime cho eligibility, pause, camera restore, skip, checkpoint, replay, migration, Q-peek và xử lý save cũ trước khi viết consumer. Không nhồi tám nhịp vào ba `LandmarkId` hay tự mở rộng save.
2. `03/07` phải PRE và đo từng primary/fallback; `CS6` bắt buộc đo A/B/C riêng trên hình học và ánh sáng thật. Không dùng ảnh cũ, mockup, video dựng hoặc render ánh sáng khác game.
3. `04` phải PRE cho UI skip, phụ đề, replay, focus, reduced-motion và visibility viewmodel; nhãn phím cụ thể chưa được chốt ở đặc tả này.
4. `06` phải PRE cho audio offline, cue, phụ đề khi tắt tiếng và lifetime/dispose; câu chữ/giọng dư âm CS6 phải được `01/09` review riêng trước sản xuất.
5. Sau khi source ổn định, `05` thử tám trigger tại mission thật, early terrain, skip đầu/giữa/cuối, tắt tiếng, reduced-motion, nhìn ngược/cúi, đường tắt, Retry/Continue, save giữa phim, replay và các nhánh sai/chết. `07` kiểm hình học/graph; `08` ký Gate độc lập. Đặc tả này không thay chữ ký đó.

Nghiệm thu chung phải so snapshot trước/sau từng phim: pose player, clue/checkpoint/đáp án, ma, cửa/cầu, pin và mọi đồng hồ gameplay không đổi ngoài quyền trình bày được duyệt. Không có auto-queue, spoiler, modal chồng, sai focus, input lọt, cue săn giả, lộ tên, ending sớm hoặc thiếu cleanup. Runtime phải offline dưới `file://`; mọi camera/listener/audio/asset tạm phải dispose sạch.

Đối với tài liệu này, typecheck, unit test và UI checker chỉ xác nhận nền mã không hỏng. Chưa có E2E cutscene, ảnh shot mới, audio hoàn chỉnh, số đo thời lượng hoặc Gate PASS.

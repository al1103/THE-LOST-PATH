# MGL-CS-TEXT-01 v2 — Cueboard lời/subtitle cho tám cutscene

- Ngày 2026-11-30; tác giả `01`; trạng thái: literal ĐỀ XUẤT để Root chuyển `09` phản biện tối đa hai vòng, rồi Claude PRE riêng trước khi viết content. Chưa duyệt cho sản xuất hoặc tích hợp.
- V2 chỉ xử lý C1 của vòng 1: CS4 đổi lời yêu cầu tìm lối thành nhận xét bức tường sập; giữ v1 SHA256 `65524fcf91f26116c314b8a840d861ccb8b37238944f07ef0b1971577f9c4ab3` nguyên vẹn. Chờ `09` vòng 2 xác nhận, chưa tự gắn READY hoặc gọi Claude.
- Chỉ proposal trong `/tmp`; không sửa repo/spec/runtime, không thu voice, dựng audio/video asset, gọi Claude/browser/reviewer hoặc chạy test trong cửa sổ freeze4 QA.
- Nguồn đối chiếu: cutscene spec `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff`; CAM-01 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; truyện nền `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`; NAR-02B nguyên văn giữ nguyên.
- Đúng tám cueboard CS1–CS8; bốn cảnh có VO dự kiến, bốn cảnh im lặng có chủ đích. Tổng sáu câu/lượt lời, không thêm người kể toàn tri. Cảnh im lặng vẫn là cutscene 3D thật theo spec, không thay bằng màn đen hoặc giữ khung chờ đủ giây.
- Toàn bộ lời và phụ đề 100% tiếng Việt. ID, tên board, trigger và ghi chú chỉ là metadata review, chưa là API/schema hoặc chữ đưa vào snapshot. Không đưa danh sách/tựa cảnh tương lai vào HUD, replay menu hoặc snapshot của người chưa mở nhiệm vụ tương ứng.

## Quy ước chung cho các cueboard

- Mỗi board chỉ đủ điều kiện sau mission unlock tương ứng và quyền trình bày đã được cấp; không phát do terrain early. Skip/retry/continue/replay, pause mọi clock, camera/pose/viewmodel/light/beam, clear held inputs và khôi phục focus giữ nguyên cutscene spec; task text không thay các chính sách ấy.
- VO là lời nói nghe được dự kiến; subtitle-copy là chuỗi hiển thị đề xuất nguyên văn. Nhãn `[An nghĩ]` và `[Ký ức]` là đề xuất chữ phân biệt nguồn nói cho người tắt tiếng, cần `09`/Claude duyệt cùng literal; không thu đọc các nhãn này vào VO. Không dùng nhãn để tạo một NPC/nhiệm vụ mới.
- Nội tâm An là phản ứng/câu hỏi hoặc suy luận từ phần đã biết, không kể điều An chưa có căn cứ biết. Ký ức chỉ được dùng ở CS6 vì spec cho phép dư âm vô danh từ sự thật cũ. Không tên/giới tính/quan hệ mới cho người nói ký ức; hai câu ký ức do cùng một nguồn người lớn vô danh, không dựng đối thoại nhiều nhân chứng.
- Dấu `...` gợi một khoảng ngừng tự nhiên, không yêu cầu kéo dài bằng thời gian cố định. Giọng dự kiến kiệm lời, tự nhiên, có nhấn/ngắt theo ý câu; không đều đều, gào thét hoặc cố làm giọng kể huyền bí. Chưa chọn diễn viên, accent, giọng thu, âm lượng hoặc xử lý âm thanh.
- Thời gian đọc dưới đây chỉ là ước lượng biên tập, chưa đo từ người đọc/voice thật. Không là minimum watch time, condition qua màn hoặc lý do giữ input. Bỏ qua ngay vẫn kết thúc lời/phụ đề phim sạch và có bản xem lại phần đã unlock.
- Phụ đề của VO phải có cùng nghĩa khi muted/chưa có voice asset; bản xem lại có đủ câu của board đã mở kể cả người chơi skip giữa câu. Không bật trước transcript màn tương lai, không thêm clue ID hoặc đáp án từ việc xem transcript.
- Các board ghi không VO/không phụ đề lời nói là quyết định im lặng có chủ đích; không hiển thị chữ “im lặng”, dấu gạch bảng hoặc ID lên game. Ambience và caption SFX tương ứng nếu có thuộc nội dung/điều kiện audio đã được duyệt riêng; không tự thêm lời thì thầm, tên trẻ hoặc cue săn giả để lấp chỗ trống.

## 1. CS1 — Cổng: một câu hỏi mở

- **Trigger:** CS1 hợp lệ sau mở nhiệm vụ 1 trong lượt mới; câu chỉ xuất hiện khi khung cổng/ngõ đã được trình bày, không ở menu hoặc trước gameplay Start.
- **Được phép/không tiết lộ:** An nhận thấy dấu hiệu có người trong xóm và tự hỏi; không xác nhận đó là ma, không tên trẻ, họ, ba giấy, nước dâng, nhà ao hoặc miếu. Không đặt một hướng âm chính xác để dẫn tới actor ẩn.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-01-a` | Nội tâm An, khẽ hỏi vì chưa chắc | `Ai còn ở trong xóm thế này?` | `[An nghĩ] Ai còn ở trong xóm thế này?` | Khoảng 2,5–3,5 giây; chưa đo. |

- **Ý đồ ngắt:** Một câu hỏi, không kéo thêm phần kể An tới đây bằng cách nào. Phần còn lại dành cho hình/không khí của cutscene 12–15 giây mục tiêu đã duyệt, không chèn VO cho đầy thời lượng.
- **Replay/skip:** Chỉ board mở đầu, không tự bổ sung tên/facts mới vào replay khi người chơi về sau đã kiếm giấy. Bỏ qua không nhận họa đồ hoặc đánh dấu đã học các phím.

## 2. CS2 — Giếng: im lặng trước lời trên giấy

- **Trigger:** CS2 sau mở nhiệm vụ giếng; không ở một lần ghé địa hình giếng sớm.
- **Được phép/không tiết lộ:** Cho người chơi quan sát gờ giếng và khoảng trống; chưa nói Cò/em út, họ/tên thật, lũ hoặc nhà ao trước khi đọc giấy. Không có lời chỉ cách nhìn ma trong phim.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-02-silence` | Không người nói | Không VO — im lặng có chủ đích. | Không có phụ đề lời nói mới. | Không thời gian đọc VO; nhịp hình 10–12 giây chỉ là mục tiêu spec. |

- **Lý do:** Không đọc hộ thông tin giấy hoặc nhồi thêm câu hỏi giống CS1. Sự trống vắng dẫn tới hành động tự kiểm tra giếng sau phim.
- **Replay/skip:** Xem hết, skip hoặc replay KHÔNG tính đã được cung cấp tutorial gameplay, đã nhìn ma đúng hoặc đã nhận giấy. Toàn giai đoạn màn 2 vẫn nonlethal; tutorial trên tuyến/fallback vẫn tách riêng.

## 3. CS3 — Đình: để người chơi tự đọc khoảng sân

- **Trigger:** Chỉ sau hoàn tất màn 2 và mở nhiệm vụ đình hợp lệ, không vì riêng CPwell hoặc đi sớm.
- **Được phép/không tiết lộ:** Giữ phần đã biết ở giếng, chưa đọc hộ họ Trần/họ Lê/nhà ao từ tờ tìm trẻ. Không dùng lời về “nó đang tới” như một cảnh báo săn trong phim đang pause.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-03-silence` | Không người nói | Không VO — im lặng có chủ đích. | Không có phụ đề lời nói mới. | Không thời gian đọc VO; nhịp hình 12–15 giây chỉ là mục tiêu spec. |

- **Lý do:** Nhường sự chú ý cho sân/hiên và lối lui, tránh narration chỉ đường hoặc một câu làm giả cue ma. Cảnh báo hình/chữ 5 m/3 giây thật chỉ ở gameplay sau khi trả điều khiển.
- **Replay/skip:** Không cấp giấy đình, tutorial credit hoặc thời gian cảnh báo. Không thay đổi trạng thái săn khi xem lại.

## 4. CS4 — Ngõ sau đình: một dấu đổ nát

- **Trigger:** CS4 khi nhiệm vụ ngõ sau đình mở hợp lệ. Câu đặt sau nhịp trình bày bức tường sập có thật theo CAM-01, không kích bởi proximity một cửa bất kỳ và không phụ thuộc An còn phải tìm đường hay đã biết tuyến vòng.
- **Được phép/không tiết lộ:** An chỉ nhận xét trạng thái bức tường sập; không nhận là chưa biết lối, không kết luận mọi lối đều bị chặn hoặc đòi tìm một đường thứ hai. Không chỉ chính xác sân/cửa/chốt nào đúng, không bật arrow/marker hoặc mở đường vì lời nói. Chưa Văn Lâm/Văn Lộc hay toàn bộ chuyện nước lên.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-04-a` | Nội tâm An, khẽ nhận xét | `Tường sập rồi.` | `[An nghĩ] Tường sập rồi.` | Khoảng 1,5–2,5 giây; chưa đo. |

- **Ý đồ ngắt:** Một nhận xét ngắn về dấu đổ nát, không biến thành câu giao việc. Không nối thêm “qua cửa kia”, yêu cầu tìm đường khác hoặc một hướng không gian. Không khẳng định tường vừa mới sập hay thêm sự kiện sập tường trong phim.
- **Replay/skip:** Câu vẫn đúng khi chưa biết tuyến, đã đi vòng, mở shortcut hoặc đạt hiên nhà; không gắn completion/shortcut với việc phát câu, không reset/đóng lối hoặc bắt quay lại nghe, giữ Q, mở chốt hay làm lại tuyến đã đạt. Phim/replay giữ trạng thái thế giới thật; Tìm được tuyến đi không làm bức tường sập biến mất.

## 5. CS5 — Nhà bên ao: để ngôi nhà tự lên tiếng

- **Trigger:** CS5 sau mở nhiệm vụ nhà ao, trước khi người chơi tự đọc giấy thứ ba.
- **Được phép/không tiết lộ:** Chỉ cảm giác ngưỡng cửa căn nhà họ Trần đã biết, các dấu cũ nhìn thấy theo shot hợp lệ. Không đọc Văn Lộc/Văn Lâm, không phát lại lời giấy, không kể sự việc dưới phản hoặc xác nhận cái chết.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-05-silence` | Không người nói | Không VO — im lặng có chủ đích. | Không có phụ đề lời nói mới. | Không thời gian đọc VO; nhịp hình 15–18 giây chỉ là mục tiêu spec. |

- **Lý do:** Giữ khám phá hai gian và giấy là hành động của người chơi, không thêm một câu giải nghĩa dấu nước trước mốc đọc. Không dùng tiếng nước như yêu cầu phải nghe mới đi tiếp.
- **Replay/skip:** Không nhận giấy ao hoặc đánh dấu đã thấy gian trong. Chính sách đọc an toàn sau phim vẫn độc lập; không cấp trạng thái căn nhà là nơi trú tuyệt đối.

## 6. CS6 — Bến: một lần tưởng rằng đã đi cùng

- **Trigger:** CS6 sau nhiệm vụ bến đã mở theo CAM-01; đủ ba giấy, không săn đang hoạt động, đúng ranh giới hoặc tuyến tắt hợp lệ. Không ở lần tới bến sớm. Ba câu bám PRIMARY A/B/C độc lập của spec cuối, không một góc liên thông nhà → đình.
- **Được phép/không tiết lộ:** Chỉ sự thật cũ: người lớn lo đưa người ra đình, tưởng hai anh em đã đi cùng; Cò vẫn trốn và chờ. Không địa điểm chết mới, thuyền, kẻ ác, nguyên nhân cố ý hoặc câu giải tên. Không nói “hai anh em đã tới đình”, vì bản nền chỉ xác nhận điều người lớn tưởng họ đã đi cùng nhau.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-06-a` | Tiếng người lớn vô danh trong ký ức, lo việc đưa người đi; không là lệnh hiện tại cho An | `Đưa mọi người ra đình trước đã.` | `[Ký ức] Đưa mọi người ra đình trước đã.` | Khoảng 3–4 giây; chưa đo. |
| `cs-text-06-b` | Cùng nguồn người lớn vô danh trong ký ức, một điều đã tưởng; không lời buộc tội | `Tưởng hai anh em nó đi cùng nhau rồi...` | `[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...` | Khoảng 4–5 giây; chưa đo. |
| `cs-text-06-c` | Nội tâm An, tự nối giấy đã đọc với dư âm vừa nhận, không nhân chứng kể toàn tri | `Còn em... vẫn trốn, vẫn chờ người tìm.` | `[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.` | Khoảng 3,5–4,5 giây; chưa đo. |

- **Gắn nhịp hình:** A chốt/cầu ở đúng trạng thái thực làm điểm mở; B dấu nước/cửa gian ngoài đỡ phần “tưởng”; C đèn dầu/lối miếu đỡ nhận ra một đứa còn chờ. Chỉ đề xuất nhịp ý, không timestamp, camera coordinates hoặc proof shot. Không suy từ montage rằng mọi địa điểm ở cùng tầm nhìn. Nếu cầu đã mở/đi tắt, không reset hoặc buộc hạ cầu để hợp lời.
- **Nhịp cảm xúc:** A gấp nhưng kiềm chế; B hạ giọng/ngập ngừng tự nhiên; C nhỏ, rõ và cảm thông. Không tiếng khóc/xác trẻ/cảnh lũ mới, không một lời thì thầm “đáp án” ngoài ba câu. Tổng nhịp phải được thử đọc sau review trong cửa sổ CS6 12–18 giây mục tiêu; chưa đo và không kéo scene/khóa skip nếu đọc chậm.
- **Replay/skip/mute:** Cả ba câu và dấu nguồn nói có bản xem lại sau unlock, kể cả skip giữa A/B/C; không biến thành clue thứ tư hoặc điều kiện đã nghe/đã xem/xác nhận/camera. Tắt tiếng vẫn phân biệt ký ức với suy nghĩ An. Không bắt trở bến hoặc thao tác cầu thừa.

## 7. CS7 — Miếu: trả quyền suy luận cho người chơi

- **Trigger:** CS7 khi nhiệm vụ miếu vừa mở hợp lệ, trước tương tác chọn tên. Không ở thăm miếu sớm hoặc mỗi lần chọn sai.
- **Được phép/không tiết lộ:** Giữ bài vị mất nét và khoảng ngừng. Không full name, ba lựa chọn, nhấn một tên, lặp journal theo cách ghép sẵn đáp án hoặc phát câu An gọi đúng tên trước khi giải.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-07-silence` | Không người nói | Không VO — im lặng có chủ đích. | Không có phụ đề lời nói mới. | Không thời gian đọc VO; nhịp hình 10–12 giây chỉ là mục tiêu spec. |

- **Lý do:** Câu hỏi chọn tên và suy luận thuộc tương tác gameplay, không một lời nhắc “nhớ người em” giải hộ ngay trước đáp án. Không cho tiếng đếm dứt như thể đã resolved.
- **Replay/skip:** Không đánh giá readiness, chọn hoặc tiêu thụ đáp án. Replay sau resolved không bật lại trạng thái săn/tiếng đếm trong gameplay.

## 8. CS8 — Lối ra: mở đường chưa phải ra khỏi xóm

- **Trigger:** CS8 sau resolved và mở nhiệm vụ lối ra hợp lệ; cửa thoát mở là hậu quả gameplay trước phim. Không do thấy cổng sớm, chọn sai hoặc tải Continue.
- **Được phép/không tiết lộ:** An nhận biết lối đã mở, chưa tuyên bố đã thoát. Không câu đáp cuối của trẻ, dòng ending, tỉnh lộ an toàn đã tới, ma quay lại hoặc nhiệm vụ mới.

| ID đề xuất | Ai đang nói | VO literal đề xuất | Subtitle-copy đề xuất | Thời đọc mục tiêu ước chừng |
| --- | --- | --- | --- | --- |
| `cs-text-08-a` | Nội tâm An, nhẹ hơn nhưng chưa ăn mừng kết thúc | `Cổng mở rồi.` | `[An nghĩ] Cổng mở rồi.` | Khoảng 1,5–2,5 giây; chưa đo. |

- **Ý đồ ngắt:** Một câu xác nhận kết quả, sau đó dành khoảng yên cho hình ảnh lối đi; không thêm “mình thoát rồi”. Không phát lời đáp cuối chỉ vì video camera quay về cổng.
- **Replay/skip:** Không chuyển ending hoặc dùng camera phim làm exit trigger. Player vẫn phải tự đi qua cổng thật; resolved được giữ khi Retry/Continue mà không tự lặp phim. Đoạn kết/câu trẻ đã có trong NAR-02B chỉ phát ở sự kiện gameplay đúng sau đó, không chèn vào cueboard này.

## Các góc cần Root/09 soi trước Claude PRE

- Nhãn `[Ký ức]` phải đủ rõ nguồn quá khứ khi muted; thiếu nó, CS6-a có thể bị hiểu nhầm là nhiệm vụ phải đi đưa dân làng ra đình. Đây không phải fetch quest/NPC mới. Nhãn `[An nghĩ]` chỉ phân biệt nội tâm, không một người kể toàn tri.
- CS6-b là giả định của người lớn, không chứng nhận cả hai anh em đã ra đình, biết đứa nào chết, hoặc cố ý bỏ một người. Giữ đúng thì/ý “tưởng... đi cùng nhau”.
- CS6-c là suy luận từ giấy và dư âm đã được phép tại đầu màn 6. Không thêm “ở đây”, không ghim chỗ trốn vào bến, không nối montage thành hai nơi cùng tầm nhìn, không buộc tội người anh hoặc người lớn.
- CS1 không đổi câu hỏi thành lời xác nhận đã thấy ma. CS4 không nối một hướng cụ thể hoặc bật arrow để giải đường vòng. CS7 cố ý không có câu nêu quan hệ em/anh hay tên; quyền ghép tên vẫn ở người chơi.
- CS8 chỉ là cổng đã mở, không phải kết thúc. Không dùng lời đáp của trẻ hoặc dòng kết cũ ở đây dù những câu ấy vốn đã được duyệt cho exit gameplay.
- Bốn board im lặng không được lấp bằng whispers/lyrics có tên hoặc sự tích mới. Nội dung actual VO/caption SFX, giao diện nguồn nói và data shape đều cần review/owner đúng phạm vi sau này.
- Tất cả thời gian đọc là giả thuyết biên tập; không hẹn timings đo hoặc voice/video đã có. Bỏ qua/mute/replay không chặn quest, không auto-queue từ save cũ và không cấp nội dung màn tương lai.

## Phản hồi C1 trong v2 — bốn trường hợp nội dung

Delta duy nhất về literal: `Phải có lối khác.` → `Tường sập rồi.`; subtitle giữ cùng nghĩa với tiền tố `[An nghĩ]`. Câu mới mô tả bức tường sập đã có trong baseline, không mô tả mức biết đường của An. Không thêm điều kiện/field/API hoặc sửa cơ chế để làm câu đúng. Sáu lượt lời và bốn board im lặng vẫn như số lượng v1.

| Trường hợp đã được CAM-01 hỗ trợ | Cách C1 được xử lý bằng nội dung, không đổi cơ chế |
| --- | --- |
| Chưa biết lối vòng | Bức tường sập là trạng thái thật; câu không tiết lộ lối/cửa/chốt đúng hoặc lời giải tuyến. |
| Early exploration, đã thấy/tìm tuyến trước unlock | Tường vẫn sập; câu không bắt An quên tuyến đã thấy hoặc nói còn phải tìm một lối chưa biết. Không thêm phản ứng “lần đầu”. |
| Đã mở shortcut hoặc đã đạt đích hợp lệ | Có đường đi không phủ định bức tường sập; câu không đòi một đường thứ hai, đóng/reset shortcut, quay lại hoặc làm thao tác thừa. |
| Replay sau hoàn tất | Chỉ nhắc dấu đổ nát vốn còn trong thế giới, không giao lại nhiệm vụ tìm đường hoặc kéo lùi tiến trình. Không sửa thế giới để khớp một câu cũ. |

Đây là phản hồi thiết kế với C1 để `09` chốt vòng 2, không phải kết quả kiểm runtime/ảnh. Tất cả literal CS1, CS6-a/b/c, CS8 và nguyên bốn board im lặng CS2/CS3/CS5/CS7 giữ byte-exact; nhịp, facts, skip/replay/mute và ranh giới tiết lộ khác không đổi.

## Bàn giao hiện tại

Chỉ bản đề xuất tám cueboard để Root chuyển `09` rồi Claude PRE riêng; chưa content write, audio/video asset, triển khai UI hoặc chứng nhận kỹ thuật. Không tự gọi `09` để bảo toàn slot trong freeze4. Bản nền và NAR-02B phải giữ nguyên; mọi thay đổi literal sau phản biện phải đối chiếu lại trước PRE/sản xuất. Dừng tại proposal này.

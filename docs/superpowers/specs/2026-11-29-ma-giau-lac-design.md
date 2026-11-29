# MA GIẤU — LẠC: thiết kế game

## Ý định

Thay game đang chạy trong app Windows bằng một game kinh dị 3D góc nhìn thứ nhất lấy bối cảnh làng quê Việt Nam xưa, nơi một con ma chơi trốn tìm và đổi chỗ khi người chơi không nhìn thấy nó. Mục tiêu là tạo một trải nghiệm ngắn có mở đầu, cao trào, kết thúc và vòng chơi dễ hiểu; bỏ cấu trúc mười hai đêm khỏi sản phẩm đang phát triển. Toàn bộ nội dung trong game — menu, mục tiêu, hướng dẫn, manh mối, hội thoại và phụ đề — dùng tiếng Việt tự nhiên.

Người chơi vào vai **An**, một người lạc đường ở miền quê Việt Nam khoảng cuối thập niên 1980–đầu thập niên 1990. Chiếc xe máy cũ chết máy cạnh cổng tre; tấm bản đồ giấy không giúp nhận ra con đường này, còn tiếng trẻ con đếm số vọng ra từ xóm vắng. An cần tìm đường ra tỉnh lộ, lần theo ba dấu mốc thời kỳ đó có thể nhận ra trong đêm, đồng thời tránh để con ma áp sát khi nó ẩn ngoài tầm nhìn.

## Mục tiêu

- Tạo một màn chơi hoàn chỉnh khoảng 20–30 phút trong một khu làng nhỏ có lối đi dễ đọc.
- Trải nghiệm đơn người, chơi ngoại tuyến trên app Windows.
- Version đầu của game mới là `0.1.0`; QA installers chỉ xuất vào `release/ma-giau-lac/0.1.0-test/`, installer được duyệt mới xuất vào `release/ma-giau-lac/0.1.0/`. Không ghi vào bất kỳ thư mục release cũ nào.
- Dùng lại app Electron, Three.js, điều khiển FPS, tương tác, âm thanh và hệ đèn pin vật lý hiện có khi chúng phù hợp.
- Cài lại nhận diện sản phẩm thành `MA GIẤU — LẠC`, app ID `vn.magiau.lac`; dùng entry và save namespace mới để bản lưu Chú Bảy không hiện thành Tiếp tục.
- Biến đèn pin và quan sát thành công cụ tìm manh mối, nhận biết vị trí ma và chọn đường.
- Có ít nhất một căn nhà quê Việt có cửa 3D dùng được: người chơi mở/đóng cửa để khám phá, né ma và kiểm tra khe cửa; cửa có va chạm đúng theo trạng thái, không phải vật trang trí.
- Kiến trúc, vật dụng, cây cối, trang phục, biển hiệu và âm thanh gợi đúng làng quê Việt xưa cuối thập niên 1980–đầu thập niên 1990; không đặt điện thoại thông minh, xe hiện đại, biển/đồ gia dụng hiện đại làm vật thể trung tâm.
- Chữ trong game và mọi lời thoại/phụ đề là tiếng Việt; âm thanh môi trường và giọng nói được chọn theo không gian làng quê Việt.
- Làm rõ mục tiêu hiện tại, vật có thể tương tác và phản hồi khi hành động chưa đúng.
- Cho người chơi có thể bị bắt và chết; cảnh báo, nhịp truy đuổi và điểm kiểm tra phải công bằng, có cơ hội hiểu nguyên nhân rồi thử lại.
- Chỉ có một game trong app; cốt truyện mười hai đêm không xuất hiện trong menu, UI hoặc bản build mới.
- Hoàn tất theo các mốc độc lập; sau mỗi mốc, Claude Code chạy review chỉ đọc, nhóm xử lý góp ý có căn cứ, chạy kiểm tra liên quan rồi mới sang mốc sau.

## Không làm

- Không thêm menu chọn giữa game cũ và game mới.
- Không làm cấu trúc 12 chương/12 đêm, nhiều ending phức tạp, chiến đấu, crafting hoặc bản đồ lớn.
- Không xóa dữ liệu cũ ngay trong giai đoạn thiết kế. Mã/tài liệu cũ được giữ ngoài entry/build hoặc lưu làm tư liệu cho tới khi app mới và bản cài mới được kiểm chứng; story cũ không được đưa vào sản phẩm mới.
- Không để con ma dịch chuyển vào vùng nhìn thấy, xuyên tường/collider, hoặc gây chết chỉ bằng một cú jumpscare không báo trước.
- Không dùng cửa giả: mỗi cửa thuộc tuyến chơi phải có tương tác mở/đóng, hình học/va chạm cập nhật đúng, và khe mở phải cho nhìn/chiếu đèn qua thực tế.

## Cách tiếp cận đã chọn

1. **Thay game ngay trong app hiện hữu (đã chọn).** Giữ nền Windows/Electron và các hệ thống FPS/đèn pin có thể tái sử dụng; tạo vòng chơi và màn chơi mới, thay entry/UI/content game, rồi loại cốt truyện cũ khỏi bản phát hành mới. Ít trùng lặp và giữ được installer Windows.
2. Giữ cả hai game trong một app. Tốn công duy trì hai luồng sản phẩm và trái với yêu cầu thay cốt truyện cũ.
3. Tạo app Windows riêng. Cô lập sạch nhưng phải lặp lại cấu hình, cài đặt, đóng gói và tích hợp những phần nền đã có.

## Vòng chơi đề xuất

1. Người chơi thấy xe máy cũ chết máy cạnh cổng tre, tấm bản đồ giấy nhàu nát và nghe tiếng đếm ở cuối ngõ.
2. UI tiếng Việt nêu một mục tiêu cụ thể: tìm đường ra tỉnh lộ bằng ba dấu mốc dễ nhận trong đêm theo tuyến tính (giếng làng → sân đình → bờ ao), được dẫn bằng đèn dầu/lồng đèn và dải vải cũ. Có thể xem mục tiêu và chỉ đường lại bất kỳ lúc nào.
3. Mỗi khu vực giới thiệu một manh mối nghe/nhìn được, một lối ẩn nấp hoặc vòng tránh, và dấu hiệu ma đang ở gần.
4. Ma tiến gần khi nằm ngoài tầm nhìn; người chơi dùng ánh đèn, góc đứng, vật che và đường vòng để theo dõi hoặc thoát khỏi nó.
5. Ba dấu mốc theo thứ tự mở lối tới miếu nhỏ; các khu vực có vòng tránh cục bộ nhưng không có thứ tự mục tiêu tự do. Căn nhà bỏ hoang hai phòng nằm ở khu bờ ao, là một phần của dấu mốc thứ ba. Manh mối thu được ghép tên một đứa trẻ; tại miếu, người chơi tương tác với bài vị và chọn một trong ba tên. Chọn đúng kết thúc cuộc chơi trốn tìm và mở cổng ra đường lớn; chọn sai được cảnh báo, không chết bất ngờ.
6. Checkpoint được ghi ở cổng tre lúc bắt đầu và sau khi hoàn tất từng dấu mốc giếng, sân đình, bờ ao. Nếu bị bắt, hiện nguyên nhân và Retry từ checkpoint gần nhất; không xóa manh mối đã kiếm trước checkpoint.
7. Ở miếu, chọn sai tên sẽ gọi ma vào một lượt săn có cảnh báo; An phải chạy, đóng cửa hoặc phá tầm nhìn rồi mới quay lại thử. Không giới hạn số lần chọn, nhưng không thể đoán miễn phí giữa lúc ma đang săn.

**Quy tắc công bằng cho ma:** đây là AI và đường đi mới, không có sẵn trong Chú Bảy. Ma đứng ở các điểm ẩn nấp do level author đặt. Nó chỉ đổi điểm/tiến gần khi đồng thời nằm ngoài camera frustum cộng vùng đệm ngoại vi 12° và bị che hoàn toàn bởi vật cản thật; nếu không có điểm tới hợp lệ, nó chờ. Ma không teleport khi người chơi nhìn, không đi xuyên tường/collider, không xuất hiện ngay cạnh người chơi. Nếu có ít nhất một điểm cơ thể được nhìn thấy, ma ngừng tiến gần và đứng yên tối đa 2 giây. Nếu người chơi tiếp tục nhìn liên tục, ma rút lui bằng chuyển động đi bộ thật, tối đa 0.8 m/s, theo một cạnh graph không bị chặn về điểm ẩn nấp gần nhất; nó không thể tấn công trong lúc bị nhìn. Level author phải nối mỗi điểm xuất hiện với ít nhất một điểm ẩn nấp hợp lệ để có đường rút lui. Khi toàn thân đã bị che và ngoài vùng nhìn, ma có thể chọn lại điểm ẩn nấp theo luật phía trên. Lượt săn luôn phát dấu hiệu âm thanh và/hoặc ánh sáng khi ma còn cách ít nhất 5 m; không thể bắt người chơi trước khi đã trôi qua ít nhất 3 giây từ cảnh báo và ma vào bán kính 1.1 m. Người chơi có thể chạy, dùng cửa mở/đóng hoặc giữ tầm nhìn để buộc ma lùi lại. Lần gặp đầu ở giếng là hướng dẫn không thể gây chết; săn thật bắt đầu sau checkpoint giếng. Không dùng jumpscare không dấu hiệu.

Độ khó tăng theo khu vực nhưng không đổi ngưỡng công bằng: ở giếng chỉ có một lần gặp scripted không gây chết; tại sân đình mở săn thật với hai đường ẩn nấp hợp lệ; ở bờ ao mở toàn bộ graph tuyến, cho ma tiếp cận từ nhiều hướng và có thể săn lại sau khi người chơi thoát. Mỗi lượt săn vẫn giữ cảnh báo ≥5 m, thời gian tối thiểu 3 giây và bán kính bắt 1.1 m.

## Bố cục tham chiếu

```text
Màn hình bắt đầu
       |
Xe chết máy — cổng tre — mục tiêu + điều khiển
       |
Ngõ 1 / giếng làng — dấu mốc 1 — lần chạm trán có cảnh báo
       |
Sân đình — dấu mốc 2 — vòng tránh và nơi ẩn nấp
       |
Bờ ao / nhà bỏ trống — dấu mốc 3 — cao trào tìm trốn
       |
Miếu nhỏ — hé lộ — mở cổng — kết thúc
```

Mỗi khu là một không gian nhỏ nối theo tuyến tính bằng ngõ đất, bờ rào tre, mốc đèn dầu/lồng đèn và dải vải buộc ở chỗ rẽ. Trong mỗi khu người chơi có lựa chọn vòng tránh nhưng luôn có thể nhận biết đường tới mục tiêu kế tiếp và đường quay lại. Không dựng corridor vô nghĩa hoặc phòng ngẫu nhiên, không dùng biển chỉ đường/đèn phản quang hiện đại.

Nhà bỏ hoang hai phòng ở khu bờ ao có tường gỗ/vàng cũ và hiên nhỏ. Cửa chính/phòng có cánh, bản lề, tay nắm; E bật giữa đóng và mở hết 90°. Khi cửa đóng, giữ Q làm cửa hé tới 18° để nhìn/chiếu đèn qua khe thật rộng khoảng 0.25 m; thả Q thì cửa trở lại vị trí đóng 0°. Nếu E được nhấn trong lúc giữ Q, E kết thúc chế độ hé và mở hết 90°; hai góc không cộng dồn. Q chỉ có tác dụng khi cửa đóng; ở góc 90° Q luôn bị bỏ qua. Muốn peek lại phải đóng cửa bằng E, nhả Q rồi giữ Q lần nữa. Cửa đóng và hé đều chặn lối đi của nhân vật nhưng cho tia nhìn/đèn đi qua phần hở hình học; cửa mở hết xoay collider theo cánh và giải phóng lối qua. Phần gỗ đặc luôn chặn tầm nhìn, ánh sáng và nhân vật.

Tầm nhìn tới ma dùng kiểm tra nhiều điểm hình học trên đầu, thân và hai vai. Bất kỳ điểm nào nhìn thấy trực tiếp qua khe/cửa thì ma được tính là bị quan sát và phải đứng yên; chỉ khi tất cả điểm đều bị che và ma nằm ngoài camera frustum cộng vùng đệm 12° thì nó mới được đổi vị trí. Đường đi của ma dùng graph điểm ẩn nấp do level author nối sẵn; cửa đóng hoặc hé là cạnh bị chặn, chỉ cửa mở hết mới nối hai phòng. Nếu không có tuyến hợp lệ tới điểm ẩn mới, ma chờ. Con ma không tự mở hoặc đóng cửa trong bản đầu; nó chỉ đi qua cửa đang mở hết.

## Nền tảng và cách chia mốc

- Giữ TypeScript, Three.js, Vite, Electron và pipeline offline hiện tại. Tạo runtime mới trong `src/ma-giau-lac/`; chỉ tái sử dụng module cũ ở ranh giới thuần điều khiển/đèn pin/Three.js đã kiểm tra, không import `content.ts`, `Rules`, save hay UI Chú Bảy. Entry `index.html` trỏ riêng vào runtime mới. App ID, tên cửa sổ, installer và save namespace đổi sang MA GIẤU — LẠC.
- Các file nguồn Chú Bảy được giữ ngoài entry và bundle như tư liệu hoàn tác cho tới khi bản mới qua kiểm thử và installer; không có màn chơi, lời thoại, asset hoặc luồng Continue Chú Bảy trong sản phẩm mới. Không sửa/xóa/ghi đè ZIP 0.1.0 cũ, ZIP nguồn V2 hoặc các thư mục `release/uncle-bay/**`. Việc dọn tư liệu nguồn chỉ làm sau khi kiểm chứng build mới.
- **Mốc 1 — Vertical slice mở đầu:** màn hình MA GIẤU — LẠC, cảnh xe chết máy/cổng tre, điều khiển FPS hiện hành, mục tiêu/hướng dẫn rõ và đoạn đường đầu tiên. Không đưa story Chú Bảy vào UI mới.
- **Mốc 2 — Nhà có cửa, ma và ba dấu mốc:** tuyến làng, nhà hai phòng với cửa thật, luật ma và lần săn đầu; giếng, sân đình, bờ ao theo thứ tự; checkpoint và Retry được kiểm tra.
- **Mốc 3 — Cao trào, reveal, kết thúc và âm thanh:** miếu, chọn tên có manh mối, lượt săn khi trả lời sai, kết thúc đạt được qua gameplay, âm thanh/subtitles và flow về menu.
- **Mốc 4 — Tích hợp và phát hành Windows:** kiểm tra playthrough, hiệu năng, offline assets, build/installer mới ở thư mục MA GIẤU riêng; chỉ sau mốc này cân nhắc dọn tư liệu legacy.

Mỗi trong bốn mốc có phạm vi tệp và tiêu chí nghiệm thu riêng. Sau khi hoàn tất code và kiểm tra của mốc, Claude Code chạy bằng CLI cài sẵn ở chế độ review chỉ đọc, với diff, tài liệu liên quan và kết quả test. Yêu cầu Claude nêu lỗi theo mức độ, vị trí tệp/dòng và tình huống tái hiện; nhóm chỉ sửa góp ý có căn cứ, giữ lại góp ý sai/không phù hợp với lý do trong báo cáo. Sau sửa chạy test mục tiêu và ghi kết quả. Không bắt đầu mốc kế tiếp trước khi vòng review/sửa/xác minh mốc hiện tại kết thúc. Mỗi lần lưu prompt, phản hồi Claude, quyết định và kết quả kiểm tra trong `docs/reviews/ma-giau-lac/`.

## Phần để người triển khai quyết định

- Tỷ lệ low-poly/stylized, bảng màu, thiết kế model ma và ánh sáng theo hướng kinh dị quê Việt xưa, tránh photorealism hoặc jumpscare liên tục. Lấy chất lượng hình khối, ánh sáng và bố cục cảnh từ các ảnh Three.js hiện có `src/core/first-hub.png` và `src/uncle-bay/flashlight/images/art-polish/after-2026-11-29T09-58-28-542Z/gameplay/03-house-torch-on.png` làm tham chiếu hình ảnh; không nhập runtime/story/asset cũ vào game mới.
- Cụ thể hóa cấu trúc data/state sau khi đọc đủ ràng buộc của hệ thống save, checkpoint và world hiện tại.
- Chọn kỹ thuật pathfinding/line-of-sight phù hợp Three.js và collider hiện có, ưu tiên ổn định frame rate.
- Giữ nguồn tài nguyên offline và bảo đảm cửa sổ/điều khiển dùng được bằng bàn phím/chuột.


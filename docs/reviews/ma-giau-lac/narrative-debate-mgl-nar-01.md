# Phản biện 01 ↔ 09 — MGL-NAR-01

- **Người phản biện:** `09`, UUID vai trò `01a22810-4b16-7a04-9c14-9d70e5040009`.
- **Phạm vi:** `docs/superpowers/specs/2026-11-30-ma-giau-lac-narrative.md`, cốt truyện chính, chuỗi vật chứng và câu đố bài vị. Chỉ ghi biên bản này theo lease `09`; không sửa spec/runtime.
- **Ngày:** 2026-11-30. Tối đa 2 vòng, sau đó `00` chốt nếu chỉ còn khác biệt gu văn phong. Không thay review Claude hoặc ký Gate.

## Vòng 1 — CHALLENGE

**Bản đọc:** SHA256 `12e3b64bded3fde4818387eb2aa01c2ce62e3fc1b68b325a7acc93c58f7b2973` (226 dòng).

### Các điểm đã đạt

- Chuỗi suy luận có một đáp án: Cò là em út → thuộc nhà họ Trần → em tên Văn Lâm → Trần Văn Lâm. Trần Văn Lộc bị loại bởi quan hệ anh/em; Lê Văn Lâm bị loại bởi họ. Không mảnh riêng nào chứa đủ họ tên đáp án.
- Bỏ bất cứ một mảnh nào cũng thiếu quan hệ cần thiết: giếng + đình chưa có tên; giếng + nhà chưa có họ; đình + nhà chưa xác định Cò là anh hay em. Cổng đủ ba vật chứng có cơ sở, không chỉ chặn đoán bằng luật tùy tiện.
- Nhật ký chỉ hiện thông tin đã có; giới thiệu không tiết lộ tên/nước dâng. Chi tiết dấu nước và câu cuối tiết chế, không dùng xác trẻ/jumpscare làm lời giải.
- Bối cảnh và bảng màu theo hướng nhà cột bê tông mốc/toon mới; tài liệu nói rõ cảnh, vật chứng và âm thanh chưa triển khai. Không đòi chứng minh ảnh cho một bản chữ.
- Chín mục tiêu HUD đều ngắn; các câu nhắc/thoại tại mục 5–7 dưới 140 ký tự. Khối đọc vật chứng cần phân biệt với toast, xem C5.
- Các ngưỡng ma/cửa/save giữ nguyên; giếng không gây chết; chọn đúng còn phải đi tới cổng thoát.

### C1 — CHALLENGE bắt buộc: nguyên nhân bài vị trống chưa khớp người trong xóm biết danh tính

**Vị trí:** mục 2, dòng 26–30; liên hệ tờ tìm trẻ/giấy hai anh em tại mục 4.1 và bài vị mục 7.

Người làng biết nhà họ Trần, biết hai anh em, còn để lại văn bản ghi cả Văn Lộc/Văn Lâm. Chỉ nói họ gọi bằng tên ở nhà chưa giải thích được vì sao bài vị bỏ trống tên. Lỗ hổng nằm trong sự thật tác giả, dù người chơi chưa cần nghe giải thích.

**Tiêu chí đóng:** nêu một nguyên nhân cụ thể, gọn, không cần thêm vật phẩm/nhánh truyện: ví dụ bài vị vốn có tên nhưng nét tên đã mất bởi nước/thời gian, hoặc là tấm gỗ chưa kịp đề trước khi xóm bỏ đi. Cập nhật đồng bộ mô tả “trống tên”, động cơ hồn ma và hình ảnh miếu; giữ người chơi tự ghép tên từ ba vật chứng, không bổ sung clue thứ tư. Không cần kể toàn bộ nguyên nhân trên HUD.

### C2 — CHALLENGE bắt buộc: giấy nhòe không thể tự rõ lại chỉ vì đã tới giếng

**Vị trí:** mục 4.1 dòng 71, 85; mục 5 dòng 142–146.

Văn bản vừa yêu cầu chữ tìm trẻ “còn rõ”, chữ bắt buộc không bị ẩm che, vừa lấy “Tờ giấy đã nhòe” làm lý do chưa đọc trước giếng. Nếu sau checkpoint giếng cùng tờ giấy thành đọc được mà không có tác động, người chơi thấy khóa tiến trình giả và vật chứng không nhất quán.

**Tiêu chí đóng:** bỏ lý do nhòe hoặc giải thích bằng một điều kiện có thật thuộc tuyến đã được duyệt. Giữ điều kiện nhận tuần tự và không spoiler; không thêm cơ chế khôi phục giấy/phép thuật mới chỉ để vá câu này. Có thể dùng một lời tự nhắc trung tính quay lại dấu còn thiếu và quy định rõ không thay texture/độ rõ của giấy theo checkpoint.

### C3 — CHALLENGE bắt buộc: chờ lượt săn sau sai tên có thể khóa lựa chọn vĩnh viễn

**Vị trí:** mục 7 dòng 195–197; tiêu chí bàn giao mục 8.

Luật “chưa có điểm/đường hợp lệ thì giữ khóa lựa chọn và chờ” bảo vệ công bằng tức thời nhưng chưa bảo vệ khả năng hoàn tất. Một cấu hình cửa hoặc vị trí người chơi có thể khiến không có lượt săn nào bắt đầu, nên cũng không có trạng thái kết thúc để mở khóa. Đây là thiếu tiêu chí thiết kế/QA, không yêu cầu `01` tự viết AI mới.

**Tiêu chí đóng:** ghi ràng buộc chống kẹt và giao đúng `02/03/05/07`: chỉ chấp nhận một lựa chọn khi hệ thống có thể thực hiện hệ quả săn hợp lệ; kiểm tra tính sẵn sàng phải áp dụng như nhau cho ba tên, trước khi đánh giá đúng/sai để không thành phép thử đáp án miễn phí. Nếu chưa sẵn sàng thì không tiêu thụ đáp án/ghi khóa săn vĩnh viễn, người chơi còn đường điều khiển/rút lui/thử lại; cách cụ thể do `02` chốt ở phần gameplay được review sau. Nghiệm thu phải bao gồm chọn sai tại các vị trí tương tác/cấu hình cửa hợp lệ, chứng minh săn bắt đầu có cảnh báo và lựa chọn mở lại sau thoát hoặc Retry; không cần bịa timeout hay hạ ngưỡng 5 m/3 s.

### C4 — CHALLENGE văn phong, không chặn riêng: giấy nhà ao hơi giống lời giải soạn cho người chơi

**Vị trí:** mục 4.1 dòng 89–91.

“Văn Lộc là anh. Văn Lâm là em.” đủ logic nhưng ít giống một lời nhắn người trong nhà cần viết. Có thể chuyển sang cách người lớn dặn anh trông em, giữ nguyên phần tên có chữ Văn và quan hệ anh/em. Tờ tìm trẻ lặp nhà họ Trần/nhà họ Lê khá lộ dụng ý distractor; `01` có thể bảo vệ vì chủ đích dễ đọc, không bắt buộc thêm người/đạo cụ. Không đổi đáp án hoặc số vật chứng.

### C5 — CHALLENGE trình bày, dễ đóng: phân biệt giấy đọc với nhắc đang di chuyển

**Vị trí:** mục 4.1 và quy tắc chữ mục 5, checklist mục 8.

Khối nhà ao có ba câu, trong khi hồ sơ `09` giới hạn mỗi toast/nhắc đang chơi 1–2 câu, ≤140 ký tự. Bản hiện tại đã nói “lớp đọc văn bản” nên đây chưa phải lỗi UI thật. Cần ghi rõ toàn văn giấy chỉ ở lớp đọc chủ động/nhật ký; toast chỉ báo đã ghi và không tự đổ cả khối ba câu lên HUD. Thêm giới hạn 140 ký tự/1–2 câu cho nhắc/thoại ngắn vào checklist, giữ HUD dưới22 từ như cũ.

### C6 — Góp ý nhỏ, không chặn riêng: ai đang đếm?

**Vị trí:** premise mục 1 và sự thật mục 2.

Lâm là đứa trốn còn người anh đếm; hiện tại tiếng Lâm đếm có thể là nó lặp cả hai vai để kéo An vào cuộc chơi. Một câu trong sự thật tác giả xác nhận điều này sẽ nối premise và biến cố rõ hơn. Không cần thêm lời giảng cho người chơi.

## Bàn giao vòng 1

- **Kết luận:** `CHALLENGE`; chưa `READY_FOR_CLAUDE`. Chuyển `01` xử lý C1–C3, trả lời/chỉnh C4–C6 rồi `09` kiểm vòng 2. Đây là phản biện bản chữ, không phải phát hiện lỗi runtime đã tái hiện.
- **Lệnh chạy thực tế:** `npm run typecheck` Exit `0`; `npm test` Exit `0` (5 tệp, 29 tests); `node src/ma-giau-lac/ui/check-ui.mjs` Exit `0`. Các lệnh chỉ xác nhận nền mã, không chứng minh chất lượng truyện.
- **Giới hạn:** Không chạy E2E/đo thời lượng/chụp cảnh mới vì chỉ thêm báo cáo đọc spec; chưa có tích hợp nội dung để kiểm thực chiến. Không mở Gate 2/3.
- **Đầu vào vòng 2:** bản spec sửa bởi `01`, phản hồi từng mã C1–C6, hash bản mới; `09` chỉ cập nhật biên bản này rồi chốt hoặc chuyển bất đồng văn phong cho `00`.

## Vòng 2 — READY_FOR_CLAUDE

**Bản chốt đã đọc:** SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6` (233 dòng). `09` đối chiếu trực tiếp toàn văn bản sửa, không chỉ dựa trên lời bàn giao của `01`.

| Mã | Kết quả đối chiếu | Quyết định |
| --- | --- | --- |
| C1 | Mục 2 dòng 28 xác nhận người sống từng biết tên/lập bài vị; sau xóm tản mác, nước/thời gian xóa nét tên. Mục 7 dòng 179 đồng bộ vùng tên mất nét, không có chữ đáp án hoặc tương tác phục hồi mới. | Đóng: nhân quả được nối, vẫn chỉ ba vật chứng. |
| C2 | Mục 5 dòng 141 đổi sang lời tự nhắc quay lại giếng; dòng 145 giữ độ rõ/texture nguyên qua checkpoint, không tự hết nhòe. | Đóng: không còn mâu thuẫn trạng thái vật chứng. |
| C3 | Mục 7 dòng 185, 195–201 kiểm sẵn sàng đồng nhất trước so đáp án, chưa sẵn thì không tiêu thụ/lưu/lộ đúng sai hoặc khóa chờ săn. Người chơi còn điều khiển/rút lui/thử lại. Dòng 199, mục 8 dòng 217 và checklist dòng 228 giao `02/03/05/07` chứng minh khả năng bắt đầu/thoát săn ở các cấu hình hỗ trợ. | Đóng ở phạm vi thiết kế: tiêu chí chống kẹt và chống thử miễn phí đã rõ; chưa tuyên bố runtime hết kẹt. |
| C4 | Giấy nhà ao dòng 89–90 chuyển thành lời dặn Văn Lộc trông em Văn Lâm, vẫn giữ quan hệ cần suy luận và chữ Văn. Tờ tìm trẻ giữ câu đối chiếu họ Lê/họ Trần để dễ đọc. | Chấp nhận lựa chọn tác giả; sự lặp họ có chủ đích giúp đọc trong tối, không phải lỗi logic hay lý do kéo thêm vòng. |
| C5 | Mục 4.1 dòng 71 tách lớp đọc/nhật ký khỏi toast và cho câu nhận giấy riêng; mục 5 dòng 122 và checklist dòng 224 ghi 1–2 câu, ≤140 ký tự cho nhắc/thoại ngắn, HUD dưới22 từ. | Đóng: không đổ toàn văn giấy lên HUD đang di chuyển. |
| C6 | Mục 2 dòng 30 xác nhận hồn lặp cả vai đếm của anh lẫn vai trốn của em; không thêm lời giảng cho người chơi. | Đóng: premise khớp biến cố gốc. |

### Kết luận chốt

**`READY_FOR_CLAUDE`** cho đúng bản spec có hash trên. Đã hết các CHALLENGE bắt buộc của vòng 1; không còn bất đồng văn phong cần chặn hoặc mở vòng 3. Chuỗi Cò/em út → nhà họ Trần → Văn Lâm vẫn cho một đáp án, không có vật chứng đơn lẻ chứa đủ họ tên.

`00` có thể gửi toàn văn bản này cùng ràng buộc/biên bản phản biện cho Claude review `PASS`/`BLOCKED`. Đây là cho phép chuyển bước review bản thiết kế, **không phải Claude PASS, ký Gate, nghiệm thu AI/miếu/ảnh/audio hoặc cho phép tích hợp vượt Gate 2**.

### Kiểm chứng và bàn giao vòng 2

- Đã kiểm tra bằng lệnh Python đọc spec: đúng 9 mục tiêu HUD, tối đa 14 từ/câu; các chuỗi ngắn trong bảng mục 5–7 không quá 140 ký tự — Exit `0`.
- Typecheck, 29 tests và UI checker đã chạy Exit `0` trong vòng 1; vòng 2 chỉ có sửa tài liệu, không chạy lại để làm bằng chứng giả cho chất lượng truyện. Không có E2E nội dung/ảnh mới/đo thời lượng; các mục đó vẫn chờ runtime ở đúng Gate.
- Chỉ cập nhật biên bản này theo lease `09`, không sửa spec hay tệp cấu hình của phiên khác. Hash spec được kiểm lại ngay trước ghi; báo cáo vòng 1 được đọc lại trước khi bổ sung vòng 2.
- Bàn giao cho `00`: lưu kết luận/hash này trong ledger, gửi Claude bản đã chốt. Nếu Claude nêu điểm cụ thể cần sửa, chuyển đúng `01` xử lý và review lại phần thay đổi theo quy định; không coi vòng tranh biện này thay thế Claude hoặc QA.

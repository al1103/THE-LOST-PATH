# Review cải thiện nội dung — CHÚ BẢY: MƯỜI HAI ĐÊM

Phạm vi review: `src/uncle-bay/content.ts`, đối chiếu với `docs/UNCLE-BAY-SPEC.md`, `docs/UNCLE-BAY-PLAN.md`, `docs/uncle-bay/voice-handoff.md`, `docs/uncle-bay/twelve-nights.md` và `docs/uncle-bay/interaction-matrix.md`. Đây là đề xuất cho Lead01 xem xét, không phải chỉnh canon hoặc yêu cầu tích hợp. Giữ nguyên bối cảnh Tú, nhà quê Việt, 02:00, chú Bảy đã mất và chuỗi 12 đêm; mọi chi tiết vụ cháy tiếp tục là hư cấu đã author.

`VOICE_LINES` có 38 ID/câu đang đóng băng cho QA và build 0.3.0 theo handoff. Vì vậy, dưới đây không đề nghị đổi chữ thoại hoặc tạo thêm voice ID. Chỗ đổi cue chỉ là gợi ý điều phối lại câu thu sẵn; cần Lead01/02 và root xem source window, không áp dụng giữa lượt QA hiện tại.

## Ưu tiên 0 — giữ cú lật đêm 1 sau khi người chơi quay lại nhìn

**Phạm vi:** đêm 1, `ub-n01-on`, `ub-n01-turn`; cue `ub-n01-bay-torch`; trạng thái nhân vật hiện đặt ở `gap` khi bắt đầu, rồi đổi sang `chair`.

**Hiện trạng:** `ub-n01-on` có objective kiểm tra hiên, subtitle “Khoảng hiên vừa có người giờ trống không.”, nhưng effects đã đặt nhân vật `chair`/visible ngay ở bước bật đèn lại. `ub-n01-turn` mới yêu cầu rời gaze khỏi `door-gap` và nhìn `chair`, nhưng chỉ ghi flag `ub-saw-inside`; nó không phải nơi phát hiện nhân vật được chuyển vào ghế. Người chơi có thể thấy hoặc đoán cú lật trước khi chủ động quay lại.

**Đề xuất before → after:** giữ `ub-n01-on` là khoảnh khắc xác nhận hiên trống, với nhân vật không hiện trong nhà; chuyển effect đặt nhân vật ở ghế sang `ub-n01-turn`, cùng điều kiện `away: door-gap` và `looking: chair`. Dùng subtitle của bước quay lại để mô tả phát hiện, thay vì báo trước ở bước rọi hiên. Giữ `ub-n01-bay-torch` chỉ là câu nhận ra cây đèn, không giải thích hình ảnh.

**Ưu tiên/tác động:** P0, tác động cao đến nhịp scare, gaze có ý nghĩa và yêu cầu SPEC rằng sự kiện phụ thuộc ánh sáng/gaze thật. Không đổi lời hay ID audio; đây là đổi vị trí effect/subtitle và cần kiểm lại điều kiện earned, save/retry của đêm 1. Không được làm nhân vật xuất hiện chỉ vì subtitle.

## Ưu tiên 0 — giữ nghi vấn về trách nhiệm của Tú cho đến khi đủ chứng cứ

**Phạm vi:** đêm 8, `ub-n08-latch`, `ub-n08-open`; vật chứng `ub-ev-latch-inner`; voice `ub-n08-bay-not-your-hand`. Đối chiếu với đêm 9 `ub-ev-child-position`, đêm 10 `ub-ev-testimony` và đêm 11 `ub-ev-truth`.

**Hiện trạng:** ngay khi soi cửa ở `ub-n08-latch`, `ub-ev-latch-inner` khẳng định “không có dấu một người đứng ngoài khóa thêm” và “Nó không chứng minh Tú đã nhốt ai.”; sau đó `ub-n08-open` phát câu “Không phải tay con làm cái chốt đó đâu.” Cả văn bản lẫn người thân đều gần như phán quyết Tú vô can ở đêm 8, trước vị trí đôi dép, lời nhân chứng và bước ghép sự thật đêm 11. Vết kẹt xác nhận tình trạng cửa; riêng nó chưa xác định ai đã làm gì trong đêm cháy.

**Đề xuất before → after:** sửa riêng phần mô tả `ub-ev-latch-inner` thành quan sát có giới hạn, ví dụ: “Vết kéo và cào nằm ở mặt trong cánh cửa. Chốt cong theo khung gỗ đã biến dạng và khớp dòng hẹn sửa trong sổ. Riêng dấu trên cửa chưa cho biết ai đã khép cửa hoặc chuyện gì xảy ra bên ngoài.” Giữ `ub-n08-bay-not-your-hand` trong bảng voice nhưng bỏ cue khỏi `ub-n08-open` ở cut hiện tại; để câu `ub-n11-bay-not-locked` làm lời nói trực tiếp sau khi `ub-n11-truth` đã kiếm đủ `ub-ev-latch-note`, `ub-ev-latch-inner`, `ub-ev-testimony`, `ub-ev-child-position` và `ub-ev-radio-memory`. Nếu muốn dùng lại câu đêm 8, chỉ cân nhắc sau cổng `ub-truth-earned`, tránh hai câu phủ định lặp nhau trong cùng nhịp.

**Ưu tiên/tác động:** P0, tác động cao đến reveal timing, tính công bằng của suy luận và chủ động của người chơi. Sửa văn bản evidence không cần thu lại voice. Di chuyển/bỏ cue giữ nguyên text và WAV nhưng đổi lượt phát, nên phải chờ source window và kiểm tra QA; không sửa 38 câu đóng băng trong review này. Cách này tuân SPEC: lời Chú Bảy gần gũi, không phải quái đuổi, và kết luận đi theo chứng cứ earned chứ không nhờ lời trấn an.

## Ưu tiên 1 — để lời khai đêm 10 mở dữ kiện, dành tổng hợp cho đêm 11

**Phạm vi:** `ub-n10-record`, `ub-ev-testimony`, `ub-n10-bay-return`, `ub-n10-bay-cut-power`; tổng hợp ở `ub-n11-truth`/`ub-ev-truth`.

**Hiện trạng:** phần text của `ub-ev-testimony` đã kể trọn chuỗi: Chú đưa Tú ra, quay vào vì dây điện, cửa bếp kẹt, Tú đứng ngoài và Chú mất trong vụ cháy. Vừa đọc `ub-n10-record` là người chơi đã có gần hết lời giải; `ub-n11-truth` sau đó chủ yếu nhắc lại các kết luận.

**Đề xuất before → after:** giữ `ub-ev-testimony` là lời hàng xóm theo phạm vi quan sát: “Người hàng xóm ghi: Chú Bảy đưa thằng Tú ra hiên rồi quay vào nhà. Sau đó khói dày lên; người ghi không nhìn thấy bên trong bếp, chỉ nghe tiếng đập phát từ phía ấy.” Để vật chứng `ub-ev-latch-note`/`ub-ev-latch-inner` và vị trí `ub-ev-child-position` cung cấp các phần còn thiếu; `ub-n11-truth` mới là chỗ người chơi ghép chúng thành ký ức được xác nhận. Câu `ub-n10-bay-cut-power` có thể tiếp tục là lời hồi tưởng của Chú, nhưng không nên để riêng lời ấy thay cho các chứng cứ.

**Ưu tiên/tác động:** P1, tác động vừa-cao đến độ dài của mystery và ý nghĩa của bước đối chiếu đêm 11. Đây là sửa văn bản evidence, giữ ID, prerequisite và voice nguyên trạng; không cần thu/bake lại giọng. Rủi ro là lời khai quá mơ hồ khiến động cơ quay vào nhà thành suy đoán; giữ câu về chú quay vào, nhưng giới hạn điều nhân chứng trực tiếp chứng kiến. Canon hư cấu về chú quay lại vì lo dây điện vẫn giữ được qua `ub-n10-bay-cut-power` và bước ghép cuối.

## Ưu tiên 1 — đặt lời xin lỗi sau khi nghi thức đêm 12 hoàn tất

**Phạm vi:** `ub-n12-offer`, `ub-n12-photo`, `ub-n12-lock`, `ub-n12-light`, `ub-n12-sleep`; voice `ub-n12-tu-sorry` và `ub-ending-bay-goodnight`.

**Hiện trạng:** `ub-n12-tu-sorry` phát ngay khi Tú đặt chén nước ở `ub-n12-offer`. Khung ảnh chưa được chỉnh, cửa chính chưa khép/khóa, và đèn nhà chưa tắt; tuy nhiên hướng dẫn giọng đặt câu này sau cả việc đặt nước lẫn giữ ảnh đúng vị trí. Câu “Con nhớ ra rồi, chú Bảy” vì vậy đóng cảm xúc hơi sớm so với objective cuối đêm.

**Đề xuất before → after:** chuyển cue sẵn có `ub-n12-tu-sorry` từ `ub-n12-offer` sang `ub-n12-light`, chỉ phát sau khi cửa đã khóa và đèn phòng khách đã tắt; giữ `ub-ending-bay-goodnight` ở `ub-n12-sleep` sau các điều kiện ending. Trình tự cảm xúc sẽ là nước → ảnh → tự tay khép/khóa cửa → tắt đèn → lời nhớ lại → lời chúc ngủ yên.

**Ưu tiên/tác động:** P1, tác động vừa đến kết thúc và motif cửa/ngủ. Không đổi câu hay làm mới WAV, chỉ chuyển trigger; cần kiểm hai cue không chồng tiếng, câu xin lỗi chỉ phát sau trạng thái/evidence earned, và reload/continue không phát lặp. Tuân SPEC về ending đi theo hành động người chơi và không giả completion.

## Ưu tiên 2 — cho người chơi chọn thứ tự kiểm tra hai nguồn ở đêm 4

**Phạm vi:** `ub-n04-phone`, `ub-n04-outside`, `ub-n04-kitchen`, `ub-n04-radio`, `ub-n04-stop`; flags `ub-phone-heard`, `ub-porch-listened`, `ub-radio-on` và evidence `ub-ev-radio-label`.

**Hiện trạng:** đêm 4 đặt việc nghe hiên rồi vào bếp/radio thành một tuyến. Nội dung đã có hai nguồn mâu thuẫn — `ub-n04-bay-phone` và `ub-n04-bay-kitchen` — nhưng trình tự làm người chơi ít có quyền quyết định nên kiểm nguồn nào trước.

**Đề xuất before → after:** sau `ub-n04-phone`, mở đồng thời hai mục tiêu “đến khe cửa nghe phía hiên” (`ub-n04-outside`) và “mở cửa bếp, dò radio” (`ub-n04-kitchen`/`ub-n04-radio`). Chỉ cho kết thúc lượt dò/tắt radio ở `ub-n04-stop` khi hai dấu `ub-porch-listened` và radio đã được nghe (`ub-radio-on`/evidence `ub-ev-radio-label`) đều earned. Cả hai lộ trình hội tụ vào cùng `ub-n04-tu-two-voices`, không thêm ending, vật chứng hoặc cơ chế mới.

**Ưu tiên/tác động:** P2, tăng agency và cho người chơi tự chọn nhịp căng thẳng; canon không đổi vì Tú vẫn nghe cả hai nguồn. Đây là thay đổi prerequisite/step availability, không chỉ biên tập chữ; phải xác nhận engine hỗ trợ hai bước mở đồng thời, rồi thử mỗi thứ tự và save/continue. Nếu state machine chỉ cho tiến tuyến tính, để sau 0.3.0 thay vì tạo lựa chọn giả bằng hai objective cùng hiện nhưng một objective không thể hoàn thành.

## Bàn giao Lead01

**Nên nhận trước nếu có source window:** kiểm tra và chỉnh nhịp `ub-n01-on` → `ub-n01-turn`; giới hạn kết luận của `ub-ev-latch-inner`; cân nhắc chuyển/bỏ cue `ub-n08-bay-not-your-hand` để câu khẳng định được earned ở đêm 11. Đây là hai vấn đề chạm trực tiếp vào reveal và scare, nhưng không được sửa giữa lượt QA/build đã đóng băng.

**Có thể nhận sau:** rút phần kết luận khỏi `ub-ev-testimony` để đêm 11 còn việc suy luận; chuyển `ub-n12-tu-sorry` sang sau công việc tắt đèn; cân nhắc lựa chọn thứ tự hai nguồn tại đêm 4 nếu 02 xác nhận hỗ trợ nhiều step đồng thời.

**Cách kiểm khi Lead01 tích hợp:** đọc route bằng ID từ đêm 1/8/10/11/12; xác nhận evidence chỉ được đọc sau trigger earned; cho người chơi dừng ở từng objective và xem liệu hình/thoại có lộ kết quả trước hành động không; kiểm hai thứ tự điều tra ở đêm 4 nếu thay prerequisite; rà cue n12 không chồng nhau. QA/native playthrough cần làm phần đó — review này không chạy game.

**Rủi ro/câu hỏi còn lại:** `ub-n01-turn` cần effect nhân vật được xử lý đúng khi quay lại; owner 02/03 phải xác nhận hình nhân vật thực tế. Lời khai đêm 10 cần giữ đủ dữ kiện để người chơi hiểu chú đã quay vào, không biến động cơ thành khẳng định không có chứng cứ. Việc chuyển trigger audio cần xác nhận thứ tự hàng đợi của core/root. Bất kỳ thay đổi nào lên cut 0.3.0 cần theo source window, giữ ID/text voice đã đóng băng và kiểm tra earned state.

**Giới hạn review:** đã đọc lại SPEC/PLAN, voice handoff, route/evidence matrix và source `content.ts`, đối chiếu ID bằng tìm kiếm trong source. Không nghe 38 WAV, không xác nhận diễn xuất/mix/độ dài audio, không chạy native input, game, build, test hoặc playthrough; đây là review văn bản và cấu trúc authored source, không phải bằng chứng runtime.

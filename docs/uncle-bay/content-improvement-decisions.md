# UB-01 — Quyết định về năm đề xuất cải thiện nội dung

Ngày 2026-11-29. Đọc dispatch của00, review06 và source hiện tại. Đây là quyết định biên tập cho một source window tương lai, không phải lệnh tích hợp. Giữ nguyên freeze0.3,38voice ID/text/WAV/cue đang chạy, canon và checkpoint N3 earned. Review không chặn lượt art03/04, QA hoặc release.

## Kết luận

| Đề xuất06 | Quyết định biên tập | Trạng thái áp dụng |
| --- | --- | --- |
| N1: chuyển figure từ bước bật lại đèn sang bước quay nhìn | DEFER | Cần bằng chứng về framing; không chuyển effect máy móc sang cuối dwell |
| N8: giới hạn evidence và lùi lời khẳng định | ACCEPT | Chấp nhận cho source window sau; chưa đổi evidence hoặc cue |
| N10: giới hạn nhân chứng theo điều thấy/nghe | ACCEPT có điều kiện | Giữ chuỗi nhân quả và nguồn cho kết luận đêm11 |
| N12: dời lời nhớ lại tới sau tắt đèn | ACCEPT | Giữ nguyên rest-ending và toàn bộ prerequisite |
| N4: chọn thứ tự hai nguồn điều tra | DEFER | Cần hỗ trợ core/save thật, không tạo lựa chọn giả |

ACCEPT nghĩa là nhận hướng chỉnh sửa, không mở freeze. Mọi thay đổi source/cue sau này phải do00 giao riêng, owner thực hiện và QA kiểm phần bị ảnh hưởng. Không có đề xuất nào được biến thành yêu cầu làm lại N3 hoặc chặn art/release hiện tại.

## 1. N1 — DEFER việc dời effect hiện nhân vật

**IDs:** ub-n01-shine, ub-n01-off, ub-n01-on, ub-n01-turn; ub-n01-bay-torch; flags ub-empty-porch và ub-saw-inside; targets door-gap/chair.

**Căn cứ source:** ub-n01-on chỉ hoàn tất khi torch-on, looking/illuminated door-gap sau ub-gap-dark; lúc đó mới đặt figure ở chair/sitting. Subtitle chỉ nói hiên trống, không báo nhân vật trong nhà. ub-n01-turn đợi away door-gap và looking chair0.8s rồi xác nhận đã thấy. Đây có thể là bố trí figure sẵn ngoài hướng nhìn, không tự chứng minh đã lộ cú lật sớm.

**Lý do hoãn:** nhận mục tiêu để người chơi tự phát hiện khi quay lại, nhưng chưa nhận cách chuyển effect sang cuối ub-n01-turn: người chơi đã nhìn ghế0.8s, nên có thể thấy một người bật hiện trực tiếp trong vùng đang soi. Review06 không có ảnh hoặc lượt chơi để phân biệt vấn đề này với rò hình qua FOV/LOS.

**Hướng tương lai nếu cần:** đặt chuyển trạng thái ở ranh giới quan sát phù hợp trước khi ghế lọt vào góc nhìn, giữ phát hiện/flag ở bước quay lại; không sinh figure chỉ vì subtitle và không bắt nhìn một ghế trống rồi mới pop-in. Giữ nguyên ID/text ub-n01-bay-torch.

**Phụ thuộc:**01/02 thống nhất trigger và checkpoint;03 bảo đảm pose/occlusion;05 kiểm input sau source window của00. Không yêu cầu art mới.

**Kiểm sau này:** dừng trước/sau Foff/on ở khe, thử quay chậm/nhanh và các khung hình gameplay đang hỗ trợ; xác nhận hiên trống trước khi thấy ghế, không lộ trong phần nhìn trước, không pop-in sau dwell. Kiểm charge0, bỏ nhìn giữa chừng, pause, Retry và Continue ở từng trạng thái. Đây là danh sách cần kiểm, chưa phải kết quả runtime.

## 2. N8 — ACCEPT giới hạn evidence và lời khẳng định

**IDs:** ub-n08-note, ub-n08-latch, ub-n08-open; ub-ev-latch-note, ub-ev-latch-inner; ub-n08-tu-scratches, ub-n08-bay-not-your-hand; liên kết ub-ev-child-position, ub-ev-testimony, ub-ev-radio-memory, ub-n11-truth, ub-ev-truth, ub-n11-bay-not-locked và ub-truth-earned.

**Lý do nhận:** source hiện mô tả đúng vết kéo/cào và chốt cong nhưng đã thêm phán đoán không có người ngoài khóa; cue sau mở cửa lại phủ định trách nhiệm của Tú. Riêng dấu cửa không xác định vị trí, hành động hay ý định của từng người. Hướng viết chỉ điều quan sát được sẽ cho các nguồn đêm9–11 còn vai trò.

**Phạm vi tương lai:** giữ ID vật chứng, target, điều kiện torch/gaze và chuỗi hành động. Chỉ giới hạn ub-ev-latch-inner ở vị trí vết, biến dạng và quan hệ với sổ sửa; không thêm kết luận vô can. Nhận hướng bỏ lượt phát ub-n08-bay-not-your-hand khỏi ub-n08-open ở cut sau, không xóa/đổi câu trong VOICE_LINES hoặc WAV. Không tự chuyển cue ấy tới đêm11 gây lặp với ub-n11-bay-not-locked.

**Gating cần giữ:** source ub-n11-truth không trực tiếp liệt kê cả năm evidence. Nó dùng ub-latch-compared, ub-witness-compared và ub-ev-radio-memory; hai flag được kiếm qua bước đối chiếu trước đó. Phải giữ toàn bộ chuỗi gián tiếp này, không thay bằng một ngưỡng số lượng tài liệu.

**Phụ thuộc:**01 sửa evidence/cue theo lease mới;02/04 kiểm inspection và journal detail; root giữ manifest/assets, kiểm queue nếu dùng lại cue ở chỗ khác;05 kiểm earned chain.

**Kiểm sau này:** thiếu từng nguồn đêm8/9/10 thì chưa kiếm được truth; kiểm vết bằng ánh sáng thật, inspection cover/detail và journal chỉ hiện mục đã kiếm. Xác nhận đêm8 không nói trước kết luận, đêm11 vẫn rõ và không lặp voice sau load/Retry. Không áp dụng bây giờ.

## 3. N10 — ACCEPT có điều kiện về phạm vi nhân chứng

**IDs:** ub-n10-record, ub-n10-wires, ub-n10-yard; ub-ev-testimony; ub-n10-bay-return, ub-n10-bay-cut-power, ub-n10-tu-wait; các nguồn ub-ev-latch-note, ub-ev-latch-inner, ub-ev-child-position, ub-ev-wire-marks; tổng hợp ub-n11-truth/ub-ev-truth.

**Lý do nhận:** lời nhân chứng hiện kể cả phần cửa kẹt bên trong và lý do quay vào như đã chứng kiến toàn bộ. Thu hẹp về việc thấy chú đưa Tú ra/quay vào, rồi khói che và nghe đập, giúp mỗi nguồn mang một phần khác nhau. Không giấu tùy tiện dữ kiện người đứng ngoài thực sự biết chỉ để kéo dài bí ẩn.

**Điều kiện biên tập:** giữ việc cứu Tú và quay vào, giữ sự thật chú mất trong vụ cháy. Động cơ lo dây điện vẫn có trong lời hồi tưởng ub-n10-bay-cut-power và dấu điện; không sửa voice. Kết luận cửa kẹt phải dựa thêm sổ/vết cửa và vị trí Tú, không gán cho người hàng xóm khả năng nhìn xuyên bếp.

**Phụ thuộc bắt buộc:** nếu rút nội dung ub-ev-testimony thì phải rà ub-ev-truth cùng lượt. Text cuối hiện gán chuyện quay vào cắt điện cho điều nhân chứng thấy; không được để câu tổng hợp tiếp tục viện một lời khai đã rút. Phân biệt rõ nguồn quan sát, lời hồi tưởng và phần Tú ghép lại. Không thêm nhân chứng, tài liệu hoặc canon mới.

**Kiểm sau này:** đọc liền N8→N11 với từng nguồn thiếu/đủ; người chơi vẫn hiểu động cơ và cái chết mà không cần lời kể toàn tri. Giữ prerequisite ub-n10-record và đối chiếu N11, kiểm detail journal/Continue, bảo đảm ghép đêm11 bổ sung ý nghĩa chứ không chỉ nhắc lại.01/02/04/05 phối hợp sau00 cấp source window; root không cần bake lại giọng vì text/ID voice giữ nguyên.

## 4. N12 — ACCEPT dời cue, giữ nguyên bảy bước và rest-ending

**IDs:** ub-n12-offer, ub-n12-photo, ub-n12-close, ub-n12-lock, ub-n12-light, ub-n12-sleep; ub-n12-tu-sorry, ub-n12-bay-dawn, ub-ending-bay-goodnight; ub-water-offered, ub-photo-returned, ub-door-secured, ub-last-light-touched, ub-ev-truth.

**Lý do nhận:** ub-n12-tu-sorry thực tế nói ‘Con nhớ ra rồi, chú Bảy.’, không phải lời nhận tội hoặc xin lỗi; tên ID kỹ thuật vẫn giữ nguyên. Hiện cue ở offer, còn VOICE_DIRECTIONS nói sau nước và ảnh. Phát sau light sẽ đặt lời nhớ lại sau chuỗi tự tay thu xếp căn nhà.

**Phạm vi tương lai:** chuyển duy nhất lượt phát cue từ ub-n12-offer sang lúc ub-n12-light hoàn tất. Bước light hiện đã là observe với ub-door-secured, living-light=false và nhìn switch0.4s; giữ nguyên điều kiện này cùng các bước trước. Không thêm token nghỉ, không cấm action rest, không đổi kết thúc hoặc rút prerequisite của ub-n12-sleep.

**Phụ thuộc:**01/02 cập nhật cue mapping đúng một lần; root kiểm hàng đợi/duration của WAV đã có;04 giữ subtitle;05 kiểm thứ tự. Không đổi câu/ID, không tái tạo voice hoặc mở phạm vi mỹ thuật.

**Kiểm sau này:** chưa đặt nước/chỉnh ảnh/khóa cửa/tắt đèn thì không phát cue đã dời và không ending. Cue nhớ lại sau light, goodnight sau rest hợp lệ; kiểm pause, mute/subtitle, bước nhanh, queue với bay-dawn và load/Retry không phát trùng. Kiểm rest sớm bị từ chối, sau bảy bước đúng thì hoàn tất; giữ bằng chứng earned N3 hiện tại, không tuyên đã kiểm N12 bằng lượt review này.

## 5. N4 — DEFER điều tra phi tuyến

**IDs:** ub-n04-phone, ub-n04-outside, ub-n04-kitchen, ub-n04-radio, ub-n04-stop, ub-n04-rest; ub-phone-heard, ub-porch-listened, ub-radio-on; ub-ev-radio-label; voices ub-n04-bay-phone, ub-n04-bay-kitchen, ub-n04-tu-two-voices.

**Căn cứ source và lý do hoãn:** Rules.step trả steps[state.stage] và finish tăng stage một bước. Tương tác generic sớm vẫn có thể hoạt động nhưng không đồng nghĩa đã phát/kiếm authored cue và flag của một nhánh. Hiện hai objective song song sẽ hứa quyền chọn mà core chưa công nhận đầy đủ. Thay đổi này cần nhiều hơn sửa văn bản.

**Phụ thuộc tương lai:**02 thiết kế cách ghi nhận hai nhánh và hội tụ có save/Continue/Retry nhất quán;01 giữ hai nguồn và một kết luận;04 hiển thị objective đúng trạng thái; root giữ nguyên38voice;05 kiểm cả thứ tự. Cần00 cấp scope riêng, không kéo vào lượt polish03/04 hoặc release hiện tại.

**Kiểm sau này:** sau phone, thử hiên→bếp/radio và bếp/radio→hiên; mỗi nguồn kiếm flag/cue đúng một lần, stop/kết luận chỉ khi đủ hai nguồn. ub-radio-on là trạng thái bật tức thời, không đủ làm dấu đã nghe lâu dài nếu bị tắt; cần event/evidence earned bền để hội tụ. Kiểm nhặt/inspect sớm, mở cửa, cảnh báo cửa ngoài, pause/mute và save giữa từng nhánh. Không thêm cơ chế mới hoặc tự tích hợp quest graph trong review này.

## Ghi chú Việt Nam trong phạm vi art đã được root cấp

Theo UNCLE-BAY-ART-POLISH, giữ chú như người hàng xóm lớn tuổi quen nhà: nét mặt và tóc bạc tiết chế, dáng ngồi mệt, chân/hông tiếp xúc ghế/sàn; không dùng máu hoặc mặt quái để thay tạo hình. Tách sứt và chén nước là đồ gia dụng/chăm sóc người thân, đặt vững trong bố cục bàn trà/bàn thờ hiện có. Đây là lưu ý diễn giải cho scope đã cấp, không kết luận model đang lỗi, không yêu cầu thêm tài sản hoặc một lượt audit mới.

## Kiểm tra đã làm và giới hạn

Đã đọc dispatch, review06, các step/evidence/voice/direction liên quan trong content.ts, quy tắc stage của core và tài liệu art root. Năm quyết định phân biệt N1 trigger, N8 evidence/cue, N10 phạm vi nhân chứng, N12 cue và N4 thứ tự mở. Đã đọc lại đúng tệp quyết định sau ghi.

Không chạy game, test, build hoặc nghe38WAV; không có bằng chứng mới về hình, mix, độ dài thoại, thứ tự cue thực tế hay native playthrough. Không sửa content/runtime/audio/cue/tệp06 hoặc tài liệu khác.38voice và source hiện hành vẫn freeze; earned N3 giữ nguyên. Các kiểm tra nêu ở từng đề xuất là điều kiện cho lần tích hợp được cấp riêng, chưa thực hiện và không chặn art/QA/release.

# Claude PRE — MGL-CAM-01 v2

CLI Exit 0

# Review PRE — MGL-CAM-01 v2 (chỉ dàn ý, chưa viết spec chi tiết)

Vai trò: reviewer đọc-only. Không tool, không giả định ngoài văn bản đã cho. Đánh giá từng phần SẮP VIẾT theo đúng yêu cầu — PASS/BLOCKED riêng, không gộp.

## Kiểm tra nền trước khi vào từng phần

- Biên bản `01↔09` đã đóng đúng 2 vòng, không vượt giới hạn quy trình `AGENTS.md` mục "Claude review trước khi làm từng phần".
- Outline v2 không mâu thuẫn với bất biến `ARCHITECTURE.md`/`QUALITY-GATES.md` được liệt kê ở đầu bài (save key, cửa 0/18/90°, 4-điểm-mẫu+frustum12°, dừng≤2s/lùi≤0.8m/s, cảnh báo≥5m/≥3s/bắt≤1.1m, art, offline/dispose). Mọi phần triển khai thật (schema, runtime, geometry, audio) đều được nêu rõ là "chưa làm, cần PRE riêng" — đúng yêu cầu scope.

---

## CAM-01.0 — Cấu trúc / mở nhiệm vụ / hợp đồng phụ thuộc

Rõ ràng: 8 khu, mô hình "mở nhiệm vụ chính tuần tự nhưng được khám phá địa hình sớm", tách biệt với checkpoint/schema (giao `02` review riêng, không nhồi vào 3 `LandmarkId`).

**Điểm cần làm rõ trong spec chi tiết (không chặn PRE này):** outline chưa định nghĩa cơ chế kỹ thuật phân biệt "đã mở nhiệm vụ chính" với "chỉ đang đứng trong địa hình khu sau" — việc này được giao đúng cho `02`, chấp nhận được ở mức dàn ý.

**Kết luận: PASS** (cho đúng việc viết outline → spec cấu trúc, không cho state/schema).

## CAM-01.1 — Cổng tre

Mục tiêu/cách làm/hoàn tất/ràng buộc đầy đủ, một hướng dẫn mỗi lúc, họa đồ không là khóa bắt buộc, có đường quay lại xe.

**Kết luận: PASS.**

## CAM-01.2 — Giếng

C1 đã đóng rõ: `CPwell` không tự bật săn chết; toàn màn 2 nonlethal kể cả làm sai/đi nhanh. Tutorial không ép chờ/làm đúng.

**Điểm cần làm rõ trong spec:** "cơ hội thấy nhìn thẳng ngăn bước tiến" là mô tả định tính — spec chi tiết cần nói cụ thể điều kiện trigger tutorial (vị trí/khoảng cách) để `02` không tự suy diễn khác với ý đồ.

**Kết luận: PASS.**

## CAM-01.3 — Sân đình

Gắn đúng điều kiện mở săn chết với C1 (hoàn tất màn 2 + cơ hội hướng dẫn + vào màn 3, không kích chỉ vì có giấy giếng). Hoàn tất → khu sau rõ, đi sớm không nhảy tiến trình.

**Điểm cần làm rõ:** "hướng tiếp cận dễ nhận biết lần đầu" dùng từ ngữ mơ hồ — cần cụ thể hóa (loại cue nào) khi viết spec, không phải lỗi chặn ở mức dàn ý.

**Kết luận: PASS.**

## CAM-01.4 — Ngõ sau đình

Chặn đường thẳng bằng **tường sập thật** (không phải rào ảo) buộc tìm tuyến vòng — đúng tinh thần "khó bằng đường đi, không khóa giả". Hoàn tất/đi tắt/checkpoint-đề-xuất đều nêu rõ ràng buộc "chỉ là đề xuất, chờ `02`".

**Kết luận: PASS.**

## CAM-01.5 — Nhà bên ao

Giữ đúng giấy thứ ba/lời dặn Văn Lộc-Văn Lâm từ spec nền; UI không chọn tên hộ người chơi. Câu móc đã đổi theo C2, không hứa trước một tuyến điều tra mới.

**Điểm cần làm rõ:** reading giấy UI có thể xảy ra trong lúc gần phạm vi săn (ví dụ nếu người chơi đọc giấy ngay khi lượt săn vừa kết thúc chưa hẳn an toàn) — tiêu chí "đọc không chết do khóa điều khiển" kế thừa từ spec nền mục 7, nhưng spec chi tiết của phần này cần nhắc lại tường minh cho đúng vị trí đọc giấy nhà ao, không chỉ dựa vào suy luận từ tài liệu khác.

**Kết luận: PASS** (đây chỉ là nhắc nhở bổ sung, không phải thiếu sót chặn).

## CAM-01.6 — Bến ao (phần rủi ro nhất, đã qua C2)

Đây là phần `09` từng CHALLENGE kỹ nhất. Outline v2 đáp ứng đúng tiêu chí đóng của C2: không thêm thủ phạm/vật chứng thứ tư/tên đầy đủ/cảnh chết; dư âm chỉ "trình bày lại sự thật cũ" (người lớn tưởng hai anh em đã đi cùng), có chữ khi tắt tiếng, xem lại được, không khóa bằng nghe/chờ. Hạ cầu dùng chốt sẵn tại chỗ, không đi tìm phụ tùng/QTE — tránh rủi ro kéo dài vô nghĩa mà `09` từng nêu.

**Điểm cần làm rõ trong spec/triển khai riêng:**
- Góc nhìn "ngược nối nhà ao→đình, lộ gian trong khuất phía sau" là một hiệu ứng camera/hình học — cần `07` kiểm tính khả thi khi vào spec dựng cảnh, outline mới chỉ mô tả ý đồ.
- Chưa có thoại/chữ cụ thể cho dư âm (đúng theo yêu cầu "chưa thêm thoại/clue literal") — khi viết, phải tự PRE riêng câu chữ trước khi sản xuất, đúng như outline đã tự nhận.
- Cần xác nhận rõ trong spec: phát hiện bến có bắt buộc phải kích hoạt trước khi sang miếu hay chỉ là nội dung tùy chọn đi qua được — outline nói "mở nhiệm vụ miếu" xảy ra "sau khi xem bờ miếu", ngụ ý phát hiện nằm trên tuyến bắt buộc đi qua chứ không phải nhánh phụ; nên nói thẳng điều này bằng một câu trong spec để tránh hiểu lầm giữa `01`/`03`/`06`.

**Kết luận: PASS**, với các điểm trên là yêu cầu làm rõ ở bước viết spec/scene, không phải lý do BLOCKED ở mức dàn ý (đúng như `09` đã đóng C2).

## CAM-01.7 — Miếu

Khớp hoàn toàn với spec nền mục 7 đã duyệt trước (readiness check đồng nhất cho cả ba tên, sai→săn chuẩn, đúng→mở cổng+nhiệm vụ 8, không đáp án/vật phẩm mới, Retry giữ trạng thái resolved).

**Kết luận: PASS.**

## CAM-01.8 — Lối ra

Không khóa/câu đố mới, không săn trả đũa sau kết thúc, ending chỉ sau khi resolved + qua trigger cổng thật, Continue/Retry dùng checkpoint màn 7. Đúng yêu cầu "gọi đúng mở lối, không thêm nhiệm vụ trước cổng thật cho ending".

**Kết luận: PASS.**

---

## Rủi ro/mơ hồ xuyên suốt cần ghi vào spec chi tiết (không chặn PRE này)

1. "Mở nhiệm vụ chính" vs "vào địa hình sớm" cần cơ chế cụ thể từ `02`, chưa có ở mức dàn ý — chấp nhận được vì đã bàn giao đúng lease.
2. An toàn đọc-giấy khi gần phạm vi săn (mục 5 "không còn lượt săn đang hoạt động") cần nói rõ hơn ở từng khu khi viết spec, kế thừa nguyên tắc ở spec nền mục 7 nhưng chưa lặp lại tường minh cho khu mới.
3. Cụm "hướng tiếp cận dễ nhận biết" (màn 3) mơ hồ, cần cụ thể hóa khi viết spec.
4. Bến ao: thứ tự bắt buộc/tùy chọn của phát hiện camera cần nói rõ một câu trong spec để tránh hiểu sai giữa các Lead tiêu thụ.
5. 40–60 phút vẫn là mục tiêu thăm dò chưa đo — không dùng làm lý do thêm nội dung.

Không phần nào trong tám phần thiếu đến mức không thể soạn thiết kế an toàn; các điểm trên là góp ý cần đưa vào spec, không phải lỗ hổng chặn ở mức dàn ý.

---

## KẾT LUẬN TỔNG

**PASS cho `MGL-CAM-01 v2`** — đúng phạm vi xin duyệt: `01` được viết spec chiến dịch tám màn theo outline này (giữ spec truyện cũ, dữ liệu NAR02A/B làm nền), tích hợp đúng 5 điểm rủi ro nêu trên vào bản spec. PASS này **không** thay cho: PRE riêng của checkpoint/schema/migration (`02`), PRE riêng của cảnh/thoại/âm thanh bến ao (`01`/`06`), QA (`05`), kiểm toán hình học (`07`), hay chữ ký Gate (`08`). Nếu đổi phạm vi/cách làm/tiêu chí so với outline đã duyệt ở trên, phải gửi lại Claude review trước khi tiếp tục.

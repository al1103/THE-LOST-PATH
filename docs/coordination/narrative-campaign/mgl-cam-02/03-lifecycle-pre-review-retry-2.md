# Review PRE — MGL-CAM-02 / 02 Lifecycle

## 1. CampaignState & mission-opened
Phân biệt unlock vs đi sớm rõ ràng: event chỉ phát từ `fresh`/`progression`, không polling vị trí/khoảng cách. Ghi `seenCutscenes` + persist **trước** frame camera đầu là cơ chế đúng để chống auto-play lặp sau crash. Không có vấn đề BLOCKER ở mục này, nhưng lưu ý **non-blocking**: không nói rõ hành vi khi ghi save thất bại (quota/lỗi I/O) ngay trước khi mở camera — nên cutscene bị huỷ hay vẫn chạy rồi retry save sau?

## 2. Migration bảng checkpoint
Bảng 5 dòng khớp đúng 5 checkpoint hiện có, prefix nhất quán, không tạo lỗ hổng (thiếu dòng → `null` → reject Continue thay vì đoán). Việc đánh dấu `cs` các mission mới chen giữa (back-alley, pond-house) là "đã xem" khi migrate từ checkpoint `pond` là chủ ý hợp lý, không mất clue/checkpoint cũ.

Một điểm cần làm rõ trước khi code (**non-blocking nhưng nên chốt**): ba `MissionId` mới (`back-alley`, `pond-house`, `pond-bank`) mịn hơn checkpoint cũ (`pond` duy nhất) — proposal không nêu nơi/ai định nghĩa trigger địa hình phân tách ba mission này khớp đúng với bảng migration. Nếu định nghĩa đó đã có trong spec cutscene gốc thì ổn; nếu chưa, cần 00 chỉ định rõ trước khi 02 cắm `transition progression` vào `main.ts`.

## 3. SaveData version 1 / validator
Giữ nguyên `product`/`version`/key, mở rộng field tuỳ chọn ở raw parse rồi bắt buộc sau normalize — hợp lý, không phá round-trip miễn validator áp dụng đúng thứ tự "parse cũ → migrate → validate mandatory". Không có blocker.

## 4–6. Đóng băng đồng hồ, snapshot/restore, input ownership — phần lớn chặt chẽ
Cổng `gameplayActive` dùng chung cho mọi update, dt=0, tách elapsed trình bày, input clear theo nhiều nhánh (skip/finish/error) đều được liệt kê đúng domain (ghost/door/torch/audio/playtime).

**BLOCKER:** Điều kiện kích hoạt **auto-play** (mục 3) chỉ loại trừ "reader/pause/modal/cutscene khác", nhưng **không loại trừ trạng thái đang bị săn/exposure** (ghost đang truy đuổi, cảnh báo ≥5m đang đếm, hoặc đang bị nhìn thấy/đứng yên theo bất biến ARCHITECTURE). Trong khi đó **Replay** ở mục 3 lại tường minh yêu cầu "không có danger session đang hoạt động". Đây là một kẽ hở công bằng cụ thể: nếu `mission-opened` do progression phát đúng lúc ghost đang truy đuổi (ví dụ người chơi vừa băng qua ranh giới mission trong lúc bị săn), lifecycle sẽ đóng băng toàn bộ đồng hồ nguy hiểm và snap camera đi trong một khoảng thời gian không xác định — vừa có thể bị lợi dụng để "đóng băng" một pha truy đuổi đang bất lợi, vừa có thể resume vào tình huống ghost/exposure không còn khớp bối cảnh người chơi vừa thấy trước cutscene. Trước khi code, proposal cần bổ sung rõ một trong hai hướng: (a) auto-play cũng phải chờ đến khi không còn pha săn/exposure đang hoạt động (như replay), hoặc (b) định nghĩa tường minh cách resolve an toàn trạng thái ghost (ví dụ buộc huỷ pha săn về trạng thái trung lập) trước khi bắt đầu session, và tiêu chí nghiệm thu phải kiểm tra case này. Đây là bất biến công bằng ở `docs/ARCHITECTURE.md`, nên không thể để mơ hồ sang lúc code.

**Non-blocking:** dt=0 chỉ đảm bảo không cộng dồn accumulator, nhưng nếu `flashlight.update`/world cosmetic sway dùng trực tiếp `performance.now()`/elapsed tuyệt đối thay vì dt tích luỹ, việc đóng băng dt vẫn có thể để lộ "nhảy khung" khi resume. Nên yêu cầu rà soát rõ: mọi hàm nhận "time" tuyệt đối trong gameplay path cũng phải được đóng băng/snapshot, không chỉ dt.

## 7. Viewmodel-only
Ranh giới 02↔04 rõ, cấm đúng `group.visible=false`, giữ beam/SpotLight/world thật. Không có blocker.

## 8. Replay/Continue/Retry/dispose
Idempotent, không chồng session, không tự unpause. Guard replay đầy đủ hơn auto-play (xem mục BLOCKER ở trên) — đây chính là bất đối xứng cần vá.

## 9. Acceptance criteria
Khá đủ để chứng minh lifecycle, nhưng cần bổ sung một case kiểm thử tương ứng với BLOCKER trên: "mission-opened khi đang bị ghost truy đuổi/exposure không được tự mở cutscene cho tới khi an toàn" (hoặc cơ chế resolve tương đương) trước khi coi test suite là đủ.

## Kết luận
Phần lớn hợp đồng chặt chẽ, nhưng thiếu guard công bằng cho auto-play trùng với pha săn/exposure là một lỗ hổng cụ thể có thể vi phạm bất biến công bằng của game và cần sửa minh bạch trong proposal trước khi triển khai.

BLOCKED

# MGL-OPENING-01 — phản biện độc lập vòng 1

- **Ngày:** 2026-12-01, múi giờ Asia/Ho_Chi_Minh. Người phản biện: `09`.
- **Đầu vào:** `/tmp/mgl-opening01-outline-v1.md`, SHA256 `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`.
- **Phạm vi:** Nguồn, ba nhịp/literal mở đầu, giới hạn tiết lộ và handoff sau Start. Đọc nguồn chỉ tại `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; chỉ ghi báo cáo `/tmp` này theo lệnh Root. Không sửa proposal, source, docs/spec, assets hoặc config.

## Kết luận

**`READY_FOR_CLAUDE` cho đúng MGL-OPENING-01 v1 có hash trên.** Không phát hiện blocker nội dung hoặc điều kiện chuyển vào gameplay cần sửa trước PRE. Đây là kết luận vòng 1 trong tối đa hai vòng, không tạo vòng sửa chỉ vì khác gu văn phong. Chưa phải Claude PASS, quyền triển khai, visual/audio PASS hoặc Gate.

## Đối chiếu nguồn và ba nhịp

| Phần | Căn cứ đã đọc | Nhận định |
| --- | --- | --- |
| A — “Mình lạc đường rồi.” | Design §Ý định xác nhận An là người lạc đường; truyện nền §1 xác nhận tìm đường ra khỏi xóm. | Một phản ứng nội tâm đúng điểm biết, không thêm nơi xuất phát, nghề nghiệp, người thân hoặc phương tiện đến đây. Nhãn `[An nghĩ]` giữ rõ người nói và phù hợp khi tắt tiếng. |
| B — “Chẳng biết hỏi ai.” | Design §Ý định có xe kéo gãy bánh bỏ lại; truyện nền/CAM-01/CS1 giữ xe kéo, giấy và xóm vắng. World có `cart-broken-axle`, `map-note` và target inspect. | Dấu xe/giấy không bị biến thành tài sản của An, tai nạn mới hoặc nguyên nhân lạc. Câu nói thể hiện chưa biết hỏi người nào, không khẳng định tuyệt đối không có ai. Không tuyên bố họa đồ vô dụng hoặc đọc hộ hướng tới giếng. |
| C — câu hỏi cũ | Truyện nền cho tiếng trẻ đếm và caption `[Tiếng trẻ đếm ở cuối ngõ]`; CAM-01/CS1 cho dấu hiệu có người bên trong; literal v2/PRE giữ câu hỏi của An. | “Ai còn ở trong xóm thế này?” và subtitle `[An nghĩ] Ai còn ở trong xóm thế này?` giữ đúng byte UTF-8 so với cueboard đã duyệt. Chỉ gợi một người để hỏi và sự tò mò, không xác nhận ma hoặc mở nhiệm vụ cứu trẻ. |

Design cũ có các đoạn mâu thuẫn/đã bị thay về mỹ thuật và xe cơ giới. Proposal đã khoanh đúng việc chỉ lấy fact An lạc đường và xe kéo bỏ lại; nguồn truyện/CAM/cutscene mới có ưu tiên. Không thấy nội dung phục hồi nhà tranh/vách bùn, xe máy hoặc mỹ thuật cũ.

Ba nhịp khác chức năng và nối nhân quả: chưa nhận ra lối → chưa có người để hỏi → một tiếng trẻ tạo lý do chú ý vào cổng. A/B không cùng lặp một câu hỏi; C giữ bí ẩn thay vì kể trước tai nạn hoặc hồn ma. Tổng 20–30 giây là delta rõ so với CS1 cũ 12–15 giây, không giả là thời lượng đã được đo. Các khoảng hình không được dùng để kéo giọng hoặc giữ khung vô nghĩa.

## Giới hạn tiết lộ và khám phá

- Không tên/biệt danh trẻ, hai anh em, lũ, cái chết, ba giấy, lựa chọn tên, miếu hoặc lời đáp cuối. Không hồi ức trước màn 6, actor giả, jumpscare/cue săn hoặc đường ma được camera tiết lộ.
- Xe đã gãy/bỏ lại là dấu người từng qua, không diễn cảnh An sử dụng xe hoặc làm hỏng xe. Camera không cầm/sửa/di chuyển xe hoặc tự bước qua cổng.
- Nhìn mép giấy không thành đọc toàn văn, hướng giếng, receipt inspect, `paper-map`, checkpoint hoặc tutorial credit. Họa đồ vẫn có ích khi người chơi chủ động tương tác về sau.
- Câu “Chẳng biết hỏi ai.” còn phù hợp trong replay như nội tâm của opening đã mở; proposal không thêm facts theo số giấy kiếm được về sau. Không kéo lùi tiến trình hoặc ép nghe lại để hợp lời.

## Một opening sau Start, rồi tự vào chơi

- Proposal nói rõ opening ba nhịp **thay vai CS1**, không nối một intro mới rồi bắt xem CS1 cũ. Tổng vẫn tám intro nhiệm vụ; CS2–CS8 và cueboard/literal cũ được giữ bằng tham chiếu, không bị viết lại trong delta này.
- Trigger chỉ sau Start tạo lượt mới và quyền trình bày hợp lệ; finish/skip/error hợp lệ tự trả FPS control và hướng dẫn đầu tiên. Không đòi một xác nhận mới để bắt đầu chơi, không tự qua cổng hoặc làm nhiệm vụ hộ.
- Skip có từ khung đầu bằng phím/nút UI; pause mọi clock liên quan khi mất input, clear held input và thu hồi audio/subtitle/camera/listener trước handoff. Không để Start/skip lọt thành E/F/Q hoặc di chuyển.
- Continue/Retry không ép xem lại hoặc queue intro lịch sử; replay tự chọn, không ghi pose camera phim vào save. Chính sách viewmodel-only/beam/light, fallback thật, reduced-motion, offline và dispose không bị đổi.
- Nhân vật vẫn tự đi/nhìn, kiểm tra giấy và mở cổng trong gameplay theo CAM-01; màn 1–2 giữ nonlethal. Dàn ý không tự mở phần runtime đang bị chặn.

## Không giả asset hoặc chứng nhận chất lượng

- Mặc định là cinematic realtime/native 3D bằng chính world/renderer/hậu kỳ game, không video ngoài, slideshow chữ hoặc màn đen. Đây là ý đồ, chưa phải ảnh/track/shot đủ sáng đã được chứng minh.
- Hai câu mới là literal đề xuất; câu hỏi cũ là literal tái dùng. Chưa có voice asset, diễn viên/accent, timestamp hoặc lần nghe/đọc thử nào được nhận là đã xong. Sở thích đọc diễn cảm được nêu như yêu cầu, không bịa đã đọc tệp Windows preference trên máy Mac.
- Caption tiếng trẻ chỉ theo sự kiện đếm thật tương ứng và phần audio được PRE/sản xuất riêng. Không coi caption là bằng chứng đã có giọng trẻ hoặc dùng âm synth/ID cũ để gọi là lời kể hoàn tất.
- `main.ts` hiện có cue `engine-stall` lúc Start và audio triển khai bằng tone/noise; việc đọc source chỉ chứng minh cue/ID ấy có thật. Proposal đúng khi không lấy tên cue làm nguồn cho chuyện An đi xe hoặc máy vừa hỏng. PRE tích hợp `02/06` còn phải xử lý cue hiện có sao cho không kể ngược bối cảnh đã chốt; không sửa cue trong tác vụ nội dung này.
- Proof shot/ánh sáng ở các trạng thái đèn thật, playback/voice/pacing, UI/muted/skip và error recovery vẫn thuộc PRE/kiểm tra của `02/03/04/06`, kiểm toán/QA đúng bước. Không dùng READY của báo cáo này thay các bằng chứng đó.

## Bằng chứng đọc và bàn giao

- Đã đọc proposal và các đoạn nguồn được dẫn: design/narrative/CAM-01/CAM-02; literal v2 cùng PRE literal; các phần cart/map target và cue Start/audio liên quan. Hash các tệp được proposal liệt kê khớp khi đọc.
- Cutscene spec `aea8127d…e3df7cff`, CAM-01 `91d6ac9c…8c3a6c03`, truyện `27c69348…ee82a8a6`, NAR-02B `086fe593…0bb1962` và cueboard v2 `84ffb585…5f23102` không bị thay. So sánh trực tiếp xác nhận câu hỏi C và nhãn tái dùng giữ byte-exact.
- Chỉ có lệnh đọc/hash/so sánh văn bản, Exit `0`; không chạy tests, browser, render, Claude hoặc subagent. Không ghi repo/docs/source/assets và không coi SOURCE FREEZE5 đã được gỡ.
- Root có thể chuyển đúng v1 sang Claude PRE cho delta opening/literal. Nếu sau PRE đổi phạm vi, câu chữ hoặc ý đồ thì review lại đúng phần; không tự triển khai hoặc nhận game/intros/P1/Gate đã hoàn tất. Bàn giao báo cáo rồi dừng.

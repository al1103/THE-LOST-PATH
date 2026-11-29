# Claude review — thiết kế MA GIẤU — LẠC

- Phạm vi: review chỉ đọc tài liệu `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md`; chưa có code mới.
- Trạng thái CLI: Claude Code đã chạy được bằng tài khoản đã đăng nhập trong phiên PowerShell này.

## Feedback và quyết định

1. **Danh tính sản phẩm, entry và save Chú Bảy còn nhập nhằng.** Chấp nhận. Thiết kế nay chỉ rõ app ID `vn.magiau.lac`, tên sản phẩm mới, runtime riêng `src/ma-giau-lac/`, save namespace mới, entry riêng; nguồn Chú Bảy không được bundle hay xuất hiện trong Continue.
2. **“Không bị nhìn” cần định nghĩa để tránh ma bật ra trước mặt.** Chấp nhận. Ma chỉ chuyển giữa các điểm ẩn nấp đã author khi nằm ngoài camera frustum cộng vùng đệm 12° và bị vật cản thật che hoàn toàn; không có điểm hợp lệ thì chờ. Mốc AI phải kiểm thử biên tầm nhìn, collider và destination.
3. **Tương tác kết thúc chưa cụ thể.** Chấp nhận. Người chơi ghép tên qua manh mối rồi chọn một trong ba tên tại bài vị ở miếu; sai tên được cảnh báo, đúng tên hoàn tất.
4. **Thứ tự các dấu mốc chưa rõ.** Chấp nhận. Ba mốc giếng → sân đình → bờ ao theo tuyến tính; chỉ có lựa chọn đường vòng cục bộ.
5. **Ước lượng AI thiếu thực tế.** Chấp nhận. Thiết kế ghi rõ đây là hệ thống AI/đường đi mới, tách thành mốc độc lập và không coi AI Chú Bảy là sẵn có.

Claude không sửa file. Các nội dung đã xử lý được đưa vào thiết kế; không còn câu hỏi review nào cần người dùng quyết định ngoài việc duyệt thiết kế tổng thể.

## Review bổ sung — cửa nhà và quy tắc ma

Claude review chỉ đọc phần cửa mới và nêu năm chỗ cần khóa: trạng thái/va chạm khi hé, cách nhìn ma qua khe, thứ tự E khi đang Q, ma có quyền thao tác cửa hay không, và kích thước khe. Thiết kế quyết định cửa có ba tư thế hình học 0°/18°/90°, giữ Q tạm mở góc 18° (~0.25 m) rồi thả để đóng; đóng/hé chặn người, chỉ mở 90° mới cho qua; tia thật qua khe có thể nhìn ma và mọi phần hình ma nhìn thấy đều làm nó đứng lại; ma không tự dùng cửa; khe hé không cho ma đi qua. Claude xác nhận phần này nhất quán sau khi bổ sung, đồng thời nhắc quy tắc E override Q.

Claude review delta cuối nêu một khoảng trống nhỏ: Q đang được giữ sau khi E mở cửa 90°. Đã quyết định và ghi rõ Q bị bỏ qua khi cửa mở; người chơi cần nhả Q rồi nhấn lại để bắt đầu peek mới. Cùng các quy tắc graph đường đi: cửa đóng/hé chặn edge; chỉ cửa mở hết cho ma đi qua. Không còn mâu thuẫn tác động lớn nào được báo cáo.

## Full-spec review — verdict NOT READY, fixes applied

Claude reviewed the complete specification and identified three P0s plus three P1s:

1. Version/output could overwrite prior builds. Fixed at version `0.1.0`, test path `release/ma-giau-lac/0.1.0-test/`, final path `release/ma-giau-lac/0.1.0/`; explicitly preserve all prior installer/ZIP outputs.
2. Capture warning/range unquantified. Fixed to warning from at least 5 m, no capture for at least 3 seconds, capture only within 1.1 m while unseen; the well tutorial encounter is nonlethal.
3. Wrong-name choices had no cost. Fixed: a wrong shrine answer triggers a warned hunt and the player must evade before trying again; no clue bypass.
4. Checkpoints and difficulty curve vague. Fixed: checkpoints at start gate and after each well/communal-yard/pond marker; well is a safe tutorial, yard enables real hunts with two graph routes, pond opens full multi-route/repeat hunts, while fairness values remain fixed.
5. Q-peek wording. Fixed the restore target to closed at 0°.
6. Review cadence was considered heavy. Preserved the user's requested Claude feedback loop while consolidating to four playable/release milestones.

Claude requested preserving old output paths; the spec and plan explicitly prohibit changing old installer, ZIP or release directories.

## Final full-spec review — verdict READY

Claude reviewed the complete current specification as pasted text only; it did not inspect or modify source code, installer files, or the filesystem. Verdict: **READY**, with no remaining high-impact contradictions or missing design decisions.

Claude confirmed the latest fixes are clear and consistent:

- Q works only on a closed door; E opens directly to 90°; Q is ignored while open; re-peeking requires closing, releasing Q, then holding Q again.
- When watched, the ghost stops approaching, waits at most 2 seconds, then retreats along a valid hiding-graph edge at no more than 0.8 m/s. It cannot attack while watched and waits if no retreat route exists.
- The abandoned two-room house is explicitly located at the pond landmark.

One non-blocking implementation detail remains open: the spec caps retreat speed but leaves active approach/chase speed to implementation. Resolve that consistently during the ghost-AI milestone. Claude's locked brief also confirms the ordered route (bamboo gate → well → communal yard → pond/house → shrine → exit), checkpoint/retry behavior, fair warning/capture bounds, functional doors, and staged Windows delivery while preserving legacy artifacts.

This is a **spec-only review**, not code, gameplay, or packaging approval. No source code or release artifact was changed during the review.

**Review PART A (method prototype: hollow cuff shell, 3 joint states, finite cloth/skin checks) — không xét Part B pose/attachment, không xét production patch.**

## Điểm được xác nhận đúng hướng
- Chẩn đoán gốc hợp lý: `loft()` caps=true tạo đĩa đặc ở cả hai đầu ống tay áo, đúng là nguyên nhân semantics sai (vải lấp kín thay vì có lỗ cho cẳng tay).
- Không đụng `loft()` mặc định (palm vẫn cần cap) — cô lập đúng phạm vi.
- Không gán 36 changed-rest-pairs thành 36 new-penetration — đọc đúng raw F1 (0 new crossing, 32/32 witness trùng `right-palm-forearm`/`right-sleeve-cuff`).
- Tetraization 5 bays×12 wedges×≤6 tetra có self-check boundary-match-rendered-triangles, không lấy convex-hull thay cho embedded-solid proof — đúng tinh thần "không tự tạo generic containment engine".
- Bounded budget, scope `/tmp` only, Part B explicitly chưa READY — tôn trọng đúng ranh giới PRE.

## Thiếu / mơ hồ / rủi ro cụ thể cần làm rõ trước khi PRE

1. **Đầu gần (proximal, z=.460) của cuff chưa được xử lý rõ.** Văn bản nói hiện tại "mỗi đầu" đều có disc cap (120..131 tại z=.252 và một disc tương ứng ở đầu kia), và đề xuất bỏ **cả hai** cap để làm shell rỗng. Nhưng chỉ đầu z=.252 (cổ tay) cần hở để cẳng tay xuyên qua; đầu z=.460 nối vào ống tay trên. Nếu bỏ cap ở đầu đó mà không xác minh boundary loop mới có được mesh ống-tay-trên che phủ/hàn liền hay không, có thể lộ khoảng hở/seam mới chưa từng tồn tại. **Checklist A-D hiện không có mục nào kiểm tra continuity/coverage ở đầu proximal này** — đây là một lỗ hổng topology cụ thể, không phải suy diễn.
2. **Semantics "reuse vs build mới" cho predicate manifold/point-in-solid chưa xác nhận.** Mục B/C giả định có sẵn cơ chế kiểm tra edge-adjacency=2, oriented-volume, point-in-tetra từ hạ tầng F1 cũ. Nếu các predicate này phải viết mới, nó mâu thuẫn với ràng buộc "không viết generic containment engine". Proposal cần nói rõ: những hàm kiểm tra ở B/C là tái sử dụng nguyên xi từ harness F1, hay là code mới — nếu là mới, cần liệt kê rõ phạm vi (bao nhiêu dòng/predicate) để Root đánh giá đúng là "prototype check" chứ không phải "viết engine mới trá hình".
3. **Epsilon/tolerance cho "boundary ambiguous" chưa có con số.** Mục C liệt kê negative controls đúng hướng (inside-VOID, inside-wall, overlapping cells → REJECT/OPEN) nhưng không có ngưỡng số học cụ thể để phân biệt PASS/REJECT/OPEN tại biên. Thiếu epsilon này, kết luận "ambiguous → OPEN" dễ bị áp dụng chủ quan lúc chạy thật.
4. **k_i (hệ số độ dày) không cho độ dày đều trên cả hai trục.** `k_i=min(1−.0015/rx_i, 1−.0015/ry_i)` áp cùng một k lên cả rx và ry của ring elliptical; trục có tỉ lệ lớn hơn sẽ dày hơn 1.5mm còn trục kia đúng 1.5mm. Đây là xấp xỉ hợp lý cho prototype nhưng cần được gọi đúng tên là "xấp xỉ offset không đều", không phải "độ dày 1.5mm" tuyệt đối — nếu không, kỳ vọng sai ở bước D (strain bounds) khi so sánh ring thực tế.
5. **Timing budget (15s wall/5s CPU) có nguy cơ không khả thi** nếu bao gồm cả khởi động harness/browser cho build + 6 controls + 3 states + tetra decomposition tới 360 tetra. Nếu budget đã bao gồm overhead khởi động, nên nói rõ breakdown (ví dụ: Xs build, Ys mỗi state) để tránh tự động rơi vào NOT-RUN ngay từ đầu và tạo ảo giác "đã thử nhưng hết giờ" thay vì đánh giá được.
6. **Reasoning "inner point luôn nằm trong old convex hull" đúng về mặt toán nhưng cần nêu rõ phạm vi áp dụng:** chỉ đúng nếu clearance/focus/palm/finger checks dùng hull tính trên đúng tập outer-ring-vertices cũ (per-ring hoặc toàn cục monotonic theo tập con) — cần xác nhận rằng các nơi tiêu thụ hull (clearance code hiện tại) thật sự dùng toàn bộ outer vertex set làm input, không dùng một hull đã precompute/cached từ trước có thể lệch.

## Kết luận
Phương pháp tổng thể (hollow shell + inner/outer wall + annular strip + tetra-decomposition check) là một hướng sửa đúng bản chất (cloth thật có lỗ, không fake bằng flag suppression), và tuân thủ đúng ràng buộc không tái tạo F1/không mở rộng phạm vi. Nhưng còn ít nhất 2 điểm concrete chưa đủ rõ để triển khai prototype an toàn: (1) xử lý đầu proximal chưa có bằng chứng continuity, và (3) ngưỡng epsilon cho ambiguous-boundary chưa định nghĩa — cả hai đều là "assumption về ring/tetra/collision chưa đủ concrete" theo đúng tiêu chí được giao.

**OVERALL: BLOCKED**

(Chỉ cần bổ sung 2 mục trên — đầu proximal + epsilon cụ thể — cùng làm rõ mục reuse-vs-new-code cho predicate ở B/C; không cần viết lại toàn bộ proposal.)

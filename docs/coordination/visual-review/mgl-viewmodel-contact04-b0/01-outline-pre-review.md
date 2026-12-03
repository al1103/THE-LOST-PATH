OVERALL: BLOCKED

Nhận xét dàn ý B0 (chỉ về phạm vi/deliverable, không đòi numerical witness):

**Mơ hồ / thiếu cần làm rõ trước khi author spec chi tiết:**

1. **Mục 1 — "stance relation" chưa định nghĩa**: liệt kê "stance relation vàdispose/mask semantics" nhưng không nói rõ stance (standing/crouch) ảnh hưởng thế nào tới hierarchy anchor (có phải re-parent hay chỉ đổi transform?). Nếu không chốt trước, author có thể tự quyết định phạm vi rộng hơn (vd. đụng tới animation/blend) mà outline chưa cho phép.

2. **Mục 2 — "Chỉ bỏcap khi cómeshliền thaythế" mâu thuẫn tiềm ẩn với mục 1**: mục 1 nói "không physics/camera/FOV/near/save/doors/main/world/UI/audio" nhưng không loại trừ rõ ràng liệu việc nối skin-loop có đụng tới geometry do agent khác sở hữu (03 world) hay không. Cần một dòng xác nhận minh bạch: toàn bộ mesh mới (upperarm/skinbridge/cuff) là geometry mới 100% thuộc sở hữu 04, không sửa file nào ngoài phạm vi lease 04 — hiện outline ngụ ý điều này nhưng không phát biểu tường minh.

3. **Mục 3 — "authoredposes" số lượng và tiêu chí chọn chưa đủ rõ**: "Tốiđa4posefamilies" là giới hạn trên, nhưng không có tiêu chí tối thiểu — nếu chỉ 1 pose family bao phủ cả 3 nhóm thiếu (frontpitch0/corner+.4/fourwalls0) có được chấp nhận không, hay bắt buộc ánh xạ 1-1? Nên yêu cầu bản chi tiết nêu rõ mapping pose→region trước khi coi đã đủ deliverable.

4. **Mục 4 — "allblocked" fallback chưa có đường thoát rõ cho author**: nói "giữBLOCKED;không tăngplayerdistance/radius/tolerance hoặc tắtmesh" — đúng nguyên tắc, nhưng không nói ai/khi nào quyết định dừng hẳn B0 nếu domain thực sự infeasible toàn bộ (báo cáo lên 00/Root?). Thiếu một câu escalation path.

5. **Mục 6 — "Khôngmởproductionbeforeexactdetailedspec+implementationPRE" nhưng chưa nói ai review bản chi tiết lần 2**: outline nói "07/Rootread rồi ClaudePRE đúngbảnchi tiết" — nên xác nhận thứ tự: 07/Root đọc trước rồi mới gửi Claude, hay song song? Một câu rõ ràng về trình tự tránh hai bên review bản khác nhau.

**Về boundary (đạt):** phạm vi ghi giới hạn đúng lease 04 (flash/geometry/index/tests), loại trừ rõ các vùng không đụng (physics/camera/FOV/save/doors/main/world/UI/audio), không tự mở rộng sang hand/torch shape hay sinh vật lý tổng quát — đúng tinh thần AGENTS.md về single-writer lease và không tự ý mở rộng phạm vi.

**Về deliverables (tạm đủ nhưng cần vá lỗ mục 1,2,3 ở trên):** 6 mục bao phủ hierarchy, skin-loop, authored poses, clearance/caching, giữ nguyên 9 fixtures, và dependency/migration/order — đủ khung nhưng 3 điểm mơ hồ trên cần được chốt bằng câu bổ sung ngắn trong outline (không cần số liệu) trước khi cho phép soạn spec chi tiết.

**Kết luận:** sửa 5 điểm mơ hồ trên (đặc biệt mục 1 "stance relation", mục 2 sở hữu geometry minh bạch, mục 3 tiêu chí mapping pose, mục 4 escalation path khi infeasible toàn domain, mục 6 trình tự review) rồi gửi lại.

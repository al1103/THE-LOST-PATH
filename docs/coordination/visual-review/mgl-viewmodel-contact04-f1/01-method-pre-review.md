Dùng vai trò Claude độc lập để review CONTACT04-F1 + addendum (chỉ đọc văn bản, không tool/không sửa file).

## Kết luận: **PASS** (có ghi chú cần tuân thủ khi triển khai PRE)

Phạm vi được giữ đúng: method F1 chỉ là witness hình học hữu hạn (16×9×3, ≤432 vùng, ≤864 endpoint, ≤50s), không optimizer/generic IK/containment engine, và tài liệu tự nhận BLOCKED_SELF_SOLID/ATTACHMENT_UNPROVEN không phải production candidate. Ngân sách con cộng đúng (5+30+15=50s). Không có chỗ nào tự nhận witness = SAFE/anatomy/Gate PASS — đúng ràng buộc đã nêu.

## Điểm mơ hồ/rủi ro cần làm rõ trước khi chạy

1. **Công thức "tương đương" cho trục d chưa có self-check.** Addendum viết `d=(a×l)/|a×l|` *tương đương* `d=(0,342,224)/√167140` như một đẳng thức cho sẵn, nhưng không có bước assert runtime kiểm tra hai công thức này thực sự khớp (và rằng `(l,d,a)` trực chuẩn: `a·l≈0`, `a·d≈0`, `l·d≈0`, mỗi vector unit) trước khi dùng. Guard "numeric ambiguity → STOP" chỉ bắt trường hợp suy biến (a≈±ex), không bắt lỗi số học/typo trong công thức rút gọn. **Đề xuất:** thêm orthonormality assertion tường minh là một phần của "numeric ambiguity" guard đã yêu cầu, STOP nếu lệch > tolerance.

2. **Hai ngưỡng "near" khác nhau dễ lẫn trong code/log.** Fullhead/lens dùng `near=.035` chuẩn, còn tập A (forearm) dùng ngưỡng riêng `.036` (near+1mm) theo công thức depth riêng (`ez·M(b_v+t) ≤ −.036`). Nếu implementation dùng chung một biến `near` cho cả hai thay vì tách rõ, sẽ âm thầm đổi điều kiện head-frustum. Không phải lỗi trong đặc tả, nhưng là rủi ro triển khai cần ghi chú tường minh trong code/raw log (đã có yêu cầu ghi mọi threshold, nên chỉ cần nhấn mạnh tách biến).

3. **C-4W0 gần như chắc chắn NO_WITNESS.** Tường fourwalls ở `±.23m` trong khi translation box cho phép `x∈[−.25,.25]`, `z∈[−.45,.15]` — biên giữa tường và box chỉ còn ~2cm, cộng margin body 2mm + lens 20mm gần như triệt tiêu dư địa. Đây là kết quả hợp lệ theo spec (NO_WITNESS là outcome hợp lệ), chỉ nêu để người đọc kết quả không bất ngờ/nghi ngờ bug khi fixture này fail hàng loạt.

4. **Tiebreak chọn ≤2 endpoint (farbase-anchor gần nhất + centroid) không phải chứng minh toàn miền.** Đã được chính văn bản thừa nhận ("không tối ưu bbox liên tục", "không theorem infeasible"), nên đây là giới hạn đã khai báo chứ không phải lỗ hổng che giấu — không cần sửa, chỉ xác nhận không bị diễn giải nhầm thành proof đầy đủ của vùng.

5. **Phụ thuộc vào cấu trúc scene-graph thật khi gắn `group.quaternion`/`group.position` vào camera node** chưa được xác minh trong phạm vi proposal này (đúng, vì F1 cấm browser/probe). Đây là điểm cần đối chiếu ngay khi PRE thật sự chạy (đọc actual parent chain), không phải lỗi của đặc tả.

## Tiêu chí còn thiếu nhỏ

- Chưa nêu rõ ai/bước nào chịu trách nhiệm xác nhận "orthonormal frame" trước khi nhân J — nên bổ sung vào danh sách guard ở §1 addendum (cùng nhóm với "normalization0/không finite → STOP").

Các điểm trên không yêu cầu đổi 16/9/3/432/864/50s hay bất kỳ ngưỡng/giới hạn nào đã khóa — chỉ là điều kiện runtime cần Root/04 tự đảm bảo khi hiện thực hóa PRE. Với điều kiện bổ sung assertion ở mục 1, method F1 đủ chặt chẽ để cấp PASS cho đúng phiên bản văn bản này.

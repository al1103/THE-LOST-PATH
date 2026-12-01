PASS

Căn cứ kiểm tra:

1. **Không có hash freeze7 bịa đặt trước khi ghi byte**: Toàn bộ tài liệu chỉ dùng hash freeze6 đã biết (`0043f0db...` và `ab96906b...`) làm input tham chiếu tại G1. Freeze7 chỉ được tạo "exclusive 31-freeze7-before-manifest.json" ở G3 **sau khi** cả hai STOPWRITE (03 và 05) đã hoàn tất, với "actualcurrent71path/hash/bytes/mtime" — tức hash thật đọc lại từ đĩa, không phải số liệu suy đoán trước. G3 còn yêu cầu "Đọc lại manifest và rehash71paths lập tức" để tự xác nhận, đúng nguyên tắc không xác nhận hash tương lai.

2. **Chuỗi khóa G0→G4 đủ chặt, không hở**:
   - G0: cấm dispatch 03/05 cho writer cho đến khi nhận **07C STOPWRITE** + report/Exit/guard sạch + ghi ledger — đúng yêu cầu chặn writer trước khi có bằng chứng 07 khóa xong.
   - G1: root tự re-hash 71 paths so với freeze6 ngay trước writewindow, dừng nếu lệch ngoài kiểm soát — chống drift giữa thời điểm duyệt kế hoạch và thời điểm ghi thật.
   - G2: phân tách rõ quyền ghi (03 chỉ world/worldtest, 05 chỉ SELF), bắt buộc đọc-ngay-trước-ghi và kiểm diff/mtime sau ghi — đúng AGENTS.md mục chống ghi đè đồng thời.
   - G3: so exactdiff đúng 3 path cho phép (06-ben-ao.ts, world.test.ts, cs6-route.spec.ts — khớp với "Exact scope03" 2 file + "scope05" 1 file), rồi mới tạo manifest freeze7 bằng hash thật-sau-khi-ghi.
   - G4: browser run (05) chỉ được phép sau khi có manifest freeze7 thật, và phải so khớp guard trước/sau với đúng manifest đó — không cho phép "biết trước" hash, chỉ cho phép dùng baseline đọc lại ngay trước chạy.

3. **Không có khai báo đã hoàn thành việc sửa** — toàn văn bản dùng thì tương lai/điều kiện ("sẽ", "chỉ sau khi", "nếu... thì dừng"), đúng bản chất PRE (trước-implementation).

4. **Scope đối chiếu với facts rg/code thật khớp nhau**: `rustedIron = matte(0x43352c)` tại world/index.ts:323 và hai callsite grip/pawl tại 06-ben-ao.ts đúng như rg liệt kê; helper `matte()` có đăng ký `materials.add` và disposal dùng traverse (không fixed-list) — khớp với tuyên bố "material mới sẽ được Set.add và loop dispose", không cần test mirror mới.

5. Không có tool-call giả, không yêu cầu ảnh/visual review trong văn bản này (rà ảnh được giao cho Root+QA tự thực hiện, không gửi Claude) — đúng chỉ đạo người dùng 2026-11-30.

Không phát hiện mâu thuẫn logic, không phát hiện hash tương lai bị giả định sẵn, trình tự khóa đủ để ngăn race-condition ghi đè giữa các phiên song song theo đúng yêu cầu AGENTS.md.
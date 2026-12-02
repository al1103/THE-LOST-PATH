# 04E3 — outline bài toán mới: global q+t và khớp cổ tay–cẳng tay

Ngày 2026-11-30. Trạng thái: PREPARATION / NO SEARCH / NO CANDIDATE.

Nguồn duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, hiện `SOURCE_FREEZE_3_ISOLATED_RUNTIME`. Không ghi repository, không Claude, không browser, không optimizer/sweep/profiler trong cửa sổ QA05. Chỉ ghi outline và manifest trong `/tmp`. Chờ thông báo Root giải phóng CPU sau QA; thời gian trôi qua không phải giấy phép chạy.

## 1. Căn cứ và giới hạn proof đã có

Đã đọc lại actual `flashlight/index.ts`, `geometry.ts` baseline cách ly và `/tmp/mgl04e2b-handoff.md`.

- Index SHA256: `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`.
- Geometry SHA256: `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092`.
- Rest geometry thật 4386 vertices; palm loft 10 rings × 12 sides + 2 caps = 122 vertices, 240 triangles. Cuff/seam là mesh riêng. Fingers/thumb/torch/lens có geometry riêng, lens origin `[0,0,-.186]`.
- 04E2-B: ở đúng q VÀ t của rigid best, 1599 unchanged-focus vertices đã có bbox 41.86902184%. Mọi cách đổi riêng forearm giữ transform đó đều bị chặn bởi bbox con này.
- Bất đẳng thức containment bbox trên KHÔNG phải lower bound toàn cục khi q hoặc t được tìm lại: projected x/depth và y/depth đều đổi. Không kết luận global infeasible; cũng chưa có global candidate.
- Không replay SO(3)100k, 6DOF rigid9164eval, wrist363 fixed-transform hoặc các profiler đã xong.

## 2. Biến tìm mới — tối đa 8 DOF, không lưới cũ

Bài toán feasibility, không chỉ tối thiểu hóa coverage:

`p_world(v) = cameraPosition + Q_camera * (q_global * D_joint(v; alpha,beta) + t_global)`.

- `q_global`: 3 DOF trên SO(3), quaternion chuẩn hóa; cập nhật bằng exponential-map/trust region, không Euler interpolation và không cố định q_best cũ.
- `t_global`: 3 DOF của cả tay–đèn trong camera-local space. Không cố định vị trí cũ, không di chuyển lens riêng. Camera/FOV/aspect/near/far không đổi.
- `(alpha,beta)`: 2 DOF cổ tay, forearm+cuff+seam là nhánh gắn vào wrist. Khởi đầu giữ miền thiết kế của research04E2-B: flexion `[-80,80]` độ, deviation `[-25,25]` độ; không thêm free twist/180° hay elbow giả tại cuff để né vật cản. Đây là miền thiết kế cần PRE duyệt, không tuyên bố là chứng nhận y học.
- Không có biến scale, kích thước ngón/đèn, chiều dài xương, camera offset, visibility, vật liệu trong suốt, obstacle omission hoặc chỉnh fixture.

Với `(q,alpha,beta)` cố định, dùng support của full posed geometry để suy ra miền t khả thi trong fourwalls/floor: mỗi mặt tạo bất đẳng thức tuyến tính theo t. Full-head frustum cũng tuyến tính theo t trước phép chia perspective. Cắt miền t bằng đúng các constraints; không sử dụng lại 70 anchor rays, orientation bank hoặc grid fixed-transform.

Không ấn định hộp t tùy tiện để tìm nhanh rồi gọi global proof: miền t phải được bao bởi physical supports + full-head near/frustum. Nếu vì tính thực dụng có thêm local trust region thì báo rõ miền đó; hết budget chỉ kết luận search không tìm được trong miền đã xét.

## 3. Hierarchy và topology dự kiến trong prototype /tmp

Rest mesh và mọi index buffer giữ nguyên; nguồn không bị sửa.

- Pivot lấy từ actual palm ring4: `[.066,-.023,.088]`. Ring0..4 giữ nguyên hình học distal hand; tất cả fingers/nails/thumb/torch giữ rigid quan hệ gốc.
- Proximal palm ring5..9 + cap121, cuff và seam nhận cùng quaternion joint. Không co xương, không đổi radii các ring, không xoay cuff độc lập khỏi forearm.
- Bridge ring4→5 dùng 24 triangles và shared vertices hiện có; ring topology kín chưa đủ để gọi hình học khớp đạt.
- Forearm axis lấy actual palm end `[.223,-.247,.43]` trừ pivot; lateral là localX trực chuẩn hóa theo axis, deviation là axis×lateral. Exact multiplication order phải được ghi trong script/result và khóa trước search.
- Lens, Spotlight, target và dust-beam nằm trong nhánh tay–đèn. Lens origin/direction lấy từ global q+t thật; không fake hướng beam để bù pose.

Anatomy/self-intersection guards cho candidate:

1. Kiểm tất cả edge incidences, zero-area/inverted bridge triangles, ring radii/rigid bone-length invariance; ghi min/max bridge edge-length ratio so rest. Không lấy “mọi edge dùng2 lần” thay cho proof không tự xuyên.
2. Triangle–triangle narrowphase ở bridge/proximal forearm so distal palm/thumb/torch và giữa các phần mới di chuyển; bỏ adjacency chỉ đúng shared edge/vertex. Các tiếp xúc grip hoặc skin–sleeve có sẵn ở rest phải được định danh theo triangle pair và giới hạn giao hiện có, không blanket-exempt theo tên mesh. Giao mới do fold phải reject.
3. Đầu forearm phải hướng xuống/tới phía phải thân người có thể đọc được; không đặt tay ngược bên trái, đi qua camera hoặc quay tay ra sau để giảm bbox. Prototype sẽ báo forearm end vector/attachment, signed bend và depth mọi moved vertex. Guard nghiên cứu đề xuất: moved forearm ở trước near+1mm và end thấp hơn joint ít nhất5cm. Đây là guard bổ sung bảo thủ cần Root/PRE xác nhận, không nới tiêu chí cũ.
4. Baseline không có torso mesh/bộ xương avatar đầy đủ. Collider bán kính.23m là player movement volume, KHÔNG tự động là vật đặc “cấm tay chạm” vì tay thuộc cơ thể. Chưa thể chứng nhận chống xuyên thân hoàn chỉnh chỉ từ collider đó. Cần một torso/shoulder anatomical envelope được duyệt hoặc review gameplay ở bước sau; thiếu nó phải được ghi là hạn chế, không tự cấp anatomy PASS. Không tự tạo elbow ở vị trí cuff giữa forearm.

## 4. Bất biến acceptance giữ nguyên

Scale toàn cụm1; tất cả mesh/triangle được giữ và tham gia geometry check. Không tắt visibility/alpha, cắt vertex hay cố ý đưa forearm sau near để giấu. Không chuyển phần mesh bị clip thành metric không cần kiểm; báo toàn bộ clipped/behind-near counts bên cạnh metric kế thừa.

Mỗi endpoint cần đồng thời:

- Full head gồm shoulder/rim/protective-lip/glass và lens center nằm trước near, sau far và NDCx/y trong±.94.
- Bbox focus theo cùng tập mesh/định nghĩa cũ ≤.40 viewport; palm≥8 vertices trong frustum; từng4finger≥100 vertices và bbox≥1024px tại1280×800. Không đổi cách clamp/count để xanh.
- Solve full posed hull/actual solid clearance≥2mm; lens center clearance≥20mm. Final independent validator giữ hull≥1mm/lens≥18mm, không đổi hai tầng margin thành cùng một chỉ số dễ hơn.
- Forearm/wrist topology, self-intersection và anatomy guards đã nêu; giữ toàn bộ hand–torch geometry rest, không scale model để giảm area.
- Fourwalls±.23 không được gắn unsupported; no endpoint hoặc nonconverged vẫn BLOCKED, không base fallback/SAFE giả.

## 5. Full-solid validator — sửa lớp lỗi104miss, không lặp187rays

World-space AABB chỉ broadphase. Narrowphase phải dùng actual mesh-local solid cùng matrixWorld hiện tại.

- Full rig hull được dựng lại từ posed vertices sau joint transform; không dùng186-vertex rigid hull cũ để chứng nhận arm đã bend.
- Với convex solids: full convex hull–polytope SAT để phân loại overlap; distance certificate dùng separating unit-axis gap hoặc exact convex distance. Zero-margin SAT là exact polytope intersection; thêm axis margin là sufficient conservative clearance, KHÔNG gọi exact Euclidean/completeness proof. Nếu GJK/distance không hội tụ phải báo failure, không SAFE.
- Box dùng OBB local thật; cylinder dùng rendered convex polytope vertices, không dùng ideal radius thay mesh. Rotated/scaled mesh được xử lý trong local/world transform đúng, tránh false world-AABB penetration.
- Concave closed solid: triangle–hull tests cộng containment hoặc convex decomposition đã kiểm định kín. Chỉ boundary triangles không bắt được hull nằm hoàn toàn trong solid. Open/custom/instanced/skinned occluder phải có semantics và oracle rõ trước acceptance; không skip hay dán fixture unsupported để xanh.
- Lens sphere/point clearance kiểm với solid thật, có containment;20mm solve/18mm final. Body margin phải áp toàn hull, không chỉ vertex nằm ngoài solid.
- Fourwalls/floor là giao halfspaces convex: mọi posed vertex giữ margin bảo đảm cả triangles/hull. Với finite props thì kiểm vertex đơn thuần không đủ.
- Counterexample bắt buộc cho oracle: finite-crate307 cũ, camera `[0,.95,0]`,pitch+.4,crate`.4×.8×.3` ở`[.285,.4,-.475]`,zero joint. Phải reject104 local-solid penetrations/triangle intersection dù187rays hit0. Reuse raw certificate làm expected evidence; chỉ chạy lại nếu oracle mới cần kiểm định, không đo lại stage cũ để tạo số.
- Thêm finite box lồng trong hull, hull lồng trong box, edge/face-only intersection không chứa vertex, rotated box, actual moving-door leaf; khác biệt>epsilon hoặc containment không rõ phải BLOCKED.

## 6. Một batch search có giới hạn — CHƯA ĐƯỢC CHẠY

Chỉ chạy sau Root cho phép CPU, nguồn/hashes vẫn đúng và QA freeze được Root giải phóng cho research CPU. Chưa implementation nên vẫn /tmp only.

Phase A chỉ một fixture khó: camera thực eye.95,pitch/yaw0,1280×800,FOV68,near.035, four solid faces±.23 + floor top.055. Tất cả số này giữ nguyên fixture cũ; không dời wall/camera.

- Tối đa12 initial seeds: bao gồm rigid best làm warm start, neutral-hand + arm-down geometry-derived seeds và phần còn lại low-discrepancy trên 8DOF; không replay orientation bank/grid100k. Mỗi seed cùng được cập nhật q+t+joint, không cố định q/t cho các seed sau.
- Constrained local/trust-region hoặc derivative-free multistart; cheap analytic supports/head rejects trước actual projection. Tối đa800 evaluations/seed =9600; tối đa4 refinements×400 =1600; tổng≤11200 evaluations và≤30s CPU/45s wall-clock, chạm giới hạn nào dừng đó. Bộ đếm và elapsed phải được lưu kể cả kết quả fail.
- Chỉ giữ tối đa8 candidates qua tất cả cheap physical/projection guards để independent full-solid/self-collision verify; phần verify thêm tối đa15s wall-clock. Không tăng restart/budget âm thầm và không gọi budget exhaustion là infeasible proof.
- Penalty-score chỉ hướng dẫn tối ưu. Candidate PASS phải kiểm từng hard constraint trên actual vertices, không chấp nhận “ít vi phạm”/least-penalized. Ưu tiên feasibility có slack; endpoint sát ngưỡng vẫn chỉ được chấp nhận nếu independent validator xác nhận, không trừ epsilon khỏi ngưỡng2/20mm hay40%.
- Không có candidate sau budget: nêu hard constraints nào active/vi phạm, min feasible area và giới hạn miền; dừng, không mở rộng matrix/performance/runtime. Fixed1599 lower bound không được dùng thay báo cáo global search mới.
- Có candidate: lưu full q+t+joint, geometry/hash, actual Three.js independent projection và solid certificate trước. Một fixture không certify domain; chờ Root quyết định mở coverage tiếp.

## 7. Evidence và coverage kế tiếp nếu có candidate

Raw mới dự kiến: `mgl04e3-search.mjs|py`,source-manifest,counters/results,exact candidate pose,posed geometry/indices hash,full-solid certificate,joint edge/triangle/ring metrics,independent Three.js verifier. Before/after hashes của flashlight/index+geometry+contracts+player và source authority phải khớp; phát hiện drift thì dừng không ghi đè.

Sau candidate một fixture, mới đề xuất coverage tăng dần: standing/crouching,pitch0/±.2/±.4/±.8/±1.2/±1.4,yaw/oblique corners,±.23/.325,actual PlayerController,finiteprops,door0/Q18/90,moving door và actual world snapshot03J ổn định. Không đổi old tests hoặc gọi mẫu không thuận unsupported. Motion không suy ra an toàn từ hai endpoint; mỗi displayed endpoint phải current-validate, cache revalidate actual geometry/door matrices. Zero-result branch không được reach trong supported gameplay khi triển khai.

Actual gameplay capture/tự mở ảnh chỉ sau nguồn/implementation được duyệt và Root mở bước đó; không Claude ảnh. Xem đặc biệt wrist không gãy, forearm xuống phía thân, grip4fingers/thumb không hở, barrel/head đủ hình, đèn/beam xuất đúnglens và toon/sepia. Metrics không thay visual review.

## 8. Performance gate sau candidate và PRE implementation

Không profiler lúc QA05 chạy, không claim realtime từ search offline. Sau PRE đúng scope + ledger/lease, giữ các kiểm thử cũ và chạy full project typecheck/unit/UI cùng QA source-stable. Performance phải đo total flashlight.update gồm geometry/joint/hull refresh,broadphase,narrowphase,search/cache,beam,matrices và allocations; không lấy validator-only cost hoặc bộ lọc scene nhỏ thay tổng.

Cùng baseline/fixture/source snapshot: cold first contact,failed-search,repeated cache,no-contact,moving camera/pitch vàmoving-door; báo p50/p95/max,paired incremental,full candidate/near-solid counts và mọi spike/frame drop. Giữ gate cũ: typical incremental≤4ms và p95≤2×baseline. Cũ E có no-contact incremental p95+5.518ms và D instrumentation spike64.825ms, nên chưa thể gọi tối ưu đã đạt. Budget/caching mới không được làm final validator thiếu coverage. Không đạt thì BLOCKED, không bỏ spike.

Gate QA05/07/08 và full-world/visual/performance proof là các bước riêng. Hiện không có candidate, không có PRE04E3, không implementation hay Gate PASS.

# 04E3 — một batch 8DOF, kết quả PARTIAL / BLOCKED

Ngày 2026-11-30. Source root duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Runtime source freeze4 được giữ. Chỉ ghi `/tmp/mgl04e3-*`; không source/test/spec/UI writes, không Claude/browser/images/commit/push.

## 1. Budget thực tế và lệnh đã chạy

Root cho phép CPU sau QA05. Đã thông báo START/STOP CPU, không chạy unit/profiler song song.

- `python3 -m py_compile /tmp/mgl04e3-search.py`: Exit0.
- `python3 /tmp/mgl04e3-search.py > /tmp/mgl04e3-search.log 2>&1`: Exit0; đúng **11200 evaluations**, **2.885418s CPU / 3.036150s wall**. Actual batch `2026-11-30T11:01:15Z` → `2026-11-30T11:01:18Z`. 12 seeds×800 +4 refinements×400 =11200; dừng tại cap đã cho phép, không restart/batch thêm.
- `node --check /tmp/mgl04e3-independent.mjs`: Exit0.
- `node /tmp/mgl04e3-independent.mjs > /tmp/mgl04e3-independent.log 2>&1`: Exit0; một independent pass **5/5 endpoints**, **498.677ms**, dưới cap8 /15s wall, gồm counterexample finite solid trước mọi endpoint verdict.

Đây là CPU nghiên cứu offline, KHÔNG phải runtime latency/performance PASS. Hết budget không chứng minh global infeasible. Không chạy lại SO3 cũ/fixed-wrist/profiling/world/performance/tests.

## 2. Bài toán mới đã thực hiện đúng phần được mở

Tìm lại đồng thời global quaternion q (exponential-map3DOF), translation t3DOF và flexion/deviation2DOF. q+t không bị cố định ở rigid best. Seeds khác lưới cũ: warm rigid best + geometry-derived forearm-down orientations và hướng torch trái/chéo; mọi seed đều được optimizer cập nhật cả8 biến.

Rest mesh4386vertices, source indices nguyên vẹn,180 proximal vertices được joint-transform quanh actual wrist `[.066,-.023,.088]`; không mesh/vertex bị bỏ, không model scale/visibility/camera tweak. Forearm/sleeve nhánh rigid; hand/fingers/thumb/torch/lens quan hệ gốc giữ nguyên. Khung guard là BODY/WORLD axes: right+X/up+Y/forward-Z; phaseA pitch0/yaw0 nên trùng camera. Không claim guard đúng ở mọi pitch.

Tất cả endpoint đưa vào independent pass đã thỏa cheap fourwalls supports2mm/lens20mm, old projection/fullhead/palm/finger criteria, joint ranges±80/±25, end thấp hơn wrist≥5cm, centerline phía phải thân, moved forearm trước near+1mm. Các guard này chỉ là proxy anatomy, không phải chứng nhận có torso thật.

## 3. Kết quả: chưa có candidate PASS

Optimizer có5 raw endpoints qua cheap hard metrics. Three.js tính lại độc lập cả5 đều qua projection + toàn posed hull ở fourwalls/floor. Tuy nhiên:

| Raw pool index | Coverage độc lập | New surface crosses | Changed rest crosses | Bridge edge length ratio so rest | Verdict |
|---|---:|---:|---:|---:|---|
| 0 | 38.199901% | 110 | 6 | 0.0834–2.1462 | BLOCKED_JOINT_OR_METRICS |
| 1 | 38.510660% | 110 | 6 | 0.0841–2.1447 | BLOCKED_JOINT_OR_METRICS |
| 2 | 39.002885% | 60 | 0 | 0.1692–2.0399 | BLOCKED_JOINT_OR_METRICS |
| 3 | 39.563313% | 86 | 0 | 0.1396–2.0732 | BLOCKED_JOINT_OR_METRICS |
| 4 | 39.967468% | 0 | 0 | 0.2224–2.0935 | PARTIAL_GEOMETRY_ONLY; TORSO_AND_VISUAL_UNPROVEN |

Bốn endpoint bị loại vì cẳng tay/proximal palm cắt vào tail-cap/tail-ridges, không được bỏ các pair đó vì là “grip”. Không blanket-exempt mesh: comparison dùng triangle-pair với rest; relative S–S/M–M vốn rigid không thay đổi.

Endpoint pool4 là **PARTIAL ONLY**, không SAFE/PASS:

- Coverage độc lập **39.967467738%**, headMax **0.939882009003**, headFail0.
- Palm/fingers: **[16, 209, 171, 126, 100]**; mỗi finger bbox≥1024px.
- Full posed hull wall/floor margin **2.012945854mm**, lens **69.511329601mm**. Body margin chỉ có slack khoảng12.946µm so2mm, không chứng minh robustness toàn domain.
- Wrist flex/deviation **-63.239571946° / 5.949899167°**. End forearm thấp hơn joint **42.239129cm**, centerline min body-rightX **0.062896954m**; moved min camera depth **0.107646350m**.
- Bridge vẫn topology kín, bone length sai khác0; nhưng edge ratio **0.222430–2.093466** cho thấy nén còn22.24% / kéo lên209.35% rest. Không thể kết luận da/cổ tay tự nhiên đạt chỉ vì mesh kín.
- Không phát hiện new surface-cross pairs ở endpoint này. Tuy nhiên oracle này kiểm giao BỀ MẶT; chưa chứng minh không có solid containment tự va chạm, chưa có torso/shoulder mesh/envelope và chưa có visual review. Vì vậy không nâng `surface passed` thành `self-solid/anatomy PASS`.
- Lens-center NDC hậu kiểm số học `[0.4413763392568412, 0.547390264704191]` và depth `0.160488670399` qua±.94/near, nhưng không thay các giới hạn còn thiếu.

Pose q-matrix+t+joint giữ nguyên trong `/tmp/mgl04e3-partial-endpoint.json`; không cần replay optimizer để tái sử dụng raw evidence.

## 4. Oracle full solid bắt đúng finite-crate307

Independent oracle chạy trước khi chấm endpoints mới:

- **104** actual vertices trong mesh-local box;
- **236** actual triangle–box intersections;
- Full convex hull–box SAT overlap: `True`, best separating gap `-0.186563192162m`;
- Verdict **REJECT**. Không dùng187 rays bị thiếu coverage để gọi SAFE.

Full posed hull của mỗi articulated endpoint được dựng lại, không dùng rigid hull186 cũ. Fourwalls/floor là convex halfspaces: kiểm support của toàn bộ vertices/hull cách từng mặt≥2mm đảm bảo triangles không xuyên; lens point tới solids≥20mm. Chưa chứng minh arbitrary/concave solid, moving-door hoặc actual-world source domain; không fixture nào bị đổi thành unsupported để xanh.

## 5. Không nhầm proof cũ và kết quả mới

04E2-B lower bound41.869% chỉ áp đúng q+t cố định. 04E3 đã đổi q+t và có raw projection<40%, nên không dùng lower bound cũ làm global infeasibility. Ngược lại, các raw điểm dưới40% cũng chưa là lời giải sản phẩm vì self-intersection/skin distortion/torso/visual chưa đạt. Không tăng budget hoặc hạ tiêu chí sau khi thấy các lỗi này.

## 6. Source guard và giới hạn bàn giao

Search và independent before/after đều khớp:

- index.ts `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`
- geometry.ts `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092`
- contracts.ts `e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698`
- core/player.ts `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9`
- Rest geometry certificate SHA256 `e6dbcdc7664528955eb8fae554ebe4135cd81b6a642c09b41b2fef15964e6980`.

Không có PRE triển khai, runtime implementation, full-world/pitch/door/performance/ảnh mới hoặc Gate PASS. Không tự dùng phần thời gian CPU còn dư để chạy batch khác.

Nếu Root mở bước nghiên cứu khác sau này, vấn đề cần giải trước là wrist bridge hiện chỉ một bay24triangles: phép rigid rotation proximal gây strain và va tail-cap. Cần đề xuất exact kinematic/skin distribution giữ topology, length/radii và có collision/strain guards trong search, cùng self-solid containment + torso envelope được duyệt. Đây là thay đổi model/algorithm phải có phạm vi/review phù hợp; CHƯA tự thực hiện và chưa có exact PRE implementation đủ khả thi.

Raw chính: `/tmp/mgl04e3-search.py`, `search-result.json`, `search.log`, `independent.mjs`, `independent-result.json`, `independent.log`, `partial-endpoint.json`, `outline.md`, `handoff.md`, `manifest.json` (cùng prefixmgl04e3-).

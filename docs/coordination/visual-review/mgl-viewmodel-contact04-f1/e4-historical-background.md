# 04E4 — distributed wrist/forearm deformation, PREPARATION ONLY

Ngày 2026-11-30. Chỉ tài liệu `/tmp`, chưa prototype/search/optimizer/profiler/Claude/browser/unit. Không dùng CPU còn dư của04E3. Không có candidate hoặc PRE production PASS.

Nguồn duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Authority hiện `LIMITED_THAW_CAM03A_PURE_FOUNDATION_ONLY`:02 được sửa additive contracts và6 tệp campaign pure được liệt kê; những thay đổi được duyệt đó không phải source conflict04. `flashlight/index.ts` và `geometry.ts` vẫn immutable. Mọi thay đổi immutable ngoài authority phải báo Root, không revert/ghi đè.

## 1. Gốc lỗi và điều thay đổi chính xác

Actual nguồn vừa đọc fresh:

- index SHA256 `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`.
- geometry SHA256 `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092`.
- Palm loft10rings×12sides+2caps; ring4 center `[.066,-.023,.088]`, ring5`[.068,-.034,.111]`,ring6`[.075,-.050,.137]`,ring7`[.084,-.066,.163]`,ring8`[.129,-.132,.265]`,ring9`[.223,-.247,.430]`.
-04E3 xoay proximal ring5..9 rigid quanh ring4; chỉ bay4→5 với24triangles chịu chuyển toàn bộ góc. Endpoint thô tốt nhất còn lại có cạnh bay nén0.2224×/kéo2.0935×rest. Đây không phải skin/joint proof dù edges kín và số đo39.967% qua. Slack body12.946µm không chứng minh robustness.

04E4 thay **deformation map D_joint**, không thay old tests hoặc các ngưỡng nghiệm thu. Dùng centerline có chiều dài đoạn rest cố định, frame quay phân bố trên các ring4→8, terminal forearm rigid từring8 trở đi. Không blend vị trí bằng weighted matrices/LBS rồi coi volume tự được bảo toàn. Không tự claim kỹ thuật mới đã có nghiệm hoặc là mô phỏng giải phẫu y học.

Giữ nguyên source rest positions/indices/UV/materials và toàn bộ mesh4386vertices. Không thêm ring/triangle, không đổi radii/chiều dài model, không scale/hide/camera tweak. Distal palm ring0..4,thumb,4fingers/nails và toàn bộ torch/grip/lens/light/beam là cùng một nhánh rigid. Global q+t vẫn được reoptimize cùng2joint DOF sau này; không quay lại fixed-transform lower-bound41.869% làm kết luận global.

## 2. Deformation map đề xuất, định nghĩa đủ tái lập

Cho actual rest centers c_i,edges e_i=c_i−c_(i−1),length L_i=|e_i|. Đặt c'_i=c_i với i≤4. Tính s_i bằng cumulative rest arc length từring4 đếnring8, s4=0,s8=1. Với các điểm giữa knot, s được nội suy theo arc length của bay, không theo worldZ sau pose.

Hai góc alpha/beta giữ miền thiết kế trước: flex[-80,80]°,deviation[-25,25]°, không twist tự do/180°/elbow giả. Trục lateral/deviation bind từ actual forearm axis như04E3. J=Rot(lateral,alpha)·Rot(deviation,beta). Chọn quaternion hemisphere liên tục có w≥0; ω=Log(J),|ω|<π; nếu không xác định hoặc numerical ambiguity thì BLOCKED.

**Profile khóa đầu tiên f(s)=clamp(s,0,1)**: mỗi bay nhận góc tương ứng chiều dài rest, không có weights được optimizer tự do thay. R_i=Exp(f(s_i)ω); R_mid_i=Exp(f((s_i+s_(i−1))/2)ω).

- i5..8: `c'_i = c'_(i−1) + R_mid_i * e_i`.
- i≥9: `c'_i = c'_8 + J*(c_i−c_8)`, frameR_i=J.
- Ring vertex thuộc actual ring_i: `v' = c'_i + R_i*(v−c_i)`.
- Cap distal giữ nguyên; cap proximal dùng cùng terminal transform vớiring9.

Cuff/seam cần cùng một continuous bind map, không xoay riêng cả cuff bằng J trong khi phần skin bên dưới còn nhận một phần góc. Prebind TỪNG ACTUAL CROSS-SECTION RING của cuff loft và seam tube vào rest polyline bằng projection của ring center, tie-break cố định; mọi vertex trong cùng ring dùng CHUNG parameter s. Không nearest-project từng vertex riêng vì sẽ phá pairwise distances/radii của ring. Cap dùng parameter của end ring tương ứng. Trong bay, c'(s) nội suy hai deformed centers, R(s)=Exp(f(s)ω), `v'=c'(s)+R(s)*(v−c(s))`. Từs≥1 biểu thức rút gọn thành `c'_8+J*(v−c_8)`, đúng một rigid transform cho terminal forearm/cuff/seam. Domain trước s4 dùng identity. Faces giữa các ring vẫn nối shared vertices, continuous field không nhảy tại knot; điều đó không đảm bảo longitudinal strain/injectivity. Không cập nhật bind parameter theo geometry đã pose, tránh trượt skin theo frame.

At alpha=beta=0: **copy thẳng original Float32 rest arrays/normals**, không rebuild qua phép cộng floating point. Cần bitwise hash bằng rest; mọi vertex và index phải pointwise-identical. Ngoài zero pose, centers/frames thay nhưng source rest arrays immutable.

Chứng minh định nghĩa, CHƯA phải nghiệm:

1. Mỗi R là rotation nên từng ring giữ tất cả pairwise distances,radii và chu vi; terminal forearm length/bone geometry không đổi.
2. |c'_i−c'_(i−1)|=|e_i| cho mọi centerline edge trong distributed zone; không co centerline để giấu mesh.
3. Shared vertex IDs và indices giữ nguyên nên không có khe topology giữa các bay; continuous cuff map không nhảy tại knot.
4. Những điều trên KHÔNG đảm bảo mọi longitudinal edge/triangle không stretch, không tự cắt, không đi vào đuôi đèn, không bảo đảm global map injective. Các điều kiện đó phải đo và reject ởMục3–4.

Hạn chế model: đây là phân bố skin/centerline cho model procedural, không tuyên bố xương cẳng tay người có thể uốn dọc20cm. Nếu QA/PRE không chấp nhận vùng bend dài ring4→8 về hình dáng, phải giữ BLOCKED và mở một model scope khác; không tự đẩy weights lên palm/fingers hoặc đổi ring count.

## 3. Strain/shape constraints cụ thể — proposal cần PRE duyệt

Áp trên TẤT CẢ affected palm/cuff/seam triangles, kể cả phía khuất/ngoài frustum. Không chỉ kiểm signed normal hoặc vài cạnh.

- Mọi affected edge: length ratio `[0.80,1.25]` so rest.
- Mỗi triangle rest có2D basis trực chuẩn. Với E0=[b0−a0,c0−a0],E'=[b'−a',c'−a'], lấy2×2 rest coordinate matrix D0 và deformation gradient F=E'·inverse(D0) (3×2). Hai singular values phải thỏa **0.80≤sigma_min≤sigma_max≤1.25**.
- Area ratio A'/A = sigma_min·sigma_max trong **[0.80,1.25]**; không zero-area/near-degenerate triangle. Baseline-degenerate triangle nào phải được phát hiện và giải quyết trong scope riêng, không bỏ qua.
- Deformed face normal so frame-transported rest normal phải có dot≥0.5; đồng thời không đổi signed orientation/winding. Đây là mesh-quality guard bổ sung, không thay surface/solid oracle.
- Ring pairwise distances và mỗi centerline edge length giữ rest với relative tolerance1e−6; toàn cụm/global scale1. Mọi cap/closed-edge incidence giữ nguyên.
- Report cực trị theo triangle/edgeID và mesh. Chỉ giữ endpoint khi từng hard bound đạt; least-penalized không thành candidate.

Các con số20%compression/25%extension và area/normal limits là **đề xuất chất lượng hình học**, không dữ liệu medical hoặc thông số vật lý da thật. Nếu chúng làm bài toán chưa có nghiệm thì báo ràng buộc active, không tự nới sau search. Chúng sẽ loại biến dạng0.2224–2.0935× của04E3; không suy ra map mới tự động đạt.

Ngay trong future optimizer, analytic/cached strain check của D_joint phải chạy trước hoặc cùng cheap projection. Self-solid reject là hard gate trước giữ candidate, không tối ưu chỉ area rồi đặt nhãn anatomy PASS.

## 4. Self-solid oracle có containment, khác phép kiểm04E3

Surface triangle crossing là cần nhưng không đủ: một volume có thể nằm hoàn toàn trong volume khác mà không có giao bề mặt. Không gọi `surface.passed` là self-solid PASS.

### 4.1. Định nghĩa solids và phần tiếp xúc được phép

- Inventory mesh watertightness bằng welded geometric edges, orientation và component IDs; seam/finger-root/open lathe không được mặc nhiên xem là solid kín chỉ vì có mesh name.
- Palm là closed shell. Tách **chỉ cho oracle** tại actual ring4 thành distal closed palmD và proximal closed forearmA, dùng chung cross-section cap phân tích. Không đổi display mesh/indices. Cap là mặt cắt nội bộ của volume gốc, không một miếng vật thể thêm để làm test xanh.
- Distal hand/fingers/thumb/torch giữ quan hệ rigid nên các giao grip D–torch có sẵn là invariant. Vẫn lưu exact rest pair/region identity; không blanket-exempt “hand–torch”. ForearmA KHÔNG được đi vào barrel/tail/ridges.
- Shared wrist-cap A–D chỉ cho phép đúng shared boundary/cap đã định nghĩa, không positive-volume overlap ngoài mặt chung.
- Torch closed pieces dùng actual rendered mesh khi thật sự kín. Với open profile phải có seam/union construction hoặc conservative closed envelope được PRE duyệt riêng; không tự coi open surface là vật đặc đầy đủ, không skip. Conservative hull/envelope có thể false-block, vì vậy phải ghi rõ không phải exact shape/completeness proof.
- Cuff cap/skin chồng có sẵn trong model không đại diện độ dày vải vật lý. Cần xác định layer region và cùng bind map; không bỏ toàn bộ pair skin–cuff. Cùng parameterization không chứng minh nesting/injectivity sau bend.

### 4.2. Kiểm toán endpoint

1. Robust triangle–triangle intersection (gồm coplanar) giữa mọi vùng changed và các vùng còn lại; adjacency chỉ bỏ đúng shared boundary, không bỏ cả mặt khi còn giao ngoài cạnh chung.
2. Với mỗi connected closed component pair không có giao boundary: kiểm point-in-solid/containment **hai chiều** bằng oriented winding hoặc parity có dedup/robust predicates. Điểm thử phải là certified interior representative của từng component, không mesh centroid tùy tiện. Nếu boundary-coincident hoặc numeric ambiguity chưa phân xử thì BLOCKED.
3. ForearmA fully inside torch, torch-piece fully inside A, hoặc A fully inside distal palm phải REJECT dù zero surface crossings. Shared cap xử lý riêng trước containment; không sampling một vài vertex thay proof volume.
4. Các phần self-shell phải embedded,positive-oriented và không tự giao; multi-shell cavity cần orientation đúng. Degenerate/nonmanifold/open/unresolved không được gắn unsupported để xanh.

Negative controls cho oracle mới: surface edge/face-only cross; nested closed solids cảhai chiều; coplanar cap đúng boundary; cap overlap có volume; whole contained torch tail; các exact bad pair IDs trong04E3; finite-crate307104vertices/236triangleintersection/fullhullSAT cũng phải tiếp tục REJECT. Không replay profiler hoặc search cũ để tạo bằng chứng.

Nếu chưa có cách đóng/mô tả solid của một part cần kiểm, kết luận oracle/domain BLOCKED. Không có self-solid certificate thì không có candidate PASS dù số đo dưới40%.

## 5. Body/torso và attachment semantics

Khung body là yaw-only của player quanh world-up, origin trên playerground/current eye-height theo crouch; camera pitch không quay torso. Ở phaseA pitch0/yaw0 mới trùng camera. Không áp guard xuống/phải bằng camera-local ở mọi pitch.

Player collider bán kính.23m dùng movement/fairness, **không phải torso solid cấm tay**. Forearm là bộ phận cơ thể; nếu đem cylinder ấy làm vật cản sẽ false-block tiếp xúc hợp lệ. Không sửa player collider/camera để xử lý pose.

Baseline chưa có torso/upper-arm mesh hoặc approved shoulder/elbow envelope. Endpoint forearm ởring9 là vùng nối tiếp cánh tay, không được tự gọi là shoulder; thiếu upper arm nên chưa chứng minh reach tự nhiên hoặc chống xuyên thân đầy đủ.

Proposal semantics cho PRE sau này (CHƯA APPROVED): body-local torso envelope độc lập movement collider; right-elbow/arm-end attachment region và shared-body junction window có ID; cấm A/torch đi vào interior torso ngoài junction. Policy phải lưu origin,dimensions/yaw/crouch mapping, nguồn chọn kích thước và các allowed surface contacts. Chưa tự chọn một cylinder/ellipsoid tiện lợi rồi dùng làm chứng cứ đạt. Nếu cần exact numbers phải Root/04/PRE chốt trước research acceptance; hiện vẫn là thiếu dữ liệu, không medical-anatomy PASS.

Trong preliminary prototype vẫn có proxy guards cũ: forearm end thấp hơn wrist≥5cm, centerline ở body-right, moved forearm trước near+1mm; báo rõ PROXY ONLY và thiếu torso proof. Chúng không thay anatomy/attachment gate.

## 6. Bất biến hình ảnh/physics và robustness

Giữ full-head/lensNDC±.94,coverage≤40%,palm≥8,mỗi4finger≥100 và bbox≥1024px tại1280×800; actual camera/FOV/near. Solve full posed hull–actual solid clearance≥2mm,lens≥20mm; independent final hull1mm/lens18mm. Không nới threshold/cách clamp hoặc exclude vertex để thắng.

Không ẩn mesh/material/vertex; không dùng behind-near để giấu phần bị strain; không model scale,camera offset/fake beam. Lens/light/beam transform thật theo global hand–torch q+t. Mỗi posed hull dựng từ toàn bộ deformed geometry, không reuse186rigid hull để chứng nhận map mới. World-AABB chỉ broadphase; finite solids có local-solid,triangle/SAT/distance và containment rõ.

04E3 partial39.967%/body slack12.946µm không là robust witness. Future report phải ghi slack từng hard bound và sensitivity theo q,t,joint. Muốn gọi robustness cần certified interval/bound hoặc phạm vi perturbation được duyệt; vài sample perturbations không thay proof liên tục. Không tự hạ2mm/20mm/40%/finger/head để tạo cushion.

## 7. Các bước proof/budget kế tiếp — chưa được phép chạy

Mỗi cửa sổ CPU phải Root cấp riêng, tránh tests của02/QA. Không tự dùng các cap dưới đây như giấy phép:

A. **Deformation correctness trước optimizer**: source/rest hashes + bitwise neutral identity, toàn bộ4386vertices/indices,distal rigid delta0,ring/centerline invariants,strain/normals/layer checks. Tối đa16 directed deformation states mới,≤2sCPU/5swall. Đây là map04E4 mới, không replay363wristgrid hay04E3. Nếu neutral không identical hoặc oracle chưa đúng, dừng trước tìm pose.

B. **Oracle validation**: tối đa12 exact negative/positive controls thuộcMục4,≤5swall; trước mọi candidate verdict. Expected geometry/triangle IDs từ raw04E3 dùng lại làm negative control, không bỏ pair xấu. Muốn thêm fixture hoặc đổi solid/envelope semantics phải ghi scope mới.

C. Chỉ sau A/B đạt và Root mở CPU, một phaseA **8DOF globalq+t+2joint** với map/strain/oracle mới. Không thêm tự do weights/profile trong optimizer. Budget đề xuất tối đa11200eval AND30sCPU/45swall,≤8 independent candidates thêm≤15swall; không tự chạy lúc này. Oldpartial chỉ warm-start raw, không witness. Nếu runtime candidate oracle quá đắt, báo cost/blocked; không bỏ collision để có endpoint. Global search failure không phải infeasible theorem.

D. Chỉ có endpoint qua toàn bộ hard geometry/selfsolid/approved attachment mới đề xuất coverage/world/door/pitch/visual/performance. Nếu torso policy chưa approved thì giữ partial anatomy-unproven. Không gắn một fixture thành unsupported hoặc sửa oldtest.

Raw cần lưu: exact D_joint/profile/bind map,rest+posed hashes,all edge/triangle strain extrema,bad pair/containment IDs,body policy version,q+t+joint,search counters,source authority guard. Chỉ PASS đúng phần đã chứng minh; một fixture không bảo lãnh toàn game.

## 8. Những phần cần PRE riêng trước production

1. **04E4-K deformation/model**: ring4→8 map/profile,bind/cuff layers,strain thresholds,rest exactness và định nghĩa anatomy/body attachment. Đây là đổi thuật toán/model, chưa được PRE hiện tại duyệt.
2. **04E4-C full-solid/self-solid oracle**: closed-part/cap/union semantics,containment,robust numeric failure,broadphase/cache invalidation; không dùng187rays làm final proof.
3. **04E4-R runtime contact integration**: bounded total search/cache,actual pose/hull refresh,lens/beam,current occluders/moving-door,zero-solution failure không unsafeBASE; giữ dispose/resource invariants.

Sửa production chỉ sau ClaudePRE đúng phiên bản + Root ledger/lease. Dự kiến chỉ flashlight/**; không tự sửa contracts/main/world. Nếu thật sự cần body-pose contract mới, phải consumer-grep toàn src/tests và Root/02 sắp thứ tự lease/PRE riêng; additive campaign contracts hiện tại không cho04 quyền sửa.

Sau implementation mới full oldtests/typecheck/UI,actual gameplay image tự xem,actualworld/door/pitch và total update perf gate: typical incremental≤4ms,p95≤2×baseline,report p50/p95/max và mọi spike. Không validator-only/median-only thay tổng. QA05/07/08 ký riêng. Outline này không implementation/candidate/Gate PASS.

STOP sau outline; chờ chỉ đạo mới.

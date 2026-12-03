# CONTACT04-F1 — Addendum ràng buộc chính xác trước PRE

04 · 03/12/2026 · **PROPOSAL ONLY / READY_FOR_PRE_METHOD**.

Ưu tiên addendum này khi cách diễn đạt trongF1 chưa rõ; **không thay**16 map states,9fixture,3orientation,angles,thresholds,budgets hoặc giới hạn rawwitness. F1 lịch sử SHA208370cb767ddf37fee1ab8504a3f8ba12ac585a0fe2898b08f7a4b7c6f0f337 giữ nguyên. Không thêm optimizer,oracleengine,sourcepatch hoặc quyền chạy.

Đính chính trạng thái:05 HouseCloseup02 đãformalSTOP sau Native13 **0PASS/1FAIL/9NOT-RUN**,favicon requestERR_ABORTED,0PNG; đang chuẩn bị diagnostic proposal. AllproductionSTOP. Không nói05 còn browserQA đang chạy. Lượt này chỉ đọc và ghi addendum/tmp,không code/probe/tests/browser/Claude.

## 1. Trục joint và phép biến đổi — không còn tham chiếu bắc cầu

Mọi restvertex v,c_i,lens là **rig-group-local**, đã gồm transform object→rig-group của từng mesh nhưng bỏ base transform của group. Hệ tọa độ thuận tay phải: +X phải,+Y lên,forward−Z;columnvector,phép quay chủ động. Pivotw=c4=(.066,−.023,.088)m;end e=c9=(.223,−.247,.430)m.

Binding cố định theo đúng E3 đã đọc,không chạy lại:

- r=e−w=(.157,−.224,.342);a=r/|r|=(157,−224,342)/√191789.
- Reference **luôn** ex=(1,0,0),không chọn trục theo camera hoặc theo góc joint. u=ex−a(a·ex);lateral l=u/|u|. Chọn dấu bằng công thức này nên l·ex>0;không tự flip hemisphere của trục.
- deviation d=(a×l)/|a×l|;tương đương d=(0,342,224)/√167140. Dấu theo thứ tựcross **a×l**,không l×a. Hệ (l,d,a) thuận tay phải.
- Không có axis-tie trong binding này. Nếu actual restcenters/reference khác,normalization0/khôngfinite hoặc phân loại dấu không chắc→STOP/rebind;không fallback sangey/ez hoặc thay sign để tìm nghiệm.
- J=Rot(l,alpha)·Rot(d,beta),dương theo right-hand rule;**beta áp trước rồi alpha** lên columnvector. Grid độ chỉ đổi sangradian một lần. Quaternion(q_l(alpha)·q_d(beta)) cùng thứ tự,chuẩn hóa;chọn q.w≥0 trướcLog. Near-zero angle dùng analytic identity;w=0/Log không rõ nhánh→INSUFFICIENT,không đổi góc.

Map giữ nguyênF1: s_i=cumulative rest arc length ring4→8/total,s4=0,s8=1;f(s)=clamp(s,0,1),ω=LogJ,R_i=Exp(s_iω),R_mid_i=Exp((s_i+s_(i−1))/2·ω). c'_i=c'_(i−1)+R_mid_i(c_i−c_(i−1)) choi5..8;terminal từring8 nhận cùngJ. Ringvertex v'=c'_i+R_i(v−c_i). Cuff/seam dùng common parameter của actual cross-section ringcenter,không parameter riêng từngvertex. Neutralcopybitexact;mọi shape/strain guardsF1 giữ nguyên.

GọiC=(0,h,0) là actualcamera worldposition sau reset,h=1.6/.95;Q_c là actualcamera-local→world rotation. CameraEulerYXZ,roll0:Q_c=R_y(yaw)R_x(pitch);pitch+.4 là ngẩng lên. B=R_y(yaw) là body→world,không nhận camerapitch;9fixture hiện yaw0. R=R(qBody) với đúng3EulerXYZ đã nêuF1.

Cho D(v) là mapjoint,RD(v)=b_v trongbody axes trướctranslation. Biến tìm **t ởbody axes**:

`p_world(v)=C+B(b_v+t)`; `p_camera(v)=M(b_v+t)`, với`M=Q_c⁻¹B`.

Khi reconstruct Three group gắn camera:group.quaternion=Q_c⁻¹BqBody;group.position=M t;scale1. Không áp qBody thêm lần nữa,không chuyểntranslation bằng qBody,không grip-anchor subtraction ngầm. Lens/light/beam dùng cùng group/nhánhdistal thật.

Farbase anchor để chọn một vertex gần nhất cũng phải cùngframe: `t_anchor=M⁻¹(.285,−.235−(.018 nếu crouching,ngược lại0),−.53)`. Fixtureh=.95 dùngcrouchingtrue,h=1.6false;time0,khôngwalking/replacement. Tiebreak khoảng cách bằng thứ tựlexicographic(t.x,t.y,t.z),không thêm mẫu. Đây chỉ quy tắc chọn≤2t,không thêm constraints/model pose.

## 2. Signed camera-depth cho “trước near+1mm”

Đặt ez=(0,0,1). Camera nhìn−Z nên depth(v)=−ez·p_camera(v). Với tậpA affectedforearm cố định,**kể cảneutral**:palm localvertex60..119 vàproximalcap121,cuff toànvertex,seam toànvertex;không cap120/ring0..4/distalhand. Không loại vertex vì invisible/ngoàifrustum.

Điều kiện đúng là:

`∀v∈A: −ez·M(b_v+t) ≥ near+.001 = .036m`, tương đương`ez·M(b_v+t) ≤ −.036`.

Không phải z≥+.036 hoặc |z|≥.036;phần saucamera không được tính đạt. Fullhead/lens vẫn near..far củaF1;không thay headnear thành.036 để âm thầm đổi threshold. Boundary/numericambiguity không nhậnPASS.

## 3. Aggregate lossless: nhiều vertex nhưng tối đa24 halfspaces

Viết mọi hàng theo `a·t≤b`. Support làmin/max trên **toàn bộ tập vertex thực**,khôngAABB/rays/sampling. Linearfunction trênconvexhull có cùng support với vertexset nên gom mỗi hướng thành1hàng không bỏ constraint.

TậpG=toàn rendergeometry vật lý của rig,bao glass/hand/cuff,seam,torch;chỉ dustbeam không là solid. H=toànvertex shoulder,rim,protective-lip,glass cộnglenscenter. A như§2. S={c'_5,…,c'_9} là toàncenterlineproxy đã khai báo;khônglọc vìkhuất.

Fixture cóK allowedplanesworld `n_j·(p−s_j)≥0`,n_junit hướng về camera. Front:n=(0,0,1),s=(0,0,−distance);right:n=(−1,0,0),s=(distance,0,0). Fourwalls bổ sung trái:n=(1,0,0),s=(−.23,0,0),sau:n=(0,0,−1),s=(0,0,+.23). Floor:n=(0,1,0),s=(0,.055,0). Do đóK=2/3/5 kể cảfloor cho single/corner/fourwall.

| Nhóm | Công thứchàng/support | Trần |
|---|---|---:|
|Bodyclearance mỗiwall/floor|u=Bᵀn_j,k=n_j·(C−s_j);`−u·t≤k+min_G(u·b_v)−.002`|K≤5|
|Lens mỗiwall/floor|b_L=R·lensrest;`−u·t≤k+u·b_L−.020`|K≤5|
|Fullhead+lensfrustum|Mỗi camera-plane `(zeta,c)` dưới đây: u=Mᵀzeta;`u·t≤c−max_H(u·b_v)`|6|
|Affectedforearmnear|u=Mᵀez;`u·t≤−.036−max_A(u·b_v)`|1|
|Translationbox|±ex,±ey,±ez theo x[−.25,.25],y[−.55,.05],z[−.45,.15]m|6|
|Centerlinephảithân|`−ex·t≤min_{c'_i∈S}(ex·R c'_i)`;tương đươngmọicenterlinex≥0|1|

Frustum6 camera-planes(zeta,c),vớiT=tan34°,aspectA_r=1280/800,g=.94:
`((1,0,gA_rT),0)`, `((-1,0,gA_rT),0)`, `((0,1,gT),0)`, `((0,-1,gT),0)`, `((0,0,1),−near)`, `((0,0,-1),far)`.
Chúng chính là x/y trongNDC±.94 vàdepthnear..far cho mọiH;không thêmlensfrustum6hàng riêng vìlens đã ởH.

Armend-down `ey·R(c'_9−c4)≤−.05m` không phụ thuộct:đây là **prereject scalar**;fail/ambiguity loại family,trước giải polytope,không âm thầm bỏ proxy. Các strain/topology guards cũng prereject,không giả tuyến tính hóa thànhLP.

Tổngmax `2K+6+1+6+1≤24`,không32. TrầnF1 vẫn26;hai slot dư **không** quyền thêm hướng/object/guard mới. Shape/hardguards/projectionbbox phi tuyến còn nguyên ở endpointcheck. Nếu extraction cần>26hàng hoặc córàngbuộc chưa aggregate được→OVERSCOPE_STOP/INSUFFICIENT,khôngdrop,dedupe khác hướng hoặc đổi thresholds.

Mỗi hàng nếu chuẩn hóa phải chia **cảa vàb** cho cùng|a|>0;không tựflip inequality khi canonicalsign. Hàngzero/nonfinite/không phân loại chắc→STOP/INSUFFICIENT. Plane intersections/dedupe gần biên giữ ambiguity,không cộngtol để nhậnPASS. Endpoint cuối vẫn kiểm từngvertex bằng công thức gốc và mọi metricF1,không chỉ tinaggregatedrows.

## 4. Counters và kết luận không thay đổi

Gridalpha[−60,−30,0,+30]°×beta[−15,0,+15,+25]° chính xác16,neutral đã nằm trong16,khôngthành17/32.9fixture×3orientation×16 tạo **432 planned slots**,khônghơn432regions attempted. Shape-reject/armendfail/ambiguity ghi đúng slotstatus;không đếm nó là solved/PASS. Mỗi nonempty unambiguousregion chỉ≤2endpoint nhưF1,≤864checks toànbatch;trùngt thì ghi duplicate,không lấy mẫu thứba. Sourcefault/budget exhaustion lưuNOT-RUN phần còn lại,không dùngexittổng0 đểđổiNOT-RUN thànhPASS.

Map/geometry numeric đạt chỉ là rawwitness. Thiếu selfsolid/closedpart/containment hoặc torsoattachment thì **BLOCKED_SELF_SOLID / ATTACHMENT_UNPROVEN**,không productioncandidate/anatomy/visual/GatePASS. Không cần hỏingườidùng quyết định anatomy trong bướcF1 này;khôngtựchọn torsoengine/envelope đểláchgiới hạn. BudgetF1,9fixtures,3qBody,nooptimizer/nooracleengine/no runtimeGO giữ nguyên.

**04 FORMAL STOPWRITE / STOPRUN. Root gửi EXACTF1+addendum choClaudePRE,ghi ledger và cấpGO riêng nếuPASS.**

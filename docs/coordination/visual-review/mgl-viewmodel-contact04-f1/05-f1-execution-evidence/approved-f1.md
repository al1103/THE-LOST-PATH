# CONTACT04-F1 — Kiểm khả thi nhỏ trước khi sửa contact đèn pin

04 recovery · 03/12/2026 · **PROPOSAL ONLY / READY_FOR_PRE_METHOD**.

Nguồn duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Freeze13 đang khóa nguồn;05 đang QA HouseCloseup02. Lượt này chỉ đọc và ghi tài liệu này trong/tmp: **không browser, capture, tests, probe, search, optimizer, profiler, build, inference, Claude hoặc production write**. Không đổi UUID04.

## 1. Lỗi còn nguyên và giới hạn bằng chứng

`flashlight/index.ts:387–391` phục hồi base khi cả5 contact candidates đều bị chặn, dù trước đó `blocked(0)` đã xác định base không an toàn. Đây vẫn là root cause của P1 VIS-08-01. Không thể sửa đúng bằng throw gâyP0, tắt đèn/ẩn tay, scale model hoặc cache pose cũ không kiểm lại.

Báo cáo08 `milestone-vis-01-review.md` đã ghi tái hiện thật: camera `[0,1.6,0]`,pitch+.4rad, mặt tườngz=−.325m,4340vertex xuyên/4213trong frustum vàlensz−.7509929821. **Không chạy lại ca này trong lượt proposal.**23physics tests hiện đổi góc tường nhưng camera đều pitch0;2composition cũng pitch0. Tests xanh hiện tại không đóng lỗi ngẩng camera.

Không revive04D:660plane endpoints không cứu được fourwalls test; finitecrate307 còn có104vertex/236triangle intersections dù187rays miss.04E2 rigid best41.869% không là proof infeasible toàn cục.04E3 có pool4 ở39.967% nhưng chỉPARTIAL: wrist bridge nén/kéo0.2224–2.0935×rest, thiếu self-solid/torso/visual. Không dùng pool4 làmSAFE hoặc replay các search đã xong.04E4 `/tmp/mgl04e4-outline.md`,SHA6539e027bc90af357899882fb9df8a5f047dac7e98219d19c3e94aa34ee8edce, mới là outline.

**Chưa có exact runtime patch đủ bằng chứng để xin triển khai.** PhầnF1 dưới đây chỉ quyết định một việc: map cổ tay phân bố đã đề xuất có tạo được witness hình học và bố cục cho các contact quan trọng không. Nếu không, giữP1/BLOCKED; nếu có, vẫn cần kiểm hình dáng/solid/attachment trước patch. Không mở genericIK hoặc solver toàn cảnh.

## 2. Nguồn và ảnh đã mở

Freeze13 SHA90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381,54metadata/inventory41. Index hiện4a0255876b5af6452734f7028ea177aad4a6782621e216e8abc03e72bc73a0a5;geometryf0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092. Metadata/hash/count đầy đủ lấy từ manifest, không lấy danh sách rút gọn trong văn bản thay guard.

04 đã mở trực tiếp hai PNGgốc bằngview_image:

| Ảnh | SHA256 | Quan sát và giới hạn |
|---|---|---|
|Renderer01/`04-gate-peek-f-on.png`,Freeze11|df1844cb548ab8054a292a1329da8320eb1f4759e96844a01459e9c252f0b024|Tay/4ngón và đầu đèn bên phải còn đọc được; ink/cel/sepia rõ, chùm đèn trên cổng. Không phải ca đo.325m/pitch+.4;CONTACT_P1_UNVERIFIED.|
|House01/`I1-interior-f-on.png`,Freeze12|5bea6657b451ff2d3fc2ce613813997c0ca5760e806db79e71c863e402fa939a|Tay/đèn còn thấy, thân có vệt sờn; hotspot trên vách phải bàn thờ, không phải sàn đen. Không quy sàn tối cho rig hoặc tăng gain từảnh này.|

Root đã bind rig/renderer/world giữa11/12/13; ảnh vẫn ghi đúng phiên bản, **không là screenshotmới13 hoặc contact/visual/GatePASS**. Không gửi ảnhClaude.

## 3. Exact PRE xin duyệt: temporary finite witness, không source

Chỉ chạy sau Root đọc→ClaudePASS đúngF1→ledger→CPU-GO riêng, khi QA05 đãformalSTOP. Chỉ tạo `/tmp/mgl-contact04-f1/**`: evaluator,manifest,rawresults,handoff. Không ghi repository/tests/config/deps hoặc sửa game đang chạy. Dùng actual `createFlashlight`/`PlayerController` trong instance biệt lập để đọc geometry; copy sang owned arrays rồi disposefinally. Không main/private-state injection.

Không optimizer, orientationbank15/100k, rayanchor70, retry tự động, model shrink/hide/material/camera tweak. F1 không tự kích hoạt production hoặc nhận nghiệm thu P1.

### A. Map mới:16 trạng thái, chưa tìm q+t

Dùng đúng map04E4§2, không thay vùng bend để cứu nghiệm:

- Actual palm rings0..4 và hand/fingers/thumb/torch/lens là distal rigid; pivotc4=(.066,−.023,.088). Vùng phân bốring4→8;ring8→9+cap/cuff/seam terminal rigid.
- e_i=c_i−c_(i−1);s_i là cumulative rest arc length ring4→8 chuẩn hóa0..1. J=Rot(lateral,alpha)·Rot(deviation,beta);trục lấy từ forearm axis rest nhưE4. Chọn quaternion hemispherew≥0;ambiguous→BLOCKED. ω=LogJ,R_i=Exp(s_iω),R_mid=Exp((s_i+s_(i−1))/2·ω).
- i5..8: c'_i=c'_(i−1)+R_mid·e_i. i≥9: c'_i=c'_8+J(c_i−c8). Ring vertex v'=c'_i+R_i(v−c_i). Cuff/seam bind theo actual cross-section ring center vào restpolyline, cùng parameter cho cảring; không nearest-project từngvertex. Nội suy center/frame liên tục giữa knot;terminal dùng cùng rigid transform.
- Grid khóa16=alpha[−60,−30,0,+30]°×beta[−15,0,+15,+25]°. Không tự do weights hoặc profile. Neutral(0,0) copy nguyên Float32rest positions/normals;indices/UV giữ.

Neutral bitwiseidentity; distal rigid delta0; ring pairwise/centerline length relative error≤1e−6;incidence/topology giữ nguyên. Mọi affectededge/triangle kể cả khuất giữE4 guards: edge ratio[.80,1.25],singularvalues deformationgradient[.80,1.25],area ratio[.80,1.25],dot(normal,transportedrestnormal)≥.5;khôngzeroarea/inversion. Đọc actual vertex/mesh counts và đối chiếu4386 cũ; mismatch→STOP/rebind. Neutral/NaN/topology failure→STOP trướcB. Nonneutral state viphạmshape→REJECT cóIDs, không nới ngưỡng; chỉ state đạt sangB.

Đây là model procedural, không chứng nhận y học. Bend trải20cm forearm có thể trông sai; số đạt không thay visual/attachment.

### B. Chín fixture, ba orientation, analytic translation hữu hạn

Camera thật FOV68°,1280×800,near.035/far90,yaw0;floor actualbox topy=.055. Wall actualBoxGeometry(8,8,.07), mặt hướngcamera. Distance là camera→mặt, không phải deptht.

| IDs | Eye | Camera pitch | Mặt gần |
|---|---:|---:|---|
|S-F/S-R/S-FR|1.6m|+.4rad|frontz=−.325;rightx=+.325;hoặc cảhai|
|C-F/C-R/C-FR|.95m|+.4rad|cùng3pattern.325|
|S-F0/C-F0|1.6/.95m|0|frontz=−.325|
|C-4W0|.95m|0|fourwallsx/z=±.23+floor, nhưng map mới|

Mỗi accepted state thử đúng3qBody từEulerXYZrad: `(1.10,0,−.13)`, `(.90,−.35,−.13)`, `(.90,+.35,−.13)`. qLocal=inverse(Qcamera)·Ry(playerYaw)·qBody;bodyframe yaw-only/upworld, pitch camera không quaytorso. Lens/light/beam theo hand–torch q thật; không fake aim vềreticle. Đây là3posefamilies cụ thể, không wholeSO3 proof.

Fixedq+state: giải t từ halfspaces của toàn posedvertices/actualfixturefaces, lenspoint và fullhead frustum. Regionbody-local khóa x[−.25,.25],y[−.55,.05],z[−.45,.15]m. Đây là miền tìm hữu hạn theo thiết kế, không anatomyvolume/globalfeasibility. Không clamp sau validate.

Body hull cần margin2mm/lens20mm với mọiwall/floor;fullhead shoulder/rim/lip/glass+lens ởnear..far/NDCx/y±.94;mọi movedforearm trướcnear+1mm;armend thấp hơnwrist≥5cm vàcenterlinebody-right nhưproxyE4. Enumerate polytopevertices từ giao3planes,deterministicdedupe;numeric ambiguity→INSUFFICIENT. Trần26halfspaces/region;vượt→STOPscope,không bỏconstraints. Chỉ đánh giá≤2t/posefamily: feasiblevertex gầnfarbase anchor nhất vàcentroid của polytopevertices;emptyregion khôngPASS. Không tối ưu bbox liên tục trongregion.

Max9×16×3=432regions,≤864endpoint checks. Không witness→NO_WITNESS_WITHIN_SCOPE,không theorem infeasible. Có thể ghi cácfixture độc lập trong cùngbudget;không tăng angles/bounds/lưới hoặc bỏfourwalls thànhunsupported. PhầnC chỉ giữ≤1raw witness/fixture.

### C. Independent guard, không lấy metric-only làmSAFE

Recompute actualThree geometry/matrixWorld độc lập. Dựng posedhull mới,khôngreuse rigid hull186. Mọiwall/floor actualplane kiểm toànvertices/hull: independent bodymargin≥1mm,lens≥18mm;chứng minh cùng phía cho cảtriangles/hull trong fixturehalfspaces. Không suy ra finitepropclearance hoặc dùng187rays làmfinalproof.

Giữfullhead±.94/near..far,focusbbox≤.40,palm≥8,mỗi4finger≥100vertices+bbox≥1024px tại1280×800 theo đúng oldmetric. Báo cả behindnear/canvasclipcounts;không bỏforearm khỏimetric đểđẹp số.

Self-contact phải báo changedtrianglepairs/strain;reject forearm cắt tail/ridges. Zero surfacecrossing không chứng minh containment. Nếu chưa có closedpart/containment semantics đã kiểm định đúngE4§4, ghi **BLOCKED_SELF_SOLID**;chỉraw witness,không viết thêm genericwindingengine vàoF1. Torso/upperarm chưa có approvedattachmentenvelope→**ATTACHMENT_UNPROVEN**. Movementradius.23 không làm giảtorso. Các thiếu hụt này chặn productioncandidate, không là footnote choPASS.

Kết quả giúp quyết định cụ thể:

- Shape fail/no witness: chưa có cơ sở sửa model/solver theo hướng này; giữP1,log activeconstraints/badIDs rồiSTOP.
- Shape+fixture witness nhưng thiếu selfsolid/attachment: exactq/t/joint+meshdelta để đề xuất phần kiểm/model nhỏ tiếp;**không runtimeGO**.
- Chỉ sau mọi requiredfixture có witness và selfsolid/attachment qua method riêng đãPRE mới đề xuất patch production. F1 không tự mở bướcấy.

### Budget/evidence

A≤5swall;B≤20sCPU/30swall;C≤9witness/15swall;wholebatch≤50swall. Guarddrift/exception/firstfault→STOPfinallydispose,log exit/count/NOT-RUN. Không CPUQA khác đồng thời. Raw lưu source/rest/posed/harness/configSHA,all16state verdicts,432region counters/remainingbudget,fixtureIDs,exactq/t/joint,badtriangle/edgeIDs,allclearance/projection/strain metrics,command/cwd/UTC/wall/exit và54/41guard trước/sau. Không replay completedstages chỉ để lấy exitcode.

## 4. Patch và QA sau này — chưa xin quyền viết

Nếu có đủ chứng minh, dự kiến chỉ `flashlight/index.ts`, `flashlight/geometry.ts` và hai newtests `contact-pose.test.ts`/`articulation.test.ts`;không đổi old23physics/2composition/9masktests đểxanh. Rest arrays riêng,neutralbitexact,normals/bounds/hull theo posedgeometry;không geometry/material/textureallocperframe;dispose toàn tài nguyên sở hữu. Không chạy864checks runtime mỗi frame.

Không contracts/main/world/UI/audio/objectnames/camera/collider changes. Mask chỉ ẩnmesh trong cutscene vẫn khác cấm ẩn tay để nécontact. Không runtimeoptimizer/unsafeBASE/cache stale/throwP0. Zeroendpoint còn reachable trong supportedgameplay→patch chưa đủ điều kiệnmerge.

**Consumer inventory đã rg toànsrc/ma-giau-lac vàtests:** main.ts import/create/update/dispose;contracts.ts giữFlashlightContext/Rig/getLensPose/mask API;flashlight.test.ts,composition.test.ts,presentation-visibility.test.ts dùng rig. Main hiện không gọigetLensPose. Geometryhelpers chỉindex.ts import.05fixtures trongdocs làcaller ngoài namespace,phải kiểm tiếp khi patch. Ưu tiên không đổi publicAPI.

Sau exactPRE/implementation mới giữoldtests+thêm counterexamplepitch+.4/front.325,side/corner/crouch/fourwalls;finitecrate307/containment/edge-face/rotatedsolids,door0/18/90+movingdoor/actualworld dưới validatorPRE riêng. Fulltypecheck/test/UI/diffExit0;Rootbuild/freeze rồi05Native10 thật+05/07/08review.

Actualgameplaycapture sau implementation phải từ main/sharedpipeline/camera/post/torch,sourcehash trước/sau/reload. Ít nhất6viewgốc: front.325pitch0/+ .4,front.23pitch+.4,side+.4,corner+.4,farreference. Pose đo/component numeric riêng nếu nativecontrol không đo được.325;không gọiWduration là khoảng cách đo. Movingdoor/transition cần method riêng,không suy motion từ2endpoints.04+Root mởtừnggốc xétwristkhônggãy/strain,4ngón/thumbgrip,forearmnối vềthân hợp lý,head khôngcắt/xuyên,beamkhôngquawood vàink/cel/chiaroscuro/sepia/aging. Hình/anatomy fail→smallfix/PRE,lặpảnh;numeric không đóngP1.

Totalflashlight.updateperf phải sourcepaired cold/cache/nocontact/changingpitch/movingdoor,p50/p95/max/spikes/fullsolidcount/allocations;giữtypicalincremental≤4ms,p95≤2×baseline,khôngvalidator-only/median thaytổng. Không dùng profileworld cũ bảo lãnh scene mới. **P1/Gate2 vẫnOPEN trong proposal/F1.**

## 5. Kết thúc proposal

Đã đọc AGENTS/LEASES/role04/QUALITY-GATES,README/ARCHITECTURE và phần liên quan design/plan;văn bản nhàtranh/xe máy cũ bịAGENTSupdated thay thế. Đã đọc toàn512lineindex,234linegeometry,currentphysics/compositiontests,archiveDmanifest/finalproposal/priorfailure,fullE3handoff/E4outline. Đây là đọc bằng chứng,không chạy proof mới.

**04 FORMAL STOPWRITE / STOPRUN sau tài liệu này. Root đọc→ClaudePRE đúngF1→ledger/CPU-GO riêng nếuPASS. Không hỏi user routineconfirmation,không probe/source/browser trướcđó.**

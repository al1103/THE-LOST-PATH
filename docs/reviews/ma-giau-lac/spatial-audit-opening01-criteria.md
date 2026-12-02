# MGL-OPENING-01 — Tiêu chí và phương pháp đo đề xuất trước PRE

- **07 Spatial & Fairness Auditor**, UUID `01a22810-4b16-7a02-9c12-7b50c3020007`; ngày **2026-12-01**. Authority duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- **`READY_FOR_PRE` chỉ cho phương pháp dưới đây.** Toàn bộ patch, crop, ngưỡng số và thiết kế renderer factory là **đề xuất biên tập/chuyên môn CHƯA ĐƯỢC ROOT/PRE PHÊ DUYỆT**. Không dùng chúng để tự duyệt sáu pose, luma, mỹ thuật hoặc Gate; không triển khai ở task này.
- Chỉ đọc source, tài liệu và hash; chỉ ghi báo cáo này. Không CPU geometry probe mới, tests/typecheck/UI checker, browser/runtime, render/readPixels/capture, Claude hoặc subagent. Không đọc/ghi repo gốc. SOURCE FREEZE9: **47 file hashes và inventory34 phải giữ nguyên**.
- Giữ nguyên tiền kiểm `spatial-audit-opening01-preflight.md`; báo cáo này cụ thể hóa tiêu chí còn mở và cập nhật component UI hiện đã có. Cấm sửa tọa độ/FOV/near/far để làm tiêu chí thuận lợi.

## 1. Baseline và khoảng trống quan sát đã xác nhận

Proposal03 `c17b1d29…` giữ sáu pose. Nội dung01 trong `content/cutscene-text.ts:8–14` là ba câu `[An nghĩ] Mình lạc đường rồi.`, `[An nghĩ] Chẳng biết hỏi ai.`, `[An nghĩ] Ai còn ở trong xóm thế này?`; caption tiếng trẻ chỉ thuộc sự kiện âm thật được06 duyệt, không chứng nhận scratch B0 hoặc asset/runtime mới. Outline01 giữ ý nhìn đường → dấu xe bỏ lại → cổng/tiếng trẻ, không đọc họa đồ hoặc lộ làng sau cổng.

UI B04 hiện **đã có source component**, khác thời điểm preflight07 trước: `ui/index.ts:89–95,208–263` có presentation/skip/subtitle/caption, ẩn panel cạnh tranh và toast; `isPresentationReady()` kiểm node/focus/44px. CSS `518–564` là lớp trong suốt, cue ở dưới và skip trên phải. Component readiness không đo required subject, không chứng minh main đã phát opening. `main.ts` vẫn hash `10f76dbd…`, snapshot không truyền presentation; shader và renderer vẫn closure riêng trong startGame.

**Khoảng trống chặn phép đo luma hợp lệ:** renderer/beautyDepth/normalTarget/ShaderPass nằm private ở `main.ts:49–182,434–451`. Shader cuối ghi ra canvas qua composer. `composer.readBuffer`, beauty texture hoặc normalTarget không mặc nhiên là ảnh cuối đã có cel/sepia/vignette/ink; không được lấy chúng thay cho final canvas. Hiện không có public renderer factory/readback API. Không import main rồi chọc closure, gán state qua window, xin debug global, sửa save, dispatch input giả để ép camera hoặc chép shader vào harness khác.

## 2. Sáu pose bị khóa nguyên trạng

Camera phim unparented, up `(0,1,0)`, roll0, zoom1; primary chỉ đổi lookAt. Tham số này là đầu vào chờ thử, không phải kết quả đo.

| Pose | Position | lookAt đầu → cuối / tĩnh | FOV dọc | near / far |
| --- | --- | --- | --- | --- |
| A primary | `(0,1.60,4.40)` | `(-.08,.055,2.30)` → `(.08,.055,2.20)` | 42° | .035 / 90 |
| A fallback | `(0,1.60,4.40)` | `(0,.055,2.65)` | 38° | .035 / 90 |
| B primary | `(-.10,.95,1.25)` | `(-1.12,.36,1.04)` → `(-1.18,.36,1.08)` | 46° | .035 / 90 |
| B fallback | `(.25,1.60,1.40)` | `(-1.35,.42,1.08)` | 44° | .035 / 90 |
| C primary | `(0,1.60,2.25)` | `(-.02,2.80,-1.35)` → `(.02,2.80,-1.35)` | 44° | .035 / 4.80 |
| C fallback | `(0,1.60,3.25)` | `(0,2.85,-1.35)` | 35° | .035 / 5.80 |

Đề xuất phương pháp pan để PRE chốt: `lookAt(alpha)=lerp(L0,L1,alpha)`, alpha đơn điệu trong `[0,1]`; camera position/FOV/clip không đổi, không dolly hoặc bay nối shot. Dù timeline/easing sau này đổi, geometry cần bao phủ toàn khoảng alpha, không chỉ hai endpoint. Reduced-motion dùng fallback tĩnh đã đo riêng. Chưa chốt duration/timestamp hoặc callback runtime.

## 3. Required subjects, finite patches và crop — khóa trước số đo

Các vùng sau dùng **cả primary lẫn fallback** của cùng chữ A/B/C. Không dời/thu patch hoặc nới crop sau khi thấy ảnh/pixel. Tất cả mesh nhận diện phải resolve duy nhất trong scene thật; tên thiếu/trùng hoặc đổi hierarchy là lỗi readiness, không bỏ qua silently. Triangle dưới đây luôn là triangle thực sau matrixWorld cuối; annotation patch không thêm mesh, light hoặc collider vào scene.

### A — Một mảng lối đất hữu hạn

**Required A-road:** mặt trên thực của `lane-packed-earth` trong hình chữ nhật world `x∈[-.55,.55]`, `z∈[1.80,2.90]`, `y=.055` (bốn góc: `(-.55,.055,1.80)`, `(.55,.055,1.80)`, `(.55,.055,2.90)`, `(-.55,.055,2.90)`). Đây là vùng1.10×1.10m đề xuất, nằm trong mặt lane theo source, chưa được đo frustum/occlusion/luma.

Mask chỉ giữ pixel có ray đầu tiên chạm đúng mặt lane trong patch; không lấy màu của xe/cổng đang che patch hoặc nền rộng thấp hơn làm đường thay thế. Required patch không được near/far hoặc mép canvas cắt. Cho phép toàn bộ phần lane ngoài patch, verge, xe rìa, cổng hoặc bầu trời bị crop tự nhiên; không yêu cầu toàn ngõ dài32m và không lấy một tâm điểm làm chứng cứ cho cả patch. Chưa đủ sáng/diện tích thì A chẩn đoán FAIL, không giữ khung đen cho đủ lời.

### B — Bánh rời thật, điểm tiếp đất và ngữ cảnh xe

1. **Required B-wheel:** toàn bộ `cart-broken-wheel-right` descendants Mesh, hiện là `cart-wheel-rim-right` và `cart-wheel-spoke-right-0..3`; không thay bằng bánh trái. Đóng băng danh sách UUID/name/index buffers/matrixWorld trong artifact lần đo. Mẫu rim chia bốn cung90° theo tham số torus local trước transform, không theo một bbox tâm màn hình.
2. **Required B-cart-context:** patch trên mặt ngoài rail phải `cart-side-rail-1`, trong **cart local** `x=.4375`, `y∈[.59,.79]`, `z∈[-.25,.45]`. Source rail tâmx.41/rộng.055, cao.24/tâmy.69 bảo đảm patch có định nghĩa trên mặt; chuyển chính bốn góc bằng `cart.matrixWorld` cuối rồi ghi world coordinates vào kết quả. Không dùng cộng origin để thay transform. Đây là ngữ cảnh xe tối thiểu, không đòi toàn cart trong khung.
3. **Required B-contact-context:** gọi W là world position cuối của `cart-broken-wheel-right` sau ground correction; vùng đất hữu hạn world `x∈[W.x-.45,W.x+.45]`, `z∈[W.z-.45,W.z+.45]`, `y=.055`. W chỉ định tâm annotation, **không chứng minh wheel visibility**. Mask tiếp xúc gồm đất thực trong patch và silhouette rim tại các vertex có world y≤.065; phải quan sát được quan hệ bánh–đất trong cùng frame. Ghi riêng phần bị bánh/xe che, không đếm bóng đen là đất nhìn thấy.
4. **Optional:** `cart-broken-axle`, support và mép sàn có thể có hoặc bị che; không coi trục là required rồi bỏ qua khi rail che. Toàn xe ngoài patch, bánh trái, basket/straw và shaft được crop/occlude tự nhiên. Không crop/near/far-cut required wheel; UI chỉ được ăn trong hạn số ở mục6. Nếu muốn trục trở thành required phải sửa criteria/PRE trước đo.

Rủi ro tĩnh giữ OPEN: rail có thể che wheel/context; fallback cao có thể lộ giấy hơn primary. Không thay rail/basket, nâng bánh, sửa transform hoặc sửa pose để tránh rủi ro trong task này.

### C — Cổng đóng, phần trên và đèn thật

**Required C-lamp:** toàn bộ Mesh descendants của `gate-warm-lantern-cage`, gồm base/cap/cage posts/handle; flame/glass ghi mask riêng. Toàn cage/handle không bị mép canvas/near/far/UI cắt. Flame có thể sáng nhưng không được thay mặt vật liệu để đạt luma của cổng.

**Required C-upper-gate:** toàn `gate-crossbar-lantern-hanger`, toàn `gate-thatch-hood` (ID legacy giữ nguyên), `gate-straw-tassel-0..6`; phần trên thực của `gate-post--1`/`gate-post-1` tại world `y∈[2.75,3.28]`. Đề xuất **không cho crop hood/crossbar/tassel tips** ở baseline này; nếu không fit4:3 thì báo FAIL/RISK và Root xem lại PRE, không âm thầm thu required set.

**Required C-closed-strip:** surfaces thực của hai cánh/planks ở world volume `x∈[-.70,.70]`, `y∈[2.08,2.40]`, `z∈[-1.40,-1.27]`; chọn descendants thuộc `door-village-gate-left`/`door-village-gate-right`. Patch hữu hạn1.40×.32m này chứng minh hình còn là cổng đóng, không đòi nhìn xuyên cánh. Các plank/leaf cùng cánh không tự tính là occlusion sai; first hit thuộc đúng cánh trong volume mới vào mask.

**Crop cho phép:** post/footing và leaf ở dưới world y1.95, fence hai bên và đất thấp có thể ra ngoài khung. Khoảng y1.95–2.08 không required. Đây là crop bố cục, không cấp quyền clipping ngang giả ở far plane. Rủi ro4:3 của full hood/tassels, closed-strip và C4.8/5.8 vẫn cần đo; không coi các ước lượng chiều rộng trong proposal03 là kết quả.

## 4. Protected descendants và mặt giấy — kiểm beauty, không chỉ origin/normal

**Tập chống lộ phía sau cổng**, ở cả sáu pose: traverse toàn subtree Mesh của các root thực `village-house`, `route-marker-well`, `pond-side-verge`, `distant-village-hut-0`, `distant-village-hut-1`, `distant-village-hut-2`. Đệ quy bao gồm roof/porch, ancestor-tablet/altar/shrouds, `house-haunted-alcove` và `house-watching-glint-*`, marker cloth/knots/lantern, pond water/reeds/lily; không chỉ solids/colliders. Light vẫn giữ nguyên trong scene, không lọc theo far. Freeze descendants theo UUID + geometry/drawRange/material side/opacity/visibility; đổi inventory thì STOP đo đến khi cập nhật baseline.

Tiêu chí chống spoiler đề xuất bảo thủ: **không có projected visible area dương của protected mesh trong canvas trước trừ UI**, độc lập luma hoặc fog. Cần clipping triangle + nearest-surface/alpha rules, không đếm group origin/frustum test là đủ. Báo diện tích subpixel thực và pixel count riêng; rìa≤1 physical pixel là cảnh báo độ phân giải cần kiểm thêm, không cho qua hoặc lấy UI che để nhận PASS. Glints bị bỏ normal outline nhưng vẫn có beauty emissive; không được chỉ đọc normalTarget/depth để chứng minh chúng không lộ. Tập này không hứa world đã có actor ma/cảnh giếng/miếu chưa hiện hữu trong source.

**Giấy:** `map-note` cùng `map-note-handwriting-0..2` không được bị xóa/ẩn/đổi texture. Đề xuất baseline bảo thủ trước đo: chỉ **mép slab giấy** được xuất hiện; các mặt rộng local z=±.007 của note và mọi handwriting Mesh là protected, không có visible projected area dương. Side faces độ dày.014 là mép cho phép. Như vậy tránh phải đoán “đã đọc được chữ chưa” từ độ sáng/OCR. Đây là lựa chọn biên tập CHƯA PHÊ DUYỆT, có thể nghiêm hơn ý “thoáng mép họa đồ” của01; nếu Root muốn cho thấy một phần mặt giấy, phải duyệt lại diện tích/góc/không đọc được trước đo, không tự nới khi B fail.

## 5. Useful UI rectangles và aspect thật

Dùng UI B04 thật qua public `createUI`/`update`; standalone component fixture là một scene mới được xây bằng public APIs, không phải tiêm state vào main. Thử: không cue; lần lượt ba subtitle CS1 thật; caption `[Tiếng trẻ đếm ở cuối ngõ]` như **fixture layout**, chỉ ghép active event khi producer06 xác nhận; cả subtitle+caption; muted/volume0; reduced-motion OS/settings. Không nhầm fixture caption với asset/giọng đếm đã tồn tại.

- Viewport CSS tối thiểu: **960×720 (4:3), 1152×720 (16:10), 1280×720 (16:9)**; bổ sung **1440×1080, 1680×1050, 1920×1080**, DPR đầu vào1 và2 (pipeline cap1.5 như hiện tại). Resize qua từng cặp trong một instance; camera aspect lấy đúng tỷ lệ vùng canvas thực, không constructor1. Không letterbox/crop CSS mới.
- Đo `getBoundingClientRect()` sau layout cho hai cue paragraphs đang hiển thị, toàn nền/border của chúng, skip button và focus ring. **U** là union của các rect đó mở rộng8CSSpx; padding/border tính cả, khoảng grid gap được dành vào U để chống annotation lách giữa hai dòng. Root UI/canvas transparent không bị trừ cả màn hình.
- Đề xuất envelope kiểm trước khi đọc luma: cue strip width `min(720,W-28)` ở giữa, bottom `clamp(20,.06H,60)`; mỗi paragraph tối đa2 dòng ở font hiện tại. Dành chiều cao tối đa166CSSpx +8px biên, tức rect từ `H-bottom-174` tới `H-bottom+8`, ngang bằng cue width mở rộng8. Skip reserve `[W-212,W-12]×[12,84]` CSSpx. Đây là **reservation đề xuất**, không số đo DOM đã chạy; rect thật vượt envelope thì criteria-readiness FAIL, không cắt bỏ chữ hoặc mask phần vượt. Vẫn trừ union rect thật, không chỉ reservation thuận lợi.
- **E** = canvas content rect inset8CSSpx trừ U. Chuyển CSS→drawing-buffer bằng `bufferWidth/canvasRect.width` và `bufferHeight/canvasRect.height` thực; GL y lật một lần. Không lấy DPR toàn cục làm tỉ lệ nếu canvas/CSS đã khác; DPR không làm tăng ngưỡng độ đọc tính bằng CSSpx.
- `UI.update()` hiện ẩn panel và toast khi presentation active; QA phải xác nhận không panel/HUD/prompt/toast cũ phủ thật. `isPresentationReady()`44px/focus không chứng minh skip nằm trên màn/không overlap required surfaces. Ngoài các viewport/aspect trên, portrait/siêu rộng vẫn OPEN; C02 phải có policy an toàn đã PRE, không kéo hình hoặc âm thầm đổi pose.

## 6. Masks và ngưỡng chẩn đoán số đề xuất — chưa phải VIS acceptance

Tất cả tỷ lệ dưới đây là **EDITORIAL_UNAPPROVED**. Root/PRE phải duyệt một phiên bản trước probe. Một số vượt ngưỡng chỉ là tín hiệu định lượng để tiếp tục review; không là geometry/lighting/art PASS. Không chỉnh số sau kết quả mà không phát hành criteria phiên bản mới và PRE lại.

Định nghĩa cho mỗi required set S: **P(S)** là union projected triangles/amodal silhouette sau self-depth, trước world occlusion/UI; **V(S)** là phần có first-hit đúng surface S dưới occlusion scene thật; **M(S)=V(S)∩E** là vùng hữu dụng. Dùng diện tích union, không cộng double các triangle chồng. Báo riêng canvas clip, near/far clip, occlusion và UI mất bao nhiêu; không chỉ báo một tỷ lệ cuối. A patch và rail patch phải ray-hit đúng mặt quy định. Transparency phải theo material/ancestors thật; lantern glass không tự thành opaque chỉ vì có trong occluders. Giữ alpha/DoubleSide và mọi vật che; không thay collider-only cho visible surfaces.

| Chẩn đoán đề xuất | Ngưỡng cảnh báo/FAIL diagnostic |
| --- | --- |
| Required near/far/canvas clip | Không triangle cần nguyên vẹn nào bị cắt; M có biên canvas8CSSpx. Sai số phân loại plane≤1e-5m chỉ là epsilon số học, không khoảng crop được cho phép. |
| A-road | M/P≥.70; M≥.06 diện tích canvas; span ngang≥120CSSpx và dọc≥60CSSpx. |
| B-wheel | M/P≥.65; M≥.005 diện tích canvas; major/minor span≥90/24CSSpx. Mỗi cung rim90° còn≥.35 diện tích projected visible của chính cung; không chỉ một nan đạt. |
| B-cart-context | M/P≥.50; M≥.0015 canvas; B-contact-context đất hữu dụng≥.002 canvas, có≥16CSSpx boundary rim–đất nằm trong E. Không dùng bbox trống ở giữa bánh làm diện tích wheel. |
| C-lamp | M/P≥.75 cho opaque cage/handle; bbox span≥20×24CSSpx; không dùng flame/glass bổ sung vào mẫu luma opaque. |
| C-upper-gate và closed-strip | Upper-gate M/P≥.70, closed-strip≥.65; closed-strip M≥.005 canvas. Hood/crossbar/tassel không crop như mục3. |
| UI ăn required subject | Area(V∩U)/Area(V)≤.05 cho từng required set; không dùng phần còn lại của bbox làm mẫu sáng. Lamp/cage nguyên vẹn còn phải không overlap U theo mục3. |

**Độ sáng:** lấy đúng final RGBA canvas đã qua factory cùng frame ở mục8. Chuẩn hóa bytes r′/g′/b′ về0..1; đặt `Y′=.2126r′+.7152g′+.0722b′`. Đây là brightness proxy trên giá trị cuối encoded-display, **không phải luminance tuyến tính/photometric lux**; không đem so trực tiếp thresholds pre-cel .009/.075/.27 của shader. Báo histogram, p10/p50/p90, diện tích và connected components của M; NaN/mask rỗng/target readback sai là thiếu bằng chứng, không brightness0 hoặc PASS.

Đề xuất flag tối/flat-black nếu hơn80% M có Y′≤.08, hoặc tỷ lệ Y′≥.12 dưới **.35 cho A-road, .30 cho B-wheel/rail, .35 cho C-upper-gate/closed-strip**. Lamp flame/glass không được cứu các tỷ lệ này. Với bề mặt cùng một band cel phẳng, không bắt p90−p10 phải lớn (sai phong cách); thay vào đó kiểm boundary: có ít nhất25% boundary hợp lệ đạt |median Y′ phía trong−phía ngoài|≥.04 trên dải2–8CSSpx, loại UI/protected set khỏi mẫu. Báo cả boundary không có đối chứng do overlap hoặc ra ngoài E; nếu dưới32CSSpx boundary hợp lệ thì phép đo tương phản INSUFFICIENT, không vượt qua nhờ ít mẫu. Không xóa pixel ink để làm sáng số liệu; có thể báo thêm core mask erode1drawing-pixel nhưng không thay M chính.

Ngưỡng trên chủ yếu bắt mảng đen, vật quá nhỏ hoặc bị UI/mesh che. Chúng không chứng minh người xem hiểu “xe gãy”, độ già/mốc, bố cục, toon/ink/chiaroscuro/sepia hoặc cảm giác ma mị; visual acceptance tiếp tục OPEN khi chưa có quan sát được phép.

## 7. Thời gian, F-off, closed readiness và clip triangles

- **F-off bắt buộc:** dựng public rig thật ở FPS spawn thật, context không đi/chạy/cúi, torch `{on:false,charge:1,cells:0,toggledAt:0,replacedAt:0}`; gọi update hợp lệ và method mask bề mặt đã có. Xác nhận light off/intensity0, beam off, không cameraLight/auto-F hoặc chỉnh exposure/fog/material. Presentation camera độc lập; không clone children. Không di chuyển FPS body tới B/C. Replay/world live là bài tích hợp khác cần snapshot/restore exact, không được reset world live để lấy fixture đẹp.
- **Phase được khóa trước số đo:** nominal held game-time0 như begin hiện tại; thêm diagnostic phase grid `t=j/8, j=0..240` (0..30s), đi qua public `world.update(0,{state,time:t,peekingDoorId:null})` sau preparation. Không gán trực tiếp light.intensity để giả minimum, không lựa pha theo pixel sáng nhất, giữ mọi lamp/ambient/moon/behind-far lights. Grid là diagnostic hữu hạn, không chứng minh cực trị liên tục; đối với erratic watching-glow còn phải kiểm hai phía surge transitions khi phép đo geometry cho biết có nguy cơ lộ. Nếu PRE02 chốt cosmetic time khác thì phải ghi mapping đó trước production-equivalent run; không gọi grid thử này là clock runtime đã triển khai.
- Với primary, geometry dùng alpha liên tục: triangle clipping theo camera view/projection ở các cực trị cần thiết hoặc conservative interval subdivision; sampling17 alpha đều chỉ là screening, không chứng minh giữa mẫu sạch. Luma diagnostic tối thiểu alpha `{0,.25,.5,.75,1}` × mọi phase grid × mọi viewport/DPR, báo worst case và các case thiếu mẫu; fallback là alpha tĩnh riêng. Khi timeline được chốt, còn cần kiểm mọi frame thực và cut/fallback boundary; chưa duration thì không claim toàn opening.
- Homogeneous triangle clip đủ sáu planes rồi chia w; triangle có tất cả vertex ngoài vẫn có thể cắt frustum. Near rectangle/camera point cần kiểm với opaque mesh thật. AABB/default Box3 là broad-phase, không phải projected visibility hoặc far-slicing proof. Required/protected masks không dựa origin. Báo plane intersections ngay cả khi luma đen; không dùng fog/độ tối che geometry sai.
- **C4.80/5.80:** phân loại toàn geometry tạo mép clip trong viewport rồi kiểm nearest visible portions. Visible far-plane cross-section ngang rail/slat/roof/ground là diagnostic FAIL, kể cả không thuộc required subject; geometry hoàn toàn ngoài viewport hoặc bị opaque geometry che vẫn ghi inventory nhưng không gắn giả lỗi nhìn thấy. Không tăng far, sửa fog, ẩn fence hoặc lọc lights để lấy PASS. Giữ nguyên toàn scene ở A/B far90.
- **Closed readiness vẫn là dependency:** D03v2 có Claude PRE **OVERALL PASS thật** trong `03-v2-pre-review.md` sau bằng chứng core tests dùng createDoor factory và installed Box3/default precise=false; đó là PASS proposal, không phải implementation/tests mới. Current contracts/world vẫn chưa có prepareRunDoors. Cần A02 → D03 đúng lease + full checks rồi caller C02 để exact đóng mesh/collider/occluder/actions trước frame đầu, kể cả warm90°/18°/mid-angle. Không sửa update0 semantics03J, không dùng dt giả hoặc chờ damp để gọi ready. Mọi phép đo chỉ cold createWorld khi method chưa có phải dán nhãn cold fixture, không close readiness sản phẩm.

## 8. Đề xuất tối thiểu để dùng đúng renderer thật — chỉ design, owner02

**Khuyến nghị PRE một refactor nhỏ riêng:** tạo `src/ma-giau-lac/core/render-pipeline.ts` (02) chứa duy nhất implementation renderer + targets + normal pass + ink/sepia pass hiện nằm trong main. Main phải gọi cùng factory; component03/07 cũng import chính factory đó và `createWorld`, không giữ bản sao shader/settings trong harness. Không cần kích hoạt opening, campaign controller, timeline/audio hoặc debug state để hoàn thành refactor này. Tên API dưới đây **chưa tồn tại**, là đề xuất cho02 chốt:

```ts
createGameRenderPipeline({ canvas, scene, camera, cssWidth, cssHeight, devicePixelRatio })
// proposed public instance:
resize({ cssWidth, cssHeight, devicePixelRatio }): FrameSize
render(camera, { readback?: boolean }): FinalFrame | undefined
dispose(): void
```

`FinalFrame` đề xuất gồm RGBA Uint8Array và width/height/rowOrigin/color-encoding metadata, CSS size/DPR thực, camera near/far/FOV/aspect, frame serial; không chứa private GameState, không `setState`/quest/save API.02 chốt type nội bộ factory hoặc shared contracts nếu cần trước consumer; không để03/07 tự phát minh implementation signature. Factory import Three.js/postprocessing, không import world/flashlight/UI/audio/state; world không import ngược factory. Component sở hữu scene/rig/UI; factory chỉ mượn scene/camera, sở hữu GPU resources của chính nó, không tự dispose world hoặc xóa DOM.

**Phải di chuyển, không tái tạo lệch:** giữ renderer antialias/powerPreference/DPR cap1.5, PCFShadowMap/sRGB/NoToneMapping/exposure1; HalfFloat beauty + depth textures/filters, normal target/material; nguyên byte shaders/thickness2.6/thresholds, cel/sepia/vignette; texture routing composer.readBuffer đúng thời điểm; outline exclusion rule. Không thêm OutputPass/colorspace conversion/lighting mới. Tạo sau world/rig có thể làm đổi thứ tự constructor lỗi: caller phải thu hồi world/rig nếu factory init fail, không rò tài nguyên.

`render(camera)` phải đặt **cùng camera** cho beauty RenderPass và normal render, đồng bộ near/far uniforms từ camera hiện hành trong cùng frame và projection/texel/sizes đúng drawing buffer; restore overrideMaterial + tạm ẩn outline trong finally. Scene beauty khôi phục đầy đủ trước composer. Main vẫn truyền FPS camera như cũ; việc API nhận camera khác không tự cấp quyền activation/presentation.

**Readback được đề xuất:** trong cùng `render`, ngay sau chính `composer.render()` cuối ra canvas và trước trả quyền cho browser, xác nhận framebuffer mặc định rồi đọc `gl.readPixels(0,0,drawingWidth,drawingHeight,RGBA,UNSIGNED_BYTE,buffer)`. Chỉ flagreadback mới chịu readback đồng bộ; main bình thường không bật. Không rerender vào target khác, đổi shader, đọc normal/beauty target, đổi alpha/light/exposure hoặc bật preserveDrawingBuffer để tiện. Nếu context/lifecycle/cross-origin/readback không cho phép thì trả lỗi thiếu phép đo, không fallback ảnh khác. Y-flip/bytes encoding ghi rõ và kiểm định, không nhầm encoded Y′ thành linear. Chưa có code hoặc thử WebGL xác nhận phương án này trong task07.

### Inventory callsite/write set đề xuất sau PRE/thaw, chưa ghi

| Owner/file | Việc cần làm và phạm vi |
| --- | --- |
| 02 — mới `core/render-pipeline.ts` + `core/render-pipeline.test.ts` | Một factory production dùng chung; unit spies kiểm orchestration/state restore/resize/disposal, không gắn nhãn GPU/luma PASS cho mock. |
| 02 — `main.ts` | Thay vùng49–55/63–182 bằng factory; resize353–370; render434–451; dispose471–476. Bỏ imports EffectComposer/RenderPass/ShaderPass ởmain sau khi chuyển. Giữ gameplay/audio/input/snapshot/begin chưa kích hoạt intro. |
| 02 — `contracts.ts` nếu shared type thực sự cần | Chốt additive type trước consumer; không nhét renderer vào save/CampaignProgress. |
| Root — mới harness dưới `scripts/qa/ma-giau-lac/` | Standalone HTML/TS chỉ import public factory/createWorld/player/rig/UI; không import main autorun, không debug global/state injection. Readback JSON/summary trong bộ nhớ, không ảnh mới. |
| 03 — mới geometry test trong `world/**` nếu dispatch | Resolve protected/required actual descendants, transforms/clip/nearest surfaces, giữ six poses; không tuning geometry/light.07 chỉ đọc chạy được giao và viết report, không ghi harness/source. |
| 05 — component test dưới `tests/e2e/ma-giau-lac/**` | Public UI/layout rectangles + real WebGL factory/readback/resize checks; chưa playthrough/gate. Không sửa native journey để né assertion. |
| 00/Root — architecture/ledger/freeze | PRE đúng factory/version → limited thaw rõ file → hashes và inventory mới; không dùng Freeze9 sau source thay để chứng nhận lần đo. |

**Kiểm tra phải thiết kế trước refactor:** source diff/AST xác nhận shader được move nguyên byte và chỉ còn một implementation; full typecheck/unit/UI checks khi được giao; mocked factory tests cho switching cameras68/90→42/90→46/90→44/4.8→35/5.8→68/90, resize+DPR, exact same-camera routing, depth texture/texel dimensions, override/visibility restore cả throw, dispose idempotent/không dispose borrowed world. Kiểm constructor failure cleanup. Real WebGL component cần chứng minh readback bytes chính frame cuối, RGBA dimensions/origin không stale sau resize, và main thực sự import cùng factory; gl errors/context loss là FAIL/INSUFFICIENT, không silent fallback. Không viết pipeline baseline copy thứ hai để so luma. Unit mocks/source grep không thay real renderer test.

Sau đó harness dựng một world thật bằng public APIs + player spawn/rig F-off/mask thật và UI B04 thật; explicit preparation khi đã có D03. Không khởi startGame/private storage/audio/AI input chỉ để đo component. Kết quả là **component readiness**; hành trình Start/Continue/Retry/replay và first-frame restore vẫn do C02/QA05 kiểm sau integration. Refactor còn cần review độc lập; báo cáo này không thay PRE hoặc mở lease.

## 9. Bằng chứng/hash và STOP

Đã đọc preflight07, proposal03, outline/literal01, UI/CSS B04, flashlight mask, contracts/world hiện hành và actual private main pipeline/callsites; đọc D03v2 review và clarifications. Lệnh thực tế chỉ `git status`, `rg`, `cat`, Python đọc/hash và ghi-readback báo cáo. Không có lệnh test/probe/render/Claude đã chạy; không bịa Exit0 nghiệm thu.

Freeze9 manifest: `docs/coordination/narrative-campaign/mgl-opening-ui-01/source-freeze-9-ui-dom-manifest.json`, SHA256 `a8085606b8b8171dfc73766dec3dd2277d7d0c42a6654564de7b27c6965dadd7`. Guard47 hashes + inventory34 khớp trước đọc/ghi; guard sau ghi được báo qua tool result/handoff. Inventory SHA256 (sorted paths + newline) `193bc6ae33350298898927b2bee2cf9a01be2bb10d386f3316b9f07f61aa5ec8`; aggregate47 (sorted `path hash` + newline) `387e44990cef0db41c3930db439031ee0c7d1caf86ea3ff709a20711f9f3d26e`. Có drift hoặc file source thêm/bớt → STOP, báo Root, không revert hoặc tự cập nhật baseline.06B0 scratch không cấp quyền source thaw; mọi production writer còn STOP.

| Input chính | SHA256 |
| --- | --- |
| preflight07 | `07a1f721a6489a1bd6c385f535944fe75c1dc2484740344caf142996323984e1` |
| proposal03 six poses | `c17b1d29b8c1e6f4b0a98faf696669ef5d93ceea5034d932ea3927967fa8b5c0` |
| outline01 | `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f` |
| content/cutscene-text.ts | `20ff9ee6547c02dda430121d71c00e4bbf88216fa390724e4c5d1557fd7740e5` |
| ui/index.ts B04 | `79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862` |
| ui/style.css B04 | `5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3` |
| main.ts | `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46` |
| D03v2 actual PRE review | `0d620dc1dcfd3bc7b6f62bdd99f7b04a2b7a0d72ea522add9815c780a3fce651` |

**Bàn giao:** Root chọn/chốt criteria và đưa factory02 vào PRE riêng; D03 closed-readiness vẫn dependency. Chưa được chạy phép đo bằng shader copy, phiên main bị tiêm state hoặc scene rút gọn. **READY_FOR_PRE phương pháp; sáu pose geometry/luma/VIS chưa cleared;07 STOP tại báo cáo này.**

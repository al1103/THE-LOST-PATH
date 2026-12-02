# MGL-OPENING-01 — Tiền kiểm tĩnh hình học, đường nhìn và công bằng

- **Agent:** `07` Spatial & Fairness Auditor, UUID `01a22810-4b16-7a02-9c12-7b50c3020007`; ngày **2026-12-01**.
- **Authority duy nhất:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- **Kết luận cấp phương pháp: `READY_FOR_PRE`.** Sáu pose là ứng viên đủ cụ thể để đưa vào PRE, **chưa pose nào được CLEARED/đạt hình học, ánh sáng hoặc thị giác**. Các điều kiện chuẩn bị ở mục 2 phải được chốt trong bản PRE; các phép thử mục 4 chỉ chạy sau PRE/thaw/dispatch. Không ký Gate, không đóng P1 torch/contact.
- **Phạm vi:** đọc source và suy luận tĩnh; chỉ ghi báo cáo này. Không triển khai, Claude, unit/typecheck/UI/E2E/build, CPU geometry probe mới, browser/runtime, render/capture/ảnh hoặc subagent. Không đọc hay ghi repo gốc.
- **Đầu vào được kiểm hash:** proposal03 `/tmp/mgl-opening-shots01-proposal.md` SHA256 `c17b1d29b8c1e6f4b0a98faf696669ef5d93ceea5034d932ea3927967fa8b5c0`; proposal04 `/tmp/mgl-opening-ui01-proposal.md` SHA256 `38c9d3aada41830603faad4c73317431f04f4a200d5c7f1628aed90506e4f2c3`.

## 1. Căn cứ thực có trong source

Đã đọc AGENTS, TEAM, README, ARCHITECTURE, QUALITY-GATES, LEASES và profile07; đối chiếu design/plan gốc nhưng không phục hồi mô tả xe máy/nhà tranh cũ bị chỉ đạo mới thay thế. Các tiêu chí định lượng của profile07 vẫn áp dụng khi đo thật; nhãn “xóm tranh/1900” còn trong tài liệu/test không là authority nghệ thuật hiện hành.

| Căn cứ | Sự thật tĩnh | Giới hạn kết luận |
| --- | --- | --- |
| `world/index.ts:377–390` | Spawn `(0,1.6,4.4)`, yaw/pitch 0; lane mặt trên `y=.055`, rộng 3.9 m; nền rộng hơn thấp hơn lane. | Chưa xác minh patch đường cần thấy có diện tích, sáng, liên tục hoặc không bị xe/cổng che. |
| `world/index.ts:393–516`; `world/doors.ts:36–111` | Cổng ở `z=-1.35`, hai leaf đặc cao 2.44 m, rộng 1.42 m/leaf; hood 3.75 m và lamp tại `(0,2.91,-1.35)`. Leaf được đưa vào `occluders`. | Không được hứa nhìn xuyên cổng đóng; nhìn trên cánh khác với thấy lối phía trong. |
| `world/index.ts:518–636` | Cart xoay cả ba trục. Cart y và bánh rời y đã chỉnh theo tiếp đất; note/basket/straw còn được chỉnh đáy local. | Không dùng origin cộng local point hoặc local bounds chưa transform để kết luận B. Assertions `world.test.ts:45–86` chưa chạy ở lượt này. |
| `core/player.ts:46,62–100,112–147`; `main.ts:219–233,398–426` | `player.camera` đồng thời là vị trí dùng cho di chuyển/thân, pose, interaction và peek; chưa có authority cơ thể độc lập. | Camera phim phải là camera khác; dịch FPS camera tới B/C là dịch authority gameplay, không chỉ đổi hình. |
| `main.ts:88,96–97,353–370,434–451` | Beauty RenderPass, normal pass, near/far uniform và resize đang gắn FPS camera; chưa route camera trình bày. | Cần cùng active camera/projection trong cùng frame cho cả pass. Chỉ đổi beauty sẽ lệch viền; far C không thể để uniform 90. |
| `main.ts:184,238–267`; `flashlight/index.ts:430–467` | Fresh begin đặt F-off; update rig tự ghi visibility/pose và `enabled` phụ thuộc `group.visible`. Rig gắn dưới FPS camera, không dưới camera phim. | Độc lập camera không tự ẩn bàn tay khỏi scene; cần mask bề mặt đúng owner04 trong cả beauty/normal, giữ lens/light/target/beam và snapshot. |

## 2. Các điều kiện chặn phải ghi rõ trong PRE

### P1-OPENING-STATE-01 — Chuẩn bị cửa vật lý trước frame phim đầu tiên

**Sự bất nhất đã xác nhận bằng đọc mã, chưa chạy tái hiện:** `begin()` reset logical state rồi gọi `world.update(0)` (`main.ts:238–261`). `doors.ts:117–126` chỉ thay góc khi `safeDt > 0`; dt0 giữ rotation cũ và refresh collider ở chính góc cũ. `world.update` đồng thời đặt actions theo logical state (`world/index.ts:1235–1240`). Vì world sống xuyên menu, luồng mở cửa 90° → menu → Start mới có thể còn cổng vật lý mở ở frame đầu trong khi state/actions báo đóng. Cold createWorld tình cờ bắt đầu tại 0° không chứng minh đường re-entry.

**Owner02 → 03 → 02, theo Root:** PRE hợp đồng prepare/reset tường minh để áp state cửa chính xác cho mesh + collider + occluder trước render/cấp presentation; rồi tích hợp caller. `update(0)` tiếp tục giữ semantics 03J, không đổi nó thành reset và không bù bằng dt giả/large dt/damp vài frame. Chưa được coi C là “cổng đóng” trước khi có API và thử warm re-entry. Nếu phát hiện lệch collider/occluder thật thì xử lý theo P0 của QUALITY-GATES; báo cáo tĩnh này không tự gắn một kết quả thử P0 chưa thực hiện.

### P1-OPENING-CAMERA-01 — Khóa đúng camera và authority

PRE phải chốt active-camera resolver thống nhất beauty/normal/depth near-far/projection/resize; đúng ngay frame đầu, cut A→B→C, fallback và unwind. Không clone children của FPS camera sang camera phim. Trong hold, body thật, pose/yaw/pitch/stance/FOV, interaction/peek/body triggers, ghost sensors và tiến trình không dùng camera phim. Input đang giữ/mouse-look phải bị chặn bằng cùng authority; `player.clear()` một lần không đủ khi listener còn được enable bởi phase playing.

Start mới có body ở spawn; replay phải giữ **snapshot live thật** (có thể đang cúi/ở checkpoint khác), không mặc định reset body về spawn hay đổi torch để giống opening. Camera phim B ở y=.95 chỉ là góc chi tiết, không là An cúi. Replay/world-state policy phải được PRE02 chốt; không gọi prepare-reset trên world live chỉ để lấy cổng đóng rồi bỏ quên restore. Không ép toàn game sang menu/ending để ngăn input hoặc giấu rig.

### P1-OPENING-CRITERIA-01 — Khóa subject, spoiler và vùng UI trước khi đo

Proposal có đầy đủ tọa độ nhưng chưa chốt required masks/diện tích hữu ích, crop được phép, ngưỡng đọc hình, nội suy/timeline và kích thước overlay cuối. PRE phải đóng các điểm này trước probe; không chọn mask hoặc đổi ý “required” sau khi thấy kết quả thuận lợi.

- **A:** định nghĩa patch đường hữu hạn phải đọc được, không yêu cầu toàn lane dài 32 m nằm trong hình; giữ được cảm giác lối đất và mép/texture có ý nghĩa. Axis nhìn xuống một điểm trên lane không chứng minh patch đó hiện hữu sau che khuất/UI.
- **B:** required subject là **bánh rời bên phải** `cart-broken-wheel-right` và ngữ cảnh xe/tiếp đất đủ nhận diện bánh gãy. Chỉ thấy bánh trái còn lành, một thanh nan hoặc miếng tối không đạt ý B. Chốt trục là optional hay required; nếu required phải chứng minh riêng, không để rail/sàn che rồi vẫn nhận đạt. Mặt note/handwriting là vùng chống lộ sớm, không thay bằng auto-inspect/reader/toast/progress.
- **C:** chốt phần trên cổng và lamp/cage phải thấy, hood/tassel nào cần nguyên vẹn, crop bố cục nào được chấp nhận. Không dùng yêu cầu toàn bộ cổng/post chân trong khung để bác crop chủ ý; cũng không gọi hood bị cắt ngoài ý đồ là “chủ ý” sau đo. Cánh đóng không phải cửa sổ vào làng.
- **Protected set ở mọi shot:** ít nhất toàn bộ nhà và nội thất/altar/haunted-alcove/glints, marker và dải vải/đèn phía trong, pond, nhà xa; bổ sung theo nội dung01 chốt. Kiểm descendant meshes thực và vùng pixel nhìn được, không chỉ origin/group center. Glints có emissive và `outlineParameters.visible=false` (`world/index.ts:844–858`), nên normal-only hoặc depth-only không chứng minh beauty không lộ chúng.

## 3. Sáu pose — đánh giá rủi ro tĩnh, không số đo nghiệm thu

Camera phim độc lập, up `(0,1,0)`, roll0, zoom1; position/FOV/near/far cố định trong từng primary, chỉ pan lookAt. Các pose dưới chép đúng proposal03, không sửa envelope.

| Pose | Position; lookAt đầu → cuối hoặc tĩnh | FOV; near/far | Điều cần chứng minh riêng |
| --- | --- | --- | --- |
| A primary | `(0,1.60,4.40)`; `(-.08,.055,2.30)` → `(.08,.055,2.20)` | 42°; .035/90 | Patch đường trong toàn sweep, mép lane/ground thấp hơn và vật che ở rìa; không suy “cổng che hết xa” từ center ray. |
| A fallback | `(0,1.60,4.40)`; `(0,.055,2.65)` | 38°; .035/90 | Patch gần hơn có đủ diện tích và đọc được; góc chúc/FOV khác không tự sáng hơn. Kiểm riêng kể cả primary fail vì geometry. |
| B primary | `(-.10,.95,1.25)`; `(-1.12,.36,1.04)` → `(-1.18,.36,1.08)` | 46°; .035/90 | Transform cuối wheel, rim/spokes/đất, rail/sàn/trục che nhau; camera không nằm trong opaque mesh và near rectangle không cắt model. |
| B fallback | `(.25,1.60,1.40)`; `(-1.35,.42,1.08)` | 44°; .035/90 | Góc cao có thể đổi occlusion và lộ mặt note hơn; không nhận fallback từ kết quả primary hoặc từ cart max.x assertion chưa chạy. |
| C primary | `(0,1.60,2.25)`; `(-.02,2.80,-1.35)` → `(.02,2.80,-1.35)` | 44°; .035/4.80 | Hood/lamp/cage/tassels/post trên có đủ chỗ ở 4:3; pan, far slicing fence và geometry góc; trạng thái đóng chuẩn bị thật. |
| C fallback | `(0,1.60,3.25)`; `(0,2.85,-1.35)` | 35°; .035/5.80 | FOV hẹp hơn không bảo đảm margin tốt hơn: proposal đã ước lượng hood 4:3 gần kín ngang. Phải kiểm lại full projected polygons và far cut. |

Các ước lượng pitch/hood-width/fence-height trong proposal là chỉ dẫn đặt câu hỏi, **không có số đo mới hoặc PASS** trong bảng này. Xa 90 m ở A/B giữ nguyên scene đầy đủ; cần kiểm protected geometry cả rìa, không chỉ hướng chính. Camera ở ngoài AABB xe (nếu đo đúng) có thể hỗ trợ loại trừ camera nằm trong riêng xe, nhưng không đủ chứng minh mọi near corner/occlusion/light/spoiler hoặc vật khác.

### Near/far C 4.80/5.80

`far` là mặt phẳng theo forward depth, không phải quả cầu lấy khoảng cách Euclid từ camera. Phải kiểm clipping tam giác sau world transform bằng projection thật: AABB là broad-phase; đếm mỗi vertex “ở ngoài” hoặc kiểm origin không chứng minh triangle không cắt frustum. Cần cả phần geometry được vẽ tại far boundary, đặc biệt fence rails/slats và geometry góc. Không dùng FogExp2 để che cạnh cắt rồi gọi sạch. Khi near/far đổi, hai render pass và linearization phải đổi đồng bộ.

Các light phía sau far vẫn phải giữ trong scene và có thể đóng góp chiếu sáng/shadow lên bề mặt còn trong frustum; far không là quyền tắt light/actor/object. Vì vậy đo F-off không được dựng scene rút gọn chỉ có gate/cart, lọc lights theo origin/far, hoặc thay renderer/post-process. Tầm xa camera cũng không khóa các body triggers/quest theo camera phim.

## 4. Phép thử thật bắt buộc sau PRE và dispatch

Đây là yêu cầu tiếp theo, **không phải lệnh đã chạy**.

1. **Chuẩn bị và tái nhập:** cold Start; mở cả hai cửa/peek rồi menu→Start; Continue/Retry không lặp phim ngoài policy; replay từ pause/F-on/cúi nếu được PRE cho phép. Đo góc mesh/Box3/ray qua cánh, actions và logical state đồng bộ trước frame đầu. Không dùng physics/presentation dt để snap.
2. **Visibility/clip thật:** lấy transform cuối sau chuẩn bị world; kiểm sáu pose ở 4:3, 16:10, 16:9 và resize. Primary cần cả sweep theo nội suy đã chốt, không chỉ hai endpoint. Kiểm camera/near rectangle ngoài opaque meshes; clip actual triangles của required/protected set; ray đa điểm vào surfaces/rim dùng first-hit thực để tránh tự-hit hoặc nhầm mặt sau. `occluders[]` không tự đồng nghĩa opaque: `box()` đưa cả lantern glass transparent vào danh sách (`world/index.ts:244–268,318,346`); phép đo cần filter visibility ancestors/material như semantics thật (`flashlight/index.ts:319–327`), vẫn không bỏ cánh cửa đặc/rail chỉ để lấy PASS. Camera/raycast nằm trong vật không được chữa bằng culling mesh.
3. **Vùng ảnh hữu dụng:** overlay04 hiện chỉ proposal, chưa có geometry DOM cuối. Đo bounding rectangles của subtitle **và** caption đang đồng thời active, nút skip/focus ring/wrap chữ tiếng Việt dài; trừ vùng bị phủ khỏi subject masks. Chốt viewport hẹp/siêu rộng/portrait ngoài dải hỗ trợ và hành vi an toàn; không dùng aspect constructor1, CSS aspect giả hay letterbox tự phát. UI cũ `.mgl-screen` làm tối gần toàn màn (`ui/style.css:38–50,446–450`) không được phủ để cứu shot; kiểm menu/HUD/prompt/toast thực sự nhường quyền.
4. **F-off sau toàn bộ pipeline:** main reset `torch.on=false`; rig light/beam phải thực sự off, không auto-F/cameraLight/exposure/material/fog mới. Đọc pixel trong bộ nhớ theo các surface masks đã chốt, sau cel/ink/sepia/vignette thật; ghi diện tích hữu ích và tương phản với nền, band tối nhất/flat-black, canvas/drawing-buffer/DPR. Chốt ngưỡng trước khi đo, giữ cả fallback khi primary fail light hoặc geometry. Range/intensity dương không chứng minh đủ sáng: ambient .14/moon .24, gate lamp constructor4 nhưng update chuyển sang base9.5±.67 (`world/index.ts:365–375,436–440,1242–1248`); shader lượng tử .009/.075/.27 và viền có thể xóa hình (`main.ts:153–178`). Chỉ thấy flame emissive không chứng minh bánh/đường/cánh đọc được. Kiểm theo policy clock/cosmetic được PRE chốt, không chọn pha flicker thuận lợi làm đại diện mọi frame.
5. **Restore và công bằng:** so sánh exact before/after snapshot body/FPS camera/FOV/stance, lens pose, torch fields, cửa/progress và authority sau finish/skip/error/menu/stop/replay. UI mask chỉ ẩn meshes bề mặt, ngoại trừ beam; không hide group/lens, không làm rig.update ghi đè mask, không đổi contact solver để đẹp phim. Cảnh trong shot không cung cấp giấy/tutorial/quest/save credit. Mọi lỗi readiness hoặc primary+fallback cùng fail phải unwind an toàn, không hold màn đen/input vô hạn.

Giữ override hiện hành: **không tạo/lưu/gửi ảnh mới** và không tự chạy runtime trong task này. Ở dispatch tương lai, runtime/pixel checks chỉ thực hiện khi được giao; chúng chỉ bắt lỗi định lượng, không thay nghiệm thu hình ảnh/toon/chiaroscuro. Nếu chưa có quan sát thị giác được phép thì visual acceptance tiếp tục OPEN; không tự bỏ override hoặc tự chứng nhận VIS.

## 5. Bằng chứng, source guard hẹp và STOP

Lệnh thực tế chỉ đọc: `pwd`, `git status --short`, `rg --files`, `rg -n`, `cat`, Python đọc văn bản/hash; tất cả lượt đọc trả Exit0. Lượt ghi được guard và đọc lại nội dung đúng byte; SHA256 báo ở handoff. **Không chạy** `npm run typecheck`, `npm test`, `check-ui.mjs`, E2E, geometry/runtime hoặc build; không có Exit0 nghiệm thu để tuyên bố.

Guard dependency hình học/camera/rig/UI dưới đây khớp source lúc đọc và ngay trước ghi. Kiểm sau ghi được ghi trong tool result/handoff; drift ở bất kỳ dependency nào → **STOP, báo Root, không tự revert/ghi đè/đo tiếp**. Không gọi đây là guard toàn source/repository. Audio06 được Root cấp `LIMITED_THAW_AUDIO_01_A` cho hai audio files; thay đổi chúng không tự làm thất hiệu guard hình học này. CAM03B DATA đã được08 đóng ở hash mới theo dispatch Root; báo cáo này không tái kiểm hay dùng aggregate cũ để phủ nhận ngoại lệ đã ủy quyền.

| Dependency | SHA256 |
| --- | --- |
| `src/ma-giau-lac/world/index.ts` | `b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8` |
| `src/ma-giau-lac/world/doors.ts` | `24239fb0c82ecf28246f774d6c163f27c49e6f84febf2a5319dc1fb7e099486a` |
| `src/ma-giau-lac/world/world.test.ts` | `499d4210df758a39acba3b34abbe46491e0e15b8ac724a57196de9cd8ad96b50` |
| `src/ma-giau-lac/main.ts` | `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46` |
| `src/ma-giau-lac/core/player.ts` | `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9` |
| `src/ma-giau-lac/core/state.ts` | `b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46` |
| `src/ma-giau-lac/flashlight/index.ts` | `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce` |
| `src/ma-giau-lac/flashlight/geometry.ts` | `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092` |
| `src/ma-giau-lac/contracts.ts` | `fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f` |
| `src/ma-giau-lac/ui/index.ts` | `28dc0dc677f36520c7af7efa2ff9ed5f3677d9ded5613d35418f253f0c44fde3` |
| `src/ma-giau-lac/ui/style.css` | `d16d263ce1b8343edc9bcfb7bdb41fa04360e86ae33e973d084a7210a969d2b8` |

**Bàn giao cho Root/00:** gom các điều kiện mục2 vào PRE02/03/04 đúng thứ tự contracts → world prepare/reset → consumers/integration;06 giữ ownership audio. Sau PRE/thaw mới giao03/07/05 đo đúng sáu pose/hash và08 review độc lập. `READY_FOR_PRE` ở đây chỉ là phương pháp khảo sát, không phải code readiness, geometry clearance, Claude PASS hoặc Gate PASS. **07 STOP tại báo cáo này.**

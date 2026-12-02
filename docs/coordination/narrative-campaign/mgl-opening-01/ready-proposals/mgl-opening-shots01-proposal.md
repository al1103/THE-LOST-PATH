# MGL-OPENING-SHOTS-01 — Đề xuất 03, camera cục bộ từ world hiện hữu

- Ngày: 2026-12-01. Lead03 UUID `01a225c9-2efe-7e30-8275-94d4aced0fd5`.
- Repo authority duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi original. Chỉ bản bàn giao và manifest trong `/tmp`.
- Đầu vào `/tmp/mgl-opening01-outline-v1.md`, SHA256 `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`. Literal A/B đang được09 phản biện: 03 không chốt/sửa lời, không coi outline là PRE PASS.
- Đây là static inventory/proposal để Root gom PRE, chưa code/shot được duyệt hoặc hoạt động. Không asset/voice/readiness claim, không VIS PASS/Gate PASS, không xóa P1 torch.
- Freeze đã có ngoại lệ **LIMITED_THAW_CAM03B_ARRAY_FIX** do Root xác nhận: bốn core campaign-progress/save và tests do02 sửa được phép. 03 không ghi chúng, không khẳng định toàn44/31 tệp vẫn stable. World/main/torch/player source làm căn cứ ở đây giữ baseline qua các lần kiểm.
- Cấm và không thực hiện source/spec/docs write, Claude, tests, geometry probe mới, browser, capture, render hoặc subagent trong tác vụ này.

## 1. Phương án giữ nguyên world và giới hạn quan trọng

Có thể đề xuất ba shot bằng world nguyên trạng: **A đoạn đất ngoài cổng ở tầm mắt đứng → B bánh xe gãy/cạnh sàn xe từ phía phải → C phần trên cổng đóng và đèn dầu treo**. Không bay qua làng, không tự đi qua cổng. Sáu pose primary/fallback dưới đây là ứng viên chính xác để PRE/đo, không phải sáu shot đã chứng minh hợp lệ.

Torch bắt đầu **tắt** (`main.ts:184,238–247`). Chỉ dùng ambient/moon/đèn dầu có sẵn; không cameraLight, spotlight mới, auto-F, tăng exposure/emissive hoặc sửa ánh sáng riêng cho phim. Từ source **chưa chứng minh đủ sáng** sau toon/ink/sepia. Primary và fallback đều phải kiểm thiếu sáng lẫn hình học/frustum/occlusion; không cứu shot bằng thay đổi ngầm.

Đề xuất không đụng world API/mesh/light/collider/occluder. Mọi thay đổi main/contracts/flashlight/UI để tích hợp phải PRE/đúng owner riêng. Nếu sau đo cần sửa world hoặc API thêm: delta mới, PRE riêng, không gọi là tuning nhỏ đã được bản này cho phép.

## 2. Inventory tĩnh có thể đối chiếu source

| Căn cứ | Điều có trong mã | Điều không được tự suy ra |
|---|---|---|
| `world/index.ts:377–390` | Spawn `(0,1.6,4.4)`, yaw/pitch0. Lane top y=`-0.005+.12/2=.055`, x±1.95, z[-26,6]; nền rộng hơn y=-.065. | Texture đất đọc được khi F-off. |
| `world/index.ts:393–516`; `doors.ts:36–111` | Gate z=-1.35, post x±1.42/cao3.28. Hood3.75×.16×.72 tại y3.54, nghiêng x.08. Hai cánh đặc rộng1.42/cao2.44/dày.07. | Cổng đóng không phải cửa sổ; không hứa thấy ngõ xuyên cánh hoặc tất cả tassel/hood không clip. |
| `core/state.ts:22–38`; `world/index.ts:1232–1251` | Fresh doors đóng, ghost hidden/anchor null. `world.update` cũng cập nhật cửa từ state, không chỉ flicker. | Không chạy presentation dt vào door update để làm cinematic hoặc lấy camera phim làm sensor ma. |
| `world/index.ts:518–636` | Cart group x=-1.5/z=.94, Euler(.05,-.16,-.07); `cart-broken-wheel-right`, `cart-broken-axle`, `map-note` thật. Cart/fallen-wheel được chỉnh y bằng Box3; note/basket/straw được chỉnh đáy local y=.5925. | Không cộng local point với origin rồi gọi đó là world coordinate chính xác; cart y, wheel y, note y có correction. Chưa đo world bounds/occlusion. |
| `world/world.test.ts:45–86` | Có assertions cartBounds.max.x≤-.45, bánh/rest chạm y≈.055, paper/basket/straw chạm sàn. | Không chạy tests trong lượt này; assertions không là kết quả mới. |
| `world/index.ts:365–375,436–440,1242–1248` | Hemisphere.14; moon.24 tại(-6,13.5,9). Gate lamp world(0,2.91,-1.35), PointLight0xffa447/range5.8/decay2. Constructor4; sau update dùng base9.5±(.45+.22), biên8.83–10.17. | Range/intensity>0 không chứng minh luminance/đọc hình; không lấy constructor4 làm intensity mọi frame. |
| `main.ts:49–182,434–451` | Scene thật, sRGB/NoToneMapping, normal+depth ink2.6 và cel/sepia. RenderPass và normal render hiện dùng **player.camera**. Uniform near/far ban đầu lấy player. | Chưa có active presentation camera route; đổi một camera sẽ lệch viền, far C mà uniform còn90 sẽ sai depth. |
| `flashlight/index.ts:6–12,210–267,426–468` | Rig gắn player.camera; lens chứa light/target/beam; update tự gán group.visible và enabled dựa group.visible+torch.on+charge. | Ẩn group/giả phase menu/ending có thể tắt light/beam: không phải viewmodel-only. |

Tên legacy chứa “thatch/mud/1900s” là ID hiện hành, không phục hồi nhà tranh/vách đất hoặc xe máy. Không dùng engine-stall cũ làm tai nạn/sự kiện của An. Chưa có claim VO/giọng trẻ đã sản xuất.

## 3. Sáu pose chính xác đề xuất

Đơn vị mét/world. Presentation camera **độc lập, unparented**, up=(0,1,0), roll0, zoom1; không clone children của player.camera. Player/FPS camera giữ pose spawn thật, không đổi stance/yaw/pitch/FOV/torch/lens. near/far trong bảng chỉ thuộc camera phim. FOV là vertical degrees.

Primary chỉ micro-pan `lookAt` từ đầu tới cuối, **position/FOV/near/far cố định**. Sau PRE mới chốt nội suy trơn đơn điệu/timeline; không rung, dolly, headbob, FOV zoom hoặc bay nối A→B→C. Fallback tĩnh cũng là phương án reduced-motion. Chưa timestamp: tổng20–30s là nhịp01 chưa đo, không kéo khung vô nghĩa cho đủ giờ.

| Shot | Camera P | lookAt đầu → cuối / fallback tĩnh | FOV | near / far |
|---|---|---|---:|---|
| A primary — đất trước cổng | `(0,1.60,4.40)` | `(-.08,.055,2.30)` → `(.08,.055,2.20)` | 42° | .035 / 90 |
| A fallback — đất gần hơn | `(0,1.60,4.40)` | `(0,.055,2.65)` | 38° | .035 / 90 |
| B primary — bánh gãy phía phải | `(-.10,.95,1.25)` | `(-1.12,.36,1.04)` → `(-1.18,.36,1.08)` | 46° | .035 / 90 |
| B fallback — xe từ tầm mắt bên phải | `(.25,1.60,1.40)` | `(-1.35,.42,1.08)` | 44° | .035 / 90 |
| C primary — trên cánh cổng/đèn | `(0,1.60,2.25)` | `(-.02,2.80,-1.35)` → `(.02,2.80,-1.35)` | 44° | .035 / 4.80 |
| C fallback — cổng xa hơn | `(0,1.60,3.25)` | `(0,2.85,-1.35)` | 35° | .035 / 5.80 |

B primary y=.95 là góc chi tiết **camera phim**, không là An cúi/đi tới xe. A/C giữ eye height1.6. Cut giữa shot; crossfade nếu cần là PRE02/04 riêng về render targets/resources, vẫn từ scene/pipeline thật. Không gắn fallback vào checkpoint/save hoặc nhận quest/tutorial credit.

### A — Lạc ở một đoạn lối đêm

- P đúng spawn; lookAt trên mặt lane. Không dựng hành trình An từ ngoài bản đồ, không chuyển thân người qua cổng. Khung chủ ý nhìn xuống đường trước chân; không cần khoe toàn cổng ở A.
- Pitch xuống xấp xỉ35–36°, half-FOV21°; biên trên vẫn xuống khoảng14–15°. Với mặt lane y=.055, giao tuyến giữa theo trục z khoảng≤6.2m trước P, gần z≈-1.8. Đây là tính mặt phẳng đơn giản từ source, **không full-frustum ray result**. Ray góc có thể rời lane sang ground thấp hơn.12m nên phải kiểm nền rộng và vật che thực.
- Fallback chúc khoảng41.4°/half19°, thu vào đất gần hơn. Nó không tự bảo đảm sáng hơn. Nếu chỉ còn mảng đen vô nghĩa, fail cả nhịp chứ không giữ hình cho hết lời.
- Cổng đóng có thể che xa ở giữa, cart có thể ở rìa trái; không xóa mesh để lấy đường ngắm. Không prompt/inspect paper tự động.
- Camera y1.6 cao hơn đất; position không đổi khi pan. Chưa xác nhận near rectangle/clip corners với mọi mesh/aspect hoặc toàn sweep.

### B — Dấu xe bỏ lại, không phải xe của An vừa hỏng

- Nhìn từ x lớn hơn xe xuống bánh phải đã gãy/trục/cạnh sàn; góc thấp primary giảm ý đọc mặt giấy. Mép paper là chi tiết phụ tùy visibility thật; không top-down vào note, zoom, reader hay toàn văn/hướng đi trên giấy.
- Bánh phải local(.62,.08,.22) còn bị ground correction; trục local(-.51,.38,.12)→(.34,.38,.12). Đây là local source facts giải thích hướng camera, **không world point đã đo**. Phải lấy transform cuối và projected vertices sau PRE.
- Primary chúc khoảng28–30°/half23°; fallback khoảng36°/half22°. Hai P x=-.10/.25 ở bên phải ngưỡng cart max.x≤-.45 mà test source yêu cầu; tách x ít nhất.35/.70m **nếu assertion hiện còn đúng**. Không nhận AABB PASS thực tế từ điều kiện test chưa chạy.
- Nguy cơ phải đo: side rail/sàn che trục, bánh gãy che cạnh sàn, basket/straw che note. Tâm và nhiều điểm riềm bánh gãy phải có line of sight thật; chỉ thấy bánh trái còn lành thì fail ý nhịpB. Trục chỉ nhận thấy nếu thực không bị che.
- Không tắt rail/basket/straw/note, nâng bánh, gỡ occluder/collider, blur/đổi map texture để cứu. Nếu mặt giấy quá lớn/đọc được thì góc không hợp lệ, chuyển fallback đã kiểm; không tự đổi FOV/tọa độ ngoài envelope PRE.
- near.035 nhỏ hơn khoảng tách x nói trên nhưng chưa chứng minh near rectangle/corner sạch. Chưa có occlusion/frustum/map-readability PASS. Full scene sau xe vẫn cần kiểm protected meshes, không chỉ centerpoint.

### C — Tiếng sau cổng, cổng đóng đúng trạng thái

- Nhìn trên cánh tại y≈2.4–3.6 và đèn thật(0,2.91,-1.35); không hứa thấy ngõ qua cánh đặc2.44m. Tiếng trẻ do06 PRE/sản xuất riêng, không thêm actor/bóng giả để giải thích.
- Primary ngẩng khoảng18.4°/half22°; fallback khoảng15.2°/half17.5°. Lamp/hood gần axis, phần cổng thấp chủ ý ra ngoài khung. Không cần chân cột/toàn chiều cao cánh trong C.
- far4.8/5.8 chỉ là camera-frustum cục bộ đề xuất, không ẩn object/fog. Tính tĩnh gần đúng: front hood corner có forward depth≈3.65m primary/4.59m fallback, thấp hơn far. Gate không dời để vừa khung.
- Ở aspect4:3, half-width tại front hood≈1.96m primary/1.93m fallback so với half hood1.875m: margin nhỏ. Đây là ước lượng kích thước/tilt source, không projected-bounds result; tassels/poles/cage/pan vẫn phải đo.
- Fence sau cổng cao≈1.22m dự kiến thấp hơn biên dưới ở far C, có khả năng tránh rail hard-cut. **Chưa chứng minh**: phải kiểm actual triangles cắt far plane, nhất là vật ở góc. Nếu thanh bị cắt ngang hư cấu, fail shot; không tăng fog/đổi world để che.
- Nhà origin(3.8,0,-7.7), marker(.25,0,-10), pond(-7.4,0,-10.2), các nhà xa z≤-18.8 sâu hơn cổng. Far C dự kiến loại chúng; vẫn phải kiểm actual bounds/triangles với effective frustum. Khoảng cách origin hoặc “sương sẽ che” không là chứng minh chống spoiler.

## 4. Effective frustum/clip — phương pháp cần PRE, chưa chạy probe

Không đề xuất letterbox/crop mới ở đây; aspect phải theo vùng ảnh render thật. Dải kiểm tối thiểu đề xuất4:3,16:10,16:9 và resize; ngoài dải chưa có chứng nhận, PRE integration phải chốt hành vi an toàn. Không dùng aspect1 constructor hoặc lấy CSS size thay drawing-buffer size.

Đặt f=normalize(lookAt−P), r=normalize(f×up), u=r×f, v=X−P. Cần near≤f·v≤far, |r·v|≤(f·v)×aspect×tan(FOV/2), |u·v|≤(f·v)×tan(FOV/2). Target point trên axis theo định nghĩa không chứng minh prop có diện tích hữu ích/sáng/không bị che.

Phải kiểm cả primary sweep (không chỉ endpoints), fallback và viewport: P/near rectangle ngoài opaque meshes; required-subject bounds không bị near/far/canvas cắt; ray đa điểm vào vật thật với world.occluders; projected masks của subjects và protected/spoiler meshes; không far-plane slicing thấy được. Không bỏ qua leaf hoặc dựa collider-only thay line of sight.

Effective visible area phải trừ UI/subtitle thật sau04 PRE: không che bánh/đèn chủ yếu bằng caption/nút. Overlay hoặc letterbox đổi thì tính lại, không dùng frustum cũ. Không lấy một center ray/centerpoint nhà/pond để chứng minh toàn mesh ngoài hình.

## 5. Ánh sáng F-off và fallback chưa được nghiệm thu

- Center đấtA cách đèn cổng khoảng4.5–4.9m; vùng xe khoảng3–4m tùy điểm, có điểm nằm trong range5.8. C gần hơn. Đây chỉ khoảng cách ước lượng, **không độ sáng**.
- Đất/wood tối, toonRamp[60,140,230], texture/normals, moon shadow, FogExp2.042, vignette và gradedLuma thresholds.009/.075/.27 có thể làm mất hình. Flame emissive nhìn được không đồng nghĩa cánh/bánh/đường đọc được.
- Giữ nguyên lights/material/fog/exposure; torch.on=false và charge/cells/toggleAt. Không auto-F hoặc dùng đèn pin ở player spawn làm nguồn theo camera phim.
- Sau PRE/thaw/dispatch, đề xuất QA runtime **không chụp/lưu/gửi ảnh mới** theo override: chạy gameplay native/pipeline thật; kiểm active-camera/GL errors; đo luminance trong bộ nhớ sau post-pass theo mask bề mặt bắt buộc (band tối nhất, tương phản subject/nền); người kiểm quan sát trực tiếp nếu được giao. Không thực hiện runtime/browser/render trong lượt này.
- Ngưỡng đọc hình cần chốt PRE theo frame size/vùng bề mặt có ý nghĩa; không tự chọn tỷ lệ pixel thuận lợi. Thống kê chỉ bắt all-black/flat band, không thay nghiệm thu thẩm mỹ. Nếu thiếu bằng chứng quan sát được phép thì visual acceptance vẫn OPEN.
- Fallback phải được kiểm độc lập khi primary thiếu sáng **hoặc** hình học/frustum/occlusion sai. Cả hai fail thì thoát presentation an toàn theo02/04/06 PRE, trả quyền chơi, không giữ khung đen khóa người chơi/không coi yêu cầu phim đã hoàn tất. Intro-started/receipt/error recovery thuộc02, không tự bịa schema.

## 6. Owner/PRE và an toàn trạng thái

1. **02 trước:** route một active presentation camera đồng nhất qua beauty RenderPass, normal render, depth linearization near/far, render-target sizes/texel/resize trong cùng frame. C far4.8/5.8 không được còn uniform90. FPS pose/FOV/stance/save giữ nguyên. Không bay camera xuyên vật giữa shots.
2. **02/04:** viewmodel-only visibility mask sau update hợp lệ, restore snapshot chính xác trên finish/skip/error/menu/stop/replay/Retry/Continue. Chỉ meshes tay/vỏ/lens/glass/emitter đã kiểm; **loại trừ `torch-dust-beam`**. Giữ group/lens transform, light/target/beam. Không group.visible=false/giả phase menu/ending/torch=false để cứu replay. Rig.update tự ghi visibility/pose nên set một lần trước frame không đủ. API mới nếu có cần PRE/contracts-first riêng.
3. **02:** không feed camera phim vào interaction/peek/body triggers, ghost observation/frustum, hunt/clocks/save/quest/tutorial. Micro-pan không di chuyển player/door/ghost/torch. Không gọi world.update(presentationDt) thiếu phân tách vì nó cập nhật cửa; clock/cosmetic policy phải được PRE riêng.
4. **02/06:** timeline/audio/input/skip/listener ownership riêng. Presentation listener nếu cần không đổi body/ma. Không engine-stall để kể tai nạn. Restore/clear held input theo PRE, không dồn Start/skip thành E/F/Q.
5. **01/09 rồi Claude:** nội dung mới phải qua review đúng phiên bản trước production. **03/07/05/08** đo shot/QA đúng hash sau PRE; không tự thay chữ ký Gate hoặc gọi proposal này là camera implemented.

Không world/API thêm là phương án ưu tiên khả thi để **thử sau PRE**, chưa bảo đảm toàn bộ ý hình sẽ đủ sáng. Nếu primary/fallback buộc thay light/mesh/anchor metadata thì gửi delta PRE mới đúng03/02, không dùng tài liệu này mở lease xuyên phạm vi.

## 7. Bằng chứng/hash và STOP

Đã đọc AGENTS; TEAM/agents/profile03/LEASES; README/ARCHITECTURE/QUALITY-GATES; design/plan gốc (không phục hồi chi tiết đã bị chỉ đạo mới thay); outline01; world/doors/main/player/state/flashlight/contracts và world-test assertions liên quan. Lệnh thực tế chỉ đọc/hash: git status, rg, nl/sed/cat/tail, Python hashlib. Không typecheck/unit/UI/E2E/geometry/runtime/ảnh; không Exit0 nghiệm thu giả.

Baseline source31 aggregate trước đọc: `ea615656e2b08597f3e4a341268ed135dc916ce6b80457d3d98e3d9c81a509ee`, manifest `/tmp/mgl-opening-shots01-source-baseline.json`. Kiểm giữa tác vụ không đổi. Trước ghi phát hiện đúng4core changes, guard STOP Exit3 trước tạo proposal; Root xác nhận chúng do02 authorized LIMITED_THAW_CAM03B_ARRAY_FIX (actual PRE PASS +ledger trước dispatch), cho03 tiếp tục /tmp theo world/main/torch baseline. Không external-writer-conflict claim, không44-file-stable claim. 03 không ghi/revert4core tệp ấy.

Nguồn camera/world dùng làm căn cứ, giữ nguyên baseline:

- world/index.ts `b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8`
- world/doors.ts `24239fb0c82ecf28246f774d6c163f27c49e6f84febf2a5319dc1fb7e099486a`
- world/world.test.ts `499d4210df758a39acba3b34abbe46491e0e15b8ac724a57196de9cd8ad96b50`
- main.ts `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46`
- core/player.ts `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9`
- core/state.ts `b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46`
- flashlight/index.ts `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`
- flashlight/geometry.ts `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092`
- contracts.ts `fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f`

Bốn after hashes được Root xác nhận02: progress73894b5d…, progress.test bba52d68…, save e5397d2f…, save.test ca272c42…; manifest cuối lưu đầy đủ. Aggregate toàn source sau có thể khác baseline vì chúng; so sánh cả inventory và từng hash, không chỉ aggregate.

Hash sau ghi /tmp và proposal hash được ghi ở `/tmp/mgl-opening-shots01-final-hash.json` và trả Root. Bàn giao kết thúc ở proposal. **03 STOP**, không tự triển khai/đo/chạy tiếp trước Root PRE/dispatch đúng thứ tự.

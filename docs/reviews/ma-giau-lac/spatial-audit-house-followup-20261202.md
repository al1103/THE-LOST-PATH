# Theo dõi phản hồi nhà/cây và nội thất tối — 02/12/2026

**07 — Spatial Geometry & Fairness Auditor**, UUID `01a22810-4b16-7a02-9c12-7b50c3020007`. Authority duy nhất là worktree cách ly `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.

**Kết luận hiện tại: NEEDS_FIX / CHƯA ĐỦ BẰNG CHỨNG ĐÓNG PHẢN HỒI.** Đây là tiền kiểm tĩnh để định vị đúng vật thể và chọn góc kiểm. Chưa có ảnh gameplay mới được Root cấp cho nhiệm vụ này; chưa trực tiếp xác nhận lỗi xuyên mesh mới hoặc nội thất đã đọc được. Không phát hành CLEARED, VIS PASS hay chữ ký Gate. Các phản hồi “cây/vật phụ xuyên nhà” và “trong nhà tối không thấy” tiếp tục mở.

## 1. Phạm vi và nguồn

Đã đọc AGENTS, README/ARCHITECTURE/QUALITY-GATES, lease/profile07, source nhà–cây–rơm–đèn, phần điều khiển ánh sáng của flashlight và các spatial reports hiện có. Chỉ đọc/hash source, chỉ ghi báo cáo này. Không import/khởi tạo world, không geometry probe/Box3/SAT mới, test/typecheck/build, browser/capture, đọc pixel hoặc gọi Claude. Không sửa source, tài liệu của owner khác hay repo gốc.

Nguồn được bind bằng SHA256:

| Tệp | SHA256 |
| --- | --- |
| world/index.ts | `a4709d668f2bb96313d8ecbcca61849a3ef7a2c636defe1fd730e4fd8960490d` |
| world/doors.ts | `3a1842ab79f1b12dfa23f17e8a79ee352b610d7f3e655ab87283eb9a58d90952` |
| main.ts | `e4343dbd391c4b40d521f4e9f6fc22d966ca7959362b5618fbc8c81861ab1530` |
| core/render-pipeline.ts | `637b9a15c819c6cc306a6430d58b23cf34f59ff464db8151e1e4674081d9935c` |

D03 vừa thêm chuẩn bị cửa và Renderer01 vừa tách pipeline là các delta được Root ủy quyền. Không coi chúng là xung đột và không revert. Guard hiện tại gồm 51 file/38 entry runtime; 48 metadata ngoài main của baseline Freeze10 giữ nguyên, hai renderer files mới và main được đối chiếu với handoff02. Đây không phải một lượt nghiệm thu gameplay.

## 2. Phân biệt bằng chứng cũ

`spatial-audit-vis-01.md` có số đo B7 thật: ba cụm được dời ra khỏi nhà, SAT không giao và gap ít nhất 0,25 m; nhưng chúng bind world SHA `0bc7052f…`, khác current `a4709d66…`. Có thể dùng để xác định vật cần xem, không tự gán kết luận ấy sang snapshot hiện tại. Chưa chạy phép so sánh toàn bộ geometry giữa hai snapshot ở nhiệm vụ này.

`spatial-audit-m2.md` còn mô tả nhà/vật liệu/cửa trong cũ và từng kết luận CLEARED dù không có ảnh hiện tại; không dùng kết luận đó để đóng phản hồi mới. Các tên legacy như `house-thatch-roof`, `house-exposed-wattle-*`, `distant-village-hut-*` không tự chứng minh còn mái rơm/vách bùn: phải xem vật liệu/hình hiện hành. Chỉ dẫn AGENTS người dùng gửi lại ngày02/12 yêu cầu ảnh thật và agent mở xem, mới hơn lệnh cũ cấm capture trong preflight01.

## 3. Bản đồ vật thể cần đối chiếu ảnh

Nhà chính `village-house` có world origin `(3.8,0,−7.7)`, Euler `(0.012,0,−0.026)`. Các số dưới đây ghi rõ hệ tọa độ, không cộng origin thay matrixWorld và không coi center nằm ngoài là toàn bộ tán lá đã tách. Source hiện có wallWidth7,4 m, depth6,6 m, floorTop0,2 m, roofPeakY4,55 m. Footprint nền house-local x[−3,93;3,93], z[−4,43;2,63] chỉ là nền, không bao toàn mái hoặc đạo cụ.

| Đối tượng | Bố trí tĩnh hiện tại | Cách đọc / điểm chưa xác minh |
| --- | --- | --- |
| `banana-by-house` | Con trực tiếp của scene; world `(10.3,−.065,−9.5)`; cao3,1;8 lá có xoay và scale riêng. `index.ts:1149–1168,1188`. | Cụm chuối ngoài nhà, không là child của nhà. Cần xem toàn lá ở mặt bên/phía sau mái; vị trí thân không đủ để kết luận lá không xuyên. |
| `yard-old-haystack` | Scene/world `(9.4,−.065,−5.4)`; ba khối rơm+pole, radius danh nghĩa lớn nhất.95, cap ở localy1.92. `1116–1127`. | Đây là ụ rơm, không phải phòng/chuồng mới. Chưa biết vật người dùng gọi “cái buồng” có đúng cụm này. Góc nhìn có thể làm nó nhập đường mái; kể cả geometry tách vẫn cần sửa cách đọc nếu ảnh trông xuyên. |
| `lane-right-fruit-tree` | Scene/world `(10.5,−.065,−12.3)`; cao4,5;5 puff tán lá nằm trong crown. `1129–1147,1186`. | Cần góc chéo bên phải/sau nhà, không dùng một AABB trung tâm hoặc ảnh chỉ thấy thân. |
| `lane-left-fruit-tree`, `banana-by-pond` | Scene/world `(−4.4,−.065,−6.4)` và `(−5.5,−.065,−9.4)`. `1185,1189`. | Thấp ưu tiên hơn cụm bên phải theo bố trí tĩnh; chưa có kiểm projected silhouette/độ che khuất hiện tại. |
| `house-haunted-alcove-recess` | Child của `house-haunted-alcove`; center house-local `(2.6,1.3,−3.9)`, box.68×1×.3. `858–873`. | Là khối đen/niche có hai glint, không là phòng tách. Theo box constants: đáy localy.8 và mặt sauz−4.05, còn mặt trong vách sauz−4.09; khoảng.04 là suy từ tọa độ local, chưa đo mesh/world. Cần ảnh để xác nhận có đọc thành khối lơ lửng/“buồng” hay không. |
| `house-door-hanging-shroud` | Shape treo cạnh phải cửa, house-local `(doorWidth/2+.35,doorHeight+.1,houseFrontZ+.07)`, yaw.18. `920–930`. | Vải treo là chủ ý, không mặc định là cây xuyên. Cần thấy chỗ neo, cạnh cửa và đủ chiều sâu, không xóa nhầm đạo cụ. |
| `house-dead-vine-*`, cobwebs, altar shroud | Các chi tiết con của house/altar, neo ở tường/góc/rail. `700–722,836–849`. | Giao nhẹ tại chỗ neo có thể là chủ ý. Cần phân biệt với cây ngoài scene đâm qua vách/mái. |
| `distant-village-hut-*` | Scene, các origin `(9.8,−.065,−18.8)`, `(−9.8,−.065,−21.1)`, `(11.4,−.065,−23.4)`, có yaw. `1191–1243`. | Có thể chồng silhouette trong ảnh một góc; không kết luận xuyên nhà chỉ vì hình chiếu trùng. Nếu nhìn thấy xuyên qua vách đặc thật thì là lỗi cần điều tra riêng. |

Lưu ý kỹ thuật: tham số `false` cuối `box(...,parent,false)` ở niche là cờ collider; helper vẫn tạo mesh trong occluders mặc định. Không được đọc `false` thành “vật trong suốt/không chắn sáng”.

## 4. Chuỗi nguyên nhân cần kiểm khi nội thất quá tối

Source có interior point light7,5/range8,5 ở house-local `(0,2.35,.2)` và altar candle light8,5/range2,8; world.update còn thay intensity theo flicker. Hemisphere.14/moon.24, FogExp2.042 và hậu kỳ cel có ngưỡng.009/.075/.27. Các số dương này không chứng minh bề mặt nhận đủ sáng sau toàn pipeline.

Flashlight ở full charge dùng SpotLight intensity420/range24, có shadow; main bắt đầu với F-off. Do đó phải ghi rõ F-off/F-on, góc nhìn, khoảng cách và cửa0/18/90. Một ảnh F-off tối có thể đúng chủ ý đêm; không đủ để bác phản hồi. Một ảnh chỉ có lửa emissive cũng không chứng minh tường, sàn, bàn thờ hoặc lối ra nhìn được.

Kiểm bằng main hiện hành: F-on hướng vào bàn thờ/tường/sàn cần có vật được rọi đọc được hình khối và khoảng trống đi lại; ngoài chùm vẫn tối, giữ ink/cel/sepia và đèn pin chủ đạo. Không tăng ánh sáng toàn cảnh hoặc sửa exposure để che lỗi chưa định vị. Nếu chùm/đèn bị vách/cánh/contact pose chặn sai, chuyển đúng owner04/02/03 theo nguồn lỗi; không tự sửa solver ở report07.

## 5. Góc ảnh và điều kiện đóng

05/Root cần ảnh mới trong một source freeze sau Renderer01, từ main thực với native input; không standalone light rig, camera tiêm state, shader copy hoặc mockup.07 chưa chạy capture trong task này.

- **H1 ngoài nhà:** tổng thể tầm mắt từ ngõ/hiên, đủ thấy nhà–chuối–ụ rơm–cây phải, rồi một góc lệch sang bên để tách silhouette bằng parallax. Không dùng ảnh crop chỉ thấy thân hoặc một đốm sáng.
- **H2 tiếp giáp:** góc đủ gần thấy đầu lá/tán/ụ rơm với vách và rìa mái. Nếu cây thực sự đâm qua cấu kiện hoặc trông gắn thành phòng dù mesh tách thì vẫn NEEDS_FIX; nguồn hình học và lỗi bố cục được ghi riêng.
- **H3 bên trong hoặc qua cửa mở:** cùng vị trí/hướng, F-off rồi F-on, phải thấy được sàn/lối đi, mặt trong tường và bàn thờ; nếu ngõ/doorframe chỉ cho thấy một phần thì phần còn lại UNVERIFIED. Cần thêm góc niche nếu vật đó nằm ngoài khung.
- **H4 tiếp xúc:** ảnh đọc được chân cột/đế, chum/chõng/vải treo và nơi tựa/neo; không dùng mức tối để che vật bay hoặc giao sai.

Đóng phản hồi cần Root và07 mở/xem nội dung ảnh, ghi đúng path/hash/camera hoặc hành trình native/source snapshot, mô tả từng lỗi/severity và owner. Nơi có nghi vấn va chạm thật mới giao phương pháp đo hình học riêng cho đúng owner sau PRE; source/Box3/SAT không tự thay nhận xét thị giác. Không có ảnh hoặc thiếu góc thì giữ OPEN, không kết luận “lỗi cũ đã sửa” từ report B7.

## 6. Bằng chứng thực và trạng thái chờ

Trong lượt static này chỉ có đọc/hash/ghi báo cáo; không chạy npm/tests/UI/E2E/build hoặc lấy số mới về collision/luma. Không bịa Exit0 kiểm thử. Source guard trước/sau được kiểm bằng SHA256+mtime_ns+size, không chỉ thời gian đọc báo cáo.

**IMAGE REVIEW: PENDING — chờ Root cấp ảnh gameplay mới và frozen-source manifest.** Khi có ảnh,07 chỉ mở xem và bổ sung đúng report này; chưa có quyền tự chụp, khởi game, render hoặc sửa nguồn. Gate2/P1 thị giác/contact vẫn mở. Không visual PASS hoặc phát hiện mesh penetration mới được xác nhận ở giai đoạn này.

## 7. Bổ sung 07 — đã mở sáu ảnh gameplay Freeze11 (02/12/2026)

Phần static ở trên được giữ nguyên như lịch sử; dòng IMAGE REVIEW PENDING của mục6 được cập nhật bằng lượt xem này.07 đã mở trực tiếp cả sáu PNG gốc bằng `view_image`, không đọc metadata thay ảnh, không chỉnh ảnh và không gửi Claude. Chỉ append báo cáo; không source/probe/test/typecheck/build/browser/capture hoặc subagent.

**Nguồn:** authority `docs/coordination/SOURCE-AUTHORITY-ISOLATED.json` SHA `f28cec0a64772bbf5805e51c203a33cc1cfb90f3cbbcb35688e62f799236d842`; Freeze11 manifest tại mục1 SHA `d78474cd6bbc195dba036e54e20592f2ed9373e66c6db8e582cddd1b475754c3`. Guard độc lập lúc06:56:20Z trước xem và06:58:01Z sau xem: **51/51 SHA256+mtime_ns+size khớp, inventory38/38 không thêm/bớt**; chưa thấy source thaw/drift. QA config SHA cũng khớp. Báo cáo trước append vẫn SHA `cd7bb19a4eb8a98e26504275926e52b1d96220c0ea578cfb4d0ee268ddc8b052`, mtime_ns1796189195548018517,10399bytes.

**Hành trình và giới hạn:** `/tmp/mgl-renderer-native-regression-capture01/capture/result.json` SHA `7923f2a449499b13e58b34e8ab06de14aa204ae5f765f36270a64997b807e5e4` ghi mainNativeOnly, viewport1280×800, capture06:49:36–06:49:44Z: spawn F-off → nhấnF → W tới prompt cổng → giữQ → E khiQ còn giữ → quay bằng chuột nhìn cánh mở → W qua cổng và quay sang nhà. Pose không được đo; không suy tọa độ camera/khoảng cách hoặc góc cửa từ pixels. Capture/public smoke và native10/10 Exit0 là bằng chứng05/Root bàn giao, không phải lệnh07 chạy; không chuyển test xanh thành visual PASS. Mọi path ảnh dưới đây thuộc `/tmp/mgl-renderer-native-regression-capture01/capture/images/`; cả sáu hash được07 đối chiếu với bytes gốc.

| PNG / SHA256 | Quan sát độc lập07 và giới hạn |
| --- | --- |
| `01-spawn-f-off.png` — `59700bc80ddd4a1e17c7b6a5dd353673a24dca97072e3f9524d9a229181bfc93` | **PASS_OBSERVED_VIEW:** thấy ngõ/cổng ở tầm mắt, xe kéo trái, nhà phải và tay/đèn. Viền đen rõ, mảng sepia tối, mái dốc/xà và vệt loang trên vách đọc được. Cây chỉ là silhouette; không đủ phân định lá/tán với nhà hoặc tiếp đất toàn xe. |
| `02-spawn-f-on.png` — `1328d7b5affdec09a795a9f59f29ed476e6115035c63c29b89ffb51fc032f6cf` | **PASS_OBSERVED_VIEW:** cùng hướng spawn, thêm hotspot trên cổng; ranh bậc sáng phẳng và tay/đèn còn thấy. Chùm đèn dẫn vùng sáng, ngoài chùm tối. Không là phép kiểm contact0,325m hay chắn sáng sau ván. |
| `03-gate-cart-f-on.png` — `49b89f67295290bd2bab598c2abe825af4d5222bd98f1ce14837c8aa52563b6b` | **UNVERIFIED toàn view:** cổng đóng chiếm gần hết ảnh, prompt Mở cửa và hotspot đọc rõ; **xe kéo bắt buộc không hiện đủ**.05 cần góc rộng/quay thật về xe; chưa có căn cứ sửa model. |
| `04-gate-peek-f-on.png` — `df1844cb548ab8054a292a1329da8320eb1f4759e96844a01459e9c252f0b024` | **PASS_OBSERVED_VIEW:** hai cánh hé tạo khe đen giữa, tay/đèn còn thấy và hotspot thay hình theo cánh. Một ảnh không chứng minh khe0,25m, collider/occluder hay body bị chặn. |
| `05-gate-open-leaf-f-on.png` — `4554d7109021bfcf898aa0f16d7301c617de864f29dc1dd5295ca9627df84307` | **PASS_OBSERVED_VIEW:** thấy cánh mở chéo, trụ/vùng nối bản lề và prompt Đóng cửa; tay/đèn vẫn hiện, không thấy xuyên hiển nhiên ở phần nối nhìn được. Không đo90°, khoảng thông thủy hoặc toàn cơ cấu cửa. |
| `06-house-exterior-f-on.png` — `33bd17467a8a6320a47b908bd6e1e3c2eb7c21fb295392e4176e421183282e63` | **UNVERIFIED toàn view:** thấy vách loang, xà/mái tối, cột và đế loe, chum/gáo và một phần chõng/hiên. Nhà/mái và đáy chum bị crop; **không đủ junction cây/vật phụ với nhà**. Cửa gỗ còn đóng, hoàn toàn không thấy sàn/tường/bàn thờ bên trong. Không xác nhận cây xuyên hay nội thất đã đọc được. |

**Thiếu bằng chứng và giao owner:** H1 thiếu toàn thể nhà–chuối–ụ rơm–cây phải cùng góc lệch parallax; H2 thiếu cận tiếp giáp lá/tán/rơm–vách/mái (05 cung cấp ảnh,03 đối chiếu các object/toạ độ mục3). H3 chưa có cặp cùng vị trí/hướng F-off/F-on trong/qua cửa gỗ mở và chưa thấy niche (05; nếu xác nhận lỗi thì03/04/02 định vị nguồn theo mục4). H4 chỉ thấy một đế cột tựa hiên; đáy chum, chân chõng và neo vải chưa đủ (05 ảnh bổ sung,03 owner hình học). Không dùng một chi tiết nhìn ổn để đánh dấu cả H4 đạt.

**Severity/kết luận:** Không có P0/P1 mới được xác nhận từ vùng ảnh nhìn được. Thiếu subject/góc là khoảng trống bằng chứng, không phải chứng minh không có lỗi và không tự gán severity cho một mesh chưa thấy. Phản hồi cây/vật phụ–nhà và nội thất tối vẫn **OPEN / NEEDS_FIX**, P1 torch-contact/visual Gate2 vẫn mở cho04/03/02 theo nguyên nhân. Chưa có baseline ảnh tương ứng nên **REGRESSION_UNDETERMINED**. Các nhãn PASS_OBSERVED_VIEW chỉ áp cho đúng view đủ subject, không CLEARED toàn nhà/toàn game và không chữ ký Gate.07 đã hoàn tất lượt image review được cấp; **FORMAL STOP — chỉ chờ ảnh/giao việc tiếp theo, không tự chạy nguồn hoặc capture.**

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

## 8. Bổ sung 07 — HOUSE-NATIVE-ROUTE01 / Freeze12 (03/12/2026)

07 đã mở trực tiếp đủ **7 PNG gameplay** trong `docs/qa/ma-giau-lac/mgl-house-native-route01/attempt-01/capture/images/` bằng `view_image`; không dùng nhận xét00/05 thay việc xem ảnh. Đã đọc `report.md`, `self-review-05.md` và biên bản Root `docs/coordination/visual-review/mgl-house-native-route01/03-root-image-review.md`. Chỉ append đúng báo cáo này, giữ toàn prefix16054bytes SHA `b201e4b11ca60e0d17821054836b45025b460855e9c15e2b9d680feb4a310057`; không sửa/khởi chạy source, browser, tests, geometry probe hoặc gửi ảnh Claude.

**Binding:** bảy ảnh chụp ngày02/12/2026 lúc07:33:08–07:33:36Z thuộc Freeze12 SHA `2bd5cf4734cf05730ac7f9736f322dcd7e5b6a1914fa3669520c6780e396d85b`; manifest/capture copy khớp. `capture/result.json` SHA `80554a1ebde248a65f7901a45fcb72fefff947756c2866064c781d6d1582dc7f`, `capture/images.json` SHA `c2369751278d711756adc8289e9008741381febdc0948ef3d436f74bfd5fec41`;07 đã đối chiếu bytes/hash của cả7PNG. Native10 và capture Exit0, guard54/41 trong cửa sổ capture là bằng chứng05 đã bàn giao, không phải07 chạy lại và không thay review thị giác.

**Current-source khác frozen-source có ủy quyền:**06 đang được limited thaw đúng `audio/opening.ts` và `audio/opening.test.ts`.07 chỉ kiểm **52 metadata được bảo vệ + inventory41**, không tuyên bố54/54current còn nguyên Freeze12. Guard trước mở ảnh lúc2026-12-03T04:36:15Z sạch52/41; đã thấy delta hợp lệ ở `opening.test.ts`. Guard sau mở ảnh/trước append lúc2026-12-03T04:39:18.453785+00:00 cũng sạch52/41. Ảnh vẫn chỉ bind Freeze12, không được chuyển sang bản audio tiếp theo.

| View / SHA256 | Quan sát độc lập07 và kết luận phạm vi |
| --- | --- |
| `B1-parallax-lane.png` — `e55506ff99d5d9c17ecc0c479bd597e03fe38bef46f39ffda19d811d4c546e35` | **UNVERIFIED:** cột/vách gần chiếm gần trọn khung; chỉ thấy một phần xà/rìa mái phía trên, không đủ cây/chuối/rơm. Không dùng góc này làm vế đối chiếu parallax cùng tiếp giáp. |
| `B2-parallax-yard.png` — `8fac97a3379bcd74e25a41d803d3be75d288606d1e89289a57a4f21e9fb9ec91` | **UNVERIFIED cho toàn tiếp giáp:** mép nhà/cột bên trái và ụ rơm hình nón bên phải có dải khoảng trống nhìn được; ụ rơm không đọc thành phần vách ở góc này. Tán tròn/lá phía sau còn chồng hình chiếu và bị rơm che một phần, B1 không thấy cùng vùng: chưa phân xử cây/chuối–mái thật sự tách hay xuyên. Không đo gap bằng pixels. |
| `H4L-base-jar.png` — `fbb5d65ab7bb8ed8863cd35fa589eb9531b5658ed3227ba1c1d168c7c7abf6b2` | **PASS_OBSERVED_VIEW:** thấy đáy chum, đế loe cột và hiên liên tục; vùng tựa đang thấy không có khe nổi/chìm lớn hiển nhiên. Vệt nhánh tối sau chum trên vách chưa phân biệt bóng/chi tiết/mesh từ một ảnh; không tự gán cây xuyên. Mặt khuất và sai số tiếp xúc0,01m chưa đo. |
| `H4R-base-cot.png` — `b0aa5ab79a93a2db89bd0d3f967b98e3d26987fed9928de58215833a4c1cde0f` | **PASS_OBSERVED_VIEW:** đế cột, hiên và các chân chõng nhìn thấy có điểm tựa hợp lý; bóng đen không tự là khoảng nổi. Không thấy giao xuyên rõ ở phần ảnh này; không chứng nhận mọi chân/mặt khuất, neo vải hoặc collider. |
| `E0-door-open-before-entry.png` — `7304dc91240d556be76de63a0d483c6ab75469c8045c7356921f08b706fac96d` | **PASS_OBSERVED_VIEW:** hai phía khung cửa còn gần camera, qua lối mở thấy mái trong, vách sau và bàn thờ ở xa. Đây là mốc ngoài cửa, tự nó chưa chứng minh đã vào phòng hoặc đo góc cửa/thông thủy. |
| `I0-interior-f-off.png` — `a5714f1b882774be99980b49069260938f7755e42cada5d75c60632957463904` | **UNVERIFIED cho readability toàn phần:** phòng bao quanh, góc tường phải/trần và bàn thờ lớn hơn E0 hỗ trợ entry. Đọc được sàn tiền cảnh trái, vách và hình bàn thờ; dải ngang dưới bàn thờ và sàn phải gần đen làm mất chi tiết lối đi ở đó. Không phải toàn frame đen và chưa là phép kiểm đủ ánh sáng của các vùng này. |
| `I1-interior-f-on.png` — `5bea6657b451ff2d3fc2ce613813997c0ca5760e806db79e71c863e402fa939a` | **UNVERIFIED cho readability toàn phần:** hotspot sáng nằm trên vách sau bên phải bàn thờ; vệt mốc, mép bàn và bậc sáng sepia/viền đen đọc được. Dải sàn dưới bàn thờ/phải vẫn tối nhưng chưa có beam chiếu trực tiếp xuống đó. Chưa đủ căn cứ gán lỗi material/shadow/post hoặc yêu cầu tăng ambient/exposure. |

**Entry và F-pair:** E0→I0/I1 cùng ledger native hành trìnhA hỗ trợ **ENTRY_VISUALLY_OBSERVED**: khung cửa không còn bao phía trước, góc tường/trần trong phòng được nhìn từ vị trí lệch trục cửa. Đây là kết luận ngữ cảnh ảnh; không XYZ/6DoF, quãng đường đo thật từ W/D-duration, hoặc suy từ save cửa mở. I0/I1 cùng commanded location/heading và không thêm input di chuyển/chuột giữa cặp theo ledger, nhưng easing/flicker chưa cô lập. Không gán mọi khác biệt choF hoặc dùng cặp này như photometry; **ISOLATED_F_EFFECT_UNVERIFIED**.

**Phần đã bổ sung và phần còn mở:** H4 đã có bằng chứng tốt hơn về chân đế/chum/chõng ở phần nhìn được; vẫn chưa toàn mặt khuất/neo vải hay đo hình học. H1/H2 còn thiếu hai góc đủ rộng cùng thấy cây/chuối–rìa mái/vách để phân biệt silhouette bằng parallax. H3 đã có entry và thấy nội thất, nhưng phản hồi sàn tối chưa đóng: cần góc đèn thực rọi xuống dải sàn dưới/phải bàn thờ trước khi quy nguyên nhân hay sửa sáng.05/Root định nghĩa phần ảnh bổ sung theo PRE riêng;03 nhận hình học/tiếp giáp,04 nhận rig/beam và02 nhận pipeline/state khi có lỗi cụ thể được định vị.07 không tự capture/đo/sửa.

**Severity và kết luận:** Không xác nhận P0/P1 mới từ bảy vùng ảnh. Chưa đủ góc không có nghĩa không có lỗi; vùng ngoài beam tối phù hợp art direction cũng không tự bác phản hồi người dùng. **HOUSE_JUNCTION_UNVERIFIED / INTERIOR_READABILITY_OPEN / NEEDS_FIX**, knownP1 torch/contact0,325m và các Gate tiếp tụcOPEN; không whole-scene VIS PASS hoặc CLEARED. Thiếu baseline cùng vantage nên **REGRESSION_UNDETERMINED**. **FORMAL STOP — hoàn tất đúng lượt review07 được giao, chờ ảnh/nhiệm vụ tiếp theo.**

## 9. Bổ sung 07 — ảnh sàn/tiếp giáp còn thiếu, Freeze14 (03/12/2026)

**NEEDS_FIX / HOUSE_JUNCTION_UNVERIFIED / FAR_FLOOR_READABILITY_OPEN.**07 đã tự mở đủ5originalPNG bằng `view_image`: O1a2 giữ lại và4frame mới, không chỉ chép nhận xét00/05. Đã đọc proposal SHA `c14435182a55985772523f0622b35ea41b8001568c7c0f7431b1ed569a1b337a` cùng notes SHA `7b6e79c3633edcdb82e01113d3000dbd36ed5f4670389bde85180d08b04e6116`. Đây là đọc ảnh/source tĩnh và append báo cáo; không browser mới, CPU/geometry/ray/point-in-solid probe, factory/test/inference, thay source/ánh sáng hoặc gửi ảnh Claude.

### 9.1. Provenance và source guard

Canonical vẫn `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Freeze14 manifest `docs/coordination/narrative-campaign/mgl-opening-player-p02/source-freeze-14-manifest.json` SHA `243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58`. Guard độc lập07 trước xem09:10:12Z và sau xem/source09:13:25Z đều **54metadata SHA256+mtime_ns+size khớp, inventory41 nguyên**. Icon supplement riêng `public/ma-giau-lac-icon.svg` SHA `6122d56ae2cf75218c90ad8c497f559588262b602d4503a9a314ae803d9bc64d`,454bytes,mtime_ns1796032192807596631 khớp, regular/canonical/non-symlink; không gộp icon thành file thứ55 hoặc GETicon. Guard ngay trước append: 2026-12-03T09:15:51.099009+00:00 cũng54/41/icon sạch. Prefix22941bytes trước append SHA `7961de51c81fb097a979fd27767502b28eea9324e1c5179cd0940ed8c7cbb1c5` được giữ nguyên.

Bốn ảnh mới ở `/tmp/mgl-house-remaining-fixed01/capture/images/`, ghi09:05:10–09:05:24Z. Raw `capture/result.json` SHA `ff65955b7d330a9cbab75e9b2280b11f629e62d41dd556497c2e11a620aec616`: planned4/diagnostic0,faults[], khép hai route; Root/05 đã báo runExit0/browserclosed.07 không chạy lại Native14 hoặc capture. O1a2 nằm ở `/tmp/mgl-house-feedback-closeup02-successor/capture/images/O1-attempt2.png`,08:42:40Z, thuộc cùng Freeze14; giữ provenance successor `UNVERIFIED_STOP` do review timeout, không biến lượt cũ thành success. Lỗi Native13 trước đó và phạm vi native còn thiếu không bị review ảnh này đóng.

### 9.2. Năm ảnh đã mở và exact subject

| Original / SHA256 | Quan sát độc lập07 |
| --- | --- |
| `O1-attempt2.png` — `a339fc105d6e16a8a44619fcb785b56c5922dc2adff55fa0ab18397a19edcf1f` | Nhận ra mái/xà và cột nhà trái, ụ rơm hình nón phải, tán/lá oval sau rơm. Khoảng tách rơm–mép nhà thấy một phần; thân cây và vùng sâu sau rơm chìm tối. **UNVERIFIED** cho toàn tiếp giáp. |
| `O2-fixed.png` — `a48f47a24ea09d269c8812ae608ae7ac3315542d9e2077b328c7671a876f0c7a` | Nhận ra lại cùng fascia/xà/cột, ụ rơm và cụm lá; có thêm ngữ cảnh đế cột/chõng trái. Rơm vẫn không nhập thành vách ở phần sáng; thân/depth sau cụm lá chưa đọc rõ. Cặp O1a2/O2 cải thiện nhận dạng cùng khu nhưng chưa phân xử toàn bộ cây/chuối–mái: **HOUSE_JUNCTION_UNVERIFIED**. Không suy geometry-clearance từ silhouette. |
| `P-floor-fixed.png` — `ae9e82c5d20cfdc6323d22700850075bbabd22dcc5016a46e3f7aebc23f0e581` | **FLOOR_PATCH_OBSERVED:** hotspot nằm trên mặt sàn tiền/trung cảnh, có chân bàn thờ, chân vách và góc phòng làm ngữ cảnh; không còn chỉ một vòng sáng trên vách. Dải ngang sát dưới bàn thờ và phần sàn xa phải vẫn gần đen; patch sáng chưa đại diện cho hai vùng đó. |
| `I0-floor-off.png` — `20e301f543791b5e04418cc9ae136678e1d4b42790666d0ea6b1d61ca9d7f201` | Cùng bố cục nhận dạng được: sàn trái còn đọc được, bàn thờ/vách/chân bàn hiện, vòng hotspot tiền cảnh không còn. Dải dưới bàn thờ và sàn phải xa tiếp tục mất chi tiết. Đây là expected F-off theo ledger; không đo private torch state hoặc luma. |
| `I1-floor-on.png` — `63c9815fe0d3b0ab035188adf6c82f793293c1b15898870a204c549ba8ebd5d2` | Hotspot sàn xuất hiện lại trên patch tương ứng preview; viền/bậc sepia rõ, tay/đèn còn thấy. **F-on/F-off patch effect quan sát được**, nhưng chưa isolated photometry: không exact6DoF/flicker freeze. Vùng dưới bàn thờ/phải xa vẫn đen nên readability toàn vùng **OPEN**. |

### 9.3. Source facts có dòng dẫn và ranh giới suy luận

Đã đọc thực tế mã nguồn, không thực thi module. `world/index.ts` SHA `a4709d668f2bb96313d8ecbcca61849a3ef7a2c636defe1fd730e4fd8960490d`, `flashlight/index.ts` SHA `4a0255876b5af6452734f7028ea177aad4a6782621e216e8abc03e72bc73a0a5`, `core/render-pipeline.ts` SHA `637b9a15c819c6cc306a6430d58b23cf34f59ff464db8151e1e4674081d9935c`, đều thuộc source guard trên.

- **Sàn và vật liệu:** `src/ma-giau-lac/world/index.ts:652–683` đặt house origin/rotation, floorTop0,2 và box nền `house-earthen-mound-plinth` dày0,5 dùng `concreteDark`. Material tại298 là màu0x5d5950 với texture bê tông mốc; tường tại297 dùng0x9b9487. `64–75` dùng toon ramp60/140/230, `199–202` giảm giá trị texture theo mold/wet/crack. Đây là các giá trị nguồn thật có thể làm nền tối hơn vách, không chứng minh dải pixel đen đã được map tới đúng mặt/UV/normal này. Không có phép đo point-in-solid hoặc khẳng định camera/lens nằm trong nền.
- **Bóng và đèn:** helper `world/index.ts:244–250` đặt castShadow/receiveShadow cho mesh; moon có shadow ở365–375. Altar đặt ở740–760, shelf/chân đều là mesh; candle glow826–830 là PointLight8,5/range2,8/decay2 ở altar-local(0,1,38,0,12), interior glow852–856 là7,5/range8,5/decay2 ở house-local(0,2,35,0,2). Các constructor hai PointLight này không có dòng bật castShadow tại đây. Không được quy dải đen thành bóng của riêng hai đèn đó từ source hoặc tự tuyên emitter bị mesh bao. Intensity còn flicker tại1306–1312; giá trị dương/range không bảo đảm sàn vượt ngưỡng hậu kỳ.
- **Spot thật khác dust cone:** `flashlight/index.ts:7–11,210–242` đặt group lệch camera(0,285;−0,235;−0,53), lens z−0,186; SpotLight range24,angle0,27rad,penumbra0,42,decay2,1, target lens-local z−8 và shadow bật. `476–481` còn gọi contactPose và intensity420×power. Aim offset/input duration không đo điểm chạm thực trên sàn xa. `403–428` cùng484–487 cắt/scale chiều dài dust mesh, không đặt lại `light.distance`; không dùng chiều dài bụi hoặc13sample rays như bằng chứng SpotLight thực đã kiểm vùng tối.
- **Cơ chế mất chi tiết cụ thể trong pipeline:** `core/render-pipeline.ts:195–220` nén/mix màu, vignette, rồi lượng tử gradedLuma: dưới0,009 giữ celLuma0,0012; các ngưỡng tiếp0,075/0,27 ra0,16/0,48; edge còn trộn về đen. Vì vậy nhiều mức sáng thấp khác nhau có thể cùng nhập một bậc gần đen. Đây là cơ chế có thật, kết hợp floor material/ánh sáng hữu hạn có khả năng góp phần vào vùng tối; **chưa đo gradedLuma/beauty/shadow hoặc nhận dạng face tại dải đen nên chưa xác nhận đây là root cause của dải ấy**.

**Kết luận nguyên nhân:** patch sàn thực đã phản hồi đèn, nên không còn chỉ nói “beam chưa hề chạm sàn”, cũng không thể gán toàn sàn hỏng/unlit. Chưa có bằng chứng spot core thực rọi đúng dải dưới bàn thờ/phải xa mà dải đó vẫn không đáp ứng. Từ ảnh+source tĩnh này chưa phân biệt được phân bố cone/góc tới/che khuất, texture tối, shadow hoặc ngưỡng hậu kỳ ở đúng pixel. Không gọi một giả thuyết là cause confirmed, không tăng ambient/exposure, hạ bậc cel, xóa cây hay đổi bias để chữa khi chưa định vị.

### 9.4. Hai aim subject tiếp theo — chỉ phác thảo, chưa thực thi

1. **T-A — sàn giữa hai chân trước bàn thờ:** yêu cầu thấy actual hotspot ngay trên dải đang đen, đồng thời giữ hai chân và chân vách để nhận dạng. Phải phân biệt phần dưới mặt bàn có thể bị che với sàn ngay phía trước; ảnh F-off/F-on chỉ xét patch thực thấy.03 author hóa vị trí/khả năng nhìn,04 xác nhận beam/rig và02 theo dõi pipeline nếu patch không đáp ứng. Không đặt numeric mouse offset/XYZ hoặc claim sẽ tới được từ các duration cũ.
2. **T-B — sàn xa bên phải bàn thờ, sát góc chân vách:** khung giữ chân vách phải, mép bàn thờ và hotspot thực trên floorplane để tách khỏi ánh sáng trên vách. Không chỉ rọi lại patch tiền cảnh đã đạt; chưa có quyền di chuyển/capture, dùng ray/đo luma hay sửa ánh sáng. Root/05 chỉ triển khai sau exactmethodPRE và GO riêng.

Không xác nhận P0/P1 mới từ phần ảnh/source này: không phải màn hình đen toàn frame; chưa có proof mới về xuyên mesh, mắc lối hoặc rig xuyên cửa. Không hạ các phản hồi còn mở xuống P2 để cho qua. KnownP1 torch/contact0,325m, whole-house visual và các Gate vẫn **OPEN**; thiếu baseline tương ứng nên **REGRESSION_UNDETERMINED**. **FORMAL STOP — chỉ hoàn tất image+static spatial follow-up07, không job browser/CPU/capture/sourcewrite tiếp theo.**

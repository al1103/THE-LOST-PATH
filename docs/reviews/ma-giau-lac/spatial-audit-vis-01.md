# Kiểm toán không gian độc lập — MGL-VIS-01 B2–B7

## Kết luận hiện hành sau B7 — 2026-11-30

**`CLEARED` đối với hình học/tiếp xúc/vật liệu dữ liệu B2–B7, thay đổi nến B7 và hồi quy cửa đã kiểm trực tiếp. Không phát hiện P0/P1 mới trong phạm vi đó. Ghi nhận một P2 về giới hạn bằng chứng của năm route guard; không xác nhận cả năm guard là lối đi trống của toàn scene.**

Người kiểm toán: **07**. Chỉ ghi báo cáo này; không sửa runtime/tests/config. Đã đọc fresh source, lease và pre17 (`17-b7-pre-review-v2.md` + prompt) sau khi Root thông báo 03 dừng ghi. Không xem/gửi ảnh Claude, không mở Chrome; review ảnh on/off thuộc Root. **Không visual PASS, không ký Gate 2/3, không kết luận toàn hành trình/AI ma/E2E/offline Windows.**

Bản B7 được kiểm tại `2026-11-30T08:13:10.018Z`; hồi quy B2–B5/cửa tại `2026-11-30T08:14:11.343Z`. World SHA trước/sau **`0bc7052fd423ed4dc22d6ec750c86d172a1080fa2e162bf31e5b87484379c561`**; test world SHA **`14ac7850a3d417c7f991d45f7664ec9ff49ac84632b4e76f7e5381cbd016f233`**. Narrative/contracts đang được owner02 chuẩn bị song song: lệnh full-project dưới đây là kết quả thực tại thời điểm chạy, không coi là global SOURCE FREEZE cuối.

| Nguồn hồi quy mới | SHA256 trước/sau |
| --- | --- |
| `src/ma-giau-lac/world/index.ts` | `0bc7052fd423ed4dc22d6ec750c86d172a1080fa2e162bf31e5b87484379c561` |
| `src/ma-giau-lac/world/doors.ts` | `9053af3bedc7b6d7b0b04140619ba84e31ed1b4e26bdf73e25b44c5df784de32` |
| `src/ma-giau-lac/core/player.ts` | `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9` |

### B7 — SAT độc lập, clearances và hàng xóm

Script `/tmp/mgl07-b7-independent.mjs` được 07 viết mới, không chạy hoặc sao chép thuật toán probe owner. Tự dựng SAT **13 trục** (ba trục box, pháp tuyến tam giác, chín tích chéo cạnh tam giác với trục box), chuyển từng tam giác mesh sang frame của từng cấu kiện. Thư viện `Box3.intersectsTriangle` chỉ được dùng làm oracle đối chiếu sau kết quả SAT tự viết; **0 bất đồng** ở cả hai snapshot.

- Kiểm **21 box** cấu kiện gồm mọi tường, hai tấm mái, nóc, toàn bộ rui và các đà/mép mái phù hợp tên cấu trúc; **13.944 phép tam giác↔box mỗi snapshot**.
- Trên snapshot trước B7 `9881c66c447d16f5ee0e41bccbcde32dfeeb48ad159e00e2b7bfa12f018c4a19`, thuật toán tái hiện giao cắt của **cả ba cụm** với nhà; không phải phép kiểm rỗng luôn trả đạt.
- Bản B7 có **0 triangle hit**. Ngoài SAT, bounds đỉnh thật của **toàn bộ** cây/rơm và **toàn bộ** nhà trong house-local cách nhau theo X dương. Phép envelope này còn bao phủ cấu kiện không phải BoxGeometry, kể cả rui gãy/chi tiết mái, không chỉ 21 box SAT.

| Cụm | Pose world mới | Gap tới envelope phải toàn nhà | SAT hit / neighbor overlap / moved-object route hits |
| --- | --- | --- | --- |
| `banana-by-house` | `(10.3, -0.065, -9.5)` | 0.831694988 m | 0 / 0 / 0 |
| `yard-old-haystack` | `(9.4, -0.065, -5.4)` | 0.383730255 m | 0 / 0 / 0 |
| `lane-right-fruit-tree` | `(10.5, -0.065, -12.3)` | 0.808596489 m | 0 / 0 / 0 |

Cả ba gap ≥ **.25 m**. Neighbor set gồm hai cụm vừa dời còn lại, `pond-banyan-silhouette`, `lane-left-fruit-tree`, `distant-bamboo-shadow`, `banana-by-pond`, `route-marker-well`, `broken-wooden-cart`, `pond-side-verge` và cả ba `distant-village-hut-*`: **0 AABB overlap** theo đỉnh hình học world thật.

Năm route guard rộng tối thiểu **.90 m** đều không giao **ba cụm B7**: world `spawn-to-turn` x[-.45,.45]/z[-4,4.4]; `front-house-turn` x[-.45,4.25]/z[-3.85,-2.95]; house-local `through-house` x[-.45,.45]/z[-2.6,3.5]; world left bypass x[-1.55,-.65]/z[-13,-3.6]; right bypass x[.95,1.85]/z[-13,-3.6]. **Giới hạn:** xem P2 bên dưới; không suy ra toàn scene trong mỗi hộp đều trống.

### B7 — Nến và nguồn sáng cục bộ

Hai flame thật `house-altar-candle-flame-±0.5` có radius **.034**, height **.09**, altar-local center **(±.5,1.355,-.04)**, đáy **1.31**, đỉnh **1.40**; đáy trùng đúng top nến, cùng XZ. Đây là số mới thay cho flame top **1.37** trong bằng chứng B4 lịch sử bên dưới.

- Một material mới dùng chung **chỉ hai flame**, opaque/opacity1, emissive **0xff8a24/intensity2.4**, không đổ bóng và không outline; ba oil-lantern flame vẫn dùng material riêng emissive **1.55**.
- Existing `house-altar-candle-glow`: intensity/base **8.5**, distance **2.8**, decay **2**, altar-local **(0,1.38,.12)**. Cả **6 PointLight** giữ inventory; các đèn khác (kể cả hemisphere, moon, porch/interior) không đổi thuộc tính.
- Chín mốc thời gian độc lập kiểm flicker đúng `8.5 + sin(6.3t+2.6)×.45 + sin(13.7t+2.6×1.7)×.22`; so với bản trước chỉ đổi base **+4.9**, giữ biên độ tổng **.67** và pha/tần số.
- Dispose scene B7 hai lần: **255 geometry, 41 material, 23 texture** đều phát sự kiện dispose đúng một lần; material altar mới được dispose đúng một lần, các collection world rỗng. Số material scene tăng đúng **40→41** so với B6, không tăng PointLight.

### Kiểm diff thực và hồi quy B2–B6/cửa

Đối chiếu hai scene live trước/sau B7 theo inventory object/traversal/type, local/world matrix, byte geometry attributes/index, material/map/gradient bytes, spawn, target labels/IDs/actions/positions/reach, inventory occluder và collider:

- Geometry đổi **chỉ hai flame**; material/map thay **chỉ hai flame**; local/world matrix đổi **chỉ ba cụm B7 + descendants, hai flame và existing altar glow**.
- Collider count giữ nguyên; **3 collider** di chuyển đúng theo primitive mới của cây/rơm, không có collider lạ đổi. Occluder inventory và target/spawn không đổi.
- Concrete/map data B6 ngoài altar flame **trùng byte** với snapshot B6; phép kiểm B6 lịch sử tiếp tục áp dụng cho dữ liệu không đổi. Fingerprint “mọi geometry y nguyên” của B6 lịch sử được hiểu riêng ở giai đoạn B6; B7 có hai flame/ba cụm được duyệt đổi như trên.
- Rerun độc lập **297/297** kiểm B2–B5, altar support, doors và dispose trên hash B7: **Exit 0, 0 fail, sourceStable=true**. Gồm W approach → note **1.931358 m**, gate **1.386542 m**, wheel/support **.055 m**, B3 roof/footings, B4 contact, B5 rotated bounds/colliders; cửa 0°/18°/90°, ray qua khe/ray ván và PlayerController đi qua cửa mở vẫn đạt. `doors.ts` giữ SHA cũ.

### P2-ROUTE-EVIDENCE — Route guard không phải chứng nhận toàn tuyến

Phép bổ sung `/tmp/mgl07-b7-route-investigation.mjs` (Exit 0) mở hết cửa và đối chiếu **tất cả** collider, không chỉ ba cụm vừa dời:

- `front-house-turn` còn giao hàng rào phải: collider post/slat/rail tại world **x≈1.55…1.69**, **z≈−3.60…−3.02**. Ví dụ `bamboo-fence-rail-1-0` x[1.58,1.66], z[−3.60,−1.95] cắt guard z[−3.85,−2.95].
- `right-marker-bypass` còn giao `house-front-wall-left` x[.374279,3.212637], z[−5.408516,−5.151084] và `house-back-wall` x[.104370,7.581160], z[−12.009404,−11.750525].
- Chuyển world AABB của cánh cửa nghiêng trở lại house-local tạo overlap bảo thủ ở mép `through-house`; đây không tự chứng minh lối cửa hỏng vì actual PlayerController vẫn đi qua và hình học local thông **.99 m**.

Các cấu kiện này **không đổi giữa trước/sau B7**. Do vậy không xếp đây là lỗi mới do B7 và không chặn kết luận sửa penetration B7; tuy nhiên test hiện tại chỉ bảo vệ khỏi **new mover overlap**. **Sửa tối thiểu giao03/05 khi chứng minh full route/Gate:** gọi đúng đây là exclusion guard của ba cụm; hoặc đặt các corridor/đường nối hợp lệ thực tế rồi kiểm toàn collider/PlayerController trên đường đó. Không dùng “5 corridor ≥.90” để tuyên bố full-route PASS trước khi có phép kiểm tương ứng. Chưa sửa source/test ngoài lease07.

### Lệnh thực tế và raw evidence của B7

| Lệnh | Kết quả |
| --- | --- |
| `node /tmp/mgl07-b7-independent.mjs` | Exit 0; **55/55 checks** |
| `node /tmp/mgl07-b7-regression.mjs` | Exit 0; **297/297 checks** |
| `node /tmp/mgl07-b7-route-investigation.mjs` | Exit 0; phát hiện giới hạn route guard như trên |
| `npm run typecheck` | Exit 0 |
| `npm test` | Exit 0; **62/62 tests**, **7/7 files**, start **15:14:11 giờ Việt Nam** |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 |
| `npm run test:e2e` | 07 không chạy ở lượt B7; cần global freeze/QA05 sau các owner song song hoàn tất |

Raw evidence: `/tmp/mgl07-b7-independent-result.json`, `/tmp/mgl07-b7-regression-result.json`, `/tmp/mgl07-b7-regression.log`; scripts cùng tiền tố ở `/tmp`. Root có thể lưu vào hồ sơ điều phối theo lease. Bản báo cáo đã đối chiếu hash source trước/sau; mọi kết luận vẫn giới hạn như trên.

---

## Hồ sơ lịch sử B2–B6 trước B7

Phần dưới giữ số liệu và hash của lượt B6 đã kiểm; đọc cùng phần hiện hành phía trên. Những giá trị B7 được duyệt đổi (flame top, material count, cây/rơm và light cục bộ) được thay bằng số mới ở trên. Kết luận “không P2 mới” dưới đây chỉ thuộc lượt B2–B6 trước khi phát hiện giới hạn route guard ở lượt B7.

### Bản lưu kiểm toán B2–B6

- Người kiểm toán: **07 — Spatial Geometry & Fairness Auditor**.
- Ngày: **2026-11-30**; chạy cuối lúc `2026-11-30T07:41:41.464Z` (B2–B5/cửa) và `2026-11-30T07:42:30.844Z` (B6).
- Quyền ghi duy nhất trong lượt: báo cáo này; không sửa source, tests, config, hình ảnh hoặc hồ sơ Agent khác.
- **Kết luận: `CLEARED` cho kiểm toán định lượng B2–B6 và hồi quy cửa trong phạm vi dưới đây. Không phát hiện P0/P1 hoặc P2 mới trong phạm vi đã đo.**
- **Không ký Gate 2/3, không kết luận visual PASS.** Đồ thị/luật AI ma, toàn hành trình các dấu mốc, E2E, forced-offline đóng gói và viewmodel vẫn phải qua chủ sở hữu/QA/Gate riêng. Root tự xem ảnh gameplay; 07 không mở Chrome và không gửi ảnh Claude.

## Nguồn áp dụng và phương pháp

Root thông báo freeze **world/core** trước khi đo; flashlight vẫn có thể được 04 tinh chỉnh nên đây không phải freeze E2E toàn runtime. Hash world trước/sau khớp bản Root chốt. Hash test world: `5e249a29aad599507029934122a164a5562818ba68bb12e5e62b8b508afad5e7`.

| Tệp | SHA256 trước và sau phép đo |
| --- | --- |
| `src/ma-giau-lac/world/index.ts` | `9881c66c447d16f5ee0e41bccbcde32dfeeb48ad159e00e2b7bfa12f018c4a19` |
| `src/ma-giau-lac/world/doors.ts` | `9053af3bedc7b6d7b0b04140619ba84e31ed1b4e26bdf73e25b44c5df784de32` |
| `src/ma-giau-lac/core/player.ts` | `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9` |

Không dựa vào các assertion của `world.test.ts` để tự kết luận: script tạm import trực tiếp snapshot TypeScript qua Node 26.13.1 và Three.js 0.187.0 của project. Đỉnh `BufferGeometry` được nhân `matrixWorld` thật, sau đó đổi về world/house/altar-local tùy mặt đỡ. Đo collider từ chính `world.colliders`; gọi `PlayerController`/`advancePlayer`; raycast vào chính `world.occluders`; theo dõi sự kiện `dispose`. Không dùng renderer riêng, mock Three hay hình dựng thay gameplay.

- `node /tmp/mgl-spatial-vis-01.mjs`: **Exit 0**, **297 phép kiểm**, **0 fail**, `sourceStable=true`.
- `node /tmp/mgl-b6-actual.mjs`: **Exit 0**, **31 phép kiểm**, **0 fail**, `sourceStable=true`.
- Raw evidence tạm: `/tmp/mgl-spatial-vis-01-result.json`, `/tmp/mgl-spatial-vis-01-final.log`, `/tmp/mgl-b6-actual-result.json`, `/tmp/mgl-b2-clearance-actual.json`. Script/evidence ở `/tmp`; các số đo và hash trọng yếu được lưu bền trong báo cáo này. Root có thể sao chép raw evidence vào lease điều phối.

## B2 — Xe kéo và lối tiếp cận cổng

| Phép đo trực tiếp | Kết quả | Chuẩn |
| --- | --- | --- |
| Giữ W từ spawn `(0,1.6,4.4)` trong 2.5 s | `(0,1.6,-0.1)` | Đi thẳng không bị xe chặn |
| Từ điểm đó tới vị trí target giấy thật | **1.931358 m** | ≤2.2 m |
| Từ điểm đó tới target cổng | **1.386542 m** | ≤2.45 m |
| Lối bảo thủ giữa AABB collider xe và AABB trụ phải đã nghiêng | **1.715493 m** | ≥0.90 m |
| Dải tiếp cận trung tâm `x=[-.45,.45]`, `z=[-.1,4.4]` | Không collider chặn | ≥0.90 m |
| Bánh trái, bánh gãy và chân chống: đáy hình học sau transform | **y=0.055 m** cả ba | Mặt đường 0.055 ±0.01 m |
| Giấy, thúng và bó rơm: đáy trong cart-local | **y=0.5925 m** | Mặt ván ±0.01 m |

Phép đo bổ sung `node /tmp/mgl-b2-clearance-actual.mjs` (Exit 0) dùng trụ phải sau transform thật: `min.x=1.235507`; trừ `cartCollider.max.x=-.479986` được **1.715493 m**. Số **1.744986 m** trong raw 297-check là so với mép trụ danh nghĩa x=1.265; báo cáo dùng giá trị AABB bảo thủ hơn.

Xe vẫn chặn PlayerController đi xuyên thân. Collider xe bảo thủ có bounds `min=(-2.092516,.004997,-.381049)`, `max=(-.479986,1.085344,1.779150)`. MinY của AABB bảo thủ không phải độ cao bánh; đỉnh hình học bánh thật có minY=.055. Không nhầm sai khác hai phép đo thành lỗi chìm bánh.

## B3 — Nhà chính, nền, mái, hiên

- Pose giữ `(3.8,0,-7.7)`, nghiêng `(x=.012,z=-.026 rad)`; cửa/hình học được đo trong hệ nhà đã nghiêng.
- Nền house-local `x=[-3.93,3.93]`, `y=[-.30,.20]`, `z=[-4.43,2.63]`. Vách sau `z=[-4.31,-4.09]`; tường bên nối kín cả vách sau và mặt trước, overlap mỗi đầu **.11 m**. Ray từ hai góc sau bị chặn đúng tường bên.
- Mái vươn **.55 m** khỏi mặt ngoài tường trước/sau ở cả hai phía (chuẩn ≥.40). Đầu hai mái nằm trong thanh nóc; overlap nóc **.037803 m**. Mỗi đầu rui chịu lực ăn vào mái **.020000 m**; rui gãy trang trí không dùng làm mặt đỡ chịu lực.
- Cả 4 góc đáy móng nhà có worldY từ **-.433597 tới -.144557**, đáy móng hiên từ **-.403994 tới -.185872**, đều thấp hơn ground **-.065** sau tilt.
- Đế cột cắm hiên **.020 m**; thân cột ăn vào đế có chủ đích. Cả cột và đế không giao AABB với chõng/chum. Không coi kết cấu cắm vào đế là lỗi gap.

## Cửa — Hồi quy vật lý và che tia

| Trạng thái | Đo thật |
| --- | --- |
| Đóng | Nhà 0°, cổng đôi 0°; mesh leaf khớp AABB collider và cùng object trong occluders |
| Hé | Nhà −18°; mesh/collider/occluders vẫn đồng bộ; PlayerController bị chặn ở z=−4.57 |
| Mở | Nhà −90°, cổng +90°/−90°; mesh/collider/occluders đồng bộ; cửa nhà thông **.99 m** |

Player đứng x=3.8, z=−3.4 đi qua cửa mở tới z=−10.825; cửa đóng dừng z=−4.885. Cổng mở cho đi qua; cổng hé chặn thân người. Ray theo trục local qua khe tại x=.48 m đi qua cửa nhà hé thật; ray qua phần ván tại x=0 bị chặn; khi đóng, ray x=.48 cũng bị leaf chặn. `doors.ts` và `core/player.ts` không có diff trong lượt này. Các kiểm này là hồi quy cục bộ, không thay kiểm đồ thị ma hoặc E2E ưu tiên E/Q.

## B4 — Bàn thờ trong cùng hệ mặt đỡ

- Chân bàn nằm đúng floorTop house-local **.20 m**; mặt trên bàn altar-local **.95 m**; mặt dưới **.89 m**. Chân bàn chạm cả sàn và mặt dưới bàn.
- Holder y=.95→1.17; nến 1.17→1.31; lửa 1.31→1.37. Holder/nến/lửa cùng XZ với sai số ≤.005 m.
- Mâm, bát hương, tro, urn nằm, bệ bài vị, gương và hai chân đèn đều có đáy trên mặt bàn .95. Bài vị chôn vào bệ .005 m có chủ đích; fruit nằm trên mâm và nằm gọn trong footprint mâm.
- Gương vòm tựa khung; glyph là con của bài vị; cloth treo đúng mép bàn; shroud neo rail và không xuyên bài vị/gương. Từng cặp các props độc lập trên bàn không giao bounds.
- Sai lệch tiếp xúc lớn nhất ở các phép kiểm B4: **0.005000 m**, dưới .01 m.

## B5 — Ba nhà xa sau xoay thực

| Nhà | Pose world `(x,y,z)`; yaw | Bounds hình học world `min → max` |
| --- | --- | --- |
| 0 | `(9.8,-.065,-18.8)`; −.22 rad | `(7.301685,-.285,-20.888382) → (12.298315,3.875,-16.711618)` |
| 1 | `(-9.8,-.065,-21.1)`; 0 rad | `(-11.991046,-.285,-22.79) → (-7.608954,3.875,-19.41)` |
| 2 | `(11.4,-.065,-23.4)`; +.22 rad | `(8.901685,-.285,-25.488382) → (13.898315,3.875,-21.311618)` |

Mỗi nhà **23 mesh**, dùng chung geometry/material cho tường, mái và đế giữa ba nhà. Mỗi wall/foot/post/closed-door đều có AABB tính **sau** transform đúng với collider live và có object occluder thật. Không giao lane, nhà chính, nhà xa khác hoặc các cụm cây/chuối; khoảng tới mép lane nhỏ nhất **5.351685 m**; nhà 0↔2 có gap Z **.423236 m** ở bounds toàn nhà.

Móng worldY **−.285→−.065**, chân đế chạm móng. Hai mái box dốc có overhang trước/sau **.45 m**, tips nóc x=±.018540/y=3.857502 nằm trong ridge; overlap **.037080 m**. Rui ăn mái **.02 m**. Vật liệu tường/cột/mái thực là MeshToonMaterial có gradientMap 3 texel, NearestFilter; không map mud/daub/thatch trên ba nhà. Tên object cũ `hut` còn được giữ để tránh đổi hợp đồng tra cứu; không dùng tên đó làm tiêu chí chất liệu.

## B6 — Texture dữ liệu và bất biến hình học

Đọc trực tiếp bốn `DataTexture` thật trong hai world độc lập: dữ liệu trùng byte giữa hai lần tạo; RGBA alpha255; repeat(1,1); RepeatWrapping; hai hàng/cột mép đối diện trùng byte; hai nửa ngang/dọc khác nhau. Các kích thước nằm trong budget 256 cho tường, 128 cho cột. Độ lệch chuẩn đo từ trung bình RGB:

| Texture | Kích thước | Std RGB | Số pixel R khác giữa hai nửa ngang / dọc | Seam/seed/alpha/repeat |
| --- | --- | --- | --- | --- |
| `damp-moldy-concrete-wear` | 256×256 | 24.5694 | 32,059 / 31,455 | Đạt |
| `aged-moldy-concrete-wear` | 256×256 | 22.6066 | 32,102 / 32,127 | Đạt |
| `moss-stained-concrete-wear` | 128×128 | 28.1317 | 7,991 / 8,091 | Đạt |
| `concrete-column-weather-wear` | 128×128 | 29.6839 | 8,071 / 8,014 | Đạt |

Đối chiếu **495 object** live với snapshot B5 `5c0a28ac837e7b5571df09a03d6b44249da047851f6a7a3a147d4dbb42bbedfd`: toàn bộ tên/type/matrixWorld/visible, geometry attributes/index, colliders, occluder identities theo tên, target positions/actions/reach và spawn có cùng fingerprint SHA256 **`30043f09ed09725588f39bc3aa614ce69b3e268287074764445eb412e3bfa83e`**. B6 không đổi hình học hoặc hợp đồng tuyến/cửa. Đây là kiểm dữ liệu, không suy ra texture nhìn đẹp hoặc cel/ink đạt ảnh.

## Dispose, offline và lệnh kiểm tra

Gắn listener vào tài nguyên thật của scene rồi gọi dispose hai lần: **255 geometry**, **40 material**, **23 texture** được dispose đúng một lần; scene/colliders/occluders/targets rỗng. Đọc static module world/doors/player không thấy fetch, loader mạng, XMLHttpRequest/WebSocket hoặc URL http(s); forced-offline toàn runtime/Windows chưa nằm trong kiểm toán này.

| Lệnh đã chạy thực tế | Kết quả |
| --- | --- |
| `node /tmp/mgl-spatial-vis-01.mjs` | Exit 0; 297/297 phép kiểm |
| `node /tmp/mgl-b6-actual.mjs` | Exit 0; 31/31 phép kiểm |
| `node /tmp/mgl-b2-clearance-actual.mjs` | Exit 0; đo AABB trụ nghiêng và xe live |
| `npm run typecheck` | Exit 0 |
| `npm test` | Exit 0; **58/58 tests**, **6/6 files** |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 |
| `npm run test:e2e` | Chưa chạy bởi 07; chờ global SOURCE FREEZE và QA05 |

Không có đề xuất sửa source trong phạm vi kiểm toán này. Báo cáo không đóng các mục pending ngoài phạm vi và không thay chữ ký QA05/08 hoặc xác nhận hình ảnh của Root/người dùng.

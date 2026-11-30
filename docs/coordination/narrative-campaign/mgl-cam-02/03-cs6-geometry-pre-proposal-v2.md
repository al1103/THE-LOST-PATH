# MGL-CAM-02 / CS6 A–C — Proposal v2 cho thứ tự semantic và proof hình học

- **Ngày:** 2026-12-01.
- **Phạm vi được review:** quy trình READ-ONLY để mở lại kiểm tra CS6 sau Claude retry; chưa có geometry CS6 và chưa shot nào đạt.
- **Vai trò:** `01/09` xác nhận staging/nội dung hình ảnh; `00` điều phối thứ tự cross-lease; `02` sở hữu hợp đồng dùng chung; `03` sở hữu geometry; `07` kiểm toán hình học/fallback.
- **Không làm trong phần này:** không sửa `src/`, CAM-02 spec, contracts, UI, audio; không đặt tọa độ/camera pose, không thêm DoorId/checkpoint, không giả định vật thể tương đương.

## 1. Cơ sở và provenance

Đầu vào narrative là outline CAM-02 v2 recovered, SHA256 `D47FFBB819B004F15D0EC4E9C1A88191BECE8A16DB1142550B7879C80BA3141F`, được Claude PRE PASS theo biên bản `02-cutscene-outline-v2-recovered-pre-review.md`, SHA256 `43BB5A0D969A9B6D8167B66B6F91F45A9CB9EB9A4993AF21BF7E20A889BA1319`. Đặc tả cutscene hiện hành SHA256 `3F776C3ABBF96598E17564DC7DE4AD1C90ED8B7DD3A05C41499CBF1A5014944C`, §2.2 và §8.

Đọc và băm lại toàn bộ đầu vào cùng source trong hai lượt tại `2026-11-30T18:43:13.3883706Z` và `2026-11-30T18:43:15.6631416Z`. SHA256, kích thước và `LastWriteTimeUtc` trùng giữa hai lượt. Git HEAD tại snapshot `5bc01c0e6e49d690d430f85bc079d44f2b274e19`; `world/index.ts` thuộc commit này, `2026-12-01T00:13:41+07:00`, `fix(world): move village-well route marker out of the house side wall`. Đây là provenance source hiện hành cho proposal, không phải SOURCE FREEZE nghiệm thu.

| Tệp đã đọc | SHA256 | Bytes | LastWriteTimeUtc |
|---|---|---:|---|
| `src/ma-giau-lac/contracts.ts` | `E71EB993FBC1311E36945676A16BB67309FF9F925F6524442959ED64EF3DBAE3` | 4431 | `2026-11-30T13:41:52.2517981Z` |
| `src/ma-giau-lac/core/state.ts` | `E79EEE840A426D9C16C1D636DACB93031665EF73C694E41AEBE0BA924C9125CE` | 5082 | `2026-11-30T13:41:52.2543057Z` |
| `src/ma-giau-lac/core/progression.ts` | `6C406069216955B345BD812A189B8E7F20A090669D4971DF40A6E71CBA021F72` | 967 | `2026-11-30T13:41:52.2528030Z` |
| `src/ma-giau-lac/main.ts` | `F4CBC921385B1F3B1F236B65F48EF5196DDE0BE47559D4F8E483B7DE0355119D` | 21094 | `2026-11-30T17:05:24.0283394Z` |
| `src/ma-giau-lac/world/index.ts` | `BD74F8BACC2BDC7EFE623A42B297458E3025B4ADB1CA20907D6D5BF6E625514A` | 68663 | `2026-11-30T17:11:52.7321172Z` |
| `src/ma-giau-lac/world/world.test.ts` | `2DF9978C985B598E3A6CAE250B84F7AC89726C277C908FC00CCCCDCEB1620E53` | 48865 | `2026-11-30T16:01:43.2053813Z` |
| `src/ma-giau-lac/world/doors.ts` | `6D610D03F71467F7E2111A62BCED0A228A86998E235B7A1671C4AC645058FCB0` | 4925 | `2026-11-30T13:41:52.2573098Z` |
| `src/ma-giau-lac/flashlight/index.ts` | `64F18C037715D13896BDBCF419D55EA9EED11B64F3E3102027EDB7088B653BF4` | 19228 | `2026-11-30T13:41:52.2553137Z` |
| `docs/superpowers/specs/2026-11-30-ma-giau-lac-campaign.md` | `47CD76411E9C8F97FFCC5C195111EF025FDDB79CFE91415BAFBA5FC6A9B2FE40` | 34017 | `2026-11-30T13:41:52.2498186Z` |
| `docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md` | `3F776C3ABBF96598E17564DC7DE4AD1C90ED8B7DD3A05C41499CBF1A5014944C` | 23752 | `2026-11-30T17:04:46.3599237Z` |
| `docs/coordination/narrative-campaign/mgl-cam-02/outline-v2-recovered.md` | `D47FFBB819B004F15D0EC4E9C1A88191BECE8A16DB1142550B7879C80BA3141F` | 30033 | `2026-11-30T16:27:09.7400655Z` |
| `docs/coordination/narrative-campaign/mgl-cam-02/02-cutscene-outline-v2-recovered-pre-review.md` | `43BB5A0D969A9B6D8167B66B6F91F45A9CB9EB9A4993AF21BF7E20A889BA1319` | 5338 | `2026-11-30T16:56:45.2025725Z` |

The prior geometry PRE record for source `ca1dc58f...` is stale and must not support this review. Do not use its image, measurements, or hashes as evidence for current geometry.

## 2. Findings từ Claude retry đã xử lý trong proposal này

1. `01` và `09` phải xác nhận bằng văn bản semantic staging của A/B/C trước khi `03` dựng hoặc đặt bất kỳ geometry liên quan. Họ chốt ý nghĩa, thứ tự tiết lộ, vật thật phải hiện diện và quan hệ không gian cần truyền đạt; họ không duyệt tọa độ, camera solution hoặc kết quả ảnh. `03/07` không tự quyết định một vật khác có cùng ý nghĩa cốt truyện.
2. Trước mỗi lease geometry, `00` kiểm tra staging đã được `01/09` xác nhận và đối chiếu `contracts.ts`. Nếu dự kiến geometry cần DoorId, checkpoint, state key hoặc hợp đồng dùng chung mới, `00` giao `02` xác định consumer đầy đủ và chốt hợp đồng trước; sau đó `03` mới nhận lease geometry. `03` không mở rộng `contracts.ts` hoặc chọn checkpoint.
3. `07` chấm fallback theo các tiêu chí ở §4, không theo cảm giác “gần giống”: giữ cùng payload/role, bối cảnh vật thể và route, visibility/occlusion thật, trạng thái đèn hiện hữu, ranh giới tiết lộ và bằng chứng khoảng cách/hướng nhìn so với primary.
4. `contracts.ts` đã được đọc, băm và thêm vào manifest; hai mốc UTC tuyệt đối cùng mtime được ghi ở §1.

## 3. Trạng thái hình học hiện tại — A/B/C đều BLOCKED

| Cận | Vai trò semantic theo CAM-02 | Quan sát source hiện hành | Kết luận hiện tại |
|---|---|---|---|
| **A — chốt/cầu** | Cho thấy chốt/cầu bến ở trạng thái gameplay thực, không mutate khi trình bày. | Có cổng làng và latch của cổng; không có cầu/chốt bến cùng state, collider và occluder. | **BLOCKED.** Latch cổng làng không thay thế được chốt bến. |
| **B — dấu nước/cửa gian ngoài** | Liên hệ dấu nước trên nhà với cửa/gian ngoài nhà ao; không đọc hộ giấy hoặc nhìn xuyên vào gian trong. | Có house-front/porch/cửa và vật nước trong ao/chum; không có dấu nước riêng trên facade, và source không chứng minh shot/route hợp lệ cho “gian ngoài”. | **BLOCKED.** Mặt nước ao và nước trong chum không phải dấu nước trên nhà; không tự đồng nhất house-front với staging đã duyệt. |
| **C — đèn dầu/mép lối miếu** | Dẫn mắt từ đèn dầu thật tới mép đường/bờ miếu, mở câu hỏi chứ không làm radar. | Có đèn dầu ở nhà/marker/miếu bàn thờ nhưng không có geometry miếu hoặc mép path/bờ sang miếu. | **BLOCKED.** Route-marker lantern và bàn thờ không thay thế miếu/path. |

Không track nào có primary và fallback đã chứng minh. Object list, unit test hoặc ánh sáng cục bộ không chứng minh camera shot hợp lệ. Không dùng fallback chung cho A/B/C.

## 4. Tiêu chí đo một fallback cục bộ cùng vai trò — `07` xác nhận khi geometry tồn tại

Fallback chỉ được đề xuất sau khi `01/09` khóa semantic staging và `03` đã bàn giao vật thật, state/collider/occluder tương ứng. Với từng cận riêng, `07` so fallback với primary và xác nhận đủ tất cả:

1. **Giữ cùng nội dung cốt lõi:** A vẫn cho nhận ra chốt/cầu bến và trạng thái lối qua; B vẫn thể hiện dấu nước trên nhà cùng cửa/gian ngoài; C vẫn liên hệ đèn dầu thật với mép lối tới miếu. Không thay bằng một vật “cùng loại chung” ở nơi khác.
2. **Giữ cùng bối cảnh địa phương:** camera origin/target thuộc cùng cụm cảnh và cùng đoạn tuyến với primary; không đi xuyên opaque geometry, không cắt sang công trình/khu khác, không teleport player, không tạo đường nhìn xuyên vật cản. Ghi distance camera–target, hướng trục nhìn, góc khung nhìn và điểm nhìn tương đối với vật thể cho cả hai phương án; `07` đối chiếu các số đo với staging được `01/09` duyệt. Proposal không đặt ngưỡng hay tọa độ trước khi hình học thật tồn tại.
3. **Giữ cùng ranh giới tiết lộ:** fallback không lộ actor, nội thất, giấy hoặc route tương lai mà primary không lộ; không cấp thêm clue hoặc đổi thứ tự ba cận.
4. **Giữ cùng nguồn sáng thật:** dùng đèn dầu/ánh sáng sẵn có và trạng thái đèn pin thật. Ghi, kiểm và so trường hợp đèn pin tắt, pin yếu, beam lệch hướng; không tăng ambient, dựng studio light, bật đèn hoặc dời nguồn sáng để fallback đạt.
5. **Đạt kiểm tra không gian:** thực tế renderer/gameplay camera không xuyên mesh; visibility ray/occluder xác nhận vật cần xem bị lộ đúng lúc; player pose và camera không làm thay đổi AI frustum, cửa/cầu hoặc actor.
6. **Không đủ một tiêu chí thì BLOCKED:** cần sửa staging hoặc geometry qua lease/PRE đúng chủ sở hữu rồi đánh giá lại. Không tự nới chuẩn, không ký PASS bằng ảnh cũ.

`07` cũng phải xác nhận primary và fallback cùng tạo đúng vai trò thông tin/cảm xúc, còn mức tương đồng khoảng cách/hướng nhìn phải bám số đo thực và staging đã được duyệt; không tự đặt giá trị hình học tùy ý. `01/09` review lại nếu fallback đổi nghĩa hoặc đổi reveal.

## 5. Thứ tự mở lại CS6

1. `01/09` ký xác nhận staging semantic riêng A/B/C: vai trò, vật thể/quan hệ cần thấy, thứ tự/cắt cảnh, thông tin được phép lộ và phạm vi fallback có thể giữ nghĩa. Lưu nguồn/hash xác nhận; nếu họ chưa xác nhận, không giao dựng geometry.
2. `00` đối chiếu nhu cầu shared contract với `contracts.ts` hash ở §1. Nếu geometry yêu cầu DoorId/checkpoint/state key mới, giao `02` review consumers và chốt contract trước `03`; nếu không cần, ghi rõ “không đổi shared contract” trước lease. Không để `03` tự thêm kiểu/hằng số hoặc gọi checkpoint mới.
3. Sau điều kiện 1–2, `00` cấp lease có phạm vi rõ cho `03` dựng đúng geometry theo staging, gồm collider/occluder và state thật nếu có; không chốt tọa độ trong proposal này. `03` bàn giao source hashes, kiểm thử/Box3 cần thiết rồi dừng ghi.
4. `07` kiểm geometry, collider, ray/occluder, đường đi và lối nhìn trên source hash mới. `03/07` lần lượt tạo và chấm primary/fallback cục bộ theo §4; proof gameplay phải ghi source hashes/timestamps, pose camera vào/ra, target/distance/view axis, cửa/cầu, trạng thái đèn pin, actor/occluder và ảnh từ pipeline thật cho trạng thái đèn liên quan.
5. Nếu thiếu góc, thiếu sáng thật, không có fallback cùng vai trò hoặc source đổi, giữ cận đó BLOCKED, cập nhật staging đúng lease và gửi PRE lại trước lần triển khai/phán quyết tiếp theo. A/B/C chỉ được bỏ BLOCKED riêng sau khi geometry tồn tại, proof mới qua `07`, và review phạm vi ảnh/triển khai theo quy trình hiện hành; proposal này tự nó không ký shot, visual, Gate hoặc implementation.

## 6. Hạn chế của kết luận

Đây là proposal kiểm toán thứ tự/tiêu chí, không phải source freeze hoặc nghiệm thu geometry. Snapshot đọc đôi ở §1 ổn định nhưng không thay source freeze sau mọi thay đổi. Hiện tại kết luận cho từng track vẫn là **A BLOCKED, B BLOCKED, C BLOCKED**; không có tọa độ mới, shot, fallback, code, geometry, hợp đồng, ảnh hoặc Gate nào được chấp thuận bởi tài liệu này.

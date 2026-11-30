# MGL-CAM-02-03/07-CS6-PROOF — Read-only hình học và ánh sáng

- Ngày: 2026-12-01
- Phạm vi: Lead 03 + Auditor 07, chỉ kiểm tra khả năng shot CS6 A/B/C và fallback cục bộ trên source hiện tại. Không ghi src/ma-giau-lac/**, không thêm geometry/runtime/API, không chụp hoặc gửi ảnh.
- Kết luận đề xuất: BLOCKED. Không có track nào đủ điều kiện ký PASS.

## Bằng chứng source

Hai lượt đọc hash cách nhau hai giây cho world/index.ts giữ nguyên:

| Tệp | SHA256 |
|---|---|
| src/ma-giau-lac/world/index.ts | BD74F8BACC2BDC7EFE623A42B297458E3025B4ADB1CA20907D6D5BF6E625514A |
| src/ma-giau-lac/world/world.test.ts | 2DF9978C985B598E3A6CAE250B84F7AC89726C277C908FC00CCCCDCEB1620E53 |
| src/ma-giau-lac/world/doors.ts | 6D610D03F71467F7E2111A62BCED0A228A86998E235B7A1671C4AC645058FCB0 |
| src/ma-giau-lac/flashlight/index.ts | 64F18C037715D13896BDBCF419D55EA9EED11B64F3E3102027EDB7088B653BF4 |

world/index.ts ở commit 5bc01c0; các hash này khác snapshot xung đột cũ ca1dc58f..., vì vậy bằng chứng cũ không đại diện source hiện tại. Source ổn định trong lần đọc này nhưng provenance khác snapshot trước đó phải được chốt lại trước mọi đo nghiệm thu.

## Quan sát tĩnh (không phải shot PASS)

- village-house ở (3.8, 0, -7.7), rotation (0.012, 0, -0.026), tường rộng 7.4, sâu 6.6, mặt trước local z=2.4, mặt sau z=-4.2, hiên local z=2.92. Có house-front door thật, leaf/collider/occluder, house-front-porch, house-porch-oil-lantern-glow, house-ancestral-altar-shelf, house-altar-candle-glow.
- pond-side-verge ở (-7.4, 0, -10.2), bank 5.7×5.0 xoay -0.12; mặt nước 3.65×2.9 ở local (0.15, 0.025, -0.1). Đây là nước mặt, không phải dấu nước trên tường/nhà.
- Đèn hiện hữu: porch oil lantern base 7.5 / range 7.2; interior glow base 10.5 / range 10; altar candle glow base 12 / range 6.5; route-marker lantern base 8.5 / range 5.4. Flicker có thể đổi intensity. Không được bật đèn pin, đổi pin, tăng ambient hoặc dựng studio light để cứu shot.
- Không có object/ID bridge, chốt bến, shrine/miếu, hoặc path/mép lối sang miếu. Chỉ có village-gate latch và house altar; không được dùng village-gate latch làm chốt/cầu CS6. Không có dedicated water-mark; house-water-jar-water là nước trong chum. Không có cutscene/cinematic runtime hoặc shot-camera API trong src/ma-giau-lac.

## Đánh giá từng track

| Track | Primary | Fallback cục bộ | Kết luận |
|---|---|---|---|
| CS6-A chốt/cầu | Không có hình học chốt/cầu, state, collider hoặc occluder tương ứng để giữ trạng thái thật mà không mutate world. | Không có fallback cùng vai trò; gate latch không tương đương. | BLOCKED |
| CS6-B dấu nước + cửa gian ngoài nhà ao | Cửa/hiên nhà tồn tại, nhưng thiếu dấu nước thật và chưa có camera/route proof cho “gian ngoài”; static object list không chứng minh shot hợp lệ. | Ngoài hiên/door-jamb chỉ là candidate tương lai; không giữ đủ vai trò nếu không có water-mark và đo lại. | BLOCKED |
| CS6-C đèn dầu + mép lối sang miếu | Có porch/route-marker/altar lights, nhưng không có miếu hoặc path/bờ miếu; không được suy diễn route-marker là miếu. | Không có fallback cục bộ giữ được vai trò mở câu hỏi về bờ miếu. | BLOCKED |

Không có primary/fallback nào được ký PASS. Không dùng một fallback chung cho ba track. Không dùng ảnh/hash cũ hoặc render ánh sáng khác game làm bằng chứng.

## Điều kiện mở lại

1. Chốt source freeze trên đúng hash mới và lưu source manifest trước đo.
2. 03 bàn giao geometry thật cho chốt/cầu bến, dấu nước trên nhà và mép lối/miếu theo lease riêng; state/collider/occluder phải tồn tại và đồng bộ.
3. 07 kiểm tra Box3, occluder/raycast, không xuyên hình học, không lộ actor/giấy ngoài ranh giới; kiểm trạng thái cửa/cầu không bị cutscene thay đổi.
4. Đo riêng primary và fallback của A/B/C trong pipeline gameplay thật: pose vào/ra, cửa/cầu, actor/occluder, F-off, pin yếu, beam lệch hướng, ánh sáng thật và source hash. Thiếu sáng hoặc góc không hợp lệ thì đổi shot và gửi PRE lại.
5. Chỉ sau các bước trên mới đánh giá reduced-motion cut/crossfade, không pan/drone liên tục và trả đúng pose người chơi.

## Claude PRE

Prompt gửi Claude được lưu cạnh hồ sơ này. Lần gọi CLI với ANTHROPIC_API_KEY và lần gọi lại sau khi bỏ biến này đều kết thúc Exit 1, API Error: Connection refused (ECONNREFUSED), không có kết luận PASS/BLOCKED từ Claude. Vì vậy BLOCKED ở trên là kết luận kiểm tra dữ liệu read-only của proposal, không phải chữ ký Claude hay Gate. Dừng phần này cho tới khi có Claude PRE rõ ràng và geometry source ổn định.

# Review độc lập bounded batch — MGL-VIS-01

- Người thẩm định: **08 — Independent Milestone Gate Reviewer**, UUID quy chuẩn `01a22810-4b16-7a03-9c13-8c60d4030008`.
- Ngày: **2026-11-30**, cập nhật kiểm tra lúc **07:55 UTC**.
- **Kết luận hiện hành: BLOCKED — còn P1 `VIS-08-01`; chưa có kết luận hình ảnh/E2E cuối trên nguồn sau sửa.**
- Đây là biên bản đang mở cho bounded batch VIS-01, **không ký Gate 1, Gate 2, Gate 3 hoặc Gate 4**, không cho phép đóng gói/phát hành.
- Quyền ghi duy nhất của lượt: tệp biên bản này. Không sửa source, test, config, ảnh hoặc hồ sơ của nhóm khác.

## 1. Phạm vi và cơ sở

Phạm vi được điều phối giao: resize A, 4 bậc sáng B1, xe/lối cổng B2, kết cấu nhà B3, bàn thờ B4, ba nhà xa B5, texture bê tông B6, UI04B, Retry02R và viewmodel04A/04C. Các phần sửa tiếp **04D** và **B7** do điều phối mở sau khi phát hiện lỗi hiện vẫn chờ triển khai/kiểm lại; biên bản này chưa duyệt các phần đó.

Đã đọc AGENTS.md, TEAM.md, LEASES.json, hồ sơ 08, docs/README.md, ARCHITECTURE.md, QUALITY-GATES.md, đặc tả/kế hoạch gốc, HANDOFF-TEMPLATE và TASK-LEDGER. Khi tài liệu gốc còn mô tả nhà tranh/xe máy, áp dụng chỉ đạo hình ảnh mới nhất trong AGENTS/ARCHITECTURE, không dùng yêu cầu cũ làm chuẩn nghiệm thu.

Hồ sơ Claude 11–14 là review **đề xuất/mã**, không phải review ảnh. Không gửi ảnh cho Claude. Ledger 107 đã làm rõ `.23/.325` là **mét camera tới mặt tường**, không phải tham số nội suy `amount` như reviewer 14 diễn giải nhầm.

## 2. Lỗi chặn đã tái hiện độc lập

### VIS-08-01 — P1: thu tay không có ứng viên an toàn khi camera ngẩng/góc tường khác tập test

- **Vị trí:** `src/ma-giau-lac/flashlight/index.ts:300–305,381–386` tại SHA256 `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce`.
- **Hành vi:** nếu mọi endpoint trong `contactCandidates` bị chặn, nhánh `!candidate` phục hồi `basePosition/baseRotation` dù pose gốc đã bị `blocked(0)` xác định chặn. Miền lỗi không chỉ là camera nằm trong solid: camera đang ở phía trước mặt tường và cách **0.325 m**, vẫn hợp lệ với bán kính người chơi 0.23 m. Ngẩng camera 0.4 rad làm tay, đèn và nguồn sáng trở lại pose xa nằm sau tường.
- **Tái hiện nhỏ:** dùng `PlayerController` thật; camera aspect 1280/800, reset `{position:[0,1.6,0],yaw:0,pitch:0.4,crouching:false}`. Thêm mesh thật `BoxGeometry(8,8,0.07)`/`MeshBasicMaterial` tại `(0,1.6,-0.36)`, tức mặt trước ở `z=-0.325`. Tạo `createFlashlight(player.camera,scene)` và gọi `update(0, context)` với `phase:'playing'`, đèn bật, charge 1, time 0, reducedMotion true, `occluders:[wall]`. Duyệt mọi đỉnh mesh qua `matrixWorld`, bỏ riêng dust beam; so worldZ với mặt tường.
- **Kết quả:** **4340 đỉnh sau mặt tường**, trong đó **4213 đỉnh còn trong frustum**; bao gồm palm và đủ bốn ngón. Lens worldZ **−0.7509929821 m** so mặt tường **−0.325 m**. Pose cuối đúng base `(0.285,-0.235,-0.53)`, không phải endpoint đã xác minh.
- **Hồi quy lân cận:** clearance 0.23 m, pitch 0.2 rad có 4345 đỉnh xuyên; clearance 0.325 m, pitch 0.6 rad có 4386 đỉnh xuyên; clearance 0.4 m, pitch 0.6 rad có 4330 đỉnh xuyên. Pitch 0 ở cả ba mốc đều không xuyên, giải thích vì sao các test camera ngang hiện có xanh.
- **Độ phủ bổ sung:** sweep 112 cấu hình (7 pitch ×16 yaw tường), kiểm 491232 đỉnh thực; 23 cấu hình có đỉnh vượt mặt tường. Các ca tường phía sau với chỉ tay áo khuất không dùng riêng để suy diễn mức nghiêm trọng; ca tường trước/pitch 0.4 ở 0.325 m đã đủ chứng minh P1 hiển thị/đèn xuyên vật cản.
- **Tính ổn định:** hash nguồn trước/sau phép tái hiện 12 cấu hình PlayerController khớp `08d0c174…`; không sửa mã, không dùng mock Three hay renderer thay thế.
- **Tiêu chí đóng:** owner 04 sửa theo pre-review riêng 04D; chứng minh pose cuối an toàn trong miền camera/player hợp lệ, bổ sung hồi quy camera pitch/yaw thích hợp, giữ nguyên scale 1 và vật lý/beam/charge/far pose. Chạy lại full checks và tự xem ảnh gameplay thật ngẩng/góc tường/cạnh cửa cùng ảnh gần–xa; nguồn phải cố định và có hash trước/sau. Không đóng bằng 23 test cũ hoặc bbox composition riêng.

Root đã nhận số liệu và giao 04 đọc/tái hiện rồi gửi đề xuất04D qua Claude trước khi sửa. 08 không sửa source hoặc hạ tiêu chí để vượt lỗi này.

## 3. Kết quả đọc diff và tài nguyên trước lần sửa tiếp

Không phát hiện P0 mới từ phần diff đã rà; đây không phải bảo đảm cho nguồn sau 04D/B7.

- **UI04B:** chữ ký dùng đúng `target + label + actions` qua JSON; null reset riêng; giữ node/focus khi prompt không đổi. innerHTML mới chỉ ghép nhãn action từ bảng hằng số; label mục tiêu dùng textContent/aria, không đưa dữ liệu động không kiểm soát vào HTML.
- **Retry02R:** guard chỉ `dead || paused`; không mở rộng tới menu/ending. Unit test giữ checkpoint/clues/playTime, reset doors/ghost và kiểm không mutate state gốc. Cần E2E cuối xác nhận callback UI thật.
- **Resize/B1:** đọc code resize cùng renderer/composer/depth đôi/normalTarget, tDepth lấy từ buffer hiện tại, update texel và projection; stop hủy RAF, detach input, dispose rig/world/audio/UI/pass/composer/depth/normal/renderer. 4 bậc luminance và normal/depth ink độc lập có trong code; không dùng việc đọc shader thay đánh giá ảnh.
- **04A:** endpoint được kiểm SAFE trước binary search; high chỉ nhận giá trị đã kiểm. Beam near epsilon 1e−5, length clamp 0 và shadow near 0.005 xử lý lỗi cự ly 14 mm. Tuy nhiên miền endpoint chưa đủ như VIS-08-01; code-review 13 PASS không thay số đo mới.
- **Tài nguyên:** hull/points là dữ liệu CPU; rig không thêm listener. Dispose của rig/world có guard và bộ Set tài nguyên; 07 đo thật 255 geometry/40 material/23 texture của world dispose đúng một lần. Listener cấp window và player có cặp detach. Listener focus nặc danh trên canvas đi theo canvas bị gỡ, không có đường tham chiếu DOM toàn cục mới được thêm trong diff.
- **Offline:** grep runtime/HTML/Electron không thấy fetch/XHR/WebSocket/URL mạng ngoài mới trong diff. CSP localhost dev có sẵn, không suy ra forced-offline file:// đạt. Electron đóng gói không nằm trong kết luận batch này.

Hash đã đối chiếu tại thời điểm đọc:

| Tệp | SHA256 |
| --- | --- |
| main.ts | `7c9038b501aeafae6c9a753acb8ca2caa47022e24065ff605875ed2acbb70133` |
| ui/index.ts | `28dc0dc677f36520c7af7efa2ff9ed5f3677d9ded5613d35418f253f0c44fde3` |
| world/index.ts | `9881c66c447d16f5ee0e41bccbcde32dfeeb48ad159e00e2b7bfa12f018c4a19` |
| flashlight/index.ts | `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce` |

## 4. Độ trung thực kiểm thử và bằng chứng đã nhận

- Đã đọc 10 E2E/4 spec cùng fixture. Test focus giữ ElementHandle gốc, đo 12 RAF connected/focused rồi Enter; Retry kiếm save bằng mở cổng thật trước khi paused/Tab/Enter. Không dựng checkpoint giả, không gọi callback nội bộ.
- Resize lấy 32 mẫu pixel WebGL thực sau 2 RAF + 200 ms; fixture bắt pageerror, consoleerror, GL/framebuffer/context-loss warning, requestfailed và HTTP(S) ngoài origin dev. Hai whitelist chỉ dành GPU ReadPixels stall và software-WebGL deprecation đã nêu rõ. Những phép đo này không xác nhận hình thức đẹp.
- Composition04C chiếu đỉnh thật với camera/viewport 1280×800 rồi dùng bbox clamp bảo thủ; giữ scale 1. Hai test chỉ camera ngang/tường thẳng, nên không thay kiểm VIS-08-01.
- `spatial-audit-vis-01.md`: 07 **CLEARED** 297 + 31 phép kiểm thật, Exit 0, world/core ổn định. Báo cáo07 chủ động loại AIgraph/route/E2E/viewmodel/Windows khỏi kết luận; 08 giữ đúng giới hạn đó.
- QA preflight: typecheck/UI/discovery 10 tests/strict test TS đã Exit 0; **chưa phải E2E thực thi cuối**. 58 unit tests trong báo cáo 07 là nguồn trước 04C, không gắn sang nguồn sau sửa. Điều phối báo lần E2E đầu thiếu bundledChrome; phải phân biệt lỗi môi trường với kết quả test hành vi, rồi chạy installedchannel theo cấu hình Root.
- Lệnh 08 chạy thật: đọc diff/static scan/hash đều Exit 0; sweep in-memory 112 cấu hình Exit 0 (có 23 ca fail được xuất rõ, không gọi test PASS); repro 12 cấu hình với PlayerController Exit 0 và hashBefore=hashAfter (các số đo lỗi ở mục2). Hai thử harness đầu Exit 1 do API TypeScript 7 không có transpileModule/enum cũ và Node chỉ nhận mode strip; đã sửa harness sang `node:module.stripTypeScriptTypes(...,{mode:'strip'})`, không sửa source/test để chạy được. Exit 0 ở đây là thực thi phép đo thành công, **không phải đạt acceptance**.

## 5. Đầu vào còn thiếu để kết luận batch

1. Đóng VIS-08-01 bằng04D đã pre-review và bằng chứng thật trên hash mới.
2. Điều phối báo 03 xác nhận cụm chuối/cây rơm/tán cây giao nhà và mở B7 dời cụm cây/tăng pool nến. 08 chưa tự đo lại B7; phải có số đo/07 hoặc kiểm thực tế phù hợp, ảnh mới đúng nguồn và phạm vi mới đã pre-review trước sửa.
3. SOURCE FREEZE mới sau mọi sửa; full typecheck, unit, UI, E2E 10 test và build thực tế trên nguồn đó, log Exit 0 + hash trước/sau. Không dùng freeze cũ sau khi source thay đổi.
4. Bộ ảnh gameplay mới đã reload bản cố định: tổng thể tầm mắt, xe và đáy bánh/đỡ, nhà–cột–mái, bàn thờ/nến, nhà xa/cây, bề mặt bê tông gần–xa, đèn on/off, near/far viewmodel có camera pitch/góc. 08 phải **mở xem ảnh** trước visual verdict. Không dùng ảnh menu 01/05 hoặc ảnh 06-torch-near-gate đã được Root đánh không đạt.

Gate 2/3 vẫn thiếu tuyến/AIghost/fairness encounter/endgame/audio tương ứng; Gate 4 thiếu forced-offline Windows và đóng gói/manifest. Ngay cả bounded VIS-01 về sau đạt cũng không tự mở các Gate này. Gate 1 nếu được xin ký riêng phải đối chiếu đầy đủ input cùng bằng chứng hiện hành, không suy ra từ tên VIS batch.

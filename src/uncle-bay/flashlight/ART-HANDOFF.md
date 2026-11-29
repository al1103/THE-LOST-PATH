# UB-04-ART — bàn giao nguồn đã đóng băng

- Chốt runtime: 2026-11-29 16:59:19 +07:00. Không còn lệnh của 04 chạy; giữ nguồn cho lượt N3 của 05.
- Chỉ sửa `flashlight/**`; không đổi UI, world, core, contracts, audio, entry, dependency hoặc build/dist.
- Đã đọc đầy đủ ART-POLISH, UB-ART-DISPATCH, skill 3dviz-pro-max và hai skill geometry/materials do root cài.
- Áp dụng custom profile/Lathe cho đầu/chóa/nắp đèn, Shape/Extrude cho nút, Tube có taper cho ngón cái. Không đổi renderer.

## Phạm vi đã đổi

- Bốn ngón có profile khớp và đầu ngón bo tròn; móng nhỏ, cong theo đầu ngón, có da ngay bên dưới.
- Ngón cái thấp và thuôn hơn, gốc nối vào lòng bàn tay; đầu mềm vẫn chạm nút khi nghỉ/nhấn.
- Cổ tay chuyển tiếp mềm hơn; mép áo cuộn và một đường may tiết chế, thêm probe cho seam trong envelope chống xuyên.
- Đầu đèn có shoulder cong, vành vát, chóa mở cong, kính nông lồi; nắp đuôi có mép và lòng lõm nhỏ.
- Bezel/nút bo-vát thật; giảm nhiễu phủ đều, giữ vết mòn ngắn ở vùng tiếp xúc/mép.
- Giữ nguyên lens z=-0.186, light tại lens, hướng đèn, intensity/battery/F/R, shadow, beam clipping, pose thấp phải và whole-rig retract.
- Giữ nguyên readability floor F-independent đã được root chấp nhận; không thêm đèn hay đổi ambient/exposure.

## Kiểm chứng thực tế

- `npx vitest run --config vitest.uncle-bay.config.ts src/uncle-bay/flashlight/rig.test.ts`: 8/8 PASS, exit 0, 16:58:30 +07.
- Strict own `tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler --lib ES2022,DOM,DOM.Iterable --types vite/client,node` trên index.ts/review.ts: exit 0, không diagnostic.
- Suite có sát cửa gap 0.325 m với pitch 0/+0.6/-0.65, mọi vertex tay/đèn không qua cửa; lens=light, camera không đổi, scale=1.
- Suite giữ outward normals/open optical path, low/zero charge, ambient bất biến, beam clipping, pause, tái dùng/dispose tài nguyên.
- Test mới: ray từ tâm bốn móng gặp skin cách 4–6 mm sau offset kiểm 5 mm; thumb/switch lệch dưới 1.5 mm lúc nghỉ và nhấn.
- 5 ảnh actual Night1 qua Begin/F/mouse công khai: 0 page errors, 0 shader errors. Đã xem cả off/on/down/up/press.
- Ảnh cận component đã xem bổ sung; không dùng nó thay bằng chứng gameplay. Near-wall mới exposure=1, lens z=-2.878621 trước mặt cửa fixture z=-2.96, 0 lỗi.

## Ảnh trước/sau, tính từ thư mục này

- Trước gameplay: `images/art-polish/before-2026-11-29T09-49-58-885Z/gameplay/`.
- Sau gameplay CUỐI: `images/art-polish/after-2026-11-29T09-58-28-542Z/gameplay/` (02 off, 03 on, 04 down, 05 up, 06 press; report.json có hash).
- Trước cận: `images/art-polish/before-2026-11-29T09-49-58-885Z/component/`.
- Sau cận CUỐI: `images/art-polish/after-2026-11-29T09-58-28-550Z/component/` (grip + press).
- Sau sát cửa CUỐI: `images/art-polish/after-2026-11-29T09-59-02-600Z/component/`.
- Các thư mục after sớm hơn chỉ là vòng chỉnh trung gian; không ghi đè bằng chứng trước đã chấp nhận.

## Tệp sửa và SHA256 nguồn cuối

- `index.ts`: `27eac4617a9b0cd2b8ab0f284d3bc1a586b3464497599ed1bbd659df9b5bf5e6`.
- `geometry.ts`: `2abae548f78b64791c15147515f31d14c8a8a801e2d0a4958f5541083fe6014b`.
- `rig.test.ts`: `8d4b97efcadbe1dbf636fd7593c56531e6b16d6aedee080fef7a75cd710f6cc5`.
- `capture-rig.mjs`, `capture-house-readability.mjs`: thêm nhãn before/after và thư mục versioned; giữ capture cũ.
- `ART-HANDOFF.md` và các artifact dưới `images/art-polish/` là hồ sơ của lượt này.

## Giới hạn và bàn giao về 00/root

- Không có blocker cục bộ. Hình vẫn là low-poly có chủ đích; cổ áo/chóa đọc rõ hơn ở ảnh cận so với camera gameplay.
- Chưa có phán quyết mỹ thuật độc lập của root cho bản ART cuối; không coi test xanh là duyệt hình ảnh.
- Không chạy lại đêm hoàn tất, không thay checkpoint N3, không kiểm gói Windows hoặc build. 05 tiếp tuyến khi 00 mở source window; root giữ build/package.

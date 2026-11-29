# Khung Mẫu Phong cách Hình ảnh — Nguồn Chân lý Duy nhất

> Đây là đích hình ảnh **bắt buộc** của MA GIẤU — LẠC (AGENTS.md Mục 4). Mọi báo cáo "đạt phong cách" PHẢI kèm ảnh chụp gameplay đặt cạnh các khung dưới đây, có xác nhận của Agent `08`, QA `05` và người dùng. Phong cách là đích THỊ GIÁC — **không nghiệm thu bằng grep từ khóa**.

## Bản chất look (đọc từ khung mẫu)

3D stylized **tối – ấm**, làng quê Việt Nam nghèo cũ thập niên 1900. Look **lai**:

- **Cảnh vật** — bóng đổ **MỀM, tả thực không khí** (KHÔNG phẳng kiểu cel): mái lá, tường đất loang lổ mốc, kèo gỗ, bàn thờ phủ vải trắng, đèn dầu/nến.
- **Nhân vật & vài đồ vật chính** — có **VIỀN nét**, tô phẳng hơn cảnh (ví dụ "CÁI BÓNG", đứa trẻ, khung gương). Viền **chỉ áp cho nhân vật/đồ vật**, không phải toàn cảnh.
- **Ánh sáng** — tối chủ đạo, nguồn **nến/đèn dầu ấm**, bóng mềm; palette **bạc màu, nâu–vàng, bão hoà thấp**; có sương/vignette/grain nhẹ.
- **Bố cục** — góc nhìn thứ nhất; khung mẫu ở dạng dọc 9:16 (trích từ video).

KHÔNG phải photoreal VFX. KHÔNG phải cel phẳng + viền mực mọi thứ.

## Các khung mẫu bắt buộc

Người dùng cung cấp 3 khung tham chiếu. **Hãy lưu đúng file ảnh vào thư mục này** với tên dưới đây để các agent và script đối chiếu được:

1. `ref-01-interior-altar.png` — nội thất gác mái: bàn thờ vải trắng, chai + nến, tủ gương, tường đất, mái lá; bóng mềm ấm.
2. `ref-02-cai-bong-altar.png` — cùng gian, nhân vật **"CÁI BÓNG"** quỳ (áo trắng, đầu tròn nhợt, có viền), caption thoại *"Lại là cháu… Thì bác ngồi chờ."*
3. `ref-03-child-dark-room.png` — phòng tối, đứa trẻ bóng đen có viền, tủ/gương gỗ, ánh nến loang trên tường; rất tối.

> Chưa có đủ 3 file trong thư mục này thì coi như **chưa chốt được đích** — bổ sung trước khi kết luận "đạt/không đạt" phong cách.

## Quy trình nghiệm thu (so ảnh, không grep)

1. Chụp gameplay: `node scripts/capture-worlds.mjs` hoặc ảnh từ `npm run verify:win`.
2. Đặt ảnh chụp **cạnh** từng `ref-0x` ở trên.
3. Đối chiếu 4 trục: **không khí (tối/ấm) · ánh sáng nến · texture cũ-bẩn · viền nhân vật**.
4. Lệch rõ (quá sáng, quá sạch, quá bão hoà, mất viền nhân vật, mất chất nến) = **CHƯA ĐẠT**, Agent `08` chặn.

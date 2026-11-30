# Claude — review ảnh gốc và đề xuất MGL-VIS-01A

Exit 0; tools rỗng; ảnh base64 trong stdin stream-json.

## A. Nhận xét trực tiếp theo ảnh (VISUAL_BASELINE)

**Ảnh 05-spawn-valid.png — nhìn từ spawn về cổng/xe kéo/nhà**
- **Viền mực toàn cảnh:** thấy rõ viền đen dày quanh mái nhà, cột, mành tre, thân xe kéo, bánh xe, cả khối cây bên trái và cả tay cầm đèn pin ở góc dưới phải — viền phủ cả môi trường lẫn viewmodel, đúng tiêu chí "toàn cảnh" (không chỉ nhân vật).
- **Cel-shading phẳng:** mảng mành tre ở giữa chia thành 2 dải sáng/tối rõ rệt (phần trong chùm đèn pin sáng vàng nâu, phần ngoài tối hẳn), không thấy gradient mượt liên tục — khớp tinh thần lượng tử hoá 2–4 bậc. Cửa gỗ bên phải cũng có 2–3 mảng tông rõ (viền khung tối, mặt cửa trung tính, vùng sát đèn lồng sáng hơn).
- **Đèn pin là nguồn sáng chính:** toàn bộ phần không nằm trong chùm đèn (cây bên trái, nền đất, mái phía xa) gần như đen tuyền; vùng sáng chỉ tập trung quanh chùm đèn pin + 2 đèn lồng nhỏ — đúng chiaroscuro mạnh, đèn pin chủ đạo.
- **Palette sepia→đen:** vùng sáng ngả nâu/vàng ấm (mành tre, mặt cửa), vùng tối chuyển gần đen tuyền — đúng mô tả.
- **Ma mị:** không gian vắng, bóng tối nuốt phần lớn khung hình, ánh sáng nến/đèn dầu leo lét hợp bối cảnh.

Vấn đề ghi nhận:
- **P2** — Xe kéo gỗ (góc dưới trái) không rõ chi tiết "gãy" như mô tả nội dung — hình dáng khá nguyên vẹn ở khoảng cách/góc này, chưa đủ bằng chứng khẳng định đạt hay không đạt chi tiết "gãy", cần góc cận hơn để xác nhận.
- **P2** — Đèn lồng treo hiện như mảng sáng hình chữ nhật khá phẳng/giống sprite hơn là khối đèn lồng 3D có chiều sâu; chưa đủ bằng chứng (khoảng cách xa) để kết luận chắc, cần ảnh cận.
- **P2** — Nền đất/sân phía trước gần như một mảng tối đồng nhất không chi tiết, hơi "trống" so với không khí ma mị kỳ vọng.

**Ảnh 06-gate-near.png — tiến gần cổng tre sau khi đi bộ W 1.8s**
- Xác nhận thêm chi tiết nhìn rõ: từng nan tre/gỗ của cổng có viền mực riêng biệt, đốt nối (lỗ mộng tròn tối) trên cột hai bên — hình khối tỷ lệ cổng hợp lý so với camera người chơi, đúng chiều cao cổng làng.
- Chùm đèn pin tạo một đốm sáng tròn rõ trên mặt cổng.

Vấn đề ghi nhận:
- **P1** — Đốm sáng chùm đèn pin trên mặt cổng có **gradient tròn mượt liên tục** (falloff mềm từ tâm ra viền), không bị lượng tử hoá thành dải bậc như các mảng vật liệu khác trong ảnh 05. Đây là điểm cần làm rõ tiêu chí: nếu cel-shading phẳng áp dụng cho *toàn bộ ánh sáng* (kể cả falloff đèn pin) thì đây là lỗi P1 cần banding thêm; nếu cel-shading chỉ áp cho vật liệu còn falloff ánh sáng đèn pin được phép mượt (common trong game kinh dị để tạo tâm điểm), thì chấp nhận được — cần người dùng/08 chốt phạm vi áp dụng cel-shading có bao gồm falloff đèn pin hay không.
- **P2** — Không thấy rõ "tờ họa đồ giấy dó" được nhắc trong HUD mục tiêu trên chiếc xe kéo ở góc nhìn này (xe kéo nằm ngoài khung ảnh 06) — không đủ bằng chứng để đánh giá, chỉ lưu ý thiếu góc chụp xác nhận vật phẩm nhiệm vụ.

**Kết luận VISUAL_BASELINE: PASS** (không có lỗi P0 nào được quan sát thấy; 1 mục P1 cần làm rõ phạm vi cel-shading cho falloff đèn pin, các mục còn lại P2 không chặn). Đây chỉ là baseline xác nhận đã nhận ảnh thật, không phải Gate toàn game.

## B. PRE-REVIEW MGL-VIS-01A (fix resize framebuffer)

**Điểm mơ hồ / rủi ro cần làm rõ trước khi code:**

1. **Giả thuyết nguyên nhân chưa được xác nhận khớp với kế hoạch sửa.** Mô tả đề xuất nói "khởi tạo ShaderPass tránh clone texture render-target", nhưng lỗi console `Attachments are not all the same size` thường xảy ra khi một buffer có `depthTexture` còn buffer còn lại (do `EffectComposer` tự `renderTarget.clone()` làm `renderTarget2`) **không có depthTexture** hoặc có kích thước lệch — vì `WebGLRenderTarget.clone()`/`copy()` không chắc chắn nhân bản `depthTexture` giống `renderTarget1`. Đây là một giả thuyết hợp lý hơn nhưng khác với hướng "ShaderPass clone texture" đang nêu. **Yêu cầu:** owner02 xác nhận lại bằng stack trace/dòng log cụ thể gọi tới đâu (RenderPass hay ShaderPass hay render loop normalTarget) trước khi chọn cách sửa, tránh sửa nhầm lớp.
2. **Thiếu tiêu chí ma trận resize đủ rộng.** Chuỗi test nêu `1280×800→960×640→1280×800` chỉ quay lại đúng kích thước ban đầu — không loại trừ khả năng "hồi phục" chỉ vì trùng kích thước cũ (giống hiện tượng "sau reload ở 1280×800 cảnh trở lại" đã quan sát). **Điều kiện bổ sung bắt buộc:** phải test thêm ít nhất một tỷ lệ khung hình khác hẳn ban đầu (ví dụ 1920×1080) và dừng lại ở kích thước đó (không quay về kích thước gốc) để xác nhận hết lỗi tận gốc, không phải trùng hợp.
3. **Phạm vi "chỉ main.ts" nhưng nguyên nhân có thể nằm trong hành vi nội tại `EffectComposer`/`WebGLRenderTarget.clone()` của thư viện three.js.** Cần nói rõ: không được sửa `node_modules/three/**`; nếu nguyên nhân gốc nằm ở hành vi clone của thư viện, cách khắc phục hợp lệ trong lease là **workaround trong `main.ts`** (ví dụ: tự dựng `renderTarget2` thủ công thay vì để composer tự clone, rồi gán depthTexture tương ứng mỗi target), không phải vá thư viện.
4. **Chưa có tiêu chí xác nhận không phá vỡ outline/cel-shading sau fix.** Tiêu chí hiện tại chỉ yêu cầu "vẫn có cảnh/viền/đèn" chung chung — cần cụ thể hơn: chụp lại ít nhất 1 ảnh gameplay thật sau khi resize ở kích thước mới (không về kích thước cũ) để so sánh định tính viền mực + cel-shading + đèn pin không bị vỡ/nhòe do depthTexture/normalTexture lệch kích thước — đây không cần Claude visual PASS chính thức (đúng như đề xuất, vì phần A này không đổi style), nhưng nên là bằng chứng kèm báo cáo kỹ thuật để 08/05 đối chiếu sau.
5. **Dispose ownership chưa nêu rõ nếu thêm render target mới.** Nếu cách sửa tạo thêm texture/target mới (ví dụ renderTarget2 thủ công), phải liệt kê rõ đối tượng mới vào đúng khối `stop()` dispose hiện có (cùng nhóm với `beautyDepth`, `beautyTarget`, `normalTarget`) — nêu rõ trong PR để 07/08 kiểm tra rò rỉ.
6. **Không rõ thứ tự gọi `composer.setSize` vs `normalTarget.setSize` có cần đồng bộ cùng frame hay tách frame** — vì cả hai được gọi trong cùng hàm `resize()` đồng bộ (JS đơn luồng) nên về lý thuyết an toàn, nhưng cần xác nhận không có `requestAnimationFrame` nào chen giữa hai lệnh resize gây 1 frame vẽ với kích thước không khớp (race hiếm khi resize dồn dập/resize liên tục khi kéo cửa sổ) — nên thêm debounce hoặc đảm bảo `frame()` không chạy xen giữa (thường không chạy xen vì cùng call stack, nhưng nên ghi rõ trong PR là đã xét).

**Kết luận PRE_REVIEW_MGL_VIS_01A: PASS có điều kiện**, với các điều kiện bắt buộc trước khi coi là hoàn tất:
- (a) Xác nhận nguyên nhân gốc bằng log/stack cụ thể trước khi chọn cách vá (mục 1).
- (b) Bổ sung test ở tỷ lệ khung hình khác hẳn, dừng ở kích thước mới không quay về gốc (mục 2).
- (c) Không sửa mã trong `node_modules/three/**`; nếu cần workaround clone render-target thì tự dựng trong `main.ts` (mục 3).
- (d) Kèm ảnh gameplay thật ở kích thước mới (không phải kích thước ban đầu) để đối chiếu định tính không vỡ viền/cel-shading/đèn pin (mục 4).
- (e) Liệt kê và dispose đầy đủ mọi đối tượng GPU mới tạo thêm trong `stop()` (mục 5).

Nếu owner02 đáp ứng đủ 5 điều kiện trên và giữ đúng cam kết không đổi gameplay/camera/cửa/collider/occluder/save/offline, có thể triển khai luôn mà không cần gửi lại bản đề xuất.

# QA02 — Làm rõ trước khi tạo harness

00 đã đọc toàn bộ actual review01-recovery-v1-pre: OVERALL PASS, CLI Exit0. Giữ nguyên proposal7ba577eb… và mọi58case/R13/fault assertions.

1. Trước ghi fixture.html, decode đúng duy nhất HTML constant của harness01 bằng cơ chế giới hạn literal, không chạy toàn harness hoặc browser. Tính SHA256 expected trên UTF-8 chuỗi đã decode, rồi đối chiếu byte-exact file fixture mới; lưu cả expected/actual. Không tự so một hash file với chính nó và gọi tương đương.
2. 00 đã đọc actual `/tmp/mgl-isolated-vite.config.mts` và `vite.config.ts`: root canonical, base './', server loopback5174 strictPort; không override fs/appType hoặc middleware custom. File HTML mới nằm dưới root. Không restart/config change. Runtime navigation vẫn phải HTTP200/serverAddr127.0.0.1:5174/fromServiceWorker false; kiểm response có marker underlay/container của fixture thật để chặn SPA fallback trảindex.html. Body có Vite injection nên không ép whole-response hash bằng original; lưu cảhaihash.
3. Hiện authority đang A02 chỉcontracts; QA05 được tạo fixture/harness02 nhưng CHƯA chạy. Sau02/03STOP,00 cấp successor frozen manifest tường minh (các UI/CSS hash unchanged), rồi mới một lượt browser được GO riêng. Harness không hardcode bỏ qua allowed deltas hoặc giảm số metadata. Case bodies/options/expectations phải byte-exact58case gốc, kiểm bằng blockhash/diff trước run.
4. Actual attempt01 vẫn immutable. First failure bất kỳ ởsetup/R01..end => giữraw, closebrowser/STOP; khôngwhitelist/flag/tắtHMR hoặc retry mù.

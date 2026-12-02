# MGL-GATE-03J — Bàn giao implementation nguồn cách ly

Trạng thái: **IMPLEMENTED / STOPWRITE**. Chỉ áp dụng `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi runtime thư mục chính. Root có thể lấy hash này lập SOURCE FREEZE mới; chưa native/visual/Gate PASS.

## Thay đổi

Đã đọc SOURCE-AUTHORITY-ISOLATED.json, LEASES, ledger và PRE21 PASS; fresh-read baseline doors/test/index đúng ba hash trước apply. Áp dụng nguyên patch SHA `95d72c9cf201096fbd409d019bb8412713d458c84bba1f98572ea1b0ec935ebd`, chỉ hai tệp. Module-private EPS1e-6rad; positive update mới hoàn tất endpoint sau damp14, ngoài ngưỡng giữ damp hiện hữu; safeDt0 không gán Euler, refreshCollider giữ nguyên. Tests đúng bản PRE21, không sửa thêm.

## Hash sau ghi

- doors.ts: `24239fb0c82ecf28246f774d6c163f27c49e6f84febf2a5319dc1fb7e099486a`.
- doors.test.ts: `433a6c2f5672a53d3b97d3c3d24a8fe311827a843158ac8f3745206f462091cf`.
- world/index.ts giữ `b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8`.
- main.ts giữ `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46`.

Guard cuối 37 tệp: chỉ doors+doors.test đổi so với nguồn cấp; toàn bộ hash/mtime khác ổn định. Hash/mtime hai tệp sau apply ổn định và byte-identical raw after. Guard không dùng trạng thái thư mục chính để giả nghiệm thu.

## Kiểm tra thực chạy ở worktree cách ly

- `npm run typecheck`: Exit0.
- `npm test`: lần đầu chạy đồng thời các probe gặp 2 timeout5s ở worldspawn/texture, 172/174 pass, Exit1; lưu nguyên unit.log, không giảm assertion hoặc nới timeout. Chạy lại riêng **cùng lệnh/cùng config**: **174/174,10files,Exit0**,11.55s Vitest; unit-serial-retry.log/json. Không kết luận chắc nguyên nhân host load từ một retry.
- `node /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/src/ma-giau-lac/ui/check-ui.mjs`: Exit0.
- `git -C /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH diff --check`: Exit0.
- `node /tmp/mgl-gate03j-isolated/runtime-production-probe.mjs`: Exit0, 76checks/9scenarios. Load raw main/helper/world/doors thực ở worktree mới, **không plugin/alias candidate/snapshot**. Eye sauW2.2 `[0,1.6,.4400000000000053]`, afterclose angle0, center hits hai actual panel≈1.75499999985m; fresh release/press Q hé lại được. Q/Eevent không worldupdate/rotate; E1cue1save; heldQ không kéo open90 về18; cancel/reset hợp lệ.
- `node /tmp/mgl-gate03j-isolated/threshold-production-probe.mjs`: Exit0, không override; actual bothgateleaf/house0/18/90,6FPS,3dtpatterns;4near-endpoint/signedzero seed×36invalid/pausedupdates trên cả3cánh giữ từngbit Euler/quaternion/matrix/bounds, collider/occluder đồng bộ.

Log giữ Vite websocket24678 already-in-use warning ở probe thứ hai và Node stripTypeScriptTypes experimental warning. Không restart/kill server5174 hoặc server thư mục chính; probe SSR middleware riêng và renderer stub, không đại diện native/ảnh.

## Artifact và phần còn chờ

Raw before/after, approved/exact diffs, 37-file hashes/mtimes, actualproductionprobe code/results và logs ở `/tmp/mgl-gate03j-isolated`. Đã grep consumers trong worktree mới; consumer-search.txt.

Chưa chạy E2E/native Chrome/ảnh gameplay trên freeze mới, chưa ký Gate hoặc thay tình trạng P1torch. Không ghi docs/manifest điều phối vì lease00; root cập nhật từ handoff này. Lead03 **STOPWRITE** từ hash trên.

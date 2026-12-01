# Bàn giao CAM02 — Persistence, replay, pointer và đèn pin trong phim

Ngày2026-12-01. Mã chỉ nằm trong worktree `C:/Users/phamt/.codex/worktrees/b306/game`, nền HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1`. Main checkout sạch, giữ STOPWRITE; chưa commit/merge/đóng gói/phát hành.

## Các phần đã triển khai và xác minh

1. PRE06 PASS: claim seen bền vững trước khi phát; Continue không tự lặp phim đã claim. Khi storage thất bại, không giữ input hoặc ghi lại mỗi frame; explicit save rearm pending queue từ currentstate. Replay không sửa earned progress, kết thúc/Skip trả đúng paused/pose/focus.
2. PRE07 PASS: nhả pointer lock cho nút Bỏ qua, ngăn bootstrap/late grant giữ chuột trong phim; click canvas sau phim lấy lại mouse-look. Cleanup đồng bộ trả focus Resume dù UI chưa thấy active snapshot.
3. PRE15 PASS/LIGHT01: chỉ ẩn owned materials của tay/vỏ/lensglass FPS, giữ lens Object3D/spotlight/target/beam thật trên camera người chơi. Giữ pose/hướng/intensity/clipping/torch state; restore chính xác cờ material, không bật lại material/mesh vốn đã ẩn.

Nguồn thay đổi chỉ main.ts, core/cutscenes.ts+test, ui/index.ts, flashlight/index.ts+test; ba test browser mới nằm đúng lease05. Không đổi gameplay AI/trigger order/schema/savekey/world/door geometry hoặc CSS. Harness local/baseline configs và hồ sơ do root/00 sở hữu.

## Kiểm chứng cuối trên freeze3

| Hạng mục | Kết quả thực chạy |
|---|---|
| Root typecheck / UI checker / build / diffcheck | Exit0; build44 modules |
| Unit toàn project | 291/291 tests,15files, Exit0 |
| Browser LIGHT01 actual earned replay/F | 1/1 pass, Exit0 |
| Browser lifecycle + component | 7+3=10/10 pass, Exit0 |
| Existing first-slice/doors/UI, exact8cases | 6pass/2fail, Exit1 |
| Source guard | 70 tệp trước–sau không thêm/mất/đổi |
| Review mã độc lập | Không thấy P0/P1 mới trong PRE07/LIGHT01 đã rà |

Hai fail là doors.spec.ts:22 và ui.spec.ts:39, thiếu Close prompt sau mở cổng; đã tái hiện2/2 trên MAIN sạch, source/harness hashes ổn định. Chưa sửa, không ghi toàn bộ E2E là xanh. Tổng browser riêng biệt ở freeze3 là17pass/2knownfail trên19cases; không tính lặp hoặc cộng unit component thành gameplay playthrough.

LIGHT01 có RED thật trước sửa: actual F-on420→0 khi vào phim, unit15fail/23pass; sau sửa targeted38/38, browser1pass. ProbeGREEN xác nhận on trước/trong/sau intensity420,beam power1,length4.96899999985m giữ nguyên;10owned materials→0trongphim→10restore,32geometry→0→32. Torch-off giữ0, pose/quaternion/save không đổi.

## Ảnh và review

Root/QA đã mở xem actual captures: overlay/focus và F-on/F-off/restore. Cổng sáng hơn ở on-shot, tối ở off-shot; tay/vỏ không hiện trong phim, trở lại trong gameplay. Giữ renderer/composer/camera/ánh sáng thật, không ảnh preview hoặc beam giả; không gửi ảnh Claude.

Ảnh03 menu mờ được kiểm tra lại ở followup14: chụp giữa fade210ms, sau opacity1 chữ/nút đọc rõ. Giữ nguyên ảnh/báo cáo ban đầu và đính chính bằng raw computed styles + ảnh sau animation; không sửa CSS do kết luận từ ảnh chưa ổn định.

Các hồ sơ chính:

- `17-root-results.json`, `17-root-light-review.md`, `18-final-source-manifest.json` tại thư mục bàn giao này.
- `docs/qa/ma-giau-lac/cam02-lifecycle/17-freeze3-report.md`, các result/log/probes/captures prefix17; RED16 giữ nguyên.
- `11-root-independent-and-visual-review.md`, QA14 về menu sau fade; không gọi đó là toàn UI accessibility PASS.

## Chưa nghiệm thu và bước tiếp

PRE12 auditCS6 đã hoàn tất trên geometry cũ không đổi:60samples,0camera mismatch; A grip/pawl ngoài frustum20/20hàng; B camera trong xà/mái10/20hàng; C role/occlusion chưa đủ; per-shotfallback và state cầu/cửa nhà ao còn thiếu. Báo cáo07 `docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-current.md` hash841875eb… giữ nguyên provenance; inventory tắtđèn trong report là trước LIGHT01, đã được thay bằng GREEN17 cho phần torch, không phải đo lại CS6 sau sửa.

Camera/world chưa nhận write trong phiên này. Cần proposal/PRE riêng cho đúng shot/state/fallback và thứ tự hợp đồng02→03 nếu liên quan sharedtypes. Capture-worlds hiện chỉ render previewworld, không chứng minh actualCS6; xem13-cs6-gameplay-proof-readiness.md trước mở proof gameplay. Mission receipts/CS8/legacy/safe-window policy và full campaign/fairness/QA05/08/Gate còn mở.

Không có kết luận toàn game, CS6 lighting/weak GPU, Windows offline file:// hoặc releaseGate. Browser light case chỉ pausedCS1/Skip; weak/phasecấm/dispose có unit, late-pointer grant chưa trực tiếp exercise và được ghi coveragegap. Nguồn giữ STOPWRITE sau bàn giao để bảo toàn bằng chứng.

# Bàn giao: MGL-OPENING-RENDER-PIPELINE-01 — Factory rendering dùng chung

- **Agent:** 02 Gameplay Lead, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái:** **READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN**.
- Ngày02/12/2026; canonical `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi original Documents.

## 1. Tệp đã tạo / chỉnh sửa

| Tệp | SHA256 final |
| --- | --- |
| `src/ma-giau-lac/core/render-pipeline.ts` | `637b9a15c819c6cc306a6430d58b23cf34f59ff464db8151e1e4674081d9935c` |
| `src/ma-giau-lac/core/render-pipeline.test.ts` | `25411f6cc4cf938219572de765ce687358c649af352b7df23958fe68823db8e5` |
| `src/ma-giau-lac/main.ts` | `e4343dbd391c4b40d521f4e9f6fc22d966ca7959362b5618fbc8c81861ab1530` |

Hai tệp core mới, main là existing change duy nhất. Cả ba source byte-exact candidate; **không có sửa sau apply hoặc failed-check retry**. Proposal660ed91f4fb866c40eb59d135bc920ddb90d7c73bbc63ff67a2753adae4fb5fb đã actualClaude OVERALLPASS/CLIExit0; đã đọc toàn review và note40ea5fe5ec43c88b5c16525fddebf0c37ffce69f83a6860590a0773b1313242f trước candidate. Chỉ apply sau Root GO + fresh authority LIMITED_THAW_RENDER_PIPELINE_02 + fresh guard49/inventory36; không tự áp từ PRE khi Freeze10 còn active.

## 2. Ràng buộc và bất biến đã kiểm tra

- Runtime export duy nhất của module mới là createGameRenderPipeline, types readonly local; không contracts/dependency/config mới. Factory chỉ import Three/postprocessing, không world/UI/audio/state/storage.
- Shader source giữ nguyên byte: vertex155bytes SHA2bbf6fe9fef1965761313500169025067f64bba49ed865500f1946251e4a867d; fragment3022bytes SHA9f825aab59d772bd7f2e3c4f502881b18bcdfb5b3c778a9917f259c73883a17a. Main không còn shader/renderer/composer implementation thứ hai, import chính publicfactory.
- Settings antialias/powerPreference/PCF/sRGB/NoToneMapping/exposure, targets/filters/ink thresholds/cel/sepia/vignette không đổi. DPR cap1.5 trả cappedpixelRatio; main vẫn capture DPR một lần. Camera normal+beauty là cùng reference, near/far uniforms refresh từng frame; aspect/projection theo size hiện tại.
- Normal exclusion và scene override được phục hồi trước beauty và trong finally; target/face/mip/autoClear restore khi lỗi. Current readBuffer.depthTexture lấy trước mỗi composer render, không cache across swaps. Optional readback dùng finaldefaultcanvas ngay cùng stack, không preserveDrawingBuffer hoặc rerender; failed readback poison instance/no serial-success như note đã chốt.
- Factory sở hữu renderer/targets/material/pass/timer; borrowed scene/camera/canvas/world/rig không bị dispose. Dispose idempotent, tiếp tục các cleanup còn lại khi disposer throw; init cleanup các handle đã trả. Không hứa chữa private allocations chưa được constructor trả.
- Byteproof text xác minh nguyên các block settings/target helpers/canvas, audio-state-begin-callbacks-input, snapshot/frame gameplay tới trước render. Không kích hoạt opening/VO/campaign/prepareRunDoors caller; không sửa begin/input/audio/save/door/art logic. Existing lateaudioresolve và P1visual không được chữa ngầm.
- **48/48 unrelated SHA256+mtime_ns+size giữ nguyên** theo Freeze10 chứa D03 mới. Namespace đúng36→38, chỉ hai corefiles mới. Final snapshot có51source/config/test entries. Source-after copies readback khớp runtime; không ngoại lệ drift bị bỏ qua.

## 3. Lệnh thực tế và kết quả

Cwd canonical; raw command/cwd/start/end/wall/exit/stdout/stderr lưu từng stage. Tất cả lượt đầu, không failure hoặc retry.

| Stage | Lệnh | Kết quả |
| --- | --- | --- |
|01|`npm test -- src/ma-giau-lac/core/render-pipeline.test.ts`|**Exit0,42/42**, 05:15:52.187→05:15:52.887UTC.|
|02|`npm run typecheck`|**Exit0**, 05:16:07.797→05:16:08.203UTC.|
|03|`npm test`|**Exit0,644/644 tests,17/17 files**, 05:16:08.204→05:16:19.083UTC.|
|04|`node src/ma-giau-lac/ui/check-ui.mjs`|**Exit0**, static contract check.|
|05|`git diff --check`|**Exit0**; hai newfiles cũng có full exactpatch riêng.|

Full644 bao gồm existing602 sau D03 và42renderer mới. Focused tests dùng **mock orchestration**, không WebGL/GPU/luma/VIS acceptance. Coverage gồm same-camera sequence, currentdepth swap, DPR/resize/owned buffers, hidden/override restoration và throw paths, GLbinding/context/error guards, faulted/late calls, cleanup/dispose/initfailure.

**Không chạy npm run build hoặc emit dist**, theo chỉ định Root giữ buildlease; Root chạy build sau handoff. Không browser/native/capture/Claude hoặc sourcewrite ngoài ba paths.

## 4. Artifacts / bằng chứng

`/tmp/mgl-opening-render-pipeline01-implementation/`:

- `before-guard.json`, `apply.json`, `final-manifest.json`: fresh49 before, final48unrelated,51metadata/inventory38, nanosecond nguyên bằng Python integer.
- `main.before.ts`, `source-after/core/render-pipeline.ts`, `source-after/core/render-pipeline.test.ts`, `source-after/main.ts`: exact source trước/sau.
- `renderer.final.patch`, `main-git-diff.stdout.log`: toàn bộ thay đổi, gồm hai untracked additions.
- `shader-and-main-block-byteproof.json`: shader SHA/bytes + từng protected block SHA/bytes/byte-equivalence.
- `01-focused.*` đến `05-diff-check.*`: raw logs và actual result.json, không wrapperExit0 thay kiểm tra.
- `consumer-inventory.*`, `git-status.*`, `artifact-hashes.json`: inventory toàn namespace/tests và SHA256/size artifacts.

## 5. Giới hạn / rủi ro còn lại

Chưa realrenderer component readback, native gameplay regression/capture/selfreview hoặc GPU memory acceptance. Mock RGBA pattern chỉ kiểm metadata/order/ownership, không chứng minh pixels finalcanvas thật. Refactor không tự làm opening/campaign/VO/media-clock hoặc measured20–30s hoạt động; P1torch/contact/visual và Gates giữ mở. Constructor native ném trước trả handle không cho wrapper thu hồi private object không truy cập được; không nâng claim vượt phần đã test.

Theo AGENTS mới02/12, sau thay đổi hiển thị cần capture gameplay thật bằng actualmain/factory và agent **mở xem ảnh**; không gửi Claude ảnh và không thay VIS bằng byteproof/tests/readPixels. Cần QA05 riêng theo đúng sourcefreeze/PRE. 02 không tạo bằng chứng ảnh giả hoặc tự nhận Gate ở handoff này.

## 6. Đầu vào cho bước tiếp theo

Người nhận00/Root→05. Publicfactory và localtypes đã vào source; main đã consume cùng factory nhưng không bật readback trong flow bình thường. Root có thể independenttypecheck/fulltests/UI/diff/build rồi freeze51/inventory38 cho realrenderer/native/capture QA; consumer geometry/luma vẫn cần criteria/PRE riêng. Không apply shadercopy vào harness hoặc inject mainstate. Các phase/control/audio/gameplay data không đổi.

**STOPWRITE / STOPRUN.** Không test/browser/build job của02 đang chạy; chỉ Root đổi authority/ledger/ARCHITECTURE hoặc cấp phần tiếp theo.

# CAM02-CS6-STATE — PRE37b v2, kiểm toán mã chỉ đọc

## Phần chính xác cần duyệt

Rà soát mối nối giữa trạng thái gameplay/lưu và hình học thật của cầu bến ao, cửa nhà bên ao khi kiếm/chạy/replay CS6. Không sửa mã, tests, nội dung, save, mesh/collider/occluder; không chạy gameplay hoặc sửa camera. Root giao một phiên Agent 02 đọc độc lập, trả báo cáo văn bản. Agent 00 độc quyền lưu báo cáo mới `docs/coordination/narrative-campaign/mgl-cam-02/37-state-audit-result.md` bằng exclusive-create, đọc lại và hash; Agent 02 không tự ghi bất kỳ tệp nào. Đây là chẩn đoán trước đề xuất implementation riêng, chưa cấp quyền đổi hợp đồng.

Worktree duy nhất: `C:/Users/phamt/.codex/worktrees/b306/game`. Main checkout `C:/Users/phamt/Documents/game` giữ STOPWRITE.

Tên và đường dẫn manifest chính xác, tương đối với worktree:
`docs/coordination/narrative-campaign/mgl-cam-02/34-freeze8-before-manifest.json`

SHA256 của chính file manifest, đúng 64 ký tự hex, không ghép số lượng tệp:
```text
b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572
```

Manifest là JSON có `files`, mảng 71 bản ghi `{path,sha256,bytes,mtimeUtc}`. Các path là tương đối với worktree. 71 là SỐ TỆP tham chiếu, không phải ID hoặc suffix của hash: gồm 49 tệp mọi loại dưới `src/ma-giau-lac/` (47 TypeScript và 2 tệp không TypeScript), 10 tệp dưới `tests/e2e/ma-giau-lac/`, 12 tệp root config/entry/package. Danh sách 71 path cụ thể được đính cuối proposal. Hash từng file lấy trực tiếp `files[i].sha256` của manifest đã tự hash xác thực như trên, không tự dựng baseline mới.

Quét lại actual pathset từ mọi file đệ quy ở hai thư mục source/e2e trên và mọi root file khớp `index.html`, `package*.json`, `*.config.ts`, `tsconfig*.json`. So exactly với 71 `files[].path` để phát hiện cả file thêm/mất, rồi so hash từng file. 49 source là subset có prefix `src/ma-giau-lac/`, không dùng glob `*.ts` để đếm 49. Hash/pathset trước và sau audit phải khớp manifest; drift thì dừng, không sửa/revert.

Agent 03 (world), Agent 05 (QA) và Agent 07 (spatial) đều đã FINAL STOPWRITE; mọi source/tests/config đang đóng. QA33 đã xong đúng một browser run. Root/QA đã mở bốn ảnh và chấp nhận readability A2 grip/pawl trong phạm vi đó; B/C và lỗi trạng thái vẫn mở.

PRE35 đã dừng: báo cáo `docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-c-angular.md`, SHA256 `e13137dc428375d15f1f6663cd473b13c80702c79a50b018d51cbdae30b7a8cb`. Chỉ một góc C mới được đo: framing/pixels/safety/cage đạt nhưng 8/9 tia nhìn tới mặt lối đạt (một tia gặp bụi sậy), và 12 sample-events của tập cảnh cần giấu chưa có first foreign opaque blocker theo bộ lọc bảo thủ (10 gặp kính đèn/unknown, 2 góc AABBhalo clear). Đây không phải 12 pixel lộ thật và không liên quan acceptance của audit state. Audit37b không tìm góc mới, không thay tiêu chí hay sửa runtime C.

## Dấu hiệu đã có, cần xác minh call chain

- CS6 hiện có câu báo chốt cầu đã gỡ/lối mở, trong ảnh gameplay33 lá cầu vẫn gập; ghi nhận ảnh không tự xác định state-authority hoặc nguyên nhân code.
- `level06-bridge-lever` định nghĩa interaction trong06-ben-ao.ts, action `use` có thể chỉ đi nhánh cue âm thanh. Cần đọc chính xác main/progression và spec trigger, không kết luận chỉ từ tên.
- DOOR_IDS hiện gồm village-gate,house-front,pond-house-front,pond-house-room; ghost-graphs dùng hai pond IDs. Cần kiểm liệu cả hai có actual DoorRuntime, target, mesh bản lề, collider, occluder và update từ cùng state hay chỉ tồn tại trong graph/save. Root rg hiện thấy createDoor callsites trong world/index.ts và code dùng IDs; chưa coi thiếu chuỗi literal là bằng chứng đủ.

## Cách kiểm toán đã khóa

Đọc docs/README.md, ARCHITECTURE.md, QUALITY-GATES.md, docs/agents/02-gameplay-developer.md, LEASES/TEAM; spec và implementation plan CAM02/CS6 liên quan trong docs/superpowers, không đọc lại toàn repo không cần thiết. Dùng rg toàn src/ma-giau-lac và tests để lập đủ definitions/consumers cho lever,foldbridge,pond-door IDs,WorldContext/RunState/SaveData,progression/clue-pond-brothers và CS6 trigger. Đọc đúng các hàm gọi, không suy semantics từ grep. Đọc contracts.ts/main.ts/core state/save/progression/door-input,world index/doors/level05/06 và tests liên quan; không khởi động app/importworld để đo lại hình học.

Lần theo từng trạng thái: newgame→trước kiếm pond clue→nhận clue/CS6 tự chạy→CS6 finish/Skip→E lever/door→Pause replay→Continue sau load→retry checkpoint. Với mỗi bước, chỉ báo việc code thực làm với RunState/savedata và mesh/collider/occluder/target. Ghi NOTPROVEN nếu không đủ static evidence; không giả screenshot hay function execution. Đặc biệt chỉ ra CÁI GÌ hiện là source-of-truth để cầu hạ/cửa mở; nếu spec không định nghĩa rõ thì nêu mơ hồ thay vì tự thêm persistent bit hoặc trigger.

Đối chiếu bất biến: keyma-giau-lac-save-v1/đúngproduct/version; không nhận save ngoại lai; cửa0°/18°Q/90°E, E hủyQ, Q khi mở bỏ qua; transform/collider/occluder đồng bộ; disposal geometry/material/texture/events đúngownership; offline. Không đổi bất biến, narrative, actorAI hoặc safe-window policy. Không lấy code audit thay mesh physics/visual/Gate.

Kết quả gồm: (1) call-chain bảng references file:line và runtime semantics hiện tại, (2) findings P0/P1/P2 thật với một thao tác cụ thể người chơi gặp, ảnh33 chỉ làm bằng chứng quan sát đã có, (3) tests hiện có/thiếu nhưng không chạy lặp325/48/36 hay browser cũ, (4) lựa chọn sửa nhỏ nhất căn cứ spec, rõ tradeoff và phần chưa biết, (5) mọi API/type/name/save key dự kiến đụng cùng đầy đủ consumers, và (6) thứ tự leases đề xuất hợp đồng02 trước nếu cần→world03 consumers→main/core02→QA05→spatial07/reviewer08. Đây chỉ thứ tự đề xuất để00 soạn PRE implementation; không dispatch bất kỳ writer nào.

Guard actual paths+hash71/49 trước/sau đúng freeze8 và manifest hash; source/tests/config bất ngờ đổi thì dừng báo, không revert. Chỉ commands read-only rg/Get-Content/git diff/hash với exit thật; không npmtest/build/browser/grid/nativegeometry đã làm xong. Trả handoff audit đầy đủ và FINALSTOPWRITE.00 lưu/readback/hash báo cáo trong lease điều phối, ghi ClaudePASS37 trước giao đọc. Mọi phương án implementation phải có PRE mới đúng phạm vi trước sửa; không tự sửa narration để che state bug, không thay đổi SaveData/DOOR_IDS ngay trong audit. Không ảnh gửi Claude, không commit/merge/mainwrite/release. SauPASS tự chạy audit theo phạm vi, không hỏi xác nhận chung.


## Phân loại và giới hạn bằng chứng

Theo `docs/QUALITY-GATES.md`, Mục 1 “Phân loại mức độ lỗi (Severity)”: P0 bao gồm cửa 3D lệch giữa hình học hiển thị, Box3 và occluders hoặc vi phạm công bằng ma; P1 bao gồm lối kẹt và các lỗi nghiêm trọng liệt kê ở mục đó; P2 là polish nhỏ. Mục 2, dòng Gate 2 yêu cầu nhà hai phòng có cửa0°/18°/90°, gameplay/progression và QA/spatial độc lập. Audit chỉ áp quy định khi có call-chain/bằng chứng cụ thể, không tự đặt Gate PASS hoặc gọi một quan sát ảnh là physics proof. Nếu tác động/chứng cứ chưa đủ để xếp severity thì ghi NOTPROVEN/cần kiểm thực tế và lý do.

Đầu ra duy nhất Agent 00 sẽ ghi sau khi nhận handoff Agent 02:
`docs/coordination/narrative-campaign/mgl-cam-02/37-state-audit-result.md`
Không trùng report07 hoặc QA05; source/test/config vẫn không được phép ghi. Thời điểm audit kết thúc và source guard phải tường minh. Không chạy lặp các stages đã xong.

## 71 đường dẫn thuộc baseline manifest

- `index.html`
- `package-lock.json`
- `package.json`
- `playwright.cam02-baseline.config.ts`
- `playwright.cam02-local.config.ts`
- `playwright.config.ts`
- `playwright.ma-giau-lac.config.ts`
- `src/ma-giau-lac/audio/audio.test.ts`
- `src/ma-giau-lac/audio/index.ts`
- `src/ma-giau-lac/audio/textures.ts`
- `src/ma-giau-lac/audio/zones.ts`
- `src/ma-giau-lac/content/narrative.test.ts`
- `src/ma-giau-lac/content/narrative.ts`
- `src/ma-giau-lac/contracts.ts`
- `src/ma-giau-lac/core/cutscenes.test.ts`
- `src/ma-giau-lac/core/cutscenes.ts`
- `src/ma-giau-lac/core/door-input.test.ts`
- `src/ma-giau-lac/core/door-input.ts`
- `src/ma-giau-lac/core/ghost-graphs.ts`
- `src/ma-giau-lac/core/ghost-vision.test.ts`
- `src/ma-giau-lac/core/ghost-vision.ts`
- `src/ma-giau-lac/core/ghost.test.ts`
- `src/ma-giau-lac/core/ghost.ts`
- `src/ma-giau-lac/core/player.test.ts`
- `src/ma-giau-lac/core/player.ts`
- `src/ma-giau-lac/core/progression.test.ts`
- `src/ma-giau-lac/core/progression.ts`
- `src/ma-giau-lac/core/state.test.ts`
- `src/ma-giau-lac/core/state.ts`
- `src/ma-giau-lac/flashlight/composition.test.ts`
- `src/ma-giau-lac/flashlight/flashlight.test.ts`
- `src/ma-giau-lac/flashlight/geometry.ts`
- `src/ma-giau-lac/flashlight/index.ts`
- `src/ma-giau-lac/main.ts`
- `src/ma-giau-lac/ui/check-ui.mjs`
- `src/ma-giau-lac/ui/index.ts`
- `src/ma-giau-lac/ui/style.css`
- `src/ma-giau-lac/world/cutscenes.test.ts`
- `src/ma-giau-lac/world/cutscenes.ts`
- `src/ma-giau-lac/world/doors.test.ts`
- `src/ma-giau-lac/world/doors.ts`
- `src/ma-giau-lac/world/index.ts`
- `src/ma-giau-lac/world/levels/01-cong-tre.ts`
- `src/ma-giau-lac/world/levels/02-gieng.ts`
- `src/ma-giau-lac/world/levels/03-san-dinh.ts`
- `src/ma-giau-lac/world/levels/04-ngo-sau-dinh.ts`
- `src/ma-giau-lac/world/levels/05-nha-ben-ao.ts`
- `src/ma-giau-lac/world/levels/06-ben-ao.ts`
- `src/ma-giau-lac/world/levels/07-mieu.ts`
- `src/ma-giau-lac/world/levels/08-loi-ra.ts`
- `src/ma-giau-lac/world/levels/apron.ts`
- `src/ma-giau-lac/world/levels/context.ts`
- `src/ma-giau-lac/world/levels/index.ts`
- `src/ma-giau-lac/world/levels/layout.test.ts`
- `src/ma-giau-lac/world/levels/layout.ts`
- `src/ma-giau-lac/world/world.test.ts`
- `tests/e2e/ma-giau-lac/cs6-route.spec.ts`
- `tests/e2e/ma-giau-lac/cutscene-lifecycle.spec.ts`
- `tests/e2e/ma-giau-lac/cutscene-light.spec.ts`
- `tests/e2e/ma-giau-lac/cutscene-ui.spec.ts`
- `tests/e2e/ma-giau-lac/doors.spec.ts`
- `tests/e2e/ma-giau-lac/first-slice.spec.ts`
- `tests/e2e/ma-giau-lac/rendering.spec.ts`
- `tests/e2e/ma-giau-lac/story-progression.spec.ts`
- `tests/e2e/ma-giau-lac/test-support.ts`
- `tests/e2e/ma-giau-lac/ui.spec.ts`
- `tsconfig.json`
- `tsconfig.ma-giau-lac.json`
- `vite.config.ts`
- `vitest.config.ts`
- `vitest.ma-giau-lac.config.ts`

# Kiểm toán chỉ đọc CAM03A cho Root/00

- Ngày: 2026-11-30. Vai trò: audit hỗ trợ, KHÔNG phải Agent08 ký Gate, KHÔNG phải Claude PRE.
- Workspace nguồn duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- Input proposal v1 SHA256 `72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7`; CAM01 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; CAM02 final `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff`.
- Freeze3 được giữ: không ghi repository, không chạy suite/typecheck/build/E2E/browser/render, không gọi Claude. Chỉ artifact này được ghi vào `/tmp`.
- Kết luận: **CẦN SỬA/CHỐT ba điều kiện hợp đồng B1–B3 trước khi coi proposal đủ rõ để PRE/triển khai 03A**. Đây là blocker của đề xuất API/acceptance, không kết luận ba lỗi đã tồn tại trong campaign runtime (runtime chưa có). Không mở Gate hoặc cho activation.

## B1 — Dispatcher/migration mới chưa khóa rõ payload pha hai schema; nhận định legacy tự loại mọi campaign payload là quá rộng

**Vị trí:** proposal dòng 141–142, 175, 192–194, 237; source thật `core/state.ts:42–52,83–108`; đường đang dùng `main.ts:7,234–244,275–278`.

- Điểm đúng: serializer campaign canonical được đề xuất chỉ tạo `state.progress/playTimeSeconds`, nên riêng payload canonical ấy không qua `isRunState`. Probe trong bộ nhớ xác nhận canonical campaign bị parser legacy reject.
- Nhưng parser legacy không đọc top-level `schema` (`state.ts:104–108`), không reject object fields lạ, và `cloneRunState` spread nguyên state/doors/ghost (`42–52`). Legacy hợp lệ thêm `schema:'campaign-1'`, `schema:'campaign-999'`, `schema:null` đều được nhận; thêm cả `state.progress` tạo polyglot cũng được nhận và progress lạ được giữ. Camera/key/frustum dư cũng được giữ nếu ở state/door/ghost.
- Proposal nói dispatcher mới cấm fallback khi marker hiện diện, là hướng đúng. Tuy nhiên “strict campaign validation” và “copy whitelist unknown properties” chưa quyết định rõ campaign+legacy siblings hoặc legacy không marker nhưng có `state.progress/completedMissions/providedIntros` sẽ bị reject hay bị strip/migrate về gate/well. Dùng ngay parser legacy rồi adapter sẽ chấp nhận trường hợp markerless polyglot; dùng `parseRunSave` trước khi kiểm marker cũng làm mất marker ở kết quả và mở đường hạ schema. API công khai `migrateOwnLegacySave(save: SaveData)` cần cùng guard, không là lối bỏ qua dispatcher.

**Điều kiện đóng B1:** chốt chính sách raw-object trước mọi parser/adapter: kiểm sở hữu `schema` (không dùng truthiness); marker có nhưng khác campaign-1, null/sai kiểu thì reject; marker đúng không bao giờ fallback; campaign/legacy shape trộn hoặc markerless có reserved campaign structural fields phải reject thay vì hạ schema. Chốt riêng unknown nonreserved object fields: reject hay whitelist-strip ở từng schema, nhưng tuyệt đối không mang vào output và không dùng để chọn tiến trình. Adapter mới chỉ nhận validated canonical legacy qua cùng guard hoặc tự chạy raw guard tương đương; không đọc field đã bị parser legacy vô tình giữ như quyền campaign.

**Case phải thêm:** known/unknown/null/false/empty marker trên legacy-valid body; campaign marker với legacy siblings; no-marker legacy+progress; direct migration input có marker/extra fields; unknown fields ở envelope/state/progress/arrays/doors/ghost; output không giữ reference/field lạ. Có thể thêm các test này dưới module campaign mới mà không sửa parser legacy trong 03A.

**Giới hạn:** không yêu cầu phá phạm vi để sửa `core/state.ts` hoặc main trong Freeze3/03A. Đó là permissive behavior đã có. Cần thu hẹp câu dòng192 và ghi rõ chỉ dispatcher mới được bảo vệ; default legacy Continue chưa được harden cho schema ở 03A. Không suy rằng additive module đã sửa đường main hiện hành.

## B2 — Cần chốt điểm cắt transaction resolved → exit; “fresh observation” hiện chưa được biểu diễn/kiểm chứng ở pure API

**Vị trí:** proposal dòng 88–89, 104–128, 139, 235; CAM01 `141,149–152`; CAM02 `141–148,201`.

- Bảng đúng khi yêu cầu player body thật tại exit SAU resolved. `CampaignObservation` chỉ chứa phase/input/hunt/boundary strings, không chứa generation/sample order/authority lifetime. Dòng121 tự nhận DTO trusted và để generation stamp cho integration sau; dòng125/128 cấm stale observation. Đây là ranh giới tin cậy hợp lý nếu không claim pure core đã xác thực provenance.
- Ambiguity có thể gây ending sớm ngay trong reducer: input n6/M7 chưa resolved, event `shrine-resolved`, observation cùng lần gọi đã chứa `exit-player-trigger`. Nếu apply event rồi chạy fixed-point bằng cùng observation theo dòng124–126, n6→n7→n8; trong khi observation được lấy trước commit resolved, không thỏa dòng128. Kể cả guard cùng lần gọi, pure signature hiện tại không phân biệt một object observation cũ được gửi lại sau restore với sample body mới có cùng giá trị.

**Điều kiện đóng B2:** ghi cứng `shrine-resolved` transaction dừng ở n7/CPshrine-resolved; không được tiêu thụ exit predicate của observation đi kèm để kết thúc. Exit cần một re-evaluate từ sample player-body sau commit resolved và sau trả quyền input. Chốt ngay phương án phạm vi: (a) 03A chỉ bảo đảm guard transaction, còn provenance/freshness liên-call là precondition của trusted caller và acceptance stale/cinematic/restore chuyển rõ sang PRE integration; hoặc (b) bổ sung context/epoch/sample ordering thuần, không serialize, đủ để test stale liên-call. Không cần giả token bảo mật hoặc thêm exit flag bền vững trùng completedMissions.

**Case phải thêm:** n6 + `shrine-resolved` + exit boundary trong cùng observation chỉ ra n7, không ending; resolved giữ qua restore nhưng không tự exit từ observation cũ; sample live mới với body vẫn đang overlap hợp lệ mới được n8 một lần, không bắt rời-vào lại. Chỉ source runtime/integration mới chứng minh được sample đến từ body chứ không camera.

## B3 — Capability restore/save cho resolved và mỗi bước cascade chưa có predicate đủ tường minh

**Vị trí:** proposal dòng 148–158,175,212–219,222,238; `contracts.ts:121–128`; CAM01 `53–58,141–143`.

- Mục9 yêu cầu restore kiểm “active/completed-needed mission + exact checkpoint + mọi fact”, và đặc biệt `resolved→exit-open`. Nhưng manifest chỉ có `worldFacts` là hai route facts; `exit-open` không thuộc enum, còn `realPlayerExitTrigger` chỉ được mô tả là hỗ trợ trigger body. Không có semantics hiện hành nói cờ này cũng bảo đảm apply/restore trạng thái cổng mở. Vì thế một manifest có trigger/cp/mission nhưng không thể khôi phục cổng mở chưa có predicate canonical rõ ràng để reject resolved save.
- Test dòng238 còn đòi missing boundary/exit support phải reject restore/save/mutation, trong khi mục9.1 không chỉ ra boundary nào bắt buộc theo n hoặc khi completed, và không chỉ ra kiểm capability theo state đầu hay state đích của mỗi bước fixed-point. Nếu chỉ kiểm state đầu, bước n2→n3 có thể commit CP rear-lane mà manifest chưa hỗ trợ. Không nên để consumers tự đoán bảng khác nhau.

**Điều kiện đóng B3:** chốt một hàm/bảng requirements thuần dùng lại cho reducer/restore/save, liệt kê tối thiểu missions/checkpoint/boundaries/earned route-facts/tutorial/name/exit cần ở n0..8 và sau từng bước dự kiến. Chốt một capability hoặc semantics gộp có tên rõ để xác nhận áp/khôi phục `resolved→exit-open`, không chỉ phát exit event. Mọi mutation/cascade chuẩn bị state đích trước, fail-closed trước khi commit unsupported CP/fact/exit, trả clone độc lập; ghi rõ partial earned-paper có được giữ trong kết quả hay rollback toàn transaction, sao cho caller không mất giấy đã được công nhận.

**Case phải thêm:** n7 và n8 với manifest có body trigger nhưng thiếu khả năng restore cổng mở; thiếu exact CP/earned route fact; đủ state đầu nhưng thiếu capability của bước cascade tiếp theo; lý do capability-blocked/unsupported-world không trả save một phần hoặc ghi storage. Nếu completed restore không cần dựng world thì ghi rõ exemption thay vì tự suy, nhưng không được respawn/ending sai. Chưa cần tọa độ/geometry trong 03A.

## Các phần không tìm thấy blocker riêng trong thiết kế hiện tại

- **Tutorial/nonlethal:** bảng n0/n1 và guard lethal n>=2 đến n<=6 tại proposal78–98 khớp CAM01 62,83–89,94–100. CS2 không cấp tutorial; giấy well không tự mở săn; tutorial receipt từ hai cơ hội gameplay và vẫn an toàn khi tới yard sớm. Hình/actor/timing thực phải kiểm ở integration, không suy từ boolean.
- **Hunt/cascade:** proposal84/86,124–126 không coi unknown là inactive, giữ giấy yard/pond khi săn active, không bắt chờ hunt xuất hiện; fixed-point tuần tự dừng ở missing paper/name/exit, công nhận tuyến tương đương. Ngoài B2/B3, không thấy lý do buộc cấm cascade hoặc ép đi ra-vào boundary.
- **Provided vs suppression/replay:** proposal179–188 phân biệt start receipt với cơ hội auto bị suppress; restore không giả đã xem, replay chỉ unlocked, không quest credit, candidate latest và không queue lịch sử. Nên chốt validation mode auto/replay của mark API nhưng không đòi quay lại field `seen`.
- **Advanced migration bảo thủ:** proposal200–208 chủ ý block prefix2/3 và ending, không bịa tutorial/resolved/drop papers, không tự ghi storage. Chấp nhận được cho pure 03A chưa activation; đây là giới hạn sản phẩm cần Root/Claude chốt, không phải importer đã hỗ trợ toàn bộ own legacy.
- **Mapping legacy chưa tổng quát (cần làm rõ nhưng thấp hơn B1–B3):** `parseRunSave` chấp nhận prefix1/well với `phase:'menu'` (`state.ts:19,83–101`), còn bảng201 chỉ liệt kê playing/paused/dead. Cần thêm map bảo thủ hoặc explicit migration-blocked/default reject giữ bytes; không fallback gate khi một tổ hợp valid chưa có dòng. `caught` là GhostPhase, không phải GamePhase (`contracts.ts:34–36`); sửa diễn đạt “phase ending/caught+ending” dòng203 để không có nhánh suy resolved.
- **Default first slice:** proposal20–31 giữ nguyên RunState/SaveData/phase/landmark/door shapes, không main import/storage/new feature flag. Source main thực chỉ dùng legacy loader/save và reset world.spawn (`main.ts:7,234–244,275–301`); GameWorld chưa có checkpoint/campaign capability (`contracts.ts:121–128`). Gói additive chưa activation không làm mất legacy Continue và không được đưa campaign vào đường begin này. Không tìm thấy core/campaign-* trong filesystem hiện tại.
- **Không vượt Gate:** giữ freeze, PRE đúng 03A và Root thaw/lease trước write; contracts→pure modules→consumers theo proposal265–271. Các chưa có: AI/ending/reader, checkpoint thật, 8 tracks, camera/input arbiter, shot/light proof, runtime campaign/visual/Gate. Audit này không thay QA05/07/06/08 hoặc review Claude.

## Bằng chứng và giới hạn thực thi

- Đã đọc AGENTS, README, ARCHITECTURE, QUALITY-GATES, LEASES, design/plan gốc, CAM01/CAM02 final, proposal toàn văn, contracts/state/progression, main/UI và các hit state/progression/E2E liên quan. Đọc authority `SOURCE_FREEZE_3_ISOLATED_RUNTIME`, `gatePassed:false`.
- Các lệnh đọc/hash: `pwd`, `rg --files`, `rg -n`, `nl`, `sed`, Python stdlib SHA256 — Exit0. Không test suite, không npm/typecheck/UI/E2E/build, không browser/Claude.
- Probe parser nhẹ chỉ chạy source thật trong bộ nhớ Node v26.13.1: `node:module.stripTypeScriptTypes` loại type, thay resolution import `../contracts` bằng exports runtime từ contracts cùng hash; không ghi file và không sửa logic parser. Exit0. Đây không phải npm test hoặc xác nhận campaign đã implement.
- Lần thử probe đầu qua import `typescript` thất bại Exit1 (`ts.ModuleKind` undefined), trước khi gọi parser; đã thay bằng builtin type-strip và chỉ báo kết quả Exit0 của probe thứ hai. Không che lỗi hoặc claim mọi lệnh đều Exit0.

| Probe legacy parser thật | Kết quả |
| --- | --- |
| Canonical campaign-1 shape mới | reject |
| Legacy hợp lệ + schema campaign-1 | accept |
| Legacy hợp lệ + schema campaign-999 | accept |
| Legacy hợp lệ + schema null | accept |
| Polyglot schema campaign-1 + valid legacy state + state.progress | accept; progress dư được giữ |
| Markerless legacy + state.progress | accept; progress dư được giữ |
| State.camera + door.transientKey + ghost.frustum lạ | accept; cả ba field dư được giữ |

## Hash trước/sau và kiểm Freeze3

Các hash trước bên dưới được đo trong lần đọc đầu của audit; hash sau được đo ngay trước khi ghi báo cáo. 12/13 đầu vào giữ nguyên. `docs/README.md` đổi bởi writer ngoài audit: thêm chỉ mục CAM02/cutscene ở dòng16; đã đọc lại phần mới, không ghi đè hoặc revert. CAM01/CAM02/proposal và runtime inputs không đổi. Đây là cập nhật tài liệu chỉ mục, không vi phạm Freeze3 runtime/tests/config; Root cần đối chiếu writer của cập nhật tài liệu này.

| Tệp | SHA256 trước | SHA256 sau | Kết quả |
| --- | --- | --- | --- |
| `AGENTS.md` | `e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25` | `e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25` | khớp |
| `docs/README.md` | `13ba62a521d2a04ea6d06f92a1c402e78487caae9409c7849d85a4be608be1f1` | `0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c` | ĐỔI |
| `docs/ARCHITECTURE.md` | `995801495924246834c15265287edf3d11ed04c88c66bcc54957d47343475441` | `995801495924246834c15265287edf3d11ed04c88c66bcc54957d47343475441` | khớp |
| `docs/QUALITY-GATES.md` | `509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949` | `509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949` | khớp |
| `docs/coordination/LEASES.json` | `73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686` | `73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686` | khớp |
| `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md` | `d6affd828556695f5194726f488407ae84c6aa31ed9f75dd6871d60fba3e1afa` | `d6affd828556695f5194726f488407ae84c6aa31ed9f75dd6871d60fba3e1afa` | khớp |
| `docs/superpowers/plans/2026-11-29-ma-giau-lac.md` | `96d74c2264df4c4a0e6d1d848704aeb76a62e2fd99e372d4d7946eb29040517e` | `96d74c2264df4c4a0e6d1d848704aeb76a62e2fd99e372d4d7946eb29040517e` | khớp |
| `docs/superpowers/specs/2026-11-30-ma-giau-lac-campaign.md` | `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03` | `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03` | khớp |
| `docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md` | `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff` | `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff` | khớp |
| `/tmp/mgl-campaign-contract-proposal-v1.md` | `72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7` | `72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7` | khớp |
| `src/ma-giau-lac/contracts.ts` | `e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698` | `e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698` | khớp |
| `src/ma-giau-lac/core/state.ts` | `b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46` | `b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46` | khớp |
| `src/ma-giau-lac/core/progression.ts` | `ba5a1590f5a9b27ed5758721268043e93ec0a40f0b198a9c850923a6c63bf87a` | `ba5a1590f5a9b27ed5758721268043e93ec0a40f0b198a9c850923a6c63bf87a` | khớp |

Đối chiếu thêm **37/37** tệp runtime/tests/config của `SOURCE-AUTHORITY-ISOLATED.json.currentSourceHashes`: khớp toàn bộ. Đây là so với canonical freeze manifest, không gọi chúng là hash before tự đo cho toàn bộ 37 tệp. Sai khác: `[]`.

Báo cáo kết thúc ở audit. Không tự sửa proposal, không cấp quyền source write và không triển khai CAM03A.

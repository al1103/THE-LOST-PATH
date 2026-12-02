# MGL-CAM03B-ARRAY-01 — đóng DATA-B1-01 trước activation

- Ngày 2026-12-01; Lead02, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái: READY_FOR_ROOT_PRE — READ-ONLY / STOP.** Chưa Claude PRE, chưa source write/thaw, chưa test/compile/build/probe mới, chưa DATA PASS hoặc Gate PASS.
- Workspace duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; `SOURCE_FREEZE_5_CAM03A_DATA_REVIEW` vẫn ACTIVE. Chỉ tạo proposal/candidate/patch/guard dưới `/tmp`. Không ghi thư mục chính hoặc source/docs/config trong worktree; không commit/push.
- Đây là prerequisite DATA cho yêu cầu âm thanh + video cốt truyện khi Bắt đầu rồi tự tiếp game. Không triển khai media hoặc activation trong phần sửa này.

## 1. Bằng chứng gốc và phạm vi cần đóng

Đã đọc AGENTS/PRE/single-writer rules, LEASES, current authority, source/test thật và báo cáo08 đúng SHA256 `2c8208da103e0f6fd56785f8701c6e66804659749882063e6a4d5ff0a318e2e1` tại `docs/reviews/ma-giau-lac/milestone-cam-03-data-review.md`.

Bằng chứng08 đã thực thi, **không chạy lại để lấy kết quả**: `/tmp/mgl-cam03-data08-review/independent-results.json` ghi Exit1/BLOCKED,22.578 checks với12 failures B1; repro tối giản `/tmp/mgl-cam03-data08-review/inherited-array-repro.json`. Hai đường lỗi độc lập:

1. Raw jsonTree nhận custom-prototype/sparse arrays thiếu own index data. Direct migration stringify materialize inherited well/clue; direct restore cũng nhận mission/clue/fact/receipt từ index kế thừa. Prototype getter đã thực sự bị gọi2lần trong bằng chứng08.
2. Public `validateCampaignProgress(unknown)` dùng input iterator/methods để xác thực, sau đó lại đọc mảng input. Own iterator/every có thể giả prefix; own iterator có thể che future receipt cs8, để output không validate lại được.

Không gộp đây thành lỗi JSON text thông thường hoặc default legacy parser. Parser/main legacy vẫn ngoài phạm vi hardening. B2 resolved hard stop/caller freshness và B3 atomic/capabilities không được thay semantics.

## 2. Candidate chính xác và lease

**Patch đầy đủ:** `/tmp/mgl-cam03b-array-fix-candidate.patch`

**SHA256:** `c85c4ee5501bef788f0d5eb6a850bd7f81e0c1632d13bafc4038072926a2e03c`

Candidate raw copies và metadata ở `/tmp/mgl-cam03b-array-fix-candidate/`. Chỉ bốn tệp được đề nghị thaw sau PRE:

| Tệp dưới src/ma-giau-lac/core | Base SHA256 freeze5 | Candidate SHA256 |
| --- | --- | --- |
| campaign-progress.ts | 4373be8e753f13134384d1a836f2ca3b47840ff4de4f1e32bb9321de275e4178 | 73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519 |
| campaign-save.ts | 18fed1091342934f4c0c32335646fc6346a03bed93ff3dea5a429550e4441b33 | e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b |
| campaign-progress.test.ts | 881e082235ef0d1c18d2b74854d8fed88f376a66fc16705ad5e99fb23cb7d3a1 | 18b875614ccaaa7f7040195909d40b8159747a7e94ef69cd66e19de1a14685be |
| campaign-save.test.ts | 997c9f5bbfbe5b427733c79737da1e8e00943f8fcaa3c99838078705485f1395 | ca272c427881c899ac51d6825ab6ecf51119f3d71f046992d2aa5453dc7261c1 |

Không contracts/schema/export-shape changes, không module mới; không intros/main/state/progression/content/world/UI/audio/flashlight/config/QA changes. Không có consumer production mới hoặc activation ngầm. Các helper mới là private trong progress; save tiếp tục phụ thuộc progress/intros/state theo chiều đã có, không vòng import.

`git apply --check /tmp/mgl-cam03b-array-fix-candidate.patch` đã chạy **Exit0**, chỉ kiểm hunk trên source base, không apply/compile/test candidate. Không coi đó là runtime/data acceptance.

## 3. Cách sửa trong candidate

### 3.1 Standalone validator: own descriptors → detached member arrays

- Thay boolean typeguard `members` bằng private `memberValues`, trả mảng copy mới hoặc null. Không trả boolean rồi tiếp tục đọc mảng chưa tách.
- Chỉ nhận array có prototype chính xác `Array.prototype`. Custom/subclass/null-prototype arrays bị từ chối, kể cả dense; đây là lựa chọn plain-array bảo thủ. Plain frozen arrays vẫn nhận.
- Đọc own descriptor của length và từng `String(i)`. Chỉ own **data** descriptor với own `value` được dùng; không getter/index kế thừa/hole. Length enum array không được vượt số ID cho phép trước vòng lặp, tránh đọc indices không cần thiết. Không yêu cầu enumerable/writable/configurable, nên nonenumerable/frozen own data indices vẫn hợp lệ.
- Mỗi own numeric value phải là primitive string thuộc enum cho phép, unique; dùng mảng copy nội bộ để kiểm trùng. Không `new Set(input)`, `Array.from(input)`, input spread/slice, `.call(input)`, structuredClone hoặc JSON roundtrip để sanitize.
- Lấy cả tám required progress fields — arrays và flags/checkpoint/suppression — qua private `ownDataFields` và own data descriptors. Không đọc `value.completedMissions` hoặc required-field getter trước sanitizer; không dùng inherited progress fields.
- Prefix/count/filter/includes/canonical output chỉ query các arrays copy hoặc constants nội bộ. Không gọi iterator/every/includes/filter/constructor/toJSON thuộc input. Named/symbol method/getter extras không tham gia authority của validator và không được mang sang output; không gọi chúng để “làm sạch”. Actual numeric values vẫn phải hợp lệ, nên own iterator không thể che cs8 hoặc mission8.
- Unknown benign data extras vẫn được strip. Accepted output là canonical plain data, validate lại cùng giá trị, arrays độc lập với input. Việc strip extras ở standalone validator không nới raw JSON guard: raw symbols/functions/accessors tiếp tục bị từ chối như cũ.
- Descriptor operations ném lỗi thì helper fail-closed. Không claim descriptor APIs vô hiệu mọi Proxy trap hoặc chứng minh provenance runtime.

### 3.2 Các caller của members phải dùng copy thật

Không để một typeguard “an toàn” rồi `.includes` lại trên mảng input:

- `checkCampaignCapabilities` lấy required fields bằng own data descriptors, copy bốn enum arrays rồi chỉ dùng copies cho requirements membership. Không gọi capabilities.*.includes do input cung cấp. Schema/revision/booleans và requirements n0..8 giữ cùng semantics trên manifest canonical hợp lệ.
- Reducer snapshot required observation fields và playerBoundaries copy, rồi đưa một observation plain-data mới vào boundary step. Own includes của input không thể tạo boundary credit. Event/predicate/atomic rollback/candidate suppression/resolved hard stop không đổi.
- Canonical typed CampaignProgress của mutation/selectors vẫn là precondition v2; việc sửa unknown/raw entry không thêm epoch/physics proof hoặc thay quyền trusted caller. Không mở rộng thành sửa toàn bộ runtime/AI/clone chính sách.

### 3.3 Raw jsonTree trước stringify/direct restore

- Với mọi raw array, trước recursion/stringify: prototype phải là Array.prototype; own length descriptor hợp lệ; mọi index 0..length-1 phải là own data descriptor. Không dùng inherited getter/value để materialize thành own authority.
- Chặn custom prototype còn đóng đường inherited toJSON trên dense array trước `JSON.stringify(raw)` của legacy adapter. Chỉ kiểm own indices mà cho custom prototype qua là chưa đủ.
- Duyệt own descriptor tree hiện có tiếp tục giữ: reject symbols/functions/accessors/cycles/non-JSON data; structural scan vẫn nhìn mọi own property name, kể cả nonenumerable/extras để chặn đúng chín reserved keys. Không chỉ sanitize indices rồi bỏ reserved scan.
- Dùng `Object.hasOwn(descriptor,'value')` cho data descriptor checks, gồm schema marker; không lấy inherited `value` của descriptor làm dữ liệu.
- Unknown nonreserved JSON-compatible extras vẫn bị whitelist-strip ở canonical output; API marker/dispatch/no-fallback, discriminator/version/key, gate/well mapping, advanced/ending preservation-block giữ nguyên. Không sửa parser legacy/default main.

## 4. Regression và acceptance cần thực thi SAU PRE/thaw

Candidate thêm hai describe groups chứa DATA-B1-01, đủ mười hai ca gốc08:

| Ca gốc08 | Candidate test coverage | Kết quả yêu cầu trên source mới |
| --- | --- | --- |
| 2 raw legacy inherited arrays, data/getter | it.each false/true trong save tests | invalid-save; own indices vẫn thiếu; getter counter0, không materialize well/clue |
| 4 direct campaign restore arrays | bốn fields trong save tests | invalid-save cho mission/clue/fact/receipt kế thừa |
| 4 standalone inherited arrays | bốn fields trong progress tests | null, không canonicalize inherited authority |
| future receipt iterator spoof | standalone cs8 stored/cs1 yielded | null, iterator không được gọi |
| fake prefix iterator+every | stored mission8/yield M1/own every true | null, cả hai hooks không được gọi |

Edges thêm, không thay assertion để né lỗi:

- Inherited index getter cho cả bốn field ở restore và validator; counters0.
- Required progress field getter và own numeric getter; reject không gọi.
- Own every/includes/filter/iterator/constructor/toJSON getter/method extras không được dùng để ra quyết định. Với actual dense values hợp lệ ở standalone validator, kết quả đúng canonical values, extras bị strip và counters0.
- Capability missing M1 không được own includes biến thành ready; empty boundary không được own includes biến thành traversal. Cả hai kiểm trên detached copies.
- Dense custom prototype có inherited toJSON bị chặn trước stringify/getter call. Raw own index/extra accessors bị chặn không gọi.
- Plain frozen arrays và nonenumerable OWN data indices được nhận; benign nonreserved data extras bị strip, không alias; accepted output revalidate/restore idempotent.
- Nonplain/null-prototype arrays bị reject; oversized sparse enum case chỉ length9 + getter counter, **không** tạo/iterate mảng nhiều tỉ phần tử khi chạy red trên baseline.
- Giữ nguyên toàn bộ tests v2 đã có cho nine reserved/nonenumerable keys, marker matrix, roundtrip, phases/migration boundaries, B2/B3, intro suppression/replay và IO traps.

Các tests và candidate chưa được chạy/compile. Không chuyển BLOCKED của08 thành PASS dựa trên đọc code hoặc patch-apply-check.

## 5. Thứ tự triển khai sau Root PRE PASS, ledger và thaw

Root gửi đúng proposal + **full patch SHA trên** cho Claude. Chỉ sau PASS của bản hiện tại, ledger/thaw đúng bốn path và fresh guard đạt mới02 tự làm tiếp, không hỏi lại user:

1. Kiểm nguồn base SHA/mtime/inventory44; không có writer khác hoặc target drift. Nếu drift không overwrite/revert; báo Root.
2. Apply **chỉ hai test-file hunks** từ full patch đã duyệt bằng git apply --include cho đúng hai .test.ts paths. Chưa apply runtime hunks.
3. Chạy targeted red:

```sh
npm test -- src/ma-giau-lac/core/campaign-progress.test.ts src/ma-giau-lac/core/campaign-save.test.ts -t DATA-B1-01
```

Đọc/lưu raw log và exit thực. Phải thấy các counterexample gốc được bắt trên source cũ; không coi lỗi compile/harness hoặc zero tests là red hợp lệ. Nếu kết quả khác dự kiến, đọc defect trước khi tiếp tục; không retry mù hoặc tăng timeout.

4. Fresh-read hai production modules rồi apply **chỉ hai runtime-file hunks** từ cùng full patch (git apply --include đúng campaign-progress.ts và campaign-save.ts). Không apply toàn patch lần nữa lên tests đã đổi. So final4file hashes với candidate metadata.
5. Chạy targeted green cùng lệnh trên, rồi full-project `npm run typecheck`, `npm test`, UI checker và `git diff --check`. Giữ logs red/green và failures trung gian nếu có. Root build sau STOP theo quy trình hoặc quyết định riêng; không chạy lại oracle23.040/NAR/E2E cũ chỉ để lấy result. Tests mới/full suite trên source mới là bằng chứng sửa thực tế, không kế thừa PASS cũ làm PASS mới.
6. Fresh read-back/hash/mtime/entry inventory sau tác vụ dài, xác minh bốn paths đúng delta và 40/44 baseline paths còn lại nguyên, contracts/API/main/intros/state không đổi. Lưu raw sources/patch/logs/handoff `/tmp`, STOPWRITE/STOPRUN để Root archive/new freeze.
7. **08 recheck bắt buộc trên hash mới:** ít nhất12counterexamples + zero getters + standalone idempotence/raw gate preservation và các edges liên quan; không tái gắn PASS báo cáo cũ. DATA-B1-01 chỉ đóng khi08 xác nhận sạch. Sau đó Root mới xét activation media/input/audio/camera theo PRE và dependencies riêng, không tự mở Gate2 hoặc xóa P1torch.

## 6. Guard và giới hạn của lần bàn giao proposal

- Read-only source đầu vào:44/44 SHA khớp freeze5; namespace inventory31. `before-guard.json` trong candidate directory ghi SHA256/mtime_ns/size cho từng tệp để kiểm lại cuối lượt.
- `candidate-files.json` ghi base/candidate SHA4tệp; chỉ candidate copies dưới /tmp được ghi. Full patch thay đúng4paths, không đụng contracts/export set/legacy source. Git apply --check Exit0 không ghi repo.
- Đã đọc review/repro thực tế; chưa chạy lại08matrix,212unit,23.040oracle,NAR,E2E,build hoặc any gameplay/render. Không gọi Claude.
- Read-only phụ tá chỉ góp ý về own descriptors/copies, không artifacts/probes/writes hoặc chữ ký Gate; đã final và không tạo/resume thêm agent theo Root concurrency steering.
- Giữ SOURCE FREEZE5, DATA review hiện **BLOCKED**, P1torch/Gates và mọi phần runtime/media đang thiếu. **STOP** chờ Root review đúng hash proposal/patch; không tự apply hoặc coi candidate là source đã sửa.

# MGL-CS-DATA-01 v4 — Proposal đã bind shared types và producer cutscene text

- Ngày 2026-12-01; tác giả Lead `01`, UUID giữ nguyên `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2`; chỉ proposal `/tmp`. Không ghi production source/spec/contract/assets/tests; không chạy Claude, browser, tests hoặc subagent ở lượt này.
- V3 được bảo toàn tại `/tmp/mgl-cs-data01-proposal-v3.md`, SHA256 `505f2d9d56306f7c9b29bf1b83c44cebe534a188b3a14d9387acc77790f0e163`. V4 CHỈ bind actual API/hashes sau DATA-B1-01 CLOSED/CAM-03B recheck và cập nhật trạng thái/phụ thuộc. Toàn bộ scope, literal, ba shared types, tám cue IDs, public API, thuật toán, bảng tám board/bốn board im lặng và test matrix của v3 giữ nguyên. Hai cue A/B của opening và câu hỏi C dùng ID legacy `cs-text-01-a` vẫn cùng một board `cs1`.
- Nguồn literal cũ: MGL-CS-TEXT-01 v2 SHA256 `84ffb5856c0eb8b5a70bc5c7c9c91a4f0d4f4d4264f06f737fc2d5a8c5f23102`, Claude OVERALL PASS CLI Exit `0`; bằng chứng `docs/coordination/narrative-campaign/mgl-cs-text-01/01-literal-v2-pre-{review.md,result.json}`. Nguồn hai câu mới: `/tmp/mgl-opening01-outline-v1.md` SHA256 `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`, `09` READY vòng 1 và Claude OVERALL PASS CLI Exit `0` theo Root; đã đọc trực tiếp `docs/coordination/narrative-campaign/mgl-opening-01/01-outline-v1-pre-review.md`. PASS nội dung không thay PRE A02/B01 API/producer.
- Authority duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi original repo. Tại lần bind này authority là **`LIMITED_THAW_AUDIO_01_A`**: chỉ `06` được ghi `audio/index.ts` và `audio/audio.test.ts` đúng dispatch; các source writer khác STOPWRITE. Audio thay đổi trong scope đó là được cấp quyền và không phải dependency conflict của producer. V4 chỉ kiểm bốn source dependency tại mục 8, KHÔNG tuyên bố cả 44 tệp vẫn ổn định trong khi audio đang được làm. Chưa quyền append types/producer.
- **Dependency DATA đã được recheck:** đã đọc trọn `docs/reviews/ma-giau-lac/milestone-cam-03b-review.md`, SHA256 `0462d9b646ce8215fa98e8e7c18507a875bd84d89e1752d33b3c0c95d4391651`: `08` PASS DATA recheck / DATA-B1-01 CLOSED. Báo cáo ghi 22.578/22.578 và 104/104 ca đạt, hook calls = 0; đó là bằng chứng 08 đã thực chạy, KHÔNG phải lệnh mới do 01 chạy. PASS này không thay PRE A02/B01, quyền source write, P1 torch/Gate 2 hoặc nghiệm thu runtime/audio/visual.
- Scope tiến tới do Root điều phối là first slice opening runtime sau fix/PRE riêng; chưa kích hoạt full campaign runtime. Producer vẫn một catalog PRIVATE tám board với canonical/earned guard, không tạo catalog opening song song để sau này copy sang campaign.

## 1. Mục tiêu và phạm vi

Tạo một producer dữ liệu thuần chỉ trả văn bản của một intro đã được mở hợp lệ. Không xuất cả bộ sách/các tựa màn tương lai; không đưa toàn bộ dictionary, transcript tương lai hoặc copy chung vào UI snapshot. Không tự render, phát voice, gọi TTS, chọn asset, điều phối intro hoặc sửa quest.

Không có duration, timestamp, audio URL, subtitle schedule, cờ autoplay/seen/receipt, lựa chọn đúng hoặc tiêu chí gameplay mới trong payload. Không thay literal đã duyệt hoặc dùng bản ước lượng thời đọc làm gate. Actual integration vào renderer/UI/audio/replay/quest là task và PRE tương lai riêng.

## 2. Phần A xin PRE riêng — `02` append ba shared types

Chỉ append vào `src/ma-giau-lac/contracts.ts`; không tự đổi kiểu cũ, field CampaignProgress, constants, progression, intro receipts, save/migration hoặc trạng thái gameplay.

```ts
export type CutsceneTextCueId =
  | 'cs-text-01-opening-a'
  | 'cs-text-01-opening-b'
  | 'cs-text-01-a'
  | 'cs-text-04-a'
  | 'cs-text-06-a'
  | 'cs-text-06-b'
  | 'cs-text-06-c'
  | 'cs-text-08-a';

export interface CutsceneTextCue {
  readonly id: CutsceneTextCueId;
  readonly speaker: 'an-thought' | 'adult-memory';
  readonly voiceText: string;
  readonly subtitleText: string;
}

export interface CutsceneTextBoard {
  readonly introId: CampaignIntroId;
  readonly cues: readonly CutsceneTextCue[];
}
```

Đúng tám ID lời nói: hai ID mới `cs-text-01-opening-a/b` và sáu ID cũ. Không đổi `cs-text-01-a` thành câu A mới, không tạo `cs-text-01-c`, không thêm ID intro hoặc đưa bốn ID metadata board im lặng vào union. `CampaignIntroId` dùng hợp đồng CAM-03A/B thật sau recheck và binding cuối, không định nghĩa một union intro cạnh tranh trong content. Hai ID mới chỉ append vào một union này; runtime opening/campaign tham chiếu producer chung, không duy trì một future catalog lặp lại literal. `readonly` thể hiện quyền sử dụng, không thay nghĩa vụ trả bản sao mới.

## 3. Phần B xin PRE riêng — `01` producer và public API

Chỉ tạo:

1. `src/ma-giau-lac/content/cutscene-text.ts`.
2. `src/ma-giau-lac/content/cutscene-text.test.ts`.

Public runtime export DUY NHẤT của module:

```ts
export function getUnlockedCutsceneText(
  progress: Readonly<CampaignProgress>,
  introId: unknown,
): CutsceneTextBoard | null;
```

`introId: unknown` là quyết định ranh giới API đề xuất để caller có ID không tin cậy vẫn nhận `null` rõ ràng; sau known-ID guard mới thu hẹp thành `CampaignIntroId`. Caller đã có CampaignIntroId vẫn truyền trực tiếp. `progress` có chữ ký typed theo yêu cầu nhưng luôn được canonical-validate ở runtime; không tin chỉ vì TypeScript chấp nhận.

Không default export, không export dictionary/array board/title, không re-export các constants/literal hoặc helper quyền đọc từ module content. Shared types ở contracts, không tự định nghĩa bản thay thế của `01`. Không thêm API lấy tất cả hay API truy vấn theo chỉ số màn.

## 4. Dictionary nội bộ và bytes dữ liệu

Module giữ một dictionary PRIVATE tám board. `CAMPAIGN_INTRO_IDS` đã được đọc lại sau CAM-03B recheck và vẫn là readonly tuple `cs1`…`cs8`; mapping đề xuất bên dưới bám actual binding tại mục 5/8. Một opening tương ứng đúng `cs1` với ba cues A → B → C trong cùng mảng, không thêm board `opening`, không nối phim CS1 câu đơn cũ sau phim mới và không đăng ký hai autoplay intro cho nhiệm vụ 1. Thứ tự cue là thứ tự kể, không phải timestamp/schedule hoặc quyền phát. Nếu review/sửa dependency đổi tuple/ý nghĩa/API, Root đọc handoff mới và bind trước PRE, không đoán theo tên tương tự.

| introId | cues nội bộ, đúng thứ tự |
| --- | --- |
| `cs1` | `cs-text-01-opening-a`, `cs-text-01-opening-b`, `cs-text-01-a` |
| `cs2` | `[]` |
| `cs3` | `[]` |
| `cs4` | `cs-text-04-a` |
| `cs5` | `[]` |
| `cs6` | `cs-text-06-a`, `cs-text-06-b`, `cs-text-06-c` |
| `cs7` | `[]` |
| `cs8` | `cs-text-08-a` |

Đúng bốn board im lặng CS2/3/5/7 có `cues: []`; không cue placeholder, không chữ im lặng/không VO, nhãn board hay dòng đọc mới. Dictionary không chứa title nhiệm vụ hoặc nội dung ngoài hai field board đã đề xuất.

| id | speaker | voiceText — exact bytes đã duyệt | subtitleText — exact bytes đã duyệt |
| --- | --- | --- | --- |
| `cs-text-01-opening-a` | `an-thought` | `Mình lạc đường rồi.` | `[An nghĩ] Mình lạc đường rồi.` |
| `cs-text-01-opening-b` | `an-thought` | `Chẳng biết hỏi ai.` | `[An nghĩ] Chẳng biết hỏi ai.` |
| `cs-text-01-a` | `an-thought` | `Ai còn ở trong xóm thế này?` | `[An nghĩ] Ai còn ở trong xóm thế này?` |
| `cs-text-04-a` | `an-thought` | `Tường sập rồi.` | `[An nghĩ] Tường sập rồi.` |
| `cs-text-06-a` | `adult-memory` | `Đưa mọi người ra đình trước đã.` | `[Ký ức] Đưa mọi người ra đình trước đã.` |
| `cs-text-06-b` | `adult-memory` | `Tưởng hai anh em nó đi cùng nhau rồi...` | `[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...` |
| `cs-text-06-c` | `an-thought` | `Còn em... vẫn trốn, vẫn chờ người tìm.` | `[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.` |
| `cs-text-08-a` | `an-thought` | `Cổng mở rồi.` | `[An nghĩ] Cổng mở rồi.` |

Giữ NFC, dấu thanh, khoảng trắng và ba dấu chấm ASCII của CS6-b/c. `voiceText` tuyệt đối không thu đọc `[An nghĩ]`/`[Ký ức]`; nhãn chỉ nằm nguyên văn trong subtitleText. Không trim/normalize/rewrite literal khi truy vấn để che bytes sai. Không thêm full name, nhắc đáp án CS7 hoặc câu đáp kết thúc sau cổng. Caption tiếng trẻ/ambience không thuộc shape cue lời nói này; không nhét `[Tiếng trẻ đếm ở cuối ngõ]` thành voiceText hoặc một cue VO thứ chín. Cue SFX chỉ do phần audio/06 PRE riêng khi có sự kiện âm thật, không dựng caption giả vì data đã được hỏi. Mục tiêu opening 20–30 giây thuộc outline/presentation PRE riêng; producer không có timing, không stretch giọng, không schedule hay giữ input để đạt độ dài.

## 5. Canonical validation và quyền đọc — exact bindings sau CAM-03B recheck

### 5.1. API đã đọc lại và đối chiếu source hashes cuối

| Binding | Exact API/path đã bind sau CAM-03B recheck | Shape/semantics producer giữ đề xuất |
| --- | --- | --- |
| Known intro | `CAMPAIGN_INTRO_IDS`, `CampaignIntroId` từ `../contracts`. | Readonly tuple đúng `['cs1','cs2','cs3','cs4','cs5','cs6','cs7','cs8']`; union CampaignIntroId dẫn xuất từ tuple. |
| Canonical validator | `validateCampaignProgress(value: unknown): CampaignProgress \| null` từ `../core/campaign-progress`. | Failure là `null` trực tiếp. Success là canonical whitelist progress MỚI với object/arrays mới; không `.ok`, `.status` hoặc wrapper result. Producer chỉ dùng object trả về, không raw input. |
| Earned/unlocked intro IDs | `getCampaignReplayIds(p: Readonly<CampaignProgress>): CampaignIntroId[]` từ `../core/campaign-intros`. | Helper validate rồi trả prefix intro IDs của các mission đã mở, gồm mission hiện tại, đã hoàn tất và replay earned. Không chỉ các intro đã có provided receipt; invalid progress trả `[]`. Producer truyền canonical output ở trên. |

Các chữ ký/shape trên đã đọc lại trực tiếp từ actual `contracts.ts`, `core/campaign-progress.ts` và `core/campaign-intros.ts` sau DATA-B1-01 CLOSED. Bốn source hashes thực tế khớp exact final do Root giao và báo cáo 08; ghi đầy đủ tại mục 8. Validator lấy own data fields, identity arrays theo numeric own data vào detached copy; success tạo canonical whitelist với object/arrays mới, failure `null`, không `.ok`/`.status`. Producer chỉ dùng canonical output, vẫn không import campaign-save hoặc dùng parse/restore làm đường quyền đọc. Không mở rộng claim sang Proxy traps hoặc physical provenance ngoài precondition của trusted caller.

Binding cho PRE A02/B01 hiện đã đủ exact API/hashes của CAM-03B recheck ở mục 8; không còn dùng snapshot v2 trước fix làm authority. Đây chưa phải quyền ghi source hoặc PASS API/producer. Root vẫn kiểm guard trước PRE/dispatch; sau `02` append ba shared types phải nhận handoff/type/hash contracts mới trước `01` consumer writes. Nếu một dependency liên quan đổi tiếp, đọc/rebind/review đúng delta; không coi audio thay đổi đúng dispatch là drift của bốn dependency này.

### 5.2. Thuật toán đề xuất ở mức hành vi

1. Kiểm runtime ID là một intro đã biết theo tuple/guard CAM-03A cuối. Sai type/ID lạ trả `null`; không đọc dictionary tương lai trước guard.
2. Gọi canonical validator thật với progress đầu vào, xử lý chính xác failure shape đã chốt ở handoff. Không hợp lệ trả `null`. Chỉ dùng progress CANONICAL mà validator trả cho mọi bước sau, không tiếp tục dùng raw object do caller đưa.
3. Hỏi helper CAM-03A thật về intro được phép đọc/replay từ canonical progress. Nếu requested ID chưa thuộc phần đã mở, trả `null`. Không tự tính quyền bằng checkpoint string, clue count, providedIntros hoặc index prefix trong producer.
4. Với known/unlocked ID, đọc đúng một board private rồi trả object mới chỉ có `introId` và `cues`. Mỗi lần gọi tạo cues array mới; mỗi cue có object mới với đúng bốn field. Strings là primitive giữ exact bytes; không trả reference dictionary, source cue hoặc cache output.
5. Không sửa/freeze progress của caller; không gọi reducer, mark-intro-provided, save/restore, autoplay candidate, pause hoặc capability/start API. Truy vấn văn bản không bằng quyền phát cutscene hoặc receipt đã xem. Bản sao trả về không có một reference object/array nào trỏ vào progress.

Nếu helper quyền đọc đã có validation bên trong, producer vẫn cần canonical output từ bước 2 để không truyền raw input. Không copy implementation validation/unlock của core vào content. Quan sát hiện tại cho thấy content → pure core helpers → contracts không tạo vòng về content; Root phải kiểm lại graph/consumers sau API cuối.

## 6. Hành vi public cần đạt

- ID lạ, progress không hợp lệ hoặc intro tương lai: `null`, không placeholder và không câu giải thích chứa copy tương lai.
- Board hiện tại/đã hoàn tất/replay earned: trả board đúng nếu helper cuối cho quyền. Không buộc đã có receipt/providedIntros mới được đọc; cần chuẩn bị subtitle trước lần trình bày đầu hoặc xem lại sau skip. Không dùng autoplay suppression để xóa quyền đọc một phần đã kiếm.
- Board im lặng được mở: object hợp lệ với `cues: []`, khác `null` của board bị khóa.
- Lượt đọc không thay completedMissions, clue, tutorial, resolved, world facts, checkpoint, receipts hoặc suppression. Không cấp tutorial credit ở CS2, không kết thúc/khởi động hunt, không đánh giá readiness tên và không làm player qua exit.
- Sau completed campaign vẫn đọc lại phần earned; không bật phim, khôi phục tiếng đếm hoặc chuyển phase. Data API không quyết định active UI focus, renderer availability hay camera/beam readiness.

## 7. Test matrix đề xuất — CHƯA chạy/CHƯA tạo test

### 7.1. Tiến trình n = 0…8

`n` là số mission hoàn tất trong một prefix canonical. Bảng là kỳ vọng thiết kế phải được Root đối chiếu với handoff CAM-03A cuối, không là công thức implementation quyền đọc của producer.

| n | Mission hiện tại theo thiết kế | Board được đọc | Tương lai phải null |
| --- | --- | --- | --- |
| 0 | Màn 1 | `cs1` | `cs2`…`cs8` |
| 1 | Màn 2 | `cs1`…`cs2` | `cs3`…`cs8` |
| 2 | Màn 3 | `cs1`…`cs3` | `cs4`…`cs8` |
| 3 | Màn 4 | `cs1`…`cs4` | `cs5`…`cs8` |
| 4 | Màn 5 | `cs1`…`cs5` | `cs6`…`cs8` |
| 5 | Màn 6 | `cs1`…`cs6` | `cs7`…`cs8` |
| 6 | Màn 7 | `cs1`…`cs7` | `cs8` |
| 7 | Màn 8, resolved | `cs1`…`cs8` | Không board nào ngoài tập known IDs. |
| 8 | Campaign hoàn tất | `cs1`…`cs8` cho replay earned | ID ngoài tập known vẫn null. |

Test đủ chín prefix × tám known IDs, fixture phải canonical thật với API cuối; không bẻ validator cho fixture tự dựng. Expected bảng/bytes độc lập, không lấy cùng helper quyền đọc làm expected rồi so lại chính nó.

Các biến thể quan trọng: có/không họa đồ; giấy của mission hiện tại đã nhận nhưng chưa hoàn tất boundary (ví dụ đủ ba giấy ở n=4 vẫn chưa có CS6); receipt none/subset/all hợp lệ; suppression sau restore không đổi earned read access; early terrain/world fact không tự mở future intro; n=6 chưa resolved không được CS8, n=7/8 vẫn giữ quyền earned.

### 7.2. Dữ liệu, invalid input và không alias

| Nhóm | Kỳ vọng test sau khi được phép viết |
| --- | --- |
| Exact literals | Tám cue IDs không trùng; `cs1` đúng thứ tự opening A, opening B, legacy C (`cs-text-01-a`); `cs6` A/B/C giữ nguyên. Speaker và từng voiceText/subtitleText bằng literal fixtures độc lập như mục 4; mọi chuỗi NFC, không thay ba chấm bằng ellipsis. Chỉ xuất hiện đúng một câu hỏi C trong board, không thêm board CS1 cũ hoặc hai phim. |
| Source tags | CS6-a/b đúng `adult-memory`; cả ba cues CS1 cùng CS4/6-c/8 đúng `an-thought`. Voice không chứa nhãn; subtitle chứa exact nhãn đã duyệt. |
| Silent | Đúng bốn board CS2/3/5/7 có array rỗng, không text im lặng/không VO/placeholder. |
| Shape/export | Board chỉ `introId,cues`; cue chỉ `id,speaker,voiceText,subtitleText`; module chỉ runtime export `getUnlockedCutsceneText`. Không title/full book, duration/timestamp/asset/correct-answer/receipt field. |
| Unknown ID | Chuỗi rỗng, sai hoa/thường, ID ngoài tám intro, null/undefined/số/object/array trả null. Không chuẩn hóa ID gần giống thành ID thật. |
| Invalid progress | Thiếu field, type sai, prefix gap/duplicate/out-of-order, checkpoint/clue/tutorial/resolved mâu thuẫn, receipt/suppression ngoài miền theo validator cuối đều null; không lấy raw object dựng board. |
| Canonical use | Hợp lệ nhưng cần canonicalize thứ tự các tập được phép theo contract cuối vẫn đọc đúng; không trả/chia sẻ object canonical hoặc raw input ra ngoài. Chỉ canonical output đi vào earned helper; malformed/hostile arrays theo validator được CAM-03B recheck phải bị chặn trước lookup, không bypass bằng raw progress. Không tự viết validator thứ hai hoặc nới canonical validation để test xanh. |
| Input unchanged | Fixture progress và arrays có thể được deep-freeze trong test; truy vấn mọi kết quả không sửa input, save hoặc receipt. Không phụ thuộc thứ tự gọi. |
| Return isolation | Hai lần gọi cùng ID trả board khác reference, cues array khác và cue objects khác, gồm cả ba cues CS1. Mutate/push/splice/reorder/đổi chữ kết quả qua JS/type assertion không đổi dictionary, output đã trả khác hoặc lần gọi sau. Không alias progress/canonical/helper result; không dùng runtime freeze làm thay nghĩa vụ fresh copies. |
| Empty-array isolation | Mỗi lần đọc silent board cũng có array mới; mutate array của CS2 không tạo cue cho CS2 lần sau hoặc CS3/5/7. |
| Spoiler guard | CS7 rỗng, không tên đúng/full name/lời giải ở bất kỳ cue; CS8 không lời đáp cuối hoặc dòng ending; tương lai không có payload dù progress biết thêm một clue nhưng mission chưa mở. |
| NAR-02B unchanged | `content/narrative.ts` và `.test.ts` giữ hashes gốc; không sửa existing copy/tests để đạt producer. Full-project checks sau source work theo lệnh Root, không chạy ở proposal này. |

Những test về mutation output kiểm bằng thay đổi qua đối tượng trả về rồi truy vấn lại; không truy cập dictionary private hoặc export thêm test hook. Không viết UI/e2e/audio/render test trong phạm vi producer data.

## 8. File list và before hashes — actual CAM-03B final đã bind

| File | Vai trò trong task | Before hash / trạng thái đã đọc lại |
| --- | --- | --- |
| `src/ma-giau-lac/contracts.ts` | Chỉ `02` append ba shared types sau PRE A02/ledger/thaw riêng, gồm tám cue IDs của v3. | `fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f` |
| `src/ma-giau-lac/core/campaign-progress.ts` | Read/import canonical validator thật; `01` không sửa. | `73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519` |
| `src/ma-giau-lac/core/campaign-intros.ts` | Read/import earned-intro helper thật; `01` không sửa. | `6b628100b54ca1b4ae357fb99aeb1865ce3fa10e70b578b3a973bf21f06bb6c5` |
| `src/ma-giau-lac/core/campaign-save.ts` | Đối chiếu dependency/handoff; KHÔNG import hoặc sửa cho producer. | `e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b` |
| `src/ma-giau-lac/content/cutscene-text.ts` | Tệp mới production duy nhất của `01` sau dependency/PRE B01/thaw. | ABSENT tại lần bind này; phải fresh-read trước ghi. |
| `src/ma-giau-lac/content/cutscene-text.test.ts` | Test mới của `01` sau dependency/PRE B01/thaw. | ABSENT tại lần bind này; phải fresh-read trước ghi. |

Hash báo cáo DATA-B1-01 CLOSED/PASS của 08: `0462d9b646ce8215fa98e8e7c18507a875bd84d89e1752d33b3c0c95d4391651`. Báo cáo gắn với Freeze 6 manifest SHA256 `4089a5fc16e7345977f0b577eb5ba14dae743b164ca59e0385b77b8e0e2098fe`; sự ổn định 44 tệp là phạm vi/thời điểm recheck mà báo cáo 08 nêu, không phải claim 01 xác minh lại 44 tệp trong authority audio thaw hiện tại. Lượt này 01 chỉ fresh-read/đối chiếu bốn source dependency trên và report; không chạy lại 22.578/104 ca hoặc project checks.

Sau bước `02` append ba shared types được PRE A02 PASS/dispatch, contracts sẽ có hash mới: `02` handoff exact source/types/hash và STOP; Root guard/rebind hash mới ấy trước `01` source implementation. Không dùng before hash contracts trên để đè phần append đã được cấp quyền. Các core helpers không thuộc scope sửa producer. Audio hai files của `06` được phép đổi theo authority riêng và không nằm trong producer dependency guard này.

NAR-02B tiếp tục bảo toàn: `narrative.ts` SHA256 gốc `086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962`; `narrative.test.ts` SHA256 gốc `37f2e31fac73c6e415c845e7f357c5aa79acfe8a926b1de1814a62f8e53a08c3`. Đây là guard bảo toàn, không source permission. Không sửa main/UI/world/flashlight/audio/save/spec/README hoặc test khác trong task producer.

Đã `rg` lại toàn bộ `src/ma-giau-lac/**` và `tests/**` cho ba shared type names, API producer và hai ID mới/ID legacy: tại lần bind này chưa có match hoặc consumer source cho cutscene-text; hai content targets vẫn ABSENT. Trước source dispatch phải search lại, giữ duy nhất catalog private/producer tại content, không tạo bản opening-only duplicate ở main/core/UI/audio. `02` đang soạn runtime API/ba text types ở chế độ đọc theo điều phối Root; chưa tự coi đề xuất đó là type handoff/source dependency đã append.

## 9. Thứ tự PRE/ghi bắt buộc và điểm STOP

1. DATA-B1-01 đã `08` CLOSED/PASS đúng CAM-03B final/report hash đã bind ở mục 8; không còn chờ recheck này. Gate 2 torch P1 và các phần runtime/media/visual vẫn mở. Authority hiện tại chỉ thaw hai audio files cho `06`; `01` chỉ được tạo proposal `/tmp`, chưa producer source writes.
2. Root dùng proposal v4 với exact bindings/hashes sau recheck để PRE riêng A02 shared types và B01 producer. Scope/literal/three types/API/thuật toán/test matrix giữ v3; mọi source dependency change tiếp theo phải được guard/rebind trước PRE hoặc dispatch. PASS literal và DATA recheck không thay PASS API/producer.
3. Sau PRE PASS đúng phiên bản, ledger và thaw rõ phạm vi, chỉ `02` append ba shared types trong contracts theo thứ tự đã giao; không tạo runtime catalog/producer ở core. Kiểm toàn project theo Root, handoff exact types/source/hash rồi STOP. `01` không đoán hoặc tự append type để vượt dependency.
4. Root fresh-read/guard contracts mới và helpers, chỉ giao `01` sau dependency xanh và quyền thaw/dispatch rõ. `01` fresh-read leases/authority/contracts/helpers/targets, tạo đúng hai file content/test; nếu target đã xuất hiện/writer khác hoặc dependency source drift thì dừng báo Root, không overwrite hoặc stub dependency. Không chặn tác vụ vì hai audio files đổi hợp lệ ngoài producer dependencies.
5. Producer chỉ dùng known-ID guard → canonical validation → earned helper trên canonical progress → đúng một board → deep copy mới. `cs1` một board ba cues đúng thứ tự, không catalog/intro/phim cũ thứ hai, không quest/receipt/timer/presentation side effect. Kiểm toàn project/targeted data theo lệnh Root, readback/hash-diff guard/handoff STOP. Đây là kế hoạch, chưa chạy checks hoặc viết source.
6. First slice opening runtime do `02/03/04/06` PRE/tích hợp riêng sau dependency phù hợp; playback/timing/assets/shot proof/input/focus/pause/replay/UI/audio và Gate không nằm trong producer. Không dùng tám board có trong bundle/union hoặc data tests để bật full campaign runtime, queue các phim tương lai hoặc tuyên bố hoàn tất hành trình.

**STOP hiện tại:** proposal v4 `/tmp` đã bind actual CAM-03B final API/hashes để Root PRE A02/B01. Chưa source/spec/contract/test/assets write hoặc quyền implementation; chưa tự gọi Claude/tests/browser/subagent. Giữ nguyên proposal v3 và mọi literal nguồn. Sau PRE/type handoff/guard/thaw mới có thể nhận GO tạo source đúng scope; không dùng v4 để tự mở quyền ghi hoặc phát phim.

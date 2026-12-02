# Review kỹ thuật — PRE Phần A (contracts.ts) và Phần B (cutscene-text producer)

## Phần A — Ba type append vào `contracts.ts`

**Đối chiếu source hiện tại:**
- `CampaignIntroId` đã tồn tại đúng như tham chiếu (`contracts.ts`), không có union intro cạnh tranh nào được định nghĩa trong đề xuất — đúng yêu cầu.
- Không có tên nào trong ba type mới (`CutsceneTextCueId`, `CutsceneTextCue`, `CutsceneTextBoard`) trùng với export hiện có trong `contracts.ts` (gần nhất là `AudioCueId`, tên khác, không xung đột).
- Đây là thay đổi thuần append, không export nào hiện có bị sửa, không field nào của `CampaignProgress`/`SaveData`/progression bị động tới. Rủi ro phá vỡ biên dịch ở chỗ khác gần như bằng 0 vì chưa ai import các type này.

**Điểm cần lưu ý (không chặn):**
- `cues: readonly CutsceneTextCue[]` là readonly ở tầng kiểu, nhưng runtime JS array vẫn mutable — điều này đã được đề xuất bù bằng test "Return isolation"/"Empty-array isolation" ở mục 7.2, nên không phải lỗ hổng bị bỏ sót.
- Thiếu một dòng minh định rằng `CutsceneTextCueId` không bắt buộc phải xuất hiện trong `CampaignIntroId`-keyed mapping nào ở tầng contracts (việc ánh xạ cueId → introId hoàn toàn nằm ở dictionary private của producer, không ở type). Điều này đúng với tinh thần "shared types tối thiểu" nhưng nên được agent `02` ghi rõ trong comment/PR note để `01` không tưởng nhầm cần thêm mapping ở contracts.

Không phát hiện khiếm khuyết kỹ thuật nào trong phạm vi ba type này.

## Phần B — Producer `getUnlockedCutsceneText`

**Đối chiếu binding với source thật (đã kiểm tra trực tiếp theo mã dán):**
- `validateCampaignProgress(value: unknown): CampaignProgress | null` khớp đúng chữ ký và semantics (`null` khi fail, object canonical mới khi pass) — đúng như bảng 5.1 mô tả.
- `getCampaignReplayIds(p): CampaignIntroId[]` khớp đúng chữ ký, và hành vi đúng như mô tả: trả `[]` nếu `validateCampaignProgress(p)` fail, ngược lại trả prefix `CAMPAIGN_INTRO_IDS.slice(0, getUnlockedCampaignMissions(p).length)` — **không** phụ thuộc `providedIntros`, khớp đúng yêu cầu "không cần receipt mới được đọc".
- Không có cạnh vòng import: `core/campaign-progress.ts` và `core/campaign-intros.ts` chỉ import từ `../contracts` và lẫn nhau, không import ngược từ `content/**` → `content/cutscene-text.ts` import hai module này là an toàn, không tạo cycle.
- Kiểm tra chéo bảng tiến trình n=0..8 với logic thật trong `campaign-progress.ts`/`campaign-intros.ts`: `getUnlockedCampaignMissions` = `slice(0, min(8, completedMissions.length+1))`; tại n=7 (`shrine-resolved` đã set, length=7) và n=8 (length=8) đều cho unlocked length = 8 → `getCampaignReplayIds` trả đủ `cs1..cs8` ở cả hai dòng cuối bảng — **khớp chính xác** với bảng test matrix 7.1. Đây là điểm dễ sai nhưng đề xuất đã đúng.
- Đối chiếu nội bộ 8 cue ID: tổng cue được phân bổ vào 8 board (`cs1`×3 + `cs4`×1 + `cs6`×3 + `cs8`×1 = 8) khớp chính xác với danh sách union 8 ID ở mục 2, không thiếu/thừa/trùng.

**Ambiguity / thiếu sót cần ghi nhận (không đủ nghiêm trọng để chặn, nhưng nên bổ sung trước khi `01` code):**
1. Không có type guard tái dùng được export sẵn cho "known intro id" — producer sẽ phải tự viết kiểm tra thành viên tuple (`(CAMPAIGN_INTRO_IDS as readonly string[]).includes(introId)` hoặc tương đương) để thu hẹp từ `unknown`. Đề xuất nên nói rõ cách làm này để tránh `01` tự chế một kiểu kiểm tra khác hoặc dùng `as CampaignIntroId` ép kiểu không an toàn.
2. Không có yêu cầu tường minh về mã hoá file (UTF-8, không BOM) cho các literal tiếng Việt có dấu — rủi ro nhỏ khi tạo file mới, nên ghi rõ trong task để tránh literal bị hỏng dấu khi tạo bằng công cụ không đúng encoding.
3. Có một lớp double-validate: producer tự gọi `validateCampaignProgress` để lấy canonical, rồi truyền canonical đó vào `getCampaignReplayIds` (hàm này tự validate lại bên trong). Không sai, chỉ hơi dư thừa tính toán — chấp nhận được vì mục tiêu là phòng thủ chiều sâu (không dùng raw input ở bất kỳ bước nào), không phải lỗi thiết kế.
4. Thứ tự thuật toán (check known ID trước, validate progress sau) được nêu rõ ở mục 5.2 bước 1–2 và nhất quán với test "ID lạ, progress không hợp lệ... → null" ở mục 6 — không mâu thuẫn, nhưng nên nêu rõ trong code comment/PR vì thứ tự này ảnh hưởng use-case "cả hai đều sai" (không ảnh hưởng kết quả cuối, chỉ ảnh hưởng early-return path).
5. Test matrix yêu cầu fixture phải "canonical thật" — hợp lý, nhưng đề xuất chưa nói rõ fixture này được tạo bằng cách nào (ví dụ gọi `createCampaignProgress()` + `reduceCampaignProgress` nhiều lần theo kịch bản thật, hay tự dựng object rồi chạy qua `validateCampaignProgress` một lần). Nên chỉ rõ để test không vô tình "tự chứng minh chính nó" bằng cách build progress tay rồi coi là canonical mà chưa thực sự đi qua state machine thật.

Không phát hiện lỗi logic nào khiến hành vi public (mục 6) sai so với source thật; các bất biến về spoiler, silent board, fresh-copy, không ghi `providedIntros`/`autoplaySuppressedThrough` đều khả thi với các API đã bind và không đụng tới bất kỳ phần ghi nào của progress.

## Verdict

- **Phần A (contracts.ts, 3 type):** **PASS**
- **Phần B (producer + test):** **PASS** — với điều kiện 5 điểm ambiguity nêu trên được bổ sung thành ghi chú triển khai (type-guard cụ thể, encoding file, cách dựng fixture canonical) trước khi `01` viết code; đây là các khoảng trống làm rõ, không phải khiếm khuyết logic cần sửa lại thiết kế.
- **Tổng thể: PASS** cho cả hai phần, đủ điều kiện để Root/01/02 triển khai theo đúng thứ tự lease đã nêu.

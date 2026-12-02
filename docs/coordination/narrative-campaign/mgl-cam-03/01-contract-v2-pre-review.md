Đang review đọc-only proposal MGL-CAM-03A v2 (hash `57cb5fe7...`) theo đúng phạm vi pure foundation, đối chiếu với audit B1–B3 và các ràng buộc đã nêu.

# Review PRE — MGL-CAM-03A v2

## B1 (raw guard/dispatcher)

API/thứ tự §7 đáp ứng đúng yêu cầu audit: `hasOwn(schema)` trước mọi parser, reserved-field reject cho nhánh markerless, whitelist-strip cho unknown nonreserved, campaign/legacy siblings bị reject. Rõ ràng phân biệt `migrateOwnLegacySave` (chạy guard riêng, không phải bypass công khai) với dispatcher campaign.

**Một điểm mơ hồ còn lại, không phải blocker nhưng cần caller lưu ý ở PRE sau:** §7 mục 4 liệt kê "reserved cho nhánh legacy" là bộ cố định 8 tên (`schema, progress, campaign, completedMissions, tutorialProvided, resolved, worldFacts, providedIntros, autoplaySuppressedThrough`) nhưng không có `checkpoint`/`clues`/`worldFacts` entries kiểu `CampaignCheckpointId`/`CampaignBoundaryId` nằm lẫn ở các field con khác tên (ví dụ struct lồng dùng tên khác nhưng giá trị thuộc enum campaign) — proposal tự nhận đây chỉ là structural-key detection, không phải value-based, nên giới hạn này là hợp lý và đã được thừa nhận rõ ở dòng "reject reserved campaign structural fields" chứ không cố vơ hết mọi khả năng polyglot. Đây là giới hạn đã khai báo minh bạch, không phải lỗ hổng che giấu — chấp nhận được cho pure foundation.

Case test §11 (marker matrix) đủ bao phủ các tổ hợp audit yêu cầu (known/unknown/null/false/empty/object/array marker, mixed siblings, inherited/cyclic input). **Đạt.**

## B2 (shrine-resolved hard stop)

Thiết kế tách rõ: transaction `shrine-resolved` luôn dừng ở n7, không tiêu thụ exit observation cùng lúc; exit chỉ xảy ra ở lệnh gọi `reevaluate-boundaries` riêng sau khi input đã n7 và đã trả quyền. Đây đúng phương án (a) mà audit B2 đề xuất, và proposal nói thẳng: freshness/provenance liên-call là trusted-caller precondition, KHÔNG claim pure API phát hiện replay — đúng ranh giới cần minh định, không che giấu giới hạn.

Case test §11 (B2 pure transaction) khớp đúng acceptance audit yêu cầu: n6+resolved+exit cùng observation → chỉ n7; input n7 mới được xét n8; không claim stale-object detection ở tầng pure. **Đạt, không mơ hồ ảnh hưởng correctness.**

## B3 (centralized requirements/atomic)

Bảng §6 dùng chung cho reducer/restore/save, derive đúng n0..8, prefix-closure bảo thủ. `resolvedExitState` và `realPlayerExitTrigger` được tách rõ nghĩa (apply/restore capability vs. trigger khả dụng), đúng điều audit B3 yêu cầu làm rõ. Atomic rollback §6 bước 1–5 mô tả rõ: validate input → draft → per-step validate state đích → rollback toàn bộ về clone input nếu bất kỳ bước nào thiếu capability, giữ nguyên owned papers.

Case test (ví dụ n1→CPwell thiếu manifest rollback; n2 owned yard giữ khi n3 đủ nhưng n4 thiếu CPpond-porch) đúng kịch bản audit đòi hỏi. **Đạt.**

## Điểm cần nêu rõ (không phải blocker nhưng là giới hạn phải ghi nhận cho đúng phạm vi v2)

1. **CS6 primary thay đổi (ba cận cảnh A/B/C)** — đây là nội dung mô tả trong CAM-02 cutscene spec đã dẫn chiếu, không phải điều v2 proposal này tạo mới; proposal03A không chạm campaign world-fact nào liên quan đến CS6 nên không ảnh hưởng đánh giá PASS/BLOCKED của 03A.
2. **`autoplaySuppressedThrough` và mark API (§9)** — đã tách rõ receipt vs. suppression, test case đủ (auto/replay/eligibility/rollback). Không blocker.
3. **Migration bảng §8** — đúng theo lựa chọn Root đã chốt (chỉ gate/well, prefix2/3/ending block giữ bytes); proposal tự nhận đây là lựa chọn phạm vi hẹp được Root approve cho foundation, không claim full legacy support. Khớp đúng với điều kiện prompt nêu "Root đã chốt giải pháp".
4. **Thứ tự writer/consumer (§12)** — giữ đúng nguyên tắc contracts trước main-import, grep hết consumers, source hash đã ghi nhận đúng trạng thái FREEZE4 hiện tại. Không yêu cầu cross-lease write nào ngoài phạm vi 02 (contracts/core).

## Không tìm thấy blocker thật nào ảnh hưởng correctness/API/acceptance của v2

Ba điều kiện B1–B3 mà audit yêu cầu "SỬA/CHỐT" đều đã được chốt rõ ràng bằng delta cụ thể, có test acceptance tương ứng, và tự giới hạn đúng phạm vi (không vượt sang integration/runtime/UI/world/audio). Proposal không yêu cầu quyền ghi chéo lease nào để triển khai phần contracts/core thuần + tests (đúng lease của `02`: `contracts.ts`, `core/**`). Không phát hiện điểm mơ hồ nào làm thay đổi correctness hoặc thiếu tiêu chí nghiệm thu trong phạm vi "additive unused pure foundation" đã khai báo.

## OVERALL: PASS

**Giới hạn của PASS này:**
- Chỉ áp dụng cho v2 đúng hash đã review (`57cb5fe7...`), phạm vi contracts types/constants + `core/campaign-progress.ts`/`campaign-save.ts`/`campaign-intros.ts` + tests, KHÔNG chạm `main.ts`/`state.ts`/`progression.ts` cũ/UI/world/audio/flashlight/config/activation/storage.
- Không chứng nhận: hình học/camera/AI/authored spawn/audio asset/schema runtime activation — các phần này cần PRE riêng theo đúng proposal tự nêu.
- Không thay thế Technical closure audit v2 đang chạy độc lập, không thay Root ledger/thaw, không thay Gate 2 (vẫn mở, torch P1 vẫn mở).
- Không có điều kiện bổ sung nào cần review lại trước khi `02` bắt đầu viết đúng ba module + tests này trong phạm vi lease của mình, miễn giữ đúng v2 (không đổi scope/cách làm đã duyệt).

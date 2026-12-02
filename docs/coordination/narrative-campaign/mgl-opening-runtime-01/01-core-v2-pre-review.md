**Vai trò:** phản hồi dưới đây là nhận xét độc lập cho đúng phạm vi B02-CORE (`core/opening.ts` + `core/opening.test.ts`), không sửa tệp, không xác minh mã nguồn/provenance.

## Điểm mạnh
- Phạm vi thuần (no DOM/Three/audio/storage), bốn export, ranh giới trusted-state vs untrusted-plan được tách rõ.
- Không fabricate số đo thật (24s/20–25s/20–30s) — nhất quán giữa phần 2 và phần 3, đúng yêu cầu "chưa đo, không phải claim".
- `OpeningEffect`/`OpeningEndReason` đóng kín, idempotence (duplicate ready/end/restored không phát effect) được nêu rõ nguyên tắc.

## Ambiguity / thiếu tiêu chí kiểm thử (cần chốt trước khi viết test)

1. **Thiếu bảng ánh xạ `issue` tường minh cho mọi nhánh no-op.** `OpeningStep.issue` chỉ có 5 giá trị non-null (`invalid-request`, `invalid-plan`, `busy`, `stale`, `invalid-event`), nhưng spec liệt kê nhiều tình huống no-op khác nhau (session mismatch, event khi idle, duplicate `media-ready`, duplicate `restored`, tick sai shape khi active, event đến khi đang `returning`...) mà không nói rõ mỗi tình huống map vào issue nào. Nếu không chốt bảng này, test "complete state/effect/ack transitions" không thể viết assertion chính xác — đây là tiêu chí kiểm thử còn thiếu, không suy luận được một cách duy nhất từ văn bản hiện tại.
2. **`lastNowMs` khởi tạo khi nào không nói rõ.** `request` event có cả `requestedAtMs` và `nowMs` riêng biệt; state preparing giữ `lastNowMs` để tính frame-gap, nhưng không nói `lastNowMs` ban đầu = `nowMs` của chính request đó hay chỉ bắt đầu tính từ tick đầu tiên. Ảnh hưởng trực tiếp tới test biên gap đầu tiên sau khi preparing bắt đầu.
3. **Hai ngân sách 5s chồng nhau chưa phân biệt tường minh trong văn bản.** (a) `request` bị từ chối nếu `nowMs - requestedAtMs > 5000` tại thời điểm accept, và (b) `prepare timeout` kiểm `T_ready - T_start <= 5s` qua `tick`/`media-ready` sau khi đã preparing — cùng dùng mốc `requestedAtMs` nhưng ở hai checkpoint khác nhau. Không sai nhưng cần một câu chốt tường minh để tránh hiểu nhầm là trùng lặp/circular, và cần test biên tách bạch cho từng cái (đúng 5000ms tại accept vs đúng 5000ms tại tick trong lúc preparing).
4. **Boundary values chưa liệt kê tường minh dù được nhắc tới trong văn xuôi:** `requestedAtMs === nowMs` (bằng, không chỉ nhỏ hơn), frame-gap đúng `1000ms` vs `1001ms`, duration đúng `20s`/`25s` (inclusive hai đầu), cue window nửa-mở `[start, end)` tại đúng `end` (phải rơi ra ngoài) và đúng `start` (phải active). Mục "Proposed tests" chỉ nói chung "5s và 30s boundaries" — thiếu các biên 1000ms/20–25s/cue half-open như tiêu chí độc lập.
5. **`cueA` tại `elapsedSeconds = 0` khi `playing` vs khi `preparing`:** spec nói preparing luôn trả `cueId: null` bất kể cue A có cửa sổ bắt đầu từ 0, còn playing tại elapsed 0 phải chiếu cue theo quy tắc nửa-mở (nên active). Đây là override hợp lệ nhưng cần một test minh thị phân biệt hai trường hợp để tránh impl nhầm dùng chung logic chiếu cho cả hai status.
6. **`OpeningCueId` ba giá trị không nhất quán về pattern đặt tên** (`cs-text-01-opening-a`, `cs-text-01-opening-b`, `cs-text-01-a` — thiếu `opening-` ở giá trị thứ ba). Nằm ngoài phạm vi review này (không export content thật), nhưng nên gắn một ghi chú/no-op test rằng validator reject bất kỳ ID nào khác 3 literal này đúng chữ, để lỗi gõ (nếu có) được phát hiện sớm khi B06 bind thật.

## Kết luận

Thiết kế mạch lạc, tôn trọng đúng ranh giới phạm vi (pure, không fabricate số đo, không kích hoạt), nhưng còn thiếu các tiêu chí xác định (đặc biệt mục 1–2) cần thiết để viết test "đúng tuyệt đối" như văn bản tự yêu cầu ("chính xác", "đúng một lần"). Đây là thiếu sót tiêu chí nghiệm thu, không phải lỗi kiến trúc.

**OVERALL BLOCKED** — chỉ vì thiếu bảng ánh xạ `issue` cho mọi nhánh no-op (mục 1) và thời điểm khởi tạo `lastNowMs` (mục 2); bổ sung hai điểm này (và nên bổ sung rõ các biên ở mục 3–4) rồi gửi lại bản PRE là đủ để chuyển PASS.

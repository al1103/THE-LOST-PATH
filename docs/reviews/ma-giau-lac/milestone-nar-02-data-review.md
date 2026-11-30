# Review độc lập — MGL-NAR-02A/B: tầng dữ liệu

- **Người thẩm định:** 08 — Independent Milestone Gate Reviewer, UUID quy chuẩn `01a22810-4b16-7a03-9c13-8c60d4030008`.
- **Thời điểm:** 2026-11-30 08:36:50 UTC.
- **Phán quyết: PASS cho đúng tầng dữ liệu NAR02A/B đã kiểm; 0 P0, 0 P1 phát hiện trong phạm vi này.**
- **Không ký Gate, không xác nhận tích hợp truyện/hành trình đã hoạt động.** Biên bản VIS-01 vẫn **BLOCKED P1 VIS-08-01** trên viewmodel `08d0c174…`; kết luận này không thay thế hoặc đóng lỗi ấy.

## 1. Phạm vi, quyền ghi và nguồn đối chiếu

Chỉ ghi biên bản này theo lease 08; không sửa source/test/config, không mở Chrome và không gửi ảnh Claude. Đã đối chiếu LEASES.json, ARCHITECTURE mục 2.1, spec truyện `docs/superpowers/specs/2026-11-30-ma-giau-lac-narrative.md`, proposal cùng PRE Claude PASS riêng 02A/B và mã/test thực tế. Lỗi đếm 9 thay vì 8 key shrine trong lời reviewer 02B đã được điều phối làm rõ; dữ liệu giữ đúng 8 key của proposal.

Nguồn: `docs/coordination/visual-review/mgl-vis-01/source-freeze-2-manifest.json`. **35/35 source/config/test khớp manifest trước và sau phép kiểm độc lập**, không phát hiện drift. Cả 7 snapshot after 02A/B trong `docs/coordination/narrative-runtime/mgl-nar-02/` trùng byte với tệp hiện hành tương ứng.

| Thành phần | SHA256 hiện hành |
| --- | --- |
| contracts.ts | `e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698` |
| core/state.ts | `b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46` |
| core/progression.ts | `ba5a1590f5a9b27ed5758721268043e93ec0a40f0b198a9c850923a6c63bf87a` |
| content/narrative.ts | `086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962` |
| content/narrative.test.ts | `37f2e31fac73c6e415c845e7f357c5aa79acfe8a926b1de1814a62f8e53a08c3` |

## 2. Nhận định mã và độ trung thực kiểm thử

- Hợp đồng chỉ bổ sung ID/kiểu dữ liệu/mapping đã duyệt và thu hẹp `RunState.clues`; không mở rộng DoorId, AudioCueId, FlashlightContext, UISnapshot hay UICallbacks. Đã quét nơi dùng trong toàn `src/ma-giau-lac/**` và `tests/**`; main vẫn ghi `paper-map` hợp lệ, các namespace cũ trong tests/v2 không bị thay đổi. Typecheck toàn runtime xác nhận các nơi tiêu thụ vẫn biên dịch.
- `collectStoryClue` giữ đúng thứ tự kiểm: phase → đã có → dấu mốc kế tiếp. Mỗi nhánh trả state sao chép độc lập; chỉ collected thêm đúng 1 clue, 1 landmark và checkpoint tương ứng. Đủ 3 chỉ tới pond; lặp lại clue cũ trả repeat. Không yêu cầu paper-map, không cấp chữ hoặc shrine tự động, không đổi thời gian/cửa/ghost.
- State không import ngược progression; progression chỉ dùng contracts/state. Không thêm DOM, Three.js, network, timer, listener hoặc tài nguyên cần dispose. `cloneRunState` sao chép riêng arrays, doors và ghost.
- Parser kiểm prefix landmark đúng thứ tự, loại trùng/ID lạ, so **tập story clue chính xác** với prefix; thứ tự clue không ảnh hưởng, paper-map tùy chọn và ở mọi vị trí. Giữ khóa/product/version, checkpoint shrine chỉ hợp lệ khi đủ 3, không migrate ID cũ. Save gate thực do runtime cũ tạo với [] hoặc paper-map vẫn hợp lệ. Retry giữ phần đã kiếm, reset cửa/ghost/deathReason và không sửa state đầu vào.
- Tests dùng hàm thật, state deep-freeze, kiểm độc lập references, 6 hoán vị và trạng thái unavailable/repeat; parser/save/Retry có test trực tiếp. Không mock kết quả progression. Stub localStorage chỉ cô lập IO của unit test, không thay logic parser.
- Narrative có đúng 3 export `CLUES`, `NAME_CHOICES`, `NARRATIVE_COPY`, import kiểu duy nhất. Ba vật chứng/ID/mapping đúng; không vật chứng riêng có đầy đủ họ tên, hai journal đầu không lộ tên riêng tương lai. Name choices chỉ id/label, không isCorrect. Không có hàm chọn đáp án hoặc mở ending trong tầng dữ liệu.
- Đã đối chiếu 48 chuỗi hiển thị thực tế với spec bằng nội dung, không chỉ tin EXPECTED_COPY lặp trong test: cả 48 là substring nguyên văn và NFC. Giữ 9 HUD dưới 22 từ, giới hạn 140 ký tự, 8 key shrine, dấu ba chấm ASCII cùng câu toast dùng chung. Việc dữ liệu chứa câu cho miếu/ending không đồng nghĩa phần gameplay này đã được phép tích hợp trước Gate 2.

## 3. Lệnh thực tế và kiểm độc lập bổ sung

| Lệnh/phép kiểm | Exit | Kết quả |
| --- | --- | --- |
| `npm run typecheck` | 0 | Toàn runtime sạch |
| `npm test` | 0 | **110/110 tests, 9/9 files**; lần chạy 08 độc lập bắt đầu 15:34:32 giờ local |
| `node src/ma-giau-lac/ui/check-ui.mjs` | 0 | Hợp đồng UI/trợ năng/offline styling sạch |
| `git diff --check` | 0 | Không lỗi whitespace |
| `node --input-type=module` với harness đọc TS qua `node:module.stripTypeScriptTypes`, không ghi tệp | 0 | **31.100 ca parser**, **1.095 ca collect**, **48 chuỗi verbatim/NFC**, **35 hash trước/sau**; tất cả assertion đạt |
| Đối chiếu 7 snapshot after với mã hiện hành bằng bytes | 0 | 7/7 trùng khớp |

Harness bổ sung liệt kê mọi mảng clue dài 0–4 từ 6 token (map, 3 clue,unknown,legacy), nhân 4 prefix và 5 checkpoint: parser nhận đúng 73 cấu hình hợp lệ trong 31.100 tổ hợp, từ chối phần còn lại. Với 73 state đó, thử 5 phase × 3 clue, deep-freeze đầu vào và kiểm status/state/reference: 1.095 ca đạt. Các module được nạp từ mã hiện hành, chỉ strip type và giải liên kết import trong bộ nhớ; không mock hàm/không sửa mã để chạy kiểm tra. Không dùng những số lượng này thay E2E.

## 4. Giới hạn và bàn giao

Đủ điều kiện bàn giao **02A/B data layer** cho phần tích hợp được pre-review riêng tiếp theo. Chưa có main nối collectStoryClue, reader/nhật ký, target vật chứng, HUD theo tiến trình, bố trí vị trí hồi sinh checkpoint, ghost encounter, miếu/ending hoặc playthrough. Việc begin vẫn reset world.spawn đã được proposal/ARCHITECTURE nêu rõ là phụ thuộc sau, không gắn nhãn đã hoàn thành checkpoint-location.

Chưa chạy E2E truyện hoặc ký Gate 1–4 trong lượt này; không cần ảnh để thẩm định thuần dữ liệu, không suy ra visual PASS. Mọi thay đổi source sau manifest freeze 2 làm giới hạn hash của biên bản này phải được xem xét lại. VIS-01 vẫn chờ 04D actual fix, QA và ảnh mới đúng nguồn.

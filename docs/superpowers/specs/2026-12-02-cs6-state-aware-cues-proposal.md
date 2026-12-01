# CS6 — Candidate lời dẫn theo trạng thái chốt, v1

- Ngày: 2026-12-02. Tác giả: 01. Chỉ tạo proposal này theo lease `docs/superpowers/**` trong worktree `C:/Users/phamt/.codex/worktrees/b306/game`; MAIN STOPWRITE.
- Trạng thái: candidate prose để 09 review text rồi Claude PRE riêng. Chưa phải nội dung sản xuất, bản sửa canonical spec hoặc chấp thuận runtime/function/Gate.
- Cơ sở: `docs/coordination/narrative-campaign/mgl-cam-02/39-narrative-outline-v1.md`, SHA256 `ac033b0c2a0fd3fde6594256e02bf87ca75e30ae281afff849ea406a3d0b2a1c`; 09 ROUND1 `READY_FOR_CLAUDE` tại `39-round1-critic09.md:3–16`; Claude39 `PASS`, Exit 0, `sourceChanges: []` tại `39-pre-review.md:1–18` và `39-pre-result.json:2–10`. PASS39 chỉ duyệt dàn ý, không duyệt bốn câu dưới đây.

## 1. Bốn candidate, ba cue trình bày

A-L và A-R là hai biến thể loại trừ nhau của cùng cue A. Mỗi lần phát vẫn chỉ có ba cue A/B/C, mỗi cue 5 giây, tổng 15 giây; không ghép cả hai biến thể A vào một lần phát.

### A-L — Chốt chưa nhả, 0–5 giây

> Chốt cầu vẫn cài, ghì chặt nhịp gỗ.

### A-R — Chốt đã nhả bằng E thật, 0–5 giây

> Chốt cầu đã nhả, không còn giữ nhịp gỗ.

### B — Dấu nước và lần bỏ sót, 5–10 giây

> Dấu nước còn hằn. Người lớn tưởng hai anh em đã theo ra đình.

### C — Đèn dầu và người còn chờ, 10–15 giây

> Đèn dầu soi lối sang miếu. Hay Cò vẫn trốn đâu đó, chờ người tìm?

## 2. Phép đếm và giới hạn đọc 5 giây

| Candidate | Unicode code points | Giây | CPS | Space tokens thô |
| --- | ---: | ---: | ---: | ---: |
| A-L | 35 | 5 | 7.0 | 8 |
| A-R | 39 | 5 | 7.8 | 9 |
| B | 61 | 5 | 12.2 | 14 |
| C | 65 | 5 | 13.0 | 15 |

CPS = số Unicode code points của đúng chuỗi candidate chia 5. Đếm cả khoảng trắng và dấu câu, không tính nhãn, Markdown, dấu trích dẫn ngoài chuỗi hoặc ký tự xuống dòng; cặp surrogate hợp lệ tính là một code point. Bốn chuỗi được kiểm NFC. Space tokens là số đoạn không rỗng khi tách bằng dấu cách U+0020; đây không phải số từ ngôn ngữ học hay tốc độ đọc thực.

Mỗi cue được dành 5 giây hiển thị. Bảng trên chỉ là phép đếm tải chữ theo thời lượng dự kiến, chưa phải phép đo người dùng đọc hiểu, kiểm chứng usability, duyệt thoại hoặc bằng chứng hình ảnh gameplay. Chưa chạy trình phát, browser, kiểm thử hoặc thu âm cho proposal này. Nếu thử thực tế chưa đọc kịp, phải rút câu rồi review lại trong khung đã duyệt; không tự tăng thời lượng hoặc bỏ hạt nhân truyện.

## 3. Ngữ nghĩa và nguồn trạng thái giữ nguyên

- A-L chỉ xác nhận chốt còn giữ nhịp cầu. A-R chỉ xác nhận chốt đã nhả do E gameplay thật; không khẳng định cầu đã hạ xong, đã thông hành, người chơi đã qua bờ hoặc đã hoàn tất màn 6. Hai câu không mô tả cinematic thực hiện thao tác.
- Authority đề xuất là manual release persistent, chờ PRE riêng của 02 chốt hợp đồng, ranh giới commit, save cũ và reset/restore. Không suy release từ `seenCutscenes`, `completedLandmarks`, checkpoint, vị trí hoặc quyền phát CS6. Mesh/collider/occluder phải khớp authority; nếu lệch thì sửa cơ chế, không dùng câu chữ khác để che.
- Lấy ngữ cảnh nhất quán khi playback thực sự bắt đầu sau bàn giao input, không cố định nhánh từ lúc tạo candidate hoặc chờ queue. Nhánh A và hình học dùng cùng revision trạng thái. Replay chọn lại A theo trạng thái vật lý hiện tại đã dựng/khôi phục, không tự xoay cầu/cửa để dựng lịch sử; finish/skip/replay không ghi release hoặc mission progress. Replay từ pause trả về pause.
- B trung tính về tư thế cửa: không khép hờ, đóng hoặc mở bằng lời. Hình ảnh vẫn phải là actual front door của nhà ao, không thay bằng legacy `house-front`, cửa gian trong hoặc cửa hậu. Q-peek chỉ là trạng thái tạm; clear Q không bảo đảm mesh tức thời về 0° vì factory dùng damp. Không cần nhánh lời riêng cho Q.
- B nối dấu nước với sự thật nền rằng người lớn tưởng hai anh em đã theo ra đình; C giữ đèn dầu, hướng miếu và câu hỏi về Cò còn trốn/chờ người tìm. Không thêm trẻ/ma xuất hiện, thuyền sơ tán, thủ phạm, ác ý của anh, folklore, nghi thức, tên đầy đủ, đáp án, vật chứng thứ tư hoặc lời đáp sau cổng. Replay không tăng tiết lộ theo tiến trình tương lai.
- “Việc hạ cầu tạo cơ hội nhìn lại căn nhà” là quan hệ trải nghiệm, không phải điều kiện cầu đã mở trước CS6. Không đổi trigger để ép khớp lời: CS6 vẫn có thể bắt đầu khi chốt còn cài; quyền mở nhiệm vụ và tuyến tắt hợp lệ giữ theo spec. Không buộc thao tác E thừa, nghe hết, xác nhận hoặc quay lại điểm dựng phim.
- Giữ ba cue/15 giây, camera và C35 `NONE`; proposal này không mở lại nhánh tìm camera C và không tuyên bố visual PASS.

Nguồn: `docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md:23,33,41–55,104–111`; `docs/superpowers/specs/2026-11-30-ma-giau-lac-campaign.md:17–19,43–58,125–133`; `src/ma-giau-lac/world/doors.ts:115–121`; `src/ma-giau-lac/main.ts:310–318,369–376,622`.

## 4. Hai temporal checks của 09 — nguyên văn

Trích `docs/coordination/narrative-campaign/mgl-cam-02/39-round1-critic09.md:13–14`, giữ nguyên văn để PRE/checklist tương lai không mất ngữ cảnh:

```text
1.Candidate latched→gameplaymanualrelease trướcplayback→chọnA-R;phátA-L→E→replay→A-R,noreplaymutation.
2.Bốntổhợpphảilàactualstatesđãdựng/khôiphụckhôngchỉfixtures;transitionalchưachứngminhwalkablekhôngcóclaimđãthônghành.
```

Bốn tổ hợp là latched/released × actual front door đóng/mở, phải đối chiếu lời với hình học đã dựng hoặc khôi phục thật, không chỉ gán boolean trong fixtures. Cần kiểm thêm Q→clear, chuyển tiếp và Continue/Retry theo hợp đồng đã review. Đây là yêu cầu tương lai, chưa phải kết quả đã chạy. Đã xem CS6 nhưng chưa nhả chốt là tổ hợp hợp lệ; released cũng không cấp sớm quyền xem hoặc tiến trình tương lai.

## 5. Các gap cơ chế vẫn OPEN

PRE37b xác nhận E lever hiện chỉ cue audio, cầu còn cố định; hai pond door IDs chưa có actual leaf/target tương ứng và graph mapping còn cần kiểm, cửa hậu là dependency riêng. Cơ chế E→authority→mesh/collider/occluder, cửa E/Q thật, graph/tuyến hợp lệ và save/reset/restore phải được hoàn thiện, review và kiểm chứng trước nghiệm thu chức năng. Không dùng việc viết lại narration, số test cũ hoặc A2 pawl readability làm bằng chứng các gap ấy đã đóng.

Nguồn: `docs/coordination/narrative-campaign/mgl-cam-02/37-state-audit-result.md:16–42,44–51,65–69,87–104`. Khóa save `ma-giau-lac-save-v1` giữ nguyên; proposal không đặt field, default/migration hoặc chính sách reset mới. Chờ PRE riêng của 02.

## 6. Ranh giới bàn giao

Chỉ tạo tệp proposal này. Không sửa `src/**`, `tests/**`, config, canonical campaign/cutscene spec, camera hoặc trigger; không triển khai content runtime. 09 phải review đúng bốn chuỗi và hash của bản này, sau đó Claude PRE text riêng trước khi xem xét cấp quyền runtime content. Chưa có claim usability/function/Gate. FINAL STOPWRITE sau khi ghi, đọc lại và lấy hash.

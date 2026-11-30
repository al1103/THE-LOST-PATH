# MGL-NAR-02B PRE

CLI Exit 0, text-only, không ký runtime/Gate.

**Kết luận: PASS** cho MGL-NAR-02B theo đúng phạm vi và nội dung đã nêu.

**Đối chiếu nhanh:**
- `CLUES`: 3 khóa khớp đúng `STORY_CLUE_IDS`, không có `paper-map`; mỗi `id`/`landmark` khớp `LANDMARK_CLUES`; mỗi vật chứng đúng 2 dòng trích dẫn nguyên văn từ spec mục 4.1; journal 3 mục khớp bảng 4.2 (mục thứ 3 có tóm tắt liên kết — spec cho phép rõ ràng, không bị loại).
- Kiểm tra giới hạn tiết lộ: giếng không có họ/tên đầy đủ/lũ; sân đình chỉ có họ (Trần/Lê), không tên riêng; nhà ao chỉ có tên riêng (Văn Lộc/Văn Lâm), không họ. Không mảnh nào lộ "Trần Văn Lâm" đầy đủ.
- `NAME_CHOICES`: đúng 3 bản ghi, đúng thứ tự, chỉ `id`/`label`, không cờ đáp án.
- `NARRATIVE_COPY`: toàn bộ chuỗi (map/hud×9/feedback×5/tutorial×2/hunt×4/shrine×9/ending×7) khớp verbatim với spec mục 5–7, bao gồm việc đã bỏ tiền tố "An:"/"Trẻ:" như yêu cầu và giữ nguyên dấu ba chấm ASCII ở `ending.exitLine`. Đúng 9 chuỗi HUD, mỗi chuỗi dưới 22 từ; không chuỗi lá nào vượt 140 ký tự.
- Phạm vi ghi: chỉ `content/narrative.ts` + test, ba export thuần dữ liệu, không hàm/side-effect/import runtime ngoài kiểu từ `contracts.ts` — đúng ranh giới lease `01`, không đụng `02` (progression/state) hay UI/world.

**Rủi ro nhỏ cần người viết test tự lưu ý (không chặn PASS):**
1. Đảm bảo file nguồn lưu ở dạng NFC thực sự (không chỉ nhìn giống) vì có nhiều dấu tiếng Việt — nên có một test so sánh bằng `.normalize('NFC')` để tự phát hiện nếu editor vô tình lưu NFD.
2. Test "mỗi journal không tiết lộ thông tin chưa đủ" nên viết thành assertion cụ thể (ví dụ regex không chứa "Trần Văn Lâm" nguyên cụm trong hai journal đầu) thay vì chỉ so sánh chuỗi, để bắt được hồi quy nếu nội dung bị sửa sau này.
3. `feedback.clueCollected` dùng chung cho cả 3 lần nhận giấy — nên có comment/test rõ đây là một hằng số tái dùng, tránh ai đó sau này tưởng thiếu 2 biến thể còn lại.

Không có điểm mơ hồ nào đủ nghiêm trọng để BLOCKED. Có thể triển khai ngay theo phần đã duyệt.

Điều phối xác minh: nhóm shrine trong proposal có đúng 8 key đã liệt kê; con số ×9 trong lời tóm tắt reviewer là lỗi đếm. Không thêm key hoặc câu chữ ngoài proposal để khớp lỗi đếm này. Test khóa chính xác theo proposal.

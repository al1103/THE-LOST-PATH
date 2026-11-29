# Mẫu Bàn giao Công việc Chuẩn (Handoff Template)

Mọi Agent (`01`–`08`) khi hoàn tất một nhiệm vụ phải gửi báo cáo cho `00 Coordinator` theo đúng 6 mục dưới đây. **Cấm báo cáo hoàn tất nếu thiếu lệnh kiểm chứng thực tế hoặc mã thoát.**

```markdown
## Bàn giao: <TASK-ID> — <Tên ngắn nhiệm vụ>
- **Agent thực hiện:** <Mã & Tên Agent, kèm UUID>
- **Trạng thái:** READY_FOR_REVIEW | BLOCKED

### 1. Tệp đã tạo / chỉnh sửa (đối chiếu khớp LEASES.json)
- `path/to/file.ts` — <mô tả ngắn thay đổi>

### 2. Ràng buộc & Bất biến đã kiểm tra
- [ ] Không import ngoài `src/ma-giau-lac/` (trừ `three`)
- [ ] Đã giải phóng đầy đủ tài nguyên trong `dispose()` / `stop()`
- [ ] Phù hợp các hằng số trong `docs/ARCHITECTURE.md`

### 3. Lệnh kiểm chứng thực tế & Kết quả
- `npm run typecheck` -> Exit `0`
- `npm test -- <path>` -> Exit `0` (`X/X` tests passed)

### 4. Bằng chứng đầu ra (Artifacts / Ảnh chụp / Log)
- <Đường dẫn log hoặc ảnh thực tế nếu có>

### 5. Giới hạn còn lại / Rủi ro đã biết
- <Ghi trung thực những phần chưa thuộc phạm vi task này; không thổi phồng độ phủ>

### 6. Đầu vào bàn giao cho Agent tiếp theo
- **Người nhận:** <Agent ID>
- **Hợp đồng / Hàm / Trạng thái sẵn sàng sử dụng:** <chi tiết>
```

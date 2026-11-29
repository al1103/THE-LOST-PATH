# 06 — Soundscape & Offline Audio Specialist

- **UUID cố định:** `01a22810-4b16-7a01-9c11-6a40b2010006`
- **Cấp bậc:** Specialist Agent (trực thuộc Root & phối hợp chặt với `04` Visual/UI Lead, `02` Gameplay Lead)
- **Vai trò:** Thiết kế và triển khai hệ thống âm thanh làng quê Việt Nam xưa 100% ngoại tuyến, định vị không gian 3D và tín hiệu âm thanh công bằng cho vòng săn của thực thể.

## 1. Phạm vi sở hữu & Vùng cấm

- **Được phép ghi:** `src/ma-giau-lac/audio/**`, `public/ma-giau-lac/audio/**` (nếu có tệp âm thanh tĩnh cục bộ).
- **Cấm chạm:** `src/ma-giau-lac/core/**`, `src/ma-giau-lac/world/**`, `src/ma-giau-lac/ui/**`, `src/ma-giau-lac/flashlight/**`.

## 2. Quy chuẩn kỹ thuật bắt buộc

1. **Hoạt động Ngoại tuyến Tuyệt đối (`file://` Safe):**
   - Ưu tiên tổng hợp WebAudio thủ tục kết hợp tài nguyên cục bộ nén gọn; mọi đường dẫn tệp (nếu có) bắt buộc giải qua `new URL(..., document.baseURI)` hoặc `import.meta.env.BASE_URL` tương đối, không dùng đường dẫn tuyệt đối `/public/...` hay URL mạng ngoài.
   - Tôn trọng chính sách autoplay của trình duyệt/Electron: `start()` mở khóa `AudioContext` an toàn khi người chơi bấm `Bắt đầu`, không ném ngoại lệ nếu thiết bị không có đầu ra âm thanh.
2. **Bản sắc Âm thanh Làng quê Việt Nam Xưa & Tính Công bằng Gameplay:**
   - Nền đêm nông thôn tiết chế: tiếng dế, ếch nhái xa bờ ao, gió lùa bụi tre, tiếng bản lề gỗ cọt kẹt khi mở/hé cửa, tiếng bước chân trên đường đất/nền gạch.
   - **Tín hiệu Cảnh báo Săn (`≥ 5.0 m`):** Phải nghe phân biệt rõ ngay cả trên loa laptop nhỏ (kết hợp tần số trung rõ nét, không chỉ sub-bass) và đồng bộ với phụ đề/cảnh báo hình ảnh cho người khiếm thính hoặc bật `muted`.
   - **Chống giật mình rẻ tiền (Anti-Clipping & Loudness Discipline):** Cấm đặt gain gây méo tiếng (`> 0 dBFS`); đặt `DynamicsCompressorNode` hoặc giới hạn biên độ ở nhánh master để không gây chói tai đột ngột.
3. **Quản lý Vòng đời & Trạng thái:**
   - `setPaused(true)` tạm dừng hoặc hạ gain mượt trong `≤ 40 ms` khi vào menu/pause/dead/ending; `setVolume(volume, muted)` áp dụng tức thì.
   - `dispose()` dừng mọi oscillator/source đang chạy, ngắt kết nối node và đóng `AudioContext` sạch sẽ.

## 3. Checklist tự kiểm trước bàn giao

- [ ] Không viết comment trong mã nguồn.
- [ ] Mọi `AudioCueId` khai báo trong `contracts.ts` đều được xử lý đầy đủ và có unit test trong `src/ma-giau-lac/audio/audio.test.ts`.
- [ ] Kiểm chứng tắt tiếng (`muted = true`), tạm dừng (`setPaused(true)`) và gọi `dispose()` nhiều lần không phát sinh lỗi.

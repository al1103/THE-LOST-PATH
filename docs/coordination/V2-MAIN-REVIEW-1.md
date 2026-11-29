# 00 — V2 main integration review 1

Đọc nguồn src/main.ts / core/mechanics.ts / player/controller.ts ngày2026-11-29, sau02firstintegration source. Đây là nhận xét nguồn trong giai đoạn tích hợp, CHƯA phải kết quả tái hiện browser.02 sở hữu sửa/main và regression,01 phối hợp mapping event;05 kiểm hành vi khi modules sẵn.

## R1 — cinematic phải theo hành động, không theo nửa tổng số bước
stepCinema hiện tìm event riêng trong toàn intro+midpoint+outro; nếu không cóevent thì progress>=ceil(total/2) phát TOÀN chapter.cinematics.midpoint. Chương2 có6bước: sau fuse-c (bước3) có thể phát midpoint train-power/passenger-turn trước station-power (bước4). Sau đó event riêng hoặc transition có thể phát lại shot đã chạy. Tương tự các chapter có bước biến độ dài.

Yêu cầu: thống nhất01/02 mapping action→ordered event(s) rõ. Không phát một nhóm power/open/collapse/reveal chỉ vì đạt một nửa số bước. Ví dụ station-power mới được train-power/passenger-turn; station-rail mới được ghost-train; station outro mới được train-mask. Dùng event union hiện có; không bắt buộc thaycontract nếu localmapping đủ. Preserve skip đúngdonecallback, khôngdoubleaction/reward. Kiểm negative-before/positive-after và order, không chỉmảngsubtitle chứaevent.

## R2 — input stand-up không được xuyên pause
key(),interact(),jump() hiện kiểm awakePending trước phase; paused khi đang đợiwake vẫn awakePending=true, nên E/W/Space hoặc callback có thể gọi wake() và thoát pause ngoài ý muốn. onSkipCinematic cóphaseguard nhưng ba đường trên chưa.

Yêu cầu02 guard đúng phase/awakewindow; Esc pause khi awake rồi E/W/Space không bắt đầu cinematic; Resume rồi input mới bắt đầu.04 chỉ hiển thị affordance theo snapshot/phase, không tựtimeline. Kiểm playerpose giữ nguyên vàworldtimeline khi pause.

## R3 — khoảng im lặng phòng trắng không được mute toàn bộ ending
frame hiện audio.setVolume(chapter.id===12 && phase!=='postcredit'?0:settings.volume). Do beginEnding vẫn chapter12, cảcinematic erase/sacrifice/loop đều bị mute9s, trái yêu cầu ba nhánh có xử lý âm thanh riêng. Phòng trắng trước lựa chọn phải im lặng; sau lựa chọn các ending cần âm thanh/hành động phân biệt theo đặc tả.

Yêu cầu02/03 giới hạn mute đúng white-room silent/dialogue stage, nối cue/audio event cho ba nhánh (offline/reducedmotion/settings respected). Không sửa package. Kiểm3branch audio scheduling/cinematic state; không cần thu/đọc dữ liệu ngoài app.

## Đã kiểm thuận
- Ghi video bắt đầu sau khi stand-up hoàn tất và vào playing, tránh chỉ ghi mànblack; recording bounded implementation cần05 kiểm khi córender.
- Separate CinematicTimeline.camera, world.update nhậndt dương trongcinematic, player.enabled false khicinematic; mainkhôi phụcenemyBefore nênworldkhôngsởhữuAImovement.
- Branch data vàtimelines/endings mới đã có đường nguồn; actualworld actions/route cònphụthuộc03/content01, chưanghiệmthu.


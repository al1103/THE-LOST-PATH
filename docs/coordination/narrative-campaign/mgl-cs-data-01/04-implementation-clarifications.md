# CS-DATA v4 — Làm rõ triển khai sau PRE PASS

Claude technical PRE CLI Exit0: A02 PASS, B01 PASS, overall PASS; xem03-v4-technical-pre-result/review. Không đổi scope/literal/types/API.

1. Contracts chỉ append đúng ba types; mapping cue→intro ở dictionary private, không thêm mapping runtime ở contracts và không thêm comment code thừa.
2. Known-ID guard cục bộ là predicate: typeof value === string, rồi so thành viên tuple CAMPAIGN_INTRO_IDS tin cậy. Dùng tuple.some(id => id === value) hoặc loop trên tuple thật để narrow; không cast raw unknown thành CampaignIntroId, không gọi method/iterator của input. Guard ID trước canonical validation theo proposal.
3. Hai tệp mới UTF-8 không BOM; giữ NFC, exact literal bytes và ba dấu chấm ASCII. Không normalize khi query để che dữ liệu sai.
4. Double validation có chủ ý: lấy canonical copy từ validateCampaignProgress, chỉ truyền canonical vào getCampaignReplayIds dù helper validate lần nữa; không tối ưu bằng raw progress.
5. Chín fixture n0..8 dựng qua factory và actual reducer/API theo diễn tiến earned hợp lệ, assert validator canonical không null. Expected quyền/literal dùng bảng độc lập, không lấy getCampaignReplayIds làm expected. Negative fixtures clone rồi phá có mục đích, không đổi validator hoặc fabricate receipt.

Root sẽ giao02 append types trước; chỉ sau handoff/hash contracts và guard mới giao01 producer. Chưa main integration/VO/shot/đủ game hoặc Gate.

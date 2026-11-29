# BUILD-V2-01 — Đối chiếu causal action / event / shot ID

Đọc source hiện tại, không phải kiểm UI. ACTION_SHOT_IDS của01 là lịch phát exact shotID để02 dùng. Một event có thể dùng ở nhiều mốc khác nhau; lọc mọi shot theo event sẽ trộn mốc.

Main hiện có tham chiếu ACTION_SHOT_IDS: false. Nếu chưa dùng, các sai lệch dưới đây vẫn cần02nối; có import chưa thay proof thao tác đúng thứ tự.

| Action | Shot IDs theo01 | Cách event-filter cũ lấy | Mức kiểm |
| --- | --- | --- | --- |
| office-login | c04-midpoint | không shot | SOURCE delta, không UI proof |
| lab-breaker | c06-breaker-open-action | c06-breaker-open-action, c06-climax | SOURCE delta, không UI proof |
| machine-control | c08-midpoint | không shot | SOURCE delta, không UI proof |
| machine-decision | c08-machine-choice-action | c08-midpoint, c08-machine-choice-action, c08-climax | SOURCE delta, không UI proof |
| mirror-path | c09-midpoint | không shot | SOURCE delta, không UI proof |
| mirror-shards | không causal shot tại action này | c09-midpoint, c09-climax | SOURCE delta, không UI proof |
| mirror-bed | c09-climax | không shot | SOURCE delta, không UI proof |
| apocalypse-switch | c10-midpoint | c10-midpoint, c10-climax | SOURCE delta, không UI proof |
| apocalypse-roof | c10-climax | không shot | SOURCE delta, không UI proof |
| control-first | c11-midpoint | c11-midpoint, c11-climax | SOURCE delta, không UI proof |
| control-door | c11-climax | không shot | SOURCE delta, không UI proof |

## Ca phải giữ thứ tự

- Station-power chỉ train-power → passenger-turn; station-rail ghost-train; train-mask chỉ transition. Không trigger ở fuse-c3/6.
- Lab-breaker chỉ mở pods, không đọc TEST12 TERMINATED/PREPARING13 trước terminal; terminal lines ở outro sau thao tác terminate.
- Machine-control cho First3line trước decision; decision chỉ cue branch/overload; RealityAccesswarning lúc rời.
- Mirror-path cho claim/shatter trước crouch-dodge; mirror-bed cho bed/warning; không gom hết sau mirror-shards.
- Apocalypse-switch không được phát rooftop Why/SaveEveryone; rooftop action/transition mới nhận payoff.
- Control-first không phát câu Only one of us trước Firstchoice; control-door/outro mới cho boundaryline.
- White intro giữ đủ5câu một lần; final-chair chỉ lời kết chuẩn bị lựa chọn, không phát lại5câu theo event-name.

## Khoảng trống authoring/runtime cần ghi rõ

Opening cinematic intro đang rỗng ở các chương: 2, 3, 4, 7, 8, 9, 10, 11. Mỗi chương vẫn có B4shot đầy đủ; cần establishing hook/track không kích causal-event sớm, không alias bell/album/shatter để giả đủ. Đây là gap scene/timeline phải báo, không nhận đã dựng opening full.
Guardian hỏi trong label interaction trước chọn; temple-bell cinematic chỉ ring/freeze sau trả lời. Child room/album memory cần03thể hiện figure đúng nơi, không dùng hai câu thay actor.
Full noEmit trước đó còn lỗi src/world/index.ts đang theo themesV1/surfaces;01không sửa03files. Chạy type riêng content/contracts để tách lỗi own source khỏi owner khác.

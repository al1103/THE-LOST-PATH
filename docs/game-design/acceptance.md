# BUILD-V2-01 — Nghiệm thu canon và hành động 0.2.0

Mỗi beat cần: nội dung đúng → code/state → scene/hành động → input và bằng chứng. Unit pass không thay route 12 chương. Subtitle hoặc option label không chứng minh hành động vật lý. Bằng chứng 0.1 chỉ là lịch sử, không dùng làm kết quả V2.

## Kiểm data và hồ sơ

- Đủ 12 title/theme/mechanic đúng V2_LAYOUT; step IDs/actions/positions khớp contract mới nhất, variable count, không fixed ba node.
- Exit dùng getExitPosition(id): đền [0,5.5,-22], các chương khác [0,1.5,-22]. Temple gravity [-3,2.2,5] nằm trên island1 đã tới được.
- City c01-doc-1 là optional shop photo [-14,1.2,4], c01-doc-2 optional office computer [13,1.2,-4]. Phone là mandatory action riêng; đọc phone không tự thu optional, bỏ optional không khóa tower.
- Không blanket hai documents/chapter hoặc 24 tổng. Phòng trắng không nhét paper/desk/console. Evidence bắt buộc có thể là action/scene chứ không đều là journal pickup.
- Giữ nguyên câu First “No.” dù ngắn. Không ép mọi line dài hơn 5 ký tự để làm sai câu bắt buộc.
- Một tệp active mỗi prefix01–12. A–H đủ, B≥4 shot/9 trường, C sáu đoạn và exact action table, D trùng runtime, E≥3 event/6 trường, F đầy đủ English, G choice/state, H nối đúng.
- Ending IDs erase/sacrifice/loop, không threshold ẩn. Machine8 key machine-8, First11 key first-11; hậu quả cần nhìn/nghe được.
- Chỉ root build/dist/package. 01 chỉ source content/docs; tests/noEmit/dev được phép.

## Route QA theo chương

| Chương | Thao tác | Điều kiện quan sát được |
| --- | --- | --- |
| 1 City | New Game đợi black, nhấn E/W/Space; phone; hai optional; thử đường ra rồi tháp | Input mới đứng, tutorial trễ; sender Elias/hai tin; optional độc lập; loop có dấu, lights/audio dẫn; corridor12 cửa/rooftop double thật, không hub |
| 2 Train | Thu 2 fuse thử power, thu đủ3; install/panel, rail, tunnel; gaze/crouch/noise | Thiếu fuse bị chặn; passenger head-turn sau power; ghost train ngoài ray; attendant và cover có hệ quả; unmask nối3 |
| 3 House | Đi5phòng; liếc/giữ album3s; low→key→high→raft→escape | Dry memory/chair đổi; water mét0.55/0.15/2.0; latch/raft/collision đổi thật, có bậc leo thật; collapse/child accusation/retry |
| 4 Office | Login; đi gate rồi nhận chair/picture/worker; thử sai | Vật đổi nhìn được, đúng mới tiến; visited-only threat; cửa mở là hậu quả, ghế trống quay/ảnh sau |
| 5 Park | Wheel canh thời điểm; mirror Q; ride giữ6s; theater | Ba game khác, fragment và scene đổi; mascot gaze; CCTV ghi đúng video/fallback; audience/operator image/góc người xem fiction |
| 6 Lab | Đếm12pods, inspect12, breaker rồi terminal≤75s | Biến thể/eye-open/bang-glass; pods mở lần lượt, clones đi; TERMINATED→PREPARING13 không reset save |
| 7 Temple | Push block, jump/climb, gravity, ba bell, guardian/ring; rơi thử | Support/height/collision thật, không floor chung; symbol trước guardian, đáp12 archived không run deaths;12 đảo/Elias freeze/cửa trời |
| 8 Machine | Energy sai/đúng101, cooling hold3s, control canh pulse; ba branch | Ba subsystem khác, đủ ba câu First; lưu shutdown/restart/deeper; cảnh9 khác thật; Reality Access warning |
| 9 Mirrors | Inspect clue, Q cross physical path, crouch shards, bed | Reflection đổi thông tin/reachability/support; copy claim là lời nhân vật; bed và First warning nối10 |
| 10 Apocalypse | Nhận landmark1; activation→run70s→roof; fail/Retry | Trách nhiệm/cascade rõ; wave/collapse geometry, route và checkpoint công bằng; rooftop payoff |
| 11 Control | Review collected,11purpose, reveal, trust/reject/control | Không bịa evidence hoặc countgate; First original/phức tạp; framing/thoại12 đổi, vẫn A/B/C |
| 12 White | Silence/5câu rồi thử erase/sacrifice/loop từ earned checkpoint | Không HUD/ambience/props thừa; ba action3D khác; mọi nhánh credits→postcredit→THE END; Loop vào city thật giữ history |

## Năm câu phòng trắng theo đúng thứ tự

1. First: I have lived in this room for a very long time.
2. Elias: Does the real world still exist?
3. First: No.
4. Elias: Then why do we keep going?
5. First: Because you have never accepted that you failed.

Sau mỗi A/B/C: lưu branch → cinematic riêng → credits (có Skip) → phone gameplay local → camera lùi bàn tối/watch03:17 → “You have completed 12 chapters.” → “But who is playing this game?” → màn tắt/THE END. Nếu không ghi được video phải ghi “Gameplay recording unavailable — reconstructed local scene”; ảnh dựng không được nhận là footage thật. Không dùng dữ liệu ngoài app cho meta.

Loop có ContinueLoop vào city1 thật sau postcredit, giữ history/evidence/playtime. New Game riêng mới xóa history. Machine8 và First11 không khóa final actions bằng điểm.

## Regression xuyên chương

- Save v2 không đọc/ghi/ánh xạ key v1, validate earned progression/choices/version; giữ settings key.
- Cinematic theo exact action→ordered events. Không generic halfway; không power/head-turn trước install, album trước gaze, bell trước ring, shatter trước encounter.
- Skip và xem hết cùng state; credits Skip vẫn postcredit, không double commit/reward.
- Camera cinematic riêng, không reset player pose; actor/world vẫn animate khi input khóa; Pause thật dừng timeline. Reduced Motion giữ clue.
- Range/raycast/current-step/feet/support gate thật; choice không bypass physical action.
- Death→Retry và reload→Continue dùng earned checkpoint. Không fabricated save/teleport để gọi đã chơi.
- Kiểm branch scene cùng log thao tác/ảnh. Dev journey khác packaged journey; root kiểm binary Windows offline riêng, không suy thành NSIS clean install hoặc hardware FPS.

01 kiểm authoring/data/docs và lệnh đã chạy. 02/03/04 chứng minh runtime/scene/UI; 05 ghi actual-input coverage; root ghi package/offline proof. Beat-matrix ghi gap, không đánh implemented vì chỉ có dialogue array.

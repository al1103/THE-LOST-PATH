# MGL-OPENING-CHILD-VOICE-01 v1 — Lời đếm và chỉ dẫn diễn đọc mở đầu

- Ngày: 2026-12-01. Tác giả Lead `01`, UUID `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2` giữ nguyên.
- **Trạng thái: ĐỀ XUẤT nội dung `/tmp` để Root chuyển `09` phản biện tối đa hai vòng; chưa READY_FOR_CLAUDE, chưa Claude PRE/PASS cho phần mới.** Không source, asset, contract, producer, spec hoặc test write; không gọi Claude, browser, child agent hoặc chạy project tests.
- Authority hiện hành đã đọc: `SOURCE_FREEZE_7_AUDIO_PCM_QA`; runtime root duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không dùng thư mục chính đang có writer ngoài phiên. Freeze 7 là nguồn hiện hành; các ghi chú freeze5/P1 DATA trong outline gốc là lịch sử, không dùng để thay trạng thái Root hiện tại.
- Producer01v4 giữ nguyên bytes, ba shared types, tám cue IDs, tám board/bốn board im lặng. `cs1` vẫn một board ba câu An A → B → C, không thêm cue VO thứ tư hoặc một phim khác. Phần mới duy nhất về literal là lời đếm của trẻ ở mục 2; mục 3 chỉ hướng dẫn đọc đúng ba câu An đã duyệt.

## 1. Nguồn và giới hạn delta

1. `/tmp/mgl-opening01-outline-v1.md` §2.C đã cho tiếng trẻ đếm trong ngõ trước câu hỏi của An, nhưng cố ý chưa chọn chuỗi số hoặc voice asset. Mục này chỉ điền đúng khoảng trống đó, không viết thêm sự tích/đối thoại.
2. `docs/superpowers/specs/2026-11-30-ma-giau-lac-narrative.md` §3 nhịp gate và opening outline cho caption cũ `[Tiếng trẻ đếm ở cuối ngõ]`. Không đổi caption đó thành tên trẻ, tọa độ actor hoặc cảnh báo săn.
3. `/tmp/mgl-opening-runtime01-v2-addendum.md` §1–3 yêu cầu lời đếm nghe được thật, B06 media master và plan production 20–25 giây inclusive, target biên tập 24 giây chưa đo. Start gesture → FPS 20–30 giây của đường tự chạy thành công có cả chuẩn bị; không được cộng một lượt phim/voice thứ hai để lấp thời lượng.
4. `/tmp/mgl-cs-data01-proposal-v4.md` §2–4 giữ ba An cue IDs/literal và dictionary riêng; audio event trẻ không được nhét vào union/cues của producer. Addendum runtime v2 cũng chỉ cho `OpeningPlan.cues` ba An cues. Outline này không thêm field/API/event ID triển khai hoặc tự sửa hai bản đó.

## 2. Một sự kiện giọng trẻ — literal đề xuất mới

| Thành phần | Đề xuất chính xác |
| --- | --- |
| Người nói trong truyện | Một giọng trẻ em vô danh đang đếm; không xác định tên, giới tính, tuổi cụ thể, quan hệ với An hoặc danh tính thực thể. |
| **VO literal tiếng Việt mới** | `Một... hai... ba...` |
| Chức năng | Gợi cuộc đếm đang diễn ra trong xóm; đủ để An tự hỏi ai còn ở đó. Không gọi An, không giao nhiệm vụ, không nói đã tìm thấy/đang trốn ở đâu. |
| Cách đọc | Phát âm rõ ba số như một đứa trẻ mải đếm khi chơi. Tự nhiên, nhỏ nhưng còn nghe thành lời; không hát vè, hét, gằn giọng, khóc hoặc làm giọng quỷ. |
| Nhấn | Nhấn rất nhẹ nhịp đầu mỗi số; không có số nào mang trọng âm như mật mã hoặc khẩu lệnh. “Ba” phải nghe trọn âm, không bị cắt cụt để tạo giật mình. |
| Khoảng ngừng đề xuất | Giữa “một”/“hai” và “hai”/“ba” mỗi khoảng khoảng 0,4–0,7 giây; đây là gợi ý diễn đọc CHƯA đo, không hard timestamp hoặc metronome. Sau “ba” để giọng lắng tự nhiên. |
| Ước lượng độ dài | Khoảng 2,5–4 giây cho một lượt ba số kể cả ngắt nội bộ; CHƯA thu, CHƯA nghe, CHƯA đo. Nếu không hợp nhịp thì dựng/đọc lại tự nhiên và review theo scope, không time-stretch hoặc nuốt chữ. |
| Caption đã có, không literal mới | `[Tiếng trẻ đếm ở cuối ngõ]` chỉ theo real approved child event của B06, cùng session/media clock. Không dùng numeric subtitle như đếm ngược gameplay. |

Ba cụm `...` trong literal là ba dấu chấm ASCII cho khoảng ngừng/mạch đếm còn bỏ ngỏ, không phải chữ được đọc, nhịp cố định hoặc chỉ dẫn tạo tiếng vọng lặp. Ghi đủ đúng ba số một lần trong script; không ad-lib số tiếp, câu mời gọi, tên riêng, lời thì thầm, cười hoặc tiếng khóc mới. Không vòng lặp đếm lại trong opening hoặc phát chồng vào lời An.

“Giọng/lời đếm thật” ở phần yêu cầu nghĩa là có asset tiếng nói đã được tạo hợp lệ, người nghe nhận ra ba số tiếng Việt và được `06` nghe/kiểm trong scope B06 sau PRE. Tone/beep/noise/nhạc hoặc ambience hiện có không thay được lời đếm đó. Hiện chưa thu/chọn diễn viên, nguồn giọng, phương pháp sản xuất, accent hoặc tệp âm thanh; không khẳng định đã ghi âm một trẻ thật, giả danh một người cụ thể hoặc coi proposal text là asset đã sẵn sàng.

## 3. Chỉ dẫn đọc ba câu An — literal/ID giữ nguyên

Cùng một giọng nội tâm An xuyên cả ba câu, gần và rõ hơn tiếng trẻ theo bản mix được B06 PRE riêng. Giọng mệt/băn khoăn nhẹ của người chưa nhận ra đường, không người kể toàn tri hoặc người đã biết đó là ma. Không chọn giới tính/độ tuổi/giọng vùng mới ở tài liệu này. Nhãn `[An nghĩ]` chỉ ở subtitle, không đọc vào VO. Hướng nhấn và ngắt dưới đây là chỉ dẫn diễn đọc, không sửa bytes hoặc dấu câu của literal.

| ID đã có | VO literal giữ nguyên | Subtitle giữ nguyên | Nhấn/ngắt/tâm thế đề xuất | Ước lượng CHƯA đo |
| --- | --- | --- | --- | --- |
| `cs-text-01-opening-a` | `Mình lạc đường rồi.` | `[An nghĩ] Mình lạc đường rồi.` | “Mình” khẽ tự nhủ; nhấn nhẹ cụm “lạc đường”, “rồi” hạ tự nhiên như nhận ra tình thế. Đọc thành một ý liền, không kéo dài từng từ hoặc thêm tiếng thở nặng thành hiệu ứng hù. | Khoảng 1,5–2,5 giây. |
| `cs-text-01-opening-b` | `Chẳng biết hỏi ai.` | `[An nghĩ] Chẳng biết hỏi ai.` | Một lời băn khoăn, hơi bỏ lửng ở “ai”; nhấn nhẹ “hỏi”. Không đọc “chẳng” thành lời khẳng định ở đây chắc chắn không có ai, không mỉa mai hoặc tuyệt vọng. Có khoảng yên sau câu trước khi tiếng trẻ xuất hiện. | Khoảng 1,5–2,5 giây. |
| `cs-text-01-a` | `Ai còn ở trong xóm thế này?` | `[An nghĩ] Ai còn ở trong xóm thế này?` | Sau khi nghe trẻ, ngạc nhiên kín đáo; nhấn nhẹ “ai”, giữ cả câu như câu hỏi trong đầu, cuối câu hỏi tự nhiên. Không gọi to qua cổng, nói như nhận mặt ma hoặc gấp gáp thành báo săn. Không chèn thêm “có” hay đổi từ. | Khoảng 2,5–3,5 giây, đúng mức ước lượng cũ. |

Không đọc ba câu bằng cùng một cao độ/nhịp; độ thay đổi theo ý nghĩa, không tăng giật gân. Các khoảng ngừng giữa số/câu/hình dành cho người nghe hiểu, không phải yêu cầu nói thật chậm để đủ 24 giây. Phụ đề An vẫn exact, không thêm chú thích giọng, chữ nhấn, dấu ba chấm hoặc dấu gọi vào bản hiển thị.

## 4. Placement trong một plan 20–25 giây, target 24 CHƯA đo

Ý đồ trình tự duy nhất: **shot A / An A → shot B / An B → shot C / tiếng trẻ đếm → khoảng yên ngắn → An C → khoảng lắng rồi hoàn trả FPS hợp lệ**. Child event chỉ nằm trong shot C; không thêm shot D, phim riêng, mission hay intro mới. Không phát child-count ngay lúc menu/Start click hoặc trước An B để đảo logic câu hỏi. Không overlap child với bất kỳ câu An nào.

| Nhịp kể trong plan | Phần được trình bày | Ngân sách biên tập thử, CHƯA đo |
| --- | --- | --- |
| A | Cảnh lối/cổng có thật và câu An A; phần còn lại cho hình/không khí có nghĩa. | Gợi ý khoảng 7 giây. |
| B | Chi tiết xe bỏ lại/mép giấy đúng outline và câu An B; chưa đọc họa đồ/cấp credit. | Gợi ý khoảng 7 giây. |
| C | Cổng/ngõ theo shot được proof: ba số trẻ, khoảng yên khoảng 0,5–1 giây sau tiếng cuối, câu An C và khoảng lắng ngắn. | Gợi ý khoảng 10 giây. |

7 + 7 + 10 = 24 chỉ là budget dựng thử, KHÔNG measured plan, asset duration hoặc timestamp schedule. Không lấy các độ dài ước lượng trong bảng đọc để tự tạo production cue windows. Tổng plan sau nghe/dựng/đo thật phải thuộc 20–25 giây inclusive và thỏa toàn bộ clock/ownership/return policy của runtime addendum. Timeline sản xuất gồm cả child event và khoảng lắng trong cùng media epoch B06; không cộng thêm 2,5–4 giây child lên ngoài 24 giây thử này.

B06 phải handoff bản voice/child nghe rõ, các khoảng shot/cue/event đã đo và phần clock/readiness/cancel được PRE; `02` mới bind plan/API theo thứ tự owner. Nếu bản đo không fit: `01/06` điều chỉnh dựng/cách đọc tự nhiên hoặc review lại phần thay đổi, không ép tăng tốc, cắt âm tiết hoặc kéo khung đen. Giữ ý A/B/C, ba literal An và child literal đang xin duyệt; thay literal phải review lại. Không lấy chuẩn bị tối đa 5 giây làm khoảng im lặng cho đếm: khi preparing chưa media-ready thì chưa được phát voice/caption như đang playing.

## 5. Quyền phát/caption và ranh giới không đổi

- Sự kiện trẻ tách ba spoken An cues: không sửa producer01v4, ba shared types, `OpeningCueId`, `OpeningPlan.cues`, dictionary hoặc union tám cue IDs. Không gán một ID `cs-text-*` thứ chín, không tạo catalog child song song hoặc hardcode một bản An khác vào audio. Metadata “child event” trong outline chưa là tên API/field/event enum được phép append.
- Caption cũ chỉ bật khi B06 xác nhận logical child event thực của đúng session đã schedule/bắt đầu theo media master. Muted vẫn có real scheduled event và caption theo cùng clock; không có asset, chưa ready hoặc lỗi thì không giả lập tiếng trẻ/caption để làm opening trông đủ truyện. Error/denied dùng return policy an toàn, không tự tạo readiness hoặc coi text+ambience là opening hoàn chỉnh.
- Caption chỉ mô tả sự kiện đã nghe; “cuối ngõ” giữ nghĩa không khí đã được duyệt, không chỉ trái/phải, vị trí actor ẩn, mũi tên/radar hoặc một body target. Không dùng một tọa độ actor/sound suy đoán để chứng minh voice source. Mix/khoảng cách/occlusion thuộc PRE `06/02`, không chốt dB/panning/reverb ở outline truyện.
- Bản xem lại chỉ ở quyền earned CS1 sau Start hợp lệ và theo runtime presentation policy, không queue lịch sử hoặc lộ cảnh tương lai. Bỏ qua, tắt tiếng hoặc không xem hết không cấp/mất quest, clue, họa đồ, tutorial/receipt hoặc checkpoint. Không dùng việc nghe đủ ba số làm điều kiện chơi/giải đố.
- Skip từ frame đầu, error/cancel/blur/hidden dừng sạch voice/child/caption của đúng session theo addendum; không chờ đọc trọn chữ khi người dùng đã skip. Không dồn đoạn đếm hoặc câu An bị nhảy qua vào sau phim, không dùng số “ba” để phát cảnh báo săn, bắt đầu đếm ngược/ma áp sát hoặc reset ma.
- Không trẻ hiện hình/giật mình, fake hunt, lời mời cứu trẻ, biệt danh/tên thật, quan hệ anh em, lũ/cái chết, ba vật chứng, miếu/đáp án/ending hoặc backstory mới. Tiếng đếm chỉ gợi một cuộc chơi chưa rõ chủ thể. Không hồi ức ở opening.
- Game tiếng Việt 100%, media đóng gói cục bộ/offline `file://`; không runtime TTS hoặc streaming mạng. Giữ phong cách 3D gameplay thực; không thêm hình/video minh họa riêng để chữa thiếu audio hoặc đổi camera/đèn cho cue này.

## 6. Điểm cần 09 phản biện và handoff

1. Chỉ ba số `Một... hai... ba...` đã đủ gợi một tiếng trẻ mải đếm, không thành mật mã/cơ chế đếm ngược hoặc sự tích mới hay chưa?
2. B → tiếng trẻ → C có đúng logic nhận biết, giữ B là băn khoăn và C là câu hỏi, không xác nhận chắc chắn chủ thể là ma hay người cần cứu hay không?
3. Chỉ dẫn tự nhiên/nhấn/ngắt có để người đọc tự diễn hợp tiếng Việt, không ép kéo giọng/âm cuối hoặc đưa nhịp không thể fit plan20–25s sau đo không?
4. Child event tách khỏi ba cue An và caption thật khi muted/skip/error đã đủ ranh giới, không âm thầm sửa contract/producer/timing authority hay chưa?

Root chuyển bản exact này cho `09` tối đa hai vòng; `01` không tự gọi reviewer/Claude hoặc gắn READY. Nội dung child mới và chỉ dẫn diễn đọc chưa được duyệt sản xuất. Producer01v4 và runtime addendum giữ nguyên; các task API/assets/đo nhịp/tích hợp/QA cần đúng PRE/ledger/lease sau đó. Chưa có voice/video playback hoặc Gate PASS từ tài liệu này.

### Input hashes và guard nguồn

- `/tmp/mgl-opening01-outline-v1.md`: `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`
- `/tmp/mgl-opening-runtime01-v2-addendum.md`: `52db9d40c762ab156895e242a8e7caf943ea89e034386c61a36d89d419e99cab`
- `/tmp/mgl-cs-data01-proposal-v4.md`: `00c0d2b968e3f9f938f69ddc57ab90cd234ec973de2cae438fcc51a738a50b7a`
- Freeze 7 manifest: `d6866c6902d96b5d438c2f4d160113e0dcc76087c4680ebde501bd52a559f472`; đã đối chiếu 44 SHA256 + mtime_ns + size và inventory31 trước ghi proposal. Guard cuối trước/sau sẽ được báo ở handoff; dùng số nguyên Python cho nanosecond, không qua JavaScript Number. Không dùng guard này thay QA audio/visual/runtime.

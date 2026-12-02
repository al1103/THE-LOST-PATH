# MGL-OPENING-01 v1 — Dàn ý ba nhịp truyện trước điều khiển

- Ngày: 2026-12-01. Tác giả Lead `01`, UUID giữ nguyên `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2`.
- Trạng thái: ĐỀ XUẤT trong `/tmp` để Root chuyển `09` phản biện tối đa hai vòng, rồi Claude PRE đúng phiên bản. Chưa `READY_FOR_CLAUDE`, chưa PASS cho phần mới, chưa spec/source/content/assets hoặc kích hoạt runtime.
- Yêu cầu mới do Root giao: khi nhấn `Bắt đầu` lượt mới, cung cấp một đoạn mở đầu có hình động 3D và âm thanh kể chuyện rồi tự chuyển sang chơi; tiếp tục hoàn thành game theo thứ tự phụ thuộc và Gate. Riêng bàn giao này chỉ là outline/literal, không nhận phần triển khai đã xong.
- Authority duy nhất cho lượt này: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi original repo. SOURCE FREEZE5 còn hiệu lực; DATA-B1 P1 array audit đang do `02` chuẩn bị sửa và Gate 2 torch P1 vẫn mở. Không source, spec, content, assets, Claude, browser, render hoặc test writes trong lượt outline này. CS data producer proposal v2 tiếp tục HOLD nguyên trạng.

## 1. Delta cần được duyệt riêng

Thay riêng ý đồ/nhịp CS1 cũ 12–15 giây bằng **một opening ba nhịp, mục tiêu tổng 20–30 giây nếu xem hết**. Đây là khoảng biên tập ước chừng, chưa đo thử đọc, voice, playback hoặc playtest; không phải thời gian buộc xem. Opening mới thay vai CS1, không nối thêm một phim dẫn nhập rồi bắt xem tiếp CS1 cũ. Tổng vẫn tám phần mở đầu nhiệm vụ; CS2–CS8 giữ nguyên ý đồ, literal, trigger và ranh giới tiết lộ đã duyệt.

Giữ mặc định cinematic realtime/native 3D từ chính world, camera/render và hậu kỳ game; không đổi sang màn đen, slideshow chữ hoặc video kể hết truyện. Cả ba nhịp dưới đây chỉ là ý đồ hình/âm, chưa chọn tọa độ, shot đã chứng minh, timestamp, track, API hoặc schema. Camera/đèn/visibility/fallback, viewmodel/beam, playback/input/audio ownership và đo nhịp cần PRE riêng đúng owner `02/03/04/06` cùng kiểm toán/QA liên quan. Chưa coi mọi prop nhìn thấy/đủ sáng trong world là đã có shot hợp lệ.

Nội dung mới được đề xuất: hai câu nội tâm ngắn ở nhịp A/B. Câu hỏi cuối CS1 cũ giữ byte-exact. Không có người kể toàn tri, hồi tưởng tai nạn hoặc cảnh xe hỏng trong lúc An sử dụng.

## 2. Ba nhịp đề xuất

### A — An đang lạc đường

- **Căn cứ:** `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md` §Ý định xác nhận nhân vật là An, người lạc đường; spec truyện nền `2026-11-30-ma-giau-lac-narrative.md` §1 xác nhận mục tiêu tìm đường ra khỏi xóm. Bối cảnh đêm/lối mòn/cổng theo design §Bố cục tham chiếu và cutscene spec §1 CS1. Bản cũ chứa chi tiết nghệ thuật/lối mở đầu đã bị thay; chỉ lấy fact An lạc đường, không phục hồi xe cơ giới, nhà tranh/vách bùn hoặc mỹ thuật cũ.
- **Chức năng truyện:** Người chơi biết mình là An và đang tìm lối, thay vì thấy cổng mà không có điểm tựa. Không bịa An từ đâu tới, đi bằng gì, tới thăm ai hoặc vì công việc nào.
- **Ý đồ hình:** Mở ở mức mắt người trên một phần lối ngoài cổng/ranh cổng có thật, hướng tới khoảng tối của ngõ; giữ cảnh 3D hiện diện. Không dựng cảnh An đi từ một địa điểm ngoài bản đồ, không di chuyển thân người chơi và không tự bước qua cổng. Góc cụ thể còn phải được kiểm hình học/ánh sáng.
- **VO literal đề xuất:** `Mình lạc đường rồi.`
- **Subtitle-copy đề xuất:** `[An nghĩ] Mình lạc đường rồi.`
- **Nhịp ước chừng:** 6–8 giây cho hình, câu và khoảng nghe không khí; bản thân câu không bị đọc kéo dài để đủ số giây.

### B — Dấu người để lại, nhưng chưa có người chỉ lối

- **Căn cứ:** Design §Ý định có chiếc xe kéo gỗ gãy bánh **bỏ lại** cùng tờ họa đồ không giúp nhận ra lối đi này; narrative §1/§3 dùng xe kéo, giấy dó và xóm bỏ hoang; cutscene spec §1 CS1 đã cho bánh xe gãy/mép họa đồ. `src/ma-giau-lac/world/index.ts` phần `cart-broken-axle`, `map-note`/`targets.push` xác nhận prop và tương tác inspect có thật. CAM-01 §3 CAM-01.1 giữ họa đồ tùy chọn, chỉ nhận khi tương tác thật.
- **Chức năng truyện:** Trục trặc đã có nguồn là An chưa nhận ra đường; cái xe gãy bỏ lại và mảnh giấy là dấu có người từng qua nhưng chưa cho An một người để hỏi. Đây không phải tai nạn mới, không khẳng định xe là của An và không biến bánh gãy thành nguyên nhân An lạc đường. Câu chữ chỉ thể hiện sự bối rối trước xóm vắng, không tuyên bố chắc chắn không có ai.
- **Ý đồ hình:** Chi tiết bánh/trục đã gãy và mép giấy cũ trên xe; chỉ hình dáng/độ cũ, không đọc chữ họa đồ hoặc đường đi trên giấy, không zoom thành lớp đọc. Rồi khung dẫn trở về cổng. Không gỡ giấy, sửa xe, di chuyển xe hoặc thay collider/occluder. Nếu shot thiếu sáng/hợp lệ thì owner phải xử lý ở PRE hình/ánh sáng, không quay khung đen để lấp thời lượng.
- **VO literal đề xuất:** `Chẳng biết hỏi ai.`
- **Subtitle-copy đề xuất:** `[An nghĩ] Chẳng biết hỏi ai.`
- **Nhịp ước chừng:** 6–10 giây cho chi tiết có nghĩa và khoảng yên; không thêm sự kiện/thoại cho đầy giờ.
- **Ranh giới họa đồ:** Film không cung cấp toàn văn, hướng tới giếng hoặc receipt inspect; không cấp `paper-map`, credit học phím, nhiệm vụ hay checkpoint. Cái nhìn thoáng/nhận thấy đồ bỏ lại khác hành động đọc chủ động trong gameplay. Không phát câu kết luận họa đồ vô dụng: về sau nó vẫn chỉ được lối tới giếng theo đúng nội dung cũ.

### C — Có tiếng trẻ phía sau cổng

- **Căn cứ:** Narrative §3 nhịp gate đã cho tiếng đếm và literal `[Tiếng trẻ đếm ở cuối ngõ]`; CAM-01 §3 cho tiếng đếm gây tò mò về người còn trong xóm; cutscene spec §1 CS1 dừng ở khoảng ngõ tối; literal đã duyệt `/tmp/mgl-cs-text01-outline-v2.md` §1 cùng Claude PRE `docs/coordination/narrative-campaign/mgl-cs-text-01/01-literal-v2-pre-review.md` giữ câu hỏi của An.
- **Chức năng truyện:** Một dấu hiệu sống làm An chú ý về lối vào; nối trực tiếp sang nhịp người chơi tự đi/nhìn. Chỉ đặt câu hỏi ai còn ở đó, chưa kết luận đã gặp ma hoặc nhận nhiệm vụ cứu một trẻ.
- **Ý đồ hình:** Cổng tre mục và khoảng ngõ cục bộ, không bay qua làng, không thấy giếng/nhà ao/miếu sớm, không chỉ actor ẩn hoặc đường ma. Cổng giữ đúng trạng thái thật. Tiếng trẻ ở mức không khí, không dựng bóng giả, cú lao vào camera, bước chân săn hoặc báo săn giả.
- **VO literal giữ nguyên:** `Ai còn ở trong xóm thế này?`
- **Subtitle-copy giữ nguyên:** `[An nghĩ] Ai còn ở trong xóm thế này?`
- **Caption sự kiện âm thanh tái dùng:** `[Tiếng trẻ đếm ở cuối ngõ]` chỉ dùng cho đoạn đếm thật tương ứng mà `06` đã sản xuất/kiểm trong phần riêng; đây chưa là khẳng định runtime hiện đã có giọng trẻ. “Cuối ngõ” là mô tả không khí đã duyệt, không tọa độ actor/radar xuyên tường; không thêm caption hướng trái/phải hoặc mũi tên định vị.
- **VO trẻ:** Chưa chọn hoặc viết chuỗi số/lời trẻ mới; âm giọng, độ rõ, khoảng cách và thứ tự cue phải do `06` PRE riêng. Không thế chỗ bằng tiếng máy/synth rồi gọi đó là giọng kể đã hoàn tất.
- **Nhịp ước chừng:** 8–12 giây; câu hỏi khoảng 2,5–3,5 giây như cueboard cũ chỉ là ước lượng, chưa đo. Khoảng yên để ý nghĩa câu hỏi rơi xuống, không là khóa skip.

Khoảng A/B/C chỉ là phân bổ thử trong mục tiêu tổng 20–30 giây, không cộng các cận trên thành một duration khóa cứng 30 giây và không tự chọn timestamp sản xuất. Sau PRE còn cần đọc thử tự nhiên, nghe thật và đo playback; nếu độ dài không hợp, chỉnh nhịp trong phần được duyệt hoặc review lại thay vì kéo giọng/giữ khung vô nghĩa.

## 3. Lời/âm và khả năng tiếp cận

- Tất cả in-game copy, VO/subtitle đều tiếng Việt. `[An nghĩ]` là nhãn nguồn nói cho phụ đề, không đọc vào VO. Không dùng English video defaults của phần sản xuất video quốc tế cho game này.
- VO trong outline là literal đề xuất và khuyến nghị thu tự nhiên, không phải voice asset đã có hoặc lựa chọn giọng/diễn viên/accent. Nhấn/ngắt theo ý nghĩa, nhỏ nhưng rõ, có biến thiên nhẹ; không đọc đều, hét hoặc kéo hơi để chạm số giây. Áp dụng sở thích diễn cảm/ngắt tự nhiên được giao lại; không scan home hoặc bịa đã đọc Windows preference path không có trên Mac.
- Tắt tiếng vẫn hiểu nhân vật lạc đường, xóm vắng và có tiếng trẻ qua subtitle/caption đúng sự kiện. Phần chữ có bản xem lại sau opening được mở hợp lệ, kể cả skip; không buộc nghe/xem hết mới được chơi hoặc coi transcript là vật chứng thứ tư.
- Reduced-motion phải giữ đủ ba ý bằng góc tĩnh/cut/crossfade phù hợp; không rung/flash/strobe, lắc đầu mạnh hoặc giật FOV. Không chọn technique/timing API ở bản nội dung này.
- Chỉ dùng âm thanh/tài nguyên đóng gói cục bộ hoặc WebAudio hợp lệ theo PRE riêng; 100% offline dưới `file://`. Không runtime TTS, streamed video, CDN, giọng giả được gắn nhãn người thật hoặc lời hát/whisper lộ truyện.

## 4. Handoff sau Start — yêu cầu kết quả, chưa chọn implementation

- Chỉ tự phát sau `Bắt đầu` tạo lượt mới và quyền trình bày hợp lệ, trước khi trao FPS control/hướng dẫn đầu tiên; không ở menu. Không phát đồng thời CS1 cũ hoặc một opening thứ hai.
- Từ khung hình đầu tiên có bỏ qua bằng bàn phím và nút UI dùng được; không chờ logo, giữ phím hoặc xác nhận lần hai. Chưa tự chốt phím/nhãn/UI contract.
- Chỉ chuyển sang điều khiển khi finish, skip hoặc thoát lỗi hợp lệ đã dọn sạch audio/subtitle/camera/listener tạm, clear held input và hoàn trả đúng pose/FOV/stance/viewmodel/focus. Không để input Start/skip dồn thành E/F/Q/di chuyển sau phim. Error không kẹt màn đen hoặc khóa điều khiển vô hạn; chi tiết recovery thuộc PRE `02/04/06`.
- Trong lúc input bị giữ, gameplay/AI/cảnh báo/bắt, pin/sạc/thay pin, playtime và các clock liên quan phải được dừng nhất quán; chỉ presentation clock/cosmetic hợp lệ chạy. Không tự bật F, sạc pin hoặc đổi nguồn sáng để cứu shot; không tiêu thời gian cảnh báo hoặc xóa săn. Màn 1–2 vẫn nonlethal.
- Finish/skip/error/replay không tự qua cổng, nhận họa đồ/giấy, mở nhiệm vụ tiếp, học tutorial, sửa cầu/cửa, săn hoặc ending. Sau đó người chơi tự thực hiện nhiệm vụ đầu theo CAM-01.
- Continue/Retry không ép xem lại opening đang dở hoặc đã bắt đầu; không phát lại chuỗi phim lịch sử, không queue tám intro để bù. Replay tự chọn chỉ nội dung đã unlock, không thay tiến trình hoặc thêm spoiler sau khi đã kiếm giấy. Không serialize camera phim thành pose save; schema/receipts/restoration thuộc `02` PRE riêng.
- Không đổi save key `ma-giau-lac-save-v1`, cơ chế cửa 0°/18°/90°, collision/occlusion, luật ma, phong cách toon/ink/chiaroscuro/sepia hoặc dispose.

## 5. Ranh giới nội dung và rủi ro cần 09 soi

1. Nhịp B cần đủ ý bế tắc từ dấu xe bỏ lại/lối chưa nhận ra, nhưng không khiến người xem hiểu An làm hỏng xe hoặc đang sở hữu xe. Không xe cơ giới, tai nạn dựng mới, hành trình đến xóm, quan hệ họ hàng, nghề nghiệp hoặc lý do đến làng chưa có nguồn.
2. Hai câu mới phải đủ riêng vai: A định vị An lạc; B cho cảm giác thiếu người hỏi; C đặt câu hỏi khi có tiếng trẻ. Không lấy thêm exposition để lấp 20–30 giây.
3. Không tên/họ đầy đủ, biệt danh trẻ sớm, cái chết, lũ, hai anh em, ba giấy, tên chọn, miếu/ending hoặc reveal ma; không hồi ức trước màn 6. Không fake hunt hoặc lời ra lệnh phải cứu người/đi tìm một trẻ trước khi người chơi đọc giấy.
4. Câu hỏi C và nhãn giữ byte-exact. Nội dung/nhãn/logic tiết lộ của CS2–CS8 được giữ nguyên từ cueboard v2; outline mới không âm thầm sửa chúng.
5. VO/caption có thể đề xuất ở đây nhưng chưa có audio asset; không gắn nhãn voice/video đã sản xuất, cinematic đã chạy, clip đủ sáng hoặc duration đã đo. Legacy `engine-stall` ở `main.ts`/`audio/index.ts` chỉ là ID/tone-noise có sẵn; không dùng nó làm căn cứ An đi xe hoặc máy vừa hỏng. Việc loại/đổi cue đó nếu cần thuộc PRE/lease `02/06`, không tự sửa trong proposal này.

## 6. Bằng chứng đọc và trạng thái bàn giao

Đã đọc AGENTS, TEAM/agents.json/profile01/LEASES, README, ARCHITECTURE, QUALITY-GATES, design+plan gốc, narrative nền, CAM-01, CAM-02, literal v2 và PRE literal, cùng `main.ts`, audio và phần prop world liên quan. Không chạy Claude, browser, render, typecheck, unit, UI checker hoặc E2E trong lượt freeze chỉ outline; không ghi Exit 0 kiểm thử không có thật. Đây chưa là handoff runtime, chưa Gate/visual/audio PASS.

Root nhận outline để chuyển `09`; `01` không tự gọi `09`/Claude để giữ slot và thứ tự review. Dừng ở proposal `/tmp` này; chỉ tiếp tục sau phản biện/PRE/dispatch rõ phạm vi. Không sửa proposal producer data v2 đang HOLD.

### Hash nguồn tại lúc soạn (không chứng nhận freeze hiện tại ngoài các tệp liệt kê)

- `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md`: `d6affd828556695f5194726f488407ae84c6aa31ed9f75dd6871d60fba3e1afa`
- `docs/superpowers/specs/2026-11-30-ma-giau-lac-narrative.md`: `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`
- `docs/superpowers/specs/2026-11-30-ma-giau-lac-campaign.md`: `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`
- `docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md`: `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff`
- `src/ma-giau-lac/main.ts`: `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46`
- `src/ma-giau-lac/audio/index.ts`: `0c0cb9b374dd693728980b56da95f539237aae02c130855146c202abc2c2fd21`
- `src/ma-giau-lac/content/narrative.ts`: `086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962`
- `src/ma-giau-lac/world/index.ts`: `b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8`
- `/tmp/mgl-cs-text01-outline-v2.md`: `84ffb5856c0eb8b5a70bc5c7c9c91a4f0d4f4d4264f06f737fc2d5a8c5f23102`

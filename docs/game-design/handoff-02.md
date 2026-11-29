# BUILD-V2-01 — bàn giao content / hồ sơ về 00

## Mốc và phạm vi đã hoàn thành

- docs-prep: đã đọc CHAPTER_SPEC_V2, IMPLEMENTATION-V2, Task01 và contract/delta do00 chuyển. Ma trận57beat có requirement → actual interaction/event → scene/action → test/evidence → trạng thái.
- content-export: CHAPTERS viết mới toàn bộ12canon, không đổi tên V1.53mandatory steps lấy trực tiếp V2_LAYOUT,22documents có nội dung cụ thể, city hai optional độc lập, white12không nhét paper.
- docs: đúng12tệp A–H active, không duplicate prefix V1.48shot mở đầy đủ9trường,72đoạn gameplay, mỗi chương ít nhất3event với trigger/camera/input/audio/state; dialogue/evidence nguyên văn, transitions và flags.
- authoring stable ở phạm vi data/docs sau audit và kiểm kiểu riêng. Đây KHÔNG phải nghiệm thu toàn runtime, actual journey hoặc package; các gap tích hợp dưới đây còn mở.

## Tệp và export để tích hợp

src/content/chapters.ts giữ CHAPTERS: ChapterDefinition[]. Dùng V2_LAYOUT và getExitPosition trực tiếp; temple exit[0,5.5,-22], gravity[-3,2.2,5] luôn theo contract. Không sửa src/contracts, package/Electron, main/gameplay/world/UI hoặc dist.

Các export bổ sung:
- ACTION_SHOT_IDS:22action → ordered shotIDs chính xác; tránh trộn các mốc dùng chung event.
- ENDING_DIALOGUE / ENDING_CINEMATICS: erase, sacrifice, loop có lời và cinematic riêng.
- FIRST_BRANCH_DIALOGUE: trust/reject/control; MACHINE_BRANCH_DIALOGUE: shutdown/restart/deeper.
- POST_CREDIT_DIALOGUE: “You have completed 12 chapters.” rồi “But who is playing this game?”

Đã đọc source main và thấy tiêu thụ ENDING_CINEMATICS/ENDING_DIALOGUE, branch lines và POST_CREDIT_DIALOGUE. Đây là xác nhận nối nguồn, không phải đã xem/nghe scene bằng app.

## Causal mapping R1 cần 02/00 tiếp tục

Xem action-event-review-v2.md. Ở lần đọc mới nhất, main chưa dùng ACTION_SHOT_IDS; có11chênh lệch giữa raw event-filter và shotID plan:

- office-login thiếu record dialogue.
- lab-breaker lọc cả terminal climax cùng pods-open, sẽ đọc TERMINATED/PREPARING13 trước lab-terminal.
- machine-control thiếu First3câu trước choice; machine-decision lại gom First/cue/warning cùng machine-overload.
- mirror-path thiếu claim/shatter trước né; mirror-shards gom cả bed/warning; mirror-bed thiếu shot riêng.
- apocalypse-switch gom rooftop payoff sớm; roof chưa có mapping riêng.
- control-first gom câu final boundary trước Firstchoice; control-door thiếu mapping riêng.

ACTION_SHOT_IDS tách rõ các shot này, giữ transition-only shot chưa phát cho outro. Station-power chỉ train-power→passenger-turn; station-rail ghost-train; train-mask chỉ transition. Không generic halfway, không đổi canon để né lỗi. 01 không sửa helper/main của02. Nếu02 đã áp dụng sau mốc đọc, phải kiểm lại scheduler/regression theo exactIDs rồi đóng review, không dùng report cũ làm trạng thái hiện tại.

## Gap còn thiếu, không nhận đã triển khai

1. Cinematic intro rỗng ở2/3/4/7/8/9/10/11 để không kích causal event trước hành động. Hồ sơ B đã có đủ4shot mỗi chương; cần02/03 establishing camera/hook không có side effect. Không alias album/bell/shatter sớm để giả đủ cutscene. Đây là phần timeline/camera chưa nối, không production-only được dùng để che beat bắt buộc.
2. Guardian question đã đặt trong label trước choice; ring/freeze chỉ sau đáp twelve và ring. Twelve là archived trials, không run deaths. Child room/album cần actor đúng cảnh, không chỉ hai subtitle.
3. World03 đang chuyển schema; lần project-wide noEmit trước còn lỗi themesV1/surfaces ở src/world/index.ts. 01 chỉ sửa lỗi trong phạm vi mình, không chạm world.
4. House highwater2m phải có bậc/ledge visible leo≤1.3m để tới raft; docs không hứa chỉ đi bộ lên2m. Temple documents ở support đầu[-3,1.2,16] và island1[-4,2.2,5], tránh±13m ngoài đảo.
5. Machine8/First11 phải đổi scene/framing/thoại thật về sau. White room chỉ chair/First; branch control không được thêm console trái canon. Tất cảA/B/C luôn sẵn, không hiddenmetric gate.
6. CCTV/postcredit chỉ gọi footage thật nếu có local recording; fallback ghi reconstructed local scene. Không đọc dữ liệu ngoài app. 01 chưa kiểm footage thật,3ending quaUI,Loopcity,12chapter journey hayinstaller.

## Kiểm chứng đã chạy và đã đọc kết quả

- vitest run tests/content.test.ts --reporter=dot:27/27pass với canon0.2, sau lần sửa content và ACTION_SHOT_IDS.
- tsc --ignoreConfig --noEmit --allowImportingTsExtensions --moduleResolution bundler --module esnext --target es2022 --strict --skipLibCheck src/content/chapters.ts src/contracts.ts: exit0. TypeScript hiện yêu cầu --ignoreConfig khi chỉ định files; không viết config.
- Audit độc lập đọc file/runtime data:12chapter đúng53step/actions/positions,22unique docs,48shot mở9trường,57matrix rows, A–H/evidence/dialogue trùng runtime; optional city IDs, zero white docs, temple support/gravity/exithelper đều hợp lệ.
- White5câu được giữ nguyên và theo đúng thứ tự, gồm “No.”; ba ending/branch exports/postcredit2messages đã kiểm.
- Đã đọc ACTION_EVENTS/stepCinema/main và đối chiếu raw eventfilter với exactIDs. Report nguồn nêu11delta, không giả là đã tái hiện browser.
- Không build/pack/dist, không cài gì hoặc tạo thread. 0.1 installer/sourceZIP không chạm.

## Canon và bước tiếp

City→train→house→office→park→lab→temple→machine→mirrors→apocalypse→control→white. Elias bật hệ thống để cứu nhân loại, lỗi gây hủy diệt realworld, simulation giữ consciousness; không tha trách nhiệm như arc cũ. 03:17 giữ bí ẩn, reveal6/8/10/11 leo thang đúng spec.

00 chuyển exact-ID scheduler/establishing gap cho02/03;05 tiếp tục meaningful regression và actual-input journey mới,3finalbranches/credits/postcredit/loop từ earned checkpoint. Root độc quyền build/package/offline Windows0.2 proof sau stable. Kịch bản và data không thay actor/render/route evidence.

authoring-v2.json là bản biên tập hỗ trợ phục hồi/chỉnh shot, không import vào renderer và không tự là proof gameplay. narrative-mechanic-matrix, acceptance, production-backlog,57beat matrix là tài liệu hiện hành. Bằng chứng0.1 không được gọi V2pass.

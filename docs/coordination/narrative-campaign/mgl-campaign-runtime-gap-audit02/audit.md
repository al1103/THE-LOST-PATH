# Kiểm toán khoảng trống campaign runtime — 02

2026-12-03T09:03:37.691109+00:00 · READ-ONLY / KHÔNG PHẢI SPEC HOẶC GO IMPLEMENTATION.

Canonical duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Freeze14 SHA `243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58`; authority lúc đọc `SOURCE_FREEZE_14_HOUSE_SUCCESSOR_STOPPED`, permittedWrites=[]. Guard trước/sau ghi báo cáo: **54 metadata nguyên SHA/size/mtime_ns, inventory41 exact, icon supplement nguyên**. Chỉ đọc mã/grep nhẹ và ghi tệp này trong `/tmp`; không đọc bản original Documents, chạy test/compiler/browser/HTTP/inference hay sửa nguồn.

## 1. Kết luận từ luồng chạy thực tế

**Game đang chạy lát cắt FPS cổng–nhà, chưa chạy campaign tám nhiệm vụ.** `main.ts:5,87-88,122-167,188-190` chỉ khởi tạo/load/store/retry `RunState` cũ. `begin` luôn đặt playing, reset player về `world.spawn`, phát engine cue và save (`main.ts:126-155`); Continue/Retry cũng đi cùng begin, chưa sử dụng checkpoint làm vị trí hồi sinh. Frame chỉ cập nhật world/player/flashlight/audio/UI/render (`main.ts:264-305`); không gọi campaign reducer, intro policy hay ghost/hunt controller.

Tương tác hiện ghi được hai cửa và `paper-map` (`main.ts:170-186`); world có gate target (`world/index.ts:524-530`), map target (`641-648`) và house target (`932-936`), chưa có target ba story papers/miếu/exit campaign. Hai objective và toast map còn hardcoded (`main.ts:13-14,179-183,250-260`), chưa lấy `NARRATIVE_COPY`. `playTimeSeconds` khởi tạo0 (`core/state.ts:29-39`), frame tăng biến time riêng (`main.ts:269`), chưa cộng thời gian vào trường save.

## 2. Hook đã có và consumer thật

Các đường dẫn dưới đây đều tương đối với `src/ma-giau-lac/`.

| Hook đã có | Mã và consumer hiện tại | Khoảng trống runtime |
| --- | --- | --- |
| Tiến trình ba landmark cũ | `core/progression.ts:10-21` collectStoryClue giữ thứ tự và cập nhật clue/checkpoint; consumer chỉ `core/progression.test.ts:3,41-120`. | Main không gọi; không nên nối cơ chế ba landmark này và campaign reducer thành hai authority song song. |
| CAM03 pure progress | `core/campaign-progress.ts:55-119` create/clone/validate/current/unlocked/clue-access/lethal; `122-154` requirements/capability guard; `180-241` reducer trả newlyUnlocked/introCandidate/checkpointChanged. | Chưa có CampaignProgress trong main; không production caller của reducer hoặc lethal predicate ngoài module tự thân. |
| Campaign save/restore | `core/campaign-save.ts:103-149` migrateOwnLegacySave/parseCampaignSave/makeCampaignSave/prepareCampaignRestore/retryCampaignFromCheckpoint. | Helpers không làm storage IO; main vẫn loadRunSave/storeRunSave (`core/state.ts:114-128`). Chưa có adapter lưu schema campaign tại save key duy nhất. |
| Intro policy/receipt | `core/campaign-intros.ts:11-54` replay IDs, autoplay candidate, markProvided, suppress-on-restore. Được campaign-save và content/cutscene-text gọi nội bộ. | Main chưa phát/ghi receipt hoặc replay; introCandidate chỉ là đề cử, chưa là video đã chạy. |
| Nội dung đã duyệt | `content/narrative.ts:3-37,39-90` CLUES/NAME_CHOICES/NARRATIVE_COPY; `content/cutscene-text.ts:42-54` getUnlockedCutsceneText. | CLUES/choices/copy chỉ có narrative tests consume; getUnlockedCutsceneText chỉ có content tests consume. Boards cs2/3/5/7 rỗng cue (`cutscene-text.ts:16-17,22,31`), không suy thành thiếu phim hoặc cần viết lời mới. |
| Seam presentation đã có | `contracts.ts:119,130,154-175,185`; world.prepareRunDoors thật (`world/index.ts:1273-1293`), UI.isPresentationReady (`ui/index.ts:145-167,297`), rig.setViewmodelHidden (`flashlight/index.ts:441-447`); opening pure reducer/view (`core/opening.ts:221-299`). | Main chưa consume các seam này; audio có opening API (`audio/index.ts:428-435`) nhưng `audio/opening-bundle.ts:3` vẫn **null**. C02 còn blocked asset-audition/camera; không nhận là ready hay activate phim. |

Quét `rg -n` **toàn bộ src/ma-giau-lac + tests** theo32 exported functions/constants của state/progression/campaign/content:374 matches/18files. Production graph: main→state; progression→state; campaign-save→state+campaign-progress+campaign-intros; campaign-intros→campaign-progress; cutscene-text→campaign-intros+campaign-progress. Ngoài main→state, các nhánh trên chưa nối vào gameplay entry. Test consumers đầy đủ theo quét: core/state.test, progression.test, campaign-progress.test, campaign-save.test, campaign-intros.test, door-input.test; content/narrative.test, cutscene-text.test. `tests/state.test.ts:3,14` và `tests/e2e/v2/state.spec.ts:2,10` trùng tên SAVE_KEY của namespace legacy, không là campaign runtime consumer.

## 3. Mapping sự kiện → nhiệm vụ/checkpoint/intro hiện có

IDs định nghĩa ở `contracts.ts:188-205,243-264`; predicates thật ở `core/campaign-progress.ts:160-177,194-241`. Bảng mô tả pure rules, **không khẳng định người chơi đã đi được các màn**.

| Mission đang mở | Điều kiện hoàn tất trong pure reducer | Checkpoint sau hoàn tất / intro màn tiếp |
| --- | --- | --- |
| 1 gate | Player boundary village-inside | village-inner / cs2 |
| 2 well | clue-well-youngest + tutorialProvided + yard-approach | well-paper / cs3 |
| 3 yard | clue-yard-household + hunt inactive + rear-lane-entry | rear-lane / cs4 |
| 4 rear-lane | pond-porch-arrival | pond-porch / cs5 |
| 5 pond-house | clue-pond-brothers + hunt inactive + jetty-entry | jetty / cs6 |
| 6 jetty | shrine-bank-arrival | shrine-bank / cs7 |
| 7 shrine | Event shrine-resolved tại đúng n=6 | shrine-resolved, resolved=true / cs8 |
| 8 exit | Lượt reevaluate-boundaries riêng, initial n=7, resolved và exit-player-trigger | shrine-resolved / không intro mới |

`collect-paper` chỉ eligible tại completed count1/2/4; paper giếng cập nhật well-paper ngay (`campaign-progress.ts:113-119,198-203`). Tutorial chỉ nhận lần đầu ở count1, opportunity well-approach hoặc yard-fallback (`205-209`). Phần xử lý riêng của `map-inspected` chỉ ghi paper-map; cascade sau đó vẫn có thể hoàn tất mission từ observed boundaries. Map và hai route-fact không là chìa khóa bắt buộc cho mission predicates (`163-172,195-197,210-213`). Observation phải playing + input thật có sẵn; hunt unknown không được giả thành inactive (`184-191`). Capabilities phải đủ **trước và sau** transaction/cascade, nếu thiếu rollback (`226-239`). Cascade chỉ đề cử intro mới nhất và suppress các auto trung gian, không tự tạo provided receipts (`235-241`).

**Hai màn đầu và độ khó:** `isCampaignLethalEligible` chỉ true ở completed count2..6 khi tutorial đã cung cấp và chưa resolved (`108-111`): policy cho M1/M2 không lethal, M3..M7 có thể eligible, M8 resolved không lethal. Đây là boolean thuần, không có consumer AI/hunt hay lịch tăng tốc/tần suất/độ khó trong runtime namespace hiện tại. Không được báo “độ khó tăng dần đã chạy” hoặc “hai encounter đầu đã an toàn native” từ predicate này.

**Cutscene/save:** cs1 chỉ được đề cử ở new-run khi presentation ownership+ready; các cs sau theo mission-unlock (`campaign-intros.ts:15-23`). Receipt ghi khi accepted start, manual replay không đổi quest; restore suppress auto mà không tạo receipt (`26-54`). Campaign-save parse own campaign schema, chỉ migrate own legacy gate/well; advanced legacy/ending bị chặn (`campaign-save.ts:62-100,111-119`); restore trả checkpoint/completed plan và suppress auto (`131-149`). Save key hiện hữu vẫn `ma-giau-lac-save-v1` (`state.ts:15`): không mở key mới hoặc bypass raw schema dispatcher khi nối storage.

## 4. Boundary nhỏ nhất để Root chọn outline/PRE kế tiếp

**Đề nghị review ranh giới capability + observation cho lát cắt Mission1/cổng trước**, chưa kích hoạt phim hoặc thay storage: xác định world hiện thực sự bảo đảm được mission/boundary/checkpoint nào và nguồn player-crossing/input/hunt nào đáng tin để cấp vào existing pure API. GameWorld hiện chỉ scene/spawn/targets/colliders/occluders/update/doors (`contracts.ts:122-131`); chưa có campaign capabilities, checkpoint-spawn map hoặc observed boundary provider. Không dùng caps fixture đầy đủ (`campaign-progress.test.ts:12-16`) làm lời hứa của world thật, không suy boundary từ nhãn trang trí hay đánh dấu map là qua cổng.

Thứ tự phụ thuộc cần Root chốt cho phần sau, chưa phải giao code: **00/02+03** kiểm và duyệt đúng capability/observation boundary → **02** sở hữu shared contract nếu thực sự cần → **03** cung cấp world facts/boundary/checkpoint thật → **02** nối một event transaction vào main → **04** consume snapshot hiển thị, **05/07/08** kiểm theo phạm vi. Storage dispatch/migration/restore nên là boundary PRE riêng trước khi main ghi CampaignSaveData; presentation C02 chỉ mở sau asset-audition/camera và media-ready có bằng chứng. Không gộp quest/save/camera/AI thành một lần đổi lớn, không sửa nội dung01 hoặc thay vòng phản biện09.

## 5. Giới hạn kiểm toán và dừng

Chỉ đọc source/test intent, không chạy lại bất kỳ test nào. Các test có sẵn để Root tham chiếu: progression.test.ts:32-124; state.test.ts:13-208; campaign-progress.test.ts:36-143 và DATA-B1-01 từ146; campaign-save.test.ts:37-201 và DATA-B1-01 từ205; campaign-intros.test.ts:32-87; content/cutscene-text.test.ts:103-283; narrative.test.ts:93-190. Tên case về full8 predicates, capabilities atomic rollback, migration, receipt và restored suppression là coverage dự kiến của tests cũ, **không phải kết quả chạy mới hay native integration PASS**. Native14/P02 component PASS theo context Root không thay bằng chứng campaign chưa có.

**02 FORMAL STOPWRITE / STOPRUN đối với production.** Không source delta, không code/candidate/harness/proposal triển khai, không story rewrite/newmission/dialogue. Chờ Root gửi outline đúng phần cho Claude PRE trước mọi implementation sau này.

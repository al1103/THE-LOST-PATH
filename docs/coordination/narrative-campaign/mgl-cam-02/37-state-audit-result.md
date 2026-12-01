# PRE37b — Kiểm toán trạng thái cầu/cửa và CS6

Root00 tổng hợp từ final handoff của Agent02 `/root/cam02_lifecycle_owner02`. Đây là kiểm toán mã chỉ đọc theo PRE37b, không phải kiểm thử gameplay hoặc kết quả implementation. Agent02 không ghi tệp;00 độc quyền lưu báo cáo này. Mọi source/tests/config tiếp tục STOPWRITE.

## Nguồn và bằng chứng thực

- Worktree `C:/Users/phamt/.codex/worktrees/b306/game`; HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1`; MAIN STOPWRITE.
- PRE37b proposal SHA256 `95e1ac7361efec95065febe8af090e5419259528693fecb2b50ce4d2cabaab98`, Claude PASS trước dispatch.
- Baseline `34-freeze8-before-manifest.json`, SHA256 `b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572`.
- Guard trước `2026-12-01T17:38:31.8904156Z`; sau `2026-12-01T17:45:46.8516820Z` (00:38:31–00:45:46 ngày02/12/2026 giờViệtNam). Cảhai actual71paths:49source(47TS+2nonTS),10e2e,12root; path/hash mismatches đều0.
- Commands chỉđọc: Get-Content/Get-ChildItem/ConvertFrom-Json/Get-FileHash/rg/git rev-parse,status,diff. Guard và đọc cuối Exit0. Một rg Windowsglob sai Exit2, đã sửa --glob và đọc Exit0. git diff --check Exit0, chỉ cảnh báo CRLF cósẵn ởworld/cutscenes.test.ts. Không normalize.
- Không test/build/app/browser/importworld/đo geometry hoặc sourcewrite mới. Agent02 FINAL STOPWRITE. Root kiểm lại71hash khớp tại lúc lưu.

Các source refs dưới đây tương đối với `src/ma-giau-lac/`; specs là các campaign/cutscene spec đã được đọc trong docs/superpowers, không phải đặc tả mới.

## F1 — Cần gạt không có tác dụng mở cầu

Functional gap đã xác nhận; Agent02 đề nghị ưu tiên P1 khi nghiệm thu chức năng. P0 kẹt tuyến chưa có proof runtime.

Callchain: level06 `06-ben-ao.ts:657–663` đăngký target `level06-bridge-lever`/use → main.ts:539–542 E/onInteract → :466–495 chỉ xửlý doors/map/ba giấy; leveruse rơi vào :493–495 chỉ `audio.cue('interact',...)`. Không state/save/transform/collider mutation. contracts.ts:105–112 InteractionTarget không callback riêng, không bỏsót một handler local.

Lá cầu level06:194–235 dài theo localY, rotation.x=.085 cốđịnh; `ctx.addColliderFrom(leaf)` chụp Box3 một lần qua world/index.ts:1479–1483. World update:1561–1582 không bridgeupdater. Source-of-truth hiện tại chỉ là hằngsố dựnghình, không RunState/mission receipt/E. Mesh và collider đang cùng giữ trạngthái banđầu; thiếu transition không tự chứngminh desync.

Campaign spec:125–132 yêu cầu hạ cầu bằng chốt, giữ đường lui/đườngtắt hợp lệ. Cutscene spec:23,33,106 cấm cinematic tự hạ cầu. Không chữa bằng cách cho CS6 mởcầu hoặc suy bridgeopen từ seenCutscenes/completedpond/checkpoint. Persistentfield/reset/receipt chưa được chốt trong source/spec, cần PRE thiết kế trước implementation.

## F2 — Hai pond IDs chưa có cửa runtime/target

Functional gap Gate2 đã xác nhận; P0 vật lý/runtime chưa chứngminh.

contracts.ts:38 có `pond-house-front`/`pond-house-room`; core/state.ts:24–28,37 tạo openfalse. core/ghost-graphs.ts:45–53 dùng hai IDs chắn edges porch/main/inner; core/ghost.ts:56–58 chặn edge khi !doors[id]?.open.

ActualcreateDoor chỉ world/index.ts:538,552,1024: hai lá cổng vàhouse-front. Runtime map chỉ village-gate:570/house-front:1038. world.update:1573–1579 cũng chỉ hai IDs đầu. level05:168–200 có khungfront/rear/inner nhưng khôngleaf/target/runtime hai pond IDs; LevelContext/buildervoid khôngcallback đăngkýngầm. Người chơi không có E/Q target để đổi hai pondstates, graph coi edges đóng. Không suy đây là proof ma xuyêncửa.

Cóthể wiring hai IDs đãcó trong World03 bằngcreateDoor/maps/WorldContext hiệnhữu, không cần thêm schema/key/API. Nhưng phải giải quyết graph mapping dưới trước khi bậttraversal. Rear-door là yêu cầu thứba, không tự tái đặt `pond-house-room` thànhrear.

## F3 — CS6 khẳng định trạngthái gameplay chưa tạo

core/cutscenes.ts:56–57 chỉ completedpond+ghosthidden; :69–87 thêm zoneentrylevel06/predecessorseenpending. Không kiểm lever/bridge/mission-open receipt. content/narrative.ts:126 luôn báo chốtđãgỡ/lốiđãmở; :127 luôn mô tả cửagianngoài khéphờ trong khi world chỉ cókhung.

Presenter world/cutscenes.ts:202–247 chỉ đọc bounds/anchors; :353–380 chỉ camera/cosmetics, không mở cầu/cửa, đúng giới hạn cinematic. Mâu thuẫn là thiếu gameplay và state-aware content, không phải lỗi cần tăng sáng/camera.

CS6 spec:104–107 yêu cầu phát khi mission bến mở và cho thấy cầu/cửa đúng trạngthái thực, KHÔNG yêu cầu đã hạ cầu trước phim. Vì vậy tự thêm bridgeopen vào trigger hoặc sửa narration để che missingmechanic chưa được cấp phép. Mọi thay đổi nội dung chính phải theo01/09 và Claude review riêng.

## F4 — Trigger receipt và restore còn gap riêng

- Zone-entry không có mission-open receipt. Điều kiện chỉ đủ sau frame entry có thể mất event vì justEnteredZone khôngcòntrue; queue chỉ giữ candidate đã tạo.
- isNewRun chỉ khóa CS1 (core/cutscenes.ts:65–66); Continue/Retry chưa có receipt lịch sử ngăn phim khác được tổnghợp từprogress+lầnsauvàozone.
- main.ts:398–420 resetplayer bằng world.spawn cho new/continue/retry; world/index.ts:446 spawn[0,1.6,4.4] cốđịnh, không checkpoint-position resolver.
- core/state.ts:151–157 retry giữ progress/checkpoint/seen nhưng reset doors/nguyhiểm; không chứngminh nhânvật về checkpoint.

Đây là static gaps; kẹt tuyến/vi phạm côngbằng sau restore và severityruntime NOTPROVEN. Save key/product/version kiểm tại core/state.ts:18–20,97–149; audit không thấy đọc foreignsave.

## Mapping tọa độ đã xác minh bằng source

| Thànhphần | Tọađộ/nguồn |
|---|---|
| Legacy village-house | world/index.ts:711–719: [3.8,0,-7.7],rotX.012/rotZ−.026;house-front là con |
| Level05origin | levels/layout.ts:78–86:[-16.1,0,-10.55] |
| Pond letter | level05:706,874–893 targettoWorld(-.98,.605,-.72)=[-17.08,.605,-11.27];meshY.601 |
| Graph mainroom | ghost-graphs.ts:48:[-16.1,.05,-10.55] |
| Frontgap | localX[0,1.1],Z1.45→nominalworldX[-16.1,-15],Z−9.1 |
| Innergap | localX[.75,1.85],Z−.25→nominalworldX[-15.35,-14.25],Z−10.8 |
| Reargap | Xnhưinner,Zworld−12.5 |

Main→inner graph edge đi worldX−16.1/localX0 qua partitionZ−10.8, nằm ở partitionwest wall(level05:158), không qua kheX.75–1.85. PorchZ−9.2 đã sau frontplaneZ−9.1, không thể hiện một lần cắt cửa trước đúngrole. createGhostRuntime:133–143 dùng anchor.position, không appearance.position. Đây là coordinate mismatch authored, chưa importworld/AABB/runtimeproof; phải02/03/07 đốichiếu trước khi mở traversal.

Đọc lại QA33trace cósẵn: earnedpond player[-15.441809…,1.6,-11.496891…]. Đoạnx+16.42 là hànhtrìnhngõ/màn4 trước khi đi xâm, không phải giấypond ởlegacyhouse/sai dấu. Không chạy lại trace/gameplay.

Spec campaign:119 yêu cầu cửa hậu mởbằngE, trong khi có ba khung nhưng chỉ hai pondIDs. Mapping rear là dependency riêng, không tự suy từroomID.

## State transitions hiện tại

| Bước | Thực hiện trong code |
|---|---|
| Newgame | Freshprogress/bốn doorsfalse/cầu dựngcốđịnh |
| Trước giấypond | Sauyard,selectHuntConfig:85–86 chọnpondhunt;graph đọcponddoors |
| Nhận giấy | main:480–492→collectStoryClue:10–21 thêmclue/completedpond/checkpointpond,khôngcầu/cửa |
| Tick sauclue | selectHuntConfig:84 null vìcompletedpond;main:655–660 xóaghostruntime/đặt hidden;khôngreceiptchứngminhnéhunt |
| Vàolevel06 | Candidate→durableseenclaim→presenter,khôngcầnuselever |
| Finish/Skip | main:383–395 trảphase/pose/input,khôngbridge/doorprogress |
| E lever | Chỉcueâmthanh |
| E/Q ponddoors | Khôngtarget tươngứng |
| Pausereplay | SeenCS6,replaygiữpaused,khôngstoreprogress;ba câu cốđịnh |
| Continue | Loadvalidv1state,playerresetspawnchung,khôngbridgeauthority |
| Retry | Giữclue/checkpoint/seen,resetdoors/nguyhiểm,spawnchung |

## Tests đã đọc và phần thiếu

Đây không phải kếtquả test mới. world.test:485–599 chỉcổng/housefront; doors.test chỉfactory,khôngintegration đủIDs; ghost.test:114–132 graphgiả,khôngđúngkhepond; world.test:868–1018 grip/pawl/collider/framing/lightkhôngE mởcầu. cutscenes.test:102–122 settrực tiếppondhiddenzone,khôngreceipt/bridge; narrative.test:218–261 chỉsốcâu/Unicode/spoilerkhôngstateaware. cs6-route:210–257 lấygiấyrồivàobến,khônglever/ponddoors;:342,398–419 bảo vệsavepose/replaykhôngcầuhayđimiếu. state.test:79–101,199–207 retrydata,khôngplayercheckpointposition.

CầnPREtươnglai:E→bridgeauthorityidempotent→mesh/collider/occluder;đủdoorIDs/runtime/target;E/Qvớigraphthật;khehậu/đườngtắt;CS6đủđiềukiệnsauentry;load/retryđúngcheckpoint/đườngđãkiếm. Không dùng tests325đãPASS củaPRE33 làmproof cácgapsnày.

## Consumer inventory và thứ tự lease tương lai

- Door/state:contracts;core/state,ghost,ghost-graphs,door-input;main;world/index,doors;tests state/ghost/door-input/progression/cutscenes/world/doors.
- Bridge/namedanchors:level06;world/cutscenes,world.test,cutscenes.test;cs6-routeE2E.
- Level05frames/letter:level05,levels/context,index,layout;world/index,cutscenes;maincluemap;world/cutscene tests,story-progression/cs6-routeE2E.
- Save/CS6/UI:core/state,progression,cutscenes+tests;main;content/narrative+test;ui/index;E2E test-support/first-slice/doors/ui/story-progression/cutscene-lifecycle/cutscene-ui/cs6-route.

00 chốtphạmvi/PRE→02hợpđồngnếuthậtcần→03worldconsumers→02graph/main/core→freeze/fullchecks→05QA→07spatial→08review. Hai pondIDs hiệnhữu không cần đổi schema; bridgephảichốt persistent/lifecyclereset/receipt trước. Trạngtháitạm cần giải quyết mất đường đãkiếm khiContinue/Retry; audit chưa chứngminhđápứngspec. Không suy bridgeopen từseen/completed/checkpoint. Audit khôngdispatch writer.

## Kết luận phạm vi

Không có P0 runtime mới được chứngminh. Functional gaps không phải polishP2; cần xửlý trước nghiệmthu Gate2/3 với proofthực. A2pawlreadability đãđạt không chứngminh cầu/cửa/state. C35NONEgiữ vàdừngnhánh. KhôngảnhClaude/commit/merge/mainwrite/release. Agent02 FINALSTOPWRITE;Rootarchivebáocáonày,khôngsourcewrite.

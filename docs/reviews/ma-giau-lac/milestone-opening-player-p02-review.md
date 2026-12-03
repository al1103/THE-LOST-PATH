# Review độc lập component P02 — owner và vòng đời pointer/input

**08: COMPONENT PASS trong phạm vi P02 V2 đã được duyệt, trên Freeze 14. Không phát hiện finding P0/P1/P2 mới trong phạm vi này.** Đây là review cơ chế source + bằng chứng unit/static; không ký native pointer-lock provenance, opening/film, chất lượng hình ảnh hoặc Gate 2/3/4. Các Gate đó vẫn NOT PASS.

Ngày 2026-12-03. Canonical duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. 08 chỉ đọc mã/hash/log và tạo đúng báo cáo này; không ghi cây Documents gốc, không production writes, compiler/tests/build/browser/CPU probe/inference/PCM/VO. Không chạy lại 753 tests hoặc Root build. Review nhẹ trong lúc 04 được Root điều phối finite CPU slot riêng; không lấy kết quả công việc 04 làm bằng chứng P02.

## 1. Authority và binding

- Freeze 14: `docs/coordination/narrative-campaign/mgl-opening-player-p02/source-freeze-14-manifest.json`, SHA256 `243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58`.
- Root physics proof cùng thư mục: `root-player-physics-proof.json`, SHA256 `a833486955d5ea3543dc769b3dd16351ee201d61b5c524dcf2b47dca19548b4e`.
- PRE V2 actual result: CLI Exit 0, không timeout, 2026-12-03 05:04:26.968720–05:05:55.544020 UTC; result SHA256 `f5305395d168370c8027b41c4ff06db095022f211f3177106a9f3c378b797bc5`, review SHA256 `e0ef40e304eff75ea7236f8c9fdca7efc7bf91d78bbf13816d91c814b30ed3d2`.
- Đã đọc toàn proposal V2, actual PRE, `02-implementation-clarifications.md` SHA256 `4f0a7e249e744adeb1f43801cc0aa6b2a7e3d7872c35d29d63d052fcc5639952`, source dispatch, owner handoff và raw evidence. Nhận xét PRE về `.catch` vô điều kiện không khớp main: main thật có `if (result)`. Root đã sửa cách hiểu bằng primary source, không sửa code theo lỗi giả; acceptance cuối kiểm literal try/if thật và outerCaught=0.
- `04-implementation/artifact-index.json`: SHA256 `f43fe1d4e6d02350ebf6b8c5b0a7d1daf899cd8484c8de95261fade81f252d52`; 08 kiểm độc lập **36/36** artifact theo SHA256 + size, đọc thêm handoff/index ngoài danh mục như Root đã ghi nhận bộ copy 38 tệp. Handoff SHA256 `9c513daec6bd2c9c41bd82ab766d5a24cdcca15398491582c57f52713c14fe6a`.
- Guard đầu lúc 08:21:23.191404 UTC: 54/54 metadata (SHA256, size, mtime_ns) và inventory41 khớp. Đã kiểm owner final guard 54 tệp và ba snapshot after bằng source hiện tại; so Freeze13→14 đúng ba target đổi, 51/51 tệp ngoài scope nguyên metadata. Icon supplement được kiểm riêng; không nói nó có bằng chứng lịch sử ngoài snapshot hiện hành.

| Source P02 | SHA256 hiện hành |
| --- | --- |
| core/player.ts | `da986dbe91c4b168fc214273584c79fc61610d9dd6ba8fc0568867ab7e669f10` |
| core/player.test.ts | `6df15deb1fe773c8c4dc9af7dd5ec1cfc8535a8670198261dca9d2be13ffdef3` |
| main.ts | `bfd4cf677dbc9f952535fea8a3d41e04a35f0fa6a361f32589aa9edfd5895189` |

## 2. Đối chiếu implementation và counterexample paths

| Hạng mục | Đối chiếu code thực tế |
| --- | --- |
| Một attachment owner | player.ts:57–60 giữ slot private; attach:158–168 retire owner trước, rồi định nghĩa current bằng cả active và slot identity. New owner bind ở292–303; không global registry/monkeypatch native. |
| Invalidate và teardown | resetLocal:169–176 đổi epoch, bỏ pending, dragging/fallback/lastXY trước public clear ở177–181. Detach:275–305 đánh inactive/invalidate trước clear/removal, chỉ clear controller nếu đang sở hữu; lần gọi lại active=false no-op. Chín listener add/remove đối xứng đúng target/type/handler. Partial bind error gọi detach rồi throw. |
| Request identity trước nativecall | request:195–211 tạo record `{attachment: owner, epoch, kind:'calling'}` và gán pending trước dòng203. matches:189 yêu cầu current owner, attachment identity, exact pending identity và epoch; fail kiểm cả trước/sau enabled getter qua canUse. Callback A muộn không thể retire hoặc arm fallback cho pending B hợp lệ. |
| Return contract | public method154–156 delegate owner hiện tại. Promise từ native được trả nguyên identity; gắn hai handlers nội bộ trước return. Fulfillment chỉ retire current pending, rejection mới owned fail; sync throw/unsupported được catch và bật fallback của request hiện tại, trả void. Không tạo Promise.resolve(void) để kết thúc sớm void request. |
| Void/error policy | kind event-only chỉ được gán sau nativecall return; documenterror:259–263 chỉ fail pending event-only. Unsolicited error/no pending và global error của Promise-mode không tự arm fallback. Native void provenance vẫn có giới hạn đã duyệt, không được nhận thành identity của browser event. |
| Start và pointer dùng chung entry | main.ts:152 dùng player.requestPointerLock; pointer handler216–223 dùng cùng entry, kiểm owner/enable lại trước đặt drag baseline. Current canvas denial giữ baseline100→140; Start denial không có pointerdown thì move đầu anchor, move hai quay. Không tự focus/request retry/timer từ completion. |
| Observed disabled và reentrancy | canUse:182–188 kiểm owner trước/sau enabled, clear state khi quan sát false. Request/move/lock/result không mutate owner mới nếu getter/callback thay attachment. Move còn kiểm lại canUse sau settings getter trước queueLook:242–245. Keyup213–215 vẫn xóa phím cho active owner ngay cả disabled như policy cũ, không trao quyền cho old attachment. |
| Actual lock và pose | move227–245 vẫn ưu tiên actual document.pointerLockElement===canvas và movementX/Y; lockchange247–258 reset fallback/baseline như đã nêu. Không exitPointerLock/hard-cancel/đổi phase trong player. clear/reset/pose/physics cũ được giữ nguyên, không suy public clear biết closure epoch. |

Không tìm thấy counterexample vi phạm mục tiêu P02 sau đối chiếu các đường A/B, detach/blur/observed-disabled và current denial. Điều này không đóng các giới hạn native hoặc unobserved getter gap ở §5.

## 3. Physics, main và consumer preservation

08 kiểm độc lập trên bytes, không chỉ đọc proof JSON:

- Bỏ đúng private owner slot và public entry mới khỏi prefix player trước attach thì bằng baseline nguyên byte; SHA256 prefix `3bb64778261f1acb233dd60dfef78cc96e93d1eab21d81015d8d207397d5a318` khớp cả hai phía. Constants, old field defaults và shouldCaptureGameplayKey/advancePlayer/constructor/reset/clear/look/queueLook/pose/update không đổi. Giữ radius .23, eye height1.6/.95, step .05, catch-up .5, look clamp .25 và các speed/collision/short-tap math cũ.
- Main hiện tại bằng baseline khi chỉ thay đúng một occurrence `const result = canvas.requestPointerLock();` thành `const result = player.requestPointerLock();`; reverse byte-equal, không thay try/if/catch, audio promise, begin/reset/focus/input hoặc frame.
- **Toàn bộ 2711 byte của ba test player cũ giữ nguyên dạng prefix**; chỉ append 23 cases. Old canvas denied fallback, look clamp/sensitivity và W short-tap không bị sửa để xanh.
- Đã search toàn `src/ma-giau-lac` và `tests`. Native production call thực duy nhất của namespace ở player.ts:203; main và canvas delegate qua owned entry. Rig/world consumers vẫn dùng class/advancePlayer, không bị sửa. Legacy tests/state và tests/e2e/v2 có controller khác, không phải consumer cần chuyển của P02. Không thêm shared contract/API ngoài một public method đã PRE.

## 4. Kiểm thử đã đọc và giới hạn độ mạnh bằng chứng

Các stage02–08 thuộc `04-implementation/logs/`; command/cwd/UTC/exit được đọc cùng raw log. Source test-only apply lúc05:23:25.443803 UTC xác nhận player/main còn baseline. RED trước sourcefix có bốn semantic failures dùng old API: held W và tap W sau detach vẫn z=-.03; queued look sau detach còn yaw=-.08; sau blur fallback làm yaw=-.16 thay vì giữ-.08. Không có missing-new-method/compile/TypeError được dùng giả làm RED. Source apply lúc05:24:00.561433 UTC, rồi focused GREEN.

| Stage/lệnh owner hoặc Root thực sự chạy | Kết quả thực tế |
| --- | --- |
| `npm test -- src/ma-giau-lac/core/player.test.ts -t 'OLDAPI RED'` | Exit1, 4 FAIL/22 SKIP; 05:23:37.496431–05:23:38.085411 UTC |
| `npm test -- src/ma-giau-lac/core/player.test.ts` | Exit0, 26/26; 05:24:00.593848–05:24:01.089571 UTC |
| `npm run typecheck` | Exit0; 05:24:10.990249–05:24:11.343197 UTC |
| `npm test` | Exit0, 753/753, 18 files; 05:24:18.942441–05:24:28.940353 UTC |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit0, static contract; 05:24:41.872491–05:24:41.923806 UTC |
| `git diff --check` | Exit0; 05:24:41.952724–05:24:41.966529 UTC |
| Root `npm run build`, root-build/result.json + raw stdout/stderr | Exit0, .7416287501109764s; 05:32:01.069357–05:32:01.810938 UTC, metadata54/inventory41 nguyên |

Trong focused26 có **25 case hành vi và một literal source-binding guard** ở test182–187. Guard đọc main xác nhận callee/try/if được giữ là kiểm scope phụ trợ; **không chứng minh main được thực thi hoặc native Start integration**. Bằng chứng hành vi đến từ actual PlayerController public APIs với EventTarget/native Promise/void/throw doubles, cùng main-like literal pattern125–131 và bốn mode189–220. Không nhận cả26 là native hoặc tất cả đều là dynamic tests.

Các regression kiểm public yaw/pose/keys/update, native call count, exact Promise identity, listener identity/removal chronology và no timer/unhandled rejection. Case325–354 dùng đúng chronology attachA→attachB→B nhận heldW/look→disposeA lần nữa→B vẫn di chuyển/quay→disposeB; không chỉ cô lập mock boolean. Cases284–322/357–375 kiểm late A và fresh B; current Promise globalerror và fulfillment không giả denial; void pending còn qua microtasks đến nativeerror. Không có private-field injection hoặc production debug hook.

Mock Node EventTarget không có DOM bubbling/user activation/browser task source thật; fixture actual-lock dùng writable pointerLockElement, không chứng thực lock grant thật. Tests main-like gọi public method với cùng control flow, không import/khởi chạy main. Các handler là real source nhưng scheduling native được điều khiển; không thay QA05 actual granted/denied/unsupported, drag, blur/stop/start/reattach và callback timing trên frozen source mới.

## 5. Debt, không ký ngoài component

- Native void change/error không mang request token. Nếu B có fresh pending void request thì stale error A đúng lúc không thể phân biệt tuyệt đối; P02 chỉ xác nhận ownership policy đã mô tả. Không phát hiện đây là lỗi mới vì chính giới hạn đó đã PRE/Root chấp nhận rõ.
- Native Promise không hard-cancel. Late actual grant vẫn có thể đổi document.pointerLockElement; movement theo actual lock được giữ để không phá Start-granted. P02 không tự exit late lock hoặc có authority run/main/C02. Đây vẫn là native integration debt.
- Getter enabled false→true hoàn toàn không được callback quan sát không tạo epoch boundary tự động. Public clear/reset giữ body cũ; C02 vẫn phải detach/reattach tại boundary ownership, không nhận public clear là cancel pending closure.
- Main vẫn direct FPS, bundle media production vẫn null; chưa activation camera/cutscene/Skip/VO/asset hoặc C02 synchronous media/recovery path. P02 không đóng audition/assets/final mix/native file://, opening/film completion.
- Old Native13 favicon ERR_ABORTED **0 PASS / 1 FAIL / 9 NOT RUN**, root cause UNKNOWN, vẫn được giữ; P02 không sửa hoặc đóng lỗi đó. Diagnostic không tái hiện ở run khác không được dùng thay lịch sử FAIL. Chưa test:e2e/native acceptance mới trong báo cáo này.
- Torch-contact/visual P1, house/secondary-prop/interior feedback và Gate2/3/4 vẫn OPEN/NOT PASS. Source PASS không chứng minh hình ảnh hoặc thành công kiểm tra finite F1 của 04.

## 6. Kết luận và dừng

Chấp nhận P02 **chỉ ở mức component source + unit/static evidence** theo V2 và Root clarification. Không cấp quyền tiếp theo cho native/browser/film hoặc mở source lease. 08 không tìm thấy lỗi mới cần trả owner trong phạm vi được audit; không ép PASS cho các phần còn debt.

Fresh report trước ghi: ABSENT. Guard trước ghi lúc `2026-12-03T08:24:35.008234+00:00`; sau tạo báo cáo lúc `2026-12-03T08:24:35.010975+00:00`: **54/54 metadata, inventory41 và icon supplement nguyên**. Đã đọc lại báo cáo, không có source/report drift; chỉ tệp review này được 08 tạo. Hash báo cáo cuối xuất riêng trong bàn giao. **08 formal STOPWRITE / STOPRUN.**

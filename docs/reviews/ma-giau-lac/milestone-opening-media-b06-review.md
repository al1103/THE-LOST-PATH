# Review độc lập component B06 — cơ chế media CS1

**08: COMPONENT PASS trong phạm vi cơ chế B06/default-null; 0 P0, 0 P1 mới trong phạm vi; 1 P2 cần sửa đúng lease. Gate 2 / Gate 3 / Gate 4: NOT PASS.** Đây không phải biên bản ký một Gate, không cấp quyền kích hoạt main, chọn asset, đóng nợ C02 hoặc nghiệm thu opening/âm thanh/hình ảnh.

Ngày 2026-12-02. Authority duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi cây `Documents` gốc. Báo cáo này là tệp duy nhất do 08 tạo; không sửa mã, tests, asset, tài liệu owner hoặc lease. Audit chỉ đọc mã/hash/log; không chạy compiler, tests, build, browser, probe, inference, Claude hoặc subagent trong cửa sổ QA đóng băng.

## 1. Phát hiện và tiêu chí sửa

### B06-R08-01 — P2: bản sao timeline chưa whitelist các khóa cue/child

- Vị trí: `src/ma-giau-lac/audio/opening.ts:61–66`, được gọi khi chuẩn hóa bundle ở dòng 85 và khi xuất `getTimeline()` ở dòng 344. V1 §3 yêu cầu bản sao whitelist, không alias private bundle; validator hiện chấp nhận các khóa phụ trên cue/child rồi `{ ...value.cues[i] }` / `{ ...value.child }` mang nguyên chúng ra ngoài.
- Counterexample qua fixture metadata, suy ra trực tiếp từ các phép copy (08 không chạy probe): thêm `timeline.cues[0].extra = { note: 'private' }` và `timeline.child.extra = { marker: 1 }` vào bundle trusted trước khi tạo controller. `validBundle` không loại các khóa này; mỗi lần `getTimeline()` có object cue/child mới nhưng cùng các object `extra` lồng bên trong. Caller sửa `one.cues[0].extra.note` hoặc `one.child.extra.marker` sẽ thấy giá trị mới trong lần lấy timeline sau và trong object `extra` của bundle đầu vào. Như vậy có leak trường ngoài hợp đồng và alias lồng nhau; các trường hợp lệ id/start/end vẫn được copy scalar đúng.
- Mức độ P2: nguồn là module bundle private, production hiện null, không có runtime setter hay dữ liệu tùy ý từ main. Chưa có đường lỗi P0/P1 trên nội dung production hiện hành; không nâng mức độ chỉ dựa giả định asset tương lai.
- Sửa mong đợi, **chưa thực hiện**: dựng rõ từng cue `{ id, startSeconds, endSeconds }` và child `{ startSeconds, endSeconds }`; không dùng spread đầu vào cho public timeline. Bổ sung fixture có khóa scalar/nested ngoài hợp đồng ở cả cue và child, assert kết quả chỉ có đúng các khóa đã định nghĩa; mutation trên một bản trả ra không đổi bản tiếp theo hoặc bundle. Giữ assertion hiện có về scalar-copy.
- Chủ sở hữu 06, sau 00 mở đúng lease và 05 formal STOP. Đây là sửa tuân thủ scope V1 đã được duyệt, không cần đổi API/design để hợp thức hóa spread. Không dùng báo cáo này làm lệnh ghi trong Freeze 12. Ảnh/bằng chứng Freeze 12 không tự chứng minh source sau sửa.

Không tìm thấy counterexample P0/P1 còn lại trong cơ chế B06 ở source đã khóa. P2 này được ghi riêng, không che vào debt asset hoặc C02.

## 2. Nguồn chuẩn và khóa bằng chứng

Đã đọc AGENTS, docs/README, ARCHITECTURE, QUALITY-GATES, role 08, LEASES; đối chiếu `proposal-v1.md` với addendum ưu tiên `02-v2-clarifications.md`, `04-implementation-order.md`, handoff A02 và B06. Đã kiểm actual `03-media-v2-pre-result.json`: CLI Exit 0, không timeout, 06:54:30.696801–06:56:12.450219 UTC, kết luận đúng A02 PASS / B06 PASS / OVERALL PASS ở mức thiết kế cơ chế. CLI Exit 0 riêng không được dùng thay nội dung phán quyết.

- Freeze 12 manifest: `docs/coordination/audio/mgl-opening-media-b06/source-freeze-12-manifest.json`, SHA256 `2bd5cf4734cf05730ac7f9736f322dcd7e5b6a1914fa3669520c6780e396d85b`.
- Authority: SHA256 `9137942224a10a89abd97bc39d98e00e482c0a04357caaa1a4d1210b26277b78`.
- Guard đầu 08 lúc 07:31:40.320465 UTC: 54/54 hash + size + mtime_ns khớp, inventory 41/41 nguyên.
- Đối chiếu độc lập 70/70 mục trong `06-implementation/artifact-hashes.json`: đúng SHA256 và byte size; 5/5 snapshot `final/audio/*` bằng source hiện tại. Các snapshot sớm ở `audio/` khác bản cuối của opening là lịch sử giữ lại, không lấy thay `final/audio/`.
- Bỏ đúng 9 đoạn hook B06 trong index ở bộ nhớ đọc thì bằng baseline `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9` từng byte; không chạy patch ngược lên đĩa. Diff test legacy chỉ có ba đoạn chèn, không xóa/thay dòng cũ. Đây là proof bảo toàn DSP/gain/seeds/cap/bed, không thay kiểm chứng hành vi.
- Đã inventory consumer toàn `src/ma-giau-lac` và `tests`: capability mới chỉ contracts/audio/tests; main vẫn chỉ dùng GameAudio legacy, không gọi `.opening`.

| Source hiện hành | SHA256 |
| --- | --- |
| audio/index.ts | `7c59b344f6b000a6939bef3bc8f285ece40e81ac6a00c4236d11028af8f91a73` |
| audio/audio.test.ts | `49b58258b9128dc8f40c8f83bd3c253302b9d62489c5b0fd0095fbb4a47f02ea` |
| audio/opening.ts | `c6c356787889b724d6cf4c8b6f3819a58c5dff5d7fda525305dcf208dce5841f` |
| audio/opening.test.ts | `33ea696dfdd4117837b308bffcd298cfed78aed40ab6f3743ecd2c1b900999b3` |
| audio/opening-bundle.ts | `f571a296eda479ab55a89ebf8f208852e317c9d270c7a660d24e717c44342a05` |
| contracts.ts | `cac064e55604c5904d498d4bb2796bc1af74fe9ec215abb24cc8edb35488b7d6` |

## 3. Đối chiếu mã và failure paths

| Nội dung đã audit | Mã và kết quả đối chiếu |
| --- | --- |
| Public logical result độc lập native promise | opening.ts:242–269 tạo deferred settle-once riêng; cancel/timeout dùng terminate:146–178 để bỏ owner/dọn timer/sources. Slot chỉ nhả ở work finally:238–240 khi pipeline thực sự đã thoát. Native promise treo không được nói là hard-cancel. |
| Busy và callback muộn | opening.ts:244–245 kiểm duplicate/active/nativeSlot trước pause, retire, start và allocation; checkpoint:189–196 gọi wall/live trước graph, được dùng sau resume/digest/decode tại 209/222/226 và trước cache/ready. Cancel giải phóng logical hold, không queue/auto-retry. Không nhả slot đang native pending trong terminate/invalidate/dispose. |
| Generation và cache | live:124 kiểm identity + generation + disposed. Cache chỉ hoàn tất sau cả bốn decode, cùng context/generation:213–235; lỗi partial drop cache; invalidate:159–165 drop cache; index clearGraph:233–241 invalidate trước đóng context. Không promote late buffer sau cancel. Cache hoàn tất hợp lệ được giữ sau cancel như V1. |
| Hai clock | requestedAtMs/deadline/performance.now theo ms:166–188, 246–254; epoch/start/elapsed theo cùng context.currentTime giây:300–341. Không có wall fallback trong sample, equality audio clock hợp lệ; suspended/closed/graph-change/backward/nonfinite bị lỗi. |
| Schedule cục bộ | arm:276–323 tạo gain0 + đủ 4 sources trước start, giữ loop=false/rate1/detune0, capture epoch một lần, start exact offsets; recheck deadline/graph/lead trước gain .5. Exception cleanup toàn bộ đã cấp phát; duplicate arm không tạo lại epoch/sources. Cam kết rollback chỉ local trước mở gain, không hard real-time với GC/core commit. |
| Cleanup và latch | retire/cleanup:130–145 null handler, stop/disconnect/buffer=null riêng từng source có try/catch; onended:294–298 phát hiện early-end và thả source. terminate ghi matching reason, invalidate có reason giữ token latch:159–164; actual output setter fault test:351–359 chứng minh đường index.clearGraph không mất lỗi. Cancel matching bỏ latch, stale cancel không đổi owner mới. |
| Pause trước early-return | index.ts:405–411 gọi cancelArmedOrPlaying trước cached equality. Worker preparing không bị hủy chỉ vì output đã paused; playing bị hủy, không tự resume/rearm. Test fault injection được ghi đúng bản chất, không giả là public valid sequence. |
| Cap loại trừ | index.ts:341–355 giữ 14 regular + 1 map + 1 toggle; bridge.retireLegacy:433 và cue gate:386 loại 16 legacy trước media. Tối đa legacy 19=16+3 bed, opening 7=4+3 bed, không cộng hai mode. Integration fixture:265–275 kiểm 19→3→7→3 và mute không suspend clock. |
| Bundle/offline | opening-bundle.ts production null; prepare không tạo context khi absent. Raw WAV kiểm RIFF/chunk/FLOAT32 mono48k/frame/finite/<1; digest trước decode; decode tuần tự/resample đúng context/±2 frame/finite/caps. Worker dùng duy nhất bridge game; không thêm fetch/URL/TTS/media element/context/listener/rAF/interval. Không có asset được chọn hay caption text nằm trong worker. |
| Child và completion | sample:325–341 chỉ đúng owner đã arm, running/same graph, child [start,end), ended child=false và bounded latch. Không cấp receipt/quest/phase từ worker. Đây là logical scheduled event trên fixture, không chứng nhận nghe tiếng trẻ ngoài runtime. |

## 4. Kiểm chứng thực thi đã đọc — không phải lệnh 08 chạy lại

Các file bên dưới thuộc `docs/coordination/audio/mgl-opening-media-b06/`. Đã đọc JSON command/cwd/UTC/exit và raw stdout/stderr tương ứng. Các lệnh kết thúc trước Freeze 12 và source hiện tại khớp snapshot cuối.

| Lệnh thực tế của owner/Root | Bằng chứng cuối | Kết quả |
| --- | --- | --- |
| `npm test -- src/ma-giau-lac/audio/opening.test.ts src/ma-giau-lac/audio/audio.test.ts` | 06-implementation/11-lifecycle-focus, 07:17:19.320450–07:17:20.187947 UTC | Exit 0, 139/139, 2 files = 55 legacy + 2 guards + 82 fixtures |
| `npm run typecheck` | 06-implementation/12-lifecycle-typecheck, 07:17:20.218160–07:17:20.567016 UTC | Exit 0 |
| `npm test` | 06-implementation/13-lifecycle-full, 07:17:20.596459–07:17:31.592950 UTC | Exit 0, 728/728, 18 files |
| `node src/ma-giau-lac/ui/check-ui.mjs` | 06-implementation/14-lifecycle-ui | Exit 0, static contract, không runtime/visual acceptance |
| `git diff --check` | 06-implementation/15-lifecycle-diff | Exit 0 |
| `npm run build` | root-build/result.json + stdout/stderr, 07:24:31.347144–07:24:32.106105 UTC | Exit 0, Root chạy; không phải pack/verify Windows |

Failure history không bị xóa: 03-focused-boundaries Exit 1 (132 pass/1 fail) do fixture799 khác expected800 chỉ 1 mẫu vẫn hợp lệ; correction chuyển invalid797 và thêm valid798..802. Run04 Exit 1 (136 pass/2 fail) ở798/802 bộc lộ phép trừ seconds floating-point; runtime cuối so decoded length với expected resampled frames, vẫn reject lệch >2. Test chuẩn xuất hiện trước fix; không nới tolerance. Green138/full727 trước sửa latch không được dùng thay final139/full728. Test mới cuối bắt lỗi setter clearGraph thực trên createAudio, không chỉ mock kết luận.

Các tests là doubles tại biên WebAudio/crypto, nhưng gọi API worker/index thật và assert result, start timestamps, node/handler cleanup, cue/resource transitions, timeout và owner races; không grep code để giả hành vi. Guard pause dùng wrapper module như V2 cho phép và được tách khỏi integration real-worker.

Giới hạn coverage còn rõ: fixture tập trung pending resume/decode; chưa có case riêng giữ digest promise treo/reject sau cancel và chưa exhaust mọi property setter native. Lập luận checkpoint/catch bao phủ cùng đường code nhưng không gắn nhãn các case đó đã chạy. Test 798..802 ở context8k chứng minh biên đã sửa; không thay real browser resampling 44.1/48/192k hay PCM/audition.

## 5. Debt và phạm vi chưa được ký

- **P2 B06-R08-01 vẫn mở**: sửa whitelist và tests bởi 06 sau đúng điều phối/STOP; không sửa trong audit này.
- **C02 implementation OPEN**: main.ts:138–145 còn nhánh `.start().then(...setPaused(false))` legacy; B06 không sửa theo phạm vi đã duyệt. Trước activation phải bỏ late-unpause không guard, unique gesture/generation, desired-phase checks, synchronous arm→core-ready và exception rollback; main tick 5000ms/blur/hidden/menu/stop phải unwind/ACK độc lập native promise.
- **Recovery UI/Resume OPEN**: thông báo tiếng Việt như V2, Resume gesture mới vào gameplay sau restore/first-dt0/input quarantine, không chờ slot, không tự coi đã xem; không queue/poll/retry/backoff/rAF retry. Fresh Replay chỉ một prepare; slot chưa settle trả unavailable ngay và đường thoát vẫn hữu hiệu. Cần actual integration/native evidence, không coi unit media xanh là đóng debt.
- **Asset/audio OPEN**: production bundle null đúng scope; B0/B1 vẫn candidate chưa audition/chưa chọn. Chưa xác nhận tuổi giọng trẻ, literal/âm cuối/diễn cảm, provenance/rights, measured final timeline/mix/shot binding hoặc loudness. Không nhận VO thật, caption runtime, naturalness hay film complete.
- **Native Windows/file:// OPEN**: chưa chứng minh digest/decode/runtime clock/offline packaged app; build Vite xanh không thay pack:win/verify:win/dist:win hoặc real audit audio.
- **Hình ảnh/Gates OPEN**: torch-contact/visual P1 và phản hồi house/secondary-prop/interior theo Freeze12 không đóng bởi B06. QA05 Native/House đang chạy riêng; báo cáo này không xem hay nhận kết quả ảnh đó, không kế thừa chúng cho source sửa tương lai. Gate2/3/4 vẫn NOT PASS; không thay chữ ký QA05, 07 hay người dùng bằng component PASS.

**08 formal STOPWRITE / STOPRUN sau báo cáo.** Không tự kích hoạt, chọn/promote asset, sửa P2 hoặc mở nguồn. Root đọc finding trước khi giao lease tiếp theo.

## 6. Guard cuối và bàn giao

Guard trước ghi lúc `2026-12-02T07:36:11.008592+00:00`; guard sau tạo báo cáo lúc `2026-12-02T07:36:11.011417+00:00`: **54/54 metadata nguyên và 41/41 inventory nguyên**, manifest/authority vẫn đúng SHA256 ở §2. Đã đọc lại báo cáo sau ghi; chỉ có tệp review này được tạo bởi 08. Không chạy lại test/build/browser. Hash cuối của báo cáo được xuất trong bàn giao sau readback, không tự chèn hash vào chính nội dung.

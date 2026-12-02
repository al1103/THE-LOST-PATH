# CAM03A v2 — Fidelity và closure audit B1–B3

- Ngày 2026-11-30; audit hỗ trợ Root/00, không phải chữ ký Gate08 và không thay Claude PRE.
- Workspace nguồn duy nhất: /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH.
- Đã đọc đầy đủ proposal v2, 320 dòng, đối chiếu điều kiện closure của audit v1 và CAM01/CAM02 có cùng hash đã đọc.
- **Kết luận: READY_FOR_PRE.** B1–B3 đã đóng nhất quán ở mức đề xuất. Không tìm thấy mâu thuẫn API/acceptance hay thay facts/điều kiện nhiệm vụ làm mở lại các blocker này.
- Không ghi repository; chỉ tạo artifact này. Không Claude, tests, browser, build, render hoặc probe runtime/parser trong audit v2.

## Closure B1 — CLOSED

Vị trí v2:12,22,183–199,259,275.

1. Parse/direct-migrate cùng raw guard trước stringify hoặc parser legacy: raw record, required own fields, product/version và hasOwn(schema) được kiểm trước việc JSON làm mất own undefined (189–190).
2. Marker known phải campaign-valid; malformed/missing/inconsistent progress hoặc campaign/legacy siblings sai path bị reject, không strip một nửa rồi fallback. Marker unknown/null/false/empty/sai kiểu không hạ schema (190–191,195).
3. Markerless legacy có reserved campaign structures bị reject bằng tree scan records/arrays, kể cả lồng door/ghost/extra; strings trùng từ khóa không bị coi là field authority (192).
4. Unknown nonreserved fields được whitelist-strip; enum-array object/unknown ID reject; không alias/field dư. Inherited fields không thành authority, cyclic/non-JSON-compatible direct input invalid (193–195).
5. Public migrateOwnLegacySave(raw: unknown) chạy cùng guard, mọi own schema marker kể cả campaign-1 không đi private legacy mapper. Canonical campaign phải qua dispatcher, không public bypass (197).
6. Acceptance275 tương ứng guard. Đã sửa chính xác nhận định về legacy parser:22/199 nói chỉ canonical campaign shape mới chắc chắn bị legacy reject; permissive polyglot behavior/default main Continue chưa được harden.

Không yêu cầu sửa parser legacy/main ngoài phạm vi 03A; không nhầm guard đề xuất với source đã sửa.

## Closure B2 — CLOSED

Vị trí v2:13,82–84,114–122,175,257,280,287.

- Shrine-resolved tại input n6 chỉ commit n7/CPshrine-resolved; exit predicate cùng observation không được tiêu thụ. Repeat resolved tại n7/8 cũng không re-evaluate exit (82,118).
- Chỉ call reevaluate-boundaries khác, input đã n7, mới xét exit; map/paper/tutorial/route-fact không dùng exit predicate đi kèm để ending (116,120,175).
- Caller lấy body sample mới sau resolved commit và trả input; overlap hợp lệ được công nhận ngay, không buộc ra-vào. Restore plan không tự gọi reducer hoặc phát observation (120,261,265–267).
- Phương án(a) được nói rõ: không epoch/sampleID trong pure signature; freshness/provenance/invalidation liên-call là trusted-caller preconditions. Pure API không claim nhận biết object cũ replay hoặc sample camera (122).
- Pure acceptance280 chỉ test hard stop và predicate của call sau với precondition; stale/cinematic/restore/body-source thuộc integration287. Không còn hard claim vượt khả năng pure API.

Giữ CAM01: đúng tên chỉ mở cổng/nhiệm vụ lối ra, player thật qua trigger sau resolved mới ending. Giữ CS8: camera/replay/Continue không thay player exit và không tự ending.

## Closure B3 — CLOSED

Vị trí v2:14,124–181,256–267,281,283.

- resolvedExitState(O) tách realPlayerExitTrigger(X). O là apply/restore cổng mở với mesh/collider/occluder đồng bộ; X chỉ phát observation body. n7/n8 cần cả hai (151).
- Một helper/bảng requirements n0..8 dùng chung reducer/restore/save, có missions/boundaries prefix closure, exact CP theo c/n, earned facts và miền T/N/O/X. Completed restore không exemption (153–169,256,260–261).
- Reducer kiểm input, post-event bundle và từng state đích cascade trước commit, không chỉ state đầu (173–175).
- Thiếu capability ở bước đã đủ quest predicate: rollback toàn draft về clone input ban đầu, newlyUnlocked=[], candidate=null, checkpointChanged=false. Giấy mới chưa commit bị rollback; giấy owned trong input giữ nguyên. Không partial n3/save sau một cascade thất bại về sau (176–177).
- Nếu chưa đủ predicate cho bước tiếp thì bước trước hợp lệ vẫn commit; không đòi support mọi mission tương lai chưa mở. Đây không mâu thuẫn prefix closure đối với các mission hiện đã mở (179).
- Base event repeat nhưng traversal changed trả changed; feedback thu giấy dựa owned-set delta, không chỉ status, tránh báo giấy giả hoặc hide giấy khi blocked (177,277).
- Save/restore không partial output/IO, cùng helper; actual facts/resolved apply, checkpoint lookup, finite pose, Box3/lối rút và generation commit vẫn ở PRE integration, không fake coordinates hoặc fallback world.spawn (260–267).
- Acceptance181/281/283 khớp: thiếu CPwell mới, cascade step2 thiếu, n7/n8 có X nhưng thiếu O, resolved target thiếu CP/O/X, completed requirements đều blocked đúng atomic semantics.

ATOMIC là lựa chọn Root đã chốt, không sửa CAM01 thành mất giấy đã kiếm: giấy mới chưa commit khác giấy owned; owned giữ qua blocked/Retry/Continue. Main tương lai chỉ hide/announce/save sau commit hợp lệ.

## Closure kèm theo và fidelity

- Legacy well bao phủ menu/playing/paused/dead; mọi GamePhase ending migration-blocked giữ bytes. Caught là GhostPhase, không suy resolved. Advanced prefix2/3 vẫn blocked, không fake tutorial/boundary/route/seen/drop giấy; chưa claim hỗ trợ Continue campaign advanced (201–215,276).
- Auto mark: current/playing/new-run hoặc mission-unlock, unsuppressed, owner granted/start-ready/unprovided mới accepted. Provided auto trả repeat hoặc locked nếu suppressed, không start lại. Manual replay unlocked có thể accepted/existing và không bị suppression chặn (239–242,282).
- Provided là start receipt, không watched-to-end; restore suppression không tạo receipt; replay không quest credit; latest candidate không queue lịch sử; pending không chiếm reader/pause (217–248).
- Hai màn đầu nonlethal; CPwell/CS2 không cấp tutorial; hunt unknown không inactive; M3/M5 không bắt hunt spawn; equivalent routes không buộc Q/chốt/cầu; ba giấy/tên/future guards giữ nguyên (72–94,114–122,277–279).
- CS6 giữ montage ba cận A/B/C của CAM02 final, không quay về góc liên thông cũ; facts/mission không đổi. Camera/input/viewmodel/light/beam/safe-hold/shot proof vẫn ở integration riêng (8,285–293).
- Shared legacy shapes, main/world/UI/audio/config giữ nguyên; additive types+ba pure modules/tests chưa main import, không feature flag/storage/activation (19–30). Không có claim runtime campaign/8tracks/geometry/Gate/visual hoàn tất (4,263,283–304,320).
- Không tạo blocker B4 vì văn phong hoặc lựa chọn đã có acceptance rõ. Kết luận chỉ closure tài liệu, chưa xác nhận implementation hoặc khả năng vật lý của manifest.

## Input guard thực tế

- Guard cuối: true.
- Authority đầu/cuối: SOURCE_FREEZE_4_ISOLATED_RUNTIME / SOURCE_FREEZE_4_ISOLATED_RUNTIME.
- Runtime/tests/config: 38 tệp trước, 38 tệp sau; mismatch so authority []; đổi trong audit [].
- Digest SHA256 JSON path→hash đã sort, separators dấu phẩy/hai chấm không khoảng trắng: trước c6fe90fef7309fa52ce0ac541409f8c8b7dcdbbd38cfe17f6e7d07dc2fc8b00b; sau c6fe90fef7309fa52ce0ac541409f8c8b7dcdbbd38cfe17f6e7d07dc2fc8b00b.
- Freeze4 manifest docs/coordination/visual-review/mgl-vis-01/source-freeze-4-isolated-manifest.json, SHA256 364fc5ef1e243fd74cf5fc3dfda75bb0f1fe280afa60e085e28c5c7814d0b8c0, khớp ledger207 và hash đọc giữa audit.
- Tổng 50 input theo dõi từ lần đọc đầu. Delta thực tế: [].
- README/TASK-LEDGER/SOURCEAUTH và QA delta đã được Root chốt trước audit, không coi là external-writer conflict. Ledger203/206–210 ghi limited thaw QA04, freeze4 và một lượt native QA10/10 PASS,0fail/skip,PlaywrightExit0. Audit chỉ ghi nhận bằng chứng Root/QA, không chạy lại, không dùng làm campaign/cutscene/AI/Windows/file:// hoặc Gate/torch visual PASS.

| Input khóa | SHA256 trước | SHA256 sau | Kết quả |
| --- | --- | --- | --- |
| AGENTS.md | e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25 | e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25 | khớp |
| docs/README.md | 0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c | 0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c | khớp |
| docs/ARCHITECTURE.md | 995801495924246834c15265287edf3d11ed04c88c66bcc54957d47343475441 | 995801495924246834c15265287edf3d11ed04c88c66bcc54957d47343475441 | khớp |
| docs/QUALITY-GATES.md | 509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949 | 509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949 | khớp |
| docs/coordination/LEASES.json | 73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686 | 73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686 | khớp |
| docs/coordination/TASK-LEDGER.md | 5624f07404655c893a42da56a738a1a2b8313361765757cfddee4ecd11fc27d0 | 5624f07404655c893a42da56a738a1a2b8313361765757cfddee4ecd11fc27d0 | khớp |
| docs/coordination/SOURCE-AUTHORITY-ISOLATED.json | 2c00e111abb5d1a08d29272bf722b24bc3394db4137021dc2695b515e41f19cf | 2c00e111abb5d1a08d29272bf722b24bc3394db4137021dc2695b515e41f19cf | khớp |
| docs/superpowers/specs/2026-11-30-ma-giau-lac-campaign.md | 91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03 | 91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03 | khớp |
| docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md | aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff | aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff | khớp |
| /tmp/mgl-campaign-contract-proposal-v1.md | 72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7 | 72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7 | khớp |
| /tmp/mgl-campaign-contract-proposal-v2.md | 57cb5fe755321d4d61004ce839b7331900860a51b3afe456d009ebaa1a470dce | 57cb5fe755321d4d61004ce839b7331900860a51b3afe456d009ebaa1a470dce | khớp |
| /tmp/mgl-cam03a-readonly-audit.md | 7035e0e1ca2d8c35656032314c0a7f4b82da95d0c435027bffac514d13037a99 | 7035e0e1ca2d8c35656032314c0a7f4b82da95d0c435027bffac514d13037a99 | khớp |

## Lệnh và giới hạn bàn giao

Đã dùng Python stdlib SHA256/JSON, nl/sed, rg và git status chỉ đọc. Lần rg tìm campaign/schema symbols hiện hành trả no-match (exit1 bình thường của rg), không phải test fail. Lần orchestration tạo báo cáo đầu bị SyntaxError trước khi chạy subprocess, không ghi file; chỉ bước tạo báo cáo được sửa cú pháp và chạy lại. Không chạy parser probe của audit v1 hoặc bất kỳ suite/probe mới nào.

READY_FOR_PRE chỉ ở mức fidelity/closure. Giữ điều kiện Claude PRE đúng hash + Root ledger/lease/thaw/Gate trước triển khai. Không tự sửa proposal. STOP.

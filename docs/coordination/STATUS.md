# MA GIẤU — LẠC · Trạng thái điều phối 2026-12-02

## Bản hiện tại

- Worktree đang làm: `C:/Users/phamt/.codex/worktrees/b306/game`, nền HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1`. Main checkout giữ STOPWRITE. Chưa commit/merge/đóng gói/phát hành.
- PRE06/07 persistence và pointer/focus, PRE15 giữ đèn pin thật trong phim, PRE21 camera A/B, PRE27 đèn bến và PRE30b vật liệu grip/pawl đã triển khai theo từng Claude PASS. Run30 flow Exit0 nhưng root+QA mở ảnh thấy pawl còn quá mảnh: P1 vẫn mở.
- PRE33 đã có Claude PASS, owner03 đổi đúng một pawl cylinder thành box `[0.04,0.26,0.065]`, thêm hai test. Root xác nhận exact byte delta, lever/collider/camera không đổi. Owner03 fresh typecheck/UI/build/diff Exit0; unit **325/325**,15files. Đó là bằng chứng mã và CPU geometry, chưa nghiệm thu ảnh.
- SOURCE FREEZE8: `34-freeze8-before-manifest.json`, SHA256 `b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572`,71refs/49source. PRE40 controlledwrite chỉ bốn paths contracts/corestate/tests bởi02; cácsource/tests/config khác STOPWRITE. QA33 duy nhất hoàn tất Exit0/1passed/309147ms/runtimeFaults[]; root+QA đã mở đủ4ảnh mới và đóng scopedA2 readability QA27-A-01 ở F-on/F-off. Reviewer mã PRE33:0P0/P1/P2. QA05 FINAL STOPWRITE;118artifactcũ giữ. PRE35 đo đúng một angularpose: framing/pixels/safety/cage đạt nhưng path8/9 và forbidden12sample-events chưa đạt;07 FINALSTOPWRITE, dừng nhánh, chưa Cimplementation. PRE37b audit chỉ đọc đã xong/FINALSTOPWRITE: xác nhận lever chỉ âm thanh, hai pondIDs thiếu runtime và graph lệch khe; báo cáo37-state-audit-result.md. Chưa sourcewrite state.

## Kiểm chứng gần nhất

| Hạng mục | Kết quả và phạm vi |
|---|---|
| Typecheck/UI/build/diff | Owner03 PRE33 fresh Exit0; build44modules; root exactdiff/hash |
| Unit toàn project | PRE33:325/325 tests,15files,Exit0,41.59s; gồm disposal hiện có |
| Earned CS6/ảnh | Run33:Exit0/1passed309147ms/runtimeFaults[]; root+QA mở ABC/Aoff, scopedA2grip/pawlREADABILITYPASS; Bpartial/Cpost vẫn mở |
| Review mã độc lập | PRE30b vàPRE33:0P0/P1/P2 trongscope; không thay visual/Gate |
| C camera readonly | PRE25b225/NONE + PRE32 54/NONE; lượt54 đều fail framing, filters sau chưa chạy. Đã dừng search, chưa C implementation |
| Browser lifecycle/component/light | Lịch sử freeze3:11/11pass; chưa chạy lại sau camera/world changes |
| Existing regression8cases | Lịch sử freeze3:6pass/2knownbaselinefail; hai Close prompt đã tái hiện MAIN sạch trước delta |

## Phần còn mở

1. Chưa nghiệm thu toàn CS6. A2grip/pawl đã scoped visualPASS qua ảnh33; không cần nhánh GPU dự phòng dành khi A fail. B còn che một phần; C còn cột che lối. PRE35 một angularpose mới cũng NONE: một tia path gặp bụi sậy,12forbiddensample-events chưa được bảo vệ theo bộ lọc bảo thủ. Nhánh dừng; không tìm thêm góc hoặc hạ tiêu chí, chưa C runtimewrite. PRE37b stateaudit đã xong, cần chốt authority/door mapping qua PRE tiếp theo.
2. State cầu/cửa, same-role fallback, replay culling, weak/off matrix còn mở; không đổi narration để che lỗi state. Hai Close prompt baseline doors:22/ui:39 chưa sửa; mission receipt/CS8/legacy và hunt/safe-window ngoài patch hiện tại.
3. Chưa full campaign/fairness/QA05/08/Gate, chưa Windows file:// hoặc phát hành. Tests xanh, Claude PRE PASS và một phần visual đạt không thay chữ ký Gate.

## Hồ sơ lịch sử trước khi đồng bộ HEAD

Phần dưới giữ làm lịch sử, không dùng thay trạng thái và kết quả hiện tại ở trên.

# MA GIẤU — LẠC · Bảng Trạng thái Điều phối (`0.1.0`)

## 1. Tổng quan Hệ thống

- **Sản phẩm:** **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`)
- **Kiến trúc đội ngũ:** `00` Chief + 5 Lead nòng cốt (`01`–`05`) + 3 Chuyên gia kiểm soát mới (`06` Offline Audio, `07` Spatial & Fairness Auditor, `08` Independent Milestone Gate Reviewer) + bộ subagent `.claude/agents/mgl-*.md`.
- **Tài liệu nền tảng:** Đã chuẩn hóa sạch tại `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, `docs/agents/00..08.md` và `docs/coordination/HANDOFF-TEMPLATE.md`.

## 2. Trạng thái Kiểm chứng Hiện tại

| Kiểm tra | Lệnh thực thi | Kết quả gần nhất |
| --- | --- | --- |
| Kiểm tra kiểu nghiêm ngặt | `npm run typecheck` | `PASS` (Exit `0`) |
| Kiểm tra hợp đồng UI tiếng Việt & Offline | `node src/ma-giau-lac/ui/check-ui.mjs` | `PASS` (Exit `0`) |
| Unit tests (`state`, `audio`, `doors`, `world`) | `npm test` | `PASS` (`4/4` tệp, `24/24` tests) |
| Build sản phẩm Vite | `npm run build` | `PASS` (`dist/` sạch) |

## 3. Bước Kế tiếp theo DAG (`ORCHESTRATION.md`)

1. Hoàn thiện tích hợp hai cửa nhà bỏ trống (`world/doors.ts` → `world/index.ts` & phím `Q`/`E` trong `main.ts`) thuộc `MGL-03-DOORS`.
2. Triển khai `MGL-04-GHOST` (`core/ghost.ts` + `world/ghost-actor.ts`) và `MGL-05-ROUTE` (`content/route.ts` + `core/progression.ts`).
3. Chạy kiểm toán không gian `07` (`MGL-AUDIT-SPATIAL`) và cổng nghiệm thu `Gate 2` (`05` + `08`).

## 4. Tiến độ CAM-02 (2026-11-30)

- Claude PRE đã PASS outline CAM-02 v2 recovered, SHA256 d47ffbb819b004f15d0ec4e9c1a88191bece8a16db1142550b7879c80ba3141f.
- Đã giao Lead 01 viết spec cutscene chi tiết trong docs/superpowers; chưa cho phép code/runtime/asset/audio.
- Runtime thư mục chính vẫn STOPWRITE vì world/index.ts và world/world.test.ts đổi ngoài phiên; không dùng kết quả cũ để ký Gate hoặc QA hiện hành.

## 5. CAM-02 technical PRE (2026-12-01)

- Lifecycle: Claude qua login CLI đã trả **BLOCKED**; cần predicate safe-window chặn cutscene trong lúc ghost hunt/warning/exposure active, đồng thời bảo toàn auto-cutscene đang chờ và kiểm thử nhánh đó. Không có runtime write.
- CS6 A/B/C: Claude PRE **BLOCKED** vì source hiện không có hình học cầu/chốt bến, dấu nước trên nhà và miếu/mép lối tương ứng. Cần source geometry thật và đo shot/các fallback sau khi source ổn định.
- Main checkout tiếp tục STOPWRITE runtime; worktree dự kiến trong ledger không tồn tại ở host này. Không có source implementation hoặc Gate PASS.

## Cập nhật PRE40 — 02/12/2026

- PRE38 đãđủ21mesh/15ray/8floorinputs,07FINALSTOPWRITE,khôngfit/AI/GatePASS. Outline39ClaudePASS;candidateprose9db3…bc3 đã09ROUND2READY,chờClaude41text riêng,noruntimecontentwrite.
- PRE40 contract/saveonly đãClaudePASS/rootG0guard/copy;02freshworkerđượcgiao4pathghi. Chưa bridgehandler/door/graph/UIwiring. Mọi kếtquả325tests vàảnh33 làbaselinefreeze8đãxong,khôngcoi làfreshpart40;chờfullchecksnguồnmới.

## PRE40 đã xong mã — chờ peer và nối cơ chế

-02FINALSTOPWRITE,358/358tests15files/type/UI/build/diffExit0freshtrênsource40. Rootexactdiff/snapshots/71refs49sourcechỉ4deltas,67othersgiữ;postcontractsnapshotSHA`195fe326a2971a5fc19d7ff134b9c2354f43c6c524d4abf20cbaf9d45fc3a4c2`. Toànsources/tests/configSTOPWRITEtrởlại,nobrowserGO.
-41ClaudePASSexactprose9db3…bc3sau09ROUND2READY;chưaápdụngruntime,narrationkhôngthaymissingmechanic. CầuE/leaf/ponddoors/graph/CS6trigger/checkpointvẫnOPEN; A2visual33làscopefreeze8,khôngnghiệmthucơchế.

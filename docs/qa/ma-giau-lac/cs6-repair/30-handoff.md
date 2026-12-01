# Bàn giao QA05 — PRE30b / SOURCE FREEZE7 run30

**READY_FOR_REVIEW. Hành vi PASS — raw Exit0, 1passed(4.3m), route253425ms. Hình ảnh NEEDS_VISUAL_FIX — P1 QA27-A-01 OPEN.**

## Tệp và phạm vi

Chỉ SELF đã được chuẩn bị đúng5dòng prefix/reference rồi STOPWRITE trước rootfreeze7. Trong actualrun không sửa source/test/config/runtime, không seek/force/seed, không lặp run. QA ghi artifact30 trong đúng lease. Main Documents/game không được ghi.

## Lệnh thực tế duy nhất

```text
node node_modules/@playwright/test/cli.js test cs6-route\.spec\.ts$ --config=playwright.cam02-local.config.ts --workers=1 --retries=0 --output=docs/qa/ma-giau-lac/cs6-repair/30-playwright-results
```

Chrome localhost5197; 1test/1worker/retries0/timeout480000ms/cap1. PlaywrightPID28912, wrapperPID13976; bắt đầu2026-12-01T16:35:57.711Z, kết thúc2026-12-01T16:40:14.359Z. Raw log và exit được wrapper ghi thực tế.

## Hành vi và bằng chứng

Route phím/chuột thật kiếm paper-map, ba manh mối well→communal-yard→pond, checkpoint pond và seenCS1–CS6. ABC chụp trong actual cinematic camera, khôngseek: A7361–7369/B7555–7563/C7808–7816; Cfit t=0.31786955895027474, error=2.9110293291727306e-16. Phim kết thúc tự nhiên, playercamera/pose/save assertions qua.

F thật tắt→Escape Pause→click replayCS6 đãkiếm; A-off cùngA2, sau2nativeframes/34.0ms, torchfalse/effectivefalse/intensity0. SpaceSkip→paused, focusResume/pointerunlock/pose/save giữ; W lúcpaused khôngdi chuyển. ExplicitResume→canvas focus/playing, Wdi chuyển0.690m. runtimeFaults[]. Không suy ra offlinepackaged từ localhost.

## Source và artifact guard

Freeze7 `4f292af01df54483030f07848acf5071098b3edbb11f5b258586bef01162576a`, trước/sau/fresh71refs49sources match[], SELF `f5a30f3b4228d9d5823ed0c87965180063de3a53802227a75d2ee2dd69de2c42`. 89artifactcũ19/21/23/27 giữ nguyênpathset/hash[]. PNGhash khớp30-captures.json. Chi tiết ở30-handoff-result.json.

## Hình ảnh và giới hạn

Đã mở đủ4PNG gốc và tựreview: grip rõ hơn, pawl vẫn là vệt nhỏ lẫn cụm tối ở cảF-on/F-off, chưađọc riêng quan hệkhóa/cầu. P1vẫnmở. Bpartial/Cpost vàfallback/state/replayculling/weakbeam/wholeCS6/Gate vẫnmở. Xem30-image-review.md. KhôngảnhClaude, khôngrerun hay tựtănghex/đèn.

## Bàn giao

Raw30-playwright.log/exit, runstart/spawned/end,30-route-result,trace,captures,guardbefore/after,4PNG vàreport/hashmanifest đãlưu. Root nhậnđểreview/điềuphốiPREtiếp; khôngcoiPasshànhvi làvisualPass. QA05 STOPWRITE source/test/config/report sau bàn giao; khôngcommit/merge/release.

# QA05 — CLOSEUP02 / Freeze13 — BLOCKED ở Native10

**Kết quả thực:0PASS /1FAIL /9NOT-RUN, actualNodeExit1. Một suite mới trênFreeze13, retries0/max-failures1. STOPRUN / STOPWRITE. O/I chưa bắtđầu,0PNG, chưa tạo hoặc chạy interactivecaptureharness.**

## Lỗi đầu và giới hạn kết luận

Test đầu `doors.spec.ts:4:1 — opens and closes the village gate with E and teaches Q peek when the door is targeted` bị auto faultfixture đánhtrượt tại `test-support.ts:33`:

```text
requestfailed: http://127.0.0.1:5174/ma-giau-lac-icon.svg net::ERR_ABORTED
```

Stdout không báo assertion gameplay/cửa khác thấtbại. Điều đó không làm test thànhPASS: toàn test vẫnFAIL vì resource/networkfault. Không biết nguyênnhân sâu củaabort; không tựgán iconmissing/serverdead/B06regression/harmlessrace. Giữ faultassertions, khôngwhitelist, sửa source/config/harness, probeHTTPicon, restartserver hoặc rerun.

Runner in `Testing stopped early after1maximumallowedfailure`, `1failed`, `9didnotrun`, kèm note `1errorwasnotapartofanytest`. `.last-run.json` liệt kê10IDs dưới failedTests khi suite bịdừng; không đọc nhầm thành10tests đãchạyvàfail. Authoritative executedcounts theo stdout là1failed/9NOT-RUN,khôngskipped.

Error-context.md có semanticDOMsnapshot HUDplaying, không PNG/gameplayvisualevidence. Phần Instructions do Playwright sinh trong file này chỉ là artifact, không được dùng làmquyền tựsửacode.

## Lệnh và thời gian thực

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config=/tmp/mgl-isolated-qa.config.ts --workers=1 --retries=0 --max-failures=1 --output=/tmp/mgl-house-feedback-closeup02/native10
```

Cwd `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. UTC **2026-12-03T04:49:42.064483+00:00 → 2026-12-03T04:49:53.275863+00:00**, wall **11.225892667s**. InstalledChrome158.0.8127.89/channelchrome/headless,1worker/retries0; configSHA9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9 giữ45s/expect10s/base5174/assertions. Legacy screenshotskip1/configoff, không PNG/trace/video. Stderr cóNodeNO_COLOR/FORCE_COLORwarning, không phải nguyênnhân browserfault. Runner đã kếtthúc; không closeupbrowser/controller/WAITsession nào tiếp tục.

## Approval và source binding

Đã đọc actual technicalPREPASS CLI0 tại coordination/visual-review/mgl-house-feedback-closeup02/01-method-v1-pre-review.md (SHAe7baa7e4a660ea70151e47d0d7ca3aac3714dcceb60ba89fff4bc9f1ca8bdc64), đúngproposal40af9738ab17ddaade789a6d75fbe5b2e440b7aacd107f5c4ee140d967f06a96; note02SHA1344dea04004f2edb3ad8c031ddbf2521d52fd0c2ac77cc884e483b4b9488dd0 vàRootbindingSHA18f2c7acaab29b7c5b59ae270ffb6c358681e7d13b014dc636f5d62d9ec22737 trước chạy.

Freeze13manifestSHA **90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381**, authoritySHA **6b2a1ab30b29fd5bdc7fe930e3e0022cbf8a89699fae8f73fba25bc400129d0c**, statusSOURCE_FREEZE_13_ACTIVE_HOUSE_CLOSEUP02/permittedWrites[]. **54/54metadata SHA256/size/mtime_ns +inventory41** khớp trước/sauNative10 vàcuốicopy. Chỉ2audio/openingfiles đãđổi soFreeze12;52protectedpaths byteexact đượcguard; không dùng PASS12 làmcurrentPASS. Khôngsource/test/config/deps/assetwrite hoặcghi originalDocumentsroot.

Health5/5HTTP200 trước Native10 gồmroot/main/UI/CSS/@vite/client, rootmainmarkersđủ; fullheaders/hash/time lưu raw. Faviconkhông nằmtrong5healthchecksđó, không giảđãkiểmHTTPfavicon.

## Read-only favicon observation saufailure

index.html thamchiếu `./ma-giau-lac-icon.svg`. File canonical public/ma-giau-lac-icon.svg tồn tại, regularfile khôngsymlink,454bytes, SHA **6122d56ae2cf75218c90ad8c497f559588262b602d4503a9a314ae803d9bc64d**, mtime_ns 1796032192807596631. Chỉ đọc filesystem, chưa HTTPrequest lại hoặcbrowserprobe. File **không nằmtrong54frozenmetadata**, vìvậy guard54sạch không chứngminh iconđãđượctrack trước/sau; metadata hiện tại đượclưuriêng, không suy rằng nó đãđổi hoặc gâyabort.

Root cần phânloại/xửlý requestabort và cânnhắc bindasset trước lượt đượcgiao mới.05 không hạfaultcriteria hoặc tựrecovery.

## Phần chưa chạy

Ooutside vàIinside **NOT-STARTED**,0PNG/0preview/0WAIT_REVIEW/0adjustments. Chưa tạo captureharness nên không có captureharnessSHA hoặc managedstdinworker; chỉ6Native10inputs/hash vàconfig unchanged tại native-input-hashes.json. Các300/600/WAIT60/native90budgets chưa được thựcthi; không gán PASS cho chưa chạy. Housejunction/readability tiếp tụcOPEN từHouse01; khôngentry/Fpair/visual/Gate/intro/media/voice/Windows/nativeGPUclaim mới.

## Evidence và formalSTOP

attempt-01 giữ nativecommand/exit/stdout/stderr/UTC/wall, healthheaders/hash,Nativebefore/afterguard,Playwright.last-run/error-context,authorizeddelta,approval/binding/config/source snapshots. copy-readback.json đối chiếu source/copySHA;artifact-hashes.json indexsize/hash;final-guard.json54/41sạch. Rootđược báo firstfailure ngay sau đọckếtquả, trước hoànthiệnreport.

**BLOCKED_NATIVE10 / CLOSEUP_NOT_STARTED / STOPRUN / STOPWRITE.** Khôngrerun,khôngwhitelist/route/sourcefix hoặc chụp thêm. Root đọc raw và quyếtđịnh recovery riêng theo scope; khônghỏi userroutine.

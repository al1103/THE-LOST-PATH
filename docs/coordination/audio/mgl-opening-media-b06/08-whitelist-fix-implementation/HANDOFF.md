# B06-R08-01 — Bàn giao sửa whitelist timeline

**06 READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN.** Fix tuân thủ V1§3 theo07-whitelist-fix-dispatch và review08; không thay API/design. Chưa tự đóng finding thay08, chưa Gate hoặc audio/VO acceptance.

Ngày thực thi: **03/12/2026**; canonical `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, không ghi Documents gốc.

## 1. Scope và sửa đổi

Đã đọc đầy đủ dispatch SHA68962251… và review08 B06-R08-01, đọc lại LEASES/authority8960434b… cùng cảhai target ngay trước ghi. BaselineFreeze12SHA2bd5cf47… được kiểm54metadata/inventory41 trước testwrite.

Chỉ sửa:

- `audio/opening.ts`: copyTimeline dựng rõ ba cue `{id,startSeconds,endSeconds}` và child `{startSeconds,endSeconds}`. Khôngspreadcue/child. Một helper được dùng ở cảprivate bundle canonicalization và publicgetTimeline nên không còn mangextra scalar/nested/alias ra ngoài.
- `audio/opening.test.ts`: thêm2regressiontest với extraScalar+extraNested trên **cả3cue vàchild**, exactroot/cue/childallowedkeys; sửa allowed/scalar/nested/added fields trênreturnedtimeline không đổi rawbundle hoặcgetTimeline lần sau. Giữ toàn bộ82testsopening trướcđó nguyên văn.

Runtime ngoài đúngreplacement copyTimeline bằngFreeze12 từngbyte khi inverse replacement ởbộnhớ; không đổi graph/clock/timer/cap/bridge/DSP/dispose hoặcfiveAPI. Productionbundle vẫnnull; index/audio.test/contracts/main/UI/world/assets nguyên.

## 2. RED trước sửa runtime và GREEN sau sửa

| Stage và lệnh thực tế | Kết quả |
| --- | --- |
|01-red: `npm test -- src/ma-giau-lac/audio/opening.test.ts -t 'whitelists exact cue|isolates returned timeline mutations'`|**Exit1,2FAIL/82SKIP**;04:35:38.250→04:35:39.078UTC. Runtime copyTimeline chưa sửa.|
|02-regression-green: cùng2targettests trênruntimewhitelist|**Exit0,2PASS/82SKIP**;04:36:45.255→04:36:45.989UTC.|
|03-audio-focused: `npm test -- src/ma-giau-lac/audio/opening.test.ts src/ma-giau-lac/audio/audio.test.ts`|**Exit0,141/141,2files**;84opening+57audio(55legacycũ+2guards).|
|04-typecheck: `npm run typecheck`|**Exit0**,04:36:46.819→04:36:47.258UTC.|
|05-full-tests: `npm test`|**Exit0,730/730,18files**,04:36:47.289→04:36:58.525UTC.|
|06-ui: `node src/ma-giau-lac/ui/check-ui.mjs`|**Exit0**,staticcontract.|
|07-diff: `git diff --check`|**Exit0**.|

RawRED stdout/stderr/result được giữ đầy đủ: test1 phát hiệnextra keys; test2 chứng minh nestedmutation làmđổi rawfixture. Vì test2 soJSONfullbundle inra4base64WAV rất dài, bảnfinal giữ nguyên phépsofullbundle bằng SHA256(JSON), đểloggọn; không xóafailure, không hạassertion hoặc chỉ sửaexpectedtheolỗiruntime. Các2tests vẫn chứng minh exactwhitelist vàmutationisolation.

Không lỗi bất ngờ ởGREEN/full/typecheck/UI/diff. Không rerun completedstage để lấy result. Toàn bộ command/cwd/start/end/wall/exit và rawlogs lưu theo từngstage.

## 3. Guard và readback cuối

**52/52 unrelated SHA256+mtime_ns+size không đổi**,54metadata total, inventory **41 giữ nguyên**,0added/removed. Đã đọc lại patch/diff/actualsource và source timestamps sau tác vụ>2phút. Hai target mtime trước finalfulltest bắtđầu; khôngsourcewrite saufullchecks.

`preservation-proof.json`: runtime changechỉcopyTimeline replacement; inverse bằngbaselinebyteexact; oldopeningtests được giữ dạngprefixnguyênbyte, chỉappend2tests; whitespace haiownedfiles sạch. `final/` làsnapshotđọclạichínhsource, `whitelist-fix.patch` chỉhai target, before/redfixture/redruntime snapshots và gitdiff/status đượcgiữ. Freshconsumerinventory logchỉđọctoànsrcnamespace/tests.

Không browser/capture/build/inference/voicegeneration/assetpromotion/dependencywrite hoặc sửa productionpath khác. Unitfixtures không phải audition/nativeWebAudio/realvoice. Productionbundle null, C02/main chưa activation; nợvoice/child/literal/âmcuối/mix/Windowsfile/visual/Gates giữ nguyên. ẢnhFreeze12 không tựbindsource saufix.

**06 formal STOPWRITE / STOPRUN.** Root reviewsource/hash, tựbuild/freeze13 rồi08 kiểmclosure B06-R08-01.06 không tựgánfinding CLOSED hoặcmedia-ready.

## Final SHA256

- `src/ma-giau-lac/audio/opening.ts`: `6838f094921af8f92f229f1cca0079836748e487f8f44f06e2ec5b4c6489fb7c`
- `src/ma-giau-lac/audio/opening.test.ts`: `e0c114e6e21155ec971e90c3ac344370a390da8175fdf29a1a81a11e697a9dce`
- `final-manifest.json`: `db9b2b21e0fad0a934bd96c3943bbdca70b6b896681babeeedbded816dffa8ab`
- `whitelist-fix.patch`: `cb1cc246d8b486c9a9fb67b9dd8369c2049d9afc780f598f4060cdbcfbe178c3`

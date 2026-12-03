# P02V2 — Chốt sau PRE, giữ đúng main thực tế

00 · 2026-12-03T05:10:18.204705+00:00

Actual Claude CLI0/88,575s,2026-12-03T05:04:26.968720→05:05:55.544020UTC, PASS proposal4d7e3575800855d3a5700381d3db303c81dbfce1c4835a12a21d3608ad55a1cb với bổ sung một acceptance case cùngscope.00 đọc toànreview. ResultSHAf5305395d168370c8027b41c4ff06db095022f211f3177106a9f3c378b797bc5/reviewSHAe0ef40e304eff75ea7236f8c9fdca7efc7bf91d78bbf13816d91c814b30ed3d2. V1ef813463… chỉRoot yêu cầu revision, không từngClaudeBLOCKED.

## Primarysource sửa nhận xét sai của reviewer

Main đang có guard thật, không phải `.catch` vôđiềukiện:

```ts
const result = canvas.requestPointerLock();
if (result) void result.catch(() => {});
```

Do đó `void` KHÔNG gây TypeError để outercatch nuốt như reviewer suy.00 freshhash main e4343dbd… và đọc chínhpattern trên;singlecalleechange vẫn bfd4cf677dbc9f952535fea8a3d41e04a35f0fa6a361f32589aa9edfd5895189. Không sửa main thành unguarded `.catch`, không tạo unitoracle dựa lỗi giả. Mọibyte ngoài callee giữ nguyên, khôngwindow/network/film/statechange.

## Bổ sung acceptance đúng phạm vi đãPASS

Một nhóm main-like test dùng literal ACTUALpattern sau thaycallee: `try { const result = player.requestPointerLock(); if (result) void result.catch(() => {}); } catch { outerCaught++; }`. Kiểm (a) currentnativePromise trả exactidentity/caller noopcatch+internalownedhandler khôngunhandled rejection, (b) nativevoid+eventerror, (c) nativethrow, (d) unsupportedmethod. Cácnhánhsyncđãđượcownedentrycatch thìouterCaught=0;voidskipcatchthật,khôngexpectTypeError. Mỗiinvocationtốiđa1nativecall (unsupported0);denial/syncfailure dẫn tới fallbackpublicmousebehaviorđúng,sau2moves/quayđúngdelta,khôngyêucầuclickcanvaslần2. Không đọcprivatefallback hoặc đếm sốgánbooleanđểmirrorimplementation;dùng publicoutcomes/callcount vàtimer/listenerchecks. Existingold3tests giữ.

Requestidentity chọn mộtrecord/tokenobject riêng chomỗicall gắnepoch/attachmentidentity trước nativecall;không dựaPromiseidentityđểquynguồneventvoid. Audit/handoff mô tả matchingpredicate rõ. PendingPromise thật khônghardcancel;nativevoiderror vàstaleactualgrant debt giữ nguyên.

Test repeateddisposer phải theo chronologythật:attachA→attachB(retireA)→Bheldkey/queuedlook→gọidisposeA lầnnữa→Binputvẫnđượcxửlý→disposeB;không chỉcôlậpmock. Matchingactiveowner/epoch phải kiểm trướcclear/mutation;mainfreshStartdenialgiữusable.

## Trình tự lease/QA

AllproductionSOURCEFREEZE13 vàQA05networkdiagnosticđãGO cònhiệulực. P02PASS khôngcho02 sửa sourcehoặcchạycompiler/tests trongcửasổQA.02 được tự chuẩn bị candidate/patch/tmp sauđọcnote này,khôngCPUQA/browser;Root cấp exact3pathlimitedthaw+fullbaseline sau05formalSTOP,khônghỏiuserxácnhận. Sauthawphảiđọcsourcefresh,legitimateoldAPIREDtrướcsourcefix,fullchecks giữrawfailures rồiSTOP. Nếuprotectedmain/playerdriftngoàiđượcủyquyền,STOPkhôngghiđè.

Sau ownerhandoff00build/freeze+05nativeQAriêng;khôngdùngunit/passcallee đểđóng rawbrowserprovenance/C02/VO/camera/P1/visualGate. Publicentry mới chỉownedpointerrequest,khôngphimactivation.

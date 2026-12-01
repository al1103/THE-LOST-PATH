# CAM02-CS6-HARNESS-RESUME-01 — PRE23

## Đúng phần cần duyệt

Chỉ sửa chỗ quan sát UI sau nút Tiếp tục trong test05 cs6-route.spec.ts, giữ game/runtime/camera21 nguyên. PRE21run duy nhất đãdừng Exit1 ở229.091s, trướcCS6 sauđủmap/well/yard/pond +seen1–5. Source49/ref71/selfhash khôngđổi, runtimefaults[]. control() đọcDOM-derivedphase=paused ngay sau Playwrightbutton.click, failureprobe kếtiếp nativeframe7586 đãplaying/moviefalse/lockedfalse. Khôngchạylại dướicap21.

Rootđối chiếumain.ts455 onResume synchronousstate.phase=playing, cònUI data-phase đượcsnapshotframecậpnhật; profileRead.phase lấy document.querySelector('[data-phase]') attribute chứkhôngnội state. Đây là observer chụpUItrướckhungmới, khôngbằngchứngresumegamefailed. GiữnguyênExit1/artifacts21, khônggọilàPASS.

## Đúng patch05, khôngproductfix

Sau duy nhất đoạn Pause/Resume chứngminhhunt-ended, ngaySAU await page.getByRole('button',{name:'Tiếp tục chơi',exact:true}).click() vàTRƯỚC await control(), thêm:

`await expect(page.locator('[data-phase]').first()).toHaveAttribute('data-phase', 'playing', { timeout: 2000 });`

Đâylàassertpollbounded2s bằngđồnghồthật, đợichínhDOMnode màprofileđọc; khôngforcephase, khônggọicallbackgame hoặcinputthêm. Giữ nguyên control() strictphaseassert, atomicmovieloop/UUID/assertcapturessavepose, literalA/B1e-4m/Cnonzerodelta, runtimefault/sourceguards. Nếuphasekhôngđạt trong2s, failnguyêngiátrị/latesttrace, khôngbỏassert/menu/dead hoặc kéođàithờigian. Khôngsửa test-support/main/UI hoặcnhánhinputkhác. Tuyếnwaypoint/keyboardmouseE/F/skip/relock giữ; chỗchờlàonlyobserverbehaviorchange.

05đọclạitesthashf185a902c7bf6ccb8140c54218e567a1d6a9ce570fe5561cbbbcb94d1ac15fb5 ngaytrướcwrite; sửa cácartifactprefix21→23 trongtest vàREFERENCE sang docs/coordination/narrative-campaign/mgl-cam-02/24-freeze5-before-manifest.json. Khôngghiđèartifacts19/21 hoặcgiữtênsai. Freeze5 vẫn71paths/49source/SELF, root tạosau05testREADY/STOPWRITE, so03runtimehash4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d/49sources khôngđổi. Nội dungtestbefore/hash/diff lưuQA23, syntaxcheckfreshchochangedtest; khôngtạoframework/tựdời source.

## Actualrun mới và acceptance

SauClaudePASS23+ledger+05READY/rootfreeze5,05chạy đúng1newrun Chrome5197/directNodePlaywright/1worker/retries0/timeout480000ms. Đây làfreshrun đượcphêduyệtchoharnessrevision mới, khôngrun2dướicap21. GiữactualearnedStartNewmap→well→yard→pond→CS6, game tựsave/seen; khôngseed/inject/teleport/đổiAI/time/collision/torch/player. CapturesactualABC/composer/nativeframes vàhashbeforeafter, root/05mởảnh khônggửiClaude. NếuFAIL giữexit/guard/ảnh/factsdừng, khôngtựretry. Nếuđạt cũngkhôngwholeCS6/Gate vì C/state/fallback/lowlight/replaycullingvẫnopen.

Khôngchạy lại318unit/48targeted/typecheck/build/07parity36vìruntime21đãSTOPWRITE/guardgiữ; bằngchứngđóvẫngắnđúngsource. Khôngsourcewrite/gameplayfixhayhạacceptancevisual. Owner03/07/reviewerđãxongstagekhônggọilạichođủlog. Review23chỉobserverwait+freshfreeze/run; nếucầnsửađiềukiệnruntimephảivềPREownerđúnglease.

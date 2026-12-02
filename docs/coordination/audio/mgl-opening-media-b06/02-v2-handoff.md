# 06 — Handoff B06 v2, proposal-only

**STOPWRITE / STOPRUN. Chưa Claude PASS v2, chưa được cấp code.** Đã đọc toàn bộ review v1 actual OVERALL BLOCKED và result CLI0; giữ A02 PASS riêng đúng phạm vi. V1 được giữ nguyên SHA e3bf8cdc…; không sửa source/test/asset/ledger hoặc chạy compiler/inference/browser trong Freeze11.

Addendum: `/tmp/mgl-opening-media-b06-v2-clarifications.md`  
SHA256: `16cd7b410910e3398f574c0c81242ee95577758c2b50d734f76bc538d3134a21`

Nội dung đã làm rõ:

1. Giữ cap đúng **14 regular + 1 map + 1 toggle =16 legacy oneshots; cộng3 bed =19**. Trích actual index337–343 và tests450–463/477–478 chứng minh reserved branches. Opening exclusive4+3=7; không đổi thành17/21 hoặc cộng chồng hai mode. Đây là phản bác một nhận xét sai bằng source, không tự bỏ qua OVERALL BLOCKED.
2. Tách clock bằng tên/API/đơn vị: `performance.now()`/milliseconds cho gesture/deadline/age/gaps; `context.currentTime`/seconds cho epoch/scheduling/mediaelapsed. Có pseudocode và case hai origin độc lập.
3. Cancel active media **trước** `paused===value` early-return vốn đã được V1§7 yêu cầu. Bổ sung pseudocode và dedicated test dùng internal worker mock: cachedpaused=true nhưng workeractive; thêm real-worker cancellation test, không tạo publicdebugsetter hoặc giả case đó là valid publicsequence.
4. Native promises có thể treo mãi, không hứa hard-cancel/settlement5s. Public logical result settle độc lập; native slot1 vẫn bận tới khi thật sự settle. Busy immediateunavailable/0work/noqueue. C02 fallbackpaused+visibleResume, không giữ input hoặc autoloop; một retry pipeline mới chỉ accept từ freshgesture sau slotfree, gesture khi cònbusy chỉ trảunavailable, không được queue lại. Có thôngbáo/recovery/cases bắt buộc; C02 integration implementation debt vẫn OPEN.
5. Theo ghi chú00, lead50ms/gain0 chỉ bảo vệ rollback local trước mởgain, không atomic hard-real-time với corecommit/GC/tabstall. C02 phải kiểm desiredgeneration trước/sauarm, commit cùngturn khôngawait và cancel+paused nếu reject/exception. Không hứa xóa hồi tố phầnâm có thể phát sau gainopen; không nới duration/deadline hoặc thêm framework.

Giữ production bundle **null**, B0/B1 chưa audition/selection/promotion; sáu cue IDs/bed/DSP/pausegraph không đổi. Chưa actual VO readiness, captioneventready, mainactivation hoặc Gate.

Readback: `/tmp/mgl-opening-media-b06-v2-readback.json`  
SHA256: `1ce3b407aa43a52ba8ded488e57ac6da661e759b77c51148499b7b4fe4faa9f3`

Guard lúc06:51:19UTC ngày02/12/2026: Freeze11 manifest d78474cd…; **51 SHA+mtime_ns+size khớp, inventory38 giữ,0sourcewrite**. Proposal/readback script Exit0 là kiểm tra tệp/guard, không phải test/compiler PASS. Không replay nativeQA hoặc stage đã hoàn tất.

Root đọc v2 rồi gửi **v1+v2 và primary excerpts** để Claude xét lại B06 đúng phiên bản. A02 giữ nguyên, không tự coi nó là quyền code trong freeze. **06 formal STOP proposal; không tự gọi Claude hoặc bắt đầu implementation.**

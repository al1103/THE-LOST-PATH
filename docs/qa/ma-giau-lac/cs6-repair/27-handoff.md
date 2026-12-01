# Bàn giao QA05 recovery — PRE27 / SOURCE FREEZE6

## Kết quả

**Hành vi kiểm thử: PASS — Exit 0, 1 passed (4.3m), route-result PASS, 255842 ms. Hình ảnh mục tiêu A: NEEDS_VISUAL_FIX — P1 pawl còn khó đọc.** Không ký toàn CS6, fallback/state/B/C hay Gate.

Run 27 duy nhất được root phê duyệt đã chạy tự động từ trước. Agent recovery chỉ tiếp quản đọc process/artifact sau khi agent cũ hết session turn; không có game failure được suy từ lỗi phiên agent, không khởi chạy lại test, không điều khiển browser, không sửa runtime/test/config. Native Playwright PID 25220 đã kết thúc và wrapper ghi `27-playwright-exit.txt` = `0` cùng log/result thật. Không ghi trong MAIN.

## Lệnh thực tế của run đã tồn tại

```text
node node_modules/@playwright/test/cli.js test cs6-route\.spec\.ts$ --config=playwright.cam02-local.config.ts --workers=1 --retries=0 --output=docs/qa/ma-giau-lac/cs6-repair/27-playwright-results
```

Chrome localhost 5197, 1 test, 1 worker, retries 0, timeout 480000 ms. Không lặp các stage full unit/type/UI/build của 03 hoặc framing/parity trước. Những stage đó không phải lệnh do recovery chạy và không được dùng thay ảnh.

## Bằng chứng hành vi

- Route phím/chuột thật: Start New → paper-map → well → communal-yard → pond; đã kiếm CS1–CS6, checkpoint pond, đủ 3 story clue + paper-map.
- ABC được chụp khi actual cinematic camera/render hiện hành, không seek. Native frames: A 7692–7700; B 7886–7894; C 8158–8166. A2/B1 giữ nguyên; C fit t≈0.31784/error≈9.37e-16.
- Phim kết thúc tự nhiên: gameplay camera trở về player; x/z và quaternion player giữ nguyên; delta y -0.0010870669 m nằm trong eye-bob settle ≤0.01 m. Assert earned save không đổi qua phim đã qua.
- Sau phim: actual F tắt, Escape Pause, click UI replay CS6 đã kiếm. A-off cùng A2, sau 3 native frames, 40.7 ms, torch visible/effectiveVisible false/intensity0. Lamp cùng UUID/range6/pose/color/decay, các capture intensity 8.4275973–9.5763804 trong bound [8.33,9.67].
- Space Skip → paused, focus nút Tiếp tục chơi, pointer unlocked/player camera restored. Pose trước/sau Skip và khi giữ W lúc paused delta [0,0,0]; save baseline Pause không đổi. Click Resume thật → canvas focus/playing, W di chuyển z -14.60→-15.27 (≈0.67m).
- `runtimeFaults: []`; actual test bắt pageerror/console.error/requestfailed/request ngoài localhost. Không suy ra chứng nhận offline đóng gói từ test localhost này.

## Source và artifact guard

- Freeze6 SHA256 `0043f0dbd1dd5222b52b9a570459790a6749b86c2dffe1d4cf940f4d680c95cb`; 71 references / 49 source; before, after và đọc hash tươi tất cả reference không đổi: `[]`.
- SELF `d0a12c51a0e27c246d44526e8f83e81bbbbea7d4ac596cef7e18991d535c9bce`; camera `4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d`; 06 `ab96906bc504053887613a6d62649478a924980a2c85c986a18ab48ac535d218`; world test `477e6bdc759f78fecde8e8e8cbec1901997c50828bc4cbaf41494d13ee209809`.
- 68 artifact cũ 19/21/23 theo `27-previous-artifact-manifest.json`: hash changes `[]`. Không ghi đè.
- Các hash PNG khớp `27-captures.json`; chi tiết frame/camera/lamp/torch ở `27-handoff-result.json`. Mở xem thật cả bốn PNG, không chỉnh ảnh hay gửi Claude.

## Hình ảnh và việc còn mở

Xem `27-image-review.md`. A có cải thiện một số mặt grip/cầu, nhưng pawl vẫn chìm vào cơ cấu/nền tối; **P1 QA27-A-01 OPEN**. B trụ/jamb che một phần, C cột che lối vẫn mở. Chưa thấy leak rõ hay vật ngoài chủ đích bừng sáng trong bốn góc, nhưng không chứng minh toàn vùng không leak. Giữ ink/cel/sepia→black/chiaroscuro trong ảnh, không dùng nhận xét này để nâng whole-scene/Gate.

## Artifact

- `27-playwright.log`, `27-playwright-exit.txt`, `27-route-result.json`, `27-trace.json`, `27-captures.json`, `27-guard-before.json`, `27-guard-after.json`.
- `27-cs6-current-a.png`, `27-cs6-current-b.png`, `27-cs6-current-c.png`, `27-cs6-a-off.png`.
- `27-handoff-result.json`, `27-image-review.md`, `27-artifact-manifest.json`.

QA05 recovery chỉ ghi bốn report được giao bằng exclusive-create sau khi job/artifact ổn định. **STOPWRITE** runtime/test/config và QA report sau bàn giao. Không commit/merge/release/rerun; root điều phối owner/PRE tiếp nếu cần sửa A.

# MA GIẤU — LẠC · Bảng Trạng thái Điều phối (`0.1.0`)

## 1. Tổng quan Hệ thống

- **Sản phẩm:** **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`)
- **Kiến trúc đội ngũ:** `00` Chief + 5 Lead nòng cốt (`01`–`05`) + 3 Chuyên gia kiểm soát mới (`06` Offline Audio, `07` Spatial & Fairness Auditor, `08` Independent Milestone Gate Reviewer) + bộ subagent `.claude/agents/mgl-*.md`.
- **Tài liệu nền tảng:** Đã chuẩn hóa sạch tại `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY-GATES.md`, `docs/agents/00..08.md` và `docs/coordination/HANDOFF-TEMPLATE.md`.

## 2. Bằng chứng đã kiểm chứng ở worktree cách ly

Nguồn duy nhất của đội phiên này: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, server riêng `127.0.0.1:5174`. Không gán kết quả cho thư mục chính đang có writer ngoài phiên. Bảng ghi đúng từng baseline đã kết thúc; không tự gán checks cũ sang nguồn mới. Hiện Freeze11 giữ toàn bộ mã nguồn ổn định cho QA game thật.

| Phạm vi đã kết thúc | Kết quả thực tế | Bằng chứng |
| --- | --- | --- |
| CAM03B dữ liệu save/progress, Freeze6 | Owner240 tests;08 độc lập22.578+104 ca, zero hooks; DATA-B1-01 CLOSED | `docs/reviews/ma-giau-lac/milestone-cam-03b-review.md` |
| AudioA pilot, index42ca085c… |55audio/290full tests,typecheck/UI/diff Exit0 | `audio/mgl-audio-01/05-pilot-implementation/` |
| PCM native của AudioPilot, Freeze8 |6recipes44,1/48kHz;bedsteady≈−35,5dBFS;worstsample−6,18dBFS;pause/mute/volume0 windows0;0nonfinite/pageerror | `/tmp/mgl-audio01-pilot-pcm/`, source manifest8 |
| Independent4×32tap reconstructed peak | Exit0;worst≈−6,18dBFS;ước lượng, không meterITU hoặc audition | `/tmp/mgl-audio01-pilot-pcm/fir-reduction-results.json` |
| Native gameplay regression trên AudioPilot42ca |10PASS/0FAIL/0SKIP,Exit0,đúng1lượt26,073s;44metadata/inventory31 giữ | `docs/qa/ma-giau-lac/mgl-audio01-pilot-native-report.md` |
| A02 text/UI optional types | Chỉcontracts8e00d8ee…;typecheck/290tests/UI/diff0;43unrelatedmetadata giữ | `narrative-campaign/mgl-cs-data-01/05-types-a02-handoff/` |
| B01 pure text producer |119producer tests;final409/409(14files)/typecheck/UI/diff0;44baseline giữ,2newfiles/inventory33 | `narrative-campaign/mgl-cs-data-01/06-producer-b01-handoff/` |
| B02 opening controller thuần |127 ca tập trung;545/545 toàn dự án, typecheck/UI/diff Exit0; chưa nối main | `narrative-campaign/mgl-opening-runtime-01/03-core-b02-implementation/` |
| Door A02/D03 chuẩn bị cửa |57 ca mới;602/602 toàn dự án, typecheck/UI/diff Exit0; caller main chưa nối | `narrative-campaign/mgl-opening-doors-prepare-01/06-d03-implementation/` |
| UI component QA02 run02 |58/58 PASS,0FAIL/0NOT-RUN,Node0;58 HTTP200/HMR,0fault; hai lần lỗi hạ tầng trước giữ nguyên | `../qa/ma-giau-lac/mgl-opening-ui-component-qa02/attempt-02/report.md` |
| Renderer factory + main sử dụng |42 ca mocked;644/644 toàn dự án, typecheck/UI/diff Exit0;00 chạy độc lập toàn bộ và build Exit0 | `narrative-campaign/mgl-opening-render-pipeline-01/03-implementation/` |
| VoiceB1 thử nghiệm |4 inference/9WAV,Exit0;chưa audition, chưa đưa vào game | `audio/mgl-opening-voice-b1/03-candidate-handoff/` |

B01 initial test typecheck Exit1/TS2367 được giữ; sửa assertion sangObject.is, finaltypecheck/fulltestsExit0. Historical attempt3(8/2) vàattempt4(10/0) giữ nguyên. Native10 mới không là opening/camera/voice/spatial/fullcampaign/Windowsfile:// hoặc visual/GatePASS.

**Audio contrast vẫn OPEN:** QA05 phân tích40near+4control từPCMpilot;32cặp cùngvariant cải thiện, nhưnginteract reach/default vàtoggle còn thấp theoincrementalD/B proxy. C−B gồmcompressor modulation, khôngisolatedstem; chưanghethật/naturalness/spatial/fileacceptance. Không tănggain tiếp hoặc hạchuẩn để lấyPASS.

## 3. Công việc đang thực hiện

1. **QA game thật sau khi tách renderer đã hoàn tất:** Native10 đạt10/10,NodeExit0; sáu PNG native và public smoke Exit0/0fault.05,00 và07 đã tự mở đủ sáu ảnh.01/02/04/05 PASS_OBSERVED_VIEW,03/06 UNVERIFIED vì thiếu subject. Không wholeVIS/Gate PASS. Report05 SHA24409351…, Root image review7a43fac4…, report07 b201e4b1….
2. **Limited thaw A02 media types:** QA đã formalSTOP, browser đóng.02 chỉ được append contracts.ts theo B06V2PASS; baselineFreeze11 là51 tệp metadata/inventory38. Sau handoff sạch mới chuyển năm audio paths cho06. Server5174 giữ cho QA tiếp; không browser khi nguồn đang sửa.
3. **Lỗi cảnh nhà vẫn mở:**07 đã định vị chuối, ụ rơm, cây bên phải, hốc đen và vải treo; chưa xác nhận vật nào là “cái buồng”. Cần ảnh ngoài nhiều góc và cặp F-off/F-on trong nhà. Sáu ảnh cổng/ngoài nhà sắp chụp không thay kiểm nội thất.
4. **B06 phát thoại mở đầu đã PRE PASS V2:** hai đồng hồ, cancel trước early-return, một native pipeline và public logical timeout/recovery đã rõ; reviewer đính chính cap16legacy+3bed=19.02 hợp đồng trước;06 đang chuẩn bị scratch implementation và chờ đúng lease/handoff trước ghi production. Bundle production ban đầu null, không giả voice-ready hoặc activation. C02 recovery integration debt vẫn mở.
5. **VoiceB0/B1:** đã tạo WAV thử nghiệm, B1 tách nhịp đếm bằng các khoảng lặng; tất cả còn `CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED`. Chưa được nghe để nghiệm thu giọng tự nhiên/giọng trẻ, chưa có asset production.
6. **C02 nối opening vào main:**02 chuẩn bị đề xuất tích hợp dựa trên controller/UI/mask/renderer/door đã bàn giao; hiện ưu tiên A02 hợp đồng để06 triển khai. Phụ thuộc B06 và media đủ chuẩn; không giả media-ready từ text hoặc nền âm thanh. Hiện Bắt đầu vẫn vào FPS trực tiếp, chưa có opening thực chạy.
7. **Các phần đã code không đồng nghĩa hành trình hoàn chỉnh:** producer, controller, UI/mask và door preparation đã có kiểm thử, nhưng cốt truyện nhiều màn, camera cutscene, thoại, nhánh chơi và nghiệm thu cuối còn phải ghép và kiểm thật.

**Gate2 chưa PASS.** P1 đèn pin/contact/visual vẫn mở; chưa full campaign hoặc Windows file:// Gate3/4. Chỉ dẫn AGENTS.md người dùng gửi lại ngày02/12/2026 yêu cầu chụp gameplay thật và agent tự xem khi sửa hiển thị; áp dụng cho các thay đổi thị giác tiếp theo, không gửi ảnh cho Claude. Không coi các báo cáo cũ cấm capture là quyền hạ tiêu chí mới.

Cập nhật UTC: 2026-12-02T07:04:28.475164+00:00

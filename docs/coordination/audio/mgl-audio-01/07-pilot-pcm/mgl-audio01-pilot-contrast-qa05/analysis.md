# MGL-AUDIO-01 — QA05 numerical contrast của AudioPilot42ca

Ngày2026-12-01 · Lead05 UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`. **Chỉ phân tích PCM có sẵn, không source execution/render/browser/tests/audition/Claude hoặc ghi repo.** Kết thúc ở `/tmp/mgl-audio01-pilot-contrast-qa05/`; STOP sau readback/hash. Báo cáo này không phải QA Gate, không thay kiểm nghe hoặc đóng contrast acceptance.

## 1. Kết luận cho Root

**Pilot tốt hơn về contrast số, nhưng khoảng trống còn rõ và chưa có contrast4–10dB PASS.** Trong32paired near cases có cùng variant, mọi active D/B proxy đều tăng; delta trải từ+2,52 tới+10,64dB vì thay đổi processing và active-bound theo threshold, không phải gain tuyến tính đo riêng. Tám interact44,1kHz đổi variant nên các delta đó bị confound, không gán cả chênh lệch cho pilot.

Nền steady volume1 giảm khoảng4,013dB:−31,489→−35,502dBFS ở44,1kHz và−31,470→−35,483 ở48kHz. Map/toggle near đa số cải thiện khoảng6dB so nền. Footstep controls tăng proxy từ+6,94/+7,10 lên+9,35/+9,39dB; đã khá gần cận trên tham chiếu, không có căn cứ tự tăng tiếp.

Tuy nhiên **interact reach2,2m/default volume.55 vẫn−8,38/−6,88dB**, strongest20ms cũng−2,31/−1,96dB. Default map còn các row+3,16/+3,30dB; toggle ở pha controls1s chỉ+1,57/+0,77dB dù hai pha near/default là+7,19…+7,76dB. Cải thiện chưa đồng nghĩa mọi phản hồi đều đạt hoặc người chơi chắc chắn nghe rõ. Không xếp P1 inaudibility từ số đo này, không chốt gain và không đề xuất thêm mức gain/bus/dynamics ngoài pilot đã được Root cho phép.

## 2. Nguồn và provenance

- PCM mới duy nhất: `/tmp/mgl-audio01-pilot-pcm/`, actual audio source SHA256 `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`, audio tests `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`.
- Root harness `/tmp/mgl-audio01-pilot-render.mjs` SHA256 `5864ea668da3ba3255d16d5b8d6639d68c8c29cf58056c03a4affdd857888e8b`; six completed recipes: mỗi rate có bed60s, controls8s, near23s. Run thực có sẵn Exit0,12,224303208s; QA05 không chạy lại.
- Bản copy nguyên trạng của reducer06: `reduce-existing-near.original.py`, SHA256 `e0b032fe11cb731145cd57314627d32060a325fae44c59500c5e5af583257c43`. Bản thích nghi `reduce-pilot-existing.py`, cùng patch khác biệt lưu tại `adaptation.patch`. Đã đọc cả near/control analyses cũ, không sửa chúng.
- Chỉ đọc raw stereo f32le mới và trace mới; không trừ bằng bed cũ hoặc WAV16bit. Baseline B mỗi rate lấy từ chính pilot bed60s cùng rate/time. Old JSON40near +8controls chỉ dùng so sánh kết quả, không chạy lại PCM/reducer cũ.
- `input-hashes.json` liệt kê24unique inputs (PCM12raw channels, trace/harness/results/scope/run result, old JSON/analysis/method/bed metadata); chúng giữ nguyên hash qua analysis/final guard.

## 3. Phương pháp giữ nguyên và những sửa bắt buộc

D=C−B là **phần thay đổi đầu ra**, bao gồm compressor/shaper modulation/cross-term; **không phải isolated cue stem**. Stereo RMS/peak đo cùng cửa sổ cho C, B và D. Active proxy là bounding từ sample đầu tới sample cuối có max hai tai|D|≥0,001 tuyệt đối (−60dBFS), giữ mọi khoảng nghỉ bên trong. Search window giữ nguyên sourceDuration+80ms như reducer06; không row nào active bị chạm biên cuối search window. Strongest20ms theo RMS(D), hop5ms và Hann spectral ratios chỉ diagnostic; không lấy window đẹp nhất để tuyên bố tiêu chí đạt.

Sửa chính xác trong bản copy: ROOTS/BEDS cùng output pilot mới; warm-up đọc stage **warmup:interact:origin tại0**; parse nhãn volume1/volume0.55 mới; metadata/harness path đúng bản mới; volume switch lấy cả `action:12` và `volume:0.55` phải cùng time. Giữ duration interact.12/map.38/toggle.055; controls footstep.14.

Volume switch thật là **12,001814059s ở44,1kHz /12,000000000s ở48kHz**. B được nhân envelope1→.55 tuyến tính trong đúng8ms từ trace, rồi.55; không lấy C(volume.55) trừ B(volume1). Pre-first-cue near residual cả hai rate bằng0; vùng yên sau ramp12,04…12,4s residual peak−177,70/−165,65dBFS, RMS khoảng−194,96/−194,32dBFS. Sai số này rất xa ngưỡng−60 và xác nhận baseline scale/alignment ở các vùng quan sát.

**Warm-up và variant:** cả hai recipe non-bed của cả hai rate đều gọi public interact(origin) tại0 trước render. Interact near missing/origin/1m/reach hiện đi theo **1/0/1/0 ở cả hai rates**, lặp lại ở volume.55. Old44,1 không warm-up nên0/1/0/1; old48 đã warm-up nên1/0/1/0. Dynamic-HRTF limitation vẫn mở: warm-up render thành công không chứng minh lần tạo panner đầu giữa actual gameplay/offline/live đã hết vấn đề. Không đưa warm-up này thành production fix.

## 4. Đủ40near cases — so sánh theo fixture/rate/volume

Đơn vịdB; cột active là D/B proxy, dấu âm nghĩa RMS phần thay đổi thấp hơn bed cùng span. `*` đánh dấu tám44,1kHz interact pairs đổi variant; các arrow đó chỉ là số liệu, không isolated gain effect. Mỗi row bảng chứa hai rate, tổng40measurements. JSON còn đầy đủ trace times/variants/active spans/C/B/peak/RMS/spectral diagnostics.

### Volume 1

| Cue / fixture | Old→pilot active D/B 44,1 kHz | Old→pilot active D/B 48 kHz | Pilot strongest20ms D/B 44,1 /48 |
| --- | ---: | ---: | ---: |
| interact / missing | -4.98→+2.58* | -3.16→+2.59 | +8.78 / +8.84 |
| map-found / missing | -4.19→+1.83 | -4.20→+1.79 | +5.39 / +4.38 |
| interact / origin | -7.05→-2.56* | -8.01→-2.03 | +6.82 / +7.70 |
| map-found / origin | -2.83→+2.89 | -2.00→+3.55 | +11.04 / +12.05 |
| interact / one-metre | -6.39→+1.02* | -4.17→+2.18 | +9.35 / +9.97 |
| map-found / one-metre | -3.14→+2.77 | -2.37→+3.69 | +11.94 / +12.31 |
| interact / reach | -3.03→+1.35* | -4.46→+1.97 | +9.88 / +10.36 |
| map-found / reach | +2.23→+9.00 | +3.10→+9.75 | +16.94 / +17.06 |
| torch-toggle / phase-a | +1.06→+6.94 | +0.97→+6.83 | +9.01 / +9.09 |
| torch-toggle / phase-b | -3.90→+1.76 | -3.82→+1.84 | +3.42 / +3.49 |

### Volume 0.55

| Cue / fixture | Old→pilot active D/B 44,1 kHz | Old→pilot active D/B 48 kHz | Pilot strongest20ms D/B 44,1 /48 |
| --- | ---: | ---: | ---: |
| interact / missing | +0.68→+8.15* | +2.34→+8.14 | +13.33 / +13.53 |
| map-found / missing | -1.42→+4.57 | -1.44→+4.55 | +6.85 / +7.71 |
| interact / origin | -6.37→+2.39* | -7.36→+3.28 | +8.95 / +9.65 |
| map-found / origin | -2.91→+3.16 | -2.16→+3.98 | +10.15 / +11.21 |
| interact / one-metre | -7.11→+0.68* | -3.16→-0.64 | +7.18 / +7.89 |
| map-found / one-metre | -2.96→+3.30 | -2.19→+4.05 | +8.66 / +9.64 |
| interact / reach | -12.95→-8.38* | -12.60→-6.88 | -2.31 / -1.96 |
| map-found / reach | -1.81→+4.23 | -1.04→+5.36 | +9.58 / +9.25 |
| torch-toggle / phase-a | +1.55→+7.49 | +1.40→+7.19 | +8.13 / +8.17 |
| torch-toggle / phase-b | +1.92→+7.76 | +1.79→+7.58 | +9.78 / +9.09 |

Default interact mới trải−8,38…+8,15dB; default map+3,16…+5,36; default near toggle+7,19…+7,76. Volume1 interact−2,56…+2,59; map+1,79…+9,75; toggle+1,76…+6,94. Một scalar mix không làm các pha bed giống nhau, và volume1/.55 không cùng thời điểm nền nên không đọc hai block như hiệu ứng volume đơn độc.

Ngay cả cùng variant, threshold-bound có thể đổi mạnh: đó là lý do delta active proxy có lúc khác dự báo gain khoảng6dB. Không lấy delta+10,64 làm bằng chứng cue source được boost10,64dB, không bỏ tail/khoảng nghỉ để cải thiện con số. Strongest20ms nhiều row vượt+10 trong khi active proxy thấp hơn4; không được tráo thành whole-cue contrast PASS.

## 5. Controls footstep/toggle — exact trace

Chỉ đo first footstep tại action:.5 và toggle tại action:1 từ actual trace; binding public calls được đối chiếu harness5864ea. Baseline volume1 trong những cửa sổ này, trước stress/pause/mute/volume0. Warm-up chỉ tiêu thụ touch variant, footstep vẫn variant0. Không tách128cue stress tại3s thành các “stem” giả, không trừ unscaled bed vào phần controls đã pause/mute.

| Rate / cue | Trace action giây | Old→pilot active D/B | Active ms pilot | Pilot strongest20ms D/B |
| --- | ---: | ---: | ---: | ---: |
| 44100 / footstep | 0.502131519 | +6.94→+9.35 | 115.624 | +15.20 |
| 44100 / torch-toggle | 1.001360544 | -4.24→+1.57 | 33.923 | +1.95 |
| 48000 / footstep | 0.501333333 | +7.10→+9.39 | 115.604 | +15.28 |
| 48000 / torch-toggle | 1.000000000 | -5.09→+0.77 | 33.938 | +1.79 |

Pre-footstep D bằng0 ở44,1; ở48 chỉ rounding peak−151,99dBFS. Pre-toggle peak residual−150,51dBFS ở44,1; chi tiết rate còn lại trong JSON. Footstep active span pilot khoảng115,6ms so old121,5ms, toggle khoảng33,9ms so old31,1ms: active RMS thay đổi cả vì ngưỡng bounding, không chỉ vì mix gain. Các attack20ms footstep+15,20/+15,28dB không là toàn-cue level hoặc lý do tự giảm/tăng ngoài Root scope.

Metadata sáu render mới có sẵn ghi worst sample peak−6,1806dBFS, nonFinite0 và các cửa sổ paused/muted/volume0 bằng0. Đây là context từ Root render đã hoàn tất, không peak/audition/Gate proof mới của lượt numerical này; không rerender hoặc dùng resampled peak estimate thành chứng nhận true-peak chuẩn.

## 6. Giới hạn và bước tiếp thuộc Root

C−B không cung cấp isolated stem qua processing chung, nên dù nhiều proxy nay nằm trong4–10 cũng **chưa đóng acceptance4–10**. Chưa audition, calibration playback/loa/tai nghe, masking thính giác, naturalness, click/pop, actual-game listener/target trace hoặc file://Windows. Số liệu cho thấy pilot giảm rủi ro che nền và các case còn yếu cần xem tiếp; không kết luận “mọi cue nghe rõ” hoặc “không nghe được”.

Giữ nguyên bounded tuning hiện hành. Không đề nghị gain mới, thêm ducking, đổi HRTF/listener/main/clock hoặc tự bù worst-case. Root quyết định bước review/nghe/đo hợp lệ tiếp theo; các bằng chứng đó là scope riêng. Không chạy lại Native10 (đã bàn giao), PCM cũ, PCM pilot, component/opening tests hoặc Claude trong lượt này.

## 7. Lệnh thực, guard và STOP

Lệnh numerical duy nhất: `python3 /tmp/mgl-audio01-pilot-contrast-qa05/reduce-pilot-existing.py` → **Exit0**, wall0,323308167s, UTC09:43:36.223139→09:43:36.546574 ngày01/12/2026. Raw stdout/stderr và run result được giữ. Đây là process phân tích mảng có sẵn, không product test/render/audio playback.

Authority lúc phân tích: contracts02 append đã được Root xác nhận DONE/STOP SHA `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b`; hai producer paths `content/cutscene-text.ts` và `.test.ts` được01 cấp quyền thêm sau đó. Guard so **43existing non-contract files** với Freeze8 metadata SHA/mtime_ns/size, bao gồm audio42ca và testf420; base31paths phải còn đủ, chỉ hai additions được phép. Không coi contract append hoặc inventory31→33 hợp lệ là conflict, không tuyên bố inventory31 bất biến; inventory thực từng lúc nằm trong before/after/final guard JSON. Numerical analysis không đọc/tiêu thụ hai producer files mới.

Mọi input24hash giữ nguyên; không sửa repo/QAreport/source/test/config hoặc audio inputs. Các outputs chỉ nằm trong thư mục `/tmp` này: copied/adapted script+patch, near/control/comparison/summary JSON, stdout/stderr/run result, source/input guards, analysis và artifact hashes. Đã readback JSON/analysis trước bàn giao; file hash manifest loại chính nó để tránh self-reference.

**STOPWRITE / STOPRUN sau analysis/hash**. Chưa hỏi/chờ quyết định gain chung chung, không tự mở Gate hoặc tiếp tục xử lý ngoài scope Root giao.

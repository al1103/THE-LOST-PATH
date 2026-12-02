Bạn là Claude reviewer độc lập chỉ đọc, không tools. Review đúng MGL-AUDIO-01 A v1 trước khi triển khai. Chỉ A: đúng audio/index.ts + audio/audio.test.ts, API6cues giữ nguyên. Phần B chỉ context, KHÔNG xin duyệt hoặc activation. Nêu ambiguity/risk/missing acceptance/bugs và OVERALL PASS hoặc OVERALL BLOCKED rõ. Chưa code/test/render/audition; không coi thông số compressor hay fake tests là proof peak/RMS/âm tự nhiên. Root cho source thaw riêng sau PASS và chạy test tuần tự sau writer STOP. Tên engine-stall legacy có thật nhưng thế giới hiện chỉ xe kéo: no-op có chủ đích để bỏ motor-sound sai cảnh, không giả action gỗ. Không yêu cầu user approval chung. Soi graph không position, PRNG unsigned/DC, cue caps, partial setup cleanup, async dispose/start race, pause/mute gain deadlines và acceptance realPCM. A không đóng listener/spatial/CS1/full offlineWindows/Gate.

## PROPOSAL
# MGL-AUDIO-01 — Đề xuất PRE âm thanh ngoại tuyến, v1

- Ngày: 2026-12-01 (Asia/Ho_Chi_Minh).
- Chủ sở hữu: `06` Offline Audio Specialist; UUID cố định `01a22810-4b16-7a01-9c11-6a40b2010006`.
- Deliverable hiện tại: proposal chỉ trong `/tmp`, phục vụ `00` gửi Claude PRE; chưa triển khai, chưa audio/VO/video asset, chưa kiểm nghe hoặc kiểm game thật.
- Source duy nhất được đọc: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không thao tác thư mục repo gốc, không commit/push.
- Authority đọc được: `SOURCE_FREEZE_5_CAM03A_DATA_REVIEW`; `08` đang BLOCKED DATA-B1-01. Proposal này không thaw nguồn và không mở Gate. Mọi nguồn ngoài audio do owner khác có thể đang được điều phối sửa; hash ấy là snapshot tham khảo, không quyền ghi.

## 1. Yêu cầu và cách chia phần để review

Yêu cầu người dùng do Root chuyển ngày 2026-12-01: tiếp tục âm thanh và đoạn video/cutscene cốt truyện khi nhấn Bắt đầu, xong tự trả về game. Dùng cinematic realtime của chính game theo CAM02; không nhập video cũ/mockup. Phần A dưới đây là một lô nhỏ độc lập, chỉ trong lease 06 và giữ API hiện hành. Phần B là đề nghị integration/phụ thuộc cho Root, KHÔNG nằm trong giấy phép triển khai A. Claude phải kết luận riêng A; không lấy PASS A làm PASS B, VO hoặc cinematic runtime.

Tài liệu đã kiểm: AGENTS, TEAM, README, ARCHITECTURE, QUALITY-GATES, LEASES, profile 06, spec/kế hoạch gốc 29/11, truyện nền NAR01/NAR02B thực tế, CAM02 final, literal MGL-CS-TEXT-01 v2 và biên bản PRE literal. AGENTS/ARCH mới có ưu tiên trước nội dung motorbike/nhà tranh còn sót trong tài liệu 29/11 hoặc tiêu đề Gate cũ.

## 2. Hiện trạng được đọc trực tiếp, chưa gắn nhãn chất lượng

- `AudioCueId` ở contracts: `engine-stall`, `night-ambience`, `footstep`, `interact`, `torch-toggle`, `map-found`. `GameAudio` chỉ có `start`, `cue(id, position?)`, `setPaused`, `setVolume`, `dispose`; không listener update, story handle, hunt cue hoặc intro lifecycle.
- `audio/index.ts` đang tạo ba loop wind/cicadas/distant dog bằng WebAudio, không fetch tài nguyên; chưa có `public/ma-giau-lac/` và chưa có audio asset. Không suy từ đó rằng bản Windows file:// đã được kiểm.
- `target(node, position)` trả `master` khi position trống/không hợp lệ nhưng chưa nối node vào master. Caller chỉ gọi `target(envelope, position)` nên cue không position bị mất đường tín hiệu. `main.ts:341` gọi `torch-toggle` không position; cần regression cho nhánh này.
- PRNG xorshift hiện dùng giá trị signed với `random / 0x80000000 - 1`, nên phần white/rasp có miền gần `[-2,0)`, tạo thành phần DC âm thay vì noise cân tâm. Đây là phân tích mã, chưa đo waveform output thật.
- Master hiện nối thẳng GainNode ra destination, chưa compressor/limiter. Giá trị gain nhỏ trong fake test không chứng minh toàn bản mix không clip.
- `setMasterVolume` hiện dùng `setTargetAtTime(..., .04)`: 40 ms là hằng số thời gian, không là thời điểm đã mute xong. `setPaused` hiện dựa vào `suspend()` nhưng nếu bị reject không có gain fallback. Cần kiểm đường im lặng có hạn rõ và không phụ thuộc thiết bị chịu suspend.
- `startAmbience()` có thể để lại một phần loop nếu node sau thất bại; lần start sau có thể lặp các loop đã chạy. Cần rollback theo lô và tests fault injection. Không khẳng định lỗi đã tái hiện trên thiết bị thật.
- `main.ts` chỉ gọi `setVolume` ở khởi tạo, phát `engine-stall` sau `audio.start()` trong `begin()`, dùng chung cho Bắt đầu/Tiếp tục/Thử lại; chưa có cinematic. Không sửa main trong A, không coi A đã giải quyết new-run-only.
- Positional cue đang dùng world coordinates nhưng listener giữ mặc định; `main` không gọi cập nhật listener. A không được chứng nhận spatial scene đúng khi đi xa hoặc xoay đầu. Không dùng fake panner tests để nhận đã kiểm spatial gameplay.
- Chỉ có 5 unit test audio hiện hành; tests kiểm graph bằng fake nodes chứ chưa render PCM/đo RMS hoặc nghe chất tự nhiên.

## 3. Phần A — phạm vi chính xác xin PRE

### 3.1. Hai tệp duy nhất được sửa sau PRE và lease/thaw của 00

1. `src/ma-giau-lac/audio/index.ts` — synthesis, graph, quản lý trạng thái/tài nguyên nội bộ.
2. `src/ma-giau-lac/audio/audio.test.ts` — nâng fake graph và regression tests theo hành vi công khai.

Không thêm tệp runtime/assets/dependency; không sửa contracts/main/core/content/world/UI/flashlight/electron/build/scripts/package hoặc test E2E. Không thu voice, không speechSynthesis, không tải model/asset, không nhạc nền/lyric/tiếng trẻ giả hoặc thông tin cốt truyện mới. Bằng chứng thật lưu `/tmp` trước; Root/05 archive theo đúng lease của họ. A giữ nguyên chữ ký `createAudio(): GameAudio` và sáu ID.

### 3.2. Bản sắc và ánh xạ sáu cue

| Cue hiện có | Hành vi A đề nghị |
| --- | --- |
| `night-ambience` | Một bed nhẹ gồm ba lớp thủ tục: gió lùa tre tần số thấp/trung; dế nhỏ có phrase/gap lệch nhau; ếch xa bờ ao thưa, mềm và không phát như tiếng ma. Thay loop dog hiện tại bằng ếch xa. Không tuyên bố bản tổng hợp đã tự nhiên trước audition. |
| `footstep` | Nhịp bước hiện do main quyết định giữ nguyên. Hai biến thể đất/nền cứng trung tính thay nhau bằng seed, có thân bước ngắn và grit mềm; không tự suy đoán surface khi API chưa có thông tin. Cue thân thể người chơi phát center/nonspatial, không bị kéo xa khỏi tai bởi tọa độ chính người chơi; không đổi input/cadence ở main. |
| `interact` | Tiếng chạm/chốt vật liệu cũ ngắn, vừa đủ tactile; không biến mọi target thành tiếng cửa kéo dài. Màu gỗ chỉ nhẹ, không thêm tiếng cửa chuyển động ở nơi không có action tương ứng. Cue cửa/peek có semantic riêng cần B và main sau này. |
| `torch-toggle` | Click cơ khí nhỏ, nonpositional; không tiếng điện tử/beep. Sửa đường nối không position để người chơi nghe được. |
| `map-found` | Giấy dó sột soạt ngắn; bỏ hai nốt thưởng dạng chime hiện tại, không đọc hộ họa đồ hoặc clue. Không thay copy/quyền nhận map. |
| `engine-stall` | ID legacy được xử lý no-op có chủ đích. Thế giới hiện hành chỉ có xe kéo và cấm xe cơ giới; không được thêm mô phỏng máy nổ hoặc gán tiếng gỗ chuyển động giả cho một action chưa có. Giữ ID/nhận call an toàn để không phải sửa contracts/main trong A. Đổi tên/thay calls bằng `cart-settle` nếu thực sự cần là PRE riêng của 02, không scope creep A. |

Không rải tiếng bước chân không rõ nguồn, không hit/stinger/bass drop, không nhịp săn trong bed; không dùng ambience làm tín hiệu săn hoặc vị trí ma. Nền dế/ếch là không khí không mang thông tin bắt buộc. Cue hunt/warning/retreat/child VO chưa có API thì chưa triển khai; giữ nguyên các ngưỡng 5 m/3 s/1.1 m và phụ đề thật ở phần owner 02/04 tương lai.

### 3.3. Thuật toán synthesis dự kiến, đủ cụ thể cho PRE

- PRNG nội bộ tất định: xorshift uint32 khác 0; lấy `(state >>> 0) / 4294967296 * 2 - 1`. Không dùng random môi trường làm expected test. Noise cân tâm; block noise được bỏ mean và highpass để tránh DC/tích lũy rất thấp.
- Buffer mono, sample rate tạo nội bộ `min(context.sampleRate, 24000)`; mọi oscillator cao nhất dưới 0,4 × sample rate thực của buffer. WebAudio resample khi context có rate cao hơn. Mục tiêu tổng loop khoảng 7 s gió, 11 s dế, 13 s ếch: dưới 3 MB Float32 ở 24 kHz; không tạo buffer dài hàng phút trên đường Bắt đầu.
- Gió: noise có phần lowpass mượt + bandpass nhẹ của lá/tre, highpass khoảng 55 Hz, lowpass khoảng 1500 Hz, swell chậm không đều; nối seam bằng crossfade trong buffer, không bằng timer JavaScript. Không random creak hay footstep làm người chơi nhầm ma.
- Dế: chirp sin/envelope hữu hạn trong khoảng 2,2–3,1 kHz (hạ theo Nyquist ở sample rate test nhỏ), phrase 2–5 chirp, khoảng trống lệch bằng PRNG; hai nhóm phrase nằm trong cùng buffer với mức khác nhau. Không sóng vuông 5,45 kHz liên tục chói.
- Ếch xa: burst ngắn có fundamental khoảng 140–230 Hz và harmonic/formant mềm vùng 450–750 Hz, pitch rơi nhẹ, attack/release có hạn; cụm thưa 2–4 tiếng, có khoảng yên đầu/cuối loop. EQ lowpass làm xa nhưng không đẩy sub-bass.
- Step/interact/paper/click dùng noise cân tâm + envelope 5–12 ms attack và decay ngắn, các cộng hưởng được giảm dần; không giữ oscillator vô hạn. Variant có bound rõ và deterministic. Tất cả sample hữu hạn, không NaN/Infinity, không discontinuity đầu/cuối.
- Không timer scheduler hoặc event listener mới; loop bằng AudioBufferSourceNode và các one-shot được tự thu hồi khi onended.
- Những tần số/gain ở đây là cấu hình khởi đầu, chưa kết quả audition. Tinh chỉnh chỉ trong cùng màu âm/phạm vi/gain safety được PRE; nếu phải thêm layer/cue/content/API khác, dừng để PRE lại.

### 3.4. Graph, gain và chống méo

Graph chung: source + envelope → panner nếu có vị trí world hợp lệ → cue bus/ambience bus → DC highpass/master mix → DynamicsCompressorNode → soft safety WaveShaperNode → headroom gain → pause gain → output volume gain → destination.

- Nhánh không position bắt buộc `node.connect(bus)`; positional phải nối đúng một đường và disconnect panner cùng source. Footstep/toggle là body cue center; interact/map vẫn nhận tọa độ như API đang có. Không nhận đã sửa listener/occlusion.
- Gain layer ban đầu giữ nhỏ; ambience tổng phải nằm dưới cue thao tác khi thử bằng loa laptop. Compressor khởi điểm threshold -20 dB, knee 12 dB, ratio 4:1, attack 5 ms, release 180 ms; không makeup gain.
- Safety shaper là curve lẻ cân tâm, liên tục, đầu nhỏ gần tuyến tính và soft knee; oversample 4x nếu host hỗ trợ; headroom output cố định 0,75. Đây là lớp bảo vệ cuối, không dùng saturation để làm soundscape to hơn. Không bypass protection âm thầm nếu tạo graph lỗi: audio fail-silent và game vẫn chơi.
- Mục tiêu kiểm thật: toàn mix ở volume=1 có sample peak ≤ -3 dBFS và true peak kiểm oversample ≤ -1 dBTP, không plateau hardclip; mono fold-down không méo. Không gọi compressor setting hoặc test bound gain là bằng chứng đạt những số này.
- Quy ước đo RMS: full-length steady ambience 60 s, master volume=1, không mute, không cue, all-channel RMS mục tiêu -42 đến -30 dBFS; one-shot đo active window đến -60 dBFS, mục tiêu cue cao hơn ambience cùng cửa sổ khoảng 4–10 dB khi không có cue săn. Lưu peak/RMS từng layer, từng cue, composite, silence và stress; không nêu LUFS khi chưa có meter/đo.
- Stress phải gồm tất cả cue phát đồng thời, bước chạy dày theo cadence thật, 32 call tức thời bất thường và volume ramp. Có voice cap cho one-shot, khởi điểm tối đa 16 groups; drop nhẹ cue lặp hoặc dừng group cũ nhất với release ngắn khi vượt cap. Không can thiệp core state. Mỗi group sở hữu toàn bộ node của mình; cap không để nguồn disconnect nhưng còn chạy vô hạn.

### 3.5. User gesture, pause, mute và vòng đời

- Không tạo AudioContext trước `start()`. Caller phải gọi start từ click Bắt đầu như main hiện hành. Không tự resume bằng timer/autoplay/event capture; context/resume/device failure được catch và không chặn game.
- `start()` dùng một promise/session guard nội bộ; gọi song song/repeated chỉ có một context và một bộ bed. Dispose trong khi resume chưa resolve phải khiến continuation thoát, không khởi loop muộn. Dispose rồi start/cue/setVolume/setPaused vẫn no-throw và không tạo tài nguyên mới.
- `setPaused(true)` đặt cờ chặn cue ngay và dùng pause gain độc lập, cancel automation cũ, ramp tuyến tính đến 0 trong 20 ms AudioContext time. Không dựa vào `setTargetAtTime(.04)` hoặc suspend thành công để đảm bảo im lặng. Không cần gọi suspend/resume ở mỗi pause: bed có thể chạy im lặng; đây là hạ gain hợp lệ theo profile 06 và không có danger clock trong audio. Resume chỉ fade 20 ms, không phát bù cue đã bị bỏ.
- Volume gain độc lập pause gain. Mute đặt 0 tức thì ở graph; unmute/volume change ramp tối đa 8 ms để tránh click. Giá trị volume hữu hạn clamp [0,1], NaN/Infinity fallback .55; đổi volume lúc paused không được phá silence. Mute hoặc paused trước start giữ đúng khi start xong.
- Ambience setup commit theo lô: track node/source vừa tạo; bất kỳ create/connect/start thất bại đều stop/disconnect và bỏ tham chiếu lô ấy, không để partial loop; start sau có thể thử lại an toàn. Source failure không làm mất audio hiện hành đã commit.
- Source registry và node registry bao phủ cả compressor/shaper/bus/gains/panner/oscillator/buffer source. onended xử lý đúng một lần và bỏ callback/registry; catch path stop/disconnect source đã lỡ start. Dispose idempotent dừng mọi source, đặt `onended=null`, disconnect mọi node rồi close context một lần; clear buffer references/caches thuộc instance, promise continuation có disposed guard. Không thêm listener/timer nên không có thứ ngầm sống sau stop.
- Hiện main có thể unpause từ một `.then()` start cũ sau khi context input đã đổi. A chỉ bảo vệ disposed/reentrant audio, không thể xác thực lựa chọn Menu của main. `02` cần session guard trong B; không âm thầm sửa main ở A.

## 4. Phần A — kiểm chứng phải làm SAU PRE và mở lease

Không lệnh dưới đây đã được chạy trong giai đoạn proposal. Không ghi Exit 0 hoặc PASS sẵn.

### 4.1. Regression unit trong đúng audio.test.ts

Nâng fake AudioParam ghi cả method/time/target, fake compressor/waveshaper/graph links/throws; mô phỏng source kết thúc tự nhiên riêng với stop. Expected kiểm hành vi công khai, không khóa duy nhất số oscillator hoặc một gain nội bộ cũ.

1. Trước start không context/source; start/repeated/simultaneous/cue night-bed chỉ một context và ba loop đã commit; chưa có mạng/storage.
2. Sáu ID đều xử lý rõ, legacy engine no-op; năm cue có tiếng theo mapping (night + bốn gameplay), footstep/toggle có path đến output dù không position; unknown runtime ID bỏ qua no-throw.
3. Positional hợp lệ tạo panner có cùng tọa độ; invalid/NaN vị trí fallback center thực sự có connection, không silent/orphan. Không gắn test này là spatial-listener proof.
4. Kiểm buffer finite, cả giá trị dương/âm, abs mean nhỏ (đo buffer noise/beds đủ dài), peak hữu hạn, có gap cho ếch/dế và seam không click; PRNG deterministic từ seed.
5. Pause ramp có mốc kết thúc ≤40 ms (20 ms theo proposal), chặn cue ngay; mute zero ngay, volume≤8 ms; thay volume khi paused và muted trước start không phát âm.
6. Resume/rejection/no AudioContext/constructor failure/device failure không throw, không duplicate bed. In-flight start → dispose trước resume completion không tạo late nodes.
7. Fault injection từng nhóm create/connect/start: không partial loop, mọi node đã cấp được stop/disconnect, start retry không duplicate. Một cue failure không làm hỏng các cue sau.
8. One-shot kết thúc tự nhiên thu hồi registry/node/panner; voice cap stress không tăng vô hạn; dispose nhiều lần close một lần, dừng/ngắt tất cả owned nodes; gọi API sau dispose không phát sinh context hoặc source.
9. Graph luôn qua compressor và safety/headroom/output stages; không path trực tiếp bypass output gain. Không coi fake graph là số đo âm lượng.

### 4.2. Các lệnh phải có Exit thật sau sửa

- `npm run test:ma-giau-lac -- src/ma-giau-lac/audio/audio.test.ts`.
- `npm run typecheck` và `npm test` toàn project trên source ổn định. Dù A không sửa contract, cần phát hiện interop; không chạy đồng thời owner khác đang ghi.
- `node src/ma-giau-lac/ui/check-ui.mjs`, `git diff --check`.
- Root chạy build khi được điều phối; 05/Root chạy E2E/native/offline phù hợp trong freeze mới. Không lặp E2E/packaging hoặc gán QA cũ cho hash mới.

### 4.3. Render/mix/actual game sau PRE, chưa có hôm nay

- Harness `/tmp` do Root/05 phối hợp dùng real WebAudio OfflineAudioContext adapter vào chính module Audio hiện hành để render PCM ở 44,1 và 48 kHz; không chỉ dựng lại công thức synthesis khác rồi đo. Adapter không được thay signal graph, gain, filter hoặc thứ tự cue. Lưu hash source/harness/render, PCM WAV và JSON peak/RMS/mean/oversampled peak, recipe cue/time/volume và exit thật. Có thể viết WAV bằng JS/Python sẵn; không cài/download ffmpeg.
- Đo thêm live output của game thật nếu OfflineAudioContext adapter khác lifecycle của live context. Recording phải lấy graph thực tế qua harness QA quan sát có kiểm soát, không âm thay thế. Chưa có phương thức capture/lệnh CLI phê duyệt thì Root chốt trong PRE QA riêng, không tự dựng browser ở giai đoạn proposal này.
- Nghe mở từng tệp và bản mix qua headphones + loa laptop: ếch/dế nhận ra mà không sắc như beep, không loop obvious/click/hiss nổi, bước chân không như súng, giấy không như chime, pause/mute không rò âm hoặc pop; ghi lỗi cụ thể, sửa rồi render/nghe lại trong phạm vi đã PRE. Chưa nghe thì không claim “giọng/âm thanh tự nhiên”.
- Chơi thật Bắt đầu → di chuyển → F → giấy → E cửa → pause/resume → Menu → Bắt đầu → stop/restart. Quan sát no pageerror và không nhân bed/context, lấy before/after counts + hashes. Kiểm vị trí nghe sau đi xa/xoay đầu ghi nhận giới hạn listener còn mở, không “PASS spatial”.
- `file://` proof chỉ ở build Electron đã được Root cho phép: forced offline, request log chặn/ghi tất cả http(s)/WS, asset graph cục bộ, không thêm decode/runtime URL request. Máy không audio output vẫn chơi/mute/skip không crash. Không chỉ grep để đóng offline gate.
- Thu peak/RMS ở đầu/giữa/cuối pause: sau 40 ms kể từ lệnh pause output ≤-90 dBFS (ngoài numerical floor), muted=0, volume 0=0, dispose không còn source/context mới. Mute khi gain đang ramp, paused-volume change, rapid pause/unpause đều phải thử.
- Chỉ 06 bàn giao self-check ở đây; 05/08 vẫn review độc lập/Gate 3 và 00 quyết thaw/freeze. A không đóng Gate 2/3/4 hoặc lỗi hình ảnh hiện có.

## 5. Phần B — opening mới khi Bắt đầu, phụ thuộc cần tách PRE

### 5.1. Lựa chọn triển khai đầu tiên đề nghị

CS1 realtime + phụ đề literal đã duyệt + ambience A, **chưa VO**. Đây là một bản phim không có asset giọng đọc, không giả giọng người bằng oscillator hoặc gọi speechSynthesis. Nhãn/phụ đề vẫn phải hiện đủ theo 04 để người chơi hiểu; không để nhạc/voice completion chặn trả game.

Sáu cue hiện tại ĐỦ cho nền ambience chung của CS1 nếu `02` giữ AudioContext chạy khi chỉ simulation bị giữ; chúng KHÔNG có tiếng trẻ đếm, giọng nội tâm, track riêng có handle, warning/hunt hoặc spatial listener update. Do đó không quảng cáo CS1 đã đầy đủ toàn bộ ý đồ âm thanh CAM02. Không lấp CS2/3/5/7 bằng VO, thì thầm, cue săn hoặc footstep giả.

Bản literal duyệt v2 SHA256 `84ffb5856c0eb8b5a70bc5c7c9c91a4f0d4f4d4264f06f737fc2d5a8c5f23102`; Claude PRE chỉ PASS literal/nhãn/logic tiết lộ, KHÔNG voice asset/audio runtime:

- CS1: `[An nghĩ] Ai còn ở trong xóm thế này?`
- CS4: `[An nghĩ] Tường sập rồi.`
- CS6 A/B (cùng người lớn vô danh trong ký ức): `[Ký ức] Đưa mọi người ra đình trước đã.` / `[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...`
- CS6 C: `[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.`
- CS8: `[An nghĩ] Cổng mở rồi.`
- CS2/CS3/CS5/CS7: không VO, im lặng lời nói có chủ đích. Không hiển thị chữ “im lặng” trong game.

A không sản xuất/import literal ấy. `01` vẫn sở hữu data/copy; `04` sở hữu subtitle UI. Nhãn nguồn nói không được thu đọc vào VO. Không lấy tiếng đếm ambience thành sự kiện cảnh báo thật hoặc kênh radar vị trí ma. Đếm số cần exact literal/asset/PRE riêng nếu không có bản duyệt chi tiết.

### 5.2. Thứ tự owner và quyền trước consumer

1. `00` đóng/giải quyết DATA-B1-01 qua đúng owner 02 và review 08; không thaw chung audio vì có proposal này. Khi dữ liệu ổn định, `02` đề nghị PRE integration CS1/current-campaign API riêng.
2. `02` chốt trusted caller lấy intro eligibility từ campaign thật: chỉ onStart/new-run/nhiệm vụ1 và presentation ownership hợp lệ, không menu/Continue/Retry/early terrain. Cả callback async audio.start cũng có run-generation token + phase/ownership guard để callback cũ không unpause Menu/cảnh khác.
3. `02` hợp đồng pause/input/skip/pose/clock và camera riêng đi trước. `03/07` có shot/lighting proof CS1 bằng pipeline thật; `04` UI phụ đề/skip/reduced-motion/focus/viewmodel hide-only đúng spec; 06 chỉ consume API đã bàn giao. `main.ts` chỉ 02 sửa ở bước cuối integration, không song song đoán API.
4. Intro time là presentation clock độc lập. Trong intro không bước chân gameplay, AI/hunt/warning/capture/exposure/pin/playtime đứng yên; audio ambience có thể chạy. Pause/Menu/dead/ending thật phải mute/pause global; một boolean game pause không được tự suy thành pause presentation sai.
5. Skip frame đầu/hết/lỗi/stop đóng audio riêng phim và subtitle, clear input, trả pose/focus/viewmodel trước resume; không cộng thời gian intro vào 3 s cảnh báo hoặc quest credit. Continue/Retry không replay intro/historical queue. Không dùng audio onended làm mission event hoặc receipt “đã xem hết”.
6. `05/07/08` kiểm nguồn ổn định/hash mới. Một CS1 đạt không chứng nhận tám cutscene hoặc campaign đã hoàn chỉnh.

### 5.3. Hợp đồng cụ thể chỉ để 02 xem xét ở PRE riêng nếu mở spatial/VO

Không thêm các type dưới đây trong A. Đề nghị scope hợp đồng tối thiểu, không thay SaveData hoặc union legacy cue bằng đoán ngầm:

```ts
type AudioVec3 = readonly [number, number, number];
interface AudioListenerPose {
  position: AudioVec3;
  forward: AudioVec3;
  up: AudioVec3;
}
// Đề nghị bổ sung GameAudio: updateListener(pose: AudioListenerPose): void
```

`02` lấy pose từ camera gameplay sau player update (kể cả input đang held), forward/up hữu hạn chuẩn hóa và truyền mỗi frame khi audio live. `06` dùng WebAudio listener AudioParam, validate bỏ pose hỏng; tuyệt đối không import main/world để tự tìm camera. Kiểm cardinal directions + dịch xa/xoay đầu trong game thật. Camera cinematic không trở thành listener gameplay/radar actor; lời nội tâm/VO center. Audio occlusion là scope riêng, chưa được API pose chứng minh.

Nếu sản xuất VO/tiếng đếm sau audition và asset PRE, đề nghị contract riêng có handle dừng được, ví dụ:

```ts
type StoryVoiceCueId =
  | 'cs-text-01-a' | 'cs-text-04-a'
  | 'cs-text-06-a' | 'cs-text-06-b' | 'cs-text-06-c'
  | 'cs-text-08-a';
interface StoryAudioHandle {
  setPaused(paused: boolean): void;
  stop(): void;
}
interface StoryAudioRequest {
  token: number;
  cue: StoryVoiceCueId;
  onEnded?: (token: number) => void;
}
// Đề nghị bổ sung GameAudio: playStory(request: StoryAudioRequest): StoryAudioHandle
```

- `token` do trusted presentation owner tạo, không lấy từ save/DOM và không cấp progression; `02` kiểm stale callbacks. Không enqueue tương lai từ danh sách tất cả ID; main chỉ truyền cue thuộc intro đang được cấp quyền.
- Handle nhóm riêng source/nodes/buffer refs của đúng câu, stop/pause idempotent; skip/exit/error/dispose stop tất cả handle thuộc intro. Callback chỉ là thông tin trình bày, không tự kết thúc mission/cho clue/checkpoint/warning. Lỗi thiết bị/asset thiếu resolve thành im lặng + phụ đề vẫn đủ, không treo timeline.
- Voice local asset chỉ dùng URL tương đối qua BASE_URL/document.baseURI đã qua file:// proof, không remote TTS/speechSynthesis/network. Cần PRE asset/caching/decode/failure policy riêng trước code. Không sản xuất voice bằng dữ liệu chưa được owner literal bàn giao.
- `02` viết contract + full consumer inventory trước → `06` implement/tests theo hợp đồng đã PRE → `01/04` data/subtitle consumer theo lease → `02` main integration cuối. Giữ typecheck/project test ở từng handoff hợp lệ, không activation khi implementation chỉ là stub.
- Hunt/retreat là API riêng nữa sau chuẩn tín hiệu từ core02; không tái dùng VO hoặc map cue để giả cảnh báo. Chỉ phát tại event gameplay có đủ 5 m/3 s + chữ tương ứng; A/CS1 không đụng.

### 5.4. Inventory audio/video local đã thực thi, không sản xuất asset

- PATH: `ffmpeg`, `ffprobe`, `sox` không tìm thấy. Không kết luận toàn máy không có binary; không quét home diện rộng hoặc cài/download.
- `/usr/bin/say` và `/usr/bin/afconvert` có sẵn. `say -v '?'` Exit 0 liệt kê 184 voice entries; có `Linh vi_VN # Xin chào! Tên tôi là Linh.` Chưa dùng `say` để tổng hợp, chưa nghe, chưa claim tự nhiên/diễn cảm hoặc chọn accent/diễn viên.
- `C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` và literal tuyệt đối `/C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` đều không tồn tại trong môi trường Mac này. Không tự dựng lại file. Áp dụng phần sở thích user đã cung cấp trực tiếp: giọng tự nhiên có nhấn/ngắt/nhịp biến đổi, hình đi theo tiếng khi có VO; game này 100% tiếng Việt, không dùng default video English.
- Chọn subtitle+ambience trong lượt đầu vì chưa audition/asset approval; nếu Root chọn mở VO sau này, thử đọc exact literal đã duyệt, mở/nghe file, đánh giá từng câu và đo duration thật trước timing. “Có giọng Linh” không chứng minh chất lượng cần cho production.

## 6. Source guard và điều kiện STOP trước viết

- Dưới đây là SHA256/bytes/mtime_ns đọc ngay trước khi xuất proposal. Hai audio file trùng chính xác đầu lượt đọc; không ghi vào source. Chỉ `/tmp/mgl-audio01-proposal.md` được tạo ở giai đoạn này.
- Sau PRE PASS đúng A, 00 phải ghi TASK-LEDGER và cấp narrow lease/thaw. 06 đọc lại LEASES/authority/hai audio file sát trước từng write; nếu baseline hash không còn khớp thì báo Root, không tự ghi đè/revert. Hash contracts có thể đổi hợp lệ bởi 02; 06 phải đọc lại API và liệt kê consumers trước triển khai để xác nhận phần A còn tương thích, không assume bản snapshot này bất biến.
- Khi task kéo dài hơn hai phút hoặc hơn năm lần sửa: kiểm lại git diff/mtime/nội dung, so before/after với tập tệp được cấp, dừng khi có thay đổi không thuộc mình ở tệp audio. Không sửa repo chính đang external writers. Không xóa thay đổi của owner khác.
- Freeze test sau khi tất cả writer được stop; capture hash source/harness/output trước/sau, giữ raw failures. Không chạy tests/browser/Claude trong giai đoạn proposal hiện tại; review PRE/QA/Gate do Root điều phối sau.
- Đề nghị Claude nhận xét ambiguity/risk/missing acceptance và kết luận `PASS` hoặc `BLOCKED` riêng **MGL-AUDIO-01 A v1, đúng hai file**; B là dependency/context không được tự coi đã duyệt. Nếu muốn gộp scope B, phải tạo PRE khác với concrete API và owner handoff tương ứng.
- 06 STOP sau proposal/hash; không tự tiến triển khai trước PRE/lease, không claim âm thanh/video/CS1/Gate đã xong.

## 7. Before manifest (source snapshot, không phải danh sách cho phép ghi)

```json
{
  "root": "/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH",
  "recordedUTC": "2026-12-01T05:45:17.331152+00:00",
  "files": [
    {
      "path": "AGENTS.md",
      "sha256": "e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25",
      "bytes": 21113,
      "mtime_ns": 1796024216334903010
    },
    {
      "path": "docs/README.md",
      "sha256": "0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c",
      "bytes": 4213,
      "mtime_ns": 1796035358479124438
    },
    {
      "path": "docs/ARCHITECTURE.md",
      "sha256": "411e3f435f2d6a20847f0b2c8019528681dab95f25444be6d02f7851292d34ae",
      "bytes": 12820,
      "mtime_ns": 1796036951422565244
    },
    {
      "path": "docs/QUALITY-GATES.md",
      "sha256": "509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949",
      "bytes": 4583,
      "mtime_ns": 1796003461832099715
    },
    {
      "path": "docs/coordination/LEASES.json",
      "sha256": "73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686",
      "bytes": 1522,
      "mtime_ns": 1796010382404056153
    },
    {
      "path": "docs/agents/06-audio-specialist.md",
      "sha256": "0440d9739a9b16067822bf1edf7a72347b5e6d381f714b3cc15cbc6b8d840015",
      "bytes": 3021,
      "mtime_ns": 1796003461833809087
    },
    {
      "path": "docs/coordination/SOURCE-AUTHORITY-ISOLATED.json",
      "sha256": "2a0792089766078111d1b75244cdc3ca91354bda07e7a622c60d75b449561195",
      "bytes": 14809,
      "mtime_ns": 1796038196647414881
    },
    {
      "path": "src/ma-giau-lac/audio/index.ts",
      "sha256": "0c0cb9b374dd693728980b56da95f539237aae02c130855146c202abc2c2fd21",
      "bytes": 11832,
      "mtime_ns": 1796032411741719903
    },
    {
      "path": "src/ma-giau-lac/audio/audio.test.ts",
      "sha256": "46e752b6060bf4bea17c7bddd57bfffc9bec58318070de98cecff2e9896ee9bf",
      "bytes": 7555,
      "mtime_ns": 1796032411741191950
    },
    {
      "path": "src/ma-giau-lac/contracts.ts",
      "sha256": "fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f",
      "bytes": 8588,
      "mtime_ns": 1796037133343550075
    },
    {
      "path": "src/ma-giau-lac/main.ts",
      "sha256": "10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46",
      "bytes": 19573,
      "mtime_ns": 1796032411748986533
    },
    {
      "path": "src/ma-giau-lac/content/narrative.ts",
      "sha256": "086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962",
      "bytes": 4113,
      "mtime_ns": 1796032411742877224
    },
    {
      "path": "src/ma-giau-lac/content/narrative.test.ts",
      "sha256": "37f2e31fac73c6e415c845e7f357c5aa79acfe8a926b1de1814a62f8e53a08c3",
      "bytes": 8896,
      "mtime_ns": 1796032411742400479
    },
    {
      "path": "docs/superpowers/specs/2026-11-30-ma-giau-lac-narrative.md",
      "sha256": "27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6",
      "bytes": 25978,
      "mtime_ns": 1796011521678325878
    },
    {
      "path": "docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md",
      "sha256": "aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff",
      "bytes": 48317,
      "mtime_ns": 1796033608252817466
    },
    {
      "path": "docs/coordination/narrative-campaign/mgl-cs-text-01/outline-v2-84ffb585.md",
      "sha256": "84ffb5856c0eb8b5a70bc5c7c9c91a4f0d4f4d4264f06f737fc2d5a8c5f23102",
      "bytes": 20902,
      "mtime_ns": 1796037214630981031
    },
    {
      "path": "docs/coordination/narrative-campaign/mgl-cs-text-01/01-literal-v2-pre-review.md",
      "sha256": "2479ae19f400359a684e7a0812e8c864ce4c0abfaf4e2ee52655ea481e5e1b17",
      "bytes": 4478,
      "mtime_ns": 1796037289576423571
    },
    {
      "path": "package.json",
      "sha256": "fc0b00872d5748ade7a43f03e21f51f0b2b861a5d211e0eedc28b964bb55645e",
      "bytes": 2090,
      "mtime_ns": 1796032411740097754
    }
  ]
}
```

## src/ma-giau-lac/audio/index.ts
import type { AudioCueId, GameAudio } from '../contracts';

type Tone = {
  frequency: number;
  endFrequency?: number;
  duration: number;
  level: number;
  type?: OscillatorType;
  offset?: number;
};

const QUIET_VOLUME = .55;
const TINY_GAIN = .0001;

function contextIsClosed(context: AudioContext): boolean {
  return context.state === 'closed';
}

function makeNoise(context: AudioContext, seconds: number, seed: number): AudioBuffer {
  const sampleRate = context.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = context.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);
  let random = seed >>> 0, low = 0;
  const edge = Math.max(1, Math.floor(sampleRate * .025));

  for (let i = 0; i < length; i++) {
    random ^= random << 13; random ^= random >>> 17; random ^= random << 5;
    const white = (random / 0x80000000 - 1) * .7;
    low += (white - low) * .012;
    const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
    samples[i] = low * Math.max(0, fade);
  }
  return buffer;
}

function makeCicadas(context: AudioContext): AudioBuffer {
  const sampleRate = context.sampleRate;
  const seconds = 4;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = context.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const pulse = time % .09;
    const chirp = pulse < .046 ? Math.sin(Math.PI * pulse / .046) ** 2 : 0;
    const phrase = time % 1.15;
    const phraseFade = Math.min(1, phrase / .045, (.91 - phrase) / .14);
    samples[i] = Math.sin(2 * Math.PI * (5450 + 110 * Math.sin(2 * Math.PI * .7 * time)) * time)
      * chirp * Math.max(0, phraseFade) * .085;
  }
  return buffer;
}

function makeDistantDog(context: AudioContext): AudioBuffer {
  const sampleRate = context.sampleRate;
  const seconds = 8;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = context.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);
  let random = 0x34851;

  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const phraseTime = time % seconds;
    const first = phraseTime - .65, second = phraseTime - .98;
    const barkTime = first >= 0 && first < .2 ? first : second >= 0 && second < .2 ? second : -1;
    if (barkTime < 0) continue;
    const envelope = Math.sin(Math.PI * barkTime / .2) ** 1.5;
    const pitch = 138 - 76 * barkTime / .2;
    random ^= random << 13; random ^= random >>> 17; random ^= random << 5;
    const rasp = random / 0x80000000 - 1;
    samples[i] = envelope * (.56 * Math.sin(2 * Math.PI * pitch * barkTime)
      + .2 * Math.sin(4 * Math.PI * pitch * barkTime) + .12 * rasp) * .24;
  }
  return buffer;
}

export function createAudio(): GameAudio {
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let started = false, ambienceStarted = false, paused = false, disposed = false;
  let volume = QUIET_VOLUME, muted = false;
  let burstSeed = 0;
  const sources = new Set<AudioScheduledSourceNode>();
  const nodes = new Set<AudioNode>();

  function own<T extends AudioNode>(node: T): T { nodes.add(node); return node; }

  function disconnect(owned: AudioNode[]) {
    for (const node of owned) {
      nodes.delete(node);
      try { node.disconnect(); } catch { /* A closed context may already have disconnected it. */ }
    }
  }

  function finishWhenEnded(source: AudioScheduledSourceNode, owned: AudioNode[]) {
    sources.add(source);
    source.onended = () => { sources.delete(source); disconnect(owned); };
  }

  function target(node: AudioNode, position?: [number, number, number]): AudioNode {
    if (!position || !position.every(Number.isFinite) || !context || !master) return master!;
    const panner = own(context.createPanner());
    panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse';
    panner.refDistance = 2; panner.maxDistance = 32; panner.rolloffFactor = .7;
    panner.positionX.value = position[0]; panner.positionY.value = position[1]; panner.positionZ.value = position[2];
    node.connect(panner); panner.connect(master);
    return panner;
  }

  function startAmbience() {
    if (!context || !master || ambienceStarted || disposed) return;
    try {
      const wind = own(context.createBufferSource());
      const windFilter = own(context.createBiquadFilter());
      const windGain = own(context.createGain());
      wind.buffer = makeNoise(context, 4, 0x71a93);
      wind.loop = true; windFilter.type = 'lowpass'; windFilter.frequency.value = 420;
      windGain.gain.value = .12;
      wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(master);
      finishWhenEnded(wind, [wind, windFilter, windGain]);
      wind.start();

      const cicadas = own(context.createBufferSource());
      const cricketGain = own(context.createGain());
      cicadas.buffer = makeCicadas(context); cicadas.loop = true;
      cricketGain.gain.value = .045;
      cicadas.connect(cricketGain); cricketGain.connect(master);
      finishWhenEnded(cicadas, [cicadas, cricketGain]);
      cicadas.start();

      const dog = own(context.createBufferSource());
      const dogFilter = own(context.createBiquadFilter());
      const dogGain = own(context.createGain());
      dog.buffer = makeDistantDog(context); dog.loop = true;
      dogFilter.type = 'lowpass'; dogFilter.frequency.value = 680;
      dogGain.gain.value = .014;
      dog.connect(dogFilter); dogFilter.connect(dogGain); dogGain.connect(master);
      finishWhenEnded(dog, [dog, dogFilter, dogGain]);
      dog.start();
      ambienceStarted = true;
    } catch {
      // Ambience is optional; a failed node must not stop the game or later cues.
    }
  }

  function tone({ frequency, endFrequency, duration, level, type = 'triangle', offset = 0 }: Tone, position?: [number, number, number]) {
    if (!started || paused || disposed || !context || !master) return;
    const ctx = context, now = ctx.currentTime + offset;
    const owned: AudioNode[] = [];
    try {
      const oscillator = own(ctx.createOscillator()); owned.push(oscillator);
      const envelope = own(ctx.createGain()); owned.push(envelope);
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
      envelope.gain.setValueAtTime(TINY_GAIN, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + Math.min(.012, duration * .3));
      envelope.gain.exponentialRampToValueAtTime(TINY_GAIN, now + duration);
      oscillator.connect(envelope);
      const pannerBefore = nodes.size;
      target(envelope, position);
      const added = [...nodes].slice(pannerBefore);
      owned.push(...added);
      finishWhenEnded(oscillator, owned);
      oscillator.start(now); oscillator.stop(now + duration + .01);
    } catch {
      disconnect(owned);
    }
  }

  function noiseBurst(duration: number, level: number, position?: [number, number, number], cutoff = 900) {
    if (!started || paused || disposed || !context || !master) return;
    const ctx = context, owned: AudioNode[] = [];
    try {
      const source = own(ctx.createBufferSource()); owned.push(source);
      const filter = own(ctx.createBiquadFilter()); owned.push(filter);
      const envelope = own(ctx.createGain()); owned.push(envelope);
      source.buffer = makeNoise(ctx, duration, 0x53a71 + burstSeed++);
      filter.type = 'lowpass'; filter.frequency.value = cutoff;
      envelope.gain.setValueAtTime(TINY_GAIN, ctx.currentTime);
      envelope.gain.exponentialRampToValueAtTime(level, ctx.currentTime + Math.min(.008, duration * .25));
      envelope.gain.exponentialRampToValueAtTime(TINY_GAIN, ctx.currentTime + duration);
      source.connect(filter); filter.connect(envelope);
      const pannerBefore = nodes.size;
      target(envelope, position);
      owned.push(...[...nodes].slice(pannerBefore));
      finishWhenEnded(source, owned);
      source.start(); source.stop(ctx.currentTime + duration + .01);
    } catch {
      disconnect(owned);
    }
  }

  function playCue(id: Exclude<AudioCueId, 'night-ambience'>, position?: [number, number, number]) {
    switch (id) {
      case 'engine-stall':
        tone({ frequency: 92, endFrequency: 42, duration: .46, level: .032, type: 'triangle' }, position);
        noiseBurst(.28, .014, position, 320);
        break;
      case 'footstep':
        noiseBurst(.075, .024, position, 260);
        break;
      case 'interact':
        noiseBurst(.055, .018, position, 720);
        break;
      case 'torch-toggle':
        noiseBurst(.035, .018, position, 1700);
        break;
      case 'map-found':
        noiseBurst(.13, .015, position, 1100);
        tone({ frequency: 587.33, duration: .19, level: .018, type: 'sine' }, position);
        tone({ frequency: 784, duration: .23, level: .016, type: 'sine', offset: .15 }, position);
        break;
    }
  }

  function setMasterVolume() {
    if (!master || !context || context.state === 'closed') return;
    const value = muted ? 0 : volume;
    try { master.gain.setTargetAtTime(value, context.currentTime, .04); } catch { master.gain.value = value; }
  }

  return {
    async start() {
      if (disposed) return;
      if (!context) {
        const Context = globalThis.AudioContext;
        if (typeof Context !== 'function') return;
        let nextContext: AudioContext;
        try {
          nextContext = new Context();
        } catch {
          return;
        }
        try {
          const nextMaster = nextContext.createGain();
          nextMaster.gain.value = muted ? 0 : volume;
          nextMaster.connect(nextContext.destination);
          context = nextContext; master = own(nextMaster);
        } catch {
          try { void nextContext.close().catch(() => {}); } catch { /* A broken audio graph must not block play. */ }
          return;
        }
      }
      if (context.state === 'closed') return;
      try { if (context.state !== 'running') await context.resume(); } catch { return; }
      if (disposed || !context || contextIsClosed(context)) return;
      started = true;
      startAmbience();
      setMasterVolume();
      if (paused) {
        try { await context.suspend(); } catch { /* Pause state is retained if suspension is unsupported. */ }
      }
    },
    cue(id, position) {
      if (!started || disposed || paused) return;
      if (id === 'night-ambience') { startAmbience(); return; }
      try { playCue(id, position); } catch { /* Audio is optional and must not interrupt gameplay. */ }
    },
    setPaused(value) {
      if (paused === value) return;
      paused = value;
      if (!started || !context || context.state === 'closed') return;
      try {
        const operation = value ? context.suspend() : context.resume();
        void operation.catch(() => { /* Browser audio availability may change while the game is open. */ });
      } catch { /* Browsers without a working audio device remain playable. */ }
    },
    setVolume(value, mute) {
      volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : QUIET_VOLUME;
      muted = mute;
      setMasterVolume();
    },
    dispose() {
      if (disposed) return;
      disposed = true; started = false;
      for (const source of sources) {
        try { source.stop(); } catch { /* It may already have ended or the context may be closed. */ }
      }
      sources.clear();
      disconnect([...nodes]);
      if (context && context.state !== 'closed') {
        try { void context.close().catch(() => {}); } catch { /* Teardown must stay safe on unsupported devices. */ }
      }
    },
  };
}

## src/ma-giau-lac/audio/audio.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioCueId, GameAudio } from '../contracts';

class FakeParam {
  value = 0;
  readonly events: number[] = [];
  setValueAtTime(value: number) { this.value = value; this.events.push(value); }
  setTargetAtTime(value: number) { this.value = value; this.events.push(value); }
  linearRampToValueAtTime(value: number) { this.value = value; this.events.push(value); }
  exponentialRampToValueAtTime(value: number) { this.value = value; this.events.push(value); }
  cancelScheduledValues() {}
}

class FakeNode {
  readonly connections: FakeNode[] = [];
  disconnected = false;
  connect(node: FakeNode) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; }
}

class FakeGain extends FakeNode { gain = new FakeParam(); }
class FakeFilter extends FakeNode {
  type: BiquadFilterType = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type: OscillatorType = 'sine';
  frequency = new FakeParam();
  started = false;
  stopped = false;
  onended: (() => void) | null = null;
  start() { this.started = true; }
  stop() { this.stopped = true; this.onended?.(); }
}

class FakeBuffer {
  readonly samples: Float32Array;
  constructor(readonly length: number) { this.samples = new Float32Array(length); }
  getChannelData() { return this.samples; }
}

class FakeBufferSource extends FakeNode {
  buffer: FakeBuffer | null = null;
  loop = false;
  started = false;
  stopped = false;
  onended: (() => void) | null = null;
  start() { this.started = true; }
  stop() { this.stopped = true; this.onended?.(); }
}

class FakePanner extends FakeNode {
  panningModel: PanningModelType = 'equalpower';
  distanceModel: DistanceModelType = 'inverse';
  refDistance = 1;
  maxDistance = 1;
  rolloffFactor = 1;
  positionX = new FakeParam();
  positionY = new FakeParam();
  positionZ = new FakeParam();
}

class FakeContext {
  static instances: FakeContext[] = [];
  readonly destination = new FakeNode();
  readonly gains: FakeGain[] = [];
  readonly oscillators: FakeOscillator[] = [];
  readonly sources: FakeBufferSource[] = [];
  readonly filters: FakeFilter[] = [];
  readonly panners: FakePanner[] = [];
  state: AudioContextState = 'suspended';
  currentTime = 0;
  readonly sampleRate = 8000;
  readonly resume = vi.fn(async () => { this.state = 'running'; });
  readonly suspend = vi.fn(async () => { this.state = 'suspended'; });
  readonly close = vi.fn(async () => { this.state = 'closed'; });

  constructor() { FakeContext.instances.push(this); }
  createGain() { const node = new FakeGain(); this.gains.push(node); return node; }
  createBiquadFilter() { const node = new FakeFilter(); this.filters.push(node); return node; }
  createOscillator() { const node = new FakeOscillator(); this.oscillators.push(node); return node; }
  createBuffer(_channels: number, length: number) { return new FakeBuffer(length); }
  createBufferSource() { const node = new FakeBufferSource(); this.sources.push(node); return node; }
  createPanner() { const node = new FakePanner(); this.panners.push(node); return node; }
}

let createAudio: (() => GameAudio) | undefined;
beforeEach(async () => {
  FakeContext.instances = [];
  vi.stubGlobal('AudioContext', FakeContext);
  const module = await import('./index');
  createAudio = module.createAudio;
});
afterEach(() => { vi.unstubAllGlobals(); });

function audio(): GameAudio {
  expect(createAudio, 'audio module should export createAudio').toBeTypeOf('function');
  return createAudio!();
}

describe('MA GIẤU — LẠC local audio', () => {
  it('waits for explicit start and creates one quiet, reusable night bed', async () => {
    const sound = audio();
    sound.cue('engine-stall');
    expect(FakeContext.instances).toHaveLength(0);

    await sound.start();
    const context = FakeContext.instances[0]!;
    expect(context.state).toBe('running');
    expect(context.sources).toHaveLength(3);
    expect(context.sources.every(source => source.started && source.loop)).toBe(true);
    expect(context.sources.every(source => source.buffer !== null)).toBe(true);
    expect(context.gains.slice(1).every(node => node.gain.value > 0 && node.gain.value < .2)).toBe(true);
    const distantDog = context.sources[2]!.buffer!.samples;
    expect(distantDog.slice(0, 4800).every(sample => sample === 0)).toBe(true);
    expect(distantDog.some(sample => sample !== 0)).toBe(true);

    await sound.start();
    sound.cue('night-ambience');
    expect(FakeContext.instances).toHaveLength(1);
    expect(context.sources).toHaveLength(3);
  });

  it('plays each brief gameplay cue locally and spatializes supplied positions', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    const gainsBeforeCues = context.gains.length;
    const cues: AudioCueId[] = ['engine-stall', 'footstep', 'interact', 'torch-toggle', 'map-found'];

    for (const cue of cues) sound.cue(cue, [4, 1, -3]);

    expect(context.oscillators).toHaveLength(3);
    expect(context.oscillators.every(oscillator => oscillator.started)).toBe(true);
    expect(context.panners).toHaveLength(8);
    expect(context.panners.every(panner => panner.positionX.value === 4 && panner.positionY.value === 1 && panner.positionZ.value === -3)).toBe(true);
    const cuePeak = context.gains.slice(gainsBeforeCues).flatMap(node => node.gain.events).filter(value => value > 0);
    expect(Math.max(...cuePeak)).toBeLessThanOrEqual(.08);
  });

  it('clamps volume, honors mute, and suspends cues while paused', async () => {
    const sound = audio();
    sound.setVolume(2, false);
    await sound.start();
    const context = FakeContext.instances[0]!;
    const master = context.gains[0]!;
    expect(master.gain.value).toBe(1);

    sound.setVolume(.4, true);
    expect(master.gain.value).toBe(0);
    sound.setVolume(.4, false);
    expect(master.gain.value).toBeCloseTo(.4);

    sound.setPaused(true);
    expect(context.suspend).toHaveBeenCalledTimes(1);
    const before = context.sources.length, oscillatorCount = context.oscillators.length;
    sound.cue('footstep');
    expect(context.oscillators).toHaveLength(oscillatorCount);
    sound.setPaused(false);
    expect(context.resume).toHaveBeenCalledTimes(2);
    sound.cue('footstep');
    expect(context.sources.length).toBeGreaterThan(before);
  });

  it('does not throw when Web Audio is unavailable', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const sound = audio();

    await expect(sound.start()).resolves.toBeUndefined();
    expect(() => {
      sound.cue('map-found');
      sound.setPaused(true);
      sound.setPaused(false);
      sound.setVolume(.5, false);
      sound.dispose();
    }).not.toThrow();
    expect(FakeContext.instances).toHaveLength(0);
  });

  it('stops and disconnects owned nodes and closes its context on dispose', async () => {
    const sound = audio();
    await sound.start();
    const context = FakeContext.instances[0]!;
    sound.cue('engine-stall');
    const ownedNodes = [...context.gains, ...context.filters, ...context.oscillators, ...context.sources];

    sound.dispose();
    sound.dispose();

    expect(context.close).toHaveBeenCalledTimes(1);
    expect(context.sources.every(source => source.stopped && source.disconnected)).toBe(true);
    expect(ownedNodes.every(node => node.disconnected)).toBe(true);
    expect(() => sound.cue('interact')).not.toThrow();
  });
});

## src/ma-giau-lac/contracts.ts
import type * as THREE from 'three';

export const LANDMARK_ORDER = ['well', 'communal-yard', 'pond'] as const;
export type LandmarkId = typeof LANDMARK_ORDER[number];

export const STORY_CLUE_IDS = ['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers'] as const;
export type StoryClueId = typeof STORY_CLUE_IDS[number];
export type RunClueId = 'paper-map' | StoryClueId;

export const LANDMARK_CLUES: Readonly<Record<LandmarkId, StoryClueId>> = {
  well: 'clue-well-youngest',
  'communal-yard': 'clue-yard-household',
  pond: 'clue-pond-brothers',
};

export interface ClueDefinition {
  id: StoryClueId;
  landmark: LandmarkId;
  text: readonly string[];
  journal: string;
}

export const NAME_CHOICE_IDS = ['name-tran-van-lam', 'name-tran-van-loc', 'name-le-van-lam'] as const;
export type NameChoiceId = typeof NAME_CHOICE_IDS[number];

export interface NameChoiceDefinition {
  id: NameChoiceId;
  label: string;
}

export const CHECKPOINT_ORDER = ['gate', ...LANDMARK_ORDER, 'shrine'] as const;
export type CheckpointId = typeof CHECKPOINT_ORDER[number];

export type GamePhase = 'menu' | 'playing' | 'paused' | 'dead' | 'ending';
export type DoorId = 'village-gate' | 'house-front';
export type GhostPhase = 'hidden' | 'approaching' | 'warning' | 'exposed' | 'caught';

export interface DoorState {
  open: boolean;
}

export interface GhostState {
  phase: GhostPhase;
  anchorId: string | null;
}

export interface RunState {
  phase: GamePhase;
  completedLandmarks: LandmarkId[];
  clues: RunClueId[];
  checkpoint: CheckpointId;
  doors: Record<DoorId, DoorState>;
  ghost: GhostState;
  playTimeSeconds: number;
  deathReason: string | null;
}

export interface SaveData {
  product: 'ma-giau-lac';
  version: 1;
  state: RunState;
}

export type InteractionAction = 'inspect' | 'open' | 'close' | 'use';

export interface PlayerSpawn {
  position: [number, number, number];
  yaw: number;
  pitch: number;
  crouching: boolean;
}

export interface InteractionTarget {
  id: string;
  label: string;
  actions: InteractionAction[];
  object: THREE.Object3D;
  position: THREE.Vector3;
  reach?: number;
}

export interface WorldContext {
  state: Readonly<RunState>;
  time: number;
  peekingDoorId?: DoorId | null;
}

export interface TorchState {
  on: boolean;
  charge: number;
  cells: number;
  toggledAt: number;
  replacedAt: number;
}

export interface LensPose {
  position: [number, number, number];
  direction: [number, number, number];
}

export interface FlashlightContext {
  torch: Readonly<TorchState>;
  phase: GamePhase;
  time: number;
  walking: boolean;
  sprinting: boolean;
  crouching: boolean;
  reducedMotion: boolean;
  occluders: THREE.Object3D[];
}

export interface FlashlightRig {
  group: THREE.Group;
  lens: THREE.Object3D;
  light: THREE.SpotLight;
  update(dt: number, context: FlashlightContext): void;
  getLensPose(): LensPose;
  dispose(): void;
}

export interface GameWorld {
  scene: THREE.Scene;
  spawn: PlayerSpawn;
  targets: InteractionTarget[];
  colliders: THREE.Box3[];
  occluders: THREE.Object3D[];
  update(dt: number, context: WorldContext): void;
  dispose(): void;
}

export interface GameSettings {
  volume: number;
  muted: boolean;
  sensitivity: number;
  reducedMotion: boolean;
}

export interface InteractionPrompt {
  target: string;
  label: string;
  actions: InteractionAction[];
}

export interface UISnapshot {
  state: Readonly<RunState>;
  settings: GameSettings;
  canContinue: boolean;
  title: string;
  objective: string;
  prompt?: InteractionPrompt;
  message?: string;
}

export interface UICallbacks {
  onStart(): void;
  onContinue(): void;
  onResume(): void;
  onPause(): void;
  onInteract(action?: InteractionAction): void;
  onRetry(): void;
  onMenu(): void;
}

export interface GameUI {
  update(snapshot: UISnapshot): void;
  toast(message: string): void;
  dispose(): void;
}

export type AudioCueId = 'engine-stall' | 'night-ambience' | 'footstep' | 'interact' | 'torch-toggle' | 'map-found';

export interface GameAudio {
  start(): Promise<void> | void;
  cue(id: AudioCueId, position?: [number, number, number]): void;
  setPaused(paused: boolean): void;
  setVolume(volume: number, muted: boolean): void;
  dispose(): void;
}

export const CAMPAIGN_MISSION_ORDER = [
  'mission-1-gate', 'mission-2-well', 'mission-3-yard', 'mission-4-rear-lane',
  'mission-5-pond-house', 'mission-6-jetty', 'mission-7-shrine', 'mission-8-exit',
] as const;
export type CampaignMissionId = typeof CAMPAIGN_MISSION_ORDER[number];
export const CAMPAIGN_INTRO_IDS = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'] as const;
export type CampaignIntroId = typeof CAMPAIGN_INTRO_IDS[number];
export const CAMPAIGN_CHECKPOINT_IDS = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane',
  'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved',
] as const;
export type CampaignCheckpointId = typeof CAMPAIGN_CHECKPOINT_IDS[number];
export const CAMPAIGN_BOUNDARY_IDS = [
  'village-inside', 'yard-approach', 'rear-lane-entry', 'pond-porch-arrival',
  'jetty-entry', 'shrine-bank-arrival', 'exit-player-trigger',
] as const;
export type CampaignBoundaryId = typeof CAMPAIGN_BOUNDARY_IDS[number];
export const CAMPAIGN_WORLD_FACT_IDS = ['pond-shortcut-open', 'jetty-bridge-lowered'] as const;
export type CampaignWorldFactId = typeof CAMPAIGN_WORLD_FACT_IDS[number];

export interface CampaignProgress {
  completedMissions: CampaignMissionId[];
  clues: RunClueId[];
  checkpoint: CampaignCheckpointId;
  tutorialProvided: boolean;
  resolved: boolean;
  worldFacts: CampaignWorldFactId[];
  providedIntros: CampaignIntroId[];
  autoplaySuppressedThrough: number;
}

export interface CampaignCapabilities {
  schema: 'campaign-1';
  revision: string;
  missions: readonly CampaignMissionId[];
  checkpoints: readonly CampaignCheckpointId[];
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export interface CampaignRequirements {
  missions: readonly CampaignMissionId[];
  checkpoint: CampaignCheckpointId;
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export type CampaignEvent =
  | { type: 'map-inspected' }
  | { type: 'collect-paper'; id: StoryClueId }
  | { type: 'tutorial-provided'; opportunity: 'well-approach' | 'yard-fallback' }
  | { type: 'route-fact-earned'; id: CampaignWorldFactId }
  | { type: 'reevaluate-boundaries' }
  | { type: 'shrine-resolved' };

export interface CampaignObservation {
  phase: GamePhase;
  gameplayInputAvailable: boolean;
  hunt: 'inactive' | 'active' | 'unknown';
  playerBoundaries: readonly CampaignBoundaryId[];
}

export interface CampaignTransitionResult {
  status: 'changed' | 'repeat' | 'locked' | 'unavailable' | 'capability-blocked';
  progress: CampaignProgress;
  newlyUnlocked: CampaignMissionId[];
  introCandidate: CampaignIntroId | null;
  checkpointChanged: boolean;
}

export interface CampaignIntroStartContext {
  phase: GamePhase;
  origin: 'new-run' | 'mission-unlock' | 'manual-replay' | 'restore';
  presentationOwnership: 'granted' | 'blocked';
  presentationStartReady: boolean;
}

export type CampaignIntroStartResult =
  | { status: 'accepted'; receipt: 'added' | 'existing'; progress: CampaignProgress }
  | { status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'; progress: CampaignProgress };

export interface CampaignSaveData {
  product: 'ma-giau-lac';
  version: 1;
  schema: 'campaign-1';
  state: { progress: CampaignProgress; playTimeSeconds: number };
}

export type CampaignSaveParseResult =
  | { ok: true; source: 'campaign' | 'own-legacy-gate' | 'own-legacy-well'; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-schema' | 'own-legacy-advanced-migration-blocked' };
export type CampaignSaveBuildResult =
  | { ok: true; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };
export type CampaignRestorePlan =
  | { kind: 'checkpoint'; progress: CampaignProgress; checkpoint: CampaignCheckpointId; playTimeSeconds: number }
  | { kind: 'completed'; progress: CampaignProgress; playTimeSeconds: number };
export type CampaignRestoreResult =
  | { ok: true; plan: CampaignRestorePlan }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };

## docs/agents/06-audio-specialist.md
# 06 — Soundscape & Offline Audio Specialist

- **UUID cố định:** `01a22810-4b16-7a01-9c11-6a40b2010006`
- **Cấp bậc:** Specialist Agent (trực thuộc Root & phối hợp chặt với `04` Visual/UI Lead, `02` Gameplay Lead)
- **Vai trò:** Thiết kế và triển khai hệ thống âm thanh làng quê Việt Nam xưa 100% ngoại tuyến, định vị không gian 3D và tín hiệu âm thanh công bằng cho vòng săn của thực thể.

## 1. Phạm vi sở hữu & Vùng cấm

- **Được phép ghi:** `src/ma-giau-lac/audio/**`, `public/ma-giau-lac/audio/**` (nếu có tệp âm thanh tĩnh cục bộ).
- **Cấm chạm:** `src/ma-giau-lac/core/**`, `src/ma-giau-lac/world/**`, `src/ma-giau-lac/ui/**`, `src/ma-giau-lac/flashlight/**`.

## 2. Quy chuẩn kỹ thuật bắt buộc

1. **Hoạt động Ngoại tuyến Tuyệt đối (`file://` Safe):**
   - Ưu tiên tổng hợp WebAudio thủ tục kết hợp tài nguyên cục bộ nén gọn; mọi đường dẫn tệp (nếu có) bắt buộc giải qua `new URL(..., document.baseURI)` hoặc `import.meta.env.BASE_URL` tương đối, không dùng đường dẫn tuyệt đối `/public/...` hay URL mạng ngoài.
   - Tôn trọng chính sách autoplay của trình duyệt/Electron: `start()` mở khóa `AudioContext` an toàn khi người chơi bấm `Bắt đầu`, không ném ngoại lệ nếu thiết bị không có đầu ra âm thanh.
2. **Bản sắc Âm thanh Làng quê Việt Nam Xưa & Tính Công bằng Gameplay:**
   - Nền đêm nông thôn tiết chế: tiếng dế, ếch nhái xa bờ ao, gió lùa bụi tre, tiếng bản lề gỗ cọt kẹt khi mở/hé cửa, tiếng bước chân trên đường đất/nền gạch.
   - **Tín hiệu Cảnh báo Săn (`≥ 5.0 m`):** Phải nghe phân biệt rõ ngay cả trên loa laptop nhỏ (kết hợp tần số trung rõ nét, không chỉ sub-bass) và đồng bộ với phụ đề/cảnh báo hình ảnh cho người khiếm thính hoặc bật `muted`.
   - **Chống giật mình rẻ tiền (Anti-Clipping & Loudness Discipline):** Cấm đặt gain gây méo tiếng (`> 0 dBFS`); đặt `DynamicsCompressorNode` hoặc giới hạn biên độ ở nhánh master để không gây chói tai đột ngột.
3. **Quản lý Vòng đời & Trạng thái:**
   - `setPaused(true)` tạm dừng hoặc hạ gain mượt trong `≤ 40 ms` khi vào menu/pause/dead/ending; `setVolume(volume, muted)` áp dụng tức thì.
   - `dispose()` dừng mọi oscillator/source đang chạy, ngắt kết nối node và đóng `AudioContext` sạch sẽ.

## 3. Checklist tự kiểm trước bàn giao

- [ ] Không viết comment trong mã nguồn.
- [ ] Mọi `AudioCueId` khai báo trong `contracts.ts` đều được xử lý đầy đủ và có unit test trong `src/ma-giau-lac/audio/audio.test.ts`.
- [ ] Kiểm chứng tắt tiếng (`muted = true`), tạm dừng (`setPaused(true)`) và gọi `dispose()` nhiều lần không phát sinh lỗi.

## ACTUAL MAIN BEGIN
    clearPeek();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  };
  const activePeekTarget = () => {
    const target = resolvePeekTarget(peekIntent, {
      state,
      qHeld,
      eye: player.camera.getWorldPosition(new THREE.Vector3()),
      targets: world.targets,
      occluders: world.occluders,
      scene: world.scene,
    });
    if (!target) clearPeek();
    else peekingDoorId = peekIntent!.id;
    return target;
  };
  const currentTarget = () => activePeekTarget() ?? findTarget(player.camera,
    world.targets.filter(target => target.id !== 'map-note' || !state.clues.includes('paper-map')));
  const save = () => {
    canContinue = storeRunSave(state) || !!loadRunSave();
    if (!canContinue) ui.toast('Chưa lưu được lượt chơi trên thiết bị này.');
  };
  const begin = (nextState: RunState) => {
    qHeld = false;
    clearPeek();
    state = nextState;
    state.phase = 'playing';
    canvas.focus({ preventScroll: true });
    player.reset(world.spawn);
    torch.on = false;
    torch.charge = 1;
    torch.toggledAt = 0;
    time = 0;
    stepTime = 0;
    const audioStarted = audio.start();
    if (audioStarted && typeof (audioStarted as Promise<void>).then === 'function') {
      void (audioStarted as Promise<void>).then(() => {
        audio.setPaused(false);
        audio.cue('engine-stall', world.spawn.position);
      });
    } else {
      audio.setPaused(false);
      audio.cue('engine-stall', world.spawn.position);
    }
    world.update(0, { state, time, peekingDoorId });
    world.scene.updateMatrixWorld(true);
    save();
    try {
      const result = canvas.requestPointerLock();
      if (result) void result.catch(() => {});
    } catch { /* Mouse-look fallback remains available without pointer lock. */ }
  };

  const callbacks = {
    onStart() {
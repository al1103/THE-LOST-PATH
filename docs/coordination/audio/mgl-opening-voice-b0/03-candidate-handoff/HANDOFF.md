# B0 — Bốn candidate VO scratch, chưa nghe

Trạng thái thực: **CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED**. Đúng4 infer/4 WAV thật, chưa retake; engine đóng, child/owner process đã kết thúc Exit0. Chỉ ghi `/tmp/mgl-opening-voice-b0`; không source/asset production, không API/main/B06, không gửi audio cho người dùng.

## Kết quả và giới hạn bắt buộc

| Tệp candidate | Duration s | Peak dBFS | RMS dBFS | SHA256 |
| --- | ---: | ---: | ---: | --- |
| 01-an-a.wav | 1.12 | -2.208 | -19.994 | 5062d98639f07bba0a48272c45c0d7250186e4f020ad6c13248a843cc3806ad0 |
| 02-an-b.wav | 1.04 | -3.663 | -19.378 | cfe0ff71a39fe67f4bbe8dedf6e0ce528fc028011bb11c3418080b11e0723312 |
| 03-child-count.wav | 0.96 | -5.703 | -19.650 | d3de704790e60e4a1079a678201097f872493027e0b5be075605571192f65506 |
| 04-an-c.wav | 1.44 | -1.550 | -19.701 | d93ae46dcad7390da92fb092ff14c9207a81b3f25fbdd191dc32f4a25a7bd8b6 |

Toàn bộ float32 mono48000Hz, finite100%, zero sample |x|>=1, raw waveform SDK đọc lại WAV bit-exact; không DSP/trim/pad/timestretch/pitch/normalize. Tổng duration4,56s. Đây chỉ numeric check, không chứng minh lời phát ra chính xác hoặc tự nhiên.

**Rủi ro diễn đọc chưa đạt bằng chứng:** cả4 clip ngắn hơn budget ước lượng. Câu trẻ0,96s, active0,83546s, không internal quiet span>=100ms ở20ms RMS/hop5ms/absolute-60dBFS; chưa có bằng chứng khoảng ngắt0,4–0,7s hoặc đúng chất giọng trẻ. Không dùng năng lượng để tự suy ra ba từ. AnA/AnC peak>-3dBFS cần cân nhắc headroom sau này; AnA active threshold tới sample cuối nên phần âm cuối phải nghe. Không sửa lỗi bằng postDSP hoặc tự sinh take khác. **STOP promotion và runtime readiness.**

Không audition: chưa nghe literal/phát âm/dấu/nhấn/ngắt/tuổi giọng/không quỷ/âm cuối. Không gắn natural/final/child-quality PASS. Nhãn asset thể hiện rõ TTS-generated; preset không là story fact.

## Thực thi đã xảy ra

- PRE B0 actualOVERALLPASS CLI0; clarificationsSHA198b2a5f94c0bc90405b9110af69100b8ad6c9e45c59d121c9c591ce7e0b5256 trướcGO. Full hashes/literals trong output-manifest.
- uv0.9.13, Python3.12.12 build20251120; checksum đúng. SDK commit2e3532fd65c00fc1862cf8ba89f309899453b4f7,45 source files nguyên bản xác minh Git blob/sha; không tải sample voice. Locked core81 packages đều khớp lock, không extras bị cấm.
- Cài bằng `uv --no-progress sync --locked --no-dev --no-default-groups --no-install-project --no-build --python <scratch CPython3.12.12>`, import exact source qua PYTHONPATH. Không build SDK để tránh build dependency không pin, không đổi engine/vendor.
-13 model files565.973.151 byte, đúng immutable revisions/size/checksum;7TTS flat và6codec flat. Xác minh lại tất cả13 model+45SDK files trước engine. Download charge bảo thủ1.404.390.479byte<2GiB; uv-cache charge không phải exact wire byte counter. Scratch lastmonitor2.313.109.504byte<4GiB.
- Sandbox deny network và deny write ngoài scratch; setup probe localhostTCP bị OS EPERM errno1. Generation dùng cùng sandbox profile, HFoffline flags, cache/home/tmp scratch. Patch huggingface_hub.hf_hub_download module trước import/constructor.6 codec lookup trả local verifiedfiles; denoiser1lookup knownoptional denied→None.0unknown dù SDK có swallow;0audited network connect/DNS/sendto,0enrollment. Không biến0syscall thành proof mọi optional lookup đã xuất hiện.
- CPUExecutionProvider tất cả5 ONNX sessions; threads2, speakerencoder/codecencoder chưainit, denoiserNone, babble_retries0. Default preset Hải Đăng cho3An; exact Trúc Ly cho count; presetSHAe1f13cd2c2e0d29fdab5e15bfd7a30f3d7b768e6132bb43dd2b853f8efefdce9.
- Exact A/B/child/C, seeds1701–1704 best effort, sampling PRE giữ nguyên, denoiseFalse/ref_audioNone/watermarkFalse. Không extra engine/infer/retry/speed/style/emotionword. Generation process started2026-12-01T10:11:18.334591+00:00, ended2026-12-01T10:11:28.987417+00:00, wall10.650956s; per-call120s/whole600s không vượt.

## Bằng chứng bàn giao

`metadata/output-manifest.json` SHA256 `a6b644ef237f0b4009ae964db7d3940f62533a8bf884c49294d680259384467e` chứa bốn literals/hashes/actual metrics/windowtraces/engine/models/provenance/bounds. Rawlogs: `logs/generation.stdout.log`, `logs/generation.stderr.log`, `logs/generation.jsonl`, `logs/model-prep.jsonl`, core/bootstraplogs. `metadata/hf-lookup-audit.json` và `offline-guard-probe.json` phân biệt lookup audit với OS proof. `metadata/process-sessions.json` lưu tool sessionIDs/owner+childPIDs/Exit. Các completed sessions56336/74147/62708/31230/91612, không detached/nohup. Không có stage setup/infer failure; các lệnh đọc dò nhầm path trước đó không được gắn thành stage failure hay testPASS.

`metadata/source-final.json`:42 unrelated files byte+mtime+size ổn định; audio42ca/testf420+contracts8e00+2content files không đổi. Inventory34 giữ;5UI/flash paths là authorized exceptions,0delta so ownbaseline đã chụp. Không coi historicalFreeze8inventory31 là current bất biến. Trạng thái phối hợp hiệnFreeze9allsourceSTOP; B0scratch được phép.

`SHA256SUMS` liệt kê hash các helpers/logs/metadata/candidates/HANDOFF, không gồm binarytool/venv/cache lớn; input binaries/models có manifest riêng.

**06 STOPWRITE / STOPRUN.** Không promote, không sửa gain/âm thanh game, không tiếp tục generation. Root tổ chức auditoryQA và quyết định xử lý rủi ro nhịp đếm trước mọi runtime/mediaPRE.

# MGL-OPENING-VOICE-B0 — Proposal tạo bốn VO candidate cục bộ sau PRE

- Ngày2026-12-01; Owner06, UUID `01a22810-4b16-7a01-9c11-6a40b2010006`.
- **Chỉ proposal/read-only research hiện tại.** Chưa cài dependency/runtime, tải model/preset embeddings, tạo venv, synthesis, WAV/ảnh/video, project tests, browser hoặc gọi Claude. Chỉ đọc tài liệu/metadata/source text chính thức và ghi proposal/evidence `/tmp`.
- Nguồn game canonical dea0. Audio index giữ `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`, test `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`. Freeze8 audio evidence được giữ nguyên; Root có thể limited-thaw riêng contracts cho02 trong lúc proposal, không phải quyền ghi audio của06.
- Root gửi **đúng B0 này** Claude PRE trước mọi bootstrap/model download/generation. Khi PASS và Root dispatch cửa sổ CPU phù hợp,06 thực hiện đúng B0, không hỏi lại người dùng xác nhận chung. PASS literal không thay PRE kỹ thuật B0 hoặc QA bản thu.

## 1. Deliverable chính xác và không làm ở B0

Đề nghị tạo **tối đa bốn WAV candidate**, một file cho mỗi lời đã duyệt, trong `/tmp/mgl-opening-voice-b0/candidates/`; kèm manifest, numeric PCM checks, logs, provenance/license snapshots, actual duration và ghi chú audition. Chưa chuyển bất kỳ file nào vào public/source/release và chưa tự phát cho người dùng. Không thay chữ, không fake giọng thu trẻ thật và không chọn giọng robotic placeholder làm final.

B0 không thay GameAudio, AudioCueId, OpeningCueId/Plan, catalog producer hoặc UI/main/contracts. B06 runtime API/media-master/readiness/cancel/clock/caption/plan20–25s là PRE riêng tương lai. File child dưới đây là tên artifact để review, **không runtime cue ID thứ chín**.

## 2. Binding exact literal và diễn đọc

Nguồn literal đã Claude OVERALL PASS thực CLI0: `docs/coordination/narrative-campaign/mgl-opening-child-voice-01/01-literal-v1-pre-proposal.md`, SHA256 `2718917d09dd83455181791b9a6e0633b1eae7cf570bede77e9fc7946da56208`; result SHA256 `417b506ace181adfb73c4af0cccb78f44f99e302685211e50a4017fd5340c29c`; critic09 READY round1 `0aacaa354b69c90c75168df78d032fa017c7bbea5253904873cfb75508eb491b`.

| Artifact dự kiến | VO exact UTF-8, không nhãn subtitle | Ý đọc và đo cần giữ |
| --- | --- | --- |
| `01-an-a.wav` | `Mình lạc đường rồi.` | Tự nhủ, nhấn nhẹ “lạc đường”, cuối câu hạ tự nhiên; budget1,5–2,5s chỉ ước lượng. |
| `02-an-b.wav` | `Chẳng biết hỏi ai.` | Băn khoăn, nhấn nhẹ “hỏi”, không tuyệt vọng/khẳng định xóm vô nhân; budget1,5–2,5s ước lượng. |
| `03-child-count.wav` | `Một... hai... ba...` | Một lượt ba số rõ, trẻ đang mải đếm, không quỷ/hét/hát/khóc/cười; khoảng giữa số khoảng0,4–0,7s là gợi ý chưa đo; “ba” trọn âm, không cắt; budget2,5–4s ước lượng. |
| `04-an-c.wav` | `Ai còn ở trong xóm thế này?` | Sau tiếng trẻ mới băn khoăn, câu hỏi nội tâm tự nhiên, không gọi to hoặc nhận mặt ma; budget2,5–3,5s ước lượng. |

Ba dấu chấm ASCII giữ exact trong input; không đọc thành “chấm”, không thêm số tiếp/tiếng thì thầm/tên/biệt danh/sự tích. Cùng một preset cho cả ba An; có nhịp/nhấn khác theo ý câu nhưng không thêm lời. `[An nghĩ]` và `[Tiếng trẻ đếm ở cuối ngõ]` chỉ là subtitle/caption, **không input TTS**. Proposed literal manifest có SHA256 từng chuỗi tại `/tmp/mgl-opening-voice-b0-evidence/literal-manifest-proposed.json`.

Thứ tự truyện A→B→child→khoảng yên→C giữ nguyên. B0 xuất các clip tách rời, chưa ghép lịch20–25s hoặc nhét silence cho đủ24s. B06 phải đo và dựng một plan duy nhất sau này; không cộng child thành phim thứ hai. Nếu tự nhiên nhưng lệch budget, báo số thật để Root/01 xử lý; không ép tốc độ/cắt âm tiết/time-stretch hoặc đổi literal.

## 3. Phương pháp chọn: VieNeu v3 Turbo ONNX CPU, preset có sẵn

Chọn **thử nghiệm** VieNeu v3 Turbo local, không API hosted/v4, không clone/ref_audio người cụ thể. Model card công bố48 kHz, ONNX CPU/macOS và license Apache-2.0. GitHub/pinned source xác nhận ONNX CPU và preset, nhưng không có bảo đảm audition cho bốn câu này. `style` ở SDK này bị deprecated/ignored: không dùng `style='buồn'` rồi claim đã có diễn cảm. Không chèn emotion/nonverbal tags vào literal.

Nguồn primary đã đọc:

1. [Model card](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo/raw/main/README.md) và [model metadata](https://huggingface.co/api/models/pnnbao-ump/VieNeu-TTS-v3-Turbo?blobs=true).
2. [Repo chính thức](https://github.com/pnnbao97/VieNeu-TTS), [pyproject ở commit pin](https://raw.githubusercontent.com/pnnbao97/VieNeu-TTS/2e3532fd65c00fc1862cf8ba89f309899453b4f7/pyproject.toml), factory/v3turbo/onnx_runtime_lite source text cùng commit; [uv.lock](https://raw.githubusercontent.com/pnnbao97/VieNeu-TTS/2e3532fd65c00fc1862cf8ba89f309899453b4f7/uv.lock).
3. [Codec ONNX metadata](https://huggingface.co/api/models/OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX?blobs=true), [preset name metadata](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo/raw/61b85e3d937fbbacb387714180e8182823512523/gguf/voices/manifest.json).
4. [uv0.9.13 release metadata](https://api.github.com/repos/astral-sh/uv/releases/tags/0.9.13), [Python runtime mapping của uv pin](https://raw.githubusercontent.com/astral-sh/uv/0.9.13/crates/uv-python/download-metadata.json). Chỉ metadata/source text được tải hiện tại, không binary/model.

Model card còn nhắc SDK3.7.1/23 preset, repo hiện3.8.5/25 preset. Không dùng “latest/main” trong chạy thật; pin bên dưới là authority tái lập. Bản PyPI3.8.5 được đối chiếu metadata nhưng không trộn wheel PyPI với editable repo khác commit.

### 3.1. Pin công cụ và môi trường chỉ trong /tmp

| Thành phần | Pin đề nghị sau PRE |
| --- | --- |
| Kiến trúc | macOS arm64 hiện hành, CPUExecutionProvider, không CUDA/MPS/int8. |
| uv | `0.9.13`, tar aarch64-apple-darwin18.455.072 byte, SHA256 `9c594dce1c237e11680be2b6d1331448eeb6f8a1453fb851a66a40291bb624de`. |
| Python | CPython`3.12.12`, standalone build`20251120`, aarch64-apple-darwin install_only_stripped; SHA256 `9955ac87eff0d561e64920dc46fd8625912d2c2be4a53c66ad80125d6d9fbdb7` theo uv metadata pin. |
| SDK | Repo commit `2e3532fd65c00fc1862cf8ba89f309899453b4f7`, project version`3.8.5`; pyproject SHA256 `5a462e0ed54a79bde4db80c23a3030d556ab9e78f83ec48f7d06055c5527a0a8`. |
| Dependency lock | Cùng commit, uv.lock SHA256 `273840436d30ca658b6666d5d397db1f0655894ae15dcede794bdf002b7db77f`; không resolve phiên bản mới/không tự sửa lock. |

Mac hiện có Python3.15.2 và system Python3.9.6; chưa thấy uv hoặc Python3.11/3.12 trong PATH. Không dùng thẳng3.15 rồi compile ngầm dependency hoặc cài Homebrew/global. B0 sau PRE cho phép bootstrap đúng uv/Python pin vào `/tmp/mgl-opening-voice-b0/tools/` và tạo venv riêng; checksum sai hoặc binary không tương thích thì STOP, không tự nâng phiên bản.

Dependency quan trọng theo lock cho Python3.12/macOS gồm onnxruntime1.24.4, numpy2.3.4, huggingface-hub1.13.0, sea-g2p0.9.1, soundfile0.13.1, soxr1.0.0, kaldi-native-fbank1.22.3, tokenizers0.22.2, PyYAML6.0.3, gradio5.49.1, librosa0.11.0. **Full lock mới là pin transitive**, không phải chỉ list này. Cài core bằng locked environment, không extras cuda/legacy/pdf/watermark/finetune/dev; không chạy web UI/server. Repo có default-groups rỗng nhưng phải kiểm thực tế installed set và interpreter path trước inference.

Đặt project venv, UV cache, managed Python, HF_HOME/HF_HUB_CACHE, XDG_CACHE_HOME, NUMBA_CACHE_DIR, TMPDIR trong `/tmp/mgl-opening-voice-b0/`; `PYTHONNOUSERSITE=1`, không import site-package global hoặc sửa game package.json/package-lock. CWD tool source riêng `/tmp`, không CWD repo game. Lưu uv/Python/package versions, lock hash và installed inventory vào setup manifest. Nếu lock không cài được nguyên trạng, lưu lỗi và STOP; không bỏ dependency/pin để “chạy được”.

### 3.2. Pin model và dung lượng — CHƯA DOWNLOAD

- TTS repo `pnnbao-ump/VieNeu-TTS-v3-Turbo` revision **`61b85e3d937fbbacb387714180e8182823512523`**; lấy đúng7 file trong **`onnx_update/`** cho đường SDK `precision='fp32'`: config, tokenizer, prefill/decode/acoustic graphs, backbone shared.data, heads.npz.
- Codec repo `OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX` revision **`ceff0d0749bfb3fa2d61149794ec6feef0d1e1ae`**; đúng6 file codec được engine kê khai (decode full/step/shared, metadata và encode graph/data). Encoder nằm trong allowlist vì SDK fetch list chung, **không gọi cloning**.
- Tổng13 file theo metadata: **565.973.151 byte ≈539,75 MiB**, không gồm tool/venv. File list, size, LFS SHA256 hoặc Git blob ID có tại `selected-model-manifest.json` trong evidence. Không tải cả model repo, GGUF, safetensors, nano, speaker encoder hoặc denoiser ngoài allowlist.
- LFS file: bắt buộc khớp bytes+SHA256 metadata. JSON nhỏ: khớp bytes+Git blob hash từ commit pin và ghi thêm SHA256 thực sau download. Sai/thiếu bất kỳ file bắt buộc thì STOP, không fetch lại từ main hoặc repo dự phòng.
- Network prep sau PRE chỉ tải code/tool/deps/models công khai theo pin, không gửi literal để TTS từ xa. Giới hạn toàn bootstrap+venv+model download2 GiB và scratch4 GiB; kiểm free space/content-length, vượt giới hạn thì báo Root. Không install/download âm thầm ngoài allowance.

### 3.3. Loader và proof không mạng lúc synthesis

SDK source có helper hf_hub_download không truyền revision; **chỉ ghi pin trên giấy là chưa đủ**. Phương án sau PRE:

1. Prep tải13 artifact đúng immutable revision vào các thư mục model dưới `/tmp`, xác minh manifest trước inference. SDK source/lock ở commit pin, không patch vendor/model graph.
2. Cho Vieneu chạy `mode='v3turbo'`, `device='cpu'`, `backend='onnx'`, `precision='fp32'`, `onnx_dir` local và backbone_repo local root. Public wrapper không forward codec_dir, nên harness loader dùng allowlist map **chỉ** các request codec được kê khai sang file local đã kiểm; unknown repo/subfolder/filename bị từ chối. Đây là chuyển đường dẫn tải, không thay model/DSP.
3. Bật HF_HUB_OFFLINE/TRANSFORMERS_OFFLINE, process guard không mạng. Máy có `/usr/bin/sandbox-exec`: đề nghị chạy generation trong sandbox riêng deny network, deny write ngoài scratch canonical `/private/tmp/mgl-opening-voice-b0/` (allow scratch và stdout/stderr đã mở; không thay cấu hình mạng hệ thống). Kiểm guard ở setup sau PRE bằng một request local bị deny có log; guard không hoạt động thì STOP trước synthesis.
4. Mọi hidden phonemizer/model request chưa nằm trong allowlist phải fail, lưu đường dẫn/lỗi và báo Root; không tự download bổ sung hoặc đổi engine. Không dùng `trust_remote_code`, hostedAPI, speechSynthesis hoặc gửi ref_audio.

Không khẳng định proof offline đã có hôm nay. B0 runtime game không chứa TTS/model/python/venv/network — nếu sau này promote thì chỉ các media asset đã QA, qua PRE B06/packaging riêng.

## 4. Preset candidate và lời hứa chất lượng có giới hạn

- **An:** dùng default preset cố định của package voice JSON thuộc SDK commit pin, `voice=None` cho cả A/B/C; log canonical voice ID, preset-data hash/alias và label ngay khi load. Không chọn lại voice giữa ba câu hoặc đoán một ID mới nếu lookup khác. Default này là lựa chọn candidate, không thêm giới tính/tuổi/giọng vùng thành story fact.
- **Child candidate:** thử đúng preset có sẵn tên **`Trúc Ly`**; metadata preset liệt kê phong cách tự nhiên nhưng **không ghi là giọng trẻ**. Vì vậy đây chỉ là phép thử một chất giọng khác An, chưa bảo đảm nghe như trẻ. Nếu preset không có trong SDK pin hoặc audition nghe adult/robotic/giả quỷ thì **REJECT/STOP**, không sửa pitch/formant để giả trẻ, không đổi tên thành “trẻ thật” hoặc tự chọn voice khác.
- Không clone người cụ thể; không ref_audio, không tải sample người thật hoặc enroll voice. Các tên trên chỉ dùng nhận preset trong công cụ, không yêu cầu mô phỏng cá nhân ngoài game.
- Repo/model/codec **công bố Apache-2.0**; lưu LICENSE/model card/NOTICE tương ứng và provenance của preset/model. Đây không là bảo đảm quyền cho mọi dữ liệu bên thứ ba hoặc chứng nhận chất lượng/diễn viên thật. B0 chỉ candidate nội bộ; promotion/distribution sau này phải giữ hồ sơ license/nguồn theo quy trình sản phẩm.
- `/usr/bin/say` có Linh vi_VN nhưng chưa audition/asset-license verification; **không dùng làm fallback final** khi VieNeu lỗi. Không biến thiếu công cụ/giọng thành beep/noise/text+ambience rồi báo opening đủ VO.

## 5. Trình tự thực hiện sau B0 PRE PASS và Root dispatch

1. Root ghi PRE/ledger, chốt cửa sổ CPU tránh chồng PCM/QA hoặc writer đang dùng bằng chứng. B0 không tự thaw source hoặc sửa authority. Guard audio/nguồn trước/sau như mục8.
2. Setup tool/venv/model đúng pin, kiểm logs/bytes/checksums/license và offline guard; chưa synthesis trước mọi prerequisite đạt.
3. Load một engine CPU, **threads=2**, không song song workers; xác nhận actual sample rate48.000, backend ONNX và module path trong scratch. `babble_retries=0` để không có các take/extra lời sinh ngầm. Không mở server/UI.
4. Gọi public infer **đúng bốn lần** theo A/B/child/C, exact literal. Cấu hình khởi đầu thống nhất: temperature0.8, top_k25, top_p0.95, repetition_penalty1.2, max_new_frames100; fixed NumPy seed1701/1702/1703/1704, ghi reproducibility là best-effort, không hứa bit-exact cross-machine. Không truyền style/emotion tags/speed. `ref_audio=None`, `denoise=False`, preset refs có sẵn, `apply_watermark=False` vì không cài optional watermark/torch; manifest ghi rõ TTS-generated, không che nguồn synthetic.
5. SDK có normalize/chunk/join theo punctuation, nên đo cả im lặng do SDK tạo; không giả định dấu... tự ra0,4–0,7s. Mỗi call deadline120s, whole stage tối đa10 phút; hết hạn dừng tiến trình sở hữu, giữ log/partial status, không để background task chạy tiếp hoặc tự retry.
6. Ghi **một WAV float32 mono48 kHz cho mỗi candidate** giữ nguyên waveform SDK (không limiter/normalization/reverb/panning/pitch/speed/denoise hậu kỳ). Giữ raw để numeric checks không che lỗi. Chưa master/mix/encode cho runtime. Nếu cue fail không tạo file giả hoặc empty placeholder; manifest ghi failed/no file, không báo đủ4.
7. Đo/kiểm bốn file và đọc manifest lại. Không re-synthesize, chọn take khác, chỉnh dấu hoặc bổ sung voice ngoài đúng4 calls trong lượt B0 này. Có lỗi thì handoff failed candidates và STOP, Root chốt scope/take tiếp theo.

## 6. Numeric PCM, duration, ngắt/nhấn và output manifest

Với mỗi file thật sau PRE:

- Kiểm RIFF/WAVE format, mono,48 kHz,float32, frame count>0, finite100%, duration=`frames/48000`; SHA256/bytes. Flag empty/NaN/Infinity hoặc |sample|≥1 (clipping risk) thành technical failure, không auto-normalize để làm pass. Peak gần0 cần headroom warning cho B06, không tự bù gain.
- Peak dBFS/RMS/DC mean/crest/leading-trailing silence, count samples gần full-scale, min/max; active span ở absolute−60 dBFS và20ms RMS/hop5ms được định nghĩa rõ. Không gọi RMS tốt là tiếng Việt đúng hoặc tự nhiên.
- Đánh dấu actual onset/offset và các gap trong child; năng lượng ba cụm không tự chứng minh đúng ba từ — còn phải nghe literal. Giữ trọn âm “ba” và tự nhiên các âm cuối; không trim hoặc chèn zero để fake gap/duration. Ba An cần nhấn/ngắt khác theo nghĩa, không monotone cùng một mẫu.
- Report raw total/active duration, measured gaps và chênh so budget **ước lượng**; **không time-stretch, tốc độ lời hoặc thêm silence cho đủ20–25s**. B0 không xuất production timestamp/cue schedule/OpeningPlan hoặc media epoch.
- Manifest mỗi entry: literal exact+SHA, approved literal/review hashes, planned artifact name, actual file/format/frame/metrics, actual preset canonical/alias+hash, engine/backend/CPU threads, SDK/tool/model revisions+all file hashes/license, seeds/sampling args, generation UTC/start-end/wall, preprocessing/chunk/pause metadata nếu quan sát được, numeric result, audition result/reviewer và limitations.
- Cấp tổng:4 expected/actual/failed; all allowlisted input files, dependency lock+installed set, network-denial log, source guard, raw stdout/stderr và exit codes. Không invent command Exit0 hoặc file path nếu generation chưa tạo thành công.

Các số đo và candidate sau B0 chưa là acoustic target của full game. B06 phải review mix giọng An/child/ambience/ducking nếu có, clipping/loudness/clock/cancel/readiness/subtitle và Windowsfile:// trên actual assets; không tái sử dụng PRE A sáu cue để tự nối VO.

## 7. Auditory QA và fallback STOP

**Không có nghe thực thì không claim natural, trẻ em, rõ từng chữ, nhấn đúng hoặc final.** Toolset hiện tại chưa cung cấp một bằng chứng rằng06 có thể trực tiếp nghe đánh giá WAV; gọi afplay/chạy phân tích số hoặc nhìn waveform không thay được audition. Không phát file cho người dùng/đính kèm ảnh/audio tự ý chỉ để xin họ nghe hộ.

B0 vẫn có thể handoff trạng thái **CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED**, với giới hạn này rõ ràng, để Root/05 tổ chức kênh nghe được phép. Chỉ sau reviewer nghe thật mới đánh dấu exact literal, phát âm/dấu, nhấn/ngắt, câu hỏi/nội tâm khác nhau, child một lượt tự nhiên khôngdemon, không ad-lib và không cắt âm. Nếu chưa có kênh nghe, **STOP promotion/B06 asset readiness**, không gọi candidate là final. Khi audition reject, giữ failed version/log, không thay literal hoặc tự chọn robotic fallback.

Nếu setup/download/offline guard/model/voice prerequisite lỗi: report tên bước/lệnh/Exit và những file thật đã có; STOP trước bước kế. Nếu duration/biểu diễn không fit literal review, Root/01/06 quay lại đúng phần thay đổi; không ép tiếng hoặc kéo khung đen. Không đổi một quyết định nội dung đã duyệt chỉ vì TTS khó đọc.

## 8. Guard, phạm vi ghi và tiêu chí PRE

Trong lượt proposal: chỉ `/tmp/mgl-opening-voice-b0-proposal.md` và evidence metadata/source-text/guard; **không file WAV/model binary/venv hoặc source game write**. Trước research đã khớp44 metadata+inventory31 Freeze8.

Root đã cho02 riêng append contracts types (không đổi GameAudio). Đây là authorized exception: cuối lượt kiểm43 existing tệp ngoài contracts giữ byte+mtime+size và audio42ca/testf420 giữ; inventory mới đối chiếu authorized growth riêng. Contracts append đã hoàn tất đúng hash8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b; xác nhận AudioCueId/GameAudio không đổi, không báo external conflict hoặc revert. Root tiếp tục cho01 đúng hai NEW paths content/cutscene-text.ts và content/cutscene-text.test.ts; inventory tăng31→33 theo dispatch là authorized, không phải quyền ghi của06. Guard ghi riêng các file mới đang có (có thể31/32/33 theo thời điểm), không tự coi producer hoàn tất. Không nhận Freeze8 nguyên44/inventory31 bất biến sau các append hợp lệ; evidence Freeze8 lịch sử giữ nguyên.

Sau B0 PRE và lúc thực hiện lại đọc fresh authority/lease/literal hashes. Source root game luôn read-only cho B0; scratch không tạo file vào game repo. Các download/setup/generation phải có logs, hash và CPU/disk/time bound như trên. Nếu cần đổi engine/preset/phương pháp/định dạng hoặc vượt bound thì STOP phần đổi để Root review đúng scope, không coi PASS literal bao trùm.

**Đề nghị Claude chốt PASS/BLOCKED riêng B0:** four-local-candidate workflow, tools/model pins, allowlist/offline generation, no clone/no runtime dependencies, literal exact/natural performance constraints, duration/PCM/provenance/QA limitations/fail-closed. PRE này không bao gồm B06/clock/runtime hoặc nghiệm thu natural voice.

**06 STOP proposal sau đọc lại và hash; Root thực hiện Claude PRE B0 trước bất kỳ generation nào.**

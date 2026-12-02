Please review this concrete plan to generate FOUR LOCAL CANDIDATE Vietnamese speech clips for a horror-game opening. Identify technical errors, unsupported SDK arguments, reproducibility/resource/offline failures, unclear stop criteria or mismatches with the content, then conclude OVERALL PASS or OVERALL BLOCKED for this exact candidate-only workflow. This is a technical review before any environment install, model download or synthesis. No tools are available; judge the pasted proposal and actual pinned SDK source below, without claiming execution, listening or provenance authentication. Internal task labels are labels only.

Scope: isolated scratch directory under /tmp; pinned local tool/Python/dependency lock/model artifacts; public preset synthesis of three short An lines and one child-count candidate; local WAV plus manifest/numeric measurements. NO game/source/public/release writes, NO production dependencies, NO game runtime network/TTS, NO clone of a specific person, NO voice/model modifications, NO asset promotion or claim of natural/child voice without actual auditory review. Child preset is explicitly an unproven experiment and may be rejected. Spoken text/content and reading directions are fixed below; no script changes or fabricated timing.

All tools/download/CPU/disk/time limits and fail-closed conditions in the proposal are binding for this candidate experiment. Four infer calls only, no hidden retries. Numeric waveform checks are not pronunciation/naturalness proof. Existing full-game and media API work is outside scope. Please perform the review now.

TECHNICAL PROPOSAL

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



PINNED SOURCE / METADATA selected-model-manifest.json
```
{
  "v3Repo": "pnnbao-ump/VieNeu-TTS-v3-Turbo",
  "v3Revision": "61b85e3d937fbbacb387714180e8182823512523",
  "codecRepo": "OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX",
  "codecRevision": "ceff0d0749bfb3fa2d61149794ec6feef0d1e1ae",
  "files": [
    {
      "rfilename": "onnx_update/config.json",
      "blobId": "9d6c81dbafafaf833371207f5efe35664cb917ba",
      "size": 2152
    },
    {
      "rfilename": "onnx_update/tokenizer.json",
      "blobId": "5c9785c19639481f69f407f8b96859f0ea0d65af",
      "size": 22320
    },
    {
      "rfilename": "onnx_update/vieneu_acoustic_cached.onnx",
      "blobId": "23b4642fbf8940ce2abaf8e052065925e1c79680",
      "size": 7207223,
      "lfs": {
        "sha256": "f631e3387c788c3d8b9a5ac5df94952af5bc4c4d1049ff8a751e76a246fff2d4",
        "size": 7207223,
        "pointerSize": 132
      }
    },
    {
      "rfilename": "onnx_update/vieneu_backbone_shared.data",
      "blobId": "861bb38eec7ee27055285e74fd847a4994194ba9",
      "size": 415319040,
      "lfs": {
        "sha256": "c7c072193db33d0542457e2612c7272c44c4279d1cafaf0aa4c379964911db2f",
        "size": 415319040,
        "pointerSize": 134
      }
    },
    {
      "rfilename": "onnx_update/vieneu_decode_step.onnx",
      "blobId": "f7f4dc384f86f01cc0fbd941aeee12215038edca",
      "size": 306134,
      "lfs": {
        "sha256": "bedc379cea61ea5d616312750d95ad3924e055856662d19187a889a5edc24ceb",
        "size": 306134,
        "pointerSize": 131
      }
    },
    {
      "rfilename": "onnx_update/vieneu_prefill.onnx",
      "blobId": "d132cbac82e9a5771d1a391b8403cc0ae0b5714d",
      "size": 324499,
      "lfs": {
        "sha256": "27f8b064f6b57b5448e95d095f1959588c005d614678045c2b97ecccf3b7a0f7",
        "size": 324499,
        "pointerSize": 131
      }
    },
    {
      "rfilename": "onnx_update/vieneu_v3_heads.npz",
      "blobId": "5aacf07cb1e45ec1182b60a5cac66be997e12307",
      "size": 52219622,
      "lfs": {
        "sha256": "fb22484baa424bbb775133a6e5f0d00d6299b2b256fbe3312a864b85b9aed01e",
        "size": 52219622,
        "pointerSize": 133
      }
    },
    {
      "rfilename": "codec_browser_onnx_meta.json",
      "blobId": "886953a56489516b847b7c1c953bde063eb78faa",
      "size": 17036
    },
    {
      "rfilename": "moss_audio_tokenizer_decode_full.onnx",
      "blobId": "364cf6154c209cc8f709e8931dc9e21dc94132f7",
      "size": 681902,
      "lfs": {
        "sha256": "0fbbafe3fd4afa2a019af5c5ced204af6e2d1db044fa40f021525d2aee95b4ac",
        "size": 681902,
        "pointerSize": 131
      }
    },
    {
      "rfilename": "moss_audio_tokenizer_decode_shared.data",
      "blobId": "435aa9e8047313a6ceaaa643a4ee754317719719",
      "size": 44198912,
      "lfs": {
        "sha256": "e69d52e0f4e84ca27850557ee54face46632d3a5a16c89bd246c7c408466dcad",
        "size": 44198912,
        "pointerSize": 133
      }
    },
    {
      "rfilename": "moss_audio_tokenizer_decode_step.onnx",
      "blobId": "c1eee2aaf1dbcb551c0adfdc87722cbe5c90a004",
      "size": 351400,
      "lfs": {
        "sha256": "9527c86a29e1837edec1f74db57d5eeaadb3a715af3382703566460afed25855",
        "size": 351400,
        "pointerSize": 131
      }
    },
    {
      "rfilename": "moss_audio_tokenizer_encode.data",
      "blobId": "2ee3e74a1b956b8472c149cda271d85f0d737eab",
      "size": 44507136,
      "lfs": {
        "sha256": "aa751265b2bab2887eac224484546b194875aa7494b607115439b3dc6b228a2c",
        "size": 44507136,
        "pointerSize": 133
      }
    },
    {
      "rfilename": "moss_audio_tokenizer_encode.onnx",
      "blobId": "e7b213e4b35bc4fe7d975829bc2234048bb4bab0",
      "size": 815775,
      "lfs": {
        "sha256": "eadea4a645abdcf98714c7aead122ee2ce7da6e080f9f80b977cd1ca8e19473a",
        "size": 815775,
        "pointerSize": 131
      }
    }
  ],
  "totalBytes": 565973151,
  "downloaded": false
}

```


PINNED SOURCE / METADATA remote-pyproject.toml
```
[build-system]
requires = ["setuptools>=61.0", "wheel"]
build-backend = "setuptools.build_meta"

[tool.uv]
index-strategy = "unsafe-best-match"
required-environments = [
    "sys_platform == 'win32' and platform_machine == 'AMD64'",
    "sys_platform == 'linux' and platform_machine == 'x86_64'",
    "sys_platform == 'darwin' and platform_machine == 'arm64'",
]
override-dependencies = [
    "nvidia-nccl-cu12; sys_platform == 'linux'",
]
# uv mặc định cài nhóm `dev`; đặt rỗng để `uv sync` chỉ cài core torch-free.
# Muốn dev/test: `uv sync --group dev`. Muốn dev GPU đầy đủ: `uv sync --group gpu`
default-groups = []

[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cu128"
explicit = true


[[tool.uv.index]]
name = "pypi"
url = "https://pypi.org/simple"

[[tool.uv.index]]
name = "llama-cpp-metal"
url = "https://abetlen.github.io/llama-cpp-python/whl/metal/"
explicit = true

[project]
name = "vieneu"
version = "3.8.5"
description = "Advanced on-device Vietnamese TTS with instant voice cloning"
readme = "README_PYPI.md"
license = { file = "LICENSE" }
classifiers = [
    "Development Status :: 4 - Beta",
    "Intended Audience :: Developers",
    "Intended Audience :: Science/Research",
    "License :: OSI Approved :: Apache Software License",
    "Programming Language :: Python :: 3.10",
    "Programming Language :: Python :: 3.11",
    "Programming Language :: Python :: 3.12",
    "Programming Language :: Python :: 3.13",
    "Topic :: Multimedia :: Sound/Audio :: Speech",
    "Topic :: Scientific/Engineering :: Artificial Intelligence",
    "Operating System :: OS Independent",
]
keywords = [
    "text-to-speech",
    "tts",
    "vietnamese",
    "voice-cloning",
    "speech-synthesis",
    "real-time",
    "on-device"
]
authors = [
    { name = "Phạm Nguyễn Ngọc Bảo", email = "pnnbao@gmail.com" }
]
requires-python = ">=3.10"
# Minimal, TORCH-FREE core. `pip install vieneu` runs VieNeu-TTS v3 Turbo on CPU
# via ONNX Runtime. GPU (v3 Turbo PyTorch backend): `pip install vieneu[cuda]`;
# legacy backends (llama-cpp, lmdeploy, librosa, neucodec) live in the [legacy] extra.
dependencies = [
    "sea-g2p>=0.9.1", # phonemizer (Rust, torch-free) — cần hàm punc_norm() (>=0.7.11)
    "onnxruntime>=1.20.0", # runs the v3 transformers + MOSS codec
    "numpy",
    "soundfile", # audio I/O
    "soxr", # lightweight resampling for voice cloning
    "kaldi-native-fbank>=1.20", # speaker-encoder fbank front-end (torch-free voice cloning)
    "tokenizers>=0.20", # phoneme tokenizer (torch-free)
    "huggingface_hub", # fetch ONNX / config / tokenizer / voices
    "PyYAML", # gradio config.yaml
    "gradio>=5.49.1", # web UI (vieneu-web)
    "librosa>=0.11.0",
    # NOTE: audio watermarking is opt-in via `pip install vieneu[watermark]` (resemble-perth,
    # needs torch/torchaudio). The PyPI package literally named `perth` is an unrelated
    # threading helper and must NOT be listed here (issue #191).
]

[project.urls]
"Homepage" = "https://github.com/pnnbao97/VieNeu-TTS"
"Repository" = "https://github.com/pnnbao97/VieNeu-TTS"
"Bug Tracker" = "https://github.com/pnnbao97/VieNeu-TTS/issues"
"Documentation" = "https://github.com/pnnbao97/VieNeu-TTS/blob/main/README.md"
"Source Code" = "https://github.com/pnnbao97/VieNeu-TTS"
"Changelog" = "https://github.com/pnnbao97/VieNeu-TTS/releases"

[project.optional-dependencies]
legacy = [
    "torch",
    "torchaudio",
    "transformers",
    "neucodec>=0.0.4",  
    "accelerate; sys_platform == 'darwin'",
]

# PDF text extraction. Separate from core to keep the minimal install torch-free.
# Install with: pip install vieneu[pdf]
pdf = [
    "PyMuPDF>=1.25.0",
]

# Optional Resemble Perth audio watermark (needs torch + torchaudio; Perth runs at 32 kHz,
# so 48 kHz v3 output is resampled 48k→32k→48k around the watermark step).
# Install with: pip install vieneu[watermark]
watermark = [
    "resemble-perth>=1.0.1",
]

# v3 Turbo on CUDA (PyTorch backend) — what the docker/Dockerfile.gpu image installs.
# Install with: uv sync --extra cuda   (or: pip install vieneu[cuda])
cuda = [
    "transformers",
    "safetensors",
    "torch==2.8.0",
    "torchaudio==2.8.0",
]

# LoRA fine-tuning of v3 Turbo (finetune/): GPU only.
# Install with: uv sync --extra finetune   (or: pip install vieneu[finetune])
finetune = [
    "torch",
    "transformers",
    "peft>=0.13",
    "accelerate",
    "safetensors",
    "pyarrow",
]

[dependency-groups]
dev = [
    "pytest",
    "pytest-asyncio",
    # Test-only deps for the GPU/standard/xpu backend tests (NOT in the runtime
    # install — `pip install vieneu` stays minimal/torch-free). CI installs the dev
    # group, so these tests can import librosa/transformers/neucodec-based engines.
    "librosa>=0.11.0",
    "transformers",
    "neucodec>=0.0.4",
]
gpu = [
    "neucodec>=0.0.4",
    "torch==2.8.0",
    "torchaudio==2.8.0",
    "datasets>=3.2.0",
    "transformers; sys_platform == 'darwin'",
    "accelerate; sys_platform == 'darwin'",
    "trafilatura>=2.0.0",
]

[tool.pytest.ini_options]
testpaths = ["tests"]   # finetune/tests runs in its own process (see tests/test_finetune_lora.py)
pythonpath = ["src"]

[project.scripts]
vieneu-web = "apps.gradio_main:main"
vieneu-stream = "apps.web_stream:main"

[tool.setuptools]
package-dir = {"" = "src", "apps" = "apps", "examples" = "examples"}

[tool.setuptools.packages.find]
where = ["src", "."]
include = ["vieneu*", "vieneu_utils*", "apps*", "examples*"]

[tool.setuptools.package-data]
vieneu = ["assets/*.json", "assets/samples/*"]
examples = ["audio_ref/*.wav", "srt/*.srt"]  # samples the Gradio app (vieneu-web) offers

[tool.uv.sources]
torch = [
    { index = "pytorch", marker = "sys_platform != 'darwin'" },
    { index = "pypi", marker = "sys_platform == 'darwin'" }
]
torchaudio = [
    { index = "pytorch", marker = "sys_platform != 'darwin'" },
    { index = "pypi", marker = "sys_platform == 'darwin'" }
]
```


PINNED SOURCE / METADATA remote-src_vieneu_factory.py
```


def Vieneu(mode="v3turbo", **kwargs):
    """
    Factory function for VieNeu-TTS.

    Args:
        mode: 'v3turbo' (DEFAULT) — VieNeu-TTS v3 Turbo, 48 kHz. CPU runs torch-free
              via ONNX Runtime; GPU uses PyTorch. Works with the minimal install.
              'v3nano' — VieNeu-TTS v3 Nano, 24 kHz, ONNX/CPU only, torch-free. A
              48M-parameter flow model for WEAK CPUs where v3 Turbo is too slow.
              Preset voices + voice cloning; English / code-switched text is
              noticeably weaker than v3 Turbo. Pick it only when Turbo can't keep up.
              Other modes need extras (``pip install vieneu[gpu]``):
              'standard' (CPU/GPU-GGUF), 'fast' (GPU-LMDeploy), 'turbo'/'turbo_gpu',
              'remote' (API), 'xpu' (Intel GPU).
        **kwargs: Arguments for chosen class

    Returns:
        BaseVieneuTTS: An instance of a VieNeu-TTS implementation.
    """
    match mode:
        case "v3turbo":
            from .v3turbo import V3TurboVieNeuTTS
            return V3TurboVieNeuTTS(**kwargs)
        case "v3nano":
            from .v3nano import V3NanoVieNeuTTS
            return V3NanoVieNeuTTS(**kwargs)
        case "remote" | "api":
            from .remote import RemoteVieNeuTTS
            return RemoteVieNeuTTS(**kwargs)
        case "fast" | "gpu":
            from .fast import FastVieNeuTTS
            return FastVieNeuTTS(**kwargs)
        case "turbo":
            from .turbo import TurboVieNeuTTS
            return TurboVieNeuTTS(**kwargs)
        case "turbo_gpu":
            from .turbo import TurboGPUVieNeuTTS
            return TurboGPUVieNeuTTS(**kwargs)
        case "xpu":
            try:
                from .core_xpu import XPUVieNeuTTS
                return XPUVieNeuTTS(**kwargs)
            except Exception as e:
                raise RuntimeError(f"Failed to load XPU backend. Ensure Intel GPU drivers and torch.xpu are installed: {e}") from e
        case "standard":
            from .standard import VieNeuTTS
            return VieNeuTTS(**kwargs)

```


PINNED SOURCE / METADATA remote-src_vieneu_v3turbo.py
```
"""
VieNeu-TTS v3 Turbo backend (PyTorch).
======================================
    from vieneu import Vieneu
    tts = Vieneu(mode="v3turbo")
    wav = tts.infer("Xin chào", ref_audio="ref.wav")   # clone a voice
    wav = tts.infer("Xin chào", voice="Xuân Vĩnh")     # preset voice
    tts.save(wav, "out.wav")

``style`` is DEPRECATED on v3 Turbo: the speaking style is already implied by the
reference voice (speaker embedding + reference codes), so generation is always the
natural style. The argument is still accepted everywhere for backward compatibility,
but it is ignored.
"""
import logging
import threading
from pathlib import Path
from typing import Any, Dict, Generator, List, Optional, Tuple, Union

import numpy as np

from .base import BaseVieneuTTS
from ._v3_turbo_engine.rep_history import DEFAULT_REP_WINDOW
from vieneu_utils.phonemize_text import (
    phonemize_text_with_emotions,
    normalize_to_chunks_v3_with_gaps,
)
from vieneu_utils.core_utils import (
    join_audio_chunks,
    gaps_to_silence,
    max_expected_frames,
    pause_pad_samples,
    BABBLE_MAX_RETRIES,
    strip_encoder_pad_frame,
)


def _cap_frames(sampling: dict, cap: int) -> dict:
    """Bản sao ``sampling`` với ``max_new_frames`` chặn trên bởi ``cap``.

    Chặn phần "nói thêm" khi stop token bắn trượt trên chunk ngắn (xem
    :func:`vieneu_utils.core_utils.max_expected_frames`); chunk dài không bị
    ảnh hưởng vì cap luôn vượt ``max_new_frames`` mặc định.
    """
    out = dict(sampling)
    out["max_new_frames"] = min(out.get("max_new_frames", 300), cap)
    return out

logger = logging.getLogger("Vieneu.V3Turbo")


def _featured_rank(v: dict) -> Optional[int]:
    """``featured`` from a voices JSON entry as a positive int, else ``None``."""
    try:
        r = int(v.get("featured"))
    except (TypeError, ValueError):
        return None
    return r if r > 0 else None


def sorted_voices(presets: Dict[str, dict]) -> List[Tuple[str, dict]]:
    """``(name, entry)`` pairs: editors' picks first (by ``featured`` rank), then the
    rest in insertion order."""
    return sorted(presets.items(),
                  key=lambda kv: (kv[1].get("featured") is None, kv[1].get("featured") or 0))


def voice_label(name: str, v: dict) -> str:
    """Dropdown / CLI label: ``⭐ Name — description`` for editors' picks."""
    label = f"{name} — {v['description']}" if v.get("description") else name
    return f"⭐ {label}" if v.get("featured") is not None else label


class V3TurboVieNeuTTS(BaseVieneuTTS):
    """VieNeu-TTS v3 Turbo (PyTorch)."""

    @staticmethod
    def _preclean_reference_audio(
        ref_audio: Union[str, Path],
        *,
        top_db: int = 30,
        out_path: Optional[Union[str, Path]] = None,
    ) -> str:
        """Trim silence at the edges and save a cleaned reference clip.
        """
        import os
        import tempfile
        import soundfile as sf

        src = Path(ref_audio)
        if not src.exists():
            return str(src)

        wav, sr = sf.read(str(src), dtype="float32", always_2d=False)
        if getattr(wav, "ndim", 1) > 1:
            wav = wav.mean(axis=1)
        wav = np.asarray(wav, dtype=np.float32)

        try:
            import librosa
            wav_trimmed, _ = librosa.effects.trim(wav, top_db=top_db)
        except Exception:
            nonzero = np.flatnonzero(np.abs(wav) > 1e-5)
            if nonzero.size == 0:
                wav_trimmed = wav
            else:
                start = max(int(nonzero[0]) - int(0.01 * sr), 0)
                end = min(int(nonzero[-1]) + int(0.01 * sr), len(wav))
                wav_trimmed = wav[start:end]

        if out_path is None:
            tmp_kwargs = {"prefix": "temp_clone_optimized_", "suffix": ".wav"}
            try:
                secure_dir = Path.home() / ".cache" / "vieneu" / "tmp"
                secure_dir.mkdir(parents=True, exist_ok=True)
                try:
                    secure_dir.chmod(0o700)
                except OSError:
                    pass
                fd, out_path = tempfile.mkstemp(dir=str(secure_dir), **tmp_kwargs)
            except (OSError, RuntimeError) as e:
                # ~/.cache can be unwritable (Windows "[WinError 5] Access is
                # denied" from folder ACLs or antivirus, read-only home, no home
                # at all). Fall back to the system temp dir: mkstemp still
                # creates the file with O_EXCL and mode 0600, so it stays safe.
                logger.warning(
                    "Cannot use ~/.cache/vieneu/tmp for the cleaned reference (%s); "
                    "using the system temp directory instead.", e,
                )
                fd, out_path = tempfile.mkstemp(**tmp_kwargs)
            os.close(fd)
            out_path = Path(out_path)

        sf.write(str(out_path), wav_trimmed, sr)
        return str(out_path)

    def __init__(
        self,
        backbone_repo: str = "pnnbao-ump/VieNeu-TTS-v3-Turbo",
        model_subfolder: str = "update",
        moss_tokenizer: str = "OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano",
        device: str = "auto",
        dtype: str = "auto",
        backend: str = "auto",   # "auto" → ONNX on CPU, PyTorch on GPU; "onnx"|"pytorch" to force
        onnx_repo: Optional[str] = None,
        onnx_dir: Optional[str] = None,
        precision: str = "fp32",   # ONNX/CPU backbone: "fp32" (mặc định, chất-lượng-tối-đa) | "int8" (nhanh ~3x/frame, nhỏ 4x; cần CPU hỗ trợ VNNI để không bị méo)
        onnx_subfolder: Optional[str] = None,   # override thủ công subfolder; None → suy từ `precision`
        threads: int = 0,   # ONNX/CPU intra-op threads; 0 = mặc định engine (~nhân vật lý, cap 8). Đặt số cụ thể để tinh chỉnh.
        max_batch_size: int = 32,   # GPU/PyTorch: trần số chunk gộp vào một forward (static batching). Batch thực = min(số_chunk, max_batch_size). Bỏ qua trên CPU/ONNX.
        max_streams: int = 16,   # GPU/PyTorch: số luồng `infer_stream` phục vụ đồng thời (continuous batching, một CUDA graph). Đo trên RTX 3060: 8 luồng chunk đầu ~135 ms, 16 ~200 ms, 32 ~260 ms. Bỏ qua trên CPU/ONNX.
        babble_retries: int = BABBLE_MAX_RETRIES,   # chunk <= 3 tiếng mà "nói thêm" (nhiều cụm âm hơn số tiếng) thì sinh lại tối đa N lần; 0 = tắt
        **kwargs: Any,
    ):
        super().__init__()
        self.sample_rate = 48_000
        self.babble_retries = max(0, int(babble_retries))

        # `precision` chỉ áp cho đường ONNX/CPU (chọn subfolder graph int8 vs fp32).
        # Đường PyTorch/GPU dùng torch fp32/bf16, không liên quan.
        if onnx_subfolder is None:
            onnx_subfolder = {"int8": "onnx_int8", "fp32": "onnx_update"}.get(str(precision).lower(), "onnx_update")

        if device in (None, "auto"):
            try:
                import torch
                dev_type = "cuda" if torch.cuda.is_available() else "cpu"
            except Exception:
                dev_type = "cpu"
        else:
            dev_type = "cuda" if "cuda" in str(device).lower() else str(device).lower()
        use_onnx = backend == "onnx" or (backend == "auto" and dev_type == "cpu")

        if use_onnx:
            # Torch-free CPU engine. Reads its ONNX graphs from `onnx_subfolder` in the
            # model repo (uploaded separately).
            from ._v3_turbo_engine.onnx_runtime_lite import OnnxV3LiteEngine
            logger.info(f"⏳ Loading VieNeu-TTS v3 Turbo (ONNX/CPU) from: {backbone_repo}/{onnx_subfolder} ...")
            self.engine = OnnxV3LiteEngine(
                checkpoint_path=backbone_repo,
                onnx_repo=onnx_repo,
                onnx_dir=onnx_dir,
                onnx_subfolder=onnx_subfolder,
                threads=threads,
            )
            self.backend = "onnx"
        else:
            from ._v3_turbo_engine import VieNeuTTSv3Turbo
            logger.info(f"⏳ Loading VieNeu-TTS v3 Turbo (PyTorch) from: {backbone_repo}/{model_subfolder} ...")
            self.engine = VieNeuTTSv3Turbo(
                checkpoint_path=backbone_repo,
                model_subfolder=model_subfolder,
                moss_tokenizer_path=moss_tokenizer,
                device=device,
                dtype=dtype,
            )
            self.backend = "pytorch"
        self.engine.babble_retries = self.babble_retries   # guard chạy ở tầng engine
        logger.info(f"✅ VieNeu-TTS v3 Turbo ready (backend={self.backend})")

        # Style is deprecated on v3 Turbo: it is implied by the reference (speaker
        # embedding + ref codes), so every generation uses the natural style. Kept
        # only as voice metadata / for backward-compatible call signatures.
        self.default_style = "tu_nhien"
        self._preset_voices: dict = {}
        # Old names that still resolve to a (renamed) preset, e.g. "Minh Quân Pro" →
        # "Hải Đăng". Filled from the voices JSON ("aliases" per entry) so
        # existing API clients and saved scripts keep working after a rename.
        self._voice_aliases: dict = {}
        self._default_voice: Optional[str] = None
        # Enrolled references, keyed by clip CONTENT (blake2b of the file bytes) +
        # enrol flags. Enrolling = denoise + x-vector + codec encode ≈ 2.7 s at
        # 5-10 cores on a 6-core CPU (measured 2026-09-15), and a document's
        # chunks / repeated requests reuse the same clip. Content-keyed so a
        # fresh temp path per upload still hits.
        from collections import OrderedDict
        self._ref_cache: "OrderedDict[tuple, Tuple[np.ndarray, Optional[np.ndarray]]]" = OrderedDict()
        self.backbone_repo = backbone_repo
        self._load_v3_voices()
        self._load_repo_voices(backbone_repo)

        # Static-batching (GPU/PyTorch). Dựng lười ở lần batch đầu; None trên CPU/ONNX.
        self.max_batch_size = max(1, int(max_batch_size))
        self._batch_engine = None
        # One batch engine per model: a second one would capture, and keep, a
        # second set of CUDA graphs.
        self._batch_lock = threading.Lock()
        # Streaming scheduler (GPU/PyTorch): một worker thread + một CUDA graph
        # phục vụ mọi `infer_stream` đang chạy. Dựng lười ở lần stream đầu.
        self.max_streams = max(1, int(max_streams))
        self._stream_sched = None
        self._stream_lock = threading.Lock()

    # ── Preset voices (speaker embedding + reference codes) ─────────────────────
    def _load_v3_voices(self) -> None:
        """Load the built-in voices from assets/voices_v3_turbo.json.

        Each preset carries a 192-d ``speaker_emb`` and pre-encoded ``codes``.
        """
        import json
        path = Path(__file__).parent / "assets" / "voices_v3_turbo.json"
        if not path.exists():
            return
        data = json.loads(path.read_text(encoding="utf-8"))
        for name, v in data.get("presets", {}).items():
            emb = v.get("speaker_emb")
            codes = v.get("codes")
            self._preset_voices[name] = {
                "description": v.get("description", ""),
                "gender": v.get("gender", ""),
                "style": v.get("style", self.default_style),
                "featured": _featured_rank(v),
                "aliases": list(v.get("aliases") or []),
                "speaker_emb": np.asarray(emb, dtype=np.float32) if emb is not None else None,
                "codes": strip_encoder_pad_frame(np.asarray(codes, dtype=np.int64)) if codes is not None else None,
            }
            self._register_aliases(name, v.get("aliases"))
        self._default_voice = data.get("default_voice")
        logger.info(f"📢 Loaded {len(self._preset_voices)} preset voices (default: {self._default_voice})")

    def _load_repo_voices(self, backbone_repo: Optional[str]) -> None:
        """Voices shipped WITH a model (fine-tunes): ``voices_v3_turbo.json`` at the root of
        the model folder / Hub repo, same layout as the built-in file. They are added on
        top of the built-ins (same name = override) and the file's ``default_voice`` wins.
        Missing file = nothing happens."""
        if not backbone_repo:
            return
        import json
        path = None
        local = Path(backbone_repo)
        if local.is_dir():
            if (local / "voices_v3_turbo.json").is_file():
                path = local / "voices_v3_turbo.json"
        else:
            try:
                from huggingface_hub import hf_hub_download
                path = Path(hf_hub_download(backbone_repo, "voices_v3_turbo.json"))
            except Exception:
                path = None
        if path is None:
            return
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception as e:
            logger.warning(f"Ignoring unreadable voices file {path}: {e}")
            return
        n = 0
        for name, v in data.get("presets", {}).items():
            emb, codes = v.get("speaker_emb"), v.get("codes")
            if emb is None:
                continue
            self._preset_voices[name] = {
                "description": v.get("description", ""),
                "gender": v.get("gender", ""),
                "style": v.get("style", self.default_style),
                "featured": _featured_rank(v),
                "aliases": list(v.get("aliases") or []),
                "speaker_emb": np.asarray(emb, dtype=np.float32),
                "codes": strip_encoder_pad_frame(np.asarray(codes, dtype=np.int64)) if codes is not None else None,
            }
            self._register_aliases(name, v.get("aliases"))
            n += 1
        if data.get("default_voice") in self._preset_voices:
            self._default_voice = data["default_voice"]
        if n:
            logger.info("📢 Loaded %d extra voice(s) shipped with the model.", n)

    def list_preset_voices(self) -> List[tuple]:
        """Return ``[(label, voice_id), ...]`` for the built-in voices.

        Editors' picks (``featured`` 1..N in the voices JSON) come first in that
        order with a ⭐ prefix, then the remaining voices in file order.
        """
        return [(voice_label(n, v), n) for n, v in sorted_voices(self._preset_voices)]

    def _register_aliases(self, name: str, aliases) -> None:
        for a in aliases or []:
            if a and a != name:
                self._voice_aliases[str(a)] = name

    def resolve_voice_name(self, name: Optional[str]) -> Optional[str]:
        """Canonical preset name for ``name`` (itself, or the preset an alias points
        to); ``None`` if unknown. A real preset always wins over an alias."""
        if name is None:
            return None
        if name in self._preset_voices:
            return name
        target = self._voice_aliases.get(name)
        return target if target in self._preset_voices else None

    def get_preset_voice(self, voice_name: Optional[str] = None) -> dict:
        name = self.resolve_voice_name(voice_name or self._default_voice)
        if name is None:
            raise ValueError(f"Voice '{voice_name or self._default_voice}' not found. "
                             f"Available: {list(self._preset_voices)}")
        return self._preset_voices[name]

    REF_CACHE_MAX = 32   # distinct clips kept (LRU); each entry is a few hundred KB

    def _enroll_reference(self, ref_audio: Union[str, Path], denoise: bool, use_ref_codes: bool
                          ) -> Tuple[np.ndarray, Optional[np.ndarray]]:
        """Trim → engine.prepare_reference, memoised on the clip's content."""
        import hashlib
        import os
        key = None
        try:
            # blake2b: fast content fingerprint (not a security boundary, but keeps
            # the weak-hash linter quiet); 16-byte digest is plenty for a cache key.
            digest = hashlib.blake2b(Path(ref_audio).read_bytes(), digest_size=16).hexdigest()
            key = (digest, bool(denoise), bool(use_ref_codes))
        except OSError:
            pass   # unreadable path: let the engine raise its own error below
        if key is not None and key in self._ref_cache:
            self._ref_cache.move_to_end(key)
            return self._ref_cache[key]
        clean_ref = self._preclean_reference_audio(ref_audio)
        try:
            out = self.engine.prepare_reference(str(clean_ref), denoise=denoise, use_ref_codes=use_ref_codes)
        finally:
            if clean_ref and Path(clean_ref).resolve() != Path(ref_audio).resolve():
                try:
                    os.remove(clean_ref)
                except Exception:
                    pass
        if key is not None:
            self._ref_cache[key] = out
            while len(self._ref_cache) > self.REF_CACHE_MAX:
                self._ref_cache.popitem(last=False)
        return out

    def encode_reference(self, ref_audio: Union[str, Path], denoise: bool = True) -> Tuple[np.ndarray, np.ndarray]:
        """Enroll a voice from a wav → ``(speaker_emb, ref_codes)``.
        """
        return self._enroll_reference(ref_audio, denoise=denoise, use_ref_codes=True)

    def denoise(self, ref_audio: Union[str, Path], out_path: Optional[Union[str, Path]] = None,
                max_seconds: Optional[float] = None) -> Tuple[np.ndarray, int]:
        """Clean up a reference clip and return ``(wav, sample_rate)`` at 44.1 kHz.

        Pass ``out_path`` to also save the cleaned wav. ``max_seconds`` optionally
        trims the clip first. Use the result as a nicer reference for cloning.
        """
        import soundfile as sf
        den = getattr(self.engine, "denoiser", None)
        if den is None:
            raise RuntimeError("Denoiser không khả dụng trên backend này.")
        wav, sr = sf.read(str(ref_audio))
        if getattr(wav, "ndim", 1) > 1:
            wav = wav.mean(axis=1)
        wav = np.asarray(wav, dtype=np.float32)
        if max_seconds and len(wav) > int(max_seconds * sr):
            wav = wav[: int(max_seconds * sr)]
        clean = den.denoise(wav, sr)          # -> float32 mono @ 44100
        if out_path is not None:
            sf.write(str(out_path), clean, 44100)
        return clean, 44100

    def add_voice(self, name: str, ref_audio: Union[str, Path], *, denoise: bool = True,
                  use_ref_codes: bool = True, description: str = "", gender: str = "",
                  style: Any = None, save: bool = False) -> str:
        """Register a custom voice under ``name`` for use as ``infer(..., voice=name)``.

        ``ref_audio`` is enrolled once (denoised + trimmed, then speaker embedding +
        reference codes are extracted). Pass ``denoise=False`` if the clip is already
        clean. Set ``save=True`` to persist it to the voices file for later sessions.

        ``style`` is deprecated: it is stored as metadata only and never changes how
        the voice is synthesized (the style is implied by the reference itself).
        """
        if not name or not str(name).strip():
            raise ValueError("Tên giọng không được để trống.")
        import os
        clean_ref = self._preclean_reference_audio(ref_audio)
        try:
            speaker_emb, ref_codes = self.engine.prepare_reference(
                str(clean_ref), denoise=denoise, use_ref_codes=use_ref_codes)
        finally:
            if clean_ref and Path(clean_ref).resolve() != Path(ref_audio).resolve():
                try:
                    os.remove(clean_ref)
                except Exception:
                    pass
        self._preset_voices[name] = {
            "description": description,
            "gender": gender,
            "style": style or self.default_style,   # metadata only (deprecated)
            "speaker_emb": np.asarray(speaker_emb, dtype=np.float32),
            "codes": None if ref_codes is None else np.asarray(ref_codes, dtype=np.int64),
        }
        if not self._default_voice:
            self._default_voice = name
        if save:
            self.save_voices()
        logger.info(f"➕ Added voice '{name}'.")
        return name

    def remove_voice(self, name: str, save: bool = False) -> None:
        """Remove a registered voice by name."""
        name = self.resolve_voice_name(name) or name
        self._preset_voices.pop(name, None)
        self._voice_aliases = {a: t for a, t in self._voice_aliases.items() if t != name}
        if self._default_voice == name:
            self._default_voice = next(iter(self._preset_voices), None)
        if save:
            self.save_voices()

    def save_voices(self, path: Optional[Union[str, Path]] = None) -> str:
        """Persist the current voices (speaker embedding + codes) to a JSON file."""
        import json
        path = Path(path) if path else (Path(__file__).parent / "assets" / "voices_v3_turbo.json")
        presets = {}
        for n, v in self._preset_voices.items():
            emb = v.get("speaker_emb")
            codes = v.get("codes")
            presets[n] = {
                "description": v.get("description", ""),
                "gender": v.get("gender", ""),
                "style": v.get("style", self.default_style),
                "speaker_emb": [round(float(x), 6) for x in np.asarray(emb).reshape(-1)] if emb is not None else None,
                "codes": np.asarray(codes, dtype=int).tolist() if codes is not None else None,
            }
            if v.get("featured") is not None:
                presets[n]["featured"] = v["featured"]
            aliases = [a for a, t in self._voice_aliases.items() if t == n]
            if aliases:
                presets[n]["aliases"] = aliases
        data = {"meta": {"note": "v3 turbo voices: speaker embedding + reference codes; "
                                 "`featured` 1..N marks the editors' picks in display order"},
                "default_voice": self._default_voice, "presets": presets}
        path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        logger.info(f"💾 Saved {len(presets)} voices → {path}")
        return str(path)

    def _resolve_ref(self, voice, ref_audio, denoise, use_ref_codes) -> Tuple[np.ndarray, Optional[np.ndarray]]:
        """Resolve the requested voice to ``(speaker_emb, ref_codes)``.

        Precedence: cloned ``ref_audio`` → preset ``voice`` (name or dict) → default preset.
        """
        if ref_audio is not None:
            return self._enroll_reference(ref_audio, denoise=denoise, use_ref_codes=use_ref_codes)
        preset = None
        if isinstance(voice, str):
            name = self.resolve_voice_name(voice)
            preset = self._preset_voices.get(name) if name else None
            if preset is None:
                raise ValueError(f"Voice '{voice}' not found. Available: {list(self._preset_voices)}")
        elif isinstance(voice, dict):
            preset = voice
        elif self._default_voice:
            preset = self._preset_voices[self._default_voice]
        if preset is None:
            raise ValueError("Provide a preset `voice` name or a `ref_audio` to clone.")
        codes = preset.get("codes") if use_ref_codes else None
        return preset["speaker_emb"], codes

    # ── Batched inference (GPU/PyTorch) ──────────────────────────────────────
    def _get_batch_engine(self):
        """Lazily build the static-batching engine. Returns ``None`` on CPU/ONNX.

        The batching runtime (``vieneu.v3_turbo_serve``) is pure PyTorch/CUDA, so it
        only applies to the ``pytorch`` backend. Importing it is deferred until the
        first batched call to keep the torch-free CPU path from touching torch.
        """
        if self.backend != "pytorch":
            return None
        if self._batch_engine is None:
            # A server's loader thread (warm-up) and its first request can get
            # here together; both must end up with the same engine.
            with self._batch_lock:
                if self._batch_engine is None:
                    from .v3_turbo_serve import V3TurboBatchEngine
                    engine = V3TurboBatchEngine(self.engine)
                    engine.babble_retries = self.babble_retries
                    self._batch_engine = engine
        return self._batch_engine

    def _fused_available(self) -> bool:
        """The batch engine runs frames as CUDA graphs here (see fused.py)."""
        eng = self._get_batch_engine()
        return bool(eng is not None and getattr(eng, "use_fused", False)
                    and getattr(self.engine.device, "type", "") == "cuda")

    def _get_stream_scheduler(self):
        """Lazily build the continuous-batching stream scheduler (CUDA only).

        Returns ``None`` on CPU/ONNX or when the fused graphs are disabled
        (``VIENEU_FUSED_FRAME=0``); ``infer_stream`` then takes the engine's
        own single-sequence path.
        """
        if not self._fused_available():
            return None
        # The scheduler is captured under _stream_lock: a thread holding
        # CAPTURE_LOCK must not wait for it.
        from ._v3_turbo_engine.capture_lock import CAPTURE_LOCK
        CAPTURE_LOCK.ensure_not_held("infer_stream")
        with self._stream_lock:
            if self._stream_sched is None:
                from .v3_turbo_serve.stream import V3TurboStreamScheduler
                self._stream_sched = V3TurboStreamScheduler(
                    self._get_batch_engine(), max_streams=self.max_streams,
                )
                logger.info(f"✅ v3 Turbo stream scheduler ready (max_streams={self.max_streams})")
        return self._stream_sched

    def _infer_chunks(
        self,
        chunks: List[str],
        speaker_emb: np.ndarray,
        ref_codes: Optional[np.ndarray],
        use_ref_codes: bool,
        batch_size: int,
        sampling: dict,
    ) -> List[np.ndarray]:
        """Synthesize one waveform per chunk (no join, no watermark).

        On the PyTorch/GPU backend with ``batch_size > 1`` and more than one chunk,
        the chunks are pushed through the static-batching engine in groups of
        ``batch_size`` (chunks share each forward step — the throughput win). Groups
        are formed over chunks SORTED by phoneme length (length bucketing): batching
        similar-length prompts together minimizes left-padding, which cuts wasted
        prefill compute and padding-induced numeric noise. On CPU (ONNX) or a single
        chunk, each chunk goes through the single-sequence engine sequentially.
        Output order always matches ``chunks``.
        """
        n = len(chunks)
        engine = self._get_batch_engine() if (batch_size > 1 and n > 1) else None
        # A single chunk (or batch_size=1) used to take the single-sequence
        # engine. On CUDA the batch engine's fused CUDA graph beats it even
        # at B=1 — measured 2.3 s → 0.38 s for one sentence — so every chunk
        # goes through the batch engine there; groups of ``batch_size`` still
        # decide how many share a forward.
        if engine is None and self._fused_available():
            engine = self._get_batch_engine()
        phs = [phonemize_text_with_emotions(c) for c in chunks]

        def _one(ph: str) -> np.ndarray:
            return self.engine.infer(
                phonemes=ph, speaker_emb=speaker_emb, ref_codes=ref_codes,
                use_ref_codes=use_ref_codes,
                **_cap_frames(sampling, max_expected_frames(ph)),
            )

        if engine is None:
            wavs: List[np.ndarray] = [_one(ph) for ph in phs]
            return wavs

        order = sorted(range(n), key=lambda i: len(phs[i]))
        wavs = [None] * n
        for i in range(0, n, batch_size):
            idxs = order[i:i + batch_size]
            reqs = [{
                "phonemes": phs[j],
                "speaker_emb": speaker_emb, "ref_codes": ref_codes,
                "use_ref_codes": use_ref_codes,
            } for j in idxs]
            # Trần chung cho cả group = trần của row dài nhất — group đã được
            # bucket theo độ dài phoneme nên trần vẫn sát với từng row.
            group_cap = max(max_expected_frames(phs[j]) for j in idxs)
            for j, w in zip(idxs, engine.generate_batch(reqs, **_cap_frames(sampling, group_cap))):
                wavs[j] = w
        return wavs

    def infer(
        self,
        text: str,
        ref_audio: Optional[Union[str, Path]] = None,
        voice: Optional[Union[str, dict]] = None,
        style: Any = None,   # DEPRECATED: bỏ qua — style đã nằm trong ref code (luôn tự nhiên)
        denoise: bool = True,
        use_ref_codes: bool = True,
        temperature: float = 0.8,
        top_k: int = 25,
        top_p: float = 0.95,
        max_new_frames: int = 300,
        repetition_penalty: float = 1.2,
        repetition_window: int = DEFAULT_REP_WINDOW,
        max_chars: int = 256,
        silence_p: float = 0.15,
        crossfade_p: float = 0.0,
        apply_watermark: bool = True,
        batch_size: Optional[int] = None,   # GPU: trần chunk/forward (None → self.max_batch_size; 1 → tắt batch)
        **kwargs: Any,
    ) -> np.ndarray:
        """Synthesize ``text`` into one 48 kHz waveform.

        ``style`` is deprecated and ignored (kept only so older code keeps running):
        the reading style comes from the reference voice, so output is always the
        natural style.
        """
        speaker_emb, ref_codes = self._resolve_ref(voice, ref_audio, denoise, use_ref_codes)

        chunks, gaps = normalize_to_chunks_v3_with_gaps(text, max_chars=max_chars)
        if not chunks:
            return np.array([], dtype=np.float32)

        bs = self.max_batch_size if batch_size is None else max(1, int(batch_size))
        sampling = dict(
            temperature=temperature, top_k=top_k, top_p=top_p,
            max_new_frames=max_new_frames, repetition_penalty=repetition_penalty,
            repetition_window=repetition_window,
        )
        # GPU gộp các chunk vào cùng forward; CPU/1-chunk chạy tuần tự (xem _infer_chunks).
        all_wavs = self._infer_chunks(
            chunks, speaker_emb, ref_codes, use_ref_codes, bs, sampling
        )

        # Im lặng theo loại ranh giới: ngắt đoạn > hết câu > ngắt trong câu.
        final_wav = join_audio_chunks(
            all_wavs, self.sample_rate, silence_ps=gaps_to_silence(gaps)
        )
        return self._apply_watermark(final_wav) if apply_watermark else final_wav

    def infer_stream(
        self,
        text: str,
        ref_audio: Optional[Union[str, Path]] = None,
        voice: Optional[Union[str, dict]] = None,
        style: Any = None,   # DEPRECATED: bỏ qua (xem `infer`)
        denoise: bool = True,
        use_ref_codes: bool = True,
        temperature: float = 0.8,
        top_k: int = 25,
        top_p: float = 0.95,
        max_new_frames: int = 300,
        repetition_penalty: float = 1.2,
        repetition_window: int = DEFAULT_REP_WINDOW,
        max_chars: int = 256,
        apply_watermark: bool = True,
        **kwargs: Any,
    ) -> Generator[np.ndarray, None, None]:
        """Synthesize ``text`` and yield 48 kHz float32 audio as it is generated.

        On CUDA every call goes through one shared scheduler (see
        ``v3_turbo_serve/stream.py``): concurrent calls from different threads
        share a CUDA graph and one codec session, so a server can stream to
        many listeners at once — first audio in ~110-135 ms with up to 8
        streams on an RTX 3060. On CPU/ONNX the engine's own frame-level
        streaming runs, one call at a time.
        """
        speaker_emb, ref_codes = self._resolve_ref(voice, ref_audio, denoise, use_ref_codes)
        chunks, gaps = normalize_to_chunks_v3_with_gaps(text, max_chars=max_chars)
        pauses = gaps_to_silence(gaps)
        sampling = dict(
            temperature=temperature, top_k=top_k, top_p=top_p,
            repetition_penalty=repetition_penalty, repetition_window=repetition_window,
        )
        sched = self._get_stream_scheduler()
        if sched is not None:
            per_chunk = self._stream_chunks_gpu(sched, chunks, speaker_emb, ref_codes,
                                                use_ref_codes, max_new_frames, sampling)
        else:
            per_chunk = self._stream_chunks_engine(chunks, speaker_emb, ref_codes,
                                                   use_ref_codes, max_new_frames, sampling)
        sr = self.sample_rate
        last_out: Optional[np.ndarray] = None   # mẩu audio cuối đã phát của chunk trước
        for ci, subs in enumerate(per_chunk):
            first = True
            for sub in subs:
                if sub is None or len(sub) == 0:
                    continue
                if first and last_out is not None:
                    # Khoảng nghỉ giữa hai text chunk = TỔNG theo loại ranh giới, cùng
                    # bảng với join_audio_chunks. Audio chunk trước đã phát đi nên không
                    # trim được, chỉ bù zeros cho đủ (đuôi model tự phát dài hơn thì giữ).
                    pad = pause_pad_samples(last_out, sub, sr, pauses[ci - 1])
                    if pad > 0:
                        yield np.zeros(pad, dtype=np.float32)
                first = False
                last_out = sub
                yield self._apply_watermark(sub) if apply_watermark else sub

    def _stream_chunks_engine(self, chunks, speaker_emb, ref_codes, use_ref_codes,
                              max_new_frames, sampling):
        """One audio iterator per text chunk from the engine's own streaming
        (PyTorch single path or ONNX); a full ``infer`` per chunk if it has none."""
        stream_fn = getattr(self.engine, "infer_stream", None)
        for chunk in chunks:
            ph = phonemize_text_with_emotions(chunk)
            gen_kwargs = dict(
                phonemes=ph, speaker_emb=speaker_emb, ref_codes=ref_codes,
                use_ref_codes=use_ref_codes,
                max_new_frames=min(max_new_frames, max_expected_frames(ph)), **sampling,
            )
            yield stream_fn(**gen_kwargs) if stream_fn is not None else (self.engine.infer(**gen_kwargs),)

    def _stream_chunks_gpu(self, sched, chunks, speaker_emb, ref_codes, use_ref_codes,
                           max_new_frames, sampling):
        """One audio iterator per text chunk through the stream scheduler.

        Chunk ``i+1`` is submitted the moment chunk ``i``'s last frame is
        generated (its tail audio is still being decoded), so one call holds
        one scheduler slot and the join between chunks costs a prefill, not a
        whole chunk's wait. Abandoning the iterator cancels whatever is queued.
        """
        def submit(ci):
            ph = phonemize_text_with_emotions(chunks[ci])
            return sched.submit(
                phonemes=ph, speaker_emb=speaker_emb, ref_codes=ref_codes,
                use_ref_codes=use_ref_codes,
                max_new_frames=min(max_new_frames, max_expected_frames(ph)), **sampling,
            )

        state = {"next": None}

        def audio_of(handle, ci):
            nxt = None
            try:
                for sub in handle:
                    if nxt is None and ci + 1 < len(chunks) and handle.gen_done.is_set():
                        nxt = submit(ci + 1)
                    yield sub
                if nxt is None and ci + 1 < len(chunks):
                    nxt = submit(ci + 1)
            finally:
                handle.close()
                state["next"] = nxt

        if not chunks:
            return
        handle = submit(0)
        try:
            for ci in range(len(chunks)):
                state["next"] = None
                yield audio_of(handle, ci)
                handle = state["next"]
                if handle is None and ci + 1 < len(chunks):
                    handle = submit(ci + 1)
        finally:
            for h in (handle, state["next"]):
                if h is not None:
                    h.close()

    def infer_batch(
        self,
        texts: List[str],
        ref_audio: Optional[Union[str, Path]] = None,
        voice: Optional[Union[str, dict]] = None,
        style: Any = None,   # DEPRECATED: bỏ qua (xem `infer`)
        denoise: bool = True,
        use_ref_codes: bool = True,
        temperature: float = 0.8,
        top_k: int = 25,
        top_p: float = 0.95,
        max_new_frames: int = 300,
        repetition_penalty: float = 1.2,
        repetition_window: int = DEFAULT_REP_WINDOW,
        max_chars: int = 256,
        apply_watermark: bool = True,
        batch_size: Optional[int] = None,
        **kwargs: Any,
    ) -> List[np.ndarray]:
        """Synthesize many texts, returning one waveform each (same order as ``texts``).

        All texts share one voice (resolved once). On the PyTorch/GPU backend the
        chunks from *every* text are flattened and batched together in groups of
        ``batch_size`` — so even many short texts fill the batch and share forward steps.
        On CPU (ONNX) this runs sequentially. Output equals per-text ``infer`` (equivalent,
        not bit-identical to the single path, since sampling runs batched).
        """
        if not texts:
            return []

        speaker_emb, ref_codes = self._resolve_ref(voice, ref_audio, denoise, use_ref_codes)
        bs = self.max_batch_size if batch_size is None else max(1, int(batch_size))
        sampling = dict(
            temperature=temperature, top_k=top_k, top_p=top_p,
            max_new_frames=max_new_frames, repetition_penalty=repetition_penalty,
            repetition_window=repetition_window,
        )

        # Cắt chunk từng text, nhớ chunk thuộc text nào (owner) và gaps để join lại.
        per_text_gaps: List[Any] = []
        flat_chunks: List[str] = []
        owner: List[int] = []
        for ti, t in enumerate(texts):
            chunks, gaps = normalize_to_chunks_v3_with_gaps(t, max_chars=max_chars)
            per_text_gaps.append(gaps)
            for c in chunks:
                flat_chunks.append(c)
                owner.append(ti)

        empty = np.array([], dtype=np.float32)
        if not flat_chunks:
            return [empty for _ in texts]

        flat_wavs = self._infer_chunks(
            flat_chunks, speaker_emb, ref_codes, use_ref_codes, bs, sampling
        )

        # Gom wav về đúng text (thứ tự flat_wavs khớp flat_chunks/owner), rồi join từng text.
        grouped: List[List[np.ndarray]] = [[] for _ in texts]
        for w, ti in zip(flat_wavs, owner):
            grouped[ti].append(w)

        results: List[np.ndarray] = []
        for ti in range(len(texts)):
            if not grouped[ti]:
                results.append(empty)
                continue
            joined = join_audio_chunks(
                grouped[ti], self.sample_rate, silence_ps=gaps_to_silence(per_text_gaps[ti])
            )
            results.append(self._apply_watermark(joined) if apply_watermark else joined)
        return results

    def close(self) -> None:
        if self._stream_sched is not None:
            self._stream_sched.close()
            self._stream_sched = None
        self.engine = None
        self._batch_engine = None

```


PINNED SOURCE / METADATA remote-src_vieneu__v3_turbo_engine_onnx_runtime_lite.py
```
"""
VieNeu-TTS v3 Turbo — torch-free ONNX engine (CPU).
===================================================
A PyTorch-free inference engine for the ``update`` architecture (speaker-embedding
conditioning + single-layer acoustic decoder). The transformer forwards and the
MOSS audio codec run in ONNX Runtime; everything else (embeddings, the speaker
anchor, output heads, sampling, prompt build) is plain NumPy.

Synthesis from a preset / precomputed voice (``speaker_emb`` + ``ref_codes``) is
fully torch-free, and so is cloning a fresh reference wav
(:meth:`prepare_reference`): the denoiser runs on numpy + ORT and the speaker
encoder's fbank front-end on soxr + kaldi-native-fbank.

Artifacts (fetched from HF ``<repo>/<onnx_subfolder>``, or a local dir):
  graphs : vieneu_prefill.onnx, vieneu_decode_step.onnx, vieneu_acoustic_cached.onnx
           + vieneu_backbone_shared.data + vieneu_v3_heads.npz (tied emb/heads + xvec_proj)
  setup  : config.json, tokenizer.json (bundled next to the graphs)
  codec  : <codec_repo>/moss_audio_tokenizer_{decode_full,encode}.onnx (+ .data)
  cloning: <repo>/speaker_encoder.onnx + <repo>/denoiser.onnx (repo root)

The public API mirrors ``VieNeuTTSv3Turbo`` (prepare_reference / infer) so
``V3TurboVieNeuTTS`` can use it as a drop-in CPU engine.
"""
from __future__ import annotations

import json
import math
import os
import threading
import time
from pathlib import Path
from typing import Generator, List, Optional, Tuple, Union

import numpy as np

from .rep_history import DEFAULT_REP_WINDOW, RepetitionHistory
from vieneu_utils.core_utils import (BABBLE_MAX_RETRIES, babble_suspect, babble_prefer, babble_log_line, CODEC_SAMPLES_PER_FRAME, pad_to_codec_frame)
import logging

_V3_REPO = "pnnbao-ump/VieNeu-TTS-v3-Turbo"
_CODEC_REPO = "OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX"
_GRAPH_FILES = [
    "vieneu_prefill.onnx", "vieneu_decode_step.onnx",
    "vieneu_acoustic_cached.onnx", "vieneu_backbone_shared.data",
    "vieneu_v3_heads.npz", "config.json", "tokenizer.json",
]
_CODEC_FILES = [
    "moss_audio_tokenizer_decode_full.onnx", "moss_audio_tokenizer_decode_shared.data",
    "moss_audio_tokenizer_decode_step.onnx", "codec_browser_onnx_meta.json",
    "moss_audio_tokenizer_encode.onnx", "moss_audio_tokenizer_encode.data",
]
_MAX_REF_SECONDS = 8.0
_STREAM_LEADIN_FRAMES = 4


class _Dev:
    """Minimal stand-in so callers' ``engine.device.type == 'cuda'`` works."""
    type = "cpu"


def _softmax(x: np.ndarray) -> np.ndarray:
    x = x - np.max(x)
    e = np.exp(x)
    return e / np.sum(e)


class OnnxV3LiteEngine:
    SAMPLE_RATE = 48_000

    def __init__(
        self,
        checkpoint_path: str = _V3_REPO,
        onnx_repo: Optional[str] = None,
        codec_repo: str = _CODEC_REPO,
        onnx_dir: Optional[str] = None,
        onnx_subfolder: str = "onnx_update",   # fp32 backbone (mặc định); "onnx_int8" = int8
        codec_dir: Optional[str] = None,
        threads: int = 0,
        **_kw,
    ):
        import onnxruntime as ort

        self._lock = threading.RLock()
        self.device = _Dev()
        self.checkpoint_path = checkpoint_path
        repo = onnx_repo or checkpoint_path

        if not onnx_dir:
            try:
                from huggingface_hub import hf_hub_download
                hf_hub_download(checkpoint_path, "config.json")
            except Exception:
                pass

        # ── Fetch artifacts (graphs + config + tokenizer, all in onnx_subfolder) ──
        if onnx_dir:
            vd = Path(onnx_dir)
        else:
            vd = self._fetch(repo, _GRAPH_FILES, onnx_subfolder)
        cd = Path(codec_dir) if codec_dir else self._fetch(codec_repo, _CODEC_FILES, None)

        # ── Config (token ids, arch sizes) ─────────────────────────────────────
        c = json.loads((vd / "config.json").read_text(encoding="utf-8"))
        self.cfg = c
        self.n_vq = int(c["n_vq"])
        self.hidden = int(c["hidden_size"])
        self.L = int(c["num_hidden_layers"])
        self.L_loc = int(c.get("local_num_hidden_layers", 1))
        self.nH_loc = int(c.get("local_num_attention_heads", 8))
        self.hd_loc = self.hidden // self.nH_loc
        self.audio_pad = int(c["audio_pad_token_id"])
        self.tps = int(c["text_prompt_start_token_id"])
        self.tpe = int(c["text_prompt_end_token_id"])
        self.sgs = int(c["speech_generation_start_token_id"])
        self.eos_speech = int(c["speech_generation_end_token_id"])
        self.ref_slot = int(c["audio_ref_slot_token_id"])
        self.text_vocab = int(c["text_vocab_size"])
        self.default_style_id = int(c.get("default_style_token_id", 16))
        self.style_labels = dict(c.get("style_labels", {}))
        self.use_speaker_embedding = bool(c.get("use_speaker_embedding", False))
        self.speaker_embedding_dim = int(c.get("speaker_embedding_dim", 192))
        self.speaker_encoder_filename = c.get("speaker_encoder_filename", "speaker_encoder.onnx")

        # ── Tied embeddings/heads + xvec_proj (numpy) ──────────────────────────
        z = np.load(vd / "vieneu_v3_heads.npz")
        self.text_emb = z["text_emb"].astype(np.float32)            # (Vt, H)
        self.audio_emb = z["audio_emb"].astype(np.float32)          # (n_vq, Va, H)
        if self.use_speaker_embedding and "xvec_w" in z:
            self.xvec_w = z["xvec_w"].astype(np.float32)            # (H, spk_dim)
            self.xvec_b = z["xvec_b"].astype(np.float32)            # (H,)
            self.xvec_ln_w = z["xvec_ln_w"].astype(np.float32)      # (H,)
            self.xvec_ln_b = z["xvec_ln_b"].astype(np.float32)      # (H,)
            self.xvec_ln_eps = float(z["xvec_ln_eps"])
        else:
            self.xvec_w = None

        # ── Tokenizer (tokenizers lib, torch-free) ─────────────────────────────
        from tokenizers import Tokenizer
        self.tokenizer = Tokenizer.from_file(str(vd / "tokenizer.json"))

        # ── ONNX sessions ──────────────────────────────────────────────────────
        so = ort.SessionOptions()
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        so.inter_op_num_threads = 1
        so.add_session_config_entry("session.intra_op.allow_spinning", "0")
        if threads and threads > 0:
            intra = int(threads)
        else:
            intra = min(max((os.cpu_count() or 8) // 2, 1), 8)
        so.intra_op_num_threads = intra
        self.ort_intra_op_threads = intra
        # Every auxiliary session (denoiser, speaker encoder, codec encoder) reuses
        # these options too. Left on ORT defaults they each spawn a pool of ALL
        # cores that busy-waits between ops: measured 2026-09-15 (i5-12400F, 12
        # logical), cloning ran at 5-10 cores avg vs ~1.2-2.8 for synthesis.
        self._so = so
        prov = ["CPUExecutionProvider"]
        self.sess_pre = ort.InferenceSession(str(vd / "vieneu_prefill.onnx"), so, providers=prov)
        self.sess_dec = ort.InferenceSession(str(vd / "vieneu_decode_step.onnx"), so, providers=prov)
        self.sess_ac = ort.InferenceSession(str(vd / "vieneu_acoustic_cached.onnx"), so, providers=prov)
        self.sess_codec_dec = ort.InferenceSession(
            str(cd / "moss_audio_tokenizer_decode_full.onnx"), so, providers=prov)
        self._codec_enc_path = str(cd / "moss_audio_tokenizer_encode.onnx")
        self._sess_codec_enc = None  # lazy (only for cloning)
        # Streaming codec decoder (decode_step) for infer_stream. Bit-exact to the full
        # decoder when driven with the documented state (cached_positions init = -1).
        self.sess_codec_step = None
        self._codec_stream_spec = None
        try:
            meta = json.loads((cd / "codec_browser_onnx_meta.json").read_text(encoding="utf-8"))
            self._codec_stream_spec = meta.get("streaming_decode")
            self.sess_codec_step = ort.InferenceSession(
                str(cd / "moss_audio_tokenizer_decode_step.onnx"), so, providers=prov)
            self._codec_step_out_names = [o.name for o in self.sess_codec_step.get_outputs()]
        except Exception:
            self.sess_codec_step = None  # streaming decode unavailable → infer_stream falls back

        # ── Speaker encoder + denoiser (voice cloning), from repo root ──────────
        # Both torch-free; the speaker encoder is loaded lazily on first clone.
        self.speaker_encoder = None
        self.denoiser = self._load_denoiser()

    # ── artifact helpers ──────────────────────────────────────────────────────
    @staticmethod
    def _fetch(repo: str, files: List[str], subfolder: Optional[str]) -> Path:
        from huggingface_hub import hf_hub_download
        last = None
        for fn in files:
            try:
                last = hf_hub_download(repo, fn, repo_type="model", subfolder=subfolder or None)
            except Exception:
                if fn.endswith((".json",)):
                    continue  # optional meta may live elsewhere
                raise
        return Path(last).parent

    def _load_denoiser(self):
        try:
            from .onnx_denoiser import OnnxDenoiser
            path = self._resolve_root_file("denoiser.onnx")
            return OnnxDenoiser(path, sess_options=self._so) if path else None
        except Exception:
            return None

    def _resolve_root_file(self, filename: str) -> Optional[str]:
        """Find a repo-root artifact (speaker_encoder.onnx / denoiser.onnx)."""
        p = Path(self.checkpoint_path)
        if p.is_dir() and (p / filename).is_file():
            return str(p / filename)
        try:
            from huggingface_hub import hf_hub_download
            return hf_hub_download(self.checkpoint_path, filename)
        except Exception:
            return None

    def _ensure_speaker_encoder(self):
        if self.speaker_encoder is None:
            from .speaker import OnnxSpeakerEncoder
            self.speaker_encoder = OnnxSpeakerEncoder.from_pretrained(
                self.checkpoint_path, filename=self.speaker_encoder_filename, device="cpu",
                sess_options=self._so)
        return self.speaker_encoder

    # ── numpy embedding / speaker anchor / heads / sampling ────────────────────
    def _speaker_anchor(self, speaker_emb: Optional[np.ndarray]) -> Optional[np.ndarray]:
        """192-d x-vector → (H,) anchor (mirror xvec_proj: Linear + LayerNorm)."""
        if not self.use_speaker_embedding:
            return None
        if speaker_emb is None:
            raise ValueError("This model needs a speaker anchor: pass `speaker_emb` (see prepare_reference).")
        if self.xvec_w is None:
            raise RuntimeError("heads.npz has no xvec_proj weights — re-export with the update model.")
        v = np.asarray(speaker_emb, dtype=np.float32).reshape(-1)
        if not v.any():
            raise ValueError("speaker_emb is all-zero — not a valid speaker anchor.")
        v = v @ self.xvec_w.T + self.xvec_b                         # (H,)
        v = (v - v.mean()) / np.sqrt(v.var() + self.xvec_ln_eps)
        return (v * self.xvec_ln_w + self.xvec_ln_b).astype(np.float32)

    def _embed_rows(self, rows: np.ndarray, anchor: Optional[np.ndarray] = None) -> np.ndarray:
        """rows: (T, n_vq+1) int → (1, T, H) float32 (mirror _build_inputs_embeds)."""
        emb = self.text_emb[rows[:, 0]]                             # (T, H)
        for ch in range(self.n_vq):
            ids = rows[:, ch + 1]
            valid = ids != self.audio_pad
            safe = np.where(valid, ids, 0)
            emb = emb + self.audio_emb[ch][safe] * valid[:, None]
        if anchor is not None:
            emb = emb + anchor[None]
        return emb[None].astype(np.float32)

    def _sample(self, logits, temperature, top_k, top_p, rep_pen, prev):
        logits = logits.astype(np.float32)
        if not math.isclose(rep_pen, 1.0) and prev:
            idx = np.fromiter(prev, dtype=np.int64, count=len(prev))
            sel = logits[idx]
            logits = logits.copy()
            logits[idx] = np.where(sel < 0, sel * rep_pen, sel / rep_pen)
        if not (temperature and temperature > 0):
            return int(logits.argmax())
        logits = logits / temperature
        V = logits.shape[-1]
        # top_k FIRST → sort/softmax/choice run over just the k candidates, not the full
        # vocab. Identical distribution, but drops a full-vocab argsort+softmax each call —
        # ~1.5x faster sampling (≈1/3 of per-frame CPU time on the lite ONNX path).
        if top_k and 0 < int(top_k) < V:
            k = int(top_k)
            cand = np.argpartition(logits, -k)[-k:]            # k chỉ số lớn nhất (chưa sort)
        else:
            cand = np.arange(V)
        cs = logits[cand]
        order = np.argsort(cs)[::-1]                            # sort CHỈ trên k ứng viên
        cand = cand[order]
        p = _softmax(cs[order])
        if top_p and top_p < 1.0:
            keep = (np.cumsum(p) - p) < top_p                   # nucleus trong tập ứng viên
            p = p * keep
            p = p / p.sum()
        return int(cand[np.random.choice(cand.shape[-1], p=p)])

    # ── style / prompt build (numpy, mirror build_prompt_2d) ───────────────────
    def _resolve_style_id(self, style=None) -> int:
        """Always the natural-style token (DEPRECATED ``style``, kept for compat).

        Style comes from the reference (speaker embedding + ref codes), so the head
        token is fixed to the natural style and ``style`` is ignored.
        """
        return int(self.default_style_id)

    def _build_rows(self, phonemes: str, ref_codes: Optional[np.ndarray], style_id: int) -> np.ndarray:
        phone_ids = self.tokenizer.encode(phonemes, add_special_tokens=False).ids
        text_ids = [style_id, self.tps] + list(phone_ids) + [self.tpe]
        T = len(text_ids)
        rows = np.full((T, self.n_vq + 1), self.audio_pad, dtype=np.int64)
        rows[:, 0] = text_ids
        if ref_codes is None:
            return rows
        rc = np.asarray(ref_codes, dtype=np.int64)
        ref = np.full((rc.shape[0], self.n_vq + 1), self.audio_pad, dtype=np.int64)
        ref[:, 0] = self.ref_slot
        ref[:, 1:] = rc
        return np.concatenate([rows, ref], axis=0)

    # ── acoustic frame: L_loc-layer cached ONNX steps + numpy heads/sampling ───
    def _empty_past(self):
        empty = np.zeros((1, self.nH_loc, 0, self.hd_loc), dtype=np.float32)
        feed = {}
        for i in range(self.L_loc):
            feed[f"past_k_{i}"] = empty
            feed[f"past_v_{i}"] = empty
        return feed

    @staticmethod
    def _split_past(out, L):
        # out = [hidden, present_k_0..L-1, present_v_0..L-1]
        pk = out[1:1 + L]
        pv = out[1 + L:1 + 2 * L]
        return pk, pv

    def _past_feed(self, pk, pv):
        feed = {}
        for i in range(self.L_loc):
            feed[f"past_k_{i}"] = pk[i]
            feed[f"past_v_{i}"] = pv[i]
        return feed

    def _acoustic_frame(self, h, temperature, top_k, top_p, rep_pen, hist):
        H = self.hidden
        cond = h[0].astype(np.float32)
        txt = self.text_emb[self.sgs].astype(np.float32)
        tok = np.stack([cond, txt])[None].astype(np.float32)        # (1,2,H)
        feed = {"token_emb": tok, "position_ids": np.array([[0, 1]], np.int64)}
        feed.update(self._empty_past())
        out = self.sess_ac.run(None, feed)
        hidden = out[0]
        pk, pv = self._split_past(out, self.L_loc)
        slot0 = hidden[0, 0]

        def samp(ch, vec):
            logits = vec.astype(np.float32) @ self.audio_emb[ch].T   # (Va,)
            prev = hist[ch] if hist is not None else None
            code = self._sample(logits, temperature, top_k, top_p, rep_pen, prev)
            if hist is not None:
                hist[ch].add(code)
            return code

        codes = [samp(0, hidden[0, 1])]
        for ch in range(1, self.n_vq):
            emb = self.audio_emb[ch - 1][codes[-1]].astype(np.float32)
            feed = {"token_emb": emb.reshape(1, 1, H),
                    "position_ids": np.array([[ch + 1]], np.int64)}
            feed.update(self._past_feed(pk, pv))
            out = self.sess_ac.run(None, feed)
            hidden = out[0]
            pk, pv = self._split_past(out, self.L_loc)
            codes.append(samp(ch, hidden[0, 0]))
        text_logits = slot0.astype(np.float32) @ self.text_emb.T
        eos = int(text_logits.argmax()) == self.eos_speech
        return codes, eos

    # ── Reference enrollment (cloning) ─────────────────────────────────────────
    def extract_speaker_emb(self, ref_audio, sr: Optional[int] = None) -> np.ndarray:
        wav, sr = self._load_mono(ref_audio, sr)
        return self._ensure_speaker_encoder().embed(wav, sr)

    def prepare_reference(self, ref_audio, *, sr: Optional[int] = None, denoise: bool = True,
                          use_ref_codes: bool = True, max_seconds: float = _MAX_REF_SECONDS
                          ) -> Tuple[np.ndarray, Optional[np.ndarray]]:
        """Enroll a voice: trim → optional denoise → ``(speaker_emb, ref_codes)``."""
        wav, sr = self._load_mono(ref_audio, sr)                    # (n,) float32
        if wav.shape[-1] > int(max_seconds * sr):
            wav = wav[: int(max_seconds * sr)]
        if denoise and self.denoiser is not None:
            wav = self.denoiser.denoise(wav, sr)                    # -> float32 @ 44100
            sr = 44100
        speaker_emb = self._ensure_speaker_encoder().embed(wav, sr) if self.use_speaker_embedding else None
        ref_codes = self._encode_ref_wav(wav, sr) if use_ref_codes else None
        return speaker_emb, ref_codes

    # ── Public synthesis ───────────────────────────────────────────────────────
    def infer(self, phonemes: Optional[str] = None, text: str = "", ref_codes=None,
              speaker_emb=None, style=None,   # style: DEPRECATED, ignored (luôn tự nhiên)
              use_ref_codes: bool = True,
              ref_audio=None, ref_text=None, ref_phonemes=None,
              temperature: float = 0.8, top_k: int = 25, top_p: float = 0.95,
              max_new_frames: int = 300, repetition_penalty: float = 1.2,
              repetition_window: int = DEFAULT_REP_WINDOW, frame_cap: bool = True, **_kw):
        if ref_codes is None and ref_audio is not None:
            speaker_emb, ref_codes = self.prepare_reference(ref_audio, use_ref_codes=use_ref_codes)
        if phonemes is None:
            from vieneu_utils.phonemize_text import phonemize_text_with_emotions
            phonemes = phonemize_text_with_emotions(text)
        if frame_cap:
            # Trần frame theo độ dài phoneme (chống chunk ngắn "nói thêm") — cùng
            # logic với engine PyTorch, xem core_utils.max_expected_frames.
            from vieneu_utils.core_utils import max_expected_frames
            max_new_frames = min(max_new_frames, max_expected_frames(phonemes))
        if not use_ref_codes:
            ref_codes = None
        style_id = self._resolve_style_id()
        anchor = self._speaker_anchor(speaker_emb)
        rows = self._build_rows(phonemes, ref_codes, style_id)
        prompt_embeds = self._embed_rows(rows, anchor)              # (1, T, H)

        def _gen_once() -> List[np.ndarray]:
            with self._lock:
                pre = self.sess_pre.run(None, {"inputs_embeds": prompt_embeds})
                past_k = [pre[1 + i] for i in range(self.L)]
                past_v = [pre[1 + self.L + i] for i in range(self.L)]
                h = pre[0][:, -1]
                Tprompt = prompt_embeds.shape[1]
                hist = RepetitionHistory(self.n_vq, repetition_window) if not math.isclose(repetition_penalty, 1.0) else None
                frames: List[np.ndarray] = []
                for t in range(max_new_frames):
                    codes, eos = self._acoustic_frame(h, temperature, top_k, top_p, repetition_penalty, hist)
                    frames.append(np.asarray(codes, dtype=np.int64))
                    if eos:
                        break
                    slot = np.full((1, 1, self.n_vq + 1), self.audio_pad, dtype=np.int64)
                    slot[:, :, 0] = self.sgs
                    slot[0, 0, 1:] = codes
                    se = self._embed_rows(slot[0], anchor)              # (1,1,H)
                    feed = {"inputs_embeds": se, "position_ids": np.array([[Tprompt + t]], np.int64)}
                    for i in range(self.L):
                        feed[f"past_k_{i}"] = past_k[i]
                        feed[f"past_v_{i}"] = past_v[i]
                    out = self.sess_dec.run(None, feed)
                    h = out[0][:, 0]
                    past_k = [out[1 + i] for i in range(self.L)]
                    past_v = [out[1 + self.L + i] for i in range(self.L)]
            return frames

        frames = _gen_once()
        if not frames:
            return np.zeros(0, dtype=np.float32)
        wav = self._decode_codes(np.stack(frames))                 # (T, n_vq) → wav
        # Babble guard (cùng logic engine PyTorch — xem core_utils.babble_suspect).
        retries = int(getattr(self, "babble_retries", BABBLE_MAX_RETRIES))
        if retries > 0 and frame_cap:
            sr = int(getattr(self, "sample_rate", 48_000))
            best = babble_suspect(wav, sr, phonemes, max_new_frames, len(frames))
            tries = 0
            while best[0] and tries < retries:
                f2 = _gen_once()
                tries += 1
                if not f2:
                    continue
                w2 = self._decode_codes(np.stack(f2))
                cand = babble_suspect(w2, sr, phonemes, max_new_frames, len(f2))
                if babble_prefer(cand, best):
                    frames, wav, best = f2, w2, cand
            if tries:
                logging.getLogger("Vieneu.V3Turbo.ONNX").info("🔁 " + babble_log_line(best, tries, max_new_frames))
        return wav

    # ── streaming synthesis (native, frame-level) ──────────────────────────────
    def _stream_new_state(self) -> dict:
        """Fresh decode_step state (cached_positions init = -1 marks empty slots)."""
        sd = self._codec_stream_spec
        st: dict = {}
        for t in sd["transformer_offsets"]:
            st[t["input_name"]] = np.zeros(tuple(t["shape"]), np.int32)
        for a in sd["attention_caches"]:
            st[a["offset_input_name"]] = np.zeros(tuple(a["offset_shape"]), np.int32)
            st[a["cached_keys_input_name"]] = np.zeros(tuple(a["cache_shape"]), np.float32)
            st[a["cached_values_input_name"]] = np.zeros(tuple(a["cache_shape"]), np.float32)
            st[a["cached_positions_input_name"]] = np.full(tuple(a["positions_shape"]), -1, np.int32)
        return st

    def _stream_decode(self, frames: np.ndarray, state: dict) -> np.ndarray:
        """Decode a group of frames (K, n_vq) incrementally; threads `state` in place."""
        sd = self._codec_stream_spec
        codes = np.asarray(frames, dtype=np.int32)[None]           # (1, K, n_vq)
        feed = {"audio_codes": codes, "audio_code_lengths": np.array([codes.shape[1]], np.int32)}
        feed.update(state)
        outs = self.sess_codec_step.run(None, feed)
        d = dict(zip(self._codec_step_out_names, outs))
        for t in sd["transformer_offsets"]:
            state[t["input_name"]] = d[t["output_name"]]
        for a in sd["attention_caches"]:
            state[a["offset_input_name"]] = d[a["offset_output_name"]]
            state[a["cached_keys_input_name"]] = d[a["cached_keys_output_name"]]
            state[a["cached_values_input_name"]] = d[a["cached_values_output_name"]]
            state[a["cached_positions_input_name"]] = d[a["cached_positions_output_name"]]
        return d["audio"][0].mean(0)[: int(d["audio_lengths"][0])].astype(np.float32)

    def infer_stream(self, phonemes: Optional[str] = None, text: str = "", ref_codes=None,
                     speaker_emb=None, style=None,   # style: DEPRECATED, ignored
                     use_ref_codes: bool = True,
                     temperature: float = 0.8, top_k: int = 25, top_p: float = 0.95,
                     max_new_frames: int = 300, chunk_frames: int = 25,
                     repetition_penalty: float = 1.2,
                     repetition_window: int = DEFAULT_REP_WINDOW,
                     frame_cap: bool = True, **_kw) -> Generator[np.ndarray, None, None]:
        """Native low-latency streaming: yields 48 kHz audio as frames are produced.

        Uses the MOSS streaming codec (decode_step), which is bit-exact to the full
        decoder, so streamed audio matches non-streaming quality with no boundary
        clicks. Falls back to a single ``infer`` if the streaming codec is missing.
        """
        if self.sess_codec_step is None or self._codec_stream_spec is None:
            yield self.infer(phonemes=phonemes, text=text, ref_codes=ref_codes,
                             speaker_emb=speaker_emb, use_ref_codes=use_ref_codes,
                             temperature=temperature, top_k=top_k, top_p=top_p,
                             max_new_frames=max_new_frames, repetition_penalty=repetition_penalty,
                             repetition_window=repetition_window)
            return
        if phonemes is None:
            from vieneu_utils.phonemize_text import phonemize_text_with_emotions
            phonemes = phonemize_text_with_emotions(text)
        if frame_cap:
            from vieneu_utils.core_utils import max_expected_frames
            max_new_frames = min(max_new_frames, max_expected_frames(phonemes))
        if not use_ref_codes:
            ref_codes = None
        style_id = self._resolve_style_id()
        anchor = self._speaker_anchor(speaker_emb)
        rows = self._build_rows(phonemes, ref_codes, style_id)
        prompt_embeds = self._embed_rows(rows, anchor)

        # Acquire initial prefill under lock, then do per-iteration ONNX calls
        with self._lock:
            pre = self.sess_pre.run(None, {"inputs_embeds": prompt_embeds})
            past_k = [pre[1 + i] for i in range(self.L)]
            past_v = [pre[1 + self.L + i] for i in range(self.L)]
            h = pre[0][:, -1]
            Tprompt = prompt_embeds.shape[1]
            hist = RepetitionHistory(self.n_vq, repetition_window) if not math.isclose(repetition_penalty, 1.0) else None

        state = self._stream_new_state()
        buffer: List[np.ndarray] = []
        sr = self.SAMPLE_RATE
        emitted = 0
        t_first: Optional[float] = None

        def _target() -> int:
            cap = max(1, chunk_frames)
            if t_first is None:
                return min(cap, _STREAM_LEADIN_FRAMES)
            lead = emitted / sr - (time.perf_counter() - t_first)
            if lead < 0.20:
                return min(cap, _STREAM_LEADIN_FRAMES)
            if lead < 0.55:
                return min(cap, 6)
            if lead < 1.10:
                return min(cap, 8)
            return cap

        for t in range(max_new_frames):
            wav_chunk = None
            # protect ONNX session calls per-iteration; release before yielding
            with self._lock:
                codes, eos = self._acoustic_frame(h, temperature, top_k, top_p, repetition_penalty, hist)
                buffer.append(np.asarray(codes, dtype=np.int64))
                if not eos:
                    slot = np.full((1, 1, self.n_vq + 1), self.audio_pad, dtype=np.int64)
                    slot[:, :, 0] = self.sgs
                    slot[0, 0, 1:] = codes
                    se = self._embed_rows(slot[0], anchor)
                    feed = {"inputs_embeds": se, "position_ids": np.array([[Tprompt + t]], np.int64)}
                    for i in range(self.L):
                        feed[f"past_k_{i}"] = past_k[i]
                        feed[f"past_v_{i}"] = past_v[i]
                    out = self.sess_dec.run(None, feed)
                    h = out[0][:, 0]
                    past_k = [out[1 + i] for i in range(self.L)]
                    past_v = [out[1 + self.L + i] for i in range(self.L)]
                if len(buffer) >= _target() or eos:
                    wav_chunk = self._stream_decode(np.stack(buffer), state)
                    buffer = []

            # yield after the lock is released
            if wav_chunk is not None and wav_chunk.size:
                if t_first is None:
                    t_first = time.perf_counter()
                emitted += wav_chunk.size
                yield wav_chunk
            if eos:
                break

        if buffer:
            with self._lock:
                wav = self._stream_decode(np.stack(buffer), state)
            if wav.size:
                yield wav

    # ── codec (MOSS ONNX) ──────────────────────────────────────────────────────
    def _decode_codes(self, codes: np.ndarray) -> np.ndarray:
        c = np.asarray(codes, dtype=np.int32)[None]                # (1, T, n_vq) — codec wants int32
        lens = np.array([c.shape[1]], dtype=np.int32)
        out = self.sess_codec_dec.run(None, {"audio_codes": c, "audio_code_lengths": lens})
        return out[0][0].mean(0).astype(np.float32)

    def _encode_ref_wav(self, wav: np.ndarray, sr: int) -> np.ndarray:
        """wav: 1D mono float → MOSS ref codes (T, n_vq), torch-free, ``T = n_padded / 3840``.

        Zero-padded to whole codec frames first, and cut to exactly ``T`` frames:
        the ONNX encoder always returns one frame more than the input holds, and
        that frame is the audible codebook-0 = 455 pad artifact (issue #198).
        """
        wav = np.asarray(wav, dtype=np.float32).reshape(-1)
        if sr != self.SAMPLE_RATE:
            import soxr
            wav = soxr.resample(wav, sr, self.SAMPLE_RATE).astype(np.float32)
        wav = pad_to_codec_frame(wav, self.SAMPLE_RATE)
        n_frames = len(wav) // CODEC_SAMPLES_PER_FRAME
        stereo = np.stack([wav, wav])[None].astype(np.float32)     # (1, 2, n)
        lens = np.array([stereo.shape[-1]], dtype=np.int32)
        if self._sess_codec_enc is None:
            import onnxruntime as ort
            self._sess_codec_enc = ort.InferenceSession(
                self._codec_enc_path, self._so, providers=["CPUExecutionProvider"])
        out = self._sess_codec_enc.run(None, {"waveform": stereo, "input_lengths": lens})
        return np.asarray(out[0][0], dtype=np.int64)[:n_frames]    # (T, n_vq)

    def _encode_ref(self, ref_audio_path: str) -> np.ndarray:
        wav, sr = self._load_mono(ref_audio_path, None)
        return self._encode_ref_wav(wav, sr)

    # ── audio I/O (soundfile, torch-free) ──────────────────────────────────────
    def _load_mono(self, ref_audio: Union[str, np.ndarray], sr: Optional[int]) -> Tuple[np.ndarray, int]:
        if isinstance(ref_audio, (str, bytes)) or hasattr(ref_audio, "__fspath__"):
            import soundfile as sf
            wav, sr = sf.read(str(ref_audio), dtype="float32", always_2d=True)  # (n, ch)
            wav = wav.mean(axis=1)                                  # → mono (n,)
        else:
            wav = np.asarray(ref_audio, dtype=np.float32)
            if sr is None:
                raise ValueError("Pass `sr` when giving a waveform array.")
            if wav.ndim == 2:
                wav = wav.mean(axis=0) if wav.shape[0] <= wav.shape[1] else wav.mean(axis=1)
        return np.asarray(wav, dtype=np.float32).reshape(-1), int(sr)

```

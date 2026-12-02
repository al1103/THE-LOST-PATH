## Review: 4 local candidate Vietnamese TTS clips (VieNeu v3 Turbo ONNX/CPU)

Scope respected: this is a plan review only, no execution/listening/provenance claims made here.

### Confirmed against pinned source (no error)
- `backbone_repo`, `onnx_dir`, `onnx_repo`, `onnx_subfolder`, `device`, `backend`, `precision`, `threads`, `babble_retries` are all real `V3TurboVieNeuTTS.__init__` kwargs — correctly used.
- `style` really is deprecated/ignored (`_resolve_style_id()` always returns the fixed natural-style token) — the proposal's refusal to use `style='buồn'` as evidence of "diễn cảm" is correct.
- `voice=None` really does resolve to `self._default_voice` via `_resolve_ref` — matches "log canonical voice ID at load" plan.
- `apply_watermark=False` is correctly chosen to avoid the optional `resemble-perth`/torch dependency (watermark extra is not in core install) — good catch, avoids an install/dependency contradiction.
- `denoise=False` is a harmless no-op for the preset-voice path (`_resolve_ref` only consults `denoise` inside `_enroll_reference`, which never runs when `ref_audio=None`) — correctly reasoned.
- `max_new_frames=100` is a safe outer ceiling; the engine additionally self-caps per chunk via `max_expected_frames(ph)` inside `_cap_frames`, so 100 won't truncate the short lines given in §2 budgets.

### Technical gaps to resolve before execution (not fatal, but must be nailed down)

1. **`codec_dir` is not reachable through the public wrapper.** `V3TurboVieNeuTTS.__init__` only forwards `onnx_repo`/`onnx_dir` to `OnnxV3LiteEngine`, never `codec_dir`/`codec_repo`. Left as default, `OnnxV3LiteEngine.__init__` will call `self._fetch(codec_repo, _CODEC_FILES, None)` → live `hf_hub_download` for every codec file. The proposal correctly identifies this ("Public wrapper không forward codec_dir") and proposes an "allowlist loader" patch, but doesn't specify *where* the patch is applied. Because every call site does a **local** `from huggingface_hub import hf_hub_download` inside the function body at call time, the fix must monkeypatch the attribute on the `huggingface_hub` module object itself (`huggingface_hub.hf_hub_download = ...`) *before* `OnnxV3LiteEngine()` is constructed — patching a locally-imported name anywhere else will not intercept it. This needs to be written down explicitly as an implementation step, not left implicit.

2. **An unconditional, undeclared hidden-file lookup exists at init: `denoiser.onnx`.** `OnnxV3LiteEngine.__init__` always calls `self._load_denoiser()` → `_resolve_root_file("denoiser.onnx")`, regardless of the `denoise` flag or preset-only usage. This file is **not** in the 13-file manifest and is not fetched. With `HF_HUB_OFFLINE=1`, `hf_hub_download` raises before any network syscall and the SDK's own `except Exception: return None` silently swallows it — so `engine.denoiser` ends up `None` (harmless, since denoise isn't used for preset synthesis), but **this means the harness's own promised "log every hidden request, report to Root" guarantee (§3.3.4) cannot actually observe this specific attempt** — it never reaches the harness's logging layer or the sandbox-exec network-deny log, since no syscall occurs. This should be documented as a known, expected, functionally-inert exception rather than silently assumed covered by the general "hidden request fails and gets logged" claim, since in this one case it fails *before* the logging layer can see it.

3. **Flat-directory assumption for `onnx_dir`/`codec_dir` is implicit, not stated.** When `onnx_dir` (or a patched `codec_dir`) is supplied directly, the loader does `vd = Path(onnx_dir)` / `cd = Path(codec_dir)` with no subfolder join — i.e. all 7 "onnx_update" files and all 6 codec files must sit flat, directly inside those two directories (not nested under `onnx_update/`). The proposal's manifest paths show `onnx_update/...` prefixes; the staging step must explicitly flatten these before pointing `onnx_dir` at them, or the loader will fail to find files. Worth adding as an explicit staging instruction.

4. **Reproducibility caveat is correctly scoped but worth tightening**: fixing `np.random.seed()` only constrains `np.random.choice` in `_sample`; ONNX Runtime with `threads=2` can still introduce floating-point nondeterminism in multi-threaded reductions upstream of sampling. The proposal already states this is "best-effort, not bit-exact," which is the right level of claim — no correction needed, just confirming it isn't overstated.

### Not a problem (false leads checked and ruled out)
- `silence_p`/`crossfade_p` are accepted-but-unused parameters in this pinned `infer()` body (the actual join silence comes from `gaps_to_silence(gaps)`, computed from punctuation, not these kwargs) — proposal doesn't invoke them, so no issue.
- The four-infer-call, fixed-literal, no-retry, no-post-processing, raw-WAV, fail-closed/STOP design is internally consistent and matches the actual `infer()` signature and chunk/gap handling in the pinned source.
- Disk/time budgets are self-policing (explicit "exceeds → escalate to Root"), not asserted as guaranteed-sufficient — acceptable.

### Verdict

**OVERALL PASS**, conditional on resolving findings (1)–(3) as concrete implementation steps (monkeypatch target, documented denoiser hidden-request caveat, flat-directory staging) before setup/synthesis begins. None of these are fatal to the narrowly-scoped candidate-only goal — the proposal's own fail-closed STOP criteria (checksum mismatch, guard not firing, unresolved hidden request) already bound the blast radius of each gap to "halt and report to Root," not "silently produce a mislabeled or network-leaked artifact." Findings (1)–(3) should be written into the harness spec explicitly rather than left as "the allowlist loader will handle it."

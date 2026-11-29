"""Read-only PCM signal/metadata audit; does not judge voice acting."""
from array import array
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "public/uncle-bay/audio"
OUTPUT = ROOT / "test-results/uncle-bay/audio-quality.json"
manifest = json.loads((AUDIO / "voice-manifest.json").read_text(encoding="utf-8-sig"))
sfx_manifest = json.loads((AUDIO / "sfx-manifest.json").read_text(encoding="utf-8-sig"))
durations = json.loads((ROOT / "src/uncle-bay/audio-durations.json").read_text(encoding="utf-8-sig"))
voices = {record["file"]: (voice_id, record) for voice_id, record in manifest.items()}
effects = {record["file"]: (cue_id, record) for cue_id, record in sfx_manifest.items()}
errors, warnings, files = [], [], []

for voice_id, record in manifest.items():
    if not (AUDIO / record["file"]).is_file():
        errors.append(f"Missing voice {voice_id}: {record['file']}")

for path in sorted(AUDIO.glob("*.wav")):
    with wave.open(str(path), "rb") as reader:
        channels, width, rate = reader.getnchannels(), reader.getsampwidth(), reader.getframerate()
        frames = reader.getnframes()
        raw = reader.readframes(frames)
    if width != 2 or channels not in (1, 2) or rate < 8000 or not frames:
        errors.append(f"Invalid PCM parameters: {path.name}")
        continue
    samples = array("h", raw)
    if sys.byteorder != "little":
        samples.byteswap()
    peak = max(abs(sample) for sample in samples)
    rms = math.sqrt(sum(sample * sample for sample in samples) / len(samples))
    near_full_scale = sum(abs(sample) >= 32760 for sample in samples)
    nonquiet = [index for index, sample in enumerate(samples) if abs(sample) >= 64]
    leading = nonquiet[0] / (rate * channels) if nonquiet else frames / rate
    trailing = (len(samples) - 1 - nonquiet[-1]) / (rate * channels) if nonquiet else frames / rate
    seconds = frames / rate
    record = {
        "file": path.name, "channels": channels, "sampleRate": rate, "frames": frames,
        "seconds": round(seconds, 6), "peakDbFS": round(20 * math.log10(peak / 32768), 2) if peak else None,
        "rmsDbFS": round(20 * math.log10(rms / 32768), 2) if rms else None,
        "nearFullScaleSamples": near_full_scale,
        "leadingQuietSeconds": round(leading, 4), "trailingQuietSeconds": round(trailing, 4),
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }
    if not nonquiet:
        errors.append(f"Silent file: {path.name}")
    if near_full_scale / len(samples) > 0.001:
        errors.append(f"Excess near-full-scale PCM: {path.name}")
    if path.name in voices:
        voice_id, authored = voices[path.name]
        record["voiceId"] = voice_id
        if abs(seconds - authored["seconds"]) > 1 / rate + 1e-7:
            errors.append(f"Voice manifest duration mismatch: {voice_id}")
        if voice_id not in durations or abs(seconds - durations[voice_id]) > 1 / rate + 1e-7:
            errors.append(f"Subtitle duration mismatch: {voice_id}")
        if path.stat().st_size != authored["bytes"]:
            errors.append(f"Voice manifest size mismatch: {voice_id}")
        if leading > 0.8 or trailing > 1.0:
            warnings.append({"voiceId": voice_id, "leading": leading, "trailing": trailing})
    elif path.name in effects:
        cue_id, authored = effects[path.name]
        record["effectId"] = cue_id
        if abs(seconds - authored["seconds"]) > 1 / rate + 1e-7 or path.stat().st_size != authored["bytes"]:
            errors.append(f"Effect manifest mismatch: {cue_id}")
    else:
        record["unreferenced"] = True
        warnings.append({"file": path.name, "kind": "Unreferenced clip outside both runtime manifests"})
    files.append(record)

if len(files) < len(manifest):
    errors.append("Decoded file count is less than expected voice count")
report = {
    "scope": "Read-only local PCM signal and voice/subtitle metadata audit; not perceived naturalness, human acting or packaged playback proof",
    "checkedAtUTC": datetime.now(timezone.utc).isoformat(),
    "fileCount": len(files), "voiceCount": sum("voiceId" in item for item in files),
    "effectCount": sum("effectId" in item for item in files),
    "unreferencedFiles": [item["file"] for item in files if item.get("unreferenced")],
    "nearFullScaleSamples": sum(item["nearFullScaleSamples"] for item in files),
    "errors": errors, "warnings": warnings, "files": files,
}
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({key: value for key, value in report.items() if key != "files"}, ensure_ascii=False, indent=2))
sys.exit(1 if errors else 0)

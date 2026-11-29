"""Bake authored Vietnamese lines to local WAVs; the game never runs a speech model.

Input: public/uncle-bay/audio/voice-script.json, an array of {id,text,speaker}.
The Vietnamese Edge voice returned NoAudioReceived in this environment (the
English control worked). This local MMS fallback is explicitly credited.
"""
from pathlib import Path
import json
import re
import numpy as np
import soundfile as sf
import torch
from transformers import VitsModel, AutoTokenizer, set_seed

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'uncle-bay' / 'audio'
lines = json.loads((OUT / 'voice-script.json').read_text(encoding='utf-8'))
assert isinstance(lines, list) and lines
assert len({line['id'] for line in lines}) == len(lines), 'Voice IDs must be unique'
assert all(re.fullmatch(r'[a-zA-Z0-9_-]+', line['id']) and line['text'].strip() for line in lines)
torch.set_num_threads(4)
model_id = 'facebook/mms-tts-vie'
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = VitsModel.from_pretrained(model_id)
model.eval()
model.speaking_rate = .89
model.noise_scale = .55
model.noise_scale_duration = .65
rate = model.config.sampling_rate
manifest = {}

for index, line in enumerate(lines):
    target = OUT / ('voice-' + line['id'] + '.wav')
    text = line['text'].replace('02:00', 'hai giờ sáng').replace('2:00', 'hai giờ sáng')
    parts = [s.strip() for s in re.split(r'\.{3}|…|(?<=[.!?])\s+', text) if s.strip()]
    audio_parts = [np.zeros(round(rate * .1), dtype=np.float32)]
    for part_index, part in enumerate(parts):
        set_seed(200 + index * 11 + part_index)
        with torch.inference_mode():
            samples = model(**tokenizer(part, return_tensors='pt')).waveform[0].cpu().numpy()
        fade = min(round(rate * .008), len(samples) // 3)
        samples[:fade] *= np.linspace(0, 1, fade)
        samples[-fade:] *= np.linspace(1, 0, fade)
        audio_parts.extend([samples, np.zeros(round(rate * (.3 if part_index < len(parts) - 1 else .22)), dtype=np.float32)])
    audio = np.concatenate(audio_parts)
    audio *= .77 / max(.05, float(np.max(np.abs(audio))))
    assert np.isfinite(audio).all() and len(audio) > rate * .3
    sf.write(target, audio, rate, subtype='PCM_16')
    manifest[line['id']] = {'file': target.name, 'text': line['text'], 'speaker': line.get('speaker', 'Chú Bảy'), 'seconds': round(len(audio) / rate, 3), 'bytes': target.stat().st_size}
    print(json.dumps({'id': line['id'], 'seconds': manifest[line['id']]['seconds'], 'bytes': target.stat().st_size}), flush=True)

(OUT / 'voice-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
(ROOT / 'src' / 'uncle-bay' / 'audio-durations.json').write_text(json.dumps({key: value['seconds'] for key, value in manifest.items()}, indent=2), encoding='utf-8')
(OUT / 'VOICE-CREDITS.txt').write_text(
    'Vietnamese synthetic dialogue baked locally with Meta MMS, facebook/mms-tts-vie.\n'
    'Model: https://huggingface.co/facebook/mms-tts-vie\n'
    'Model card license: CC-BY-NC 4.0. See model card before commercial redistribution/use.\n'
    'Text: original fictional Uncle Bay / Twelve Nights dialogue authored for this project.\n'
    'Not a human actor recording or a clone of an identifiable person.\n'
    'Model weights and Python are not included or required by the installed game.\n'
    'Original procedural ambience/household effects: scripts/generate-uncle-bay-sfx.py.\n', encoding='utf-8')
print(json.dumps({'voices': len(manifest), 'bytes': sum(v['bytes'] for v in manifest.values())}), flush=True)

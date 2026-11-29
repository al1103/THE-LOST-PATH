"""Original procedural rural-night / household sound assets; no third-party recordings."""
from pathlib import Path
import json
import wave
import numpy as np
from scipy import signal

RATE = 22050
OUT = Path(__file__).resolve().parents[1] / 'public' / 'uncle-bay' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(2702)
manifest = {}

def timeline(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float64) / RATE

def noise(t, cutoff=1500, kind='lowpass'):
    sos = signal.butter(2, cutoff, kind, fs=RATE, output='sos')
    return signal.sosfilt(sos, rng.normal(0, 1, len(t)))

def save(name, samples, level=.65, loop=False):
    samples = np.nan_to_num(np.asarray(samples, dtype=np.float64))
    peak = max(.00001, float(np.max(np.abs(samples))))
    samples = samples / peak * level
    edge = min(len(samples) // 5, round(RATE * (.045 if loop else .008)))
    if edge:
        ramp = np.sin(np.linspace(0, np.pi / 2, edge)) ** 2
        samples[:edge] *= ramp
        samples[-edge:] *= ramp[::-1]
    assert np.isfinite(samples).all() and np.max(np.abs(samples)) <= 1
    assert np.sqrt(np.mean(samples ** 2)) > .0001
    target = OUT / (name + '.wav')
    with wave.open(str(target), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((samples * 32767).astype('<i2').tobytes())
    manifest[name] = {'file': target.name, 'seconds': round(len(samples) / RATE, 3), 'bytes': target.stat().st_size, 'origin': 'original procedural synthesis'}

# Several independent insects: short, uneven chirps with spaces between clusters.
t = timeline(36)
bed = np.zeros_like(t)
for frequency, period, phase in [(4220, .82, .1), (5160, 1.31, .34), (3670, 1.73, .7), (5900, 2.11, 1.2)]:
    cycle = (t + phase) % period
    cluster = (cycle < period * .42).astype(float)
    chirp = np.maximum(0, np.sin(2 * np.pi * (19 + period) * t)) ** 5
    breath = .55 + .45 * np.sin(t * (1.4 / period) + phase) ** 2
    bed += np.sin(2 * np.pi * frequency * t + .12 * np.sin(t * 8)) * chirp * cluster * breath
save('crickets', bed + .08 * noise(t, 3600), .45, True)

t = timeline(24)
save('wind', noise(t, 480) * (.4 + .24 * np.sin(t * .51) + .18 * np.sin(t * .93)), .4, True)
t = timeline(28)
rain = noise(t, 3200, 'highpass') * (.6 + .08 * np.sin(t * .7))
for position in [1.1, 3.5, 6.7, 7.8, 11.4, 16, 19.3, 22.2, 26.7]:
    x = np.maximum(0, t - position)
    rain += (t >= position) * .45 * np.exp(-x * 45) * np.sin(2 * np.pi * (900 * x - 550 * x * x))
save('rain-roof', rain, .42, True)

t = timeline(4)
fan = .25 * np.sin(2 * np.pi * 50 * t) + .1 * np.sin(2 * np.pi * 150 * t)
fan += noise(t, 950) * (.5 + .16 * np.sin(2 * np.pi * 17 * t))
save('fan', fan, .35, True)

t = timeline(2.25)
wood = np.zeros_like(t)
for position, strength in [(0.1, 1), (.61, .77), (1.23, .9)]:
    x = np.maximum(0, t - position)
    contact = np.exp(-x * 110) * noise(t, 2600)
    body = .8 * np.sin(2 * np.pi * 163 * x) * np.exp(-x * 14)
    body += .36 * np.sin(2 * np.pi * 347 * x) * np.exp(-x * 22)
    body += .15 * np.sin(2 * np.pi * 790 * x) * np.exp(-x * 43)
    wood += (t >= position) * strength * (contact + body)
save('knock', wood, .72)

t = timeline(1.9)
frequency = 110 + 140 * np.sin(np.pi * t / 1.9) ** 2 + 13 * np.sin(t * 47)
phase = 2 * np.pi * np.cumsum(frequency) / RATE
creak = sum(np.sin(phase * k) / k ** 1.8 for k in range(1, 8))
creak *= np.sin(np.pi * t / 1.9) ** 1.5 * (.55 + .45 * np.sin(t * 19) ** 6)
save('door-creak', creak + noise(t, 1800) * .07, .48)

t = timeline(.36)
step = noise(t, 2900) * np.exp(-t * 46) + .65 * np.sin(t * 2 * np.pi * 140) * np.exp(-t * 25)
step += .17 * noise(t, 4000) * np.exp(-np.maximum(0, t - .065) * 35) * (t > .065)
save('tile-step', step, .6)

t = timeline(.16)
click = noise(t, 2200, 'highpass') * np.exp(-t * 160)
click += .28 * np.sin(2 * np.pi * 1550 * t) * np.exp(-t * 110)
click += .4 * noise(t, 3300, 'highpass') * np.exp(-np.maximum(0, t - .054) * 200) * (t > .054)
save('flashlight-click', click, .58)

t = timeline(.85)
cell = noise(t, 1700) * np.exp(-t * 28)
cell += .5 * np.sin(2 * np.pi * 1800 * t) * np.exp(-np.maximum(0, t - .28) * 80) * (t > .28)
cell += .7 * noise(t, 2800) * np.exp(-np.maximum(0, t - .61) * 70) * (t > .61)
save('battery', cell, .48)

t = timeline(.6)
save('pickup', noise(t, 1800) * np.sin(np.pi * t / .6) ** 2 * np.exp(-t * 7), .35)
t = timeline(2.4)
bell = np.sin(t * 2 * np.pi * 1810) + .66 * np.sin(t * 2 * np.pi * 2310)
bell *= (.35 + .65 * np.sin(t * 2 * np.pi * 21) ** 2)
bell *= (((t > .12) & (t < .66)) | ((t > .95) & (t < 1.48)))
save('telephone', bell, .42)
t = timeline(1.25)
save('radio', noise(t, 2200) * (.35 + .65 * np.sin(t * 17) ** 2) + .04 * np.sin(t * 2 * np.pi * (400 + 80 * t)), .3)

t = timeline(2.7)
dog = np.zeros_like(t)
for position in [.2, .77, 1.55]:
    x = np.maximum(0, t - position)
    f = 140 - 45 * np.minimum(x * 4, 1)
    throat = signal.sawtooth(2 * np.pi * f * x, .7)
    envelope = (1 - np.exp(-x * 180)) * np.exp(-x * 14) * (t >= position)
    dog += throat * envelope
save('distant-dog', signal.sosfilt(signal.butter(2, 750, fs=RATE, output='sos'), dog), .3)
t = timeline(10)
frequency = 63 + 22 * np.sin(np.pi * t / 10) + 3 * np.sin(t * 5)
phase = 2 * np.pi * np.cumsum(frequency) / RATE
engine = sum(np.sin(phase * k) / k ** 1.5 for k in range(1, 7))
engine += .3 * noise(t, 600)
save('distant-motorbike', engine * np.sin(np.pi * t / 10) ** 3, .24)

(OUT / 'sfx-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
print(json.dumps({'files': len(manifest), 'bytes': sum(x['bytes'] for x in manifest.values()), 'output': str(OUT)}))

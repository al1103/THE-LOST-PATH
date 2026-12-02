import fs from 'node:fs';
const first = '/tmp/mgl-audio01-pilot-pcm', second = '/tmp/mgl-audio01-pilot-pcm';
const kernels = [.25, .5, .75].map(f => {
  const weights = [];
  for (let k = -15; k <= 16; k++) { const x = k - f; const sinc = x => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x); weights.push(sinc(x) * sinc(x / 16)); }
  const sum = weights.reduce((a, b) => a + b, 0); return weights.map(x => x / sum);
});
const results = [];
for (const sampleRate of [44100, 48000]) for (const recipe of ['bed', 'controls-stress', 'near-cues']) {
  const base = sampleRate === 44100 && recipe === 'bed' ? first : second;
  const arrays = [0, 1].map(ch => { const b = fs.readFileSync(`${base}/${sampleRate}-${recipe}-ch${ch}.f32le`); return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); });
  let samplePeak = 0, firPeak = 0;
  for (const data of arrays) {
    for (let n = 0; n < data.length; n++) samplePeak = Math.max(samplePeak, Math.abs(data[n]));
    for (let n = 0; n < data.length; n++) for (const weights of kernels) {
      let value = 0;
      for (let k = 0; k < weights.length; k++) { const index = n + k - 15; if (index >= 0 && index < data.length) value += data[index] * weights[k]; }
      firPeak = Math.max(firPeak, Math.abs(value));
    }
  }
  const result = { sampleRate, recipe, samplePeak, samplePeakDbFS: 20 * Math.log10(samplePeak), lanczos32Tap4xPeak: Math.max(samplePeak, firPeak), lanczos32Tap4xPeakDbFS: 20 * Math.log10(Math.max(samplePeak, firPeak)), note: 'Independent 32-tap normalized windowed-sinc 4x reconstructed-peak estimate; not certified ITU meter or audition' };
  results.push(result); console.log(JSON.stringify(result)); fs.writeFileSync(`${second}/fir-reduction-results.json`, JSON.stringify(results, null, 2));
}
if (results.some(x => x.lanczos32Tap4xPeak > 10 ** (-1 / 20))) process.exitCode = 1;

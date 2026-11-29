import { inflateSync } from 'node:zlib';

// Decode Chromium screenshots using Node's built-in zlib; no image dependency/install.
export function screenshotLuminance(png: Buffer) {
  if (png.subarray(1, 4).toString() !== 'PNG') throw Error('Expected a PNG screenshot');
  let width = 0, height = 0, channels = 0; const chunks: Buffer[] = [];
  for (let offset = 8; offset < png.length;) {
    const size = png.readUInt32BE(offset), type = png.toString('ascii', offset + 4, offset + 8), data = png.subarray(offset + 8, offset + 8 + size);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      if (data[8] !== 8 || ![2, 6].includes(data[9]) || data[12] !== 0) throw Error('Unsupported PNG screenshot encoding');
      channels = data[9] === 6 ? 4 : 3;
    }
    if (type === 'IDAT') chunks.push(data);
    offset += size + 12;
  }
  if (!width || !height || !channels) throw Error('Missing PNG dimensions');
  const raw = inflateSync(Buffer.concat(chunks)), stride = width * channels;
  let previous = Buffer.alloc(stride), offset = 0, sum = 0, bright = 0;
  const paeth = (a: number, b: number, c: number) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < height; y++) {
    const filter = raw[offset++], row = Buffer.alloc(stride);
    if (filter > 4) throw Error('Invalid PNG row filter');
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? row[x - channels] : 0, up = previous[x], upperLeft = x >= channels ? previous[x - channels] : 0;
      const predictor = [0, left, up, Math.floor((left + up) / 2), paeth(left, up, upperLeft)][filter];
      row[x] = (raw[offset++] + predictor) & 255;
    }
    for (let x = 0; x < stride; x += channels) { const luminance = .2126 * row[x] + .7152 * row[x + 1] + .0722 * row[x + 2]; sum += luminance; if (luminance > 30) bright++; }
    previous = row;
  }
  return { mean: sum / (width * height), brightFraction: bright / (width * height), width, height };
}

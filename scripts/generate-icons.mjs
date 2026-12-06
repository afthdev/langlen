import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(import.meta.dirname, '../public/icons');
fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function inEllipse(px, py, cx, cy, rx, ry, angleRad = 0) {
  const dx = px - cx;
  const dy = py - cy;
  const cos = Math.cos(-angleRad);
  const sin = Math.sin(-angleRad);
  const ux = dx * cos - dy * sin;
  const uy = dx * sin + dy * cos;
  return (ux * ux) / (rx * rx) + (uy * uy) / (ry * ry) <= 1;
}

function inRoundedRect(px, py, x, y, w, h, r) {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const rx = Math.max(x + r - px, 0, px - (x + w - r));
  const ry = Math.max(y + r - py, 0, py - (y + h - r));
  return Math.hypot(rx, ry) <= r;
}

function renderRaccoonIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const s = (maskable ? 0.72 : 0.88) * (size / 64);
  const ox = size / 2;
  const oy = size / 2;
  const cornerR = maskable ? 0 : size * 0.23;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;

      let alpha = 255;
      if (cornerR > 0) {
        const rx = Math.max(cornerR - x, 0, x - (size - 1 - cornerR));
        const ry = Math.max(cornerR - y, 0, y - (size - 1 - cornerR));
        const d = Math.hypot(rx, ry);
        if (d > cornerR) alpha = 0;
        else if (d > cornerR - 1.2) alpha = Math.round(((cornerR - d) / 1.2) * 255);
      }
      if (alpha === 0) continue;

      // Raccoon bandit slate gradient background (#465066 -> #2F3748)
      const t = (x + y) / (size * 2);
      let r = Math.round(70 * (1 - t) + 47 * t);
      let g = Math.round(80 * (1 - t) + 55 * t);
      let b = Math.round(102 * (1 - t) + 72 * t);

      // Normalized coordinates centered at (32, 32)
      const nx = 32 + (x - ox) / s;
      const ny = 32 + (y - oy) / s;

      // Outer raccoon ears
      if (
        inEllipse(nx, ny, 19, 19, 6.2, 7.2, -0.35) ||
        inEllipse(nx, ny, 45, 19, 6.2, 7.2, 0.35)
      ) {
        r = 37;
        g = 44;
        b = 61;
      }

      // Cream inner ears
      if (
        inEllipse(nx, ny, 19.5, 19.5, 3.2, 4.1, -0.35) ||
        inEllipse(nx, ny, 44.5, 19.5, 3.2, 4.1, 0.35)
      ) {
        r = 243;
        g = 236;
        b = 227;
      }

      // Main raccoon head (#707B93)
      if (inEllipse(nx, ny, 32, 34.5, 20, 16)) {
        r = 112;
        g = 123;
        b = 147;
      }

      // Forehead stripe
      if (inRoundedRect(nx, ny, 29.8, 18.6, 4.4, 9.5, 2.1)) {
        r = 50;
        g = 59;
        b = 78;
      }

      // Dark bandit eye mask (#222938)
      if (
        inEllipse(nx, ny, 22.5, 33.5, 8.6, 6.3, -0.18) ||
        inEllipse(nx, ny, 41.5, 33.5, 8.6, 6.3, 0.18)
      ) {
        r = 34;
        g = 41;
        b = 56;
      }

      // Warm cream snout (#F7F3EC)
      if (inEllipse(nx, ny, 32, 42.5, 11.4, 6.9)) {
        r = 247;
        g = 243;
        b = 236;
      }

      // Bright white sclera eyes
      if (
        Math.hypot(nx - 22.8, ny - 33.2) <= 3.9 ||
        Math.hypot(nx - 41.2, ny - 33.2) <= 3.9
      ) {
        r = 255;
        g = 255;
        b = 255;
      }

      // Deep pupils
      if (
        Math.hypot(nx - 23.2, ny - 33.2) <= 2.2 ||
        Math.hypot(nx - 40.8, ny - 33.2) <= 2.2
      ) {
        r = 24;
        g = 29;
        b = 41;
      }

      // Crisp catchlights
      if (
        Math.hypot(nx - 24, ny - 32.2) <= 0.85 ||
        Math.hypot(nx - 41.6, ny - 32.2) <= 0.85
      ) {
        r = 255;
        g = 255;
        b = 255;
      }

      // Cute button nose
      if (inEllipse(nx, ny, 32, 40.2, 3.3, 2.3)) {
        r = 30;
        g = 36;
        b = 50;
      }

      // Woodland copper scarf accent (#E07A38)
      if (inRoundedRect(nx, ny, 21, 50.8, 22, 4.8, 2.4)) {
        r = 224;
        g = 122;
        b = 56;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = alpha;
    }
  }

  return encodePng(size, size, rgba);
}

const targets = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-192.png', size: 192, maskable: true },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: false },
];

for (const t of targets) {
  const png = renderRaccoonIcon(t.size, t.maskable);
  fs.writeFileSync(path.join(outDir, t.file), png);
}

console.log(`Generated ${targets.length} LangLen Raccoon PWA icons in ${outDir}`);

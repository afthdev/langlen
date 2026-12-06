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

function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const invDenom = 1 / (dot00 * dot11 - dot01 * dot01 || 1);
  const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
  const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function renderIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.72 : 0.88;
  const cx = size / 2;
  const cy = size / 2;
  const radius = maskable ? 0 : size * 0.23;

  const eyeOffsetX = size * 0.145 * scale;
  const eyeY = cy - size * 0.04 * scale;
  const lensR = size * 0.145 * scale;
  const frameW = Math.max(2, size * 0.032 * scale);
  const pupilR = size * 0.058 * scale;
  const glintR = size * 0.02 * scale;

  const beakTopY = cy + size * 0.11 * scale;
  const beakBotY = cy + size * 0.21 * scale;
  const beakHalfW = size * 0.068 * scale;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;

      let alpha = 255;
      if (radius > 0) {
        const rx = Math.max(radius - x, 0, x - (size - 1 - radius));
        const ry = Math.max(radius - y, 0, y - (size - 1 - radius));
        const d = Math.hypot(rx, ry);
        if (d > radius) alpha = 0;
        else if (d > radius - 1.2) alpha = Math.round(((radius - d) / 1.2) * 255);
      }
      if (alpha === 0) continue;

      // Fresh emerald-to-teal gradient background
      const t = (x + y) / (size * 2);
      let r = Math.round(16 * (1 - t) + 5 * t);
      let g = Math.round(185 * (1 - t) + 150 * t);
      let b = Math.round(129 * (1 - t) + 105 * t);

      // Soft mint belly glow at lower center
      const bellyDist = Math.hypot((x - cx) * 0.85, (y - (cy + size * 0.26 * scale)) * 1.1);
      if (bellyDist < size * 0.22 * scale) {
        r = 167;
        g = 243;
        b = 208;
      }

      // Twin minimalist owl-lens circles
      const dLeft = Math.hypot(x - (cx - eyeOffsetX), y - eyeY);
      const dRight = Math.hypot(x - (cx + eyeOffsetX), y - eyeY);
      const dEye = Math.min(dLeft, dRight);

      if (dEye <= lensR + frameW) {
        if (dEye <= lensR) {
          r = 255;
          g = 255;
          b = 255;
        } else {
          r = 6;
          g = 95;
          b = 70;
        }
      }

      // Pupils + crisp eye sparkle
      const dPupilL = Math.hypot(x - (cx - eyeOffsetX + size * 0.008), y - eyeY);
      const dPupilR = Math.hypot(x - (cx + eyeOffsetX + size * 0.008), y - eyeY);
      if (dPupilL <= pupilR || dPupilR <= pupilR) {
        r = 15;
        g = 23;
        b = 42;
      }

      const dGlintL = Math.hypot(
        x - (cx - eyeOffsetX + size * 0.025 * scale),
        y - (eyeY - size * 0.022 * scale),
      );
      const dGlintR = Math.hypot(
        x - (cx + eyeOffsetX + size * 0.025 * scale),
        y - (eyeY - size * 0.022 * scale),
      );
      if (dGlintL <= glintR || dGlintR <= glintR) {
        r = 255;
        g = 255;
        b = 255;
      }

      // Warm amber beak
      if (
        pointInTriangle(
          x,
          y,
          cx - beakHalfW,
          beakTopY,
          cx + beakHalfW,
          beakTopY,
          cx,
          beakBotY,
        )
      ) {
        r = 245;
        g = 158;
        b = 11;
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
  const png = renderIcon(t.size, t.maskable);
  fs.writeFileSync(path.join(outDir, t.file), png);
}

console.log(`Generated ${targets.length} LangLen PWA icons in ${outDir}`);

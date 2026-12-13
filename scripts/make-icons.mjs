// PWA 아이콘 생성기 (의존성 없음): node scripts/make-icons.mjs
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// 단위 좌표(0~1) 도형: 둥근 사각형
const rr = (px, py, x0, y0, x1, y1, r) => {
  const cx = Math.min(Math.max(px, x0 + r), x1 - r), cy = Math.min(Math.max(py, y0 + r), y1 - r);
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
};
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

// 점 하나의 색 (배경 그라데이션 + 덤벨). 덤벨은 마스커블 안전영역(중앙 80%) 안에 둡니다.
function colorAt(u, v) {
  const bg = mix([11, 17, 32], [24, 36, 64], v);
  const dark = [4, 120, 87], light = [52, 211, 153], mid = [16, 185, 129];
  const bar = rr(u, v, 0.30, 0.465, 0.70, 0.535, 0.03);
  const inner = rr(u, v, 0.215, 0.31, 0.30, 0.69, 0.035) || rr(u, v, 0.70, 0.31, 0.785, 0.69, 0.035);
  const outer = rr(u, v, 0.15, 0.385, 0.215, 0.615, 0.03) || rr(u, v, 0.785, 0.385, 0.85, 0.615, 0.03);
  if (inner) return mix(light, mid, (v - 0.31) / 0.38);
  if (outer) return mix(mid, dark, (v - 0.385) / 0.23);
  if (bar) return light;
  return bg;
}

function render(size) {
  const SS = 3;
  return png(size, (x, y) => {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const c = colorAt((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size);
      r += c[0]; g += c[1]; b += c[2];
    }
    const n = SS * SS;
    return [Math.round(r / n), Math.round(g / n), Math.round(b / n), 255];
  });
}

mkdirSync("public/icons", { recursive: true });
for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180], ["favicon-32.png", 32]]) {
  writeFileSync("public/icons/" + name, render(size));
  console.log("wrote", name);
}

// s12 BARK BAKE (trees part, docs/MODELS_12.md "bark"): the procedural redwood / old-oak bark of the giant trees, baked once
// to PNGs (deterministic: integer hashes, no Math.random) because generating it in the page takes ~5 s.
//   node src/models/t12_bark.mjs  ->  textures/t12_bark_col.png  (1024x2048 RGBA: sRGB colour, A = moss affinity)
//                                     textures/t12_bark_nrm.png  (1024x2048 RGB tangent-space normal, +x = +u, +y = +v)
//                                     textures/t12_bark_h.png    (256x512 grey: blurred height for the trunk vertex displacement)
// Row 0 of every image is v = 1 (top), as PNGs are stored; web/story/m12/trees.js loads them with imageOrientation 'flipY'.
// One tile = 10.4 u (around) x 20 u (up). The pattern: a periodic, domain-warped, vertically stretched voronoi gives a net of
// furrows that wander, split and merge (interlacing ridges); plates have rounded shoulders, uneven horizontal cracks that break
// them into stacked blocks, fibre streaks, warm red-brown tones per plate, grey weathered crests and sparse lichen patches.
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { fileURLToPath } from 'url';
export function barkGen(o = {}) {
  const NXo = o.NX ?? 9, NYo = o.NY ?? 4, AY = o.AY ?? 0.3;
  const W = o.W ?? 1024, Hp = o.H ?? 2048, TW = 10.4, TH = 20;
  const sx = TW / W, sy = TH / Hp;
  const ih = (a, b, c) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483587); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  // periodic value noise: x,y in world u, lattice (cx, cy) cells per tile
  const vn = (x, y, nx, ny, s) => { const fx = x / TW * nx, fy = y / TH * ny, xi = Math.floor(fx), yi = Math.floor(fy), tx = fx - xi, ty = fy - yi;
    const w = (i, j) => ih(((i % nx) + nx) % nx, ((j % ny) + ny) % ny, s);
    const ux = tx * tx * (3 - 2 * tx), uy = ty * ty * (3 - 2 * ty);
    const a = w(xi, yi), b = w(xi + 1, yi), c = w(xi, yi + 1), d = w(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
  const fbm = (x, y, nx, ny, s, oc = 3) => { let v = 0, a = 0.5, t = 0; for (let k = 0; k < oc; k++) { v += a * vn(x, y, nx << k, ny << k, s + k * 17); t += a; a *= 0.5; } return v / t; };
  // periodic anisotropic voronoi: cells NX x NY; returns via out [edge distance, cell id hash, horizontal(0..1)]
  const vor = (x, y, NX, NY, ay, s, out) => {
    const cw = TW / NX, ch = TH / NY, cx = x / cw, cy = y / ch, ix = Math.floor(cx), iy = Math.floor(cy);
    let best = 1e9, bx = 0, by = 0, bid = 0; const px = [], py = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const I = ix + i, J = iy + j, wi = ((I % NX) + NX) % NX, wj = ((J % NY) + NY) % NY;
      const fx = (I + 0.12 + 0.76 * ih(wi, wj, s)) * cw, fy = (J + 0.1 + 0.8 * ih(wi, wj, s + 1)) * ch * ay; px.push(fx); py.push(fy);
      const dx = fx - x, dy = fy - y * ay, d = dx * dx + dy * dy; if (d < best) { best = d; bx = fx; by = fy; bid = ih(wi, wj, s + 2); } }
    let e = 1e9, hz = 0; const X = x, Y = y * ay;
    for (let k = 0; k < 9; k++) { const qx = px[k], qy = py[k]; if (qx === bx && qy === by) continue; const mx = qx - bx, my = qy - by, L = Math.hypot(mx, my);
      const dd = ((X - (bx + qx) / 2) * mx + (Y - (by + qy) / 2) * my) / L; const nx = mx / L, ny = my / L, de = -dd / Math.hypot(nx, ny * ay); if (de < e) { e = de; hz = Math.abs(ny * ay) / Math.hypot(nx, ny * ay); } }
    out[0] = e; out[1] = bid; out[2] = hz; };
  const col = new Uint8Array(W * Hp * 4), hh = new Float32Array(W * Hp), o1 = [0, 0, 0];
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const PAL = [[150, 84, 54], [138, 76, 48], [158, 96, 62], [132, 80, 56], [146, 88, 60], [140, 92, 70]];
  for (let j = 0; j < Hp; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) * sx, y = (j + 0.5) * sy;
    // wander: furrows drift sideways along the trunk (low frequency in y), small kinks
    const wx = x + 0.9 * (fbm(x, y, 3, 2, 11) - 0.5) + 0.46 * (fbm(x, y, 9, 8, 5) - 0.5), wy = y + 0.8 * (vn(x, y, 5, 3, 23) - 0.5) + 0.4 * (vn(x, y, 10, 12, 25) - 0.5);
    vor(wx, wy, NXo, NYo, AY, 101, o1);
    const hz = o1[2];                                                  // 1 = the edge runs sideways (a cell end)
    const fib = vn(x, y, 110, 22, 41) * 0.6 + vn(x, y, 220, 36, 43) * 0.4;
    const fw = (0.04 + 0.13 * fbm(x, y, 7, 5, 31, 2)) * (1 - 0.55 * hz);  // furrow half width (cell ends narrower)
    const e = o1[0] + 0.05 * (fib - 0.5) + 0.04 * (vn(x, y, 40, 60, 33) - 0.5);
    const plate = sm(fw, fw + 0.3 * (1 - 0.4 * hz), e);
    // horizontal cracks: stacked blocks along each plate (uneven spacing / tilt / partial width)
    const Lc = 0.9 + 1.3 * ih(Math.floor(o1[1] * 1e6), 3, 7), off = o1[1] * 7.3, yy = wy + 0.12 * (vn(x, y, 30, 20, 51) - 0.5) + 0.08 * (x - Math.floor(x));
    const fr = ((yy / Lc + off) % 1 + 1) % 1, dc = Math.min(fr, 1 - fr) * Lc;
    const cm = sm(0.3, 0.55, vn(x, y, 22, 14, 71)), crack = (1 - sm(0.02, 0.06 + 0.03 * fib, dc)) * cm;
    let top = 0.82 + 0.18 * o1[1] - 0.08 * vn(x, y, 20, 14, 47) + 0.16 * (fib - 0.5) + 0.1 * (fr - 0.5) * cm;
    let h = plate * top * (1 - 0.6 * crack);
    h = Math.max(0.02 + 0.07 * fib, h);
    hh[j * W + i] = h;
    // colour
    const pc = PAL[Math.floor(o1[1] * PAL.length)], gN = vn(x, y, 24, 18, 81), lN = fbm(x, y, 40, 77, 91, 2), lN2 = fbm(x, y, 30, 58, 93, 2), tN = fbm(x, y, 5, 6, 95, 2);
    const tF = sm(0.3, 0.8, h), sF = sm(0.02, 0.3, h), shade = (0.8 + 0.34 * fib) * (0.82 + 0.3 * tN);
    const fN = 0.6 + 1.2 * fbm(x, y, 12, 16, 97, 2); let r = mix(28 * fN, 72, sF), g = mix(18 * fN, 42, sF), b = mix(12 * fN, 29, sF);
    r = mix(r, pc[0] * shade, tF); g = mix(g, pc[1] * shade, tF); b = mix(b, pc[2] * shade, tF);
    const grey = sm(0.8, 1.0, h) * sm(0.45, 0.75, gN) * 0.55; r = mix(r, 150, grey); g = mix(g, 140, grey); b = mix(b, 128, grey);
    const lP = sm(0.5, 0.72, fbm(x, y, 6, 8, 89, 2)), lich = sm(0.68, 0.8, lN) * sm(0.65, 0.85, h) * 0.5 * lP; r = mix(r, 158, lich); g = mix(g, 166, lich); b = mix(b, 136, lich);
    const lich2 = sm(0.76, 0.84, lN2) * sm(0.65, 0.85, h) * 0.45 * sm(0.55, 0.75, 1 - lP * 0.0 - vn(x, y, 5, 6, 87)); r = mix(r, 196, lich2); g = mix(g, 164, lich2); b = mix(b, 84, lich2);
    const p = (j * W + i) * 4; col[p] = r; col[p + 1] = g; col[p + 2] = b;
    col[p + 3] = Math.max(0, Math.min(255, 255 * ((1 - h) * 0.85 + 0.45 * (vn(x, y, 12, 8, 99) - 0.5) + 0.1)));
  }
  // normal map (tangent space: +x = +u, +y = +v); depth 0.35 u
  const nrm = new Uint8Array(W * Hp * 4), D = 0.35;
  for (let j = 0; j < Hp; j++) for (let i = 0; i < W; i++) {
    const at = (a, b) => hh[(((b % Hp) + Hp) % Hp) * W + (((a % W) + W) % W)];
    const dx = (at(i + 1, j) - at(i - 1, j)) * D / (2 * sx), dy = (at(i, j + 1) - at(i, j - 1)) * D / (2 * sy);
    let nx = -dx, ny = -dy, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const p = (j * W + i) * 4; nrm[p] = (nx * 0.5 + 0.5) * 255; nrm[p + 1] = (ny * 0.5 + 0.5) * 255; nrm[p + 2] = (nz * 0.5 + 0.5) * 255; nrm[p + 3] = 255;
  }
  // geometry height: 4x down, then a 3x3 box
  const f = 4, gw = W / f, gh = Hp / f, g0 = new Float32Array(gw * gh), hg = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let s = 0; for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) s += hh[(j * f + b) * W + i * f + a]; g0[j * gw + i] = s / (f * f); }
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += g0[(((j + b) % gh + gh) % gh) * gw + (((i + a) % gw + gw) % gw)]; hg[j * gw + i] = s / 9; }
  return { W, Hp, TW, TH, col, nrm, hg, gw, gh };
}

// ---- a minimal PNG writer (8-bit grey / RGB / RGBA, filter 0)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, ch, px) {   // px: rows bottom-up (v = 0 first) -> stored top-down
  const ct = { 1: 0, 3: 2, 4: 6 }[ch], raw = Buffer.alloc((w * ch + 1) * h);
  for (let r = 0; r < h; r++) { const src = (h - 1 - r) * w * ch; raw[r * (w * ch + 1)] = 0; Buffer.from(px.buffer, px.byteOffset + src, w * ch).copy(raw, r * (w * ch + 1) + 1); }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = ct; hd[10] = 0; hd[11] = 0; hd[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), t0 = Date.now(), B = barkGen();
  const rgb = new Uint8Array(B.W * B.Hp * 3); for (let k = 0; k < B.W * B.Hp; k++) { rgb[k * 3] = B.nrm[k * 4]; rgb[k * 3 + 1] = B.nrm[k * 4 + 1]; rgb[k * 3 + 2] = B.nrm[k * 4 + 2]; }
  const hg = new Uint8Array(B.gw * B.gh); for (let k = 0; k < hg.length; k++) hg[k] = Math.max(0, Math.min(255, Math.round(B.hg[k] * 255)));
  fs.writeFileSync(path.join(root, 'textures/t12_bark_col.png'), png(B.W, B.Hp, 4, B.col));
  fs.writeFileSync(path.join(root, 'textures/t12_bark_nrm.png'), png(B.W, B.Hp, 3, rgb));
  fs.writeFileSync(path.join(root, 'textures/t12_bark_h.png'), png(B.gw, B.gh, 1, hg));
  console.log('bark baked', Date.now() - t0, 'ms', B.W, B.Hp, B.gw, B.gh);
}

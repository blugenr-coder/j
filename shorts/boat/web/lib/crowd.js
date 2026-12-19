// crowd.js - background crowds with ONE group state at a time (docs/REFERENCE_V2.md 3.4).
// States: stand, walk, run, flee, freeze, cheer, kneel, bow, look, part, empty.
// Pure ES module: no imports. Everything it needs comes in as parameters:
//   D (deps, at build): { THREE, RBX, AVMETA, headTex, faceVar?, parent, AV_SCALE }
//   H (helpers, per frame): { clip, rot, aim, CLIPS }   (scene.js's own functions, so the clips and joint conventions match)
// Every frame is a pure function of (t, timeline): positions are integrated from t = 0 with a fixed 1/60 s step on each call,
// so any frame can be rendered alone, in any order, and comes out the same.
// Far people are drawn as rigid-part impostors (6 instanced boxes for the whole crowd, posed with the same joints); the nearest
// ones are the real avatars (per-person face, accessories). Shirts are re-painted per role in the body atlas (orange hi-vis
// vests, navy coats, brown and white aprons, never blue).

const PI = Math.PI, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const wrapA = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const spr = (x, f = 6, z = 0.45) => x <= 0 ? 0 : 1 - Math.exp(-z * f * x) * Math.cos(f * Math.sqrt(1 - z * z) * x) - z / Math.sqrt(1 - z * z) * Math.exp(-z * f * x) * Math.sin(f * Math.sqrt(1 - z * z) * x);
const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
// FIX_PLAN B1/B10: Roblox speeds (scene units / s; = moves.js ROBLOX_SPEED) and cadence (the R6 walk clip at WalkSpeed / 14.5,
// the feet skate when slower); the cheer pumps with a 0.5 s period; every change is a tween (no springs), heads stay with torsos
const RSPD = { walk: 4.6, run: 8.0, flee: 9.0 }, RATE_DIV = 14.5;
const tw = (t, t0, d, q = true) => t <= t0 ? 0 : t >= t0 + d ? 1 : (q ? 1 - (1 - (t - t0) / d) ** 2 : (t - t0) / d);
const PARTS = { Torso: 1, Left_Arm: 2, Right_Arm: 3, Left_Leg: 4, Right_Leg: 5 }; // three's GLTFLoader turns the spaces in node names into _

// ---------------------------------------------------------------- roles / outfits
// colours are sRGB hex. Each role paints the torso / arms / legs of the avatar's own atlas (skin pixels are kept, shading kept).
export const ROLES = {
  vest: { label: 'orange hi-vis vest', torso: 0xff7a1c, band: 0xdfe3e0, sleeves: [0xe9e5dc, 0x8c8a86, 0x5b4c3e, 0x3c3a38], legs: [0x3a3530, 0x4b4239, 0x6e6450] },
  coat: { label: 'navy coat', torso: 0x1f2b4a, button: 0xd8b04a, sleeves: [0x1f2b4a], legs: [0x2c2c31, 0x3a3634] },
  apron_brown: { label: 'brown apron', apron: 0x7a4a26, shirt: [0xefe6d2, 0x7a2c2c, 0x6b6a3a, 0xc49a3a], legs: [0x4a3e34, 0x2f2b28] },
  apron_white: { label: 'white apron', apron: 0xf3f0e8, shirt: [0x3f6a46, 0x7a2c2c, 0xc49a3a, 0x4a4645], legs: [0x39352f, 0x5a4a3a] },
  plain: { label: 'own clothes (blue removed)' },
  // video #4 "The Golden Ticket" (docs/gt_cast.md): a role can reuse a painter with `kind`. Poor side = shabby, faded, never blue;
  // rich side = white / cream / pastel coats with gold buttons (old people only).
  poor_coat: { kind: 'coat', label: 'worn brown / olive coat', torso: [0x5a4632, 0x4e5236, 0x5e3f34, 0x4a4440], button: 0x2a241e, legs: [0x3a3530, 0x4b4239, 0x55493a] },
  poor_apron: { kind: 'apron_brown', label: 'patched brown apron', apron: 0x5e4028, shirt: [0xb8ad96, 0x6e3a32, 0x6b6a4a, 0x8a7350], legs: [0x3e362e, 0x4a4036] },
  poor_dull: { kind: 'dull', label: 'own clothes, faded and greyed (blue -> brown)', sat: 0.35, val: 0.72 },
  rich_coat: { kind: 'coat', label: 'cream / pastel coat, gold buttons', torso: [0xf4efe4, 0xf2e2c0, 0xe8d8f0, 0xd8ecd8, 0xf6d8d8], button: 0xe0b040, legs: [0xf2efe8, 0xd9c9a3, 0xe8e4dc] },
  rich_jog: { kind: 'vest', label: 'white / gold tracksuit (old joggers)', torso: [0xf6f4ee, 0xf3e6c4], band: 0xe2b23c, sleeves: [0xf6f4ee, 0xf3e6c4], legs: [0xf6f4ee, 0xe9dcc0] },
};
const rgbOf = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
function hsv(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; }
const isBlue = (r, g, b) => { const [h, s, v] = hsv(r, g, b); return h > 185 && h < 265 && s > 0.22 && v > 0.12; };

const OUTFIT = new Map();
// rasterise the part meshes' UV triangles: per atlas pixel -> part id, normalised position in the part, dominant normal axis
export function uvMap(THREE, inner, N, M) {
  const part = new Uint8Array(N * M), ny = new Float32Array(N * M), nx = new Float32Array(N * M), side = new Int8Array(N * M);
  inner.traverse(n => {
    if (!n.isMesh) return; const key = Object.keys(PARTS).find(k => n.name.endsWith('_' + k)); if (!key) return;
    const id = PARTS[key], g = n.geometry, P = g.attributes.position, U = g.attributes.uv, Nr = g.attributes.normal, I = g.index;
    g.computeBoundingBox(); const bb = g.boundingBox, sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y;
    const cnt = I ? I.count : P.count, vi = k => I ? I.getX(k) : k;
    for (let k = 0; k < cnt; k += 3) {
      const a = vi(k), b = vi(k + 1), c = vi(k + 2);
      const ax = U.getX(a) * N, ay = U.getY(a) * M, bx = U.getX(b) * N, by = U.getY(b) * M, cx = U.getX(c) * N, cy = U.getY(c) * M;
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-9) continue;
      const fnx = Nr.getX(a) + Nr.getX(b) + Nr.getX(c), fny = Nr.getY(a) + Nr.getY(b) + Nr.getY(c), fnz = Nr.getZ(a) + Nr.getZ(b) + Nr.getZ(c);
      const ax_ = Math.abs(fnx), ay_ = Math.abs(fny), az_ = Math.abs(fnz);
      const sd = az_ >= ax_ && az_ >= ay_ ? (fnz < 0 ? 1 : 2) : ay_ >= ax_ ? (fny > 0 ? 3 : 4) : (fnx > 0 ? 5 : 6); // 1 front(-Z) 2 back 3 top 4 bottom 5 +X 6 -X
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx)) + 1);
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)) - 1), y1 = Math.min(M - 1, Math.ceil(Math.max(ay, by, cy)) + 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, l3 = 1 - l1 - l2;
        const e = -1.5 / Math.max(8, Math.sqrt(Math.abs(den))); if (l1 < e || l2 < e || l3 < e) continue; // ~1.5 px of bleed round each triangle
        const j = y * N + x, w1 = l1, w2 = l2, w3 = l3; if (part[j] && (l1 < 0 || l2 < 0 || l3 < 0)) continue;
        part[j] = id; side[j] = sd;
        ny[j] = ((P.getY(a) * w1 + P.getY(b) * w2 + P.getY(c) * w3) - bb.min.y) / sy;
        nx[j] = ((P.getX(a) * w1 + P.getX(b) * w2 + P.getX(c) * w3) - bb.min.x) / sx;
      }
    }
  });
  return { part, ny, nx, side };
}
// one painted body atlas per (avatar, role, variant); also returns the average colour of each part (for the impostors)
function outfit(D, av, role, vr) {
  const key = av + '|' + role + '|' + vr; if (OUTFIT.has(key)) return OUTFIT.get(key);
  const THREE = D.THREE, inner = D.RBX[av].scene; let body = null;
  inner.traverse(n => { if (n.isMesh && /_body$/.test(n.material.name || '')) body = n.material; });
  const img = body && body.map && body.map.image, N = 512, M = 256;
  const cv = document.createElement('canvas'); cv.width = N; cv.height = M; const g = cv.getContext('2d', { willReadFrequently: true });
  if (img) g.drawImage(img, 0, 0, N, M);
  const id = g.getImageData(0, 0, N, M), d = id.data, U = uvMap(THREE, inner, N, M);
  const meta = D.AVMETA[av] || { skin: [0.9, 0.75, 0.6] }, sk = meta.skin.map(x => x * 255), R = ROLES[role] || ROLES.plain, K = R.kind || role;
  const pick = (a, k) => Array.isArray(a) ? a[(vr + k) % a.length] : a;
  const sleeve = rgbOf(pick(R.sleeves || R.shirt || [0xe9e5dc], 0)), shirt = rgbOf(pick(R.shirt || [0xe9e5dc], 0)), legs = rgbOf(pick(R.legs || [0x3a3530], 1));
  const avg = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  // mean luminance per part (the shading is kept relative to it)
  const lsum = [0, 0, 0, 0, 0, 0], ln = [0, 0, 0, 0, 0, 0];
  for (let j = 0; j < N * M; j++) { const p = U.part[j]; if (!p) continue; const r = d[j * 4], gg = d[j * 4 + 1], b = d[j * 4 + 2]; lsum[p] += 0.3 * r + 0.59 * gg + 0.11 * b; ln[p]++; }
  for (let j = 0; j < N * M; j++) {
    const p = U.part[j]; if (!p) continue;
    let r = d[j * 4], gg = d[j * 4 + 1], b = d[j * 4 + 2];
    const skin = Math.max(Math.abs(r - sk[0]), Math.abs(gg - sk[1]), Math.abs(b - sk[2])) < 28;
    if (!skin) {
      const L = 0.3 * r + 0.59 * gg + 0.11 * b, Lm = lsum[p] / Math.max(1, ln[p]), k = clamp(0.9 + 0.45 * (L - Lm) / 255, 0.7, 1.1);
      const y = U.ny[j], x = U.nx[j], sd = U.side[j], front = sd === 1, torso = p === 1, arm = p === 2 || p === 3, leg = p === 4 || p === 5;
      let c = null;
      if (K === 'vest') {
        if (torso) { const band = (y > 0.2 && y < 0.29) || (y > 0.5 && y < 0.59); c = band ? rgbOf(R.band) : rgbOf(pick(R.torso, 2));
          if (front && Math.abs(x - 0.5) < 0.035 && y < 0.93) c = [c[0] * 0.55, c[1] * 0.55, c[2] * 0.55]; } // the zip
        else if (arm) c = sleeve; else if (leg) c = legs;
      } else if (K === 'coat') {
        if (torso) { c = rgbOf(pick(R.torso, 2));
          if (front && Math.abs(x - 0.5) < 0.05 && [0.3, 0.5, 0.7].some(v => Math.abs(y - v) < 0.035)) c = rgbOf(R.button);
          else if (front && y > 0.86 && Math.abs(x - 0.5) < 0.18) c = [c[0] * 1.6, c[1] * 1.6, c[2] * 1.6]; } // a lighter collar
        else if (arm) c = rgbOf(pick(R.torso, 2)); else if (leg) c = legs;
      } else if (K === 'apron_brown' || K === 'apron_white') {
        const ap = rgbOf(R.apron);
        if (torso) { c = shirt;
          if (front && y < 0.78 && x > 0.13 && x < 0.87) c = ap; // the bib
          else if (front && y >= 0.78 && (Math.abs(x - 0.24) < 0.06 || Math.abs(x - 0.76) < 0.06)) c = ap; // neck straps
          else if ((sd === 5 || sd === 6 || sd === 2) && Math.abs(y - 0.12) < 0.04) c = ap; } // waist tie round the back
        else if (arm) c = shirt;
        else if (leg) c = front && y > 0.4 ? ap : legs;
      } else if (K === 'dull') { // faded: pull toward a warm grey, darker; blue becomes brown
        const L2 = 0.3 * r + 0.59 * gg + 0.11 * b, s2 = R.sat ?? 0.35, v2 = R.val ?? 0.75;
        c = isBlue(r, gg, b) ? [lerp(60, 150, L2 / 255), lerp(50, 125, L2 / 255), lerp(40, 100, L2 / 255)]
          : [lerp(L2 * 1.04, r, s2) * v2, lerp(L2 * 0.98, gg, s2) * v2, lerp(L2 * 0.9, b, s2) * v2];
      } else if (isBlue(r, gg, b)) { const L2 = (0.3 * r + 0.59 * gg + 0.11 * b) / 255; c = [lerp(60, 150, L2), lerp(50, 125, L2), lerp(40, 100, L2)]; }
      if (c) { r = clamp(c[0] * k, 0, 255); gg = clamp(c[1] * k, 0, 255); b = clamp(c[2] * k, 0, 255); d[j * 4] = r; d[j * 4 + 1] = gg; d[j * 4 + 2] = b; }
    }
    const A = avg[p]; A[0] += r; A[1] += gg; A[2] += b; A[3]++;
  }
  g.putImageData(id, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 2;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 });
  const col = avg.map(A => A[3] ? new THREE.Color().setRGB(A[0] / A[3] / 255, A[1] / A[3] / 255, A[2] / A[3] / 255, THREE.SRGBColorSpace) : new THREE.Color(0x888888));
  const o = { mat, col }; OUTFIT.set(key, o); return o;
}
const ACCOL = new Map();
function accColour(D, m) { // average colour of an accessory texture times its tint (impostor hair)
  if (ACCOL.has(m)) return ACCOL.get(m); const THREE = D.THREE; let c = m.color.clone();
  const img = m.map && m.map.image;
  if (img) { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0, n = 0; for (let j = 0; j < 64; j++) if (d[j * 4 + 3] > 100) { r += d[j * 4]; gg += d[j * 4 + 1]; b += d[j * 4 + 2]; n++; }
    if (n) c = new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace).multiply(m.color); }
  ACCOL.set(m, c); return c;
}

// ---------------------------------------------------------------- layout
// o.layout: { type: 'box', x, z, w, d, heading } (people facing `heading`, jittered grid with `spacing`)
//           { type: 'ring', x, z, r0, r1 } (facing the centre)   or o.positions: [[x, z, heading?], ...]
function layout(o, rnd) {
  if (o.positions) return o.positions.map(p => ({ x: p[0], z: p[1], h: p[2] ?? (o.layout && o.layout.heading) ?? 0 }));
  const L = o.layout || { type: 'box', x: 0, z: 0, w: 10, d: 10 }, n = o.n || 40, sp = L.spacing || 1.25, out = [];
  if (L.type === 'ring') {
    const r0 = L.r0 ?? 2.5, r1 = L.r1 ?? 6; let r = r0;
    while (out.length < n) { const m = Math.max(1, Math.floor(TAU * r / sp)), a0 = rnd() * TAU;
      for (let k = 0; k < m && out.length < n; k++) { if (L.arc && Math.abs(wrapA(a0 + k * TAU / m - (L.arcAt || 0))) > L.arc / 2) continue;
        const a = a0 + k * TAU / m + (rnd() - 0.5) * 0.3 / r, rr = r + (rnd() - 0.5) * sp * 0.35, x = L.x + Math.sin(a) * rr, z = L.z + Math.cos(a) * rr;
        out.push({ x, z, h: Math.atan2(L.x - x, L.z - z) + (rnd() - 0.5) * 0.5 }); }
      r += sp * 0.9; if (r > r1 + 40) break; }
    return out;
  }
  const hd = L.heading || 0, ca = Math.cos(hd), sa = Math.sin(hd), w = L.w || 10, dd = L.d || 10;
  const cols = Math.max(1, Math.round(w / sp)), rows = Math.max(1, Math.ceil(n / cols)), dz = Math.max(dd / rows, 0.85);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols && out.length < n; c++) {
    const u = (c + 0.5 + (r % 2) * 0.5) / cols - 0.5, v = (r + 0.5) / rows - 0.5;
    const lx = u * w + (rnd() - 0.5) * sp * 0.55, lz = v * rows * dz + (rnd() - 0.5) * dz * 0.5; // lz along heading
    out.push({ x: L.x + lx * ca + lz * sa, z: L.z - lx * sa + lz * ca, h: hd + (rnd() - 0.5) * (L.spread ?? 0.35) });
  }
  return out;
}

// ---------------------------------------------------------------- build
// o: { n, avatars: [names] (default: every av_crowd_* loaded), roles: { vest: 0.3, coat: 0.2, ... } | [role per person] | 'plain',
//      seed, layout | positions, near (max real avatars, default 36), lodDist (default 16), accShadow (default false),
//      ground: (x, z) => y, kids: 0..1 share of children (scaled 0.72), exclude: [avatar names], recvShadow (default false) }
export function buildCrowd(D, o = {}) {
  const THREE = D.THREE, seed = o.seed ?? 1; let s = (seed * 9301 + 49297) % 233280 || 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const avs = (o.avatars || Object.keys(D.RBX).filter(k => /^av_crowd_\d+$/.test(k))).filter(a => D.RBX[a] && !(o.exclude || []).includes(a)).sort();
  const spots = layout(o, rnd), n = spots.length;
  const roleList = Array.isArray(o.roles) ? o.roles : null, roleW = roleList ? null : (o.roles === 'plain' ? { plain: 1 } : (o.roles || { vest: 0.27, coat: 0.25, apron_brown: 0.24, apron_white: 0.24 }));
  const pickRole = () => { if (roleList) return null; let u = rnd() * Object.values(roleW).reduce((a, b) => a + b, 0); for (const [k, w] of Object.entries(roleW)) if ((u -= w) <= 0) return k; return Object.keys(roleW)[0]; };
  const group = new THREE.Group(); group.name = 'crowd'; (D.parent || D.scene).add(group);
  const C = { D, o, group, people: [], near: o.near ?? 60, lodDist: o.lodDist ?? 30, ground: o.ground || (() => 0) };
  // far-crowd impostors: one InstancedMesh per R6 part (the real part geometry, every avatar shares it), flat colour per
  // person; the head carries a white-skinned face texture tinted by the instance colour (skin); hair is a rounded blob
  const im = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const mk = (geo, cnt, mat = im) => { const m = new THREE.InstancedMesh(geo, mat, cnt); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.count = 0;
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cnt * 3), 3); group.add(m); return m; };
  const proto = D.RBX[avs[0]].scene, pg = {}; proto.traverse(q => { if (!q.isMesh) return; const k = Object.keys(PARTS).find(k => q.name.endsWith('_' + k)); if (k) pg[k] = q.geometry; if (q.name.endsWith('_Head')) pg.Head = q.geometry; });
  C.imp = {}; for (const k of Object.keys(PARTS)) C.imp[k] = mk(pg[k], n);
  C.imp.Head = mk(pg.Head, n, new THREE.MeshStandardMaterial({ roughness: 0.6, map: D.headTex('#ffffff', 'normal') }));
  C.imp.hair = mk(new THREE.SphereGeometry(0.5, 10, 7), n, new THREE.MeshStandardMaterial({ roughness: 0.9 }));
  for (let i = 0; i < n; i++) {
    const sp = spots[i], av = avs[Math.floor(rnd() * avs.length)], role = roleList ? roleList[i % roleList.length] : pickRole(), vr = Math.floor(rnd() * 4);
    const meta = D.AVMETA[av] || { skin: [0.9, 0.75, 0.6], height: 1 }, kid = rnd() < (o.kids || 0);
    const inner = D.RBX[av].scene.clone(true), sc = (D.AV_SCALE || 0.407) * (meta.height || 1) * (kid ? 0.72 : 1);
    inner.scale.setScalar(sc);
    const g = new THREE.Group(); g.add(inner); group.add(g);
    const find = sfx => { let r = null; inner.traverse(q => { if (!r && q.name.endsWith(sfx)) r = q; }); return r; };
    const P = { Torso: find('_Torso_joint'), Head: find('_Head_joint'), ArmL: find('_Left_Arm_joint'), ArmR: find('_Right_Arm_joint'), LegL: find('_Left_Leg_joint'), LegR: find('_Right_Leg_joint'), HeadMesh: find('_Head') };
    const of = outfit(D, av, role, vr), skin = '#' + new THREE.Color().setRGB(...meta.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
    const parts = []; let hairM = null, hairN = -1;
    inner.traverse(q => {
      if (!q.isMesh) return; q.castShadow = true; q.receiveShadow = !!o.recvShadow; // receiving costs ~120 ms/frame at 1080x1920 for 100 people and barely shows
      const nm = q.material.name || '';
      if (/_body$/.test(nm)) q.material = of.mat;
      if (/_acc_/.test(nm)) { q.castShadow = !!o.accShadow; const c = q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count; if (c > hairN) { hairN = c; hairM = q; } }
      const pk = Object.keys(PARTS).find(k => q.name.endsWith('_' + k)); if (pk || q === P.HeadMesh) { q.geometry.computeBoundingBox(); parts.push({ mesh: q, id: pk ? PARTS[pk] : 0, key: pk || 'Head' }); }
    });
    P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    const bse = {}, B = {}; for (const k of JK) { bse[k] = P[k].position.clone(); B[k] = { q: new THREE.Quaternion(), p: new THREE.Vector3() }; }
    const hs = 1 + i * 13 + seed * 101;
    const pp = { i, av, role, kid, g, inner, P, B, base: bse, sc, skin, parts, hair: hairM, face: null,
      home: sp, ph: hash(hs, 1), rate: 0.88 + 0.24 * hash(hs, 2), spd: 0.85 + 0.3 * hash(hs, 3), style: Math.floor(hash(hs, 4) * 6), hs,
      col: of.col, hairCol: hairM ? accColour(D, hairM.material) : new THREE.Color(0x2a2018), skinCol: new THREE.Color().setRGB(...meta.skin, THREE.SRGBColorSpace) };
    C.people.push(pp);
  }
  return C;
}

// ---------------------------------------------------------------- simulation (pure in t)
const DT = 1 / 60;
// timeline: [[t0, state, opts], ...] sorted, shot-local seconds. Options common to every state:
//   react: max per-person delay (s, default 0.35)   from: [x, z] the state spreads outward from here at `wave` units/s (default 10)
//   face: a face name or a list (one per person)   at: [x, z] or [x, y, z] (look / turn target)
// walk/run: dir (heading, rad; 0 = +Z) or to: [x, z]; speed (default 4.6 walk / 8 run); wrap: length (the stream loops)
// flee: from (point to run away from), speed   part: a, b ([x, z] ends of the path), width (half width)
// empty: exits: [[x, z], ...] or dir; run: bool; gone: distance to exit at which a person is removed
export const STATE_FACE = { stand: 'normal', walk: 'normal', run: 'normal', flee: 'scared', freeze: 'shock', cheer: 'grin', kneel: 'normal', bow: 'normal', look: 'worried', part: 'worried', empty: 'worried' };
const V2 = a => a ? { x: a[0], z: a.length > 2 ? a[2] : a[1] } : null;

function simulate(C, t, TL) {
  const steps = Math.max(0, Math.round(t / DT)), segs = TL.map(s => ({ t0: s[0], st: s[1], o: s[2] || {} }));
  for (const p of C.people) {
    let x = p.home.x, z = p.home.z, h = p.home.h, vx = 0, vz = 0, dist = 0, k = -1, enterT = 0, gone = false;
    let fdx = 0, fdz = 0, ptx = null, ptz = null, exit = null, frozeCyc = null, cyc = p.ph;
    const W = { loco: 0, run: 0, freeze: 0, cheer: 0, kneel: 0, bow: 0, look: 0 };
    const delay = (sg, px, pz) => { const r = (sg.o.react ?? 0.35) * hash(p.hs, 21 + segs.indexOf(sg)); const f = V2(sg.o.from); return r + (f && sg.st !== 'flee' ? Math.hypot(px - f.x, pz - f.z) / (sg.o.wave || 18) : f && sg.st === 'flee' ? Math.hypot(px - f.x, pz - f.z) / (sg.o.wave || 14) : 0); };
    for (let n = 0; n <= steps; n++) {
      const tau = n * DT;
      while (k + 1 < segs.length && tau >= segs[k + 1].t0 + delay(segs[k + 1], x, z)) { // enter the next state
        k++; enterT = tau; const sg = segs[k], O = sg.o;
        if (sg.st === 'flee') { const f = V2(O.from) || { x: x - Math.sin(h), z: z - Math.cos(h) }; let dx = x - f.x, dz = z - f.z; const l = Math.hypot(dx, dz) || 1; const j = (hash(p.hs, 31) - 0.5) * 0.7, a = Math.atan2(dx / l, dz / l) + j; fdx = Math.sin(a); fdz = Math.cos(a); }
        if (sg.st === 'part') { const a = V2(O.a), b = V2(O.b), ex = b.x - a.x, ez = b.z - a.z, L = Math.hypot(ex, ez) || 1, ux = ex / L, uz = ez / L;
          const s = (x - a.x) * ux + (z - a.z) * uz, d = (x - a.x) * -uz + (z - a.z) * ux, w = (O.width ?? 1.6);
          if (Math.abs(d) < w + 1.4) { const sgn = d === 0 ? (hash(p.hs, 5) > 0.5 ? 1 : -1) : Math.sign(d), nd = sgn * Math.max(Math.abs(d) + 0.3, w + 0.25 + 0.7 * hash(p.hs, 6)); /* the near ones press back too */ ptx = a.x + ux * s - uz * nd; ptz = a.z + uz * s + ux * nd; }
          else { ptx = x; ptz = z; } }
        if (sg.st === 'empty') { const ex = O.exits ? O.exits.map(V2) : null;
          if (ex) { let best = null, bd = 1e9; for (const e of ex) { const dd = Math.hypot(e.x - x, e.z - z) * (0.8 + 0.4 * hash(p.hs, 41 + ex.indexOf(e))); if (dd < bd) { bd = dd; best = e; } } exit = best; }
          else { const a = O.dir ?? h; exit = { x: x + Math.sin(a) * 60, z: z + Math.cos(a) * 60 }; } }
        if (sg.st === 'freeze') frozeCyc = cyc;
      }
      const sg = k >= 0 ? segs[k] : { st: 'stand', o: {} }, O = sg.o, st = sg.st, ts = tau - enterT;
      let tvx = 0, tvz = 0, th = h, kv = 6, kh = 7;
      const tgt = { loco: 0, run: 0, freeze: 0, cheer: 0, kneel: 0, bow: 0, look: 0 };
      if (st === 'walk' || st === 'run') {
        let a = O.dir ?? h; if (O.to) { const q = V2(O.to); a = Math.atan2(q.x - x, q.z - z); }
        const sp = (O.speed ?? (st === 'run' ? RSPD.run : RSPD.walk)) * p.spd; tvx = Math.sin(a) * sp; tvz = Math.cos(a) * sp; th = a;
      } else if (st === 'flee') { const sp = (O.speed ?? RSPD.flee) * (0.9 + 0.2 * p.spd); tvx = fdx * sp; tvz = fdz * sp; th = Math.atan2(fdx, fdz); kv = 8; kh = 12; }
      else if (st === 'part') { const dx = ptx - x, dz = ptz - z, l = Math.hypot(dx, dz), sp = Math.min(2.4, l * 4); if (l > 0.02) { tvx = dx / l * sp; tvz = dz / l * sp; }
        const a = V2(O.a), b = V2(O.b), ex = b.x - a.x, ez = b.z - a.z, L = Math.hypot(ex, ez) || 1, d = (x - a.x) * -ez / L + (z - a.z) * ex / L;
        th = Math.atan2(ez / L * Math.sign(d || 1), -ex / L * Math.sign(d || 1)); } // face the path
      else if (st === 'empty') { const dx = exit.x - x, dz = exit.z - z, l = Math.hypot(dx, dz), sp = (O.speed ?? (O.run ? RSPD.run : RSPD.walk)) * p.spd;
        if (l < (O.gone ?? 0.8)) gone = true; if (l > 0.01) { tvx = dx / l * sp; tvz = dz / l * sp; th = Math.atan2(dx, dz); } }
      else if (st === 'freeze') { kv = 22; }
      if (O.at && st !== 'walk' && st !== 'run' && st !== 'flee' && st !== 'empty' && st !== 'part') { const q = V2(O.at); th = Math.atan2(q.x - x, q.z - z) + (hash(p.hs, 51) - 0.5) * 0.3; kh = st === 'look' ? 3.2 : st === 'freeze' ? 0 : 5; }
      // smoothing (fixed-step exponential approach = deterministic)
      const av = 1 - Math.exp(-DT * kv), ah = 1 - Math.exp(-DT * kh);
      vx += (tvx - vx) * av; vz += (tvz - vz) * av; h += wrapA(th - h) * ah;
      if (!gone) { x += vx * DT; z += vz * DT; }
      if ((st === 'walk' || st === 'run') && O.wrap) { // endless stream: wrap along the direction of travel round the layout centre
        const L = C.o.layout || { x: 0, z: 0 }, a = O.dir ?? 0, ux = Math.sin(a), uz = Math.cos(a), s0 = (x - L.x) * ux + (z - L.z) * uz, Lw = O.wrap;
        const s1 = ((s0 + Lw / 2) % Lw + Lw) % Lw - Lw / 2; if (s1 !== s0) { x += (s1 - s0) * ux; z += (s1 - s0) * uz; } }
      const fwd = vx * Math.sin(h) + vz * Math.cos(h), spd = Math.hypot(vx, vz); dist += (Math.abs(fwd) > 0.3 * spd ? fwd : spd) * DT;
      // pose weights
      tgt.loco = clamp(spd / 0.5); tgt.run = (st === 'run' || st === 'flee' || (st === 'empty' && O.run)) ? 1 : clamp((spd - 6) / 1.5);
      const vN = st === 'run' || st === 'flee' || (st === 'empty' && O.run) ? RSPD.run : RSPD.walk, vA = (O.speed ?? vN) * p.spd;
      // Roblox cadence: never slower than the gait's Roblox rate once moving (the feet skate when slower), ramped in below 0.5 u/s
      cyc = (cyc ?? 0) + Math.max(spd * Math.max(1, vN / Math.max(vA, 0.3)), vN * p.sc / 0.407 * clamp(spd / 0.5)) * DT;
      if (st === 'freeze') { tgt.freeze = 1; tgt.loco = frozeCyc !== null && W.loco > 0.3 ? 0.9 : 0; }
      if (st === 'cheer') tgt.cheer = 1; if (st === 'kneel') tgt.kneel = 1; if (st === 'bow') tgt.bow = 1; if (st === 'look') tgt.look = 1;
      const aw = 1 - Math.exp(-DT * (st === 'freeze' ? 30 : 7));
      for (const q in W) W[q] += (tgt[q] - W[q]) * aw;
    }
    p.s = { x, z, h, spd: Math.hypot(vx, vz), dist, cdist: cyc, W, st: k >= 0 ? segs[k].st : 'stand', o: k >= 0 ? segs[k].o : {}, k, ts: t - enterT, gone, frozeCyc };
  }
}

// ---------------------------------------------------------------- pose
function posePerson(C, p, t, H) {
  const { clip, rot, aim, CLIPS } = H, B = p.B, S = p.s, W = S.W, tt = t * p.rate + p.ph * 17;
  for (const k of JK) { B[k].q.identity(); B[k].p.set(0, 0, 0); }
  let lift = 0;
  // base: idle, then locomotion on top (stride locked to the ground covered)
  clip(B, 'idle', t + p.ph * 7); // the R6 idle (nearly a statue); still stances below, no sway layers
  if (p.style === 1) { rot(B, 'ArmL', 0.42, 0, 0.12); rot(B, 'ArmR', 0.42, 0, -0.12); }
  if (p.style === 2) { rot(B, 'Torso', 0.05, 0.12); rot(B, 'Head', 0, 0, 0.14); }
  if (p.style === 5) { rot(B, 'Torso', -0.06); rot(B, 'Head', -0.1); }
  const wc = CLIPS.walk, rc = CLIPS.run;
  if (W.loco > 0.01 && wc) {
    const frozen = S.st === 'freeze' && S.frozeCyc !== null;
    const cw = (S.cdist ?? S.dist) / (RATE_DIV * wc.len * p.sc) + p.ph; // cycles at the Roblox cadence
    clip(B, 'walk', cw * wc.len, W.loco * (1 - W.run), 1);
    if (W.run > 0.01) { // the run is the walk clip played fast (ref v3 91.5 s): arms pumping at chest height, a small lean
      clip(B, 'walk', cw * wc.len, W.loco * W.run, 0.8, ['LegL', 'LegR', 'Torso', 'Head']); clip(B, 'walk', cw * wc.len, W.loco * W.run, 1.0, ['ArmL', 'ArmR']);
      rot(B, 'ArmL', 0.15 * W.run * W.loco); rot(B, 'ArmR', 0.15 * W.run * W.loco); rot(B, 'Torso', -0.15 * W.run * W.loco);
      lift += Math.abs(Math.cos(cw * TAU)) * 0.04 * W.loco * W.run; }
    void frozen; void rc;
  }
  // freeze: caught mid-step (the stride is held), a jolt: arms out, torso back, head up (a 3-frame tween, then held still)
  if (W.freeze > 0.01) { const f = S.st === 'freeze' ? tw(S.ts, 0, 0.1) : W.freeze;
    aim(B, 'ArmL', 0.55, 0, -0.7, f * 0.9); aim(B, 'ArmR', 0.55, 0, 0.7, f * 0.9); rot(B, 'Torso', 0.16 * f); rot(B, 'Head', 0.14 * f); }
  // cheer: four kinds, per person: the up-pump of the R6 cheer clip; both arms up in a Y; alternating fist pumps up-forward;
  // both fists punched up together. All pump with a 0.5 s period, the phase loosely shared (+-0.1 s) (ref v2 131.2-134 s)
  if (W.cheer > 0.01) { const c = W.cheer, ts = S.ts + (p.ph - 0.5) * 0.2, v = p.hs % 4;
    if (v === 0 && CLIPS.cheer) { const u = ((ts / 0.5) % 1 + 1) % 1, tri = 1 - Math.abs(2 * u - 1); clip(B, 'cheer', 0.5 + 0.16 * tri, c); lift += tri * 0.1 * c; }
    else { const f = 2.0, u = Math.sin(ts * f * TAU), pump = 0.5 + 0.5 * u;
      if (v === 1) { aim(B, 'ArmL', -0.1, 0, -(2.2 + 0.45 * pump), c); aim(B, 'ArmR', -0.1, 0, 2.2 + 0.45 * pump, c); }
      else if (v === 2) { aim(B, 'ArmR', 2.2 + 0.7 * pump, 0, 0.2, c); aim(B, 'ArmL', 2.9 - 0.7 * pump, 0, -0.2, c); }
      else { aim(B, 'ArmR', 2.3 + 0.6 * pump, 0, 0.3, c); aim(B, 'ArmL', 2.3 + 0.6 * pump, 0, -0.3, c); }
      rot(B, 'Torso', 0.1 * c - 0.05 * pump * c); rot(B, 'Head', 0.28 * c); lift += Math.max(0, u) * 0.17 * c; } }
  // kneel on one knee (R6: thigh forward, the other leg back to the ground), head bowed, hands on the knee / together
  let drop = 0;
  if (W.kneel > 0.01) { const w = W.kneel, alt = p.hs % 2, lean = 0.12;
    const fwd = alt ? 'LegR' : 'LegL', back = alt ? 'LegL' : 'LegR';
    aim(B, fwd, 1.5 + lean, 0, alt ? 0.06 : -0.06, w); aim(B, back, -1.0 + lean, 0, alt ? -0.06 : 0.06, w);
    aim(B, 'Torso', -lean, 0, 0, w); rot(B, 'Head', -0.38 * w);
    aim(B, alt ? 'ArmR' : 'ArmL', 0.95, 0, alt ? -0.12 : 0.12, w); aim(B, alt ? 'ArmL' : 'ArmR', 0.25, 0, alt ? -0.1 : 0.1, w);
    drop = Math.max(drop, 1.05 * w); }
  // bow: down on both knees, torso folded forward, arms down in front
  if (W.bow > 0.01) { const w = W.bow, lean = 0.55;
    aim(B, 'LegL', -1.05 + lean, 0, -0.05, w); aim(B, 'LegR', -1.05 + lean, 0, 0.05, w); aim(B, 'Torso', -lean, 0, 0, w);
    aim(B, 'ArmL', 0.9, 0, 0.1, w); aim(B, 'ArmR', 0.9, 0, -0.1, w); rot(B, 'Head', -0.3 * w); drop = Math.max(drop, 1.0 * w); }
  // look: the head leads the body round to the target, a little lean back
  if (W.look > 0.01 && S.o.at) { rot(B, 'Torso', 0.04 * W.look); }
  // head toward the target (look, freeze, cheer, kneel at...): head yaw covers what the body has not turned yet
  if (S.o.at && !S.gone) { const q = V2(S.o.at), want = Math.atan2(q.x - S.x, q.z - S.z), dif = clamp(wrapA(want - S.h), -0.45, 0.45); // the head stays with the torso: the body turns (kh)
    const y = S.o.at.length > 2 ? S.o.at[1] : null, w = Math.max(W.look, W.freeze, W.cheer * 0.6, W.kneel * 0.4, S.st === 'part' ? 1 : 0, S.st === 'stand' ? 1 : 0);
    rot(B, 'Head', y !== null ? clamp(Math.atan2(y - 1.7, Math.hypot(q.x - S.x, q.z - S.z)), -0.5, 0.6) * w : 0, dif * w, 0); }
  // flee: every few seconds a glance back over the shoulder; some run with their hands up
  if (S.st === 'flee' && W.loco > 0.3) { // some run with their hands up (no glances back: one acting layer at a time)
    if (p.hs % 4 === 0) { aim(B, 'ArmL', -0.2, 0, -2.6, 0.9); aim(B, 'ArmR', -0.2, 0, 2.6, 0.9); } }
  if (S.st === 'part' && W.loco < 0.5) { aim(B, 'ArmL', 0.25, 0, 0.1, 0.5); aim(B, 'ArmR', 0.25, 0, -0.1, 0.5); }
  // write
  const P = p.P; for (const k of JK) { P[k].quaternion.copy(B[k].q); P[k].position.copy(p.base[k]).add(B[k].p); }
  p.g.position.set(S.x, C.ground(S.x, S.z) + lift - drop * p.sc, S.z); p.g.rotation.set(0, S.h + PI, 0);
}
function faceFor(p, S, t, D) {
  const f = S.o.face ?? STATE_FACE[S.st] ?? 'normal', base = Array.isArray(f) ? f[p.hs % f.length] : f;
  let k = base;
  if (S.st === 'cheer' && S.W.cheer > 0.5 && !S.o.face) k = Math.sin((S.ts + p.ph) * TAU * (4 + 0.8 * p.ph)) > -0.2 ? 'grin' : 'happy'; // mouth flaps at 4-5 Hz
  else if (k === 'normal') { const bp = 2.6 + 1.8 * p.ph, x = (t + p.ph * 5) % bp; if (x < 0.12) k = 'closed'; }
  return k;
}

// ---------------------------------------------------------------- per frame
// C from buildCrowd; t = shot-local seconds; TL = timeline (see simulate); cam = the THREE camera (for the LOD); H = { clip, rot, aim, CLIPS }
export function crowdFrame(C, t, TL, cam, H) {
  const D = C.D, THREE = D.THREE; C.group.visible = true;
  simulate(C, t, TL);
  const cp = cam.position, order = C.people.map(p => [p, p.s.gone ? 1e9 : Math.hypot(p.s.x - cp.x, p.s.z - cp.z)]).sort((a, b) => a[1] - b[1]);
  order.forEach(([p, d], r) => { p.lod = p.s.gone ? 2 : r < C.near && d < C.lodDist ? 0 : 1; });
  const I = C.imp, cnt = {}; for (const k in I) cnt[k] = 0; C.group.updateMatrixWorld();
  const M = C._m || (C._m = { m: new THREE.Matrix4(), s: new THREE.Matrix4(), v: new THREE.Vector3(), c: new THREE.Vector3() });
  for (const p of C.people) {
    if (p.lod === 2) { p.g.visible = false; continue; }
    posePerson(C, p, t, H);
    if (p.lod === 0) {
      p.g.visible = true;
      const k = faceFor(p, p.s, t, D); if (k !== p.face) { p.P.HeadMesh.material.map = D.headTex(p.skin, k); p.P.HeadMesh.material.needsUpdate = true; p.face = k; }
    } else {
      p.g.visible = false; p.g.updateMatrixWorld(true);
      for (const q of p.parts) { const m = I[q.key], j = cnt[q.key]++; m.setMatrixAt(j, q.mesh.matrixWorld); m.setColorAt(j, q.id === 0 ? p.skinCol : p.col[q.id]); }
      if (p.hair) { const hm = p.hair, bb = hm.geometry.boundingBox || (hm.geometry.computeBoundingBox(), hm.geometry.boundingBox); bb.getCenter(M.c); bb.getSize(M.v);
        M.s.makeScale(M.v.x * 0.86, M.v.y * 0.8, M.v.z * 0.86).setPosition(M.c); M.m.multiplyMatrices(hm.matrixWorld, M.s); const j = cnt.hair++; I.hair.setMatrixAt(j, M.m); I.hair.setColorAt(j, p.hairCol); }
    }
  }
  for (const k in I) { I[k].count = cnt[k]; I[k].instanceMatrix.needsUpdate = true; if (I[k].instanceColor) I[k].instanceColor.needsUpdate = true; }
  return { near: C.people.filter(p => p.lod === 0).length, far: C.people.filter(p => p.lod === 1).length, gone: C.people.filter(p => p.lod === 2).length };
}
export function hideCrowd(C) { C.group.visible = false; }
// where a crowd member is (for cameras that follow the crowd, or a hero placed inside it): call after crowdFrame
export function crowdCentroid(C) { let x = 0, z = 0, n = 0; for (const p of C.people) if (!p.s.gone) { x += p.s.x; z += p.s.z; n++; } return n ? { x: x / n, z: z / n, n } : null; }

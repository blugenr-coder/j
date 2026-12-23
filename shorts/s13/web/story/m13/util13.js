// s13 "Don't Blink" - shared helpers of the s13 set modules (web/story/m13). Sets part.
//   M(c, o)                 MeshStandardMaterial (roughness 0.88 unless o says otherwise)
//   mesh(geo, mat, parent)  a shadow-casting / receiving mesh added to parent
//   merge(list)             [[geo, mat], ...] -> one Mesh per material (merged geometry, few draw calls), returned as a Group
//   noiseTex(...)           canvas textures drawn in code: dirt, burlap, wood grain, shingles, stone (seeded, deterministic)
//   beam(a, b, w, h, mat)   a box from a to b (w across, h thick), oriented along a->b
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';

export function util13(E) {
  const { THREE, v3, PI } = E;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, ...o });
  const mesh = (geo, mat, parent, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; if (parent) parent.add(m); return m; };
  // normalise attribute sets so mergeGeometries accepts mixed primitives (position / normal / uv only, non-indexed)
  const norm = g => { let x = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k);
    if (!x.attributes.uv) x.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2));
    if (!x.attributes.normal) x.computeVertexNormals(); x.morphAttributes = {}; return x; };
  const merge = (list, parent, o = {}) => { const by = new Map(); for (const [g, m] of list) { if (!by.has(m)) by.set(m, []); by.get(m).push(norm(g)); }
    const grp = new THREE.Group(); for (const [m, gs] of by) { const mm = mesh(BGU.mergeGeometries(gs, false), m, grp, o.cast ?? true); mm.name = o.name || 'm13'; }
    if (parent) parent.add(grp); return grp; };
  const geoOf = (list) => { const gs = list.map(norm); return BGU.mergeGeometries(gs, false); };
  // a box between two points (local), w across (x), h thick (z), along a->b (y)
  const beamGeo = (a, b, w, h) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.BoxGeometry(w, L, h);
    const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()); g.applyQuaternion(q); const c = a.clone().add(b).multiplyScalar(0.5); g.translate(c.x, c.y, c.z); return g; };
  // a round log between two points (radius r0 -> r1, n sides), uv u round / v along (bark texture repeats every ~2 units)
  const logGeo = (a, b, r0, r1 = r0, n = 10) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, Math.max(1, Math.round(L / 2)));
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(r0 * 3)), uv.getY(i) * L / 2.2);
    g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; };
  // seeded rng
  const rnd = seed => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const ctex = (w, h, draw, rep = [1, 1], srgb = true) => { const t = E.canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); if (!srgb) t.colorSpace = THREE.NoColorSpace; return t; };
  // DIRT: near-white multiplier (vertex colours carry the hue): clods, pebbles, root threads, darker crumbs
  const dirtTex = (seed = 5) => ctex(512, 512, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = r() * w, y = r() * h, s = 1 + r() * 5, l = 150 + r() * 105; g.fillStyle = `rgba(${l | 0},${(l * 0.93) | 0},${(l * 0.84) | 0},${0.35 + r() * 0.5})`; g.fillRect(x, y, s, s * (0.6 + r() * 0.6)); }
    for (let k = 0; k < 220; k++) { const x = r() * w, y = r() * h, s = 4 + r() * 12; g.fillStyle = `rgba(90,70,55,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(x, y + s * 0.35, s, s * 0.55, 0, 0, 2 * PI); g.fill();
      g.fillStyle = `rgba(250,240,225,${0.35 + r() * 0.3})`; g.beginPath(); g.ellipse(x - s * 0.15, y - s * 0.1, s * 0.8, s * 0.45, 0, 0, 2 * PI); g.fill(); }
    for (let k = 0; k < 90; k++) { const x = r() * w, y = r() * h, s = 2 + r() * 4; g.fillStyle = `rgba(${200 + r() * 55 | 0},${195 + r() * 50 | 0},${185 + r() * 50 | 0},0.9)`; g.beginPath(); g.arc(x, y, s, 0, 2 * PI); g.fill(); }   // pebbles
    g.strokeStyle = 'rgba(80,60,45,0.35)'; g.lineWidth = 1.4; for (let k = 0; k < 40; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 22; y += (r() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } });
  // BURLAP: a coarse weave, warm near-white multiplier
  const burlapTex = (seed = 9) => ctex(256, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#c8b48c'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { const o = ((x + y) / 6) % 2; const l = 0.8 + r() * 0.35; g.fillStyle = `rgba(${(226 * l) | 0},${(200 * l) | 0},${(150 * l) | 0},1)`; g.fillRect(x + (o ? 0 : 1), y + (o ? 1 : 0), o ? 6 : 4, o ? 4 : 6); }
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(110,85,55,${0.2 + r() * 0.2})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 8); g.stroke(); } }, [2, 2]);
  // WOOD GRAIN (long streaks along v), base colour multiplier near white
  const grainTex = (seed = 3, base = [214, 170, 120]) => ctex(128, 512, (g, w, h) => { const r = rnd(seed); g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 70; k++) { const x = r() * w, l = r() < 0.5 ? 0.78 : 1.12; g.strokeStyle = `rgba(${(base[0] * l) | 0},${(base[1] * l) | 0},${(base[2] * l) | 0},0.7)`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + k) * 3 + (r() - 0.5) * 2, y); g.stroke(); }
    for (let k = 0; k < 5; k++) { const x = r() * w, y = r() * h; g.fillStyle = 'rgba(90,55,30,0.55)'; g.beginPath(); g.ellipse(x, y, 4 + r() * 4, 8 + r() * 8, 0, 0, 2 * PI); g.fill(); } });   // knots
  // SHINGLES: rows of offset wooden shingles (roof)
  const shingleTex = (seed = 11) => ctex(256, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#3a2c26'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let k = -1; k < 9; k++) { const x = k * 32 + (row % 2) * 16 + (r() - 0.5) * 4, y = row * 32, l = 0.75 + r() * 0.45;
      g.fillStyle = `rgb(${(122 * l) | 0},${(92 * l) | 0},${(74 * l) | 0})`; g.fillRect(x + 1, y + 1, 30 + (r() - 0.5) * 3, 30); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 1, y + 26, 30, 5); } });
  // STONE: rough grey blocks (footings)
  const stoneTex = (seed = 13) => ctex(256, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#7a7672'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const l = 90 + r() * 110; g.fillStyle = `rgba(${l | 0},${l | 0},${(l * 0.96) | 0},0.5)`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
    g.strokeStyle = 'rgba(40,38,36,0.6)'; g.lineWidth = 3; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 64) % 2 * 48; x < w; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } });
  // a soft round puff (mist / dust sprites)
  const puffTex = (rgb = '230,236,246') => E.canvasTex(128, 128, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, `rgba(${rgb},0.9)`); rg.addColorStop(0.4, `rgba(${rgb},0.45)`); rg.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const clamp01 = x => Math.max(0, Math.min(1, x));
  return { M, mesh, merge, geoOf, norm, beamGeo, logGeo, rnd, ctex, dirtTex, burlapTex, grainTex, shingleTex, stoneTex, puffTex, sm, clamp01, BGU };
}

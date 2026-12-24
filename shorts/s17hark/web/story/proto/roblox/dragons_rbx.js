// s14 PROTOTYPE, direction A "Roblox-built" (web/story/proto/roblox/dragons_rbx.js). NOT wired into the acts.
// The two dragons as premium Roblox pet / boss models: built from parts (bevelled blocks, tapered blocks, wedges, fins,
// bevelled cylinders, balls, bent cones), smooth-plastic material, a few NEON parts (throat, gulp bulge, mouth glow) and
// Roblox-style DECAL faces (eyes, Dad's burnt brow patches, the flour patch). Every part is a separate mesh on a joint group.
//
// API (a drop-in superset of dragons14.js for what the acts use):
//   build(E, { parent, home }) == makeDragons(E, o) -> DR = { dad, dan, holdMia, rideMia, catchOpts, flyAlong }
//   makeDragon(E, 'dad' | 'dan') -> d = { g, J, pose, palm, back, mouth, headPt, chestPt, fingerMeshes, H, S, who, parts }
//   d.pose(o) or d.pose(t, o) (pure function of its arguments: every joint / material value is set from scratch on each call)
//     o = { t, breathe, jaw | mouth 0..1, roar 0..1, wing | wings 0..1 (folded..spread), flap (radians; undefined = none),
//           flapAmp, hover 0..1, fly 0..1, dive 0..1, dip 0..1 (neck down to drink), neck: { yaw, pitch, dip },
//           look [yaw, pitch], twist, gulp 0..1 (the glowing lump runs mouth -> chest), gulps { rate, t0 }, glow 0..1
//           (throat + belly neon), clawR | claw / clawL { reach, up, close, lift }, brows 0..1 (Daniel), blink (false = none),
//           sil 0..1 }
//   Placement as dragons14: d.g.position = the feet, d.g.rotation.y = heading (0 = facing +Z). Size is fixed (DRAGON_H).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const DRAGON_H = { dad: 15.0, dan: 3.4 };   // head top (horns excluded); R6 Daniel 2.15, Mia 1.75, Dad 2.70

const PAL = {
  dad: { body: 0xc62a1f, body2: 0xb02219, dark: 0x841914, belly: 0xf0b066, belly2: 0xe39a4e, horn: 0xf0e4c8, band: 0xc1a47a,
    claw: 0xf8f0dc, wing: 0xe85a26, wing2: 0xd24a1e, bone: 0x9c1f18, spike: 0xf2912e, mouth: 0x4a0c10, tongue: 0xe0566a,
    tooth: 0xfdf8ee, neon: 0xff7418, nostril: 0x5a1010 },
  dan: { body: 0x3f93e8, body2: 0x3482d8, dark: 0x2662b8, belly: 0x2e6dd4, belly2: 0x2458b4, horn: 0xeef6ff, band: 0xb9cde8,
    claw: 0xf6f8f4, wing: 0x7cc4fa, wing2: 0x64b0ee, bone: 0x2458a8, spike: 0xc4e8ff, mouth: 0x3a1422, tongue: 0xe46a80,
    tooth: 0xffffff, neon: 0xff7418, nostril: 0x173a6a, ring: 0x1a1c28, string: 0xf6f6f2, hood: 0x2e6dd4, lining: 0xdfe9f7 },
};
// proportions (base units; the root scale S brings the head top to DRAGON_H)
const SPEC = {
  dad: { hk: 1.28, nN: 5, nL: 0.95, nR0: 1.2, nR1: 0.86, lk: 1.0, lw: 1.0, ak: 1.0, hand: 1.25, wk: 1.0, tk: 1.0, tN: 8, eye: 0.44,
    snout: 0.84, body: 1.0, horns: 'big', flour: true, burnt: true, teeth: 'full' },
  dan: { hk: 1.9, nN: 3, nL: 0.5, nR0: 1.05, nR1: 0.9, lk: 0.6, lw: 1.1, ak: 0.72, hand: 0.95, wk: 0.74, tk: 0.62, tN: 6, eye: 0.5,
    snout: 0.6, body: 1.0, horns: 'nub', rings: true, hood: true, brows: true, teeth: 'fangs' },
};

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const ss = (a, b, x) => sm((x - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const hsh = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------------------------------------ the part kit (geometry)
function partKit(THREE) {
  const cache = new Map(), key = a => a.map(x => typeof x === 'number' ? x.toFixed(3) : String(x)).join('|');
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  // a Roblox block with bevelled edges; tk = top scale (x/z) for a tapered block, sk = top shift in z
  const box = (w, h, d, r, tk = 1, sz = 0) => memo(key(['b', w, h, d, r, tk, sz]), () => {
    r = Math.min(r ?? Math.min(w, h, d) * 0.16, Math.min(w, h, d) * 0.49);
    const g = new RoundedBoxGeometry(w, h, d, 3, r);
    if (tk !== 1 || sz) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + h / 2) / h, k = lerp(1, tk, u);
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k + sz * u); } g.computeVertexNormals(); }
    return g; });
  // a bevelled cylinder along Y (r0 bottom, r1 top)
  const cyl = (r0, h, r1 = r0, b, seg = 20) => memo(key(['c', r0, h, r1, b, seg]), () => {
    b = b ?? Math.min(r0, r1, h) * 0.22; const pts = [new THREE.Vector2(0, -h / 2)];
    const arc = (cx, cy, a0, a1) => { for (let k = 0; k <= 4; k++) { const a = lerp(a0, a1, k / 4); pts.push(new THREE.Vector2(cx + Math.cos(a) * b, cy + Math.sin(a) * b)); } };
    arc(r0 - b, -h / 2 + b, -Math.PI / 2, 0); arc(r1 - b, h / 2 - b, 0, Math.PI / 2); pts.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(pts, seg); });
  const ball = (r, ws = 22, hs = 16) => memo(key(['s', r, ws, hs]), () => new THREE.SphereGeometry(r, ws, hs));
  // a bent cone (claw / horn / tooth) from y 0 (base r) to y h (tip), curved toward +Z by `bend` radians; rings: band bumps
  const cone = (r, h, bend = 0, tip = 0.12, seg = 14) => memo(key(['k', r, h, bend, tip, seg]), () => {
    const pts = [new THREE.Vector2(0, 0)], N = 10;
    for (let k = 0; k <= N; k++) { const u = k / N; pts.push(new THREE.Vector2(Math.max(r * tip, r * Math.pow(1 - u, 0.85)), u * h)); }
    pts.push(new THREE.Vector2(0, h + r * tip * 0.6));
    const g = new THREE.LatheGeometry(pts, seg);
    if (bend) { const R = h / bend, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), th = y / R;
      p.setY(i, (R - z) * Math.sin(th)); p.setZ(i, R - (R - z) * Math.cos(th)); } }
    g.computeVertexNormals(); return g; });
  // an extruded triangle (z, y profile) with bevels, thickness w along X: fin / spike / wedge / tooth plate
  const tri = (pts, w, bv) => memo(key(['t', ...pts.flat(), w, bv]), () => {
    bv = bv ?? Math.min(w * 0.3, 0.12); const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, w - 2 * bv), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.8, bevelSegments: 2, curveSegments: 4 });
    g.rotateY(-Math.PI / 2); g.translate((w - 2 * bv) / 2, 0, 0); g.computeVertexNormals(); return g; });
  const fin = (d, h, w, lean = 0.25) => tri([[-d / 2, 0], [d / 2, 0], [-d / 2 + d * lean, h]], w);   // base along Z, tip up (+Y), leaning back
  const wedge = (w, h, d) => tri([[-d / 2, -h / 2], [d / 2, -h / 2], [-d / 2, h / 2]], w);
  const torus = (R, r) => memo(key(['o', R, r]), () => new THREE.TorusGeometry(R, r, 10, 36));
  const disc = r => memo(key(['d', r]), () => new THREE.CircleGeometry(r, 40));
  const plane = (w, h) => memo(key(['p', w, h]), () => new THREE.PlaneGeometry(w, h));
  return { box, cyl, ball, cone, tri, fin, wedge, torus, disc, plane };
}

// ------------------------------------------------------------------------------------------------ decals (canvas textures)
function decalKit(THREE) {
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); };
  // a cartoon eye (Roblox pet style): dark rim, white, big iris with a gradient, pupil, two highlights, a lid band
  const eye = o => mk(256, 256, (g, W) => {
    const c = W / 2; g.fillStyle = o.rim; circ(g, c, c, 128); g.fillStyle = o.white; circ(g, c, c, 114);
    const ix = c + (o.ix || 0) * 40, iy = c + (o.iy || 0) * 40, ir = o.ir || 74;
    const gr = g.createRadialGradient(ix, iy - ir * 0.3, ir * 0.1, ix, iy, ir); gr.addColorStop(0, o.iris2); gr.addColorStop(0.75, o.iris); gr.addColorStop(1, o.irisEdge);
    g.save(); g.beginPath(); g.arc(c, c, 114, 0, Math.PI * 2); g.clip();
    g.fillStyle = gr; circ(g, ix, iy, ir); g.strokeStyle = o.irisEdge; g.lineWidth = 6; g.beginPath(); g.arc(ix, iy, ir - 3, 0, Math.PI * 2); g.stroke();
    g.fillStyle = o.pupil; if (o.slit) ell(g, ix, iy, ir * 0.28, ir * 0.72); else circ(g, ix, iy, ir * 0.5);
    g.fillStyle = 'rgba(255,255,255,0.95)'; ell(g, ix - ir * 0.36, iy - ir * 0.38, ir * 0.24, ir * 0.2, -0.5); circ(g, ix + ir * 0.34, iy + ir * 0.34, ir * 0.1);
    if (o.lid) { g.fillStyle = o.lid; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, o.lidY * W); g.quadraticCurveTo(c, (o.lidY + (o.lidC ?? 0.12)) * W, 0, o.lidY * W); g.fill();
      g.strokeStyle = o.rim; g.lineWidth = 10; g.beginPath(); g.moveTo(-4, o.lidY * W); g.quadraticCurveTo(c, (o.lidY + (o.lidC ?? 0.12)) * W, W + 4, o.lidY * W); g.stroke(); }
    g.restore();
  });
  // Dad's burnt-off brow: where the brow was there is only a charred black SOOT smear (no hair shape at all), a scorched
  // brown edge, three curled singed stubs and two ember specks: the cartoon "eyebrows burnt off" read at any distance
  const burnt = () => mk(256, 160, (g, W, H) => {
    // a ROUND blotchy scorch (not a bar: a dark bar reads as a thick brow): soft brown-grey soot puffs, a few darker blots
    for (let i = 0; i < 60; i++) { const a = hsh(i, 1) * Math.PI * 2, r = 64 * Math.pow(hsh(i, 2), 0.8), x = W / 2 + Math.cos(a) * r * 1.35, y = H / 2 + Math.sin(a) * r * 0.85;
      const gr = g.createRadialGradient(x, y, 0, x, y, 16 + 18 * hsh(i, 4)); gr.addColorStop(0, `rgba(40,26,22,${0.18 + 0.3 * hsh(i, 6)})`); gr.addColorStop(1, 'rgba(40,26,22,0)'); g.fillStyle = gr; circ(g, x, y, 36); }
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(28,18,16,${0.45 + 0.3 * hsh(i, 8)})`; ell(g, W / 2 + (hsh(i, 3) - 0.5) * 130, H / 2 + (hsh(i, 5) - 0.5) * 60, 8 + 10 * hsh(i, 9), 6 + 8 * hsh(i, 2), hsh(i)); }
    // three curled singed stubs standing up, two ember specks
    g.strokeStyle = '#140c0a'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const x = W / 2 - 44 + i * 44, y = H / 2 + 6; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x - 12, y - 14, x + 4, y - 22); g.quadraticCurveTo(x + 16, y - 24, x + 9, y - 12); g.stroke(); }
    g.fillStyle = '#ff8a1e'; circ(g, W / 2 + 38, H / 2 + 22, 5); circ(g, W / 2 - 56, H / 2 + 18, 4);
    // fade to nothing before the canvas edge (else the plane's rectangle shows as a dark bar)
    g.globalCompositeOperation = 'destination-in'; g.save(); g.translate(W / 2, H / 2); g.scale(1, H / W);
    const fm = g.createRadialGradient(0, 0, W * 0.3, 0, 0, W * 0.5); fm.addColorStop(0, 'rgba(0,0,0,1)'); fm.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fm; g.fillRect(-W, -W, 2 * W, 2 * W); g.restore();
    g.globalCompositeOperation = 'source-over';
  });
  // the flour patch: a powdery white splat with a floury hand print (the baker wiped his hands)
  const flour = () => mk(256, 256, (g, W) => {
    for (let i = 0; i < 260; i++) { const a = hsh(i) * Math.PI * 2, r = Math.pow(hsh(i, 2), 0.6) * 118; g.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * hsh(i, 5)})`; circ(g, W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r * 0.9, 3 + 9 * hsh(i, 7)); }
    g.fillStyle = 'rgba(255,255,255,1)'; ell(g, W / 2, W / 2 + 8, 92, 76, 0.2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ell(g, W / 2 + Math.cos(a) * 82, W / 2 + 8 + Math.sin(a) * 66, 32, 24, a); }
    g.fillStyle = 'rgba(214,204,188,0.95)'; ell(g, W / 2 + 4, W / 2 + 22, 30, 34);   // the palm print
    for (let i = 0; i < 4; i++) { ell(g, W / 2 - 30 + i * 20, W / 2 - 32 - (i === 1 || i === 2 ? 10 : 0), 8, 18); } ell(g, W / 2 + 40, W / 2 + 8, 8, 16, -0.9);
  });
  return { eye, burnt, flour };
}

// ------------------------------------------------------------------------------------------------ material (smooth plastic)
function matKit(THREE, U) {
  const patch = m => { m.userData.r8desat = 1;
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uSil: U.uSil, uRim: U.uRim, uRimC: U.uRimC });
      sh.fragmentShader = 'uniform float uSil;\nuniform float uRim;\nuniform vec3 uRimC;\n' + sh.fragmentShader
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += uRimC * uRim * pow(fr, 3.0); }`)
        .replace('#include <opaque_fragment>', `{ vec3 lit = max(outgoingLight - totalEmissiveRadiance, vec3(0.0)); float mx = max(lit.r, max(lit.g, lit.b));
    if (mx > 0.24) { float c = 0.24 + (mx - 0.24) / (1.0 + (mx - 0.24) / 0.26); outgoingLight = lit * (c / mx) + totalEmissiveRadiance; } }
  #include <opaque_fragment>`)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.018, 0.014, 0.024), uSil);'); };
    m.customProgramCacheKey = () => 'dragonRbx1'; return m; };
  const plastic = (color, o = {}) => patch(new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.42, metalness: 0, envMapIntensity: 0.7, ...o.extra }));
  const neon = color => { const m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: 2.2, roughness: 1, toneMapped: true }); m.userData.r8desat = 1; return m; };
  const decal = (map, o = {}) => patch(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: o.rough ?? 0.38, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  return { plastic, neon, decal, patch };
}

// ================================================================================================ one dragon
export function makeDragon(E, who = 'dad') {
  const { THREE, v3 } = E, PI = Math.PI;
  const C = PAL[who], P = SPEC[who];
  const U = { uSil: { value: 0 }, uRim: { value: who === 'dad' ? 0.3 : 0.16 }, uRimC: { value: new THREE.Color(who === 'dad' ? 0xff9070 : 0x9cc8f4) } };
  const K = partKit(THREE), D = decalKit(THREE), M = matKit(THREE, U);
  const mat = {
    body: M.plastic(C.body), body2: M.plastic(C.body2), dark: M.plastic(C.dark), belly: M.plastic(C.belly), belly2: M.plastic(C.belly2),
    horn: M.plastic(C.horn, { rough: 0.35 }), band: M.plastic(C.band), claw: M.plastic(C.claw, { rough: 0.3 }), bone: M.plastic(C.bone),
    spike: M.plastic(C.spike), mouth: M.plastic(C.mouth, { rough: 0.6 }), tongue: M.plastic(C.tongue, { rough: 0.35 }), tooth: M.plastic(C.tooth, { rough: 0.25 }),
    nostril: M.plastic(C.nostril, { rough: 0.8 }), neon: M.neon(C.neon), eyeRim: M.plastic(0x1a1216),
    wing: M.patch(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.6 })),
  };
  if (C.ring) Object.assign(mat, { ring: M.plastic(C.ring, { rough: 0.3 }), string: M.plastic(C.string, { rough: 0.6 }), hood: M.plastic(C.hood, { rough: 0.7 }), lining: M.plastic(C.lining, { rough: 0.7 }) });
  const glowMats = [];   // belly / throat plates that light up (each its own material: per-plate emissive)
  const glowMat = base => { const m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; m.userData = { ...base.userData };
    m.emissive = new THREE.Color(0xff3800); m.emissiveIntensity = 0; glowMats.push(m); return m; };

  const J = {}, parts = [];
  const grp = (name, parent, x = 0, y = 0, z = 0) => { const n = new THREE.Group(); n.name = name; n.position.set(x, y, z); if (parent) parent.add(n); J[name] = n; return n; };
  const add = (geo, m, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, name) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz);
    n.castShadow = true; n.receiveShadow = true; if (name) n.name = name; parent.add(n); parts.push(n); return n; };

  const g = new THREE.Group(); g.name = 'DragonRbx_' + who; J.g = g;
  const root = grp('root', g);
  const hipsJ = grp('hips', root, 0, 4.4 * (0.55 + 0.45 * P.lk), 0);
  // ---------------------------------------------------------------- torso: hips block, belly, chest (+ cream belly plates)
  const bw = P.body;
  add(K.box(3.5 * bw, 1.9, 3.1, 0.5), mat.body, hipsJ, 0, 0.05, -0.1);
  add(K.box(4.2 * bw, 2.8, 3.8, 0.62, 0.93), mat.body, hipsJ, 0, 1.85, 0);
  const chest = grp('chest', hipsJ, 0, 3.2, 0);
  add(K.box(3.95 * bw, 2.7, 3.35, 0.58, 0.8), mat.body, chest, 0, 1.15, 0);
  add(K.box(3.1 * bw, 0.9, 2.4, 0.3), mat.body2, chest, 0, 2.55, -0.05);   // shoulder yoke under the neck base
  // side scale plates (darker, Roblox two-tone)
  for (const sx of [-1, 1]) { add(K.box(0.4, 1.7, 2.4, 0.15), mat.body2, hipsJ, sx * 2.05 * bw, 1.7, -0.15, 0, 0, sx * 0.06);
    add(K.box(0.36, 1.5, 2.1, 0.14), mat.body2, chest, sx * 1.85 * bw, 1.0, -0.1, 0, 0, -sx * 0.1); }
  // belly plates: [parent, y, z, w, tilt]
  const plates = [];
  const plateDefs = [[hipsJ, 0.15, 1.6, 2.3, 0.15], [hipsJ, 0.82, 1.84, 2.8, 0.06], [hipsJ, 1.5, 1.97, 3.05, 0], [hipsJ, 2.18, 1.95, 3.05, -0.04],
    [hipsJ, 2.85, 1.83, 2.9, -0.1], [chest, 0.48, 1.66, 2.8, -0.1], [chest, 1.12, 1.56, 2.6, -0.14], [chest, 1.74, 1.44, 2.3, -0.17], [chest, 2.32, 1.3, 1.9, -0.2]];
  plateDefs.forEach(([par, y, z, w, tl], i) => { if (P.hood && (i === 1 || i === 2)) return;   // the kangaroo pocket sits there
    const m = glowMat(i % 2 ? mat.belly : mat.belly2); const pm = add(K.box(w * bw, 0.6, 0.36, 0.12), m, par, 0, y, z, tl, 0, 0, 'plate' + i); pm.userData.w = w * bw; plates.push(pm); });
  // back spikes along the spine (hips + chest)
  const spine = [[hipsJ, 0.4, -1.62, 0.9], [hipsJ, 1.45, -1.95, 1.05], [hipsJ, 2.55, -1.9, 1.1], [chest, 0.7, -1.66, 1.15], [chest, 1.75, -1.42, 1.1]];
  spine.forEach(([par, y, z, h]) => add(K.fin(1.0, h * (who === 'dan' ? 0.6 : 1), 0.34), mat.spike, par, 0, y, z, -PI / 2 - 0.25, 0, 0));
  // ---------------------------------------------------------------- Daniel's hoodie bits: pocket, hood, drawstrings
  if (P.hood) {
    add(K.box(2.9, 1.3, 0.34, 0.14), mat.belly2, hipsJ, 0, 1.15, 1.98, 0.03);   // kangaroo pocket
    add(K.box(2.9, 0.18, 0.4, 0.07), mat.belly, hipsJ, 0, 1.8, 2.0);            // pocket lip
    for (const sx of [-1, 1]) add(K.box(0.12, 1.1, 0.38, 0.05), mat.belly, hipsJ, sx * 1.4, 1.15, 2.02, 0, 0, sx * 0.25);
    const hood = grp('hood', chest, 0, 2.55, -1.25); hood.rotation.x = 0.35;
    add(K.box(3.0, 1.5, 1.2, 0.5), mat.hood, hood, 0, 0, 0); add(K.box(2.3, 1.05, 0.5, 0.25), mat.lining, hood, 0, 0.12, 0.45);
    add(K.box(3.4, 0.55, 0.6, 0.22), mat.hood, chest, 0, 2.55, 1.05, -0.2);   // the hood rim round the neck front
    for (const sx of [-1, 1]) { const s = grp('string' + (sx > 0 ? 'L' : 'R'), chest, sx * 0.5, 2.5, 1.62); s.rotation.set(-0.2, 0, sx * 0.06);
      add(K.cyl(0.1, 1.6, 0.1, 0.04, 10), mat.string, s, 0, -0.8, 0); add(K.cyl(0.15, 0.36, 0.15, 0.06, 10), mat.string, s, 0, -1.72, 0); }
  }
  // ---------------------------------------------------------------- legs (hip -> knee -> ankle -> foot + 3 toes with claws)
  const legs = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const lk = P.lk, lw = P.lw, hip = grp('hip' + side, hipsJ, sx * 1.6 * bw, -0.05, 0.05);
    add(K.box(1.75 * lw, 2.5 * lk + 0.3, 2.1 * lw, 0.45, 0.82), mat.body, hip, 0, -1.05 * lk, 0.05, PI, 0, 0);   // thigh (wide at the hip)
    add(K.box(0.3, 1.5 * lk, 1.5 * lw, 0.12), mat.body2, hip, sx * 0.9 * lw, -0.9 * lk, 0, 0, 0, sx * 0.08);
    const knee = grp('knee' + side, hip, 0, -2.2 * lk, 0.05); add(K.ball(0.7 * lw), mat.body, knee);
    add(K.box(1.2 * lw, 1.9 * lk + 0.2, 1.35 * lw, 0.32, 0.85), mat.body, knee, 0, -0.9 * lk, 0, PI, 0, 0);
    const ankle = grp('ankle' + side, knee, 0, -1.8 * lk, 0);
    add(K.box(1.7 * lw, 0.75, 2.3 * lw, 0.25, 0.9), mat.body, ankle, 0, -0.12, 0.45 * lw);
    add(K.box(1.45 * lw, 0.18, 2.0 * lw, 0.08), mat.belly2, ankle, 0, -0.45, 0.45 * lw);   // sole
    for (let k = -1; k <= 1; k++) { const tz = 1.55 * lw, tx = k * 0.52 * lw;
      add(K.box(0.5 * lw, 0.55, 0.75 * lw, 0.16), mat.body2, ankle, tx, -0.25, tz + 0.05 * Math.abs(k) * -1, 0, k * 0.12, 0);
      add(K.cone(0.2 * lw, 0.55 * lw, 0.9), mat.claw, ankle, tx * 1.05, -0.3, tz + 0.32 * lw, PI / 2 - 0.2, 0, 0); }
    add(K.cone(0.16 * lw, 0.4 * lw, 0.8), mat.claw, ankle, 0, -0.1, -0.75 * lw, -PI / 2 - 0.6, 0, 0);   // dew claw at the heel
    legs[side] = { hip, knee, ankle, sx };
  }
  // ---------------------------------------------------------------- tail: tapered blocks along -Z with spikes, a spade tip
  const tail = [];
  { let par = grp('tail0', hipsJ, 0, 0.35, -1.45); tail.push(par);
    for (let i = 0; i < P.tN; i++) { const u = i / (P.tN - 1), L = lerp(1.5, 0.85, u) * P.tk + 0.15, w = lerp(1.95, 0.5, u), h = lerp(1.6, 0.45, u);
      add(K.box(w, h, L + 0.35, Math.min(w, h) * 0.3), i % 2 ? mat.body2 : mat.body, par, 0, 0, -L / 2);
      add(K.box(w * 0.7, 0.2, L * 0.8, 0.07), mat.belly2, par, 0, -h / 2 + 0.03, -L / 2);   // belly strip
      if (i < P.tN - 1) add(K.fin(L * 0.75, h * 0.6 + 0.15, 0.24), mat.spike, par, 0, h / 2 - 0.08, -L * 0.45);
      const nx = grp('tail' + (i + 1), par, 0, 0, -L); tail.push(nx); par = nx; }
    // the spade (two flat wedges)
    const tip = tail[tail.length - 1];
    for (const sx of [-1, 1]) add(K.tri([[0.2, 0], [-1.1, 0], [-0.2, 0.7]], 0.18), mat.spike, tip, 0, 0, 0, 0, 0, sx * PI / 2);
  }
  // ---------------------------------------------------------------- neck: bevelled cylinders, cream throat plates, spikes
  const neck = []; const throat = [];
  { let par = grp('neck0', chest, 0, 2.5, 0.55); neck.push(par);
    for (let i = 0; i < P.nN; i++) { const u = i / Math.max(1, P.nN - 1), r = lerp(P.nR0, P.nR1, u), L = P.nL;
      add(K.cyl(r, L + 0.45, r * 0.96, 0.25, 22), i % 2 ? mat.body2 : mat.body, par, 0, L / 2, 0);
      throat.push(add(K.box(r * 1.25, L * 0.82, 0.4, 0.12), glowMat(i % 2 ? mat.belly : mat.belly2), par, 0, L / 2, r * 0.86, 0, 0, 0, 'throat' + i));
      add(K.fin(L * 0.8, 0.55 * (who === 'dan' ? 0.6 : 1), 0.26), mat.spike, par, 0, L / 2, -r * 0.85, -PI / 2 - 0.1, 0, 0);
      const nx = grp('neck' + (i + 1), par, 0, L, 0); neck.push(nx); par = nx; }
  }
  // ---------------------------------------------------------------- head
  const hk = P.hk, sn = P.snout, headJ = grp('head', neck[neck.length - 1], 0, 0, 0);
  const H = grp('headS', headJ); H.scale.setScalar(hk);
  add(K.box(2.35, 1.95, 2.3, who === 'dan' ? 0.7 : 0.45), mat.body, H, 0, 0.9, 0.15);                                  // skull
  add(K.box(1.7, 0.6, 1.6, 0.25), mat.body2, H, 0, 1.85, -0.15);                                 // crown
  const snout = grp('snout', H, 0, who === 'dad' ? 0.42 : 0.32, 1.15);
  add(K.box(who === 'dad' ? 1.8 : 1.5, 2.1 * sn, who === 'dad' ? 1.15 : 1.0, 0.36, who === 'dad' ? 0.9 : 0.86, who === 'dad' ? 0.2 : 0.12), mat.body, snout, 0, 0, 1.0 * sn, PI / 2, 0, 0);   // snout, narrower at the nose
  if (who === 'dad') for (const sx of [-1, 1]) add(K.box(0.42, 0.2, 0.5, 0.09), mat.body2, snout, sx * 0.44, 0.47, 1.82 * sn, 0.1);   // nostril flares
  for (const sx of [-1, 1]) add(K.box(who === 'dad' ? 0.24 : 0.16, 0.09, 0.16, 0.04), mat.nostril, snout, sx * (who === 'dad' ? 0.44 : 0.3), who === 'dad' ? 0.53 : 0.4, (who === 'dad' ? 2.06 : 1.98) * sn, 0.35, 0, sx * 0.3);
  // upper teeth
  const teeth = P.teeth === 'full' ? [[0.58, 2.05, 0.19, 0.5], [0.66, 1.55, 0.14, 0.3], [0.7, 1.1, 0.13, 0.26], [0.7, 0.65, 0.12, 0.22], [0.25, 2.25, 0.1, 0.2]] : [[0.36, 1.9 * sn, 0.12, 0.26]];
  for (const sx of [-1, 1]) for (const [x, z, r, h] of teeth) add(K.cone(r, h, 0.1), mat.tooth, snout, sx * x, -0.48, z * (P.teeth === 'full' ? sn : 1), PI, 0, 0);
  add(K.box(who === 'dad' ? 1.4 : 1.05, 0.5, 1.8 * sn, 0.2), mat.mouth, snout, 0, -0.35, 0.8 * sn);                       // the mouth roof
  // the jaw (hinge under the skull)
  const jaw = grp('jaw', H, 0, 0.05, 0.6);
  add(K.box(1.7, 2.55 * sn + 0.15, 0.55, 0.22, 0.8), mat.body, jaw, 0, -0.25, 1.2 * sn + 0.05, PI / 2, 0, 0);
  add(K.box(1.25, 0.18, 2.0 * sn, 0.08), mat.belly2, jaw, 0, -0.5, 1.15 * sn);                     // chin plate
  add(K.box(1.35, 0.2, 2.1 * sn, 0.08), mat.mouth, jaw, 0, 0.0, 1.1 * sn);                         // inside floor
  add(K.box(0.85, 0.16, 1.55 * sn, 0.08), mat.tongue, jaw, 0, 0.1, 0.95 * sn);
  const lowT = P.teeth === 'full' ? [[0.52, 2.1, 0.16, 0.36], [0.56, 1.6, 0.12, 0.22], [0.56, 1.15, 0.11, 0.2]] : [[0.34, 2.0 * sn + 0.1, 0.1, 0.18]];
  for (const sx of [-1, 1]) for (const [x, z, r, h] of lowT) add(K.cone(r, h, -0.1), mat.tooth, jaw, sx * x, 0.0, z * (P.teeth === 'full' ? sn : 1), 0, 0, 0);
  const throatGlow = add(K.disc(0.5), mat.neon, H, 0, 0.35, 0.75, 0, 0, 0, 'throatGlow');          // the glow deep in the mouth
  // cheeks + frills
  for (const sx of [-1, 1]) { add(K.box(0.5, 1.15, 1.45, 0.18), mat.body2, H, sx * 1.15, 0.55, 0.35, 0, sx * 0.12, 0);
    for (let k = 0; k < 3; k++) add(K.fin(0.55, 0.85 - k * 0.15, 0.16), mat.spike, H, sx * (1.2 - k * 0.05), 0.95 - k * 0.38, -0.55, -PI / 2 - 0.5, sx * 0.4, sx * (PI / 2 - 0.3)); }
  // eyes (decal discs on bevelled eye cups), lids are painted in the decal; the blink squashes the eye group
  const eyes = [];
  const er = P.eye, eyeTex = who === 'dad'
    ? D.eye({ rim: '#2a0d0a', white: '#fff6df', iris: '#ffbe1a', iris2: '#fff07a', irisEdge: '#b86a04', pupil: '#1c0c04', slit: true, ir: 78, ix: 0.12, iy: 0.12, lid: '#c62a1f', lidY: 0.22, lidC: 0.1 })
    : D.eye({ rim: '#14161f', white: '#ffffff', iris: '#6a3c1a', iris2: '#a8703a', irisEdge: '#2a1608', pupil: '#120a06', ir: 80, ix: 0.1, iy: 0.08 });
  const eyeMat = M.decal(eyeTex, { rough: 0.2 });
  for (const sx of [-1, 1]) {
    const e = grp('eye' + (sx > 0 ? 'L' : 'R'), H, sx * (who === 'dad' ? 0.64 : 0.56), who === 'dad' ? 1.28 : 1.12, who === 'dad' ? 1.36 : 1.3); e.rotation.set(-0.1, sx * (who === 'dad' ? 0.2 : 0.16), 0);
    add(K.cyl(er * 1.08, 0.34, er * 1.08, 0.1, 24), mat.eyeRim, e, 0, 0, -0.05, PI / 2, 0, 0);
    add(K.disc(er), eyeMat, e, 0, 0, 0.125);
    eyes.push(e);
    if (P.rings) {   // the GLASSES: a dark ring round each eye + the bridge + temple arms
      add(K.torus(er * 1.2, 0.085), mat.ring, e, 0, 0, 0.14);
      add(K.box(0.09, 0.09, 1.25, 0.03), mat.ring, H, sx * 1.19, 1.14, 0.62, 0, sx * 0.08, 0);
    }
  }
  if (P.rings) add(K.box(0.42, 0.11, 0.11, 0.04), mat.ring, H, 0, 1.16, 1.4);
  // brow ridges: Dad = BURNT (bare singed patch decals, no brows); Daniel = dark brow tufts (pose: brows 0..1)
  const browT = [];
  { const ey = who === 'dad' ? 1.28 : 1.12, ex = who === 'dad' ? 0.66 : 0.56, bry = ey + P.eye * 1.08 + 0.2;
    const ridge = grp('browRidge', H, 0, bry, who === 'dad' ? 1.3 : 1.22); ridge.rotation.x = -0.25;
    add(K.box(who === 'dad' ? 2.2 : 2.0, 0.36, 0.5, 0.15), mat.body2, ridge, 0, 0, 0);
    for (const sx of [-1, 1]) {
      if (P.burnt) add(K.plane(1.15, 0.72), M.decal(D.burnt(), { rough: 0.95 }), ridge, sx * ex, 0.02, 0.252, 0, 0, sx * -0.12, 'burnt');
      if (P.brows) browT.push(add(K.box(0.7, 0.16, 0.14, 0.05), mat.ring, ridge, sx * ex, 0.04, 0.27, 0, 0, sx * 0.16, 'tuft'));
      if (P.burnt) add(K.plane(0.5, 0.3), M.decal(D.burnt(), { rough: 0.7 }), H, sx * 1.18, bry - 0.1, 0.9, 0, sx * PI / 2 * 0.8, 0, 'burnt');
    } }
  const smoke = [];
  if (P.burnt) { const sm0 = new THREE.MeshStandardMaterial({ color: 0xb4aeb0, roughness: 1, transparent: true, opacity: 0.75, depthWrite: false });
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const m = add(K.ball(0.16 + k * 0.05, 14, 10), sm0.clone(), H, sx * 0.66, 0, 0, 0, 0, 0, 'smoke'); m.castShadow = false; m.userData.k = k; m.userData.sx = sx; smoke.push(m); } }
  // horns: big curved banded horns (Dad) / nubs (Daniel); a crest of small spikes
  if (P.horns === 'big') {
    for (const sx of [-1, 1]) { const hg = grp('horn' + (sx > 0 ? 'L' : 'R'), H, sx * 0.72, 1.8, -0.4); hg.rotation.set(-1.15, sx * 0.25, -sx * 0.38);
      add(K.cone(0.42, 2.3, -0.9), mat.horn, hg); add(K.cyl(0.47, 0.18, 0.45, 0.06), mat.band, hg, 0, 0.18, 0); add(K.cyl(0.38, 0.14, 0.36, 0.05), mat.band, hg, 0, 0.62, -0.06);
      const h2 = grp('hornS' + (sx > 0 ? 'L' : 'R'), H, sx * 1.2, 1.2, -0.55); h2.rotation.set(-1.4, 0, -sx * 0.9); add(K.cone(0.22, 1.0, -0.6), mat.horn, h2); }
  } else {
    for (const sx of [-1, 1]) { const hg = grp('horn' + (sx > 0 ? 'L' : 'R'), H, sx * 0.62, 1.9, -0.25); hg.rotation.set(-0.55, 0, -sx * 0.3);
      add(K.cone(0.3, 0.6, -0.4, 0.3), mat.horn, hg); add(K.cyl(0.33, 0.1, 0.32, 0.04), mat.band, hg, 0, 0.1, 0); }
  }
  for (let k = 0; k < 3; k++) add(K.fin(0.6, 0.55 - k * 0.1, 0.2), mat.spike, H, 0, 2.05 - k * 0.45, -0.55 - k * 0.38, -PI / 2 - 0.6 - k * 0.3, 0, 0);
  if (P.flour) {   // a pinch of flour on the snout too
    add(K.plane(0.7, 0.7), M.decal(D.flour(), { rough: 0.9 }), snout, -0.935, 0.05, 1.0, 0, -PI / 2, 0);
  }
  // ---------------------------------------------------------------- flour patch on the chest plates (one texture over the plates)
  if (P.flour) {
    const ft = D.flour(), y0 = 2.5, y1 = 5.7, xw = 2.7, cx = -0.3;   // the patch in hips space (y0..y1), width xw, centre x cx
    plates.forEach(pl => { const yy = pl.position.y + (pl.parent === chest ? 3.2 : 0); if (yy < y0 + 0.1 || yy > y1 - 0.1) return;
      const pw = pl.userData.w, a = Math.max(-pw / 2 + 0.06, cx - xw / 2), b = Math.min(pw / 2 - 0.06, cx + xw / 2);
      const t = ft.clone(); t.needsUpdate = true; t.repeat.set((b - a) / xw, 0.6 / (y1 - y0)); t.offset.set((a - (cx - xw / 2)) / xw, (yy - 0.3 - y0) / (y1 - y0));
      add(K.plane(b - a, 0.6), M.decal(t, { rough: 0.85 }), pl.parent, (a + b) / 2, pl.position.y, pl.position.z + 0.19, pl.rotation.x, 0, 0, 'flour'); });
  }
  if (P.flour) { const fm = M.decal(D.flour(), { rough: 0.9 });
    add(K.plane(1.05, 1.05), fm, chest, -1.15, 1.5, 1.49, -0.12, -0.18, 0.25, 'flour');
    add(K.plane(0.7, 0.7), fm, chest, 1.3, 2.72, 1.23, -0.45, 0.2, -0.4, 'flour'); }
  // ---------------------------------------------------------------- arms (shoulder -> elbow -> wrist -> hand: palm, 3 fingers, thumb)
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const ak = P.ak, hk2 = P.hand, sh = grp('sh' + side, chest, sx * 2.15 * bw, 1.7, 0.4);
    add(K.ball(0.7 * (0.6 + 0.4 * ak)), mat.body2, sh, 0, -0.15, 0);
    add(K.box(1.15, 2.3 * ak, 1.15, 0.35, 0.8), mat.body, sh, 0, -0.95 * ak, 0, PI, 0, 0);
    const el = grp('elbow' + side, sh, 0, -2.0 * ak, 0); add(K.ball(0.55), mat.body2, el);
    add(K.box(1.0, 2.0 * ak + 0.15, 1.0, 0.3, 0.82), mat.body, el, 0, -0.9 * ak, 0, PI, 0, 0);
    add(K.box(0.42, 1.5 * ak, 0.18, 0.07), mat.belly2, el, 0, -0.95 * ak, 0.47, 0.02);
    const wr = grp('wrist' + side, el, 0, -1.9 * ak, 0);
    const hs = grp('handS' + side, wr); hs.scale.setScalar(hk2);
    add(K.box(1.45, 1.35, 0.6, 0.22), mat.body, hs, 0, -0.62, 0);                           // palm block
    add(K.box(1.05, 0.95, 0.16, 0.07), mat.belly, hs, 0, -0.62, 0.3);                       // palm pad
    const palm = grp('palm' + side, hs, 0, -0.72, 0.38); palm.rotation.x = PI / 2;          // +Y = palm normal, +Z = fingers
    const fingers = [], fmesh = [];
    for (let k = 0; k < 3; k++) { const fx = (k - 1) * 0.46;
      const f0 = grp(`f${side}${k}a`, hs, fx, -1.28, 0.05); fmesh.push(add(K.box(0.4, 0.62, 0.46, 0.14), mat.body, f0, 0, -0.28, 0, 0, 0, 0, 'finger'));
      const f1 = grp(`f${side}${k}b`, f0, 0, -0.55, 0); fmesh.push(add(K.box(0.36, 0.5, 0.42, 0.13), mat.body2, f1, 0, -0.22, 0, 0, 0, 0, 'finger'));
      const cg = grp(`f${side}${k}c`, f1, 0, -0.45, 0.02); fmesh.push(add(K.cone(0.17, 0.5, 0.8), mat.claw, cg, 0, 0, 0, PI, 0, 0, 'claw'));
      fingers.push([f0, f1, cg]); }
    const t0 = grp('thumb' + side + 'a', hs, -sx * 0.78, -0.45, 0.15); t0.rotation.set(0, 0, sx * 0.0);
    fmesh.push(add(K.box(0.4, 0.55, 0.44, 0.14), mat.body, t0, 0, -0.25, 0, 0, 0, 0, 'thumb'));
    const t1 = grp('thumb' + side + 'b', t0, 0, -0.5, 0); fmesh.push(add(K.cone(0.17, 0.48, 0.8), mat.claw, t1, 0, 0, 0, PI, 0, 0, 'claw'));
    arms[side] = { sh, el, wr, hs, palm, fingers, thumb: [t0, t1], fmesh, sx };
  }
  // ---------------------------------------------------------------- wings (mirrored groups; bones + a membrane rebuilt per pose)
  const wings = {};
  const WK = P.wk, WL = { hum: 2.6 * WK, fore: 3.0 * WK, f: [4.4, 5.0, 4.5, 3.6].map(x => x * WK), a: [0.55, 0.05, -0.55, -1.05], body: 3.4 * (who === 'dan' ? 0.75 : 1) };
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const m = grp('wingM' + side, chest, sx * 1.05 * bw, 2.15, -1.35); m.scale.x = sx;          // the mirror (canonical = +X)
    const w0 = grp('w0' + side, m); add(K.ball(0.45 * Math.max(0.7, WK)), mat.bone, w0);
    const hr = 0.26 * Math.max(0.6, WK);
    add(K.cyl(hr, WL.hum + 0.2, hr * 0.85, hr * 0.4, 12), mat.bone, w0, WL.hum / 2, 0, 0, 0, 0, -PI / 2);
    const w1 = grp('w1' + side, w0, WL.hum, 0, 0); add(K.ball(hr * 1.25), mat.bone, w1);
    add(K.cyl(hr * 0.9, WL.fore + 0.2, hr * 0.7, hr * 0.35, 12), mat.bone, w1, WL.fore / 2, 0, 0, 0, 0, -PI / 2);
    const w2 = grp('w2' + side, w1, WL.fore, 0, 0); add(K.ball(hr * 1.15), mat.bone, w2);
    add(K.cone(hr * 0.75, 0.7 * Math.max(0.6, WK), 0.8), mat.claw, w2, 0, hr * 0.6, 0, 0, 0, -0.35);   // the wing thumb claw
    const fs = WL.f.map((L, k) => { const f = grp(`wf${side}${k}`, w2); add(K.cyl(hr * 0.62, L, hr * 0.32, hr * 0.25, 10), mat.bone, f, L / 2, 0, 0, 0, 0, -PI / 2);
      add(K.cone(hr * 0.4, 0.35 * Math.max(0.6, WK), 0.5), mat.claw, f, L, 0, 0, 0, 0, -PI / 2); return f; });
    // the membrane (dynamic flat mesh in w0's XY plane, 2 tones per panel)
    const MAXV = 600, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXV * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(MAXV * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXV * 3), 3));
    const mem = new THREE.Mesh(geo, mat.wing); mem.name = 'membrane'; mem.castShadow = true; mem.frustumCulled = false; w0.add(mem); parts.push(mem);
    wings[side] = { m, w0, w1, w2, fs, mem, sx };
  }
  const memCol = [new THREE.Color(C.wing), new THREE.Color(C.wing2)];
  function layMembrane(W, th) {   // th = { e: elbow angle, w: wrist angle, f: [finger angles] } (all about Z, in w0's plane)
    const pts2 = [], el = [WL.hum, 0], wa = th.e, wr = [el[0] + WL.fore * Math.cos(wa), el[1] + WL.fore * Math.sin(wa)];
    const tips = WL.f.map((L, k) => { const a = wa + th.w + th.f[k]; return [wr[0] + L * Math.cos(a), wr[1] + L * Math.sin(a)]; });
    const scal = (A, B, k = 0.22) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; return [lerp(mx, wr[0], k), lerp(my, wr[1], k)]; };
    const q = (A, B, k) => { const c = scal(A, B, k), out = []; for (let i = 1; i < 5; i++) { const u = i / 5, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; out.push([a * A[0] + b * c[0] + d * B[0], a * A[1] + b * c[1] + d * B[1]]); } return out; };
    const panels = [];
    for (let k = 0; k < 3; k++) panels.push([wr, tips[k], ...q(tips[k], tips[k + 1], 0.25), tips[k + 1]]);
    const bodyPt = [0.25, -WL.body];
    panels.push([[0, 0], el, wr, tips[3], ...q(tips[3], bodyPt, 0.18).map(p => [p[0], p[1]]), bodyPt]);
    const pos = W.mem.geometry.attributes.position, nrm = W.mem.geometry.attributes.normal, col = W.mem.geometry.attributes.color; let n = 0;
    panels.forEach((poly, k) => { const tri = THREE.ShapeUtils.triangulateShape(poly.map(p => new THREE.Vector2(p[0], p[1])), []);
      const c = memCol[k % 2];
      for (const t of tri) for (const i of t) { if (n >= 600) break; pos.setXYZ(n, poly[i][0], poly[i][1], 0); nrm.setXYZ(n, 0, 0, 1); col.setXYZ(n, c.r, c.g, c.b); n++; } });
    W.mem.geometry.setDrawRange(0, n); pos.needsUpdate = true; nrm.needsUpdate = true; col.needsUpdate = true;
  }
  // ---------------------------------------------------------------- the gulp lump (neon ball moved along throat stations) + seat
  const lumpM = M.neon(0xff3a00); lumpM.emissiveIntensity = 1.0; const lump = add(K.ball(1, 18, 12), lumpM, root, 0, 0, 0, 0, 0, 0, 'lump'); lump.castShadow = false;
  const seat = grp('seat', chest, 0, 0.95, -1.9); seat.rotation.x = -PI / 2;   // +Y = out of the back, +Z = toward the neck
  const mouthPt = grp('mouthPt', snout, 0, -0.3, 2.0 * sn);

  // ================================================================================================ pose (pure)
  let S = 1, hipBase = hipsJ.position.y, d = null;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = v3(0, 0, 0);
  const restNeck = P.nN === 5 ? [0.62, 0.28, -0.08, -0.36, -0.44] : [0.2, -0.05, -0.15];
  const restTail = [-0.5, -0.32, -0.12, 0.08, 0.16, 0.18, 0.14, 0.1].slice(0, P.tN + 1);
  function pose(a, b) {
    const o = typeof a === 'number' ? { ...(b || {}), t: a } : (a || {});
    const t = o.t || 0, breathe = (o.breathe ?? 1) * Math.sin(t * 1.7) * 0.5 + 0.5;
    const nk = o.neck || {}, fly = cl(o.fly || 0), hover = cl(o.hover || 0), dive = cl(o.dive || 0) * fly, roar = cl(o.roar || 0), dip = cl(o.dip ?? nk.dip ?? 0);
    const look = o.look || [nk.yaw || 0, nk.pitch || 0];
    root.scale.setScalar(S);
    // body
    hipsJ.position.set(0, hipBase + hover * (0.6 + 0.25 * Math.sin(t * 5)), 0);
    hipsJ.rotation.set(fly * (PI / 2 - 0.12 + dive * 0.5) + hover * 0.12 + roar * -0.08 + dip * 0.12, 0, 0);
    chest.rotation.set(-0.04 * roar + 0.02 * breathe + dip * 0.18, o.twist || 0, 0);
    chest.scale.set(1 + 0.012 * breathe, 1, 1 + 0.012 * breathe);
    // neck + head
    const nN = neck.length - 1;
    for (let i = 0; i < nN; i++) { const u = i / Math.max(1, nN - 1);
      neck[i].rotation.set(restNeck[i] + roar * lerp(-0.2, 0.12, u) + dip * lerp(0.35, 0.25, u) - fly * lerp(1.1, -0.15, u) * (1 - dive * 0.6) - look[1] * 0.12 + 0.02 * breathe * (u - 0.5),
        look[0] / (nN + 1) + 0.04 * Math.sin(t * 0.6 + i), 0); }
    const jawK = cl(Math.max(o.jaw ?? o.mouth ?? 0, roar, dip * 0.55));
    headJ.rotation.set((who === 'dad' ? 0.1 : 0.04) + roar * 0.12 + dip * 0.55 - fly * 0.35 * (1 - dive) - look[1] * 0.6, look[0] / (nN + 1), 0);
    jaw.rotation.set(jawK * (who === 'dad' ? 0.85 : 0.7), 0, 0);
    // blink / brows
    const bl = o.blink === false ? 0 : Math.pow(Math.max(0, Math.sin((t + (who === 'dad' ? 0.3 : 1.1)) * 0.9)), 80);
    for (const e of eyes) e.scale.set(1, 1 - 0.9 * bl, 1);
    { const sk = o.smoke ?? 1, by = 1.28 + P.eye * 1.08 + 0.2;
      for (const m of smoke) { const k = m.userData.k, sx = m.userData.sx, ph = ((t * 0.45 + k / 3 + (sx > 0 ? 0.17 : 0)) % 1);
        m.visible = sk > 0.02; m.position.set(sx * (0.64 + 0.12 * Math.sin(ph * 6 + k)), by + 0.25 + ph * 1.1, 1.3 - ph * 0.25); m.scale.setScalar((0.35 + ph * 1.0) * sk);
        m.material.opacity = 0.75 * sk * Math.min(1, ph * 5) * (1 - ph * 0.85); } }
    for (const b2 of browT) { const k = o.brows ?? 1; b2.visible = k > 0.01; b2.scale.set(Math.max(0.01, k), 1, 1); }
    // legs
    for (const side of ['L', 'R']) { const Lg = legs[side], sx = Lg.sx, w = (side === 'L' ? 1 : -1);
      const hx = lerp(lerp(-0.5, -0.3, hover), -0.1, fly) + roar * 0.05, kn = lerp(lerp(0.9, 0.75, hover), 0.35, fly), an = lerp(lerp(-0.4, 0.45, hover), 0.75, fly);
      Lg.hip.rotation.set(hx + hover * 0.1 * w * Math.sin(t * 2), 0, sx * (0.04 + roar * 0.06)); Lg.knee.rotation.set(kn, 0, 0); Lg.ankle.rotation.set(an, 0, 0); }
    // tail
    for (let i = 0; i < tail.length; i++) { const u = i / tail.length;
      tail[i].rotation.set((restTail[i] ?? 0.1) * (1 - fly) + (i === 0 ? -fly * (PI / 2 - 0.15) : fly * 0.02) + hover * 0.06,
        0.06 * Math.sin(t * 1.2 - i * 0.6) * (0.4 + u), 0); }
    // arms
    for (const side of ['L', 'R']) { const A = arms[side], sx = A.sx, cw = side === 'R' ? (o.clawR || o.claw) : o.clawL;
      let shx = -0.42 - roar * 0.65 + fly * 0.2 + hover * -0.2 + breathe * 0.02, shz = sx * (0.1 + roar * 0.65), elx = -0.95 + roar * 0.25 - fly * 1.4, curl = 0.55 - roar * 0.4, wry = sx * 1.15 * (1 - roar * 0.6);
      if (cw) { const r = cl(cw.reach ?? 0), l = cl(cw.lift ?? 0); shx = lerp(shx, -0.95 - 0.35 * l, r); shz = lerp(shz, sx * 0.12, r); elx = lerp(elx, -0.95 - 0.35 * l, r); curl = lerp(0.25, 1.0, cl(cw.close ?? 0)); }
      if (cw) wry = lerp(wry, 0, cl(cw.reach ?? 0)); A.sh.rotation.set(shx, sx * 0.1, shz); A.el.rotation.set(elx, 0, 0); A.wr.rotation.set(0.15, wry, 0);
      A.fingers.forEach(([f0, f1, cg], k) => { f0.rotation.set(-curl * 0.8, 0, sx * (k - 1) * -0.12); f1.rotation.set(-curl * 0.9, 0, 0); cg.rotation.set(-0.1, 0, 0); });
      A.thumb[0].rotation.set(-0.3 - curl * 0.4, 0, -sx * (0.5 - curl * 0.2)); A.thumb[1].rotation.set(-curl * 0.6, 0, 0);
      if (cw && cw.up) {   // palm up: fingers forward (yawed in), palm normal = root +Y
        root.updateMatrixWorld(true);
        const yi = cw.yaw ?? 1.85, F = v3(-sx * Math.sin(yi), 0, Math.cos(yi)), N = v3(0, 1, 0), Y = F.clone().negate(), Z = N, X = v3().crossVectors(Y, Z).normalize();
        const qd = new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(X, Y, Z));
        _m.copy(root.matrixWorld).invert().multiply(A.wr.parent.matrixWorld); _m.decompose(_v, _q, v3());
        const ql = _q.invert().multiply(qd);   // wrist local
        A.wr.quaternion.slerp(ql, cl(cw.up)); } }
    // wings
    const wing = cl(o.wing ?? o.wings ?? 0.08), flapOn = o.flap !== undefined || hover > 0 || fly > 0;
    const flapPh = o.flap !== undefined ? o.flap : t * 5, fA = flapOn ? Math.sin(flapPh) * (o.flapAmp ?? 1) * wing : 0;
    for (const side of ['L', 'R']) { const W = wings[side];
      const th = { e: lerp(-2.75, 0.32, wing) - fA * 0.12, w: lerp(1.05, -0.45, wing) + fA * 0.1, f: WL.a.map(x => x * lerp(0.14, 1, wing)) };
      W.w0.rotation.set(lerp(0.05, -0.05, wing), lerp(1.5, 0.3, wing) - fly * 0.2 * wing, lerp(0.42, 0.3, wing) + fA * 0.75 + roar * 0.15);
      W.w1.rotation.set(0, 0, th.e); W.w2.rotation.set(0, 0, th.w); W.fs.forEach((f, k) => f.rotation.set(0, 0, th.f[k]));
      layMembrane(W, th); }
    // gulp: a glowing lump runs from the mouth down the throat to the chest; the throat / belly plates light up round it
    let gu = o.gulp; if (o.gulps) { const r = o.gulps.rate ?? 0.8; gu = ((t - (o.gulps.t0 || 0)) * r) % 1; if (gu < 0) gu += 1; }
    const glow = cl(o.glow || 0);
    root.updateMatrixWorld(true);
    const st = [mouthPt, ...throat.slice().reverse(), chest].map(n => n === chest ? chest.localToWorld(v3(0, 1.6, 0.9)) : n === mouthPt ? n.getWorldPosition(v3(0, 0, 0)) : n.parent.localToWorld(v3(0, n.position.y, n.position.z * 0.85)));
    if (gu !== undefined && gu > 0 && gu < 1) { const f = gu * (st.length - 1), k = Math.min(st.length - 2, Math.floor(f)), p = st[k].clone().lerp(st[k + 1], f - k);
      lump.visible = true; lump.position.copy(root.worldToLocal(p)); lump.scale.setScalar(P.nR0 * 0.62 * Math.sin(PI * Math.min(1, gu * 1.3)) + 0.05); }
    else lump.visible = false;
    throat.forEach((m, i) => { const si = (nN - i) / (nN + 1), near = gu > 0 && gu < 1 ? Math.exp(-Math.pow((gu - si) * 6, 2)) : 0; m.material.emissiveIntensity = 1.3 * Math.max(near, glow * 0.8); });
    plates.forEach((m, i) => { const u = 1 - i / plates.length; m.material.emissiveIntensity = 1.6 * Math.max(glow * 0.6 * u, gu > 0.8 ? ss(0.8, 1, gu) * (1 - ss(0.97, 1, gu)) * u : 0); });
    throatGlow.visible = jawK > 0.05 || glow > 0 || (gu > 0 && gu < 0.25); throatGlow.material = mat.neon;
    U.uSil.value = o.sil || 0;
    g.updateMatrixWorld(true);
    return d;
  }
  // ---- calibrate: feet on y 0, then the root scale for the head-top height
  pose({}); { root.updateMatrixWorld(true); const bb = new THREE.Box3(); for (const s of ['L', 'R']) bb.expandByObject(legs[s].ankle); hipBase -= bb.min.y;
    pose({}); root.updateMatrixWorld(true); const hb = new THREE.Box3(); H.children.filter(n => n.isMesh).slice(0, 2).forEach(n => hb.expandByObject(n)); S = DRAGON_H[who] / hb.max.y; }
  pose({});
  const wpos = n => { g.updateMatrixWorld(true); return n.getWorldPosition(v3(0, 0, 0)); };
  const frame = n => { g.updateMatrixWorld(true); const e = n.matrixWorld.elements, X = v3(e[0], e[1], e[2]).normalize(), Y = v3(e[4], e[5], e[6]).normalize(), Z = v3(e[8], e[9], e[10]).normalize();
    if (v3().crossVectors(Y, Z).dot(X) < 0) X.negate(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return { p: wpos(n), q, up: Y, fwd: Z }; };
  d = { g, J, who, mat, U, root, parts, pose, legs, arms, wings, neck, tail,
    get S() { return S; }, H: DRAGON_H[who], hipY: hipBase,
    palm: (k = 'R') => frame(arms[k].palm),
    back: () => frame(seat),
    mouth: () => wpos(mouthPt),
    headPt: () => { g.updateMatrixWorld(true); return H.localToWorld(v3(0, 0.9, 0.5)); },
    chestPt: () => { g.updateMatrixWorld(true); return chest.localToWorld(v3(0, 0.9, 1.75)); },
    fingerMeshes: (k = 'R') => arms[k].fmesh,
  };
  return d;
}

// ================================================================================================ the pair + helpers
export function makeDragons(E, o = {}) {
  const { THREE, v3 } = E, PI = Math.PI;
  const parent = o.parent || E.scene, home = o.home || (x => x);
  const dad = makeDragon(E, 'dad'), dan = makeDragon(E, 'dan');
  for (const d of [dad, dan]) { parent.add(d.g); home(d.g, false); }
  const DR = { dad, dan };
  DR.catchOpts = (k, t = 0) => ({ twist: -0.5 * (1 - ss(0.0, 0.45, k)), clawR: { reach: 0.25 + 0.75 * ss(0.05, 0.45, k), up: ss(0.15, 0.5, k), close: 0.15 + 0.55 * ss(0.5, 0.75, k), lift: 0.2 * ss(0.6, 1, k) },
    look: [-0.3, -0.35 * ss(0.1, 0.5, k)], wing: 0.35 });
  const legMesh = (ch, k) => ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh);
  const underThigh = (ch, k) => { const m = legMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y - (bb.max.y - bb.min.y) * 0.12, z)); if (!lo || w.y < lo.y) lo = w; } return lo; };
  const rotJ = (ch, k, x, y = 0, z = 0) => ch.P[k].quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
  const seatOn = (id, seat, up, fwd, t, po = {}) => { const ch = E.S(id, seat.clone(), 0, { t, sit: 1, calm: true, face: po.face || 'happy', ...(po.pose || {}) });
    if (po.legs) po.legs(ch); if (po.arms) po.arms(ch);
    const Z = fwd.clone().negate(), X = v3().crossVectors(up, Z).normalize(), Zz = v3().crossVectors(X, up).normalize();
    ch.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, up.clone().normalize(), Zz)); ch.g.position.copy(seat); ch.g.updateMatrixWorld(true);
    const a = underThigh(ch, 'LegL'), b = underThigh(ch, 'LegR'), mid = a.clone().lerp(b, 0.5);
    const off = Math.min(a.clone().sub(seat).dot(up), b.clone().sub(seat).dot(up));
    ch.g.position.addScaledVector(up, -off + 0.01);
    const lat = mid.clone().sub(seat); lat.addScaledVector(up, -lat.dot(up)); ch.g.position.sub(lat).addScaledVector(fwd, po.back ?? 0); ch.g.updateMatrixWorld(true);
    return ch; };
  // Mia seated in the palm-up claw, her back to the curled fingers, facing the dragon
  DR.holdMia = (d, id = 'mia', t = 0, ho = {}) => { const pm = d.palm(ho.side || 'R');
    const away = pm.fwd.clone().negate(); away.addScaledVector(pm.up, -away.dot(pm.up)).normalize();
    const fwd = away.applyAxisAngle(pm.up, ho.yaw || 0);
    const seat = pm.p.clone().addScaledVector(fwd, -(ho.back ?? 0.05) * d.S);
    const ch = seatOn(id, seat, pm.up, fwd, t, { face: ho.face || 'happy', back: 0, arms: c => { if (E.SET.aim) { E.SET.aim(id, 'ArmL', ho.armX ?? 0.7, 0, -0.18); E.SET.aim(id, 'ArmR', ho.armX ?? 0.7, 0, 0.18); } } });
    if (ho.look !== false) ch._lk = { to: d.headPt(), w: 0.8 };
    const rep = E.SET.clashWorld ? E.SET.clashWorld(id, d.fingerMeshes(ho.side || 'R'), { tol: 0.03 }) : [];
    return { ch, seat, clash: rep }; };
  // Mia astride the blue dragon's back (seat between the wing roots and the hood), hands forward on the hood
  DR.rideMia = (d, id = 'mia', t = 0, ro = {}) => { const b = d.back();
    const ch = seatOn(id, b.p.clone(), b.up, b.fwd, t, { face: ro.face || 'happy', back: ro.back ?? 0,
      legs: c => { rotJ(c, 'LegL', 0.35, 0, -0.68); rotJ(c, 'LegR', 0.35, 0, 0.68); },
      arms: c => { rotJ(c, 'ArmL', -1.0, 0, -0.15); if (!ro.wave) rotJ(c, 'ArmR', -1.0, 0, 0.15); else c.P.ArmR.quaternion.setFromEuler(new THREE.Euler(-0.2 + 0.2 * Math.sin(t * 9), 0, 2.5)); } });
    return { ch }; };
  DR.flyAlong = (d, curve, u, t, fo = {}) => { const p = curve.getPointAt(cl(u)), tg = curve.getTangentAt(cl(u));
    d.g.visible = true; d.g.position.copy(p).add(v3(0, -d.S * 4, 0)); d.g.rotation.set(0, Math.atan2(tg.x, tg.z), 0); d.pose({ t, fly: 1, wing: 1, flap: t * 5, ...fo }); };
  return DR;
}
export const build = makeDragons;

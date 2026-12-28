// s23 "Never Look Back" - THE PARROT, design BLOCK-OUT rig (web/story/m23/parrot23.js). docs/ASSETS.md 1.1.
// A blocky giant macaw, BIGGER THAN A BUS (t19_bus = 12.2 m long): beak-to-tail 15.0 m, perched head top ~8.6 m, wingspan ~24 m
// (Daniel = 2.24 m: the parrot stands ~3.8 Daniels). Red body, GREEN wings (red shoulder band, blue-tipped flight feathers),
// YELLOW tail blocks, big black hooked beak, WHITE face patch with fine feather lines, BLACK block eyes (cream iris ring + glint),
// four thick GREY toes per foot (zygodactyl: 2 forward, 2 back) with dark curved talons. Feathers are layered blocks + a scallop
// texture: it must read as a bird up close, never as a pipe / blob (the #22 rule).
// The models part may replace the meshes by a bpy GLB (src/models/t23_parrot.py -> assets/t23_parrot.glb) KEEPING THIS NODE
// CONTRACT and pivots, so every act pose stays valid:
//   Root (the point between the feet on the perch, y 0) > Body (pelvis pivot) > Neck > Head > BeakU, Jaw, LidL, LidR
//   Body > WingL / WingR (mirror wrappers) > Arm > Fore > Hand (feather blocks are children)
//   Body > Tail (6 feathers: Tail.userData.f)
//   Body > LegL / LegR (mirror wrappers) > Hip > Tarsus > Foot > Toe1..Toe4 (a) > b > Claw ; Foot.userData.toes
// Facing: rest = facing -z (like the cast), its RIGHT side is +x. All poses are PURE functions of their arguments (acts key them
// on words: W(line, 'word')), nothing here reads time.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PARROT23 = { length: 15.0, height: 8.6, span: 24 };

export function parrot23(E) {
  const { THREE, v3, PI, world, SET } = E;
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  // feather scallops: rows of overlapping rounded feather ends, each with a darker edge + a light rim (reads as layered feathers)
  const scallop = (base, edge, rim, cols = 6, rows = 8, seed = 1) => ctex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const cw = w / cols, rh = h / rows;
    for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * cw, y = j * rh;
      g.fillStyle = edge; g.beginPath(); g.ellipse(x + cw / 2, y + rh * 0.9, cw * 0.56, rh * 0.95, 0, 0, PI); g.fill();
      g.fillStyle = base; g.beginPath(); g.ellipse(x + cw / 2, y + rh * 0.78, cw * 0.5, rh * 0.86, 0, 0, PI); g.fill();
      g.strokeStyle = rim; g.globalAlpha = 0.35 + 0.3 * r(); g.lineWidth = 2; g.beginPath(); g.ellipse(x + cw / 2, y + rh * 0.7, cw * 0.42, rh * 0.7, 0, 0.15 * PI, 0.85 * PI); g.stroke(); g.globalAlpha = 1;
      g.strokeStyle = edge; g.globalAlpha = 0.4; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + cw / 2, y + rh * 0.1); g.lineTo(x + cw / 2, y + rh * 1.4); g.stroke(); g.globalAlpha = 1; } });
  const faceTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h);   // the macaw's bare white face with rows of tiny dark feathers
    g.strokeStyle = '#3a2a26'; g.lineCap = 'round'; for (let j = 0; j < 7; j++) { g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 14 + i * 27 + (j % 2) * 12, y = 40 + j * 28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 3); g.stroke(); } } });
  const scaleTex = ctex(128, 128, (g, w, h) => { g.fillStyle = '#8c8a8e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5e5c62'; g.lineWidth = 3;   // scaly grey skin (feet)
    for (let j = 0; j < 6; j++) for (let i = -1; i < 5; i++) { const x = i * 28 + (j % 2) * 14, y = j * 22; g.beginPath(); g.roundRect(x + 2, y + 2, 24, 18, 6); g.stroke(); } });
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const tx = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const MAT = {
    red: M(0xffffff, { map: tx(scallop('#c8241c', '#8a1410', '#ff7a5a', 6, 8, 3), 2, 2) }),
    redS: M(0xffffff, { map: tx(scallop('#c8241c', '#8a1410', '#ff7a5a', 6, 8, 5), 1, 1) }),
    green: M(0xffffff, { map: tx(scallop('#2f9a3a', '#1c6424', '#9ee07a', 5, 6, 7), 1, 1) }),
    greenD: M(0x2a8a34, { roughness: 0.75 }), blue: M(0x2a56c8, { roughness: 0.7 }), blueD: M(0x1c3a8e, { roughness: 0.7 }),
    yellow: M(0xffffff, { map: tx(scallop('#f2c21e', '#c08a10', '#fff2a0', 4, 6, 9), 1, 1) }), yellowS: M(0xf0be1c, { roughness: 0.75 }),
    face: M(0xffffff, { map: faceTex, roughness: 0.9 }), beak: M(0x17171a, { roughness: 0.32 }), beakL: M(0x2a2a2e, { roughness: 0.38 }),
    tongue: M(0x4a4048, { roughness: 0.6 }), mouth: M(0x2a1a1e, { roughness: 0.9 }),
    eye: M(0x060608, { roughness: 0.15 }), iris: M(0xf0e2a8, { roughness: 0.4 }), glint: M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }),
    skin: M(0xffffff, { map: tx(scaleTex, 1, 1), roughness: 0.85 }), claw: M(0x2e2c30, { roughness: 0.35 }),
  };
  for (const [k, m] of Object.entries(MAT)) m.name = 'Parrot23_' + k;
  const rb = (w, h, d, m, r = 0.1, seg = 3) => { const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
  const at = (o, x, y, z, parent) => { o.position.set(x, y, z); parent.add(o); return o; };
  const node = (name, x, y, z, parent) => { const n = new THREE.Group(); n.name = name; n.position.set(x, y, z); parent.add(n); return n; };

  const root = new THREE.Group(); root.name = 'Parrot23'; world.add(root);
  const S = 0.86;   // the whole bird x 0.86 (perched head top ~8.8 m)
  const N = { root };
  // ------------------------------------------------------------------ BODY (pelvis pivot 2.1 above the toes when perched)
  const body = N.Body = node('Body', 0, 2.1, 0.1, root);
  at(rb(3.3, 4.5, 3.3, MAT.red, 1.2), 0, 2.2, 0.15, body).name = 'Body_m';             // the barrel
  at(rb(2.8, 3.2, 1.5, MAT.red, 0.65), 0, 2.15, -0.95, body).name = 'Chest_m';          // the full chest
  at(rb(2.5, 1.5, 2.5, MAT.red, 0.6), 0, 0.35, 0.65, body).name = 'Vent_m';             // under the tail
  // chest + belly feather rows (geometry, not only texture): 4 rows of overlapping scallop blocks on the chest front
  for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { if (Math.abs(i) === 2 && j % 3 === 0) continue;
    const f = rb(0.62, 0.48, 0.16, MAT.redS, 0.08); f.position.set(i * 0.5 + (j % 2) * 0.25 - 0.12, 3.25 - j * 0.62, -1.68 + Math.abs(i) * 0.06); f.rotation.x = 0.22; body.add(f); }
  // ------------------------------------------------------------------ NECK + HEAD
  const neck = N.Neck = node('Neck', 0, 4.15, -0.25, body);
  at(rb(2.4, 1.6, 2.4, MAT.red, 0.75), 0, 0.35, 0.0, neck).name = 'Neck_m';
  const head = N.Head = node('Head', 0, 0.85, -0.1, neck);
  at(rb(2.55, 2.35, 2.75, MAT.red, 0.9), 0, 0.95, -0.15, head).name = 'Head_m';
  for (const sx of [-1, 1]) {    // crown + nape feather tufts (layered)
    const c = rb(0.9, 0.42, 1.1, MAT.redS, 0.18); c.position.set(sx * 0.45, 2.12, 0.15); c.rotation.set(-0.25, 0, sx * 0.12); head.add(c); }
  at(rb(1.0, 0.5, 1.4, MAT.redS, 0.2), 0, 2.2, -0.35, head).rotation.x = -0.15;
  // the white face patch (both sides + the band round the beak root) with its rows of tiny dark feathers
  for (const sx of [-1, 1]) { const p = rb(0.1, 1.45, 1.55, MAT.face, 0.05); p.position.set(sx * 1.26, 0.78, -0.82); head.add(p); }
  at(rb(2.0, 1.3, 0.14, MAT.face, 0.06), 0, 0.72, -1.5, head);
  // eyes: black block + cream iris ring + glint; LidL/LidR slide down (eye narrow)
  N.lids = {}; N.lid0 = 1.72;
  for (const [sx, k] of [[-1, 'L'], [1, 'R']]) {
    at(rb(0.08, 0.7, 0.7, MAT.iris, 0.05), sx * 1.32, 1.06, -0.72, head);
    at(rb(0.1, 0.5, 0.5, MAT.eye, 0.06), sx * 1.36, 1.06, -0.72, head).name = 'Eye' + k;
    at(rb(0.05, 0.13, 0.13, MAT.glint, 0.02), sx * 1.42, 1.17, -0.82, head);
    const lid = node('Lid' + k, sx * 1.33, N.lid0, -0.72, head); at(rb(0.16, 0.62, 0.86, MAT.red, 0.07), 0, 0, 0, lid); N.lids[k] = lid; }
  // BEAK: a hooked upper mandible (8 tapering blocks round an arc) + a scoop lower mandible (Jaw) with a tongue
  const beakU = N.BeakU = node('BeakU', 0, 0.62, -1.45, head);
  { const O = v3(0, -0.12, -0.18), R = 0.88, n = 8;
    for (let k = 0; k < n; k++) { const a0 = k / n, a1 = (k + 1) / n, th0 = a0 * 2.65, th1 = a1 * 2.65, th = (th0 + th1) / 2;
      const c = O.clone().add(v3(0, Math.cos(th) * R, -Math.sin(th) * R)), len = R * (th1 - th0) * 1.25, u = (a0 + a1) / 2;
      const w = 1.3 - 1.08 * u, d = 0.95 - 0.78 * u;
      const s = rb(w, len, d, k < 2 ? MAT.beakL : MAT.beak, Math.min(0.12, w * 0.3)); s.position.copy(c).add(v3(0, -Math.cos(th) * d * 0.35, Math.sin(th) * d * 0.35));
      s.rotation.x = -th; beakU.add(s); } }
  const jaw = N.Jaw = node('Jaw', 0, 0.22, -1.38, head);
  at(rb(1.1, 0.52, 1.05, MAT.beakL, 0.2), 0, -0.24, -0.42, jaw).name = 'Jaw_m';
  at(rb(0.7, 0.3, 0.7, MAT.tongue, 0.14), 0, 0.02, -0.42, jaw).name = 'Tongue';
  at(rb(1.6, 0.9, 0.5, MAT.mouth, 0.2), 0, 0.15, 0.05, jaw);   // the dark mouth corner (seen when the beak opens)
  // ------------------------------------------------------------------ WINGS (right built along +x; the left wrapper mirrors x)
  const wing = (k, sx) => { const w = node('Wing' + k, sx * 1.6, 3.45, 0.15, body); w.scale.x = sx; w.rotation.x = PI / 2;   // wing-local: x out (span), z = body -y (toward the tail: the feathers trail), y = body +z (the back: up in flight)
    // arm 2.6 + forearm 3.5 + hand 2.6 + primaries up to 4.6: one wing reaches ~12.5 m (x 0.86 = 10.8) from the shoulder
    const arm = node('Arm', 0, 0, 0, w), fore = node('Fore', 2.6, 0, 0, arm), hand = node('Hand', 3.5, 0, 0, fore);
    at(rb(2.9, 0.55, 2.2, MAT.green, 0.22), 1.3, 0, 0.6, arm);
    at(rb(2.9, 0.6, 0.8, MAT.red, 0.24), 1.3, 0.06, -0.32, arm);                     // the red shoulder band (lesser coverts)
    at(rb(3.7, 0.46, 2.1, MAT.green, 0.2), 1.75, 0, 0.75, fore);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const f = rb(0.6, 0.15, 0.8, MAT.green, 0.06); f.position.set(0.35 + i * 0.5 + r * 0.25, 0.26, 0.35 + r * 0.6); f.rotation.x = -0.1; fore.add(f); }   // covert rows
    const sec = [];
    for (let i = 0; i < 10; i++) { const L = 3.0 + 0.15 * Math.sin(i), f = new THREE.Group(); f.position.set(0.2 + i * 0.36, -0.05, 1.55); fore.add(f);
      at(rb(0.44, 0.13, L * 0.72, MAT.greenD, 0.06), 0, 0, L * 0.36, f); at(rb(0.42, 0.14, L * 0.34, MAT.blue, 0.07), 0, -0.005, L * 0.84, f); f.rotation.y = -0.03 * i; sec.push(f); }
    at(rb(2.7, 0.4, 1.5, MAT.green, 0.16), 1.2, 0, 0.45, hand);
    const pri = [];
    for (let i = 0; i < 9; i++) { const L = 3.2 + 0.18 * i, f = new THREE.Group(); f.position.set(0.3 + i * 0.27, -0.04, 0.65 - i * 0.06); hand.add(f);
      at(rb(0.46, 0.12, L * 0.6, MAT.greenD, 0.06), 0, 0, L * 0.3, f); at(rb(0.44, 0.13, L * 0.42, MAT.blueD, 0.07), 0, -0.004, L * 0.79, f);
      const tip = rb(0.3, 0.12, 0.4, MAT.blueD, 0.06); tip.position.set(0, -0.004, L * 1.01); f.add(tip); pri.push(f); }
    return { w, arm, fore, hand, sec, pri }; };
  N.WingL = wing('L', -1); N.WingR = wing('R', 1);
  // ------------------------------------------------------------------ TAIL (long narrow yellow blocks, the long middle pair, tapered)
  const tail = N.Tail = node('Tail', 0, 0.35, 1.5, body);
  at(rb(2.2, 0.6, 1.6, MAT.yellow, 0.25), 0, 0, 0.5, tail);
  at(rb(1.8, 0.5, 1.2, MAT.redS, 0.2), 0, 0.22, 0.2, tail);                               // red upper coverts over the tail root
  tail.userData.f = [];
  for (let i = 0; i < 6; i++) { const o = i - 2.5, L = 6.6 - Math.abs(o) * 0.75, f = new THREE.Group(); f.position.set(o * 0.26, -Math.abs(o) * 0.05, 0.8); tail.add(f);   // overlapping, the outer ones under
    at(rb(0.66, 0.15, L * 0.8, MAT.yellow, 0.07), 0, 0, L * 0.4, f);
    at(rb(0.36, 0.14, L * 0.16, MAT.yellowS, 0.06), 0, 0, L * 0.86, f);                  // the tapered tip
    at(rb(0.2, 0.13, 0.3, MAT.yellowS, 0.05), 0, 0, L * 0.97, f);
    f.userData.o = o; tail.userData.f.push(f); }
  // ------------------------------------------------------------------ LEGS + FEET (four thick grey toes, dark talons)
  const leg = (k, sx) => { const w = node('Leg' + k, sx * 0.88, 0.45, -0.15, body); w.scale.x = sx;
    const hip = node('Hip', 0, 0, 0, w); at(rb(1.25, 1.35, 1.35, MAT.red, 0.5), 0, -0.25, 0, hip);
    const tar = node('Tarsus', 0, -0.85, 0, hip);
    for (let i = 0; i < 4; i++) at(rb(0.64 - i * 0.03, 0.3, 0.64 - i * 0.03, MAT.skin, 0.1), 0, -0.15 - i * 0.29, 0, tar);
    const foot = node('Foot', 0, -1.25, 0, tar); at(rb(0.9, 0.42, 0.9, MAT.skin, 0.16), 0, -0.12, 0, foot);
    const toes = [];
    for (const [nm, x, z, yaw] of [['Toe1', -0.22, 0.28, PI - 0.25], ['Toe4', 0.24, 0.28, PI + 0.3], ['Toe2', -0.2, -0.3, 0.18], ['Toe3', 0.2, -0.3, -0.12]]) {
      const a = node(nm, x, -0.18, z, foot); a.rotation.set(0, yaw, 0, 'YXZ');   // built along local -z (yaw 0 = forward)
      at(rb(0.4, 0.38, 0.8, MAT.skin, 0.13), 0, 0, -0.38, a);
      const b = node('b', 0, 0, -0.78, a); at(rb(0.36, 0.33, 0.66, MAT.skin, 0.12), 0, 0, -0.3, b);
      const c = node('Claw', 0, -0.02, -0.62, b);
      let q = c; for (let s = 0; s < 3; s++) { const seg = rb(0.28 - s * 0.07, 0.27 - s * 0.07, 0.3, MAT.claw, 0.06); seg.position.set(0, 0, -0.13); q.add(seg);
        const nx = node('c' + s, 0, 0, -0.25, q); nx.rotation.x = -0.42; q = nx; }
      a.userData.tip = q; toes.push({ nm, a, b, c, yaw }); }
    foot.userData.toes = toes;
    return { w, hip, tar, foot, toes }; };
  N.LegL = leg('L', -1); N.LegR = leg('R', 1);

  // ------------------------------------------------------------------ POSE (pure)
  const lerp = (a, b, u) => a + (b - a) * u;
  // o: p (world v3 of Root), ry, pitch (body lean, + = nose down; perched rest 0.32), roll, neck [pitch, yaw], head [pitch, yaw, roll],
  //    beak 0..1 (open), eye { L, R } narrow 0..1, wing 0..1 spread (or wings { L, R }), flap (rad, + = up), sweep (forward sweep of
  //    the spread wing, rad), tail { pitch, fan 0..1 }, legs { L|R: { pitch (+ = forward), out, curl 0..1, open 0..1 } }.
  const P = {
    root, N, MAT,
    reset() { root.position.set(0, -500, 0); root.rotation.set(0, 0, 0); root.visible = true; P.pose({ p: v3(0, -500, 0) }); },
    pose(o = {}) {
      root.position.copy(o.p || root.position); root.rotation.set(0, o.ry ?? 0, 0); root.scale.setScalar(S);
      body.position.set(0, 2.1 + (o.lift ?? 0), 0.1);
      body.rotation.set(-(o.pitch ?? 0.32), 0, o.roll ?? 0, 'YXZ');
      const nk = o.neck || [0, 0]; neck.rotation.set(-(nk[0] ?? 0), nk[1] ?? 0, 0, 'YXZ');
      const hd = o.head || [0, 0, 0]; head.rotation.set(-(hd[0] ?? 0), hd[1] ?? 0, hd[2] ?? 0, 'YXZ');
      const bk = Math.max(0, Math.min(1, o.beak ?? 0)); beakU.rotation.x = 0.22 * bk; jaw.rotation.x = 0.85 * bk;
      const ey = o.eye || {}; for (const k of ['L', 'R']) N.lids[k].position.y = N.lid0 - 0.42 * Math.max(0, Math.min(1, ey[k] ?? 0));
      const ws = o.wings || { L: o.wing ?? 0, R: o.wing ?? 0 };
      for (const k of ['L', 'R']) { const W = N['Wing' + k], s = Math.max(0, Math.min(1, ws[k] ?? 0)), f = o.flap ?? 0, sw = o.sweep ?? 0;
        // folded (s 0): the wing folds IN ITS OWN PLANE (arm back to the tail, forearm forward, hand back) and is twisted flat against
        // the flank; every feather swings to point at the tail. Spread (s 1): straight out, feathers trailing; flap raises it (+),
        // sweep swings it forward (+).
        const F1 = 0.88 * PI, F2 = -0.88 * PI;
        W.arm.rotation.set(lerp(-PI / 2, 0, s), lerp(-PI / 2, sw, s), lerp(0, f, s), 'YXZ');
        W.fore.rotation.set(0, lerp(F1, -sw * 0.3, s), lerp(0, -f * 0.2, s));
        W.hand.rotation.set(0, lerp(F2, 0.1, s), lerp(0, -f * 0.35, s));
        W.sec.forEach((sf, i) => { sf.rotation.y = lerp(PI / 2 - F1 - 0.02 * i, -0.03 * i, s); });
        W.pri.forEach((pf, i) => { pf.rotation.y = lerp(PI / 2 - 0.03 * i, 0.1 + 0.15 * i, s); }); }   // spread: the primaries fan OUT (the outer one nearly along the span)
      const tl = o.tail || {}; tail.rotation.set(tl.pitch ?? 1.25, 0, 0);   // pitch PI/2 = the tail continues the body axis; 1.25 hangs down-back (perched)
      for (const f of tail.userData.f) f.rotation.y = f.userData.o * 0.035 * (tl.fan ?? 0.3);
      const lg = o.legs || {};
      for (const k of ['L', 'R']) { const L = N['Leg' + k], q = lg[k] || {}, c = Math.max(0, Math.min(1, q.curl ?? 0)), op = Math.max(0, Math.min(1, q.open ?? 0));
        L.hip.rotation.set(q.pitch ?? 0.32, 0, q.out ?? 0);   // out (+) swings the leg away from the body midline (both sides, mirrored)
        L.tar.rotation.set(q.bend ?? 0, 0, 0);
        L.foot.rotation.set(-(q.pitch ?? 0.32) - (q.bend ?? 0) + (q.foot ?? 0), 0, 0);   // the foot stays level unless told
        for (const T of L.toes) { const back = /1|4/.test(T.nm);
          // curl bends the toe DOWN round what it holds (- x on a toe built along -z); open lifts + splays it (talons ready)
          T.a.rotation.set(-lerp(0.0, 0.85, c) + op * 0.5, T.yaw + op * (T.nm === 'Toe2' ? 0.25 : T.nm === 'Toe3' ? -0.25 : back ? (T.nm === 'Toe1' ? 0.2 : -0.2) : 0), 0, 'YXZ');
          T.b.rotation.x = -lerp(0.05, 1.05, c) + op * 0.15; T.c.rotation.x = -lerp(0.1, 0.55, c); } }
      root.updateMatrixWorld(true);
    },
    // world points the acts need
    beakTip() { return beakU.children[beakU.children.length - 1].getWorldPosition(v3()); },
    headC() { return head.children[0].getWorldPosition(v3()); },
    foot(k) { return N['Leg' + k].foot.getWorldPosition(v3()); },
    clawTips(k) { return N['Leg' + k].toes.map(T => T.a.userData.tip.getWorldPosition(v3())); },
    // the toe segments as capsules (centre line samples + half thickness) for clearance probes against the cast
    toeSamples(k) { const out = []; for (const T of N['Leg' + k].toes) for (const seg of [T.a, T.b]) { const m = seg.children[0]; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, th = (bb.max.x - bb.min.x) / 2, len = bb.max.z - bb.min.z;
      for (let j = 0; j <= 4; j++) out.push({ p: m.localToWorld(v3(0, 0, len / 2 - len * j / 4)), r: th * S, nm: T.nm }); } return out; },
    box() { return new THREE.Box3().setFromObject(root); },
  };
  P.reset();
  SET.PAR23 = P;
  return P;
}

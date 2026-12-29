// s24 "Get To The Bank" - THE RAM, design BLOCK-OUT rig (web/story/m24/ram24.js). docs/ASSETS.md 4.
// A blocky giant bighorn ram, BIGGER THAN A BUS (t19_bus 12.2 m x 3.1 m): nose-to-rump ~14.5 m, shoulder ~6.3 m, head top with the
// horns ~9.0 m standing tall, body 5.2 m wide (Daniel 2.24 m reaches its knee). OFF-WHITE WOOL of chunky rounded blocks (no fur
// sim) with a curl texture, GREY legs, BOULDER-SIZED black cloven HOOVES, a long GREY face (muzzle, dark nose pad + nostrils, a
// jaw that opens for the bleat / yawn), YELLOW eyes with HORIZONTAL black pupils (lids for blinks / calm / sleep), floppy ears,
// two huge CURLED, RIDGED BROWN HORNS (a tapered tube with 16 ridges round the curl, curling up-back-down-forward round the ear).
// The models part may replace the meshes by a bpy GLB (src/models/t24_ram.py -> assets/t24_ram.glb) KEEPING THIS NODE CONTRACT:
//   Root (ground point between the four hooves, y 0) > Body (pivot at bodyY 5.0) > Neck > Head > Jaw, EyeL/EyeR (> Pupil, Lid),
//   EarL/EarR, HornL/HornR;  Body > LegFL/LegFR/LegBL/LegBR (hip) > Knee > Hoof;  Body > Tail.
// Facing: rest = facing -z (like the cast; ry PI = charging SOUTH down Main Street), its RIGHT side is +x.
// pose(o) is a PURE function of its argument (acts key every motion on words: W(line, 'word')); nothing here reads time.
//   o = { p (world v3: ground point), ry, bodyY (5.0), lift (m), pitch (+ = nose down), roll, neck [pitch (+ down), yaw],
//         head [pitch (+ down), yaw, roll], jaw 0..1, lid { L, R } 0 open .. 1 shut, look [x, y] pupils (-1..1), ear 0..1 (pinned
//         back), legs { FL|FR|BL|BR: { hip (+ = swing forward), knee (+ = bend back), hoof } }, tail (rad) }
//   motions (return pose objects; mix with RAM.mix): RAM.stand(o), RAM.gallop(ph, o) (rotary gallop, ph in cycles), RAM.walk(ph, o),
//   RAM.HEADLOW (the charge: neck + head down, horns forward, pupils up at the door), RAM.butt(u) (the strike: head driven in),
//   RAM.yawn(u), RAM.lie(u), RAM.sniff(u), RAM.bleat(u) (jaw wide, head up).   Measures: box(), headC(), noseTip(), hornTips(),
//   hoofP(k), foreheadC().
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const RAM24 = { bodyY: 5.75, length: 14.5, shoulder: 6.3, width: 5.2 };

export function ram24(E) {
  const { THREE, v3, PI, world } = E;
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  // wool: tight curls (rings of short arcs) over soft light / shade blotches
  const woolTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#ece4d2'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,250,0.25)' : 'rgba(150,130,100,0.10)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 30, 14 + rnd() * 22, rnd() * 3, 0, 2 * PI); g.fill(); }
    for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) { const x = i * 24 + (j % 2) * 12 + (rnd() - 0.5) * 6, y = j * 24 + (rnd() - 0.5) * 6;
      g.strokeStyle = 'rgba(120,100,76,0.45)'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, 7 + rnd() * 3, rnd() * 2, rnd() * 2 + 4.2); g.stroke();
      g.strokeStyle = 'rgba(255,255,250,0.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x - 1.5, y - 1.5, 4 + rnd() * 2, rnd() * 2 + 3, rnd() * 2 + 6); g.stroke(); } });
  const faceTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#8f8b86'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.strokeStyle = k % 2 ? 'rgba(60,56,52,0.22)' : 'rgba(210,205,198,0.18)'; g.lineWidth = 1; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 6); g.stroke(); } });
  const legTex = ctex(128, 256, (g, w, h) => { g.fillStyle = '#7e7a74'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.strokeStyle = k % 2 ? 'rgba(50,46,42,0.25)' : 'rgba(200,196,190,0.15)'; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y + 7); g.stroke(); } });
  const tx = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const MAT = { wool: M(0xffffff, { map: tx(woolTex, 1, 1), roughness: 1 }), woolB: M(0xf2ece0, { map: tx(woolTex, 2, 2), roughness: 1 }), face: M(0xffffff, { map: tx(faceTex, 1, 1) }),
    leg: M(0xffffff, { map: tx(legTex, 1, 1) }), legD: M(0x6a6660, { map: tx(legTex, 1, 1) }), hoof: M(0x1e1c1c, { roughness: 0.35, metalness: 0.1 }), nose: M(0x4a3e3c, { roughness: 0.45 }),
    dark: M(0x121010, { roughness: 0.5 }), eye: M(0xf2c018, { roughness: 0.25, emissive: 0x3a2800, emissiveIntensity: 0.25 }), pupil: M(0x0a0808, { roughness: 0.2 }), glint: M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }),
    ear: M(0x8a8682, { map: tx(faceTex, 1, 1) }), earIn: M(0xc89a92), horn: M(0xffffff, { vertexColors: true, roughness: 0.55 }), tongue: M(0xc8646e), teeth: M(0xf0e8d4) };
  const rb = (w, h, d, m, r = 0.12, seg = 2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); o.castShadow = true; o.receiveShadow = true; return o; };
  const G = (name, parent, p) => { const g = new THREE.Group(); g.name = name; if (p) g.position.copy(p); parent.add(g); return g; };

  const root = new THREE.Group(); root.name = 'Ram24'; root.userData.qaProp = true; world.add(root);
  const N = {}; N.Root = root;
  const body = N.Body = G('Body', root, v3(0, RAM24.bodyY, 0));
  // ---- the body: a core + chunky wool blocks on an ellipsoid shell (denser bib at the chest, a round rump)
  const core = rb(4.4, 3.4, 9.6, MAT.wool, 0.8, 4); body.add(core);
  const A = [2.4, 1.85, 4.95];
  for (let j = 0; j < 10; j++) for (let i = 0; i < 20; i++) { const th = (j + 0.5) / 10 * PI, ph = (i + (j % 2) * 0.5) / 20 * 2 * PI;
    const n = v3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); if (n.y < -0.72) continue;
    const p = v3(n.x * A[0], n.y * A[1], n.z * A[2]); const s = 0.95 + rnd() * 0.4, c = rb(s * 1.2, s * 0.7, s * 1.15, rnd() > 0.5 ? MAT.wool : MAT.woolB, 0.3, 3);
    c.position.copy(p); c.lookAt(p.clone().add(v3(n.x / A[0], n.y / A[1], n.z / A[2]).normalize())); c.rotateZ((rnd() - 0.5) * 0.5); body.add(c); }
  for (let k = 0; k < 14; k++) { const a = -0.9 + k / 13 * 1.8, c = rb(1.5, 1.2, 1.3, MAT.wool, 0.35, 3); c.position.set(Math.sin(a) * 2.0, -0.6 + Math.cos(a * 2) * 0.7 - (k % 2) * 0.5, -4.75 - 0.2 * Math.cos(a)); c.rotation.set(rnd() * 0.5, a, rnd()); body.add(c); }
  // ---- tail
  const tail = N.Tail = G('Tail', body, v3(0, 1.1, 4.9)); { const t = rb(1.1, 1.3, 0.9, MAT.wool, 0.35, 3); t.position.set(0, -0.5, 0.35); tail.add(t); }
  // ---- legs: hip > Knee > Hoof (cloven: two black blocks + dewclaws); woolly 'pants' on top
  // a tapered rounded block: length len along -z (back w0 x h0 -> front w1 x h1), the front end dropped by `drop`, the top
  // arched by `arch` (the ram's Roman nose); used for the face, the legs
  const taper = (len, w0, h0, w1, h1, m, o = {}) => { const g = new RoundedBoxGeometry(1, 1, 1, 3, o.r ?? 0.22), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = 0.5 - z;
      const w = w0 + (w1 - w0) * t, h = h0 + (h1 - h0) * t; P.setXYZ(i, x * w, y * h - (o.drop || 0) * Math.pow(t, 1.6) + (y > 0 ? (o.arch || 0) * Math.sin(PI * t) * (0.5 + y) : 0), -t * len); }
    g.computeVertexNormals(); const ms = new THREE.Mesh(g, m); ms.castShadow = ms.receiveShadow = true; return ms; };
  // ---- legs: hip > Knee > Hoof (cloven: two black blocks + dewclaws); woolly 'pants' on top, muscled upper leg tapering down
  const LEGS = { FR: v3(1.55, -1.35, -3.35), FL: v3(-1.55, -1.35, -3.35), BR: v3(1.55, -1.35, 3.45), BL: v3(-1.55, -1.35, 3.45) };
  N.legs = {};
  for (const [k, hp] of Object.entries(LEGS)) { const back = k[0] === 'B', hip = G('Leg' + k, body, hp);
    for (let q = 0; q < 3; q++) { const pc = rb(1.35, 0.9, 1.45, q % 2 ? MAT.wool : MAT.woolB, 0.35, 3); pc.position.set((q - 1) * 0.25, -0.2 - q * 0.42, (back ? 0.15 : 0) + (q % 2) * 0.12); pc.rotation.y = q * 0.5; hip.add(pc); }
    const up = taper(2.5, 1.15, 1.25, 0.82, 0.88, MAT.leg, { r: 0.3 }); up.rotation.x = -PI / 2; up.position.set(0, 0.0, back ? 0.08 : 0); hip.add(up);
    const knee = G('Knee', hip, v3(0, -2.4, 0)); const kc = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), MAT.leg); kc.scale.set(0.95, 0.8, 1.0); kc.castShadow = true; knee.add(kc);
    const lo = taper(1.55, 0.8, 0.86, 0.66, 0.7, MAT.leg, { r: 0.25 }); lo.rotation.x = -PI / 2; knee.add(lo);
    const hoof = G('Hoof', knee, v3(0, -1.52, 0));
    for (const s of [-1, 1]) { const h = taper(1.3, 0.62, 0.62, 0.5, 0.42, MAT.hoof, { r: 0.18, drop: 0.08 }); h.position.set(s * 0.34, -0.15, 0.48); h.rotation.y = s * 0.07; hoof.add(h); }
    const fet = rb(0.9, 0.34, 0.9, MAT.legD, 0.15); fet.position.set(0, 0.16, 0.05); hoof.add(fet);
    for (const s of [-1, 1]) { const dc = rb(0.2, 0.18, 0.22, MAT.hoof, 0.06); dc.position.set(s * 0.25, 0.1, 0.52); hoof.add(dc); }
    N.legs[k] = { hip, knee, hoof }; }
  // ---- neck (wool-covered: a mane of blocks) + head
  const neck = N.Neck = G('Neck', body, v3(0, 0.9, -4.5));
  { const n1 = rb(2.3, 2.6, 2.6, MAT.wool, 0.7, 3); n1.position.set(0, 0.85, -0.9); n1.rotation.x = -0.5; neck.add(n1);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI, c = rb(1.15, 0.85, 1.15, k % 2 ? MAT.woolB : MAT.wool, 0.3, 3); c.position.set(Math.cos(a) * 1.05, 0.9 + Math.sin(a) * 1.15, -0.75 - Math.sin(a) * 0.45); c.rotation.set(0.3, a, 0.2); neck.add(c); } }
  const head = N.Head = G('Head', neck, v3(0, 2.05, -1.85));
  { // the cranium (broad, flat-topped: the horn bosses sit on it), the long face with a Roman-nose arch, cheeks, a dark nose pad
    const cran = rb(2.1, 1.8, 2.0, MAT.face, 0.55, 3); cran.position.set(0, 0.3, -0.05); head.add(cran);
    const face = taper(2.75, 1.85, 1.75, 1.12, 1.0, MAT.face, { r: 0.32, drop: 0.55, arch: 0.18 }); face.position.set(0, 0.05, -0.55); head.add(face);
    for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), MAT.face); ch.scale.set(0.55, 0.85, 1.0); ch.position.set(s * 0.72, -0.35, -1.05); ch.castShadow = true; head.add(ch); }
    const pad = rb(1.08, 0.62, 0.3, MAT.nose, 0.16, 3); pad.position.set(0, -0.6, -3.28); pad.rotation.x = 0.35; head.add(pad); N.Nose = pad;
    for (const s of [-1, 1]) { const nn = rb(0.3, 0.1, 0.12, MAT.dark, 0.04); nn.position.set(s * 0.26, -0.55, -3.44); nn.rotation.set(0.35, 0, s * 0.45); head.add(nn); }
    const lip = rb(0.06, 0.32, 0.06, MAT.dark, 0.02); lip.position.set(0, -0.92, -3.32); head.add(lip);
    // forehead: short hair blocks between the horn bosses
    for (let k = 0; k < 4; k++) { const c = rb(0.7, 0.35, 0.7, MAT.ear, 0.15, 3); c.position.set(-0.45 + k * 0.3, 1.18, -0.05 + (k % 2) * 0.3); c.rotation.set(0.1, k * 0.4, 0); head.add(c); }
    // jaw (opens for the bleat-roar / yawn): lower lip, teeth row, tongue; the dark mouth inside
    const jaw = N.Jaw = G('Jaw', head, v3(0, -0.85, -0.9)); const lj = taper(2.3, 1.2, 0.5, 0.85, 0.36, MAT.face, { r: 0.16 }); lj.position.set(0, -0.18, 0); jaw.add(lj);
    const tth = rb(0.75, 0.12, 0.22, MAT.teeth, 0.04); tth.position.set(0, 0.06, -2.1); jaw.add(tth); const tg = rb(0.6, 0.12, 1.3, MAT.tongue, 0.06); tg.position.set(0, 0.02, -1.2); jaw.add(tg);
    const mouthIn = rb(0.9, 0.3, 1.9, MAT.dark, 0.1); mouthIn.position.set(0, -0.75, -2.0); head.add(mouthIn);
    // eyes (on the sides, a little forward): yellow ball, a HORIZONTAL pupil bar, a thin dark rim, a glint, a lid shell
    // (lid 0 open .. 1 shut) and a heavy BROW block over each eye (the stern look)
    N.eyes = {};
    for (const [k, s] of [['R', 1], ['L', -1]]) { const eg = G('Eye' + k, head, v3(s * 0.98, 0.42, -0.72)); eg.rotation.y = -s * (PI / 2 - 0.7);
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 12), MAT.legD); sock.scale.set(1, 0.85, 0.45); sock.position.z = 0.06; eg.add(sock);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16), MAT.eye); ball.scale.set(1, 0.86, 0.55); eg.add(ball);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 6, 28), MAT.dark); rim.scale.set(1, 0.86, 1); rim.position.z = -0.06; eg.add(rim);
      const pg = G('Pupil', eg, v3(0, 0, -0.19)); const pu = rb(0.44, 0.13, 0.05, MAT.pupil, 0.05); pg.add(pu);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), MAT.glint); gl.position.set(0.12, 0.11, -0.2); eg.add(gl);
      const lidP = G('Lid', eg, v3(0, 0, 0.02)); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 10, 0, 2 * PI, 0, PI / 2), MAT.face); lid.scale.set(1.02, 0.92, 0.62); lid.rotation.x = -PI / 2; lidP.add(lid);
      const brow = rb(0.95, 0.3, 0.55, MAT.face, 0.13); brow.position.set(0, 0.4, -0.12); brow.rotation.z = s * 0.12; eg.add(brow);
      N.eyes[k] = { eg, pg, lidP, gl }; }
    // ears: small leaf shapes out to the side, under the horn base, inside the curl
    N.ears = {};
    for (const [k, s] of [['R', 1], ['L', -1]]) { const ep = G('Ear' + k, head, v3(s * 1.0, 0.45, 0.55)); const e = taper(0.95, 0.42, 0.18, 0.2, 0.12, MAT.ear, { r: 0.08 }); e.rotation.y = -s * PI / 2; ep.add(e);
      const ei = rb(0.55, 0.04, 0.22, MAT.earIn, 0.02); ei.position.set(s * 0.45, 0.08, 0); ep.add(ei); ep.rotation.z = -s * 0.35; N.ears[k] = ep; }
    // HORNS (huge curls from the top of the cranium, round the ear, the tips forward beside the cheek)
    N.horns = {}; for (const [k, s] of [['R', 1], ['L', -1]]) { const hg = G('Horn' + k, head, v3(s * 0.62, 1.05, 0.0)); hg.add(hornMesh(s)); N.horns[k] = hg; }
  }
  function hornMesh(side) {
    const NS = 140, NR = 20, R0 = 1.42, A = 1.58 * PI, U = v3(0, 1, 0), V = v3(0, 0, 1), X = v3(side, 0, 0), C = v3(0, -R0, 0.32);
    const pt = s => { const a = s * A, R = R0 * (1 - 0.3 * s); return C.clone().addScaledVector(U, R * Math.cos(a)).addScaledVector(V, R * Math.sin(a)).addScaledVector(X, 0.45 + 1.05 * Math.pow(s, 0.65)); };
    const rad = s => 0.72 * (1 - 0.76 * Math.pow(s, 1.05)) * (1 + 0.055 * Math.sin(s * 2 * PI * 18) * (1 - 0.6 * s));
    const P = [], T = []; for (let i = 0; i <= NS; i++) P.push(pt(i / NS)); for (let i = 0; i <= NS; i++) T.push(P[Math.min(NS, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
    let nrm = v3(side, 0, 0).cross(T[0]).normalize(); if (nrm.lengthSq() < 0.1) nrm = v3(0, 1, 0);
    const pos = [], col = [], idx = []; const cA = new THREE.Color(0x8a6646), cB = new THREE.Color(0x5a3e28), cT = new THREE.Color(0xc4a27a), c = new THREE.Color();
    for (let i = 0; i <= NS; i++) { if (i) { const t0 = T[i - 1], t1 = T[i], ax = t0.clone().cross(t1); const ang = Math.asin(Math.min(1, ax.length())); if (ax.lengthSq() > 1e-10) nrm.applyAxisAngle(ax.normalize(), ang); }
      const b = T[i].clone().cross(nrm).normalize(), s = i / NS, r = rad(s), ridge = 0.5 + 0.5 * Math.sin(s * 2 * PI * 18);
      for (let j = 0; j <= NR; j++) { const a = j / NR * 2 * PI, d = nrm.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); const q = P[i].clone().addScaledVector(d, r); pos.push(q.x, q.y, q.z);
        c.copy(cA).lerp(cB, (1 - ridge) * 0.6).lerp(cT, Math.max(0, (s - 0.75) / 0.25) * 0.7); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b2 = a + NR + 1; idx.push(a, b2, a + 1, b2, b2 + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, MAT.horn); m.castShadow = m.receiveShadow = true; m.name = 'HornCurl';
    const tip = new THREE.Mesh(new THREE.SphereGeometry(rad(1) * 1.0, 10, 8), MAT.horn.clone()); tip.material.vertexColors = false; tip.material.color.set(0xc4a27a); tip.position.copy(P[NS]); m.add(tip); m.userData.tip = tip;
    return m; }
  root.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.userData.qaNoSurf = true; } });

  // ================================================================================================ pose
  const REST = { neck: [0.0, 0], head: [0.0, 0, 0] };
  const RAM = { root, N, MAT };
  RAM.reset = () => { root.position.set(0, -500, 0); root.visible = true; };
  RAM.pose = (o = {}) => {
    root.visible = o.visible !== false; if (o.p) root.position.copy(o.p); root.rotation.set(0, o.ry || 0, 0);
    body.position.set(0, (o.bodyY ?? RAM24.bodyY) + (o.lift || 0), 0); body.rotation.set(-(o.pitch || 0), 0, o.roll || 0);
    const nk = o.neck || REST.neck, hd = o.head || REST.head; neck.rotation.set(0.15 - nk[0], nk[1] || 0, 0); head.rotation.set(-0.15 - hd[0], hd[1] || 0, hd[2] || 0);
    N.Jaw.rotation.x = -0.55 * (o.jaw || 0);
    for (const k of ['L', 'R']) { const e = N.eyes[k], lid = (o.lid && o.lid[k]) ?? (o.lidAll || 0); e.lidP.rotation.x = 1.35 - 1.25 * lid;
      const lk = o.look || [0, 0]; e.pg.position.set(lk[0] * 0.08, lk[1] * 0.1, -0.19); e.gl.visible = lid < 0.6; }
    for (const [k, s] of [['R', 1], ['L', -1]]) N.ears[k].rotation.set(0, s * 0.8 * (o.ear || 0), -s * (0.35 - 0.3 * (o.ear || 0)));
    const lg = o.legs || {}; for (const k of ['FL', 'FR', 'BL', 'BR']) { const L = lg[k] || {}, n = N.legs[k]; n.hip.rotation.set(L.hip || 0, 0, L.out || 0); n.knee.rotation.set((k[0] === 'F' ? -1 : 1) * (L.knee || 0), 0, 0); n.hoof.rotation.set(L.hoof || 0, 0, 0); }
    N.Tail.rotation.x = o.tail || 0; root.updateMatrixWorld(true); return RAM; };
  RAM.mix = (a, b, w) => { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k];
      if (y === undefined) r[k] = x; else if (x === undefined) r[k] = y; else if (typeof x === 'number') r[k] = x + (y - x) * w;
      else if (Array.isArray(x)) r[k] = x.map((q, i) => q + ((y[i] ?? q) - q) * w); else if (x && x.isVector3) r[k] = x.clone().lerp(y, w); else if (typeof x === 'object') r[k] = RAM.mix(x, y, w); else r[k] = w < 0.5 ? x : y; }
    return r; };
  RAM.ramp = (t, t0, dur = 0.3) => { const u = Math.min(1, Math.max(0, (t - t0) / Math.max(0.25, dur))); return u * u * (3 - 2 * u); };
  // the charge: head LOWERED, horns forward, the pupils rolled up to the door
  RAM.HEADLOW = { neck: [0.62, 0], head: [0.85, 0, 0], ear: 0.8, look: [0, 1] };
  RAM.gallop = (ph, o = {}) => { const f = k => 2 * PI * (ph + k), sw = o.amp ?? 0.62;
    const leg = (k, off, front) => { const a = f(off); return { hip: sw * Math.sin(a), knee: Math.max(0, 1.1 * Math.sin(a + (front ? 1.2 : -1.2))), hoof: 0.4 * Math.max(0, Math.sin(a + 2)) }; };
    return { pitch: 0.06 * Math.sin(f(0.15)), lift: 0.35 * Math.abs(Math.sin(f(0.1))) - 0.1, legs: { FL: leg('FL', 0.0, 1), FR: leg('FR', 0.12, 1), BL: leg('BL', 0.5, 0), BR: leg('BR', 0.62, 0) }, tail: 0.3 + 0.2 * Math.sin(f(0)) }; };
  RAM.walk = (ph, o = {}) => { const f = k => 2 * PI * (ph + k), sw = o.amp ?? 0.32;
    const leg = (off, front) => { const a = f(off); return { hip: sw * Math.sin(a), knee: Math.max(0, 0.55 * Math.sin(a + (front ? 1.3 : -1.3))) }; };
    return { lift: 0.06 * Math.abs(Math.sin(f(0) * 2)), roll: 0.025 * Math.sin(f(0)), legs: { FL: leg(0, 1), BR: leg(0.25, 0), FR: leg(0.5, 1), BL: leg(0.75, 0) } }; };
  RAM.stand = (o = {}) => ({ neck: [0, 0], head: [0, 0, 0], legs: {}, ...o });
  RAM.butt = u => ({ neck: [0.62 + 0.25 * u, 0], head: [0.85 + 0.25 * u, 0, 0], pitch: 0.08 * u, legs: { BL: { hip: -0.35 * u }, BR: { hip: -0.4 * u }, FL: { hip: 0.25 * u }, FR: { hip: 0.2 * u } } });
  RAM.bleat = u => ({ neck: [-0.35 * u, 0], head: [-0.55 * u, 0, 0], jaw: u, ear: 0.4 * u, lidAll: 0.25 * u });
  RAM.sniff = u => ({ neck: [0.35, 0], head: [0.45 + 0.08 * Math.sin(u * 2 * PI * 3), 0, 0], lidAll: 0.35 });
  RAM.yawn = u => ({ neck: [-0.2 * u, 0], head: [-0.35 * u, 0, 0.08 * u], jaw: u, lidAll: 0.8 * u });
  RAM.lie = u => ({ bodyY: RAM24.bodyY - 2.3 * u, legs: { FL: { hip: 1.3 * u, knee: 2.3 * u }, FR: { hip: 1.3 * u, knee: 2.3 * u }, BL: { hip: -1.25 * u, knee: 2.4 * u }, BR: { hip: -1.25 * u, knee: 2.4 * u } }, lidAll: 0.85 * u });
  // measures
  RAM.box = () => new THREE.Box3().setFromObject(root);
  RAM.headC = () => head.localToWorld(v3(0, 0.2, -0.8));
  RAM.noseTip = () => head.localToWorld(v3(0, -0.6, -3.45));
  RAM.foreheadC = () => head.localToWorld(v3(0, 1.0, -0.6));
  RAM.hornTips = () => ['L', 'R'].map(k => N.horns[k].children[0].userData.tip.getWorldPosition(v3()));
  RAM.hoofP = k => N.legs[k].hoof.localToWorld(v3(0, -0.46, -0.16));
  RAM.reset();
  return RAM;
}

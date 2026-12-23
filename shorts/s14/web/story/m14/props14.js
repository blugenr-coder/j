// s14 "Never Climb the Mountain" - SMALL PROPS (web/story/m14/props14.js). Sets part. Every animated piece is a pure function of
// the time / k it is given (nothing carried between frames).
//   SET.bread(o)            a new loaf Mesh (o: { burnt 0..1, s scale (1 = 0.46 long: a loaf an R6 hand holds), seed }). Golden
//                           brown, a domed top with three scored cuts; burnt = darker crust, black ends. The loaf's origin is the
//                           centre of its BOTTOM, its length along local X. Parent it to a hand (SET.hand) or put it on a surface.
//   SET.steam(p, t, o)      a few steam wisps rising from p for this frame (o: { k 0..1, s size, n }); pooled sprites, hidden by
//                           reset (SET.propsReset). Bread steam: s 0.25; the lava's steam where the river stops: s 3 (erupt14).
//   SET.clock(text)         the bedroom wall clock (MAP.Clock) shows '11:59' | '6:00' | '12:00' (default '11:59'): the hands are
//                           set from the text, a pure function. (a round wall clock, numbers, hour + minute hands)
//   SET.footprints          Mia's tiny footprints: an InstancedMesh of small dark prints along SET.path.at(0 .. 0.09) from the
//                           street past the TURN BACK sign (visible by default; hide it with SET.footprints.visible = false).
//   SET.hotRocks            the flat glowing rocks by the upper path (MAP.HotRocks, line 40) with loaves baking on them
//                           (SET.hotRockLoaves[]).
//   deadTree(E, p, s, seed) a burnt dead tree (black trunk + bare branches) for the burned half.
import { lavaMat } from './lava14.js';

export function props14(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const RESET = ST.propsReset = [];

  // ============================================================================================ BREAD
  // the crust texture: golden brown with a paler flour dusting and the scored cuts' lighter crumb (u along the loaf)
  const crustTex = (burnt) => E.canvasTex(256, 128, (g, w, h) => {
    const base = burnt ? [78, 40, 18] : [168, 92, 34];
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const x = H(k, 1 + burnt * 7) * w, y = H(k, 2 + burnt * 7) * h, l = 0.85 + 0.3 * H(k, 3);
      g.fillStyle = `rgba(${(base[0] * l) | 0},${(base[1] * l) | 0},${(base[2] * l) | 0},0.6)`; g.fillRect(x, y, 2 + 3 * H(k, 4), 2 + 2 * H(k, 5)); }
    // flour dusting (top band)
    for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(255,246,228,${burnt ? 0.06 : 0.16})`; g.fillRect(H(k, 6) * w, h * (0.25 + 0.5 * H(k, 7)), 2, 2); }
    // the three scored cuts (diagonal, paler crumb)
    for (let i = 0; i < 3; i++) { const cx = w * (0.28 + i * 0.22); g.strokeStyle = burnt ? 'rgba(160,110,60,0.8)' : 'rgba(250,214,150,0.95)'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(cx - 16, h * 0.32); g.lineTo(cx + 16, h * 0.68); g.stroke(); }
    // burnt ends: black toward u 0 and u 1
    if (burnt) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(14,8,6,0.96)'); gr.addColorStop(0.2, 'rgba(20,10,6,0.5)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)');
      gr.addColorStop(0.65, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(20,10,6,0.5)'); gr.addColorStop(1, 'rgba(14,8,6,0.96)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const breadM = [M(0xffffff, { map: crustTex(0), roughness: 0.75 }), M(0xffffff, { map: crustTex(1), roughness: 0.8 })];
  breadM[0].name = 'Bread'; breadM[1].name = 'BreadBurnt';
  // a loaf: a sphere squashed to a batard (long X, flat bottom), uv u along X
  const loafGeo = (() => { const g = new THREE.SphereGeometry(1, 28, 16); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const tip = 1 - 0.35 * x * x;                                 // tapered ends
      y = y < 0 ? y * 0.18 : y * (0.9 + 0.1 * (1 - x * x));       // flat bottom, domed top
      p.setXYZ(i, x * 0.23, (y * 0.5 + 0.09) * 0.42 * tip + 0.0, z * 0.13 * tip);
      uv.setXY(i, (x + 1) / 2, (z + 1) / 2); }
    g.computeVertexNormals(); g.computeBoundingBox(); const y0 = g.boundingBox.min.y; g.translate(0, -y0, 0); g.computeBoundingSphere(); return g; })();
  SET.bread = (o = {}) => { const m = new THREE.Mesh(loafGeo, o.burnt ? breadM[1] : breadM[0]); m.name = o.burnt ? 'LoafBurnt' : 'Loaf';
    m.scale.setScalar(o.s ?? 1); m.castShadow = true; m.receiveShadow = true; return m; };
  SET.breadGeo = loafGeo; SET.breadMats = breadM;

  // ============================================================================================ STEAM (pooled sprites)
  const steamT = E.glowTex([[0, 'rgba(255,255,255,0.75)'], [0.45, 'rgba(240,240,244,0.35)'], [1, 'rgba(230,230,236,0)']]);
  const POOL = [];
  for (let i = 0; i < 64; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, transparent: true, depthWrite: false, fog: true }));
    s.visible = false; s.renderOrder = 6; world.add(s); POOL.push(s); }
  let used = 0;
  RESET.push(() => { for (let i = 0; i < used; i++) POOL[i].visible = false; used = 0; });
  SET.steam = (p, t, o = {}) => { const n = o.n ?? 5, s = o.s ?? 0.25, k = o.k ?? 1, seed = o.seed ?? 0;
    for (let i = 0; i < n && used < POOL.length; i++) { const sp = POOL[used++], per = 1.6 + 0.6 * H(i, 91 + seed), u = ((t / per + H(i, 92 + seed)) % 1 + 1) % 1;
      const sw = Math.sin(t * 1.3 + i * 2.1) * s * 0.6;
      sp.position.set(p.x + (H(i, 93 + seed) - 0.5) * s * 1.6 + sw * u, p.y + u * s * 6, p.z + (H(i, 94 + seed) - 0.5) * s * 1.6);
      const sc = s * (0.8 + u * 2.4); sp.scale.set(sc, sc, 1); sp.material.opacity = k * 0.55 * Math.sin(PI * u) * (o.a ?? 1);
      sp.material.color.setHex(o.color ?? 0xffffff); sp.visible = true; } };

  // ============================================================================================ FOOTPRINTS (line 14)
  { const ft = E.canvasTex(64, 128, (g, w, h) => { g.fillStyle = 'rgba(34,26,22,0.85)';
      g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.3, h * 0.3, 0, 0, 2 * PI); g.fill();               // sole + heel
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(w * (0.24 + k * 0.13), h * (0.2 + Math.abs(k - 1.6) * 0.035), w * (k === 0 ? 0.1 : 0.075), 0, 2 * PI); g.fill(); } });
    const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true });
    const fg = new THREE.PlaneGeometry(0.16, 0.3); fg.rotateX(-PI / 2);
    const N = 70, im = new THREE.InstancedMesh(fg, fm, N), mx = new THREE.Matrix4(), q = new THREE.Quaternion();
    // from the street end (6, -52) to the sign, then up the path (u 0 .. 0.09): stride 0.42, alternate feet 0.1 apart
    const pts = []; const a = v3(3.4, 0, -50), b = SET.path.at(0); a.y = 0.04 - 0.03; b.y = SET.path.at(0).y;
    for (let s = 0; s < 1; s += 0.42 / a.distanceTo(b)) { const q = a.clone().lerp(b, s); q.y = s < 0.85 ? 0.01 : q.y; pts.push(q); }
    const L = SET.path.curve.getLength(); for (let s = 0; s < 0.09 * L; s += 0.42) pts.push(SET.path.at(s / L));
    let n = 0; for (let i = 0; i < pts.length - 1 && n < N; i++) { const p = pts[i], d = pts[i + 1].clone().sub(p); d.y = 0; d.normalize();
      const side = (i % 2 ? 1 : -1) * 0.07, sd = v3(d.z, 0, -d.x), ry = Math.atan2(d.x, d.z) + (H(i, 51) - 0.5) * 0.25;
      const x = p.x + sd.x * side, z = p.z + sd.z * side, y = p.y + 0.03;   // (p.y = the path's top - 0.02, or the ground)
      q.setFromAxisAngle(v3(0, 1, 0), ry + PI); mx.compose(v3(x, Math.max(y, 0.04), z), q, v3(i % 2 ? -1 : 1, 1, 1)); im.setMatrixAt(n++, mx); }
    im.count = n; im.name = 'Footprints'; im.frustumCulled = false; world.add(im); SET.footprints = im; }

  // ============================================================================================ HOT ROCKS + BREAD (line 40)
  // a level rock SHELF beside the upper path (its uphill side buried in the slope, its downhill face a short cliff), and on it four
  // flat hot stones (dark crust, glowing cracks) with loaves baking on them
  { const g = new THREE.Group(); g.name = 'HotRocks'; world.add(g); SET.hotRocks = g; SET.hotRockLoaves = [];
    const u0 = 0.9, p0 = SET.path.at(u0), tg = SET.path.curve.getTangentAt(u0), sd = v3(tg.z, 0, -tg.x).normalize();
    const R0 = 3.6; let c = null;
    // clear of every switchback of the path (ribbon half-width 1.6 + the shelf's foot radius 4.8 + a margin)
    const pts = SET.path.curve.getSpacedPoints(400);
    for (const off of [7, 8, 9, 10, -7, -8, -9, -10]) { const q = p0.clone().addScaledVector(sd, off); let dmin = 1e9; for (const pt of pts) dmin = Math.min(dmin, Math.hypot(pt.x - q.x, pt.z - q.z)); if (dmin > 6.9) { c = q; break; } }
    if (!c) c = p0.clone().addScaledVector(sd, 7);
    let hi = -1e9, lo = 1e9; for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; const yy = SET.mtnY(c.x + Math.cos(a) * R0, c.z + Math.sin(a) * R0); hi = Math.max(hi, yy); lo = Math.min(lo, yy); }
    const top = (hi + lo) / 2 + 0.4, depth = top - lo + 1.0; c.y = top; MAP.HotRocks = c.clone();
    const rockM = M(0x3a302c, { roughness: 0.95, flatShading: true });
    { const NS = 14, geo = new THREE.CylinderGeometry(R0, R0 + 1.2, depth, NS, 3); const p = geo.attributes.position;
      // an irregular outline (radius noise per angle, the same at every height so the walls stay closed), the walls bulging out
      // and leaning back as they go down; the top stays level
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = Math.round((a / (2 * PI) + 1) * NS) % NS;
        const rn = 1 + 0.22 * (H(k, 66) - 0.5) + 0.1 * Math.sin(y * 2.1 + k), dn = (depth / 2 - y) / depth;
        p.setXYZ(i, x * rn * (1 + 0.15 * dn * H(k, 67)), y, z * rn * (1 + 0.15 * dn * H(k, 68))); }
      geo.computeVertexNormals(); const sh = new THREE.Mesh(geo, rockM); sh.position.set(c.x, top - depth / 2, c.z); sh.castShadow = sh.receiveShadow = true; g.add(sh);
      // boulders round its foot and on its edge (break the silhouette)
      const bgeo = new THREE.DodecahedronGeometry(1, 0);
      for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI + H(k, 69), r = R0 + 0.3 + 0.6 * H(k, 70), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, s2 = 0.5 + 0.7 * H(k, 71);
        const b = new THREE.Mesh(bgeo, rockM); b.position.set(x, Math.max(SET.mtnY(x, z), k % 3 ? -1e9 : top - 0.2) + s2 * 0.2, z); b.scale.set(s2, s2 * 0.7, s2); b.rotation.set(H(k, 72) * 3, H(k, 73) * 3, 0); b.castShadow = b.receiveShadow = true; g.add(b); } }
    const stoneM = M(0x2a2220, { roughness: 0.95, flatShading: true });
    const hotM = lavaMat(E, { mode: 'world', scale: 1.3, crust: 0.3, heat: 0.9 });   // mostly dark crust, glowing cracks
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, r = 1.75, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, w = 0.85 + 0.2 * H(i, 61);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(w, w * 1.1, 0.3, 9), stoneM); st.position.set(x, top + 0.15, z); st.rotation.y = H(i, 62) * 3; st.castShadow = st.receiveShadow = true; g.add(st);
      const tp = new THREE.Mesh(new THREE.CircleGeometry(w * 0.9, 9), hotM); tp.rotation.set(-PI / 2, 0, H(i, 62) * 3); tp.position.set(x, top + 0.305, z); g.add(tp);
      for (let j = 0; j < 2; j++) { const l = SET.bread({ s: 1.0 }); l.position.set(x + (j - 0.5) * 0.4, top + 0.305, z + (H(i * 5 + j, 63) - 0.5) * 0.2); l.rotation.y = PI / 2 + (H(i * 5 + j, 64) - 0.5) * 0.4; g.add(l); SET.hotRockLoaves.push(l); } }
    const pl = new THREE.PointLight(0xff6a2a, 3, 7, 1.6); pl.position.set(c.x, top + 1.8, c.z); g.add(pl); }

  // ============================================================================================ THE WALL CLOCK (bedroom)
  SET.clockFace = (parent, p, ry, r = 0.36) => {
    const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; parent.add(g);
    const ft = E.canvasTex(256, 256, (c, w) => { c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 2, 0, 2 * PI); c.fill();
      c.fillStyle = '#2a2420'; c.font = 'bold 34px DejaVu Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * PI; c.fillText(String(k), w / 2 + Math.sin(a) * w * 0.38, w / 2 - Math.cos(a) * w * 0.38); }
      for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * PI, r0 = k % 5 ? 0.465 : 0.45; c.fillRect(w / 2 + Math.sin(a) * w * r0 - 1, w / 2 - Math.cos(a) * w * r0 - 1, 3, 3); } });
    const face = new THREE.Mesh(new THREE.CircleGeometry(r, 40), M(0xffffff, { map: ft, roughness: 0.6 })); face.position.z = 0.05; g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 40), M(0x6a4428, { roughness: 0.5 })); rim.position.z = 0.05; g.add(rim);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 40), M(0x6a4428)); back.rotation.x = PI / 2; back.position.z = 0.0; g.add(back);
    const handM = M(0x1a1614, { roughness: 0.5 });
    const hand = (len, w) => { const hg = new THREE.BoxGeometry(w, len, 0.015); hg.translate(0, len / 2 - 0.03, 0); const m = new THREE.Mesh(hg, handM); m.position.z = 0.075; g.add(m); return m; };
    const hh = hand(r * 0.55, 0.05), mh = hand(r * 0.82, 0.032);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10), handM); pin.rotation.x = PI / 2; pin.position.z = 0.09; g.add(pin);
    const set = (text = '11:59') => { const [hS, mS] = text.split(':').map(Number); const mn = mS / 60, hr = ((hS % 12) + mn) / 12;
      mh.rotation.z = -mn * 2 * PI; hh.rotation.z = -hr * 2 * PI; };
    set('11:59'); RESET.push(() => set('11:59'));
    return { g, set };
  };

  // ============================================================================================ DEAD TREE (burned half)
  const deadM = M(0x1b1614, { roughness: 1 });
  SET.deadTree = (p, s = 1, seed = 0) => { const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = H(seed, 71) * 6; world.add(g);
    const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), L = d.length(), geo = new THREE.CylinderGeometry(r1, r0, L, 7); geo.translate(0, L / 2, 0);
      geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); geo.translate(a.x, a.y, a.z); const m = new THREE.Mesh(geo, deadM); m.castShadow = true; g.add(m); };
    const top = v3((H(seed, 72) - 0.5) * 0.6, 4.2, (H(seed, 73) - 0.5) * 0.6); limb(v3(0, -0.2, 0), top, 0.32, 0.1);
    for (let k = 0; k < 6; k++) { const y = 1.6 + k * 0.45, a = k * 2.4 + H(seed, 74 + k) * 1.5, len = 1.4 - k * 0.12, b0 = v3(top.x * y / 4.2, y, top.z * y / 4.2);
      const b1 = b0.clone().add(v3(Math.cos(a) * len, 0.5 + 0.5 * H(seed, 80 + k), Math.sin(a) * len)); limb(b0, b1, 0.1 - k * 0.008, 0.03);
      if (k < 4) limb(b1, b1.clone().add(v3(Math.cos(a + 0.8) * 0.5, 0.45, Math.sin(a + 0.8) * 0.5)), 0.035, 0.015); }
    return g; };
}

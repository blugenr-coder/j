// s15 "Every Raindrop = 1 Year" - THE AGE STAGES + THE AGING EFFECT (web/story/m15/age15.js). Design r1 BLOCKOUT (proof b).
// Pure functions of their arguments; reset() (ST.reset13 hook) puts every character back to its cast size / look each frame, so a
// shot that does not call SET.age15 for a character gets the cast default (Daniel 12, Mia 17).
//
// ONE HEIGHT CURVE FOR BOTH TWINS (body height = feet to the top of the head block, hair not counted; Mom = 2.33):
//   age   1     6     12    17    18    22
//   h     0.95  1.55  1.95  2.22  2.28  2.46        (Daniel 12 = 1.95, Mia 17 = 2.22 = 1.14 x Daniel: #13's big sister)
// so "now we were both twenty-two" = 2.46 = 2.46 EXACTLY ("exactly the same height", line 37), a head over Daniel's 12 and a
// touch over Mom (they are adults now).
//   SET.age15(id, age, o)   id 'dan' | 'mia'; age may be fractional (Daniel's count: 12 + n). Call AFTER S() (it scales the
//                           avatar about its feet). o.hit = seconds since the last step up (0..0.4: the PULSE, a quick 6 % swell
//                           and a cold glow on the whole body; < 0 or undefined = none).
//                           Daniel's adult extras grow with k = (age - 12) / 10: the hoodie SLEEVES ride up (bare forearms), the
//                           HEM rides up (a thin strip of belly, k > 0.55), the SNEAKERS RIP (toes out, k > 0.6), a MUSTACHE (k > 0.8).
//                           His glasses stay (they are on every face). Mia 22 (k from 17 -> 22): height only in r1 (+ the
//                           cast part: an older hair / face plan).
//   SET.shimmer15(p, dt, o) THE DROP-HITS-SKIN SHIMMER at world point p (drawn ON TOP, depthTest off, 0.22 toward the lens), dt = seconds since the hit (draws 0 .. 0.6 s): a bright
//                           core flash, a ring that opens to ~0.9 m and fades, six sparkles flying out. o.s = size (default 1).
//   SET.AGE_H(age)          the curve above.
export function age15(E, ST) {
  const { THREE, v3, PI, SET, CH } = E;
  const KN = [[1, 0.95], [6, 1.55], [12, 1.95], [17, 2.22], [18, 2.28], [22, 2.46], [40, 2.46]];
  const AGE_H = SET.AGE_H = a => { for (let i = 1; i < KN.length; i++) if (a <= KN[i][0]) { const [a0, h0] = KN[i - 1], [a1, h1] = KN[i]; return h0 + (h1 - h0) * Math.max(0, (a - a0) / (a1 - a0)); } return KN[KN.length - 1][1]; };
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const base = {};
  const init = id => { if (base[id]) return base[id]; const ch = CH[id]; const inner = ch.g.children[0];
    const b = base[id] = { ch, inner, s: inner.scale.clone(), sc: ch.sc, h: SET.bodyH(id), mats: [] };
    if (!b.h) throw new Error('age15: no body height for ' + id);
    inner.traverse(n => { if (n.isMesh) (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (m.emissive && !b.mats.includes(m)) b.mats.push(m); }); });
    b.em0 = b.mats.map(m => m.emissive.clone());
    // fx15: the pulse brightens each material in its OWN colour: textured materials (white colour x map) get the map as the
    // emissive map (emissive stays black outside the pulse, so nothing else changes)
    b.mats.forEach((m, i) => { if (m.map && !m.emissiveMap && b.em0[i].r + b.em0[i].g + b.em0[i].b === 0) { m.emissiveMap = m.map; m.needsUpdate = true; } });
    return b; };
  // ---------------------------------------------------------------------------------------------- Daniel's adult extras
  const skinOf = id => { const m = E.AVMETA[CH[id].o.av]; return new THREE.Color().setRGB(...(m && m.skin ? m.skin : [0.9, 0.75, 0.6]), THREE.SRGBColorSpace); };
  const xtra = {};
  const lbox = mesh => { mesh.geometry.computeBoundingBox(); return mesh.geometry.boundingBox.clone(); };
  const buildX = id => { if (xtra[id]) return xtra[id]; const ch = CH[id], X = xtra[id] = { parts: [] };
    const skinM = new THREE.MeshStandardMaterial({ color: skinOf(id), roughness: 0.6 });
    const darkM = new THREE.MeshStandardMaterial({ color: 0x3e2818, roughness: 0.8 });
    const tearM = new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.9 });
    const add = (parentMesh, geo, mat, p, tag) => { const m = new THREE.Mesh(geo, mat); m.position.copy(p); m.castShadow = true; m.name = 'age15_' + tag; m.visible = false; parentMesh.add(m); X.parts.push({ m, tag }); return m; };
    // sleeves: a skin band round the bottom of each arm block (unit height, scaled per frame)
    for (const k of ['ArmL', 'ArmR']) { const am = SET.partMesh(id, k), b = lbox(am), w = b.max.x - b.min.x, d = b.max.z - b.min.z;
      const m = add(am, new THREE.BoxGeometry(w * 1.03, 1, d * 1.03), skinM, v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2), 'sleeve'); m.userData.b = b; }
    // hem: a thin strip of belly round the bottom of the torso (the hoodie rode up)
    { const tm = SET.partMesh(id, 'Torso'), b = lbox(tm), w = b.max.x - b.min.x, d = b.max.z - b.min.z;
      const m = add(tm, new THREE.BoxGeometry(w * 1.012, 1, d * 1.03), skinM, v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2), 'hem'); m.userData.b = b; }
    // sneakers: toes out of the front of each shoe (rotY 0 faces -Z: the front is the leg block's min z) + the torn flap above
    for (const k of ['LegL', 'LegR']) { const lm = SET.partMesh(id, k), b = lbox(lm), w = b.max.x - b.min.x, h = b.max.y - b.min.y;
      add(lm, new THREE.BoxGeometry(w * 0.62, h * 0.075, 0.05), skinM, v3((b.min.x + b.max.x) / 2, b.min.y + h * 0.055, b.min.z - 0.012), 'toe');
      add(lm, new THREE.BoxGeometry(w * 0.7, h * 0.022, 0.06), tearM, v3((b.min.x + b.max.x) / 2, b.min.y + h * 0.105, b.min.z - 0.015), 'toe'); }
    // mustache on the face (HeadMesh geometry space; the face is the head block's -Z side)
    { const hm = ch.P.HeadMesh, b = lbox(hm), w = b.max.x - b.min.x, h = b.max.y - b.min.y, cy = (b.min.y + b.max.y) / 2;
      const g = new THREE.BoxGeometry(w * 0.3, h * 0.055, 0.04); const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / (w * 0.18); pos.setY(i, pos.getY(i) - Math.abs(x) * Math.abs(x) * h * 0.028); }   // droops at the ends
      g.computeVertexNormals(); X.must = add(hm, g, darkM, v3((b.min.x + b.max.x) / 2, cy - h * 0.13, b.min.z - 0.005), 'must'); X.headB = b; }
    return X; };
  // ---------------------------------------------------------------------------------------------- the shimmer
  const sprite = (tex, c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, fog: false }));
    s.visible = false; s.renderOrder = 9; E.world.add(s); return s; };
  const ringT = E.canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const rg = g.createRadialGradient(64, 64, 48, 64, 64, 62); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(0.55, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const coreT = E.glowTex([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(220,240,255,0.8)'], [0.5, 'rgba(160,200,255,0.25)'], [1, 'rgba(120,160,255,0)']]);
  const starT = E.canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 5 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); });
  const POOL = []; const NPOOL = 4;
  for (let i = 0; i < NPOOL; i++) POOL.push({ ring: sprite(ringT, 0xbfe4ff), core: sprite(coreT, 0xe8f4ff), stars: [0, 1, 2, 3, 4, 5].map(() => sprite(starT, 0xfff4d0)) });
  let used = 0;
  SET.shimmer15 = (p, dt, o = {}) => { if (dt < 0 || dt > 0.6 || used >= NPOOL) return; const P = POOL[used++], s = o.s ?? 1;
    p = p.clone().add(E.camera.position.clone().sub(p).normalize().multiplyScalar(o.lift ?? 0.22));   // just in front of the skin (never inside the arm)
    const u = dt / 0.6;
    P.core.visible = dt < 0.22; P.core.position.copy(p); P.core.scale.setScalar(s * (0.12 + 0.3 * Math.sin(Math.min(1, dt / 0.22) * PI))); P.core.material.opacity = 0.9;
    P.ring.visible = true; P.ring.position.copy(p); P.ring.scale.setScalar(s * (0.1 + 0.85 * Math.pow(u, 0.55))); P.ring.material.opacity = Math.pow(1 - u, 1.1);
    P.stars.forEach((st, i) => { const a = i / 6 * 2 * PI + 0.4, r = s * (0.08 + 0.55 * Math.pow(u, 0.6)); st.visible = true;
      st.position.set(p.x + Math.cos(a) * r * 0.9, p.y + Math.sin(a) * r, p.z); st.scale.setScalar(s * 0.13 * (1 - u * 0.6)); st.material.opacity = 1 - u; st.material.rotation = a + u * 3; }); };
  // ---------------------------------------------------------------------------------------------- per frame
  const touched = new Set(), _cold = new THREE.Color();
  SET.age15 = (id, age, o = {}) => { const b = init(id), ch = b.ch; touched.add(id);
    let f = AGE_H(age) / b.h;
    const hit = o.hit;
    let glow = 0;
    if (hit !== undefined && hit >= 0 && hit < 0.4) { const u = hit / 0.4; f *= 1 + 0.06 * Math.sin(Math.min(1, u * 1.6) * PI) * (1 - u * 0.3); glow = Math.pow(1 - u, 2); }
    b.inner.scale.copy(b.s).multiplyScalar(f); ch.sc = b.sc * f;
    if (glow > 0) b.mats.forEach(m => m.emissive.copy(m.color).multiplyScalar(0.12 * glow).add(_cold.setRGB(0.012 * glow, 0.02 * glow, 0.032 * glow)));   // fx15: a brightening in the material's own colour (+ a touch of cold), so dark trousers do not flash grey
    if (ch.o.av === 'av2_daniel') { const k = clamp01((age - 12) / 10), X = buildX(id);
      for (const { m, tag } of X.parts) {
        if (tag === 'sleeve') { const bb = m.userData.b, h = (bb.max.y - bb.min.y) * (0.03 + 0.17 * k); m.visible = k > 0.08; m.scale.y = h; m.position.y = bb.min.y + h / 2 - 0.002; }
        else if (tag === 'hem') { const bb = m.userData.b, h = (bb.max.y - bb.min.y) * 0.045 * clamp01((k - 0.55) / 0.35); m.visible = h > 0.004; m.scale.y = Math.max(h, 1e-3); m.position.y = bb.min.y + h / 2 - 0.002; }
        else if (tag === 'toe') m.visible = k > 0.6;
        else if (tag === 'must') { m.visible = k > 0.8; m.scale.set(clamp01((k - 0.8) / 0.15) * 0.6 + 0.4, 1, 1); } } }
    return f; };
  ST.reset13 = ST.reset13 || [];
  ST.reset13.push(() => { used = 0; for (const P of POOL) { P.ring.visible = P.core.visible = false; P.stars.forEach(s => s.visible = false); }
    for (const id of touched) { const b = base[id]; b.inner.scale.copy(b.s); b.ch.sc = b.sc; b.mats.forEach((m, i) => m.emissive.copy(b.em0[i])); if (xtra[id]) for (const { m } of xtra[id].parts) m.visible = false; }
    touched.clear(); });
}

// s13 "Don't Blink" - HELD PROPS + the practical-light pool (web/story/m13/props13.js). Sets part.
// SET.props13 (all pools reset every frame by sets.js reset(): a prop not placed by the shot this frame is hidden):
//   holdShovel(k, id, yaw, o)   wooden shovel k (0..23) through BOTH hand ends of id (call after the pose: S / SET.reach / aim).
//                               The upper hand sits 0.3 below the D-grip; yaw = the digger's facing (the blade face turns to
//                               the front). o.blade: 'down' (default, the shaft runs from the higher hand down past the lower)
//   shovelAt(k, base, dir, spin) a shovel standing / lying free: blade tip at base (world), shaft along dir (unit, toward the grip)
//   holdSack(k, id, arm, sw, o) sack k (0..7) hanging by its neck from a hand end; sw = swing (rad about the hand, x), o.yaw
//   sackAt(k, p, ry, o)         a sack standing on the ground at p (its base), o.tilt, o.open (gold showing: default true)
//   holdLantern(k, id, arm, o)  hand lantern k (0..5) hanging from a hand end, upright; o.I (light 0 = none; default 8), o.d
//   lanternAt(k, p, o)          a hand lantern standing at p (its base), o.I light
//   gold(k, p, s)               loose gold nugget k (0..39) at p (world) (in a hand, a shovel, a sack's open neck)
//   SHOVEL_LEN 2.2, SACK_H 1.0, LANTERN_H 0.62
// SET.light13(p, o)  a practical light for THIS frame (warm by default; o = { c, I, d, pri }): the pool of 12 point lights goes to
//   the practicals nearest the camera (static ones registered by the sets + these per-frame ones, which win ties). Static:
//   SET.prac13(p, o) at build. Everything here is a pure function of the frame (no state carried).
export function props13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge, geoOf, rnd, burlapTex, grainTex, puffTex } = U;
  const P = SET.props13 = { SHOVEL_LEN: 2.2, SACK_H: 1.0, LANTERN_H: 0.62 };
  const OFF = v3(0, -600, 0);
  // ------------------------------------------------------------------------------------------------ materials
  const gT = grainTex(31, [206, 160, 112]);
  const shaftM = M(0xb48a5c, { map: gT, roughness: 0.82 }), bladeM = M(0x9a6e44, { map: grainTex(37, [200, 150, 100]), roughness: 0.86 });
  const ironM = M(0x3c3a3a, { roughness: 0.55, metalness: 0.6 }), dirtM = M(0x5e4128, { roughness: 1 });
  const goldM = ST.goldM = M(0xffc83c, { roughness: 0.22, metalness: 0.9, emissive: 0x8a5c00, emissiveIntensity: 0.65 });
  const sackM = ST.sackM = M(0xb39466, { map: burlapTex(9), roughness: 1, side: THREE.DoubleSide }), ropeM = M(0x6a5236, { roughness: 1 });
  P.mats = { shaftM, bladeM, ironM, dirtM, goldM, sackM, ropeM };
  // ------------------------------------------------------------------------------------------------ the nugget (a lumpy icosahedron)
  const nuggetGeo = P.nuggetGeo = (() => { const g = new THREE.IcosahedronGeometry(0.09, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.22 * Math.sin(x * 61 + y * 37) * Math.cos(z * 53 - x * 17); p.setXYZ(i, x * k * 1.15, y * k * 0.8, z * k); }
    g.computeVertexNormals(); return g; })();
  // ------------------------------------------------------------------------------------------------ THE WOODEN SHOVEL (local +Y = up the shaft, origin = blade tip)
  // spade blade (wooden, rounded bottom, an iron edge strap and two rivets), a wooden collar with an iron ferrule, a grained shaft,
  // a D-grip (two cheeks + a round crossbar), a clod of dirt stuck on the blade face. 2.2 long.
  const shovelParts = (() => { const L = [];
    const sh = new THREE.Shape(); const w = 0.22, hB = 0.54;
    sh.moveTo(-w, hB); sh.lineTo(-w, 0.16); sh.quadraticCurveTo(-w, 0, 0, -0.02); sh.quadraticCurveTo(w, 0, w, 0.16); sh.lineTo(w, hB); sh.quadraticCurveTo(0, hB + 0.06, -w, hB);
    const bl = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 8 }); bl.translate(0, 0.02, -0.02);
    { const uv = bl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.8, uv.getY(i) * 0.8); }
    L.push([bl, bladeM]);
    const edge = new THREE.TorusGeometry(0.2, 0.018, 5, 16, PI); edge.rotateZ(PI); edge.scale(1.08, 0.8, 1.3); edge.translate(0, 0.17, 0); L.push([edge, ironM]);
    for (const s of [-1, 1]) { const rv = new THREE.SphereGeometry(0.022, 6, 4); rv.translate(s * 0.12, 0.36, 0.035); L.push([rv, ironM]); }
    const col = new THREE.CylinderGeometry(0.068, 0.1, 0.2, 8); col.translate(0, 0.62, 0); L.push([col, shaftM]);
    const fer = new THREE.CylinderGeometry(0.072, 0.072, 0.05, 8); fer.translate(0, 0.74, 0); L.push([fer, ironM]);
    const shaft = new THREE.CylinderGeometry(0.048, 0.056, 1.3, 8, 3); { const uv = shaft.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * 2.5); }
    shaft.translate(0, 0.7 + 0.65, 0); L.push([shaft, shaftM]);
    for (const s of [-1, 1]) { const ch = new THREE.BoxGeometry(0.045, 0.24, 0.07); ch.rotateZ(s * 0.32); ch.translate(s * 0.075, 2.08, 0); L.push([ch, shaftM]); }
    const bar = new THREE.CylinderGeometry(0.036, 0.036, 0.3, 8); bar.rotateZ(PI / 2); bar.translate(0, 2.18, 0); L.push([bar, shaftM]);
    const clod = new THREE.DodecahedronGeometry(0.1, 0); clod.scale(1.6, 0.7, 0.55); clod.translate(0.02, 0.2, 0.06); L.push([clod, dirtM]);
    const clod2 = new THREE.DodecahedronGeometry(0.07, 0); clod2.scale(1.2, 0.8, 0.6); clod2.translate(-0.09, 0.12, 0.05); L.push([clod2, dirtM]);
    return L; })();
  P.shovelParts = shovelParts;
  const shovelGeos = (() => { const by = new Map(); for (const [g, m] of shovelParts) { if (!by.has(m)) by.set(m, []); by.get(m).push(g); } return [...by].map(([m, gs]) => [geoOf(gs), m]); })();
  const NSH = 24, shovelIM = shovelGeos.map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, NSH); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.name = 'Shovels13'; world.add(im); return im; });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = v3(1, 1, 1), _off = new THREE.Matrix4().makeTranslation(0, -600, 0);
  const shovelSet = (k, pos, quat) => { _m.compose(pos, quat, _s); for (const im of shovelIM) { im.setMatrixAt(k, _m); im.instanceMatrix.needsUpdate = true; } };
  const shovelHide = () => { for (const im of shovelIM) { for (let k = 0; k < NSH; k++) im.setMatrixAt(k, _off); im.instanceMatrix.needsUpdate = true; } };
  shovelHide();
  // base = blade tip (world), up = unit vector toward the grip, front = the direction the blade's face turns to (world, horizontal-ish)
  const orient = (up, front) => { const y = up.clone().normalize(), z = front.clone().addScaledVector(y, -front.dot(y)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1); z.normalize();
    const x = v3().crossVectors(y, z); return _q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  P.shovelAt = (k, base, up, front = v3(0, 0, 1)) => { shovelSet(k, base, orient(up, front)); };
  P.holdShovel = (k, id, yaw = 0, o = {}) => { const a = SET.hand(id, 'ArmL'), b = SET.hand(id, 'ArmR');
    const upper = a.y >= b.y ? a : b, lower = a.y >= b.y ? b : a, up = upper.clone().sub(lower);
    if (up.lengthSq() < 1e-4) up.set(0, 1, 0); up.normalize();
    const grip = upper.clone().addScaledVector(up, o.gripGap ?? 0.3), base = grip.clone().addScaledVector(up, -2.18);
    const front = v3(-Math.sin(yaw), 0, -Math.cos(yaw));
    shovelSet(k, base, orient(up, front)); return { base, grip, up }; };
  // ------------------------------------------------------------------------------------------------ THE SACK (origin = the neck top; hangs down -Y; 1.0 tall)
  const sackGeo = P.sackGeo = (() => { const pts = [[0.0, 0], [0.3, 0.02], [0.45, 0.14], [0.5, 0.36], [0.47, 0.58], [0.36, 0.75], [0.17, 0.85], [0.12, 0.89], [0.17, 0.95], [0.22, 1.0], [0.19, 1.03], [0.15, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 24); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.07 * Math.sin(a * 5 + y * 7) + 0.05 * Math.sin(a * 3 - y * 11) * (y < 0.85 ? 1 : 0) + (y > 0.9 ? 0.12 * Math.sin(a * 7) : 0);
      p.setXYZ(i, x * k * 1.08, y, z * k * 0.86); }
    { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2); }
    g.computeVertexNormals(); g.translate(0, -1.03, 0); return g; })();
  const sackParts = [[sackGeo, sackM]];
  { const tie = new THREE.TorusGeometry(0.15, 0.035, 6, 16); tie.rotateX(PI / 2); tie.translate(0, -0.15, 0); sackParts.push([tie, ropeM]);
    const tail = new THREE.CylinderGeometry(0.025, 0.02, 0.3, 5); tail.rotateZ(0.5); tail.translate(0.18, -0.25, 0.08); sackParts.push([tail, ropeM]);
    for (let k = 0; k < 7; k++) { const n = nuggetGeo.clone(); n.rotateY(k * 1.3); n.translate(Math.sin(k * 2.1) * 0.08, -0.05 + 0.03 * (k % 2), Math.cos(k * 2.1) * 0.07); sackParts.push([n, goldM]); } }
  const sackGeos = (() => { const by = new Map(); for (const [g, m] of sackParts) { if (!by.has(m)) by.set(m, []); by.get(m).push(g); } return [...by].map(([m, gs]) => [geoOf(gs), m]); })();
  const NSK = 8, sackIM = sackGeos.map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, NSK); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.name = 'Sacks13'; world.add(im); return im; });
  const sackSet = (k, pos, quat, s = 1) => { _s.setScalar(s); _m.compose(pos, quat, _s); _s.setScalar(1); for (const im of sackIM) { im.setMatrixAt(k, _m); im.instanceMatrix.needsUpdate = true; } };
  const sackHide = () => { for (const im of sackIM) { for (let k = 0; k < NSK; k++) im.setMatrixAt(k, _off); im.instanceMatrix.needsUpdate = true; } };
  sackHide();
  P.sackGeos = sackGeos;
  P.holdSack = (k, id, arm = 'ArmL', sw = 0, o = {}) => { const h = SET.hand(id, arm); _q.setFromEuler(new THREE.Euler(sw, o.yaw || 0, o.roll || 0, 'YXZ'));
    sackSet(k, h.clone().add(v3(0, 0.04, 0)), _q, o.s ?? 0.95); return h; };
  P.sackAt = (k, p, ry = 0, o = {}) => { const s = o.s ?? 1; _q.setFromEuler(new THREE.Euler(o.tilt || 0, ry, o.roll || 0, 'YXZ')); sackSet(k, p.clone().add(v3(0, 1.03 * s, 0)), _q, s); };
  // ------------------------------------------------------------------------------------------------ THE HAND LANTERN (lake bt_lantern, glowing)
  const NL = 6, haloM = new THREE.SpriteMaterial({ map: puffTex('255,200,120'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 });
  const lanterns = []; let lanTop = 0.62;
  if (E.G.bt_lantern) for (let k = 0; k < NL; k++) { const o = E.place('bt_lantern', OFF.clone(), 0, 1);
    o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) { n.material = ST.lanGlowM || (ST.lanGlowM = (() => { const m = n.material.clone(); m.emissive = new THREE.Color(0xffb050); m.emissiveIntensity = 2.4; return m; })()); } });
    if (k === 0) { const b = new THREE.Box3().setFromObject(o); ST.lanS = 0.62 / (b.max.y - b.min.y); }
    o.scale.setScalar(ST.lanS); const h = new THREE.Sprite(haloM); h.scale.setScalar(0.9 / ST.lanS); h.position.y = 0.3 / ST.lanS; h.renderOrder = 6; o.add(h); lanterns.push(o); }
  if (lanterns.length) { lanterns[0].position.set(0, 0, 0); lanterns[0].updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(lanterns[0]); lanTop = b.max.y; lanterns[0].position.copy(OFF); }
  P.lanterns = lanterns;
  P.holdLantern = (k, id, arm = 'ArmR', o = {}) => { const h = SET.hand(id, arm), L = lanterns[k]; if (!L) return null;
    L.position.copy(h).add(v3(0, -lanTop + 0.07, 0)); L.rotation.set(0, o.ry || 0, 0); L.visible = true;
    if ((o.I ?? 8) > 0) SET.light13(L.position.clone().add(v3(0, 0.3, 0)), { I: o.I ?? 8, d: o.d ?? 11, pri: 1 }); return L; };
  P.lanternAt = (k, p, o = {}) => { const L = lanterns[k]; if (!L) return null; L.position.copy(p); L.rotation.set(0, o.ry || 0, 0); L.visible = true;
    if ((o.I ?? 6) > 0) SET.light13(p.clone().add(v3(0, 0.35, 0)), { I: o.I ?? 6, d: o.d ?? 10, pri: 1 }); return L; };
  // ------------------------------------------------------------------------------------------------ loose gold nuggets
  const NG = 40, goldIM = new THREE.InstancedMesh(nuggetGeo, goldM, NG); goldIM.frustumCulled = false; goldIM.castShadow = true; goldIM.name = 'Gold13'; world.add(goldIM);
  const goldHide = () => { for (let k = 0; k < NG; k++) goldIM.setMatrixAt(k, _off); goldIM.instanceMatrix.needsUpdate = true; };
  goldHide();
  P.gold = (k, p, s = 1) => { _q.setFromEuler(new THREE.Euler(k * 1.7, k * 2.3, 0)); _s.setScalar(s); _m.compose(p, _q, _s); _s.setScalar(1); goldIM.setMatrixAt(k, _m); goldIM.instanceMatrix.needsUpdate = true; };
  // ------------------------------------------------------------------------------------------------ the practical-light pool
  const NP = 12, pool = []; for (let k = 0; k < NP; k++) { const l = new THREE.PointLight(0xffb468, 0, 12, 1.4); l.position.copy(OFF); l.name = 'Prac13'; world.add(l); pool.push(l); }
  const stat = ST.prac13 = [], dyn = ST.dyn13 = [];
  SET.prac13 = (p, o = {}) => { stat.push({ p: p.clone(), c: o.c ?? 0xffb468, I: o.I ?? 10, d: o.d ?? 14, pri: o.pri ?? 0, tag: o.tag || '' }); return stat[stat.length - 1]; };
  SET.light13 = (p, o = {}) => { dyn.push({ p: p.clone(), c: o.c ?? 0xffb468, I: o.I ?? 8, d: o.d ?? 11, pri: o.pri ?? 1 }); };
  ST.lightsOff13 = false;
  ST.after13 = E => { const cp = E.camera.position; const cands = [];
    if (!ST.lightsOff13) { for (const s of stat) if (s.I > 0 && !s.off) cands.push(s); }
    for (const s of dyn) cands.push(s);
    cands.forEach((s, i) => { s._d = s.p.distanceTo(cp) - s.pri * 6 - (s.d * 0.25); s._i = i; });
    cands.sort((a, b) => a._d - b._d || a._i - b._i);
    for (let k = 0; k < NP; k++) { const l = pool[k], s = cands[k];
      if (!s || s._d > 90) { l.intensity = 0; l.position.copy(OFF); continue; }
      l.position.copy(s.p); l.color.set(s.c); l.intensity = s.I; l.distance = s.d; } };
  // ------------------------------------------------------------------------------------------------ per-frame reset
  ST.reset13.push(() => { shovelHide(); sackHide(); goldHide(); for (const L of lanterns) { L.position.copy(OFF); } dyn.length = 0; });
  return P;
}

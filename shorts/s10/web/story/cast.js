// s10 "The Last Street" - THE CAST (owned by the cast step; docs/CAST_NOTES.md is the manual for the acts).
// sets.js imports this file: its cast(E) calls castAll(E), ASSETS spreads CAST_GLB, RBX_ASSETS = CAST_AV.
//
// WHO (ids for S() / walk(); ASSETS.md 2a-2b, STAGING.md):
//   dan   Daniel, av2_daniel, glasses on EVERY face (dg_*), blue hoodie. Pawn hat to line i 26, knight head from i 28 (i 27 = the
//         reveal: the act passes p.hat / p.hat2 around the flash; default there: knight from the word 'became').
//   mia   Mia (6), av2_sophie x0.88 (1.68 tall) + s8 miaHair() fix, pawn hat; a lilac puffer coat on the torso / arms at night
//         outdoors (auto: a night look whose name is not a home look; force with p.coat true / false).
//   kyle  Kyle (12), av2_friend x1.08 (2.31), his 'gv' glasses hidden (Daniel is the glasses kid), the queen crown on his hair.
//   mom, dad   av2_mom, av2_dad (Dad's rain hat + mailman bag hidden). No headwear.
//   six   line 2's six-year-old: av_crowd_31 x0.88, pawn hat.
//   p0..p17   pawn kids (av_crowd_ 00 01 07 09 11 14 17 18 23 24 31 32 33 35 36 37 38 41), pawn hats (red beanie / red cap /
//         kid glasses hidden). p7 = crowd_18 = line 4's kid who walks into the Gate (p.hat 'crown' after the flash).
//   r0..r5    queens (older kids): crowd_00 18 36 14 11 23 at x1.05 with crowns (r1, r4 silver-gold). Never in the same frame
//         as the pawn kid of the same avatar (p0, p7, p14, p5, p4, p8).
//   c0..c18   grown-ups on First Street (crowd 02 03 04 05 08 10 13 16 19 20 22 25 29 34 40 42 43 44 45), no headwear.
// CAST_INFO[id] = { av, scale, hat, role } for the acts.
//
// EXTRA S() / walk() OPTIONS (this file wraps E.S and E.walk; everything else is the engine's pose()):
//   hat: 'pawn' | 'knight' | 'crown' | 'none'   (default per character, see above)   hatS: scale of it (flash swap 0.6 -> 1)
//   hat2, hat2S: a second piece shown at the same time (the outgoing one during the flash)        crownTilt: radians (Kyle #22)
//   coat: true | false (Mia)    frost: 0..1 (the midnight freeze tint, ASSETS 6.8; pair it with calm: true and face 'frozen')
//   crouch: 0..1  (take-off / landing crouch: knees forward, torso forward, arms back; grounded)
//   leap: 0..1    (the airborne stride pose: legs 0.6 / -0.3, arms forward-up 0.9)     air: feet height above pos.y (jumps)
//   kneel: 0..1   (both shins down behind him, torso up; grounded)
//   sitGround: 0..1 (sitting on the paving, legs forward, one hand back on the ground; grounded)  rub: 0..1 (right arm up to the
//                 side of the head: Kyle rubbing his head #22)
//   lie (engine) is grounded too (the back of the torso on pos.y);  duck: 0..1 (lying, both arms over the face: Kyle #32)
//   glide: 0..1   (the queen glide: feet together, lean forward 0.25, arms back 0.5; crown tilted back 4 deg by the wind)
//   hold3: 0..1 + stack: n (Daniel hugs the n-crown stack, STAGING 0.5)     offer: 0..1 (both hands on the two sides of a crown
//                 held out at chest height: Mom / Dad / Kyle at #7; the crown prop comes with it, offerCrown: false = empty hands)
//   pointAt: Vector3 (right arm aimed at a world point; pointW 0..1)   reachAt: Vector3 + reachArm 'R' | 'L' (an arm aimed at a
//                 world point: Mia's taps #16 / #37; check the gap with armTip())
//   pump: 0..1 (fist pumps, alternating arms, on the chant)    gasp: 0..1 (arms lowering from the cheer, frozen, mouths by face)
//   frozenPose: 'wave' | 'chat' | 'chin' (the midnight grown-ups, STAGING 0.2)       bend: 0..1 (bend down to set something on
//                 the ground #26: torso -0.5, legs 0.3, arms down-forward; grounded)
//   ground: true forces the feet-to-pos.y fix after any pose (the options above that need it do it themselves)
// HELPERS (exported): piggy(E, pos, ry, o) Daniel carrying Mia (STAGING 0.4), crownStack(E, n) a nested crown stack prop,
//   crownProp(E) one crown, armTip(ch, side) the world point at the end of an arm, headTop(ch) the world top of the head(wear),
//   gaps(a, b) the smallest bbox distance between two objects (contact checks).
export const CAST_GLB = ['ch_pawn_hat', 'ch_knight_head', 'ch_queen_crown', 'ch_toy_knight'];
const pad = n => 'av_crowd_' + String(n).padStart(2, '0');
const KIDS = [0, 1, 7, 9, 11, 14, 17, 18, 23, 24, 31, 32, 33, 35, 36, 37, 38, 41];
const QUEENS = [0, 18, 36, 14, 11, 23];
const ADULTS = [2, 3, 4, 5, 8, 10, 13, 16, 19, 20, 22, 25, 29, 34, 40, 42, 43, 44, 45];
export const CAST_AV = [...new Set(['av2_daniel', 'av2_sophie', 'av2_friend', 'av2_mom', 'av2_dad', ...[...KIDS, ...QUEENS, ...ADULTS].map(pad)])];
export const CAST_INFO = {};
const NO_ACC = /Beanie|Red[ _]Cap|Rain[ _]Protection[ _]Hat|Mailman[ _]Bag/i;   // (three's loader turns spaces into _)   // hats / bags hidden on everyone
const KID_GLASSES = /\(gv\)|Glasses/i;                               // glasses hidden on the kids (not Mom)
const NOT_HAIR = /glass|\(gv\)|mustache|beard|bag/i;
const FACES_X = ['laugh', 'dazed', 'frozen'];                         // s10 faces (src/faces_s10.py), drawn by this file
const XF = {};
let ENG = null;

export function castAll(E) {
  const { makeChar, CH, THREE } = E; ENG = E;
  const mk = (id, av, o = {}) => { const ch = makeChar(id, { av, ...o }); CAST_INFO[id] = { av, scale: o.scale || 1, hat: o.hat || 'none', role: o.role || '' };
    if (o.scale && o.scale !== 1) { ch.g.children[0].scale.multiplyScalar(o.scale); ch.sc *= o.scale; }
    ch.hat0 = o.hat || 'none'; ch.wear = {}; return ch; };
  mk('dan', 'av2_daniel', { glasses: true, hat: 'pawn', role: 'Daniel' });
  mk('mia', 'av2_sophie', { scale: 0.88, hat: 'pawn', role: 'Mia' });
  mk('kyle', 'av2_friend', { scale: 1.08, hat: 'crown', role: 'Kyle' });
  mk('mom', 'av2_mom', { role: 'Mom' });
  mk('dad', 'av2_dad', { role: 'Dad' });
  mk('six', pad(31), { scale: 0.88, hat: 'pawn', role: 'the six-year-old (line 2)' });
  KIDS.forEach((n, k) => mk('p' + k, pad(n), { hat: 'pawn', role: 'pawn kid' }));
  QUEENS.forEach((n, k) => mk('r' + k, pad(n), { scale: 1.05, hat: 'crown', role: 'queen' }));
  ADULTS.forEach((n, k) => mk('c' + k, pad(n), { role: 'grown-up' }));
  const kidIds = ['dan', 'mia', 'kyle', 'six', ...KIDS.map((_, k) => 'p' + k), ...QUEENS.map((_, k) => 'r' + k)];
  // accessories: hats / bags off for everyone, glasses off for the kids
  for (const id of Object.keys(CAST_INFO)) { const kid = kidIds.includes(id);
    CH[id].P.HeadMesh.traverse(n => { if (n.isMesh && n !== CH[id].P.HeadMesh && (NO_ACC.test(n.name) || (kid && KID_GLASSES.test(n.name)))) n.visible = false; });
    CH[id].g.traverse(n => { if (n.isMesh && NO_ACC.test(n.name)) n.visible = false; }); }
  miaHair(E);   // s8 FIX r8 (her hair never through her chest / arms), before the hat cut so the cut uses the fixed hair
  for (const id of Object.keys(CAST_INFO)) { const ch = CH[id];
    if (ch.hat0 === 'pawn' || id === 'dan' || id === 'p7') { fitCap(E, ch, 'pawn'); }
    if (id === 'dan') fitCap(E, ch, 'knight');
    if (ch.hat0 === 'crown' || id === 'p7') fitCrown(E, ch);
    faceX(E, ch); headInfo(E, ch); }
  // queens r1 / r4: a paler, silver-gold crown for variety
  for (const id of ['r1', 'r4']) CH[id].wear.crown && CH[id].wear.crown.traverse(n => { if (n.isMesh && /Gold/.test(n.material.name)) { n.material = n.material.clone(); n.material.color.setRGB(0.86, 0.82, 0.70); } });
  miaCoat(E);
  for (const f of [...FACES_X, 'dg_laugh', 'dg_frozen']) { const im = new Image(); im.src = `../faces/${f}.png`; XF[f] = im; }   // (no dg_dazed: Daniel never wears it)
  // wrap the engine's S() and walk(): headwear / costume before the pose, the extra pose layers + grounding after it
  const S0 = E.S, W0 = E.walk; E.S0 = S0;
  E.S = (id, pos, ry = 0, p = {}) => { const ch = CH[id]; if (ch && ch.wear) dress(E, ch, p); const r = S0(id, pos, ry, p); if (ch && ch.wear) post(E, ch, p, pos.y); return r; };
  E.walk = (id, a, b, u, t, o = {}) => { const ch = CH[id]; if (ch && ch.wear) dress(E, ch, o); const r = W0(id, a, b, u, t, o); if (ch && ch.wear) post(E, ch, o, a.y + (b.y - a.y) * u); return r; };
  E.SET.cast = { INFO: CAST_INFO, piggy: (...a) => piggy(E, ...a), crownStack: n => crownStack(E, n), crownProp: () => crownProp(E), armTip, headTop, gaps, clearance, cloudDist, part };
}

// ------------------------------------------------------------------------------------------------ headwear
const tmpV = () => new ENG.THREE.Vector3();
function bodyMeshes(ch, hair = false) {
  if (ch._bm && !hair) return ch._bm; const out = [], acc = [];
  ch.g.children[0].traverse(n => { if (!n.isMesh) return;
    if (/_(Torso|Head|Left[ _]Arm|Right[ _]Arm|Left[ _]Leg|Right[ _]Leg)$/.test(n.name)) out.push(n);
    else if (n.parent === ch.P.HeadMesh && n.visible && !NOT_HAIR.test(n.name) && !n.userData.wear) acc.push(n); });
  if (!hair) ch._bm = out; return hair ? acc : out;
}
// world-space vertices of a mesh (optionally filtered)
function verts(m, f) { const THREE = ENG.THREE, P = m.geometry.attributes.position, v = new THREE.Vector3(), out = [];
  m.updateWorldMatrix(true, false);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (!f || f(v)) out.push(v.clone()); } return out; }
function headInfo(E, ch) {
  if (ch._hi) return ch._hi; const THREE = E.THREE;
  ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); ch.g.updateMatrixWorld(true);
  const hm = ch.P.HeadMesh, hv = verts(hm); const bb = new THREE.Box3().setFromPoints(hv);
  const c = bb.getCenter(new THREE.Vector3()), r = (bb.max.x - bb.min.x) / 2;
  return ch._hi = { top: bb.max.y, c, r, k: r / 0.229, hv, hair: bodyMeshes(ch, true) };
}
// a copy of every hair mesh for under a cap: the triangles above world y `cut` go (they would be inside the cap), and the hair
// within `band` below the rim is drawn in toward the head's axis (cx, cz) to radius `lim` at the rim (hat-pressed hair), so the
// cap stays snug and nothing pokes through it. The original meshes stay for the bare-headed / crown look.
function cutHair(E, ch, cut, rim, band, lim, cx, cz) {
  const THREE = E.THREE, out = [], v = new THREE.Vector3(), inv = new THREE.Matrix4();
  const sm = x => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
  for (const m of headInfo(E, ch).hair) {
    let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed();
    const P = g.attributes.position, keep = [];
    for (let t = 0; t < P.count / 3; t++) { let ok = true;
      for (let j = 0; j < 3; j++) { v.fromBufferAttribute(P, 3 * t + j).applyMatrix4(m.matrixWorld); if (v.y > cut) { ok = false; break; } }
      if (ok) keep.push(t); }
    const ng = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(keep.length * 3 * n);
      keep.forEach((t, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[t * 3 * n + j]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, n, a.normalized)); }
    const Q = ng.attributes.position; inv.copy(m.matrixWorld).invert();
    for (let i = 0; i < Q.count; i++) { v.fromBufferAttribute(Q, i).applyMatrix4(m.matrixWorld);
      const k = sm((v.y - (rim - band)) / band), dx = v.x - cx, dz = v.z - cz, r = Math.hypot(dx, dz);
      if (k > 0 && r > lim) { const r2 = lim + (r - lim) * (1 - k); v.x = cx + dx * r2 / r; v.z = cz + dz * r2 / r; v.applyMatrix4(inv); Q.setXYZ(i, v.x, v.y, v.z); } }
    ng.computeVertexNormals(); ng.computeBoundingSphere(); ng.computeBoundingBox();
    const cm = new THREE.Mesh(ng, m.material); cm.name = m.name + '_cut'; cm.castShadow = cm.receiveShadow = true; cm.userData.wear = true;
    cm.position.copy(m.position); cm.quaternion.copy(m.quaternion); cm.scale.copy(m.scale); m.parent.add(cm); cm.visible = false; out.push(cm);
  }
  return out;
}
// the pawn hat / knight head: rim at head top - 0.09 k, the hair under it cut + drawn in (cutHair); the Cap node can still be
// stretched in x / depth if some hair at the rim is wider than the cap (it is not, after the draw-in: s = sx = sz)
function fitCap(E, ch, kind) {
  const { THREE, G, PI } = E, name = kind === 'pawn' ? 'ch_pawn_hat' : 'ch_knight_head'; if (!G[name]) return;
  const hi = headInfo(E, ch), s = hi.k, rim = hi.top - 0.09 * s, cx = hi.c.x, cz = hi.c.z, IN = 0.256;
  ch.cuts ??= {}; ch.cuts.cap ??= cutHair(E, ch, rim + 0.01 * s, rim, 0.16 * s, (IN - 0.008) * s, cx, cz);
  const pts = []; for (const m of [ch.P.HeadMesh, ...ch.cuts.cap]) for (const v of verts(m, v => v.y > rim - 0.02 * s && v.y < rim + 0.012 * s)) pts.push(v);
  let a = 0.235 * s; for (const v of pts) a = Math.max(a, Math.hypot(v.x - cx, v.z - cz));
  const sx = Math.max(s, (a + 0.004) / IN), sz = sx;
  const h = G[name].scene.clone(true); h.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.userData.wear = true; } });
  h.position.set(cx, hi.top, cz); h.rotation.y = PI; h.scale.setScalar(s);   // GLB front is +Z: turn it to the face (-Z)
  const capN = h.getObjectByName('Cap'); if (capN) capN.scale.set(sx / s, 1, sz / s);
  ch.g.add(h); ch.g.updateMatrixWorld(true); ch.P.HeadMesh.attach(h); h.visible = false; ch.wear[kind] = h; h.userData.s0 = h.scale.clone();
  h.userData.fit = { s, sx, sz, rim, a };
}
// the queen crown, worn like a hat: band bottom at head top - 0.06 k, scale 1.1 k (band inner r 0.275 k > the head 0.235 k);
// the hair above 0.10 s over the band bottom is cut (inside the red velvet dome) and the hair in the band is drawn in to the
// band's inner radius, so the crown sits low and snug and no strand crosses the gold
function fitCrown(E, ch) {
  const { THREE, G, PI } = E; if (!G.ch_queen_crown) return;
  const hi = headInfo(E, ch), k = hi.k, s = 1.1 * k, seat = hi.top - 0.06 * k, cx = hi.c.x, cz = hi.c.z;
  ch.cuts ??= {}; ch.cuts.crown = cutHair(E, ch, seat + 0.10 * s, seat + 0.02 * s, 0.14 * s, 0.25 * s - 0.008, cx, cz);
  const c = G.ch_queen_crown.scene.clone(true); c.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.userData.wear = true; } });
  const piv = new THREE.Group(); piv.position.set(cx, seat, cz); piv.rotation.y = PI; piv.add(c); c.scale.setScalar(s);
  ch.g.add(piv); ch.g.updateMatrixWorld(true); ch.P.HeadMesh.attach(piv); piv.visible = false; ch.wear.crown = piv;
  piv.userData.fit = { s, y: seat }; piv.userData.q0 = piv.quaternion.clone(); piv.userData.p0 = piv.position.clone(); piv.userData.s0 = piv.scale.clone();
}
function showHat(ch, kind, sc) {
  const o = ch.wear[kind]; if (!o) return; o.visible = sc > 0.001; o.scale.copy(o.userData.s0).multiplyScalar(Math.max(sc, 1e-3));
}
function dress(E, ch, p) {
  let hat = p.hat ?? ch.hat0;
  if (ch.id === 'dan' && p.hat === undefined) { const i = E.CUR.i ?? 0; hat = i < 27 ? 'pawn' : i > 27 ? 'knight' : (E.T >= (ch._became ??= E.atAbs([27, 'became'])) ? 'knight' : 'pawn'); }
  for (const o of Object.values(ch.wear)) o.visible = false;
  const key = (hat === 'pawn' || hat === 'knight') ? 'cap' : hat === 'crown' ? 'crown' : (p.hat2 === 'pawn' || p.hat2 === 'knight') ? 'cap' : p.hat2 === 'crown' ? 'crown' : null;
  for (const [kk, list] of Object.entries(ch.cuts || {})) for (const m of list) m.visible = kk === key;
  for (const m of headInfo(E, ch).hair) m.visible = !key || !(ch.cuts && ch.cuts[key]);
  if (hat !== 'none') showHat(ch, hat, p.hatS ?? 1);
  if (p.hat2) showHat(ch, p.hat2, p.hat2S ?? 1);
  const cr = ch.wear.crown; if (cr) { cr.quaternion.copy(cr.userData.q0); cr.position.copy(cr.userData.p0);
    const tilt = (p.crownTilt || 0), wind = p.glide ? 0.07 * p.glide : 0;
    if (tilt || wind) { // tilt about the band's low edge, so the crown stays seated on the hair (no side sinks in)
      const THREE = E.THREE, R = 0.28 * cr.userData.fit.s, qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(wind, 0, tilt));
      const e = new THREE.Vector3(tilt ? -Math.sign(tilt) * R : 0, 0, wind ? -Math.sign(wind) * R : 0);
      const d = e.clone().sub(e.clone().applyQuaternion(qT)).multiply(cr.userData.s0).applyQuaternion(cr.userData.q0);
      cr.quaternion.copy(cr.userData.q0).multiply(qT); cr.position.copy(cr.userData.p0).add(d); } }
  if (ch.coat) { const on = p.coat ?? (E.curLook && E.curLook.night && !/LR|liv|home|evening|room/i.test(E.curLookName || ''));
    for (const c of ch.coat) c.m.material = on ? c.coat : c.day; }
  if (p.stack || ch._stack) { // the crown stack he hugs (hold3), Daniel-local (0, 0.75, -0.5): the bottom band at y 0.75 (STAGING 0.5)
    if (!ch._stack) { ch._stack = crownStack(E, 3); ch.g.add(ch._stack); ch._stack.position.set(...STACK_AT); }
    const n = p.stack || 0; ch._stack.visible = n > 0; ch._stack.children.forEach((c, k) => { c.visible = k < n; }); }
  frost(ch, p.frost || 0);
}
export const STACK_AT = [0, 0.75, -0.5];
// the midnight freeze: every material 25 % toward a pale blue-white, a faint cold emissive (k 0..1)
function frost(ch, k) {
  if (!k && !ch._fk) return; ch._fk = k;
  if (!ch._fb) { ch._fb = []; ch.g.traverse(n => { if (n.isMesh && n.material && n.material.color) ch._fb.push([n.material, n.material.color.clone(), n.material.emissive ? n.material.emissive.clone() : null]); }); }
  for (const [m, c, e] of ch._fb) { m.color.copy(c).lerp(FROST, 0.28 * k); if (e) m.emissive.copy(e).lerp(FROSTE, k); }
}
let FROST = null, FROSTE = null;

// ------------------------------------------------------------------------------------------------ faces (laugh, dazed, frozen)
function faceX(E, ch) {
  const THREE = E.THREE, orig = ch.setFace, m = E.AVMETA[ch.o.av] || { skin: [0.9, 0.75, 0.6] };
  const skin = '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  FROST = FROST || new THREE.Color(0xdce8f6); FROSTE = FROSTE || new THREE.Color(0x14202e);
  const cache = {};
  ch.setFace = k => {
    if (!FACES_X.includes(k)) return orig(k);
    if (ch.face === k) return;
    const key = (ch.o.glasses ? 'dg_' : '') + k;
    let t = cache[key];
    if (!t) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      t = cache[key] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4;
      const draw = () => { const im = XF[key] || XF[k]; g.fillStyle = skin; g.fillRect(0, 0, 256, 256); if (im && im.complete && im.naturalWidth) g.drawImage(im, 0, 0, 256, 256); t.needsUpdate = true; };
      draw(); const im = XF[key] || XF[k]; if (im && !(im.complete && im.naturalWidth)) im.addEventListener('load', draw); }
    ch.P.HeadMesh.material.map = t; ch.P.HeadMesh.material.needsUpdate = true; ch.face = k;
  };
}

// ------------------------------------------------------------------------------------------------ costumes
// Mia's lilac puffer coat at midnight outdoors (ASSETS 2a): torso + arm materials swapped, quilted bands, a white zip line
function miaCoat(E) {
  const { CH, THREE, canvasTex } = E, ch = CH.mia; if (!ch) return;
  const parts = [/_Torso$/, /_Left[ _]Arm$/, /_Right[ _]Arm$/].map(re => { let r = null; ch.g.traverse(n => { if (!r && n.isMesh && re.test(n.name)) r = n; }); return r; }).filter(Boolean);
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#a58fd8'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, 'rgba(255,255,255,0.20)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.0)'); gr.addColorStop(1, 'rgba(40,20,90,0.22)'); g.fillStyle = gr; g.fillRect(0, y, w, 32); }
    for (let k = 0; k < 1800; k++) { const x = (k * 73) % w, y = (k * 151) % h; g.fillStyle = k % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(50,30,100,0.06)'; g.fillRect(x, y, 2, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
  const coat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, name: 'MiaCoat' });
  ch.coat = parts.map(m => ({ m, day: m.material, coat }));
  // a soft white collar ring + a zip line on the torso front, shown with the coat only
  const torso = parts[0]; if (torso) { torso.geometry.computeBoundingBox(); const bb = torso.geometry.boundingBox, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const wm = new THREE.MeshStandardMaterial({ color: 0xf4f1fa, roughness: 0.95 });
    const zip = new THREE.Mesh(new THREE.BoxGeometry(sz.x * 0.04, sz.y * 0.92, sz.z * 0.04), wm); zip.position.set(c.x, c.y - sz.y * 0.02, bb.min.z - sz.z * 0.012);
    const col = new THREE.Mesh(new THREE.BoxGeometry(sz.x * 0.86, sz.y * 0.1, sz.z * 1.08), wm); col.position.set(c.x, bb.max.y - sz.y * 0.04, c.z);
    for (const o of [zip, col]) { o.castShadow = true; o.userData.coatBit = true; torso.add(o); }
    ch.coatBits = [zip, col]; }
  // the collar + zip follow the swap (post() runs it after dress() every frame)
  ch._coatBits = () => { for (const b of ch.coatBits || []) b.visible = ch.coat[0].m.material === coat; };
}

// ------------------------------------------------------------------------------------------------ pose layers (after pose())
function post(E, ch, p, y0) {
  if (ch._coatBits) ch._coatBits();
  if (p._q) { ch.g.quaternion.copy(p._q); ch.g.updateMatrixWorld(true); }   // piggy(): Mia turned with Daniel's lean
  const { aim, rot, PI } = E, B = ch.B, P = ch.P; let touched = false, grounded = !!p.ground;
  const A = (k, x, y, z, w = 1) => { aim(B, k, x, y, z, w); touched = true; };
  const R = (k, x, y = 0, z = 0) => { rot(B, k, x, y, z); touched = true; };
  const t = p.t || 0;
  if (p.crouch) { const w = p.crouch; R('Torso', -0.42 * w); A('LegL', 0.98 * w, 0, -0.05 * w, 1); A('LegR', 0.62 * w, 0, 0.05 * w, 1); A('ArmL', -0.55 * w, 0, -0.12 * w, w); A('ArmR', -0.55 * w, 0, 0.12 * w, w); R('Head', 0.28 * w); grounded = true; }
  if (p.leap) { const w = p.leap; A('LegL', 0.62, 0, -0.04, w); A('LegR', -0.32, 0, 0.04, w); A('ArmL', 0.95, 0, -0.18, w); A('ArmR', 0.95, 0, 0.18, w); R('Torso', -0.12 * w); R('Head', 0.12 * w); grounded = true; }
  if (p.kneel) { const w = p.kneel; A('LegL', -1.42, 0, -0.03, w); A('LegR', -1.42, 0, 0.03, w); R('Torso', -0.06 * w); grounded = true; }
  if (p.bend) { const w = p.bend; R('Torso', -0.5 * w); A('LegL', 0.32 * w, 0, 0, 1); A('LegR', 0.32 * w, 0, 0, 1); A('ArmL', 0.55 * w, 0, 0.1 * w, w); A('ArmR', 0.55 * w, 0, -0.1 * w, w); R('Head', 0.15 * w); grounded = true; }
  if (p.sitGround) { const w = p.sitGround; A('LegL', 1.5, 0, -0.05, w); A('LegR', 1.45, 0, 0.06, w); R('Torso', 0.08 * w); A('ArmL', -0.45, 0, -0.18, w); grounded = true; }
  if (p.rub) { const w = p.rub, wig = Math.sin(t * 9) * 0.06 * w; A('ArmR', 2.75 + wig, 0.0, -0.38, w); R('Head', -0.08 * w, 0, -0.12 * w); }
  if (p.duck) { const w = p.duck; A('ArmL', 2.55, 0.15, 0.55, w); A('ArmR', 2.55, -0.15, -0.55, w); }
  if (p.glide) { const w = p.glide; A('LegL', 0.37 * w, 0, -0.03, w); A('LegR', 0.13 * w, 0, 0.03, w); R('Torso', -0.25 * w); A('ArmL', -0.5, 0, -0.14, w); A('ArmR', -0.5, 0, 0.14, w); R('Head', 0.22 * w); grounded = true; }
  if (p.hold3) { const w = p.hold3; A('ArmL', 0.78, 0.22, 0.10, w); A('ArmR', 0.78, -0.22, -0.10, w); }
  if (p.pump) { const w = p.pump, ph = (t * 1.6 + ch.ph * 3) % 2, up = ph < 1 ? 'R' : 'L', k = Math.sin(PI * (ph % 1));
    A('Arm' + up, 2.2 + 0.6 * k, 0, up === 'R' ? 0.18 : -0.18, w); A('Arm' + (up === 'R' ? 'L' : 'R'), 0.35, 0, up === 'R' ? -0.1 : 0.1, w); R('Head', 0.18 * w); }
  if (p.gasp) { const w = p.gasp; A('ArmL', 0.55, 0, -0.12, w); A('ArmR', 0.55, 0, 0.12, w); R('Torso', 0.05 * w); }
  if (p.frozenPose === 'wave') { A('ArmR', 2.6, 0, 0.25, 1); A('ArmL', 0.12, 0, -0.06, 1); R('Head', 0, 0, 0.06); }
  if (p.frozenPose === 'chat') { A('ArmL', 0.25, 0, -0.06, 1); A('ArmR', 0.25, 0, 0.06, 1); R('Torso', 0, 0.12, 0); }
  if (p.frozenPose === 'chin') { A('ArmR', 2.25, 0, -0.42, 1); A('ArmL', 0.62, 0, 0.2, 1); R('Head', -0.08); }
  const aimAt = (side, to, w) => { // the arm's long axis (-Y at rest) to the world point, in the arm joint's parent frame
    const THREE = E.THREE, J = P['Arm' + side]; ch.g.updateMatrixWorld(true);
    const sh = J.getWorldPosition(new THREE.Vector3()), d = to.clone().sub(sh).normalize(), pq = J.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    d.applyQuaternion(pq); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
    B['Arm' + side].q.slerp(q, Math.min(1, w)); B['Arm' + side].p.multiplyScalar(1 - Math.min(1, w)); touched = true; };
  if (touched) write(ch);
  if (p.pointAt) { aimAt('R', p.pointAt, p.pointW ?? 1); write(ch); }
  if (p.reachAt) { aimAt(p.reachArm || 'R', p.reachAt, p.reachW ?? 1); write(ch); }
  if (p.offer) { // both hands on the two sides of a crown held out at chest height, 0.55 in front (g-local, front -Z)
    const THREE = E.THREE, k = headInfo(E, ch).k, cs = 1.1 * k; ch.g.updateMatrixWorld(true);
    const sL = ch.g.worldToLocal(P.ArmL.getWorldPosition(new THREE.Vector3())), sR = ch.g.worldToLocal(P.ArmR.getWorldPosition(new THREE.Vector3()));
    const c = sL.clone().add(sR).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.32 * k, -0.62 * k)), hw = 0.30 * cs;
    ch._offerAt = { c, cs };
    aimAt('L', ch.g.localToWorld(new THREE.Vector3(c.x - hw, c.y + 0.07 * cs, c.z)), p.offer);
    aimAt('R', ch.g.localToWorld(new THREE.Vector3(c.x + hw, c.y + 0.07 * cs, c.z)), p.offer); write(ch); }
  if (p.rideBack) { R('Torso', p.rideBack); write(ch); }   // piggy(): Mia sits up / leans back on him (+ = back)
  if (p.rideAt) { aimAt('L', p.rideAt[0], 1); aimAt('R', p.rideAt[1], 1); write(ch); }   // piggy(): her arms over his shoulders
  if (p.carryArms) { const [x, z] = p.carryArms; A('ArmL', x, 0, -z, 1); A('ArmR', x, 0, z, 1); write(ch); }   // piggy(): his hooked arms
  if (p.lie || p.duck) grounded = true;
  if (grounded) ground(ch, y0 + (p.air || 0), p.lie || p.duck || p.sitGround || p.kneel);
  else if (p.air) ch.g.position.y += p.air;
  offerCrown(E, ch, p.offer && p.offerCrown !== false ? p.offer : 0);
}
// offer: a crown held out between both hands (band sides on the two arm tips); p.offerCrown: false = empty hands
function offerCrown(E, ch, w) {
  if (!w || !ch._offerAt) { if (ch._offer) ch._offer.visible = false; return; }
  if (!ch._offer) { ch._offer = crownProp(E); ch.g.add(ch._offer); }
  const { cs } = ch._offerAt, o = ch._offer; ch.g.updateMatrixWorld(true);
  const L = ch.g.worldToLocal(armTip(ch, 'L')), R = ch.g.worldToLocal(armTip(ch, 'R')), m = L.add(R).multiplyScalar(0.5);   // between the actual hands
  o.visible = true; o.scale.setScalar(cs); o.position.set(m.x, m.y - 0.1 * cs, m.z); o.rotation.set(0, 0, 0);
}
function write(ch) { for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].quaternion.copy(ch.B[k].q); ch.P[k].position.copy(ch.base[k]).add(ch.B[k].p); } }
// put the lowest body point on y (the legs; the whole body when lying / sitting / kneeling)
function ground(ch, y, whole) {
  ch.g.updateMatrixWorld(true); let lo = 1e9;
  for (const m of bodyMeshes(ch)) { if (!whole && !/Leg$/.test(m.name)) continue; for (const v of verts(m)) lo = Math.min(lo, v.y); }
  if (lo < 1e8) { ch.g.position.y += y - lo; ch.g.updateMatrixWorld(true); }
}

// ------------------------------------------------------------------------------------------------ helpers for the acts
// Daniel carrying Mia (STAGING 0.4): Mia's root rides on Daniel's torso joint (moves with his lean, crouch, jumps).
// o: { dan: {S options}, mia: {S options}, off: [x, y, z] Daniel-local (his back is +Z) at rest }
export function piggy(E, pos, ry, o = {}) {
  const { CH, THREE } = E, d = CH.dan;
  E.S('dan', pos, ry, { carry: 1, carryArms: o.carryArms || PIGGY_CARRY, ...(o.dan || {}) });
  const off = o.off || PIGGY_OFF, tj = d.P.Torso; d.g.updateMatrixWorld(true);
  if (!d._tj0) { // the torso joint's rest position in Daniel-local scene units (measured once, unrotated, standing)
    const g = d.g, sp = g.position.clone(), sr = g.rotation.clone(), sq = tj.quaternion.clone(), spp = tj.position.clone();
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); tj.quaternion.identity(); tj.position.copy(d.base.Torso); g.updateMatrixWorld(true);
    d._tj0 = tj.getWorldPosition(new THREE.Vector3());
    g.position.copy(sp); g.rotation.copy(sr); tj.quaternion.copy(sq); tj.position.copy(spp); g.updateMatrixWorld(true); }
  // his lean = the torso joint's pose rotation (rest = identity, axes = Daniel-local), on top of his facing
  const tq = d.g.quaternion.clone().multiply(tj.quaternion), tp = tj.getWorldPosition(new THREE.Vector3());
  const rel = new THREE.Vector3(off[0], off[1] - d._tj0.y, off[2] - d._tj0.z).applyQuaternion(tq);
  const mp = tp.clone().add(rel);
  const loc = (x, y, z) => new THREE.Vector3(x, y - d._tj0.y, z - d._tj0.z).applyQuaternion(tq).add(tp);   // Daniel-local -> world
  const [ax, ay, az] = o.arms || PIGGY_ARMS;
  // pose her first at his facing (the arm aims are solved in her frame after she is turned with his lean)
  const mo = { ride: 1, rideBack: PIGGY_LEAN, ...(o.mia || {}) };
  const m = E.S('mia', mp, ry, mo);
  m.g.quaternion.copy(tq); m.g.updateMatrixWorld(true);
  E.S('mia', mp, ry, { ...mo, rideAt: [loc(-ax, ay, az), loc(ax, ay, az)], _q: tq });
  return { dan: d, mia: m };
}
// tuned by clearance search (web/test/castdbg.js): worst contact -0.018 (skin touching), Mia torso 0.015 from his back
export const PIGGY_CARRY = [-1.0, 0.25], PIGGY_OFF = [0, 0.56, 0.42], PIGGY_ARMS = [0.44, 1.78, -0.55], PIGGY_LEAN = 0.42;
export function crownProp(E) { const c = E.G.ch_queen_crown.scene.clone(true); c.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); return c; }
// n crowns nested (each band on the pearls of the one below: StackTop 0.445), base at y 0, front +Z (rotate as needed)
export function crownStack(E, n = 3) {
  const g = new E.THREE.Group(); g.name = 'CrownStack';
  for (let k = 0; k < n; k++) { const c = crownProp(E); c.position.y = 0.445 * k; c.rotation.y = k * 0.39; c.name = 'StackCrown' + k; g.add(c); }
  return g;
}
export function armTip(ch, side = 'R') { const THREE = ENG.THREE; const m = bodyMeshes(ch).find(n => /(Right|Left)[ _]Arm$/.test(n.name) && n.name.includes(side === 'R' ? 'Right' : 'Left'));
  ch.g.updateMatrixWorld(true); const vs = verts(m); let lo = null, J = ch.P['Arm' + side].getWorldPosition(new THREE.Vector3()), best = -1;
  for (const v of vs) { const d = v.distanceTo(J); if (d > best) { best = d; lo = v; } } return lo; }
// part(ch, name): one body mesh ('Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'), for clearance()
export function part(ch, k) { const re = { Torso: /_Torso$/, Head: /_Head$/, ArmL: /Left[ _]Arm$/, ArmR: /Right[ _]Arm$/, LegL: /Left[ _]Leg$/, LegR: /Right[ _]Leg$/ }[k]; return bodyMeshes(ch).find(n => re.test(n.name)); }
export function headTop(ch) { const THREE = ENG.THREE; ch.g.updateMatrixWorld(true); let hi = -1e9; const vis = []; ch.P.HeadMesh.traverse(n => { if (n.isMesh) { let o = n, v = true; while (o && o !== ch.g) { if (!o.visible) { v = false; break; } o = o.parent; } if (v) vis.push(n); } });
  for (const m of vis) for (const v of verts(m)) hi = Math.max(hi, v.y); return hi; }
// clearance(a, b): the smallest distance (world units) from any vertex of mesh(es) a to the local bounding box of mesh b (R6 parts
// are boxes, so this is exact for them); negative = a vertex is that deep inside b. a / b: a mesh or an object (all its visible
// meshes). Use it on the contacts STAGING asks for (piggyback, the crown stack, taps).
export function clearance(a, b) {
  const THREE = ENG.THREE, inv = new THREE.Matrix4(), v = new THREE.Vector3(), list = o => { if (o.isMesh) return visibleIn(o) ? [o] : []; const L = []; o.traverse(n => { if (n.isMesh && visibleIn(n)) L.push(n); }); return L; };
  let best = 1e9;
  for (const mb of list(b)) { mb.geometry.computeBoundingBox(); const bb = mb.geometry.boundingBox; mb.updateWorldMatrix(true, false); inv.copy(mb.matrixWorld).invert();
    const sc = new THREE.Vector3().setFromMatrixScale(mb.matrixWorld), k = (sc.x + sc.y + sc.z) / 3;
    for (const ma of list(a)) { if (ma === mb) continue; ma.updateWorldMatrix(true, false); const P = ma.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(ma.matrixWorld).applyMatrix4(inv);
        const dx = Math.max(bb.min.x - v.x, 0, v.x - bb.max.x), dy = Math.max(bb.min.y - v.y, 0, v.y - bb.max.y), dz = Math.max(bb.min.z - v.z, 0, v.z - bb.max.z);
        let d = Math.hypot(dx, dy, dz);
        if (d === 0) d = -Math.min(v.x - bb.min.x, bb.max.x - v.x, v.y - bb.min.y, bb.max.y - v.y, v.z - bb.min.z, bb.max.z - v.z);
        best = Math.min(best, d * k); } } }
  return best;
}
// cloudDist(a, b, step): the smallest vertex-to-vertex distance between two objects' visible meshes (every step-th vertex): for
// round pieces (hats, the knight) where a bounding box is too coarse. ~0 = touching or crossing.
export function cloudDist(a, b, step = 3) {
  const THREE = ENG.THREE, pts = o => { const L = []; o.traverse(n => { if (n.isMesh && visibleIn(n)) { n.updateWorldMatrix(true, false); const P = n.geometry.attributes.position;
    for (let i = 0; i < P.count; i += step) L.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld)); } }); return L; };
  const A = pts(a), Bp = pts(b); let best = 1e9; for (const u of A) for (const v of Bp) { const d = u.distanceToSquared(v); if (d < best) best = d; } return Math.sqrt(best);
}
function visibleIn(n) { let o = n; while (o) { if (!o.visible) return false; o = o.parent; } return true; }
export function gaps(a, b) { const THREE = ENG.THREE; const A = new THREE.Box3().setFromObject(a, true), Bx = new THREE.Box3().setFromObject(b, true);
  const dx = Math.max(0, A.min.x - Bx.max.x, Bx.min.x - A.max.x), dy = Math.max(0, A.min.y - Bx.max.y, Bx.min.y - A.max.y), dz = Math.max(0, A.min.z - Bx.max.z, Bx.min.z - A.max.z);
  return Math.hypot(dx, dy, dz); }

// ------------------------------------------------------------------------------------------------ Mia's hair (s8 FIX r8, kept)
// av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head. The fix (s8 docs): the front curls below the chin go,
// the bangs are cut at the chin with a face window, the long back hair below the nape rides on the TORSO (drawn in behind her
// back), the shoulder curls move back 0.14. Copied verbatim from s8 sets.js miaHair().
function miaHair(E) {
  const { CH, THREE } = E;
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (!mh) return;
  let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed();
  const P = g.attributes.position, nT = P.count / 3;
  const key = new Map(), wid = new Int32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); } wid[i] = w; }
  const par = new Int32Array(key.size).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let t = 0; t < nT; t++) { const a = f(wid[3 * t]), b = f(wid[3 * t + 1]), c = f(wid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
  const comp = new Int32Array(nT), box = new Map();
  for (let t = 0; t < nT; t++) { const c = comp[t] = f(wid[3 * t]); let b = box.get(c); if (!b) box.set(c, b = [9, -9, 9, -9, 9, -9]);
    for (let j = 0; j < 3; j++) { const x = P.getX(3 * t + j), y = P.getY(3 * t + j), z = P.getZ(3 * t + j);
      b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } }
  const kind = c => { const b = box.get(c);
    if (b[3] < -0.5 && b[5] < 0) return 'drop';
    if (b[5] < -0.3 && b[3] > 0.3) return 'bangs';
    if (b[4] > -0.05 && b[2] < -1.5) return 'back';
    if (b[4] > 0.3 && b[3] < -0.4) return 'curl';
    return 'keep'; };
  const keep = [];
  for (let t = 0; t < nT; t++) { const k = kind(comp[t]); if (k === 'drop') continue;
    if (k === 'bangs') { let cx = 0, cz = 0, cy = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { const i = 3 * t + j; cx += P.getX(i) / 3; cy += P.getY(i) / 3; cz += P.getZ(i) / 3; y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
      if (cy < -0.62) continue;
      if (cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.64) continue; }
    keep.push(t); }
  const cy = t => (P.getY(3 * t) + P.getY(3 * t + 1) + P.getY(3 * t + 2)) / 3;
  const onTail = t => { const k = kind(comp[t]); return (k === 'back' || k === 'curl') && cy(t) < -0.6; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const make = list => { const ng = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(list.length * 3 * n);
      list.forEach((t, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[t * 3 * n + j]; }); ng.setAttribute(name, new THREE.BufferAttribute(arr, n, a.normalized)); }
    const Q = ng.attributes.position;
    list.forEach((t, q) => { const k = kind(comp[t]);
      for (let j = 0; j < 3; j++) { const i = 3 * q + j; let x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i);
        if (k === 'back') { const w = sm(-0.45, -0.85, y); x *= 1 - w * 0.34; z = z + w * (0.56 + (z - 0.01) * 0.64 - z); }
        if (k === 'curl') { z += 0.14; x *= 0.92; }
        Q.setXYZ(i, x, y, z); } });
    ng.computeVertexNormals(); ng.computeBoundingSphere(); ng.computeBoundingBox(); return ng; };
  const headL = keep.filter(t => !onTail(t)), tailL = keep.filter(onTail);
  mh.geometry = make(headL);
  const HM = CH.mia.P.HeadMesh, HJ = HM.parent, TM = HJ && HJ.parent;
  if (TM && tailL.length) { const tg = make(tailL); const tail = new THREE.Mesh(tg, mh.material); tail.name = 'MiaHairTail'; tail.castShadow = tail.receiveShadow = true;
    HJ.updateMatrix(); HM.updateMatrix(); mh.updateMatrix(); tail.applyMatrix4(new THREE.Matrix4().multiplyMatrices(HJ.matrix, HM.matrix).multiply(mh.matrix)); TM.add(tail); }
}

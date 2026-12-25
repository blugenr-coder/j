// s14 "Never Climb the Mountain": THE TWO DRAGONS (web/story/dragons14.js), the B "detailed" dragons wired in (dragon port).
// The previous parts-built dragons are kept as dragons14_old.js. The models are the Blender-built skinned GLBs
// (src/models/proto_detailed_dragons.py + proto_detailed_sdf.py -> assets/proto_detailed_{dad,dan}.glb), loaded and shaded by
// proto/detailed/dragonsB.js (top-level await). This module keeps the OLD API the acts use (sets.js: makeDragons(E, { parent,
// home }) -> SET.dragons), maps the old pose option names onto the B rig, and adds the story fx (dragonfx14.js: real fire).
//
//   d = DR.dad (the huge red dragon, Dad: head top meta.h 14.4) / DR.dan (the small blue dragon, Daniel: 3.3, on four legs)
//   d.g.visible = true; d.g.position = the feet; d.g.rotation.y = heading (0 = facing +Z); then d.pose(o) every frame.
//   d.pose(o) (old API, a pure function of o; d.pose(t, o) = the B call):
//     t, wing 0..1 (folded .. spread; = B wings), flap (rad), flapAmp, roar 0..1, jaw (= B mouth), dip 0..1 (bow to drink),
//     gulp 0..1 (ONE swallow: the jaw opens, the lava stream goes in, the glowing bolus runs down the throat, the belly glows),
//     gulps { rate, n, t0 } (repeated swallows), glow, smoke (nostril smoke), spicy (tongue out, tears, blush, steam),
//     brows (Daniel: 0 = singed, mapped to B singe), singe, flour (Dad's chest flour: DEFAULT 0 before line 17, 1 from it, so the
//     L21 "flour on its chest" reveal is not given away), fly / dive / hover (body level / nose down / upright bobbing),
//     clawR / clawL { reach, close, lift } (the fist hold), twist, look [yaw, pitch], squint, blink, sil (silhouette), pop
//   handles: d.palm(k) { p, up, fwd }, d.back() { p, up, fwd }, d.mouth(), d.headPt(), d.chestPt(), d.H, d.S, d.hipY, d.who
//
//   DR = makeDragons(E, { parent, home }) = { dad, dan, fx, holdMia, rideMia, catchOpts, flyAlong, sneeze, sneezeHead, transform,
//     seatOn, boxesOf, sampleVerts }
//   DR.holdMia(d, id, t, o)  Mia in the curled FIST (fingers closed round her by contact: no clipping); after d.pose({ clawR })
//   DR.rideMia(d, id, t, o)  Mia astride Daniel's back (SET.rideDragon is routed here for the B dragons)
//   DR.catchOpts(k, t)       the catch as pose options (the spin, the reach, the fist closing by k 0.9)
//   DR.flyAlong(d, curve, u, t, o)  flies d along a curve (position, heading, pitch, bank)
//   DR.sneeze(k, { id, fire, scale, t }) line 12: a smoke puff from the nose; line 27 (fire): a long FIRE JET from the nose and mouth
//   DR.transform(k, { id, p, ry, t, pose })  Daniel's TRANSFORMATION, k 0..1:
//     0-0.16 the sneeze -> a fire jet; 0.16-0.42 the hands glow (flames lick up) and become blue claws; 0.42-0.72 the wings push out
//     of the hoodie (fire at the roots), he grows; 0.55-0.79 a column of fire rises round him and covers him; 0.79 the swap (inside
//     the fire: no white flash, no ring); 0.79-1 the fire sinks and burns off, the blue dragon is revealed head first.
//     Returns { dragon, rings: { c, fwd, up } } (the glasses: the close-up the staging ends on).
import { build as buildB, makeDragonB, META } from './proto/detailed/dragonsB.js';
import { makeFX, hsh } from './dragonfx14.js';

export const DRAGON_H = { dad: META.dad.h, dan: META.dan.h };
export const KNEE = { value: { x: 0.22, y: 0.22, isVector2: true } };   // (old export, unused by the B shaders)

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const frac = x => x - Math.floor(x);

// the nostrils and the ear-steam points (rest model space, carried by the head bone)
const NOSE = { dad: [0.36, 12.98, 5.45], dan: [0.085, 2.74, 2.27] };
const EAR = { dad: [1.25, 13.7, 3.0], dan: [0.36, 2.98, 1.62] };

// ---------------------------------------------------------------------------------------------- the old option names -> B
function adapt(E, d, FX) {
  const { THREE, v3 } = E;
  const poseB = d.pose, B = d.bones, R = d.REST, who = d.who, S = d.S;
  const headLocal = p => v3(...p).applyMatrix4(R.head.Mi);
  const nosL = [headLocal(NOSE[who]), headLocal([-NOSE[who][0], NOSE[who][1], NOSE[who][2]])];
  const earL = [headLocal(EAR[who]), headLocal([-EAR[who][0], EAR[who][1], EAR[who][2]])];
  const id = who;
  const sm = [0, 1, 2, 3, 4, 5, 6, 7].map(i => FX.smoke(id + 'nos' + i, i));
  const lava = FX.lava(id + 'gulp'), lavaGl = FX.glow(id + 'gulpgl'), drops = FX.embers(id + 'drops', 24);
  d.isB = true;
  d.poseB = poseB;
  d.J = { head: B.head };
  d.fingerMeshes = () => [];
  d.bodyMeshes = () => [d.meshes.body];
  d.mat = d.mats; d.root = d.model;
  d.headFwd = () => { const q = B.head.getWorldQuaternion(new THREE.Quaternion()).multiply(R.head.Qw.clone().invert()); return v3(0, 0, 1).applyQuaternion(q); };
  d.opts = o => {
    const t = o.t || 0, m = { ...o };
    let w = o.wings ?? o.wing; const hv = o.hover || 0, fl = o.fly || 0;
    if (hv || fl) w = Math.max(w ?? 0, hv, fl);
    if (o.roar) w = Math.max(w ?? 0.15, o.roar * 0.6);
    if (w !== undefined) m.wings = w;
    if (o.flap === undefined && hv > 0) m.flap = t * (who === 'dad' ? 3.6 : 5.2);
    if (o.jaw) m.mouth = Math.max(o.mouth ?? 0, o.jaw);
    if (o.gulp === undefined && o.gulps) { const ph = (t - (o.gulps.t0 || 0)) * o.gulps.rate; m.gulp = ph < 0 || ph >= (o.gulps.n ?? 1e9) ? undefined : Math.max(1e-3, frac(ph)); }
    if (o.singe === undefined && o.brows !== undefined && who === 'dan') m.singe = 0.4 * (1 - cl(o.brows));
    if (o.flour === undefined) m.flour = who === 'dad' && E.CUR && E.CUR.i >= 17 ? 1 : 0;
    delete m.wing; delete m.gulps; delete m.jaw; delete m.brows;
    return m; };
  d.pose = (a, b) => {
    if (typeof a === 'number') { poseB(a, b || {}); return; }
    const o = a || {}, t = o.t || 0, m = d.opts(o);
    poseB(t, m);
    if (!d.g.visible || (o.sil ?? 0) > 0.5) return;
    // ---- nostril smoke (o.smoke) + the spicy steam from the ears (wisps on a loop: a pure function of t)
    const spicy = o.spicy || 0, sk = cl(Math.max(o.smoke || 0, spicy * 0.8));
    if (sk > 0.01) { const HM = B.head.matrixWorld, up = v3(0, 1, 0), hf = d.headFwd();
      sm.forEach((s, i) => { const ear = i >= 4 && spicy > 0.2, side = i % 2; if (i >= 4 && !ear) return;
        const u = frac(t * (ear ? 0.9 : 0.6) + i * 0.27 + (ear ? 0.13 : 0)), base = (ear ? earL : nosL)[side].clone().applyMatrix4(HM);
        const p = base.addScaledVector(up, u * S * (ear ? 1.4 : 2.2)).addScaledVector(hf, (ear ? -0.2 : 0.6) * u * S);
        s.set(p, S * (ear ? 0.25 + 0.7 * u : 0.3 + 1.3 * u), sk * (ear ? 0.7 : 0.8) * Math.sin(Math.PI * u), i * 1.3 + u, ear ? 0xf4f4f8 : 0x9a979e); }); }
    // ---- the gulp: the jaw is open (k 0.02-0.26): a lava stream rises from the lava under the snout into the mouth, then is
    // sucked up after it (the bottom end follows it in); a few drops fall off it; the mouth glows
    const gk = m.gulp > 0 ? cl(m.gulp) : 0, dip = o.dip || 0;
    if (gk > 0.015 && gk < 0.27 && (dip > 0.2 || o.lava)) { const mo = d.mouth(), hf = d.headFwd();
      const src = mo.clone().addScaledVector(hf.setY(0).normalize(), 0.5 * S); src.y = (o.lavaY ?? d.g.position.y) + 0.05 * S;
      const up = ss(0.015, 0.1, gk), suck = ss(0.13, 0.26, gk), top = src.clone().lerp(mo, up), bot = src.clone().lerp(mo, suck * 0.98);
      const r = (who === 'dad' ? 0.75 : 0.16) * (1 - 0.5 * suck) * (0.9 + 0.1 * Math.sin(t * 23));
      if (top.distanceTo(bot) > 0.05 * S) lava.set(bot, top, r, 1, t);
      lavaGl.set(top, r * 7, 0.55 * up * (1 - ss(0.2, 0.27, gk)), 0xff7020);
      drops.set(i => { const h = hsh(i, 2.1), u = frac(t * 1.3 + h), y0 = bot.y + (top.y - bot.y) * hsh(i, 5.5); const q = bot.clone().lerp(top, (y0 - bot.y) / Math.max(1e-3, top.y - bot.y));
        q.x += (hsh(i, 3) - 0.5) * r * 2.2; q.z += (hsh(i, 4) - 0.5) * r * 2.2; q.y -= u * u * 3 * S; if (q.y < src.y) return null;
        return { p: q, size: r * 0.5, a: 0.9 * (1 - u), c: [1, 0.32, 0.04] }; }, up); }
  };
  d.pose({ t: 0 });
  return d;
}

export function makeDragon(E, who = 'dad') { return adapt(E, makeDragonB(E, who), makeFX(E, E.scene)); }

// ---------------------------------------------------------------------------------------------- the pair + the story helpers
export function makeDragons(E, o = {}) {
  const { THREE, v3, PI } = E;
  const parent = o.parent || E.scene, home = o.home || (x => x);
  const FX = makeFX(E, parent, null);
  // every fx part is hidden by reset() (home(.., false)) and shown again by its own set() in the frame that uses it
  const regAll = () => FX.root.children.forEach(c => { if (!c.userData.homed) { c.userData.homed = 1; home(c, false); } });
  const DR = buildB(E, { parent });
  const { dad, dan } = DR;
  adapt(E, dad, FX); adapt(E, dan, FX);
  for (const d of [dad, dan]) { home(d.g, false); }
  DR.fx = FX.root; DR.FX = FX;
  const T_ = so => so.t ?? (E.CUR && E.CUR.T !== undefined ? E.CUR.T : 0);

  // ---- the R6 head: the nose point, the mouth point, the face's forward / up (world; the head joint's frame: R6 faces local -Z)
  const face = id => { const ch = E.CH[id]; ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox;
    const c = hm.localToWorld(bb.getCenter(v3())), ws = hm.getWorldScale(v3()), sz = bb.getSize(v3()).multiply(ws);
    const q = (ch.P.Head || hm).getWorldQuaternion(new THREE.Quaternion()), fwd = v3(0, 0, -1).applyQuaternion(q).normalize(), up = v3(0, 1, 0).applyQuaternion(q).normalize();
    const dep = Math.min(sz.x, sz.z) * 0.5, hgt = sz.y;
    return { c, fwd, up, nose: c.clone().addScaledVector(fwd, dep * 1.02).addScaledVector(up, -hgt * 0.06), mouth: c.clone().addScaledVector(fwd, dep * 1.0).addScaledVector(up, -hgt * 0.24), h: hgt }; };
  DR.face = face;

  // ---- the human sneeze (12: a smoke puff; 27: FIRE). k 0..1 over ~1 s; the puff / jet leaves at k 0.32. Poses nothing but the fx
  DR.sneezeHead = k => (k < 0.3 ? -0.35 * ss(0, 0.3, k) : 0.5 * ss(0.3, 0.38, k) * (1 - ss(0.5, 0.9, k)) - 0.35 * (1 - ss(0.3, 0.36, k)));
  const snzSmoke = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => FX.smoke('snz' + i, i));
  const fireJets = (F, kk, sc, t, key, o = {}) => {
    const dn = F.fwd.clone().addScaledVector(F.up, -0.08).normalize(), dm = F.fwd.clone().addScaledVector(F.up, -0.22).normalize();
    FX.jet(key + 'N').set(F.nose, dn, kk, { t, len: 1.75 * sc, rad: 0.2 * sc, smoke: o.smoke ?? 0.8 });
    FX.jet(key + 'M').set(F.mouth, dm, cl(kk * 1.04 - 0.02), { t: t + 0.37, len: 1.45 * sc, rad: 0.24 * sc, smoke: 0.3 }); };
  DR.sneeze = (k, so = {}) => { const id = so.id || 'dan'; if (k <= 0.32 || k >= 1) { regAll(); return; } const F = face(id), t = T_(so), kk = (k - 0.32) / 0.68;
    if (so.fire) fireJets(F, kk, so.scale ?? 1.6, t, 'snzF');
    else { const sc = (so.scale ?? 1) * F.h * 0.62;   // a puff of grey smoke out of the nose: a burst forward, then it rolls up and spreads
      snzSmoke.forEach((s, i) => { const lag = i * 0.045, u = cl((kk - lag) / (1 - lag)); if (u <= 0 || u >= 1) return;
        const sd = v3().crossVectors(F.fwd, F.up).normalize(), a = (hsh(i, 1) - 0.5) * 2, b = hsh(i, 2);
        const p = F.nose.clone().addScaledVector(F.fwd, sc * (0.25 + 1.6 * Math.pow(u, 0.45))).addScaledVector(sd, a * sc * 0.55 * u).add(v3(0, sc * (0.15 * b + 1.1 * u * u), 0));
        s.set(p, sc * (0.35 + 1.25 * Math.pow(u, 0.7)) * (0.8 + 0.4 * b), 0.8 * ss(0, 0.08, u) * (1 - ss(0.45, 1, u)), i * 1.9 + u * (a > 0 ? 1 : -1), 0xc9c7cd); }); }
    regAll(); };

  // ---- the catch as pose options: k 0..1 (the spin, the reach, the hand open, the fist closing round her by 0.9)
  DR.catchOpts = (k, t = 0) => ({ twist: -0.5 * (1 - ss(0.0, 0.45, k)), clawR: { reach: 0.25 + 0.75 * ss(0.05, 0.5, k), close: ss(0.5, 0.9, k) },
    look: [-0.3 * ss(0.3, 1, k), 0.25 * ss(0.3, 1, k)], neck: { lift: -0.2 * ss(0.3, 1, k), yaw: -0.25 * ss(0.3, 1, k) }, wing: 0.3 });
  // ---- Mia in the fist (B: contact-solved grip) + the old report field
  const holdB = DR.holdMia;
  DR.holdMia = (d, id = 'mia', t = 0, ho = {}) => { const r = holdB(d, id, t, ho); r.clash = []; return r; };
  // ---- SET.rideDragon (cast14.js) is shape-based (sphere / capsule parts: it finds none on a skinned mesh): for the B dragons it
  // is routed to DR.rideMia (the B seat, clip-checked). Whatever cast14 assigns later is kept for any other dragon.
  { const SET = E.SET; let orig = SET.rideDragon;
    const ride = (id, d, t, ro = {}) => (d && d.isB ? Object.assign(DR.rideMia(d, id, t, { face: ro.face, wave: (ro.wave || 0) > 0.5 }), { lift: 0, depth: null }) : orig && orig(id, d, t, ro));
    Object.defineProperty(SET, 'rideDragon', { configurable: true, get: () => ride, set: v => { orig = v; } }); }

  // ---- a fly path: along a curve (u 0..1), heading along the tangent, pitched with it, banked into turns
  DR.flyAlong = (d, curve, u, t, fo = {}) => { const p = curve.getPointAt(cl(u)), a = curve.getTangentAt(cl(u - 0.01)), b = curve.getTangentAt(cl(u + 0.01));
    const h = Math.atan2(a.x + b.x, a.z + b.z), pitch = -Math.asin(cl((a.y + b.y) / 2, -1, 1)) * 0.8, turn = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);
    d.g.visible = true; d.g.position.copy(p).add(v3(0, -d.hipY, 0)); d.g.rotation.order = 'YXZ';
    d.g.rotation.set(pitch * (fo.pitchK ?? 1), h, cl(-turn * 18, -0.6, 0.6) * (fo.bankK ?? 1));
    d.pose({ t, fly: 1, wing: 1, flap: fo.flap ?? t * (d.who === 'dad' ? 4 : 5.5), dive: fo.dive || 0, ...(fo.pose || {}) }); return p; };

  // ---- Daniel's TRANSFORMATION ---------------------------------------------------------------------------------------------
  // the wings that push out of the hoodie: a third Daniel rig showing only its wing membranes, its back to the boy's back
  const mini = makeDragonB(E, 'dan'); parent.add(mini.g); home(mini.g, false);
  for (const [n, m] of Object.entries(mini.meshes)) m.visible = n === 'membrane';
  DR.mini = mini;
  // the claws the hands become: a blue scaly paw + 3 hooked ivory claws + a thumb claw, per hand (built once)
  const pawMat = new THREE.MeshStandardMaterial({ color: 0x3f8fe6, roughness: 0.5 }), clawMat = new THREE.MeshStandardMaterial({ color: 0xf3ecdc, roughness: 0.35 });
  const clawGeo = (() => { const c = new THREE.QuadraticBezierCurve3(v3(0, 0, 0), v3(0, -0.22, 0), v3(0, -0.34, -0.16)); const g = new THREE.TubeGeometry(c, 10, 0.05, 8, false);
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const tt = Math.floor(i / 9) / 10, k = 1 - 0.92 * tt; const pt = c.getPoint(tt); P.setXYZ(i, pt.x + (P.getX(i) - pt.x) * k, pt.y + (P.getY(i) - pt.y) * k, pt.z + (P.getZ(i) - pt.z) * k); }
    g.computeVertexNormals(); return g; })();
  const paws = ['ArmL', 'ArmR'].map(k => { const g = new THREE.Group(); g.name = 'paw' + k; parent.add(g); home(g, false);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), pawMat); pad.scale.set(1.08, 0.5, 1.08); pad.position.y = -0.05; pad.castShadow = true; g.add(pad);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(clawGeo, clawMat); c.position.set((i - 1) * 0.3, -0.12, -0.32); c.rotation.y = (i - 1) * 0.18; c.castShadow = true; g.add(c); }
    const th = new THREE.Mesh(clawGeo, clawMat); th.position.set(k === 'ArmR' ? -0.42 : 0.42, -0.05, -0.1); th.rotation.set(0.2, 0, k === 'ArmR' ? -0.8 : 0.8); th.scale.setScalar(0.8); g.add(th);
    return g; });
  DR.paws = paws;
  const SWAP = 0.79;
  DR.transform = (k, to = {}) => { const id = to.id || 'dan', t = to.t || 0, p = to.p, ry = to.ry ?? PI, Tg = T_({}); const dRy = ry - PI;
    const fc = ss(0.6, 0.77, k) * (1 - ss(0.84, 0.98, k));     // the fire column round him (covers 0.74-0.86)
    const out = { dragon: k >= SWAP };
    if (k < SWAP) {   // ---- the boy
      const sneezeK = cl(k / 0.16), handK = ss(0.16, 0.3, k), clawK = ss(0.2, 0.4, k), wingK = ss(0.42, 0.72, k), grow = 1 + 0.32 * ss(0.5, 0.8, k);
      const po = { t, calm: true, face: k < 0.16 ? (k < 0.05 ? 'scared' : 'closed') : k < 0.42 ? 'shock' : 'happy' };
      if (k >= 0.16 && k < 0.45) Object.assign(po, { hold: 0.9 * handK });
      if (k >= 0.45) Object.assign(po, { armsUp: 0.35 + 0.4 * wingK });
      const ch = E.S(id, p, ry, po); ch.g.scale.setScalar(grow);
      const rotJ = (kk, x) => ch.P[kk].quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0)));
      if (k < 0.16) rotJ('Head', -DR.sneezeHead(sneezeK)); else if (k < 0.45) rotJ('Head', 0.35 * handK);
      ch.g.updateMatrixWorld(true);
      if (k < 0.16) fireJets(face(id), cl((k - 0.035) / 0.125), 1.6, Tg, 'trF');   // (only before the hands: line 28 starts at k 0.18)
      // the hands: flames lick up round them (the glow), the paws + claws grow out of them
      const hg = ss(0.16, 0.24, k);
      ['ArmL', 'ArmR'].forEach((a, i) => { const P = ch.P[a], hp = P.localToWorld(v3(a === 'ArmR' ? 0.5 : -0.5, -1.55, 0)), q = P.getWorldQuaternion(new THREE.Quaternion());
        const g = paws[i], aws = P.getWorldScale(v3()).x; if (clawK > 0.01) { g.visible = true; g.position.copy(hp); g.quaternion.copy(q); g.scale.setScalar(Math.max(1e-3, clawK) * aws * 0.95 * (1 + 0.08 * Math.sin(t * 9 + i) * (1 - clawK))); }
        const pu = 0.85 + 0.15 * Math.sin(t * 13 + i * 2);
        FX.glow('hand' + i).set(hp, 1.5 * hg * pu * grow, 0.75 * hg * (1 - 0.5 * fc), 0xff9a40);
        FX.tongue('hand' + i).set(hp.clone().add(v3(0, 0.05 * grow, 0)), v3(0, 1, 0), 0.8 * grow * (0.8 + 0.2 * pu), 0.3 * grow, hg * (1 - 0.55 * clawK) * (1 - 0.5 * wingK), Tg + i * 3.1, { seed: i * 5 });
        FX.embers('hand' + i, 16).set(j => { const u = frac(Tg * 0.8 + hsh(j, i + 1)); return { p: hp.clone().add(v3((hsh(j, 2) - 0.5) * 0.5, -0.1 + 1.3 * u, (hsh(j, 3) - 0.5) * 0.5).multiplyScalar(grow)), size: 0.03 * grow, a: Math.sin(Math.PI * u), c: [1, 0.6, 0.2] }; }, hg); });
      // the wings push out of the hoodie (the upper back), fire burning through at the roots
      if (wingK > 0) { const T = ch.P.Torso; T.updateMatrixWorld(true); const tq = T.getWorldQuaternion(new THREE.Quaternion());
        const bp = T.localToWorld(v3(0, 0.55, 0.62));   // the upper back (R6 back = local +Z)
        const Xb = v3(1, 0, 0).applyQuaternion(tq), Yb = v3(0, 1, 0).applyQuaternion(tq), Zb = v3(0, 0, 1).applyQuaternion(tq);
        const M = new THREE.Matrix4().makeBasis(Xb.clone().negate(), Zb, Yb);   // mini: x -> -X, dorsal y -> the boy's back, head z -> up
        mini.g.visible = true; mini.g.quaternion.setFromRotationMatrix(M); mini.g.position.set(0, 0, 0); mini.g.scale.setScalar((0.3 + 0.55 * wingK) * grow);
        mini.pose(t, { wings: 0.4 + 0.6 * wingK, flap: t * 6, flapAmp: 0.3 * wingK, breathe: 0, blink: false });
        mini.g.updateMatrixWorld(true); const wc = mini.bones.wingUp_L.getWorldPosition(v3()).lerp(mini.bones.wingUp_R.getWorldPosition(v3()), 0.5);
        mini.g.position.add(bp.clone().sub(wc));
        const rk = ss(0.42, 0.5, k) * (1 - ss(0.6, 0.72, k));
        for (const s of [-1, 1]) FX.tongue('root' + s).set(bp.clone().addScaledVector(Xb, 0.35 * s * grow), Yb.clone().addScaledVector(Zb, 0.6).normalize(), 0.9 * grow, 0.3 * grow, rk, Tg + s, { seed: 9 + s }); }
      if (fc > 0.97) ch.g.visible = false;
    } else {          // ---- the blue dragon (the fire sinks off him; the inner lava glow fades)
      const u = ss(SWAP, 1.0, k); dan.g.visible = true; dan.g.position.copy(p); dan.g.rotation.set(0, dRy, 0);
      dan.pose({ t, wing: 0.25 + 0.45 * ss(0.84, 1, k), brows: 1, glow: 0.7 * (1 - u), pop: 0.9 + 0.1 * (1 - Math.pow(1 - u, 3)), look: [0, -0.1 * (1 - u)], ...(to.pose || {}) });
      const c = dan.bones.eye_L.getWorldPosition(v3()).lerp(dan.bones.eye_R.getWorldPosition(v3()), 0.5);
      out.rings = { c, fwd: dan.headFwd(), up: v3(0, 1, 0) };
      // the burst of embers as the fire lets go of him
      const bu = ss(SWAP, 0.86, k) * (1 - ss(0.9, 1, k));
      FX.embers('burst', 56).set(j => { const a = hsh(j, 1) * PI * 2, sp = 0.6 + 2.2 * hsh(j, 2), uu = ss(SWAP, 1, k);
        return { p: p.clone().add(v3(Math.cos(a) * sp * (0.4 + uu * 1.6), 0.4 + 3.2 * hsh(j, 3) + uu * 1.5, Math.sin(a) * sp * (0.4 + uu * 1.6))), size: 0.05 + 0.05 * hsh(j, 4), a: 0.9 * (1 - uu * 0.7), c: [1, 0.6 * hsh(j, 5) + 0.3, 0.15] }; }, bu);
    }
    // ---- the column of fire: tongues on a ring + three in the middle; they rise (0.55-0.76), burn, then sink to the ground and
    // let go upward (0.84-0.98): the reveal goes from the head down
    if (fc > 0.003) { const grow = 1 + 0.32 * ss(0.5, 0.8, k), H0 = 2.2 * grow + 1.4, rise = ss(0.6, 0.75, k), sink = ss(0.84, 0.98, k);
      for (let i = 0; i < 11; i++) { const ring = i < 8, a = i / 8 * PI * 2 + 0.4 + 0.15 * Math.sin(t * 1.7 + i), R = ring ? 0.95 + 0.35 * hsh(i, 7) : 0.25 * (i - 9);
        const h = H0 * (ring ? 0.75 + 0.35 * hsh(i, 3) : 1.15) * (0.35 + 0.65 * rise) * (1 - 0.85 * sink) * (0.92 + 0.08 * Math.sin(t * 7 + i));
        const base = p.clone().add(v3(Math.cos(a) * R * grow, -0.1, Math.sin(a) * R * grow));
        FX.tongue('col' + i).set(base, v3(Math.sin(a) * 0.1 * (ring ? -1 : 0), 1, Math.cos(a) * 0.1 * (ring ? -1 : 0)).normalize(), h, (ring ? 0.8 : 1.05) * grow, fc * 1.15, Tg * 1.1 + i * 2.3, { seed: i * 3.7, speed: 3.2, base: 0.05 * sink }); }
      FX.glow('col').set(p.clone().add(v3(0, H0 * 0.45, 0)), H0 * 2.6, 0.5 * fc, 0xff7a2a);
      FX.embers('col', 64).set(j => { const u = frac(Tg * (0.45 + 0.3 * hsh(j, 1)) + hsh(j, 2)), a = hsh(j, 3) * PI * 2 + u * 2, R = 0.4 + 1.6 * hsh(j, 4);
        return { p: p.clone().add(v3(Math.cos(a) * R * (1 + u * 0.6), u * H0 * 1.6, Math.sin(a) * R * (1 + u * 0.6))), size: 0.04 + 0.05 * hsh(j, 5), a: Math.sin(PI * u), c: [1, 0.55 + 0.3 * hsh(j, 6), 0.15] }; }, fc); }
    regAll();
    return out; };
  regAll();
  return DR;
}

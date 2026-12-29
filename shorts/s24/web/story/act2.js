// s24 "Get To The Bank" - ACT 2 (lines 13-25 = docs/shotlist.md S24-S42): the library + Mia (headphones), MIA! OUT! NOW!, the
// ground jumps + the gate bursts, the Ram up close, the grab + the run down (the count, the stomped book), Mr. Platt's wheel, Dad's
// arm in the gap, the truck + the squeaky-toy panting, the last ones outside (frame 0 repeated), the shadow.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl24.js LN[13..25] (the runnable shot list), self-contained (docs/ACT_NOTES.md): world24 + the GLB Ram are
// built idempotently (guards on SET.T24.truck / SET.door24 and SET.RAMG24, as sl24.js), nothing else is created at build.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the USER'S
// REAL RECORDING: docs/VOICE_24_INSTALLED.md, never touched), never seconds. Lenses are re-solved every frame and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top. NO UI except the one-word captions.
import { world24, LAYOUT24, gh24 } from './m24/world24.js';
import { ram24g } from './m24/creature24.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #24 world + the Ram
  const T24 = SET.T24 && SET.T24.truck && SET.door24 ? SET.T24 : world24(E);
  const RAM = SET.RAMG24 || (SET.RAMG24 = ram24g(E, {}));
  const tn = SET.tn, L24 = LAYOUT24, T0 = tn(0, 0, 0);
  // (hunt2) THE GATE CROSSBAR: world24's gateBurst24 flies the whole 13.6 m bar south at 9 m/s, just ahead of the Ram galloping at
  // 9.5 m/s: it went through the Ram's legs, chest and mane for 1.5 s and then lay across the road under its hooves (L15-L16). It now
  // SNAPS in two on the burst and each half stays bolted to its own leaf, swinging open with it (the leaves are what the Ram bursts
  // through); the flying bar is hidden in act2. Installed once, as a wrapper of SET.gate24 (a pure function of k, so every act gets
  // the same: the halves show exactly when the whole bar is off, k >= 0.05). Announced in docs/HUNT_NOTES.md.
  if (!SET._barHalves24 && T24.gateBar && T24.leaves) { const bar = T24.gateBar;
    const hs = T24.leaves.map((piv, i) => { const sx = i === 0 ? -1 : 1, m = bar.clone(); m.name = 'GateBarHalf' + (sx < 0 ? 'W' : 'E'); m.scale.x = 0.5;
      m.position.set(-sx * 3.45, bar.position.y, bar.position.z - piv.position.z); m.rotation.set(0, 0, 0); m.visible = false; piv.add(m); return m; });
    const g0 = SET.gate24; SET.gate24 = (k = 0) => { g0(k); for (const m of hs) m.visible = k >= 0.05; }; SET._barHalves24 = hs; SET.gate24(0); }
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end, NX = i => (i + 1 < TM.length ? TM[i + 1].start : TM[i].end + 1.8);
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const pos = id => CH[id].g.position.clone();
  const mid = ids => ids.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / ids.length);
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  // a lens round a subject point: az 0 = from the SOUTH (+z, the bank side), 90 = from the east (+x); el up; d metres
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.clone().sub(T0).toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const SOUTH = PI, NORTH = 0, EAST = -PI / 2, WEST = PI / 2;   // R6 ry: 0 faces -z (north, uphill), PI faces the bank
  // the GROUND: people stand on the raycast top of the static world (cast24 SET.gyRay24: cobbles, walks, the bank steps + platform,
  // the box pile, the ledge); the Ram's hooves on the analytic profile (street grade + walks + the four steps), as its proof page
  const gyW = (x, z) => SET.gyRay24(x, z);
  const gp = (x, z) => { const w = tn(x, 0, z); return v3(w.x, gyW(w.x, w.z), w.z); };
  const gyR = (x, z) => { const zl = z - T0.z, xl = x - T0.x; if (zl >= 171 && zl < 176.5 && Math.abs(xl) < 9.8) return T0.y + 0.3 * Math.min(4, Math.floor(zl - 171) + 1); return T0.y + gh24(zl) + (zl < 140 && Math.abs(xl) > 6 ? 0.15 : 0); };
  const rp = (x, z) => tn(x, gyR(tn(x, 0, z).x, tn(x, 0, z).z) - T0.y, z);         // a Ram ground point
  const hy = (z, h) => tn(0, gh24(z) + h, 0).y - T0.y;                              // a lens height h over the street at z (town y)
  const L = (x, h, z) => tn(x, hy(z, h), z);                                         // a town point h over the street (lenses)
  const PLAT = L24.bank.platY;
  const DOOR = () => SET.doorC24();
  const st = (id, p, ry, t, mood = 'calm', o = {}) => { if (!CH[id]) return null; return SET.stand24(id, p.clone(), ry, t, mood, { gy: gyW, ...o }); };
  const run = (id, p0, ry, t, o = {}) => CH[id] ? SET.run24(id, p0, ry, t, { gy: gyW, ...o }) : null;
  const torsoC = id => CH[id].P.Torso.getWorldPosition(v3());
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i] && i !== 'v19');
  const DUSK = { look: 'fdusk' }, NIGHT = { look: 'fnight' }, DAY = { look: 'fday' };
  // flashbacks (7, 28, 29, 34 half): the look's 2D grade desaturated for that frame only (restored at the top of every frame)
  const SAT0 = {}; for (const k of ['fdusk', 'fnight', 'fday']) if (E.LOOKS[k]) SAT0[k] = E.LOOKS[k].sat;
  const satRestore = () => { for (const k in SAT0) E.LOOKS[k].sat = SAT0[k]; };
  // the door mirror: SUBTLE before 26 (a dark warped shape only), CLEAR from 26 (STAGING.md A)
  const DIM = { refl: 0.3, warp: 0.6, blur: 0.5 }, CLEAR = { refl: 0.92, warp: 0.25, blur: 0.0 };
  const DIMd = { ...DIM, dent: 1 }, CLEARd = { ...CLEAR, dent: 1 };   // the dent from line 1 stays from line 2 on
  const lineOf = id => (CH[id] ? id : null);
  // (hunt2) HOOKLENS = act1's frame-0 lens (docs/ACT_NOTES.md "HOOK CHANGES"): P = tn(6.8, 7.0, z), L = tn(-2.0, 4.0, z + 19), fov 84,
  // lmax 30, trucking 1.5 m/s slower than the Ram. At the hook z = 139.97 + 5.5 tau with the Ram's root at 138.35 + 7 tau, i.e. the
  // lens rides at root + 1.62 - 1.5 tau: L24 uses that same relation on its own clock (tau = t - ST(24)). (The old sl24 lens rode the
  // Ram's head: a horn at the edge, the Ram did not read, the kids small and cut at the frame's bottom left.)
  // (QA gate r3) act1's frame-0 lens was replaced (Mrs. Dove ~5 % of the frame, the Ram only a horn at the edge): it now rides low
  // off the Ram's RIGHT (west) shoulder, 3 m ahead of its root, rising and easing west; L24 uses the same lens on its own clock, keeping
  // up with the head (the Ram closes on the kids), fov 80 as at the hook.
  const HOOKLENS = (rootZ, tau) => { const z = rootZ + 4.0 - 0.6 * tau; return { P: tn(-4.5 - 0.9 * tau, 3.3 + 0.5 * tau, z), L: tn(2.2, 8.0 - 0.6 * tau, z + 14) }; };   /* look raised: the kids run below the caption line (it sat on Daniel's head) */
  // ================================================================================================ ACT 2 (lines 13-25)
  // the library window: its glass plane (the nook seat behind), Daniel on the walk outside
  // the library (room-local RL: x along the window, y up from the room floor, z INTO the room: glass z 0, the nook cushion z 0.64,
  // the shelves z 3.3, the back wall z 3.6, side walls x +-3.6, ceiling y 4.85): lenses inside stay in x +-3.2, z 1.0..2.9
  const RL = (x, y, z) => { const r = T24.shops.LIBRARY.room; r.updateMatrixWorld(true); return r.localToWorld(v3(x, y, z)); };
  const nook = () => { const n = T24.nook; const seat = n.grp.localToWorld(n.local.clone()); const o = RL(0, 0, -1).sub(RL(0, 0, 0)).normalize();
    const gc = RL(0.7, 0, -0.03), gyO = SET.gyRay24(gc.x + o.x * 0.6, gc.z + o.z * 0.6); gc.y = gyO + 1.5;
    return { seat, nOut: o, ryM: Math.atan2(o.x, o.z) + 0.25, ryIn: Math.atan2(o.x, o.z), glass: gc, outside: v3(gc.x + o.x * 0.75, gyO, gc.z + o.z * 0.75) }; };
  // (act2) plant a standing child on the paving under each foot (qa22's own test): the library walk slopes, and the flat R6 feet on
  // the stand helper's single ground height left one heel 3.2 cm in it / the other foot 3.2 cm over it (qa22 sink / float, L13 + L15).
  // Visible static meshes near the spot are collected once per spot.
  const VIS = new Map(), rcV = new THREE.Raycaster();
  const plantVis = (id, key) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const los = [];
    for (const k of ['LegL', 'LegR']) { const m = ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh); if (!m) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; let lo = null;
      for (let i = 0; i < 8; i++) { const q = m.localToWorld(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); if (!lo || q.y < lo.y) lo = q; } los.push(lo); }
    if (!los.length) return 0;
    if (!VIS.has(key)) { const cm = new Set(); for (const c of Object.keys(CH)) CH[c].g.traverse(n => cm.add(n)); const bx = new THREE.Box3(los[0].clone().add(v3(-3, -3, -3)), los[0].clone().add(v3(3, 3, 3))), L0 = [];
      E.scene.traverseVisible(n => { if (!n.isMesh || n.isSkinnedMesh || cm.has(n) || n.isInstancedMesh && !n.count) return; const mt = [].concat(n.material)[0];   // (glow pools / decals skipped as qa22 does)
        if (!mt || mt.side === THREE.BackSide || mt.transparent && (mt.opacity < 0.6 || mt.depthWrite === false) || mt.blending === THREE.AdditiveBlending) return; if (new THREE.Box3().setFromObject(n).intersectsBox(bx)) L0.push(n); }); VIS.set(key, L0); }
    // each leg's lowest corner against the paving under THAT corner (the library walk slopes: one heel was 3.2 cm inside it), the worse leg set to 0
    let best = null; for (const lo of los) { rcV.set(v3(lo.x, lo.y + 0.35, lo.z), v3(0, -1, 0)); rcV.near = 0; rcV.far = 4; const h = rcV.intersectObjects(VIS.get(key), false)[0]; if (!h) continue; const g = lo.y - h.point.y; if (best === null || g < best) best = g; }
    if (best === null) return 0; ch.g.position.y -= best; ch.g.updateMatrixWorld(true); return best; };
  const miaNook = (t, phones = true) => { const N = nook(); SET.nook24('mia', N.seat, N.ryM, t, { phones }); SET.phones24(phones); return N; };   // (act2) no SET.book24 here: nook24's holdBook21 red book is the one she reads (a 2nd book in her fist cut her thigh, qa22 178 fr)
  // L13 "Library. Mia's at the window, headphones on, reading. She hasn't heard a thing." Daniel runs up the walk to the big library
  // window; "headphones": through the glass: Mia in the nook (big pink headphones, red book, legs swinging), oblivious
  // (act2) Daniel runs up the walk 1.9 m off the glass (a bench stands at x -9, z 22-24: the old path ran over it, qa22 air 0.9 m),
  // slows over 0.6 s to a stop outside the window at 'headphones' - 0.3, and turns to the glass (WEST: the old turn faced away)
  const tA13 = () => W(13, 'headphones') - 0.3, STOP13 = () => gp(-7.75, 19.3);
  const s13 = t => { const tB = tA13() - 0.6, u = Math.max(0, Math.min(t, tA13()) - tB); return 3.4 * (Math.min(t, tB) - ST(13)) + 3.4 * (u - u * u / 1.2); };
  const dan13 = t => { const S = s13(tA13() + 1), p0 = STOP13().clone().add(v3(0, 0, S)), tA = tA13();
    const runA = tt => () => run('dan', p0, NORTH, tt - ST(13), { dist: s13(tt), mood: 'brave' });   // (act2) no amp ramp: it switched the run clip's arm phase (qa22 snaps 46.7-47.1)
    const standB = () => { const p = STOP13(); st('dan', p, WEST, t, 'scared', { gy: (x, z) => SET.gyRay24(x, z, p.y + 1.5) }); plantVis('dan', 'stop13'); };   // (act2) the ray ground: gp's height map is 3 cm under the walk here (qa22 float)
    if (t < tA) runA(t)(); else { SET.mix22(['dan'], ramp(t, tA, 0.45), runA(tA), standB); plantVis('dan', 'stop13'); } };   // (act2) the run->stand blend sank his feet 7 cm: re-planted
  LN[13] = { ...DUSK, stage: (t, tag) => { miaNook(t); dan13(t); return {}; }, subs: [
    // the walk ahead of him (north-east of the window), looking back down the street: he runs at the lens, the big LIBRARY window
    // on the right with Mia small in it, and stops at the glass
    sp('arrive', 0, (A, t) => { const d = head('dan'); return mv(gp(-4.9, 13.2).add(v3(0, 2.1, 0)), d.clone().add(v3(0, -0.5, 0)), gp(-5.3, 14.6).add(v3(0, 1.9, 0)), d.clone().add(v3(-0.6, -0.55, 0)), ST(13), W(13, 'headphones'))(t); }, { drift: DS, wide: 25, fov: 72 }),
    sp('glass', 'headphones', (A, t) => { const N = nook(); return mv(RL(1.9, 2.5, 2.7), N.seat.clone().add(v3(0, 0.95, 0)), RL(1.6, 2.4, 2.35), N.seat.clone().add(v3(0, 0.9, 0)), W(13, 'headphones'), ST(14))(t); }, { drift: DD, wide: 15, fov: 60 }),
  ] };
  // L14 ""MIA! OUT! NOW!"" from inside the room over the nook cushion: Daniel banging both palms on the window (act2 bangDan), Mia
  // inside looking up; she lifts the headphones' right cup off on 'now' (act2 phonesA2). Crash-in on 'out'.
  // (hunt2) the window bang, act2-local: cast24 bang24's step-back loop never stops (it compares the rig origin, 5 cm over the feet,
  // with 2 cm, so it walked him 0.7 m back off the wall base) and his palms hung at his hips 1 m from the glass (the narrated bang
  // was never on screen). He now stands 0.62 m off the glass beside the middle mullion (RL x 1.45; at 0.7 it ran down his face),
  // both arm ends ON the glass at shoulder height, shoulder-width apart (reachX24: R6 arms cannot swing in), beating alternately (each comes 0.1 m off and slams back, eased)
  const BANGX = 1.45;
  const bangDan = t => { const N = nook(), G = RL(BANGX, 0, -0.03); G.y = N.glass.y + 0.12;   // (hunt2, 2nd pass) palms 0.16 m higher: at -0.04 they lay along the sill line and read as resting, not on the glass
    const gy = (x, z) => SET.gyRay24(x, z, N.glass.y);
    // the stance: both shoulders at 0.97 of the arm's reach from their palm spots (a nearer stance bent the rigid arms down into
    // his chest: qa22 limb 0.08 m)
    let p = G.clone().addScaledVector(N.nOut, 0.62); p.y = gy(p.x, p.z);
    for (let n = 0; n < 3; n++) { st('dan', p, PI / 2, t, 'shout', { gy }); const T = SET.torsoFrame22('dan'), { O, Lh } = SET._armL24('dan', 'ArmR');
      const X = G.clone().addScaledVector(T.R, 1.9 * CH.dan.sc).addScaledVector(N.nOut, 0.07), d = O.clone().sub(X), along = d.dot(N.nOut), rest2 = d.lengthSq() - along * along;
      p = p.clone().addScaledVector(N.nOut, Math.sqrt(Math.max(1e-4, (0.97 * Lh) ** 2 - rest2)) - along); p.y = gy(p.x, p.z); }
    st('dan', p, PI / 2, t, 'shout', { gy }); plantVis('dan', 'bang14');
    const T = SET.torsoFrame22('dan');
    for (const [arm, sg, ph] of [['ArmL', -1, 0], ['ArmR', 1, 0.5]]) { const x = t * 2.6 + ph, f = x - Math.floor(x), off = 0.1 * sm(0.15, 0.55, f) * (1 - sm(0.6, 0.85, f));
      SET.reachX24('dan', arm, G.clone().addScaledVector(T.R, sg * 1.9 * CH.dan.sc).addScaledVector(N.nOut, 0.07 + off)); }
    SET.hands('dan', 'flat', 'flat'); CH.dan.g.updateMatrixWorld(true); };
  // (hunt2) the headphones OFF, act2-local after the grab. phonesOff24 carried them from her head DOWN through her face and chest to
  // her knee (qa22 prop Phones|mia.Head 0.24 m 13 fr + Torso 0.06 m; sink mia.seat: the probe stood her hips on them in her lap).
  // Measured: the phones sit wholly inside her head + hair box (y 13.25-13.70 in 13.10-13.77) and her seated hand reaches only 0.11 m
  // over the cup, so no one-hand path takes them off her head without passing through it. Restaged as kids do it: she pulls the RIGHT
  // cup up off her ear to listen (the band tilting on her left ear, about the left cup's top, 0.55 rad over 0.35 s), her hand on the
  // lifted cup (reachX24, eased in from the cup pose). They stay WORN on her left ear (so not a qa prop: the worn set never is).
  const phonesA2 = (t, tOff) => { const tg = tOff + 0.4;
    if (t < tg) { SET.phonesOff24('mia', t, tOff); return; }
    const ob = SET.phonesOff24('mia', tg, tOff).phones; if (!ob) return;
    const J = CH.mia.P.ArmR, q0 = J.quaternion.clone(), p0 = J.position.clone(), T = SET.torsoFrame22('mia'), bx = ob.userData.box;
    const loc = x => ob.localToWorld(v3(x, bx.min.y * 0.55, 0)), sR = loc(bx.max.x).sub(loc(bx.min.x)).dot(T.R) > 0 ? 1 : -1;   // which end of the band is her right
    const piv = v3(-sR * bx.max.x * 0.8, bx.min.y * 0.35, 0), cupL = v3(sR * bx.max.x, bx.min.y * 0.7, 0);
    const M0 = ob.matrix.clone(), tilt = a => { const R = new THREE.Matrix4().makeTranslation(piv.x, piv.y, piv.z).multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(new THREE.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
      ob.matrix.copy(M0).multiply(R); ob.matrix.decompose(ob.position, ob.quaternion, ob.scale); ob.updateMatrixWorld(true); return ob.localToWorld(cupL.clone()); };
    const y0 = tilt(0).y, sg = tilt(0.3).y > y0 ? 1 : -1, cup = tilt(sg * 0.38 * sm(tg, tg + 0.35, t));
    // (hunt2) a smaller tilt (0.55 -> 0.38 rad: the cup still clears her ear by ~0.3 m) keeps the cup OUT beside her head, and the hand
    // on its outer face: at 0.55 the cup arced in over her head and her straight-up upper arm went through it (qa22 limb 0.075)
    // (and a little in front, through cast22's clash-safe reach2: straight out sideways the arm block dug 0.028 into her torso)
    SET.reach2('mia', 'ArmR', cup.addScaledVector(T.R, 0.10).addScaledVector(T.F, 0.12)); CH.mia.g.updateMatrixWorld(true); const q1 = J.quaternion.clone(), p1 = J.position.clone(), w = ramp(t, tg, 0.25);
    J.quaternion.copy(q0).slerp(q1, w); J.position.copy(p0).lerp(p1, w); CH.mia.g.updateMatrixWorld(true);
    ob.userData.qaProp = false; ob.userData.qaHeldBy = null; ob.traverse(n => { if (n.isMesh) n.userData.qaNoSurf = true; }); SET.hands('mia', null, 'cup'); };   // (hunt2) qaNoSurf: the lifted cup over her shoulder read as a seat surface 0.22 m above her torso corner (qa22 'sink mia.seat')
  LN[14] = { ...DUSK, stage: (t) => { const N = nook(), tOff = W(14, 'now') - 0.1;
    // (act2) from the last still point of her leg swing before 'now' (sin = 0) her nook pose holds: phonesOff24 seeds its arm solve
    // from the pose under it, and the swinging legs / bob flipped the solve's branch (qa22 snap ArmR 1.56 rad, one frame)
    const tF = Math.floor(tOff * 2.6) / 2.6;
    SET.nook24('mia', N.seat, N.ryM, Math.min(t, tF), { phones: t < tOff, mood: t < tOff ? 'read' : 'scared' });
    // (hunt2) she LOOKS UP at the banging: the head turns toward the glass (eased 0.4 s, inside the R6 clamp) as her hand goes up
    { const H = CH.mia.P.Head, hp = head('mia'), dv = head('dan').sub(hp); const q = CH.mia.g.getWorldQuaternion(new THREE.Quaternion()).invert(); dv.applyQuaternion(q);
      const yaw = Math.max(-0.45, Math.min(0.45, Math.atan2(dv.x, -dv.z))); H.rotateY(yaw * ramp(t, tOff - 0.25, 0.4)); H.rotateX(0.12 * ramp(t, tOff - 0.25, 0.4)); CH.mia.g.updateMatrixWorld(true); }
    // (act2) her right hand first leaves the book out to her side (0.35 s before 'now'): phonesOff24's straight slerp from the book
    // pose to the cup went through her head, and the safety net's arm rescue jumped between steps (qa22 snap 1.56 rad)
    // (hunt2) the joint POSITION blends too: SET.aim also re-seats the shoulder (0.43 m here) and only the rotation was blended, so from
    // the line's first frame her arm sat in the re-seated shoulder through her thigh (qa22 limb ArmR|LegR 0.12, hidden by the old lens)
    { const J = CH.mia.P.ArmR, q0 = J.quaternion.clone(), p0 = J.position.clone(); SET.aim('mia', 'ArmR', 1.25, 0, 0.95); const q1 = J.quaternion.clone(), p1 = J.position.clone(), w = sm(tOff - 0.35, tOff, t);
      J.quaternion.copy(q0).slerp(q1, w); J.position.copy(p0).lerp(p1, w); CH.mia.g.updateMatrixWorld(true); }
    if (t >= tOff) phonesA2(t, tOff); else SET.phones24(true);
    bangDan(t); return {}; }, subs: [
    // (hunt2) from inside the nook, low over the cushion, close (the cushion hid his palms from any lens further back): his shouting
    // face and both palms flat on the glass (the old lens 1 m off showed a hoodie with no hands). RL x 1.9: one axis ray of the lens
    // must leave through the window, or qa22 reads the reading room as a box round the lens (cam-inside boxed in)
    // (hunt2, 2nd pass) 2.4 m back in the room and high, looking down over the cushion: at 1.0 m his palms were 0.8 m to each side of
    // his face, OUTSIDE the 9:16 frame (only the face showed); now face + both palms on the glass, Mia's sock at the edge
    sp('bang', 0, (A, t) => { const h = head('dan'); return mv(RL(1.2, 1.95, 2.4), h.clone().add(v3(0, -0.5, 0)), RL(1.18, 1.93, 2.25), h.clone().add(v3(0, -0.5, 0)), ST(14), W(14, 'now'))(t); }, { drift: DD, wide: 15, fov: 74, beats: [crash([14, 'out'], 0.85)] }),
    // 'now': inside, from her left front: her startled face turning up, the right cup lifting off her ear, Daniel at the glass behind
    sp('off', 'now', (A, t) => { const m = head('mia'), d = head('dan'), Lk = m.clone().lerp(d, 0.3).add(v3(0, -0.25, 0)); return mv(RL(-0.9, 2.0, 2.3), Lk, RL(-0.75, 1.95, 2.15), Lk, W(14, 'now'), ST(15))(t); }, { drift: DD, wide: 15, fov: 62 }),
  ] };
  // L15 "The ground jumps. At the top of the street, the mountain gate bursts open." inside the library: books fall off the shelves
  // (libBooks24 from 'jumps'), Mia on her feet; 'at': the street up to the gate, the gate BURSTS on 'bursts' (leaves, bar, dust), the
  // Ram galloping through (charge, bleat-roar mixed over the gallop)
  const tGate = W(15, 'bursts');
  // (hunt2) the Ram's FRONT (head + forelegs) is 8.1 m ahead of its root at the gallop: from z -9 it reached the gate plane 0.85 s
  // before 'bursts' and ran THROUGH the shut gate (seen in the 'gate' lens). The path starts 8.1 m further up the mountain path, so
  // its front meets the leaves on 'bursts' (it shows over the gate top before that)
  const GZ15 = 8.1;
  const gateRam = t => { const tt = t - (tGate - 0.95); const o = { gait: 'gallop', from: rp(0, -9 - GZ15), ry: PI, s: Math.max(0, tt) * 9.5, s0: 0, ground: gyR };
    const g = RAM.charge(o); const bl = RAM.bleatAt(t, tGate + 0.25, 1.3), w = sm(tGate + 0.15, tGate + 0.45, t) * (1 - sm(tGate + 1.3, tGate + 1.65, t));
    RAM.pose({ ...RAM.mix(g, { ...g, ...bl, legs: g.legs, p: g.p }, w), lookAt: DOOR() }); SET.gateBurst24(t - tGate); T24.gateBarFly.visible = false; };   // (hunt2) the bar halves ride the leaves
  LN[15] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'books') { SET.libBooks24(t - W(15, 'jumps') + 0.1); const N = nook(); SET.phones24(false); { const pm = RL(0.2, 0, 1.6), lz = RL(-2.6, 0, 1.2).sub(pm); st('mia', pm, Math.atan2(-lz.x, -lz.z), t, 'scared', { gy: (x, z) => SET.gyRay24(x, z, pm.y + 1.5) }); } { const p = N.outside.clone(), g = (x, z) => SET.gyRay24(x, z, p.y + 1.5); st('dan', p, N.ryIn + PI, t, 'scared', { gy: g }); plantVis('dan', 'out15'); } return { shake: 1 }; }
    gateRam(t); st('dan', gp(-6.8, 22.0), NORTH - 0.2, t, 'scared'); plantVis('dan', 'gate15'); return { shake: 0.7 }; }, subs: [
    // (hunt2) from the window end of the room: Mia whole, startled, and the books tipping off the shelves on her right (the old lens
    // 1 m from her chest showed her torso, and the falling books only as specks)
    sp('books', 0, (A, t) => mv(RL(-2.6, 1.8, 0.9), RL(0.7, 1.1, 2.4), RL(-2.45, 1.75, 1.0), RL(0.7, 1.1, 2.4), ST(15), W(15, 'at'))(t), { drift: DD, wide: 20, fov: 70 }),
    sp('gate', 'at', (A, t) => mv(L(-5.0, 1.9, 34), L(0, 7.0, 3), L(-4.4, 1.7, 31.5), L(0, 7.2, 3), W(15, 'at'), ST(16))(t), { drift: DF, wide: 60, fov: 80, beats: [crash([15, 'bursts'], 0.55)] }),
  ] };
  // L16 "The Ram. Curled horns. Hooves like boulders." LOW: the Ram through the settling dust at the gate; push up to the curled
  // horns on 'curled', down to a hoof slamming the cobbles on 'hooves' (one continuous crane; eyes on the street ahead, not Daniel)
  const ram16 = t => { const tt = t - (tGate - 0.95); const v = 9.5 * (1 - sm(ST(16) - 0.4, ST(16) + 0.6, t)) + 1.2; // it slows to a stalking trot
    const s = (() => { let s = 0; const n = 40, a = 0, b = Math.max(0, tt); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n; const tx = x + (tGate - 0.95); s += (9.5 * (1 - sm(ST(16) - 0.4, ST(16) + 0.6, tx)) + 1.2 * sm(ST(16) - 0.4, ST(16) + 0.6, tx)) * (b - a) / n; } return s; })();
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, -9 - GZ15), ry: PI, s, s0: 0, ground: gyR }), lookAt: DOOR() }); SET.gateBurst24(t - tGate); T24.gateBarFly.visible = false; return v; };
  LN[16] = { ...DUSK, stage: (t) => { ram16(t); return { shake: 0.5 }; }, subs: [
    sp('ram', 0, (A, t) => { const r = RAM.root.position.clone(), hc = RAM.headC(); const z = r.z - T0.z;
      const a = mv(L(-4.2, 1.0, z + 17.0), r.clone().add(v3(0, 6.5, 6)), L(-3.6, 2.4, z + 14.0), hc.clone(), ST(16), W(16, 'hooves'))(t);
      const b = { P: L(-3.4, 0.8, z + 9.5), L: RAM.hoofP('FL').add(v3(0, 0.8, 0)) }; const k = eio((t - W(16, 'hooves') + 0.15) / 0.45); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DD, wide: 40, fov: 70, beats: [crash([16, 'curled'], 0.5)] }),
  ] };
  // L17 "I grab Mia's hand, and we run." at the library door: Daniel takes her hand (runHand24: the clasp eased from 'grab'), they
  // run downhill, the Ram small up at the gate behind them
  LN[17] = { ...DUSK, stage: (t) => { SET.gate24(1); const tt = Math.max(0, t - W(17, 'grab') + 0.1), tg = W(17, 'grab');
    // (hunt2) the GRAB is seen: their hands hang free and his hand goes to hers over 0.45 s up to just after 'grab' (mix22 of the two
    // poses); they were already clasped on the line's first frame, so "I grab Mia's hand" showed nothing happen
    const both = () => SET.runHand24('dan', 'mia', tn(-4.8, 0, 24.5), SOUTH, tt, { side: 1, gy: gyW });
    const free = () => { both(); SET.aim('dan', 'ArmR', 0, 0, 0.06); SET.aim('mia', 'ArmL', 0, 0, -0.06); CH.dan.g.updateMatrixWorld(true); CH.mia.g.updateMatrixWorld(true); };
    SET.mix22(['dan', 'mia'], sm(tg - 0.35, tg + 0.1, t), free, both); SET.phones24(false); bookArm(t); SET.book24('mia', { arm: 'ArmR' });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 1), ry: PI, s: 1.2 * (t - ST(17)), s0: 0, ground: gyR }), lookAt: DOOR() }); return {}; }, subs: [
    // (hunt2) closer and looking down the street at the kids (their eyes were at 55-60 % of the frame, small): eyes ~45 %, the Ram
    // looming at the gate behind them
    sp('grab', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(0.1, 0.45, 4.0)), L: c.clone().add(v3(-0.1, -0.75, -4.0)) }; }, { drift: DS, wide: 40, fov: 75, lmax: 7 }),
  ] };
  // L18 "Library. Barber. Bakery." the count downhill: one whip per word past each front, the kids hand in hand
  const bookArm = t => { SET.aim('mia', 'ArmR', 0.22 * Math.sin(t * 2 * PI * 1.5), 0, 0.16); CH.mia.g.updateMatrixWorld(true); };   // (act2) the free fist with the book: a small swing
  const kids18 = (t, z0) => { SET.runHand24('dan', 'mia', tn(-4.4, 0, z0), SOUTH, t - ST(18), { side: 1, gy: gyW }); SET.phones24(false); bookArm(t); SET.book24('mia', { arm: 'ArmR' }); };
  LN[18] = { ...DUSK, stage: (t, tag) => { kids18(t, tag === 'library' ? 26 : tag === 'barber' ? 46 : 68); SET.gate24(1); return {}; }, subs: [
    // (hunt2) the three whips 0.5 m higher, looking down at the kids (eyes from ~60 % to ~45 % of the frame; the shop sign still in)
    sp('library', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(4.2, 0.7, 3.0)), L: c.clone().add(v3(-1.4, -0.4, -0.6)) }; }, { drift: DS, wide: 30, fov: 80 }),
    sp('barber', 'barber', (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(4.0, 0.7, -2.8)), L: c.clone().add(v3(-1.4, -0.4, 0.6)) }; }, { drift: DS, wide: 30, fov: 80 }),
    sp('bakery', 'bakery', (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(4.4, 0.8, 2.4)), L: c.clone().add(v3(-1.4, -0.4, -0.3)) }; }, { drift: DS, wide: 30, fov: 80 }),
  ] };
  // L19 "The hooves get louder. It's coming straight at us." LOW ahead of the kids looking UP the street: the two running at the lens,
  // the Ram behind them head LOWERED, gaining (charge, eyes on the door far behind the lens: "at us" is the line); crash on 'straight'
  const KZ19 = t => 82 + 3.4 * (t - ST(19));
  LN[19] = { ...DUSK, stage: (t) => { SET.runHand24('dan', 'mia', tn(-0.9, 0, 82), SOUTH, t - ST(19), { side: 1, gy: gyW }); bookArm(t); SET.book24('mia', { arm: 'ArmR' });
    const rz = KZ19(t) - 26 + 2.4 * (t - ST(19)); RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 40), ry: PI, s: rz - 40, ground: gyR }), lookAt: DOOR() }); return { shake: 0.4 }; }, subs: [
    // (hunt2) 9 m ahead with a longer lens (fov 80 -> 62): the Ram behind them twice as big, the kids' eyes ~40 % (were ~55 %); aimed
    // 0.45 m toward Daniel so the crash-in on 'straight' does not push his head off the right edge
    sp('chase', 0, (A, t) => { const c = mid(['dan', 'mia']); const g = gyW(c.x, c.z + 9.0); return { P: v3(c.x + 0.2, g + 1.3, c.z + 9.0), L: c.clone().add(v3(0.45, -0.1, -1.0)) }; }, { drift: DS, wide: 60, fov: 62, beats: [crash([19, 'straight'], 0.62)] }),
  ] };
  // L20 "Mia trips. I yank her up. Her book goes flying." side tracking: she trips on 'trips' (tripYank24), he yanks her up on
  // 'yank'; the red book flies from her hand at the trip (fly24), lands; the Ram's front hoof lands ON it ('her#1'..): squashed flat
  const KZ20 = 92, tTrip = W(20, 'trips') - 0.1, tYank = W(20, 'yank') - 0.1;
  // the stomp: the book lands exactly ON one of the gallop's own planted FR spots (creature24 RAM.plants), the hoof lands on it
  // later with no extra motion; the book flattens over 0.25 s from that landing (cast24 pool book, scale y 1 -> 0.14)
  // (act2) the book: held through the trip (flown at the trip it went through her falling torso, qa22 0.29 m, and it lay still while
  // "her book goes flying" was said); flung from her fist at 'her#1' - 0.25 BACK up the street, it lands exactly on a planted FR
  // spot of the gallop (creature24 RAM.plants) 0.3 s before that hoof comes down on it (the Ram's schedule is solved for that);
  // flattened over 0.25 s from the stomp (cast24 pool book, scale y 1 -> 0.14). The Ram stays well behind the kids (qa22 clear).
  const v20 = 7.5, o20 = { gait: 'gallop', from: rp(0, 40), ry: PI, ground: gyR },   // (o20.from is shifted by bk20 so a FR plant lands where the book does)
    tRel20 = W(20, 'her', 1) - 0.25, tSt20 = W(20, 'flying') + 0.35;
  const kids20 = t => { SET.tripYank24('dan', 'mia', tn(-0.9, 0, KZ20), SOUTH, t - ST(20), tTrip - ST(20), tYank - ST(20), { side: 1, gy: gyW }); };
  let BK20 = null;
  const bk20 = () => { if (BK20) return BK20; kids20(tRel20); const b = SET.book24('mia', { arm: 'ArmR' });
    const P0 = b.position.clone(), Q0 = b.quaternion.clone(); const zD = P0.z - 3.2; let PL = RAM.plants(o20, 'FR', 0, 140).filter(q => q.p.z <= zD).sort((p, q) => q.p.z - p.p.z)[0];
    o20.from = rp(0, 40 + (zD - PL.p.z)); PL = RAM.plants(o20, 'FR', 0, 140).sort((p, q) => Math.abs(p.p.z - zD) - Math.abs(q.p.z - zD))[0];   // the gallop path shifted so a FR plant is 3.2 m behind her fist
    const sOff = PL.s0 - v20 * (tSt20 - ST(20)), tgt = PL.p.clone(); tgt.y = gyW(tgt.x, tgt.z) + 0.02;
    const tl = tSt20 - 0.3 - tRel20, y0 = P0.y - tgt.y, Vy = (4.9 * tl * tl - y0) / tl; const V = tgt.clone().sub(P0).setY(0).multiplyScalar(1 / tl); V.y = Vy;
    SET.qaReset22(); RAM.reset(); BK20 = { P0, Q0, V, sOff, tSt: tSt20, tgt }; chk('bk20', f3(P0), f3(tgt), +tSt20.toFixed(2), +(tRel20 + tl).toFixed(2), +V.length().toFixed(2)); return BK20; };
  LN[20] = { ...DUSK, stage: (t) => { const K = bk20(); kids20(t); { const d = SET.groundFeet('dan', gyW); if (d > 0) { CH.dan.g.position.y += d; CH.dan.g.updateMatrixWorld(true); } }   // (act2) lifted when the yank mix sank his feet (qa22 0.095 m), never lowered
    if (t < tRel20) SET.book24('mia', { arm: 'ArmR' }); else { const o = SET.fly24('book', K.P0, K.Q0, K.V, t, tRel20, { tumble: 6, spin: 2, gy: gyW }); if (o) o.userData.qaHeldBy = t < tRel20 + 0.2 ? 'mia' : null;   // leaving her fist
      if (o) { const k = sm(K.tSt - 0.02, K.tSt + 0.25, t); if (k > 0) { const y0 = new THREE.Box3().setFromObject(o).min.y; o.scale.y = 1 - 0.86 * k; o.updateMatrixWorld(true); const y1 = new THREE.Box3().setFromObject(o).min.y; o.position.y += y0 - y1; o.updateMatrixWorld(true); } } }
    RAM.pose({ ...RAM.charge({ ...o20, s: K.sOff + v20 * (t - ST(20)) }), lookAt: DOOR() });
    return { shake: 0.4 }; }, subs: [
    // side-on, close: she trips, he yanks her up (faces ~25 % of the frame)
    // (hunt2) from in front, downhill: Daniel's face, Mia going down beside him and his yank, the Ram behind them (the old side lens
    // had Daniel's back to camera, Mia's fall half hidden behind him)
    sp('trip', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(1.5, 0.8, 4.4)), L: c.clone().add(v3(-0.3, -0.5, -0.9)) }; }, { drift: DS, wide: 40, fov: 74 }),
    // 'her book goes flying': low beside the spot it lands on: the red book flying in from the kids, the Ram's front hoof slamming down on it
    // (hunt2) "her book goes FLYING": low and closer (fov 70 -> 60), and the look follows the red book in the air (65 % of the way
    // to it, eased back to the landing spot by 'flying' so the hoof comes down in frame); the old lens left it a speck at the edge
    sp('book', 'her#1', (A, t) => { const S = bk20().tgt; let o = null; E.scene.traverseVisible(n => { if (!o && n.name === 'MiaBook24') o = n; });
      const k = o ? 0.65 * (1 - sm(W(20, 'flying') - 0.35, W(20, 'flying') + 0.05, t)) : 0;
      const a = mv(S.clone().add(v3(-3.4, 0.8, 1.7)), S.clone().add(v3(0.3, 0.75, -0.3)), S.clone().add(v3(-3.0, 0.65, 1.35)), S.clone().add(v3(0.25, 0.55, -0.2)), W(20, 'her', 1), ST(21))(t);
      if (k > 0) a.L.lerp(o.getWorldPosition(v3()), k); return a; }, { drift: DD, wide: 30, fov: 60 }),
  ] };
  // L21 "Down at the bank, Mr. Platt starts turning the big wheel." from INSIDE the bank, low over his shoulder: Mr. Platt (earbuds,
  // bored) turning the spoked wheel hand over hand (wheel24), the door swinging shut (open 0.55 -> 0.3), the plaza through the gap
  const open21 = t => lerp(0.55, 0.3, sm(W(21, 'starts'), EN(22), t));
  const platt21 = t => { const ang = 0.9 * Math.max(0, t - W(21, 'starts')); const D = SET.door24({ open: open21(t), wheel: ang, ...DIMd });
    const c = D.wheel.getWorldPosition(v3()), n = v3(0, 0, 1).transformDirection(D.wheel.matrixWorld); if (n.z < 0) n.negate();
    SET.wheel24('platt', { c, n, r: 1.15 }, ang, t, { gy: gyW }); SET.keys24(true); };
  LN[21] = { ...DUSK, stage: (t) => { platt21(t); return {}; }, subs: [
    sp('wheel', 0, (A, t) => { const h = head('platt'), k = eio((t - ST(21)) / (ST(22) - ST(21))); return { P: h.clone().add(v3(lerp(-3.15, -2.8, k), lerp(0.5, 0.4, k), lerp(-3.1, -2.85, k))), L: h.clone().add(v3(0.22, -0.14, -0.16)) }; }, { drift: DD, wide: 14, fov: 60 }),   // (fix24) from the plaza side, off his right: he turns the wheel side-on, the hub well left of his head (from the hall lens behind him the spokes radiated from his head)   // (hunt2) 1.3 m nearer and at his head height (was 0.55 above): from above, the wheel's hub hid his head; now head, both hands on the rim, the wheel   // (act2) from the hall, behind his right shoulder: the whole round door, the wheel in his hands, the plaza through the gap
  ] };
  // L22 ""WAIT!" Dad jams his arm in the gap. "My kids are out there!"" outside on the platform: Dad's arm straight through the gap
  // (gapArm24), the door stopped on it, Mom behind him; 'my': reverse from inside over Dad's shoulder, out through the gap: the
  // street, two tiny kids running, the Ram behind them
  // (act2) the door: 0.30 open while Dad shouts, closing onto his arm round 'jams' to 0.09 (a hand's width more than sl24's 0.055,
  // so the forearm reads), then it KEEPS CLOSING on it: 0.09 -> 0.05 over lines 23-24 ("The door keeps closing")
  const open22 = t => t < ST(23) ? 0.09 + 0.21 * (1 - sm(W(22, 'jams') - 0.3, W(22, 'jams') + 0.3, t)) : lerp(0.09, 0.05, sm(ST(23), EN(23), t));   // (hunt2) closes over L23 ('the door keeps closing'), held in L24
  const gapG = D => { const yy = -1.2, edge = D.disc.localToWorld(v3(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), yy, 0)), fr = tn(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), 4.3 + yy, 176); const G = edge.clone().lerp(fr, 0.5); G.z = Math.max(G.z, tn(0, 0, 175.9).z); return G; };
  const gyHall = () => tn(0, PLAT, 0).y;   // (act2) the hall floor: the raycast ground found the door ring's moulding under him (1.5 m up)
  const gapOpt = { depth: 0.6, turn: 1.15, gy: gyHall, wall: { p: tn(0, 0, 176.35), n: v3(0, 0, 1) } };
  // his body before the thrust: where the gap solve puts it once the door is on his arm (cached), so stand -> thrust is an eased
  // mix of the arm only (sl24 stood him 1.25 m away facing the hall: a 3 rad one-frame turn, qa22 snap)
  let DAD22 = null;
  const dad22 = () => { if (DAD22) return DAD22; const tj = W(22, 'jams') + 0.35; const D = SET.door24({ open: open22(tj), ...DIMd }); SET.gapArm24('dad', gapG(D), v3(0, 0, -1), tj, gapOpt);
    DAD22 = { p: pos('dad'), ry: CH.dad.g.rotation.y }; chk('dad22', f3(DAD22.p), +DAD22.ry.toFixed(3)); return DAD22; };
  // (act2) before the thrust he stands 0.55 m east of the jam spot: his shouting face IN the opening, seen through the wide gap
  const gap22 = t => { const P0 = dad22(); const D = SET.door24({ open: open22(t), ...DIMd }), G = gapG(D), tj = W(22, 'jams');
    const stand = () => st('dad', P0.p.clone().add(v3(0.55, 0, 0.1)), P0.ry - 0.5, t, 'shout', { gy: gyHall }), thrust = () => { SET.gapArm24('dad', G, v3(0, 0, -1), t, gapOpt); SET.aim('dad', 'ArmL', -0.2, 0, -0.22); SET.hands('dad', 'fist', 'open'); };   // (qa2) the free left arm braced down + back (gapArm24's 0.9 rad forward + out made the pair a stiff T from behind)
    if (t < tj - 0.35) stand(); else if (t < tj + 0.15) SET.mix22(['dad'], ramp(t, tj - 0.35, 0.5), stand, thrust); else thrust();
    SET.lookAround24('mom', tn(-4.6, 0, 179.4), PI, t, { gy: gyW }); return { D, G }; };
  LN[22] = { ...DUSK, stage: (t, tag) => { gap22(t);
    if (false) { SET.runHand24('dan', 'mia', tn(-0.9, 0, 96), SOUTH, t - ST(22), { side: 1, gy: gyW }); RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 40), ry: PI, s: 96 - 20 - 40 + 4 * (t - ST(22)), ground: gyR }), lookAt: DOOR() }); }
    return {}; }, subs: [
    // (act2) 'WAIT!': from the plaza through the wide gap: Dad's shouting face in the opening as the door swings at him
    sp('wait', 0, (A, t) => { const h = head('dad'); return mv(tn(-3.6, 3.3, 170.6), h.clone().add(v3(0, -0.3, 0)), tn(-3.5, 3.3, 171.0), h.clone().add(v3(0, -0.3, 0)), ST(22), W(22, 'jams'))(t); }, { drift: DD, wide: 14, fov: 50, beats: [crash([22, 'wait'], 0.75)] }),
    // 'jams': close on the gap: the door edge closing onto his arm, his hand out of the gap, fingers spread (gapArm24 depth 0.6)
    // (hunt2) from inside the hall, over Dad's shoulder: his whole arm shoved into the gap between the round door's edge and the frame
    // (the old lens from the plaza showed only four fingers poking out of the gap)
    // (fix24) 'jams' is an INSERT from the plaza: low and close on the gap, his hand + the plaid cuff squeezed between the round door's
    // steel edge and the ring, fingers spread (gapArm24: the wall keeps his body inside, so only the hand + cuff reach out of the gap);
    // on 'my' the hall lens over his shoulder (his arm along the gap)
    sp('jamin', 'jams', (A, t) => mv(tn(-3.2, 2.55, 173.85), tn(-2.72, 3.05, 175.7), tn(-3.05, 2.65, 174.15), tn(-2.72, 3.05, 175.7), W(22, 'jams'), W(22, 'my'))(t), { drift: DD, wide: 6, fov: 46, lmax: 4 }),   // (fix24) 0.45 m east of the first try: at x -3.65 the lens stood in line with the banner's west pole + against the inner column (qa22 cam-inside 'boxed in' 70.57-71.13)
    sp('jam', 'my', (A, t) => { const h = head('dad'), Lk = h.clone().add(v3(0.12, -0.15, -0.5)); return mv(tn(1.8, 3.25, 178.6), Lk, tn(1.5, 3.15, 178.3), Lk, W(22, 'my'), ST(23))(t); }, { drift: DD, wide: 14, fov: 66 }),   // (qa2) nearer + lower than hunt2's (1.4, 3.7, 179.6): his right arm big, straight into the gap between the ring and the steel edge, the wheel behind; with the left arm braced down (thrust) it no longer reads as a stiff T
  ] };
  // L23 "Ice-cream truck. The door keeps closing. Mia's breathing like a squeaky toy." the truck flashes past (the kids at its
  // side); 'the': low beside Mia running, panting ('pant'), the bank ahead at the bottom of the street, its gap narrowing
  LN[23] = { ...DUSK, stage: (t, tag) => { SET.truck24({ crush: 1 }); const z0 = tag === 'truck' ? 97 : tag === 'door' ? 116 : 119; SET.runHand24('dan', 'mia', tn(-0.4, 0, z0), SOUTH, t - ST(23), { side: 1, gy: gyW, pantB: true }); gap22(t); return {}; }, subs: [
    sp('truck', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(-3.9, 0.3, 3.0)), L: c.clone().add(v3(1.4, -0.3, -0.4)) }; }, { drift: DS, wide: 30, fov: 80 }),
    // (act2) 'the door keeps closing': telephoto over the two running heads down the street to the bank: the round door ajar on
    // Dad's arm, closing
    // (hunt2) 10 m behind them (was 6.2) with fov 36: both heads WHOLE in the lower third (Mia's head was cut by the right edge, the
    // bank shrank behind the near heads) and the bank big over them; the door closes over this line (0.09 -> 0.05 by the end of L23)
    sp('door', 'the', (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(-0.25, 1.7, -10.0)), L: c.clone().add(v3(-0.25, -0.1, 12)) }; }, { drift: DF, wide: 70, fov: 36, lmax: 70 }),
    sp('pant', "mia's", (A, t) => { const h = head('mia'); return { P: h.clone().add(v3(-1.9, 0.0, 2.6)), L: h.clone().add(v3(0.45, -0.3, 0)) }; }, { drift: DS, wide: 30, fov: 66, lmax: 7 }),
  ] };
  // L24 "We're the last ones outside. Just like Mrs. Dove." SHOT 0 REPEATED: the same lens beside the Ram's foreleg, the same place
  // and time on the plaza; Daniel + Mia hand in hand where Mrs. Dove ran, the round door nearly shut beyond, Dad's arm in the gap
  // (time-compressed chase, docs/shotlist.md 4: each line has its own stretch of the run; the Ram only ever GAINS on screen)
  // (hunt2) the Ram GAINS through the line, 16 m -> 12.5 m behind them (it held 13 m): as at the hook (18 -> 15 m), and it hands over to
  // L25's 12.5 m
  const KZ24 = t => 156 + 2.6 * (t - ST(24)), RZ24 = t => KZ24(t) - 16.0 + 3.5 * sm(ST(24), EN(24), t);
  LN[24] = { ...DUSK, stage: (t) => { SET.runHand24('dan', 'mia', tn(-0.4, 0, 156), SOUTH, t - ST(24), { side: 1, gy: gyW, pantB: true, speed: 2.6 });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: RZ24(t) - 120, ground: gyR }), lookAt: DOOR() });
    gap22(t); return {}; }, subs: [
    sp('last', 0, (A, t) => HOOKLENS(RZ24(t), t - ST(24)), { drift: 0, wide: 60, fov: 80, lmax: 30 }),   // (hunt2) no drift: the 19 m look arm made DS's orbit swing the lens 4.6 m sideways INTO the wool by 'outside' (the truck is the move)
  ] };
  // L25 "Its shadow swallows us. It smells like wet wool and rocks." high from the west: the Ram's long shadow sliding over the two
  // kids (for this sub-shot only the dusk sun is put low BEHIND the Ram, up the street: shadow ~30 m); 'it': close on Daniel's
  // glasses + sweat, running, the wool behind him
  const KZ25 = t => 163.4 + 0.8 * (t - ST(25)), RZ25 = t => KZ25(t) - 12.5;
  LN[25] = { ...DUSK, stage: (t, tag) => { SET.runHand24('dan', 'mia', tn(-0.4, 0, 163.4), SOUTH, t - ST(25), { side: 1, gy: gyW, speed: 0.8, pantB: true });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: RZ25(t) - 120, ground: gyR }), lookAt: DOOR() }); SET.door24({ open: 0.04, ...DIMd }); return tag === 'shadow' ? { sunDir: v3(-0.12, lerp(1.25, 0.3, sm(ST(25), W(25, 'us'), t)), -1) } : {}; }, subs: [   // (act2) the sun sinks behind the Ram over the sub-shot: its shadow runs out over the two kids
    // (hunt2) high from behind, beside the Ram's horns, looking down the plaza at the bank: the horned head's shadow lies on the cobbles
    // just behind them and slides out over them as the sun sinks (now over ST -> 'us', was gone in 0.5 s). The old lens from the south-
    // west looked east over the kids at a 12 x 11 m windowless plaza filler block (town24/world24 rb(12, 11, 13)) filling half the frame,
    // and the shadow edge crossed them before 'shadow' was said
    sp('shadow', 0, (A, t) => { const c = tn(-0.4, 0, KZ25(t)).setY(head('dan').y); return mv(c.clone().add(v3(-3.4, 5.0, -4.4)), c.clone().add(v3(0.4, -0.6, 4.0)), c.clone().add(v3(-3.2, 4.9, -4.2)), c.clone().add(v3(0.4, -0.6, 4.0)), ST(25), W(25, 'it'))(t); }, { drift: DF, wide: 50, fov: 78, lmax: 20 }),
    sp('glasses', 'it', (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(-0.9, 0.05, 2.3)), L: h.clone().add(v3(0.15, -0.2, 0)) }; }, { drift: DD, wide: 20, fov: 60 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl24.js)
  const LINES = [13, 25], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag);
      if (!spec) spec = ln.subs[0];
      const SB = (E.CUR.sub && E.CUR.sub.s && E.CUR.sub.s.tag === spec.tag) ? E.CUR.sub.s : sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const dry = !window.READY;
      satRestore(); SET.worldReset24(); hideAll(); RAM.reset(); RAM.root.userData.qaHeldBy = null; SET.phones24(false); SET.keys24(false); SET.cape24(false); SET.truck24({ crush: 1 });
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      const lk = ln.lookOf ? ln.lookOf(spec.tag, t) : ln;
      let P, Lk; try { ({ P, L: Lk } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 4, 150); Lk = tn(0, 4, 170); }
      { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      if (A.shake) P = P.clone().add(SET.rumble24(t, A.shake));
      { const dL = Lk.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) Lk = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, Lk); if (SET.frame24) SET.frame24(lk.look);
      if (A.sunDir) { E.sun.position.copy(Lk).add(A.sunDir.clone().setLength(80)); E.sun.target.position.copy(Lk); E.sun.target.updateMatrixWorld(); }
      if (A.flash) { const Lq = E.LOOKS[lk.look]; Lq.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = Lk.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act2(E) { return build(E); }
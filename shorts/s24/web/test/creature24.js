// s24 CREATURE PROOF: THE RAM (web/story/m24/creature24.js on assets/t24_ram.glb). Fixed test lenses replace lines 0..N on the
// real Main Street (m24/town24.js; the bank plaza is flat y 0 at z 146..171, the street climbs 12 m to the gate at z 0);
// R6 Daniel / Mia for scale. Every measure prints 'C24 <key> ...' (console.warn).
//   TEST=creature24 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   T0= T1= TEST=creature24 node src/render_range.js video 360 640 24      (the action views animate over their line's span)
//   TEST=creature24 LINES=a-b STEP=0.0333 node src/qa22.js                 (the contact views: zero overlaps)
import { town24, LAYOUT24, gh24 } from '../story/m24/town24.js';
import { ram24g } from '../story/m24/creature24.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  const smt = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const LOG = {}, once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('C24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  let T24 = null; try { T24 = SET.T24 && SET.T24.truck ? SET.T24 : town24(E); SET.T24 = T24; } catch (e) { once('TOWN ERR', String(e.stack).slice(0, 600)); }
  const tn = SET.tn || ((x, y, z) => v3(x, y, z - 4000));
  const RAM = ram24g(E, { hide: SET.RAM24 });
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const T0 = tn(0, 0, 0);
  // the ground the hooves stand on: the street grade (+0.15 on the walks), the flat plaza
  const ground = (x, z) => { const zl = z - T0.z, xl = x - T0.x; if (zl >= 171 && zl < 176.5 && Math.abs(xl) < 9.8) return T0.y + 0.3 * Math.min(4, Math.floor(zl - 171) + 1); return T0.y + gh24(zl) + (zl < 140 && Math.abs(xl) > 6 ? 0.15 : 0); };
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const DOVE = CH.dove ? 'dove' : CH.gma ? 'gma' : 'mom';
  const stand = (id, p, ry, t, o = {}) => { E.S(id, p, ry, { t, face: o.face || 'normal', calm: true, ...o }); if (SET.groundFeet) SET.groundFeet(id, ground); return CH[id]; };
  const run = (id, p, ry, t, o = {}) => { E.S(id, p, ry, { t, walk: t * 9 + (o.ph || 0), amp: 1.35, run: 1, face: o.face || 'scared', calm: true, ...o }); if (SET.groundFeet) SET.groundFeet(id, ground); return CH[id]; };
  const PZ = (x, z, y = 0) => tn(x, y, z);           // a plaza point (flat y 0)
  const Yax = v3(0, 1, 0), RY = -PI / 2;            // the turnaround: the ram faces EAST (+x) mid-plaza; ram-local lenses
  const C0 = PZ(0, 154);
  const at = (x, y, z) => C0.clone().add(v3(x, y, z).applyAxisAngle(Yax, RY));
  const faceTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const gp = (x, z) => v3(x, ground(x, z), z);       // a ground point (world x, z)
  const st = (x, z) => gp(tn(x, 0, z).x, tn(x, 0, z).z);   // a town point on the ground
  const DOOR = () => SET.doorC24 ? SET.doorC24() : tn(0, 4.3, 176);
  RAM.reset();
  // ---- measured once at rest + in the charge + at the deepest hook dip
  const rel = p => f3(p.clone().sub(C0).applyAxisAngle(Yax, -RY));
  RAM.pose({ p: C0, ry: RY, gy: C0.y }); { const b = RAM.box(); once('rest', 'h', +(b.max.y - C0.y).toFixed(2), 'DIM', RAM.DIM, 'nose', rel(RAM.noseTip()), 'brow', rel(RAM.foreheadC()), 'seat', rel(RAM.seat()), 'hookR', rel(RAM.hookP('R')), 'tips', RAM.hornTips().map(rel), 'hoofFR', rel(RAM.hoofP('FR')), 'reach', RAM._reach); }
  RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.HEADLOW }); once('charge', 'nose', rel(RAM.noseTip()), 'brow', rel(RAM.foreheadC()), 'hookR', rel(RAM.hookP('R')), 'tips', RAM.hornTips().map(rel));
  { const h = RAM.hook(0.345); RAM.pose({ p: C0, ry: RY, gy: C0.y, ...h, pitch: h.dPitch, lift: h.dLift }); } once('hookDip', 'headMinY', +(new THREE.Box3().setFromObject(RAM.N.Head).min.y - C0.y).toFixed(2), 'nose', rel(RAM.noseTip()), 'brow', rel(RAM.foreheadC()), 'hookR', rel(RAM.hookP('R')));
  RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.butt(1) }); once('butt', 'nose', rel(RAM.noseTip()), 'brow', rel(RAM.foreheadC()), 'headBoxMax', rel(new THREE.Box3().setFromObject(RAM.N.Head).max));
  RAM.reset();
  // per-frame planted-hoof slide (a hoof whose height stays within 2 mm of the ground between two consecutive frames)
  const slide = (tag, t) => { const P = {}; for (const k of ['FL', 'FR', 'BL', 'BR']) P[k] = RAM.hoofP(k); const prev = LOG['fp' + tag]; LOG['fp' + tag] = { t, P };
    if (prev && t > prev.t && t - prev.t < 0.06) for (const k in P) { const a = prev.P[k], b = P[k]; if (Math.abs(a.y - ground(a.x, a.z)) < 0.01 && Math.abs(b.y - ground(b.x, b.z)) < 0.01) { const dd = Math.hypot(a.x - b.x, a.z - b.z); if (dd > (LOG['sl' + tag] || 0)) { LOG['sl' + tag] = dd; LOG['slw' + tag] = [+t.toFixed(3), k]; } } }
    const r = RAM._reach || {}; for (const k in r) if (r[k] > (LOG['rc' + tag] || 0.01)) { LOG['rc' + tag] = r[k]; LOG['rcw' + tag] = [+t.toFixed(3), k]; } };
  const report = (tag, t, dur) => { if (t > dur - 0.08) once('clip' + tag, 'max planted-hoof slide / frame (m)', +(LOG['sl' + tag] || 0).toFixed(4), LOG['slw' + tag] || '', 'max unreachable (m)', +(LOG['rc' + tag] || 0).toFixed(3), LOG['rcw' + tag] || '', ...(LOG['x' + tag] ? ['extra', LOG['x' + tag]] : [])); };
  const TM = i => E.TIMING && E.TIMING.timing && E.TIMING.timing[i];
  const dur = i => { const L = TM(i); return L ? (L.end - L.start) : 3; };
  const Wl = (i, w) => { const L = TM(i); if (!L) return 1; const k = w.toLowerCase(); for (const x of L.words) if (x.w.toLowerCase().replace(/[^a-z']/g, '') === k) return x.s - L.start; return 1; };


  const views = {
    0: { look: 'fdusk', wide: 40, P: () => at(-21, 4.5, -1), L: () => at(0, 4.6, -1), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y }); } },
    // ---------------- turnaround (Daniel + Mia for scale): side, front 3/4, front, rear 3/4, high
    2: { look: 'fdusk', wide: 40, P: () => at(-21, 4.5, -1), L: () => at(0, 4.6, -1), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ head: [0.05, 0, 0], lookAt: at(0, 3, -40) }) }); const d = at(-4.5, 0, -6.0), m = at(-4.0, 0, -7.6); stand('dan', d, faceTo(d, at(-21, 0, 0)) + 0.5, t); stand('mia', m, faceTo(m, at(-21, 0, 0)) + 0.3, t); } },
    3: { look: 'fdusk', wide: 40, P: () => at(-13, 4.0, -17), L: () => at(0, 5.0, -2), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ head: [0.05, -0.12, 0], lookAt: at(0, 3, -40) }) }); const d = at(-3.2, 0, -9.0), m = at(-1.6, 0, -10.0); stand('dan', d, faceTo(d, at(0, 0, 0)), t); stand('mia', m, faceTo(m, at(0, 0, 0)), t); } },
    4: { look: 'fdusk', wide: 40, P: () => at(0.5, 3.6, -20), L: () => at(0, 5.6, 0), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(0, 3, -40) }) }); const d = at(-3.4, 0, -9.5), m = at(3.0, 0, -9.8); stand('dan', d, faceTo(d, at(0.5, 0, -20)), t); stand('mia', m, faceTo(m, at(0.5, 0, -20)), t); } },
    7: { look: 'fdusk', wide: 40, P: () => at(12, 6.0, 13), L: () => at(0, 5.0, 0), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(0, 3, -40) }) }); const d = at(4.5, 0, 5); stand('dan', d, faceTo(d, at(12, 0, 13)), t); } },
    8: { look: 'fdusk', wide: 40, P: () => at(-15, 21, -12), L: () => at(0, 3, 0), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(0, 3, -40) }) }); const d = at(-4, 0, -6.5); stand('dan', d, faceTo(d, at(-15, 0, -12)), t); } },
    // ---------------- head close: front 3/4 (eyes, HORIZONTAL pupils, horn ridges, nose pad), side, hoof close
    9: { look: 'fdusk', wide: 25, fov: 55, P: () => at(-5.5, 10.2, -16.5), L: () => at(0, 9.0, -8.4), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ head: [0.05, -0.15, 0], lookAt: at(-6, 8, -30) }) }); } },
    10: { look: 'fdusk', wide: 25, fov: 55, P: () => at(-9.5, 9.4, -7.8), L: () => at(0, 9.1, -8.0), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(0, 8, -30) }) }); } },
    11: { look: 'fdusk', wide: 25, fov: 60, P: () => at(-3.5, 1.6, -9.0), L: () => at(-1.2, 1.4, -3.2), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(0, 3, -40) }) }); const d = at(-3.6, 0, -4.6); stand('dan', d, faceTo(d, at(-1.5, 0, -3.15)), t, { face: 'scared' }); } },
    // ---------------- poses: charge (head LOWERED), lie down, bleat-roar, yawn, butt, lids shut
    12: { look: 'fdusk', wide: 40, P: () => at(-20, 4.0, -6), L: () => at(0, 4.0, -3), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.HEADLOW, lookAt: at(0, 4, -60) }); const d = at(-4, 0, -11); stand('dan', d, faceTo(d, at(-20, 0, -6)), t, { face: 'scared' }); } },
    14: { look: 'fdusk', wide: 40, P: () => at(-14, 3.0, -16), L: () => at(0, 3.5, -2), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.lie(1, { p: C0, ry: RY, gy: C0.y }), lookAt: at(0, 2, -40) }); const m = at(-3.6, 0, -9.0); stand('mia', m, faceTo(m, at(-14, 0, -16)), t); } },
    16: { look: 'fdusk', wide: 30, fov: 60, P: () => at(-11, 8.0, -15), L: () => at(0, 9.0, -7), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.bleat(1) }); } },
    17: { look: 'fdusk', wide: 30, fov: 60, P: () => at(-10, 9.5, -14), L: () => at(0, 9.6, -7), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.yawn(1) }); } },
    18: { look: 'fdusk', wide: 30, fov: 60, P: () => at(-8, 5.0, -15), L: () => at(0, 5.5, -8), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.butt(1), lookAt: at(0, 4, -40) }); } },
    19: { look: 'fdusk', wide: 30, fov: 55, P: () => at(-6, 8.2, -16), L: () => at(0, 8.4, -8.4), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lidAll: 0.85 }) }); } },
    21: { look: 'fdusk', wide: 30, fov: 55, P: () => at(-6, 8.2, -16), L: () => at(0, 8.4, -8.4), run(t) { RAM.pose({ p: C0, ry: RY, gy: C0.y, ...RAM.stand({ lookAt: at(-30, 9, -20), flare: 1 }) }); } },

    // ================= ACTION CLIPS (local time t over the line's span) =================
    // [6] THE CHARGE down Main Street's grade: gallop, head LOWERED, horns forward, eyes up on the door; planted hooves
    6: { look: 'fdusk', wide: 50, clip: 1, P: () => st(6.8, 92).add(v3(0, 2.4, 0)), L: () => T.rp6 || st(0, 60), run(t) {
        const o = { gait: 'gallop', from: st(0, 26), ry: PI, s: 10.5 * t, ground };
        RAM.pose({ ...RAM.charge(o), lookAt: DOOR() }); T.rp6 = RAM.root.position.clone().add(v3(0, 4.5, 0));
        const d = st(8.2, 84); stand('dan', d, faceTo(d, st(0, 60)), t, { face: 'scared' });
        slide(6, t); report(6, t, dur(6)); } },
    // [13] the slow CALM WALK HOME, uphill (starts from a stand: no pop)
    13: { look: 'fdusk', wide: 45, clip: 1, P: () => PZ(-15, 150, 4.0), L: () => PZ(1.5, 163, 4.5), run(t) { home13(t); } },
    25: { look: 'fdusk', wide: 40, clip: 1, P: () => st(7.6, 99).add(v3(0, 2.6, 0)), L: () => st(0, 113).add(v3(0, 5.5, 0)), run(t) {
        const s = Math.max(0, t - 0.3) * 2.3; const o = { gait: 'walk', from: st(0, 122), ry: 0, s, s0: 0, ground };
        RAM.pose({ ...RAM.walkHome(o) });
        const d = st(8.0, 104), m = st(8.6, 106); stand('dan', d, faceTo(d, st(0, 115)), t); stand('mia', m, faceTo(m, st(0, 115)), t);
        slide(25, t); report(25, t, dur(25)); } },
    // [1] TURN and BOUND back up the mountain: from a stand facing the bank, an arc (r 5, a half turn to its left), then bounding;
    //     Mrs. Dove riding on its back (seat frame)
    // (accelerates to 10 m/s, then holds it)
    1: { look: 'fdusk', wide: 50, clip: 1, P: () => PZ(-19, 149, 6.0), L: () => PZ(3, 153, 5.0), run(t) {
        const x = Math.max(0, t - 0.35), s = x < 10 / 3.6 ? 0.5 * 3.6 * x * x : 0.5 * 3.6 * (10 / 3.6) ** 2 + 10 * (x - 10 / 3.6); const path = RAM.arcPath({ from: PZ(0, 160), ry0: PI, r: 5.0, ang: PI });
        RAM.pose({ ...RAM.boundHome({ path, s, s0: 0, ground }), lookAt: undefined });
        rider(t, 'seat'); { const ms = []; RAM.root.traverse(n => { if (n.isMesh && n.visible) ms.push(n); }); const c = SET.clashWorld(DOVE, ms, { tol: 0.02, parts: ['Torso'] }); if (c.length) once('clash1@' + t.toFixed(1), c.slice(0, 3), RAM.obbClear(SET.partBox(DOVE, 'Torso'))); } slide(1, t); report(1, t, dur(1)); } },
    // [5] the BUTT: the charge across the plaza, the forehead meets the door AT tHit (BOOM), the recoil, standing
    5: { look: 'fdusk', wide: 50, clip: 1, P: () => PZ(-14, 159, 3.6), L: () => PZ(0, 169, 4.6), run(t) {
        const tHit = 2.2, v = 12; const B = buttRoot(); const o = { gait: 'gallop', from: B.root, ry: PI, s: v * (t - tHit), sEnd: 0, ground };
        let pose = RAM.charge(o); const b = RAM.buttAt(t, tHit); const w = 1 - RAM.ramp(t, tHit + 0.5, 0.8);
        pose = { ...pose, neck: [lerp(pose.neck[0], b.neck[0], smt(tHit - 0.5, tHit - 0.2, t)) * 1, 0], head: [lerp(pose.head[0], b.head[0], smt(tHit - 0.5, tHit - 0.2, t)), 0, 0], pitch: pose.pitch + (b.pitch || 0) * w };
        if (t > tHit) { const rc = -0.7 * smt(tHit, tHit + 0.3, t) * (1 - smt(tHit + 0.5, tHit + 1.2, t)); pose.p = pose.p.clone().add(v3(0, 0, rc)); pose.neck = [lerp(b.neck[0], 0.2, smt(tHit + 0.4, tHit + 1.1, t)), 0]; pose.head = [lerp(b.head[0], 0.3, smt(tHit + 0.4, tHit + 1.1, t)), 0, 0]; }
        RAM.pose({ ...pose, lookAt: DOOR() });
        if (Math.abs(t - tHit) < 0.021) LOG.x5 = { foreheadZ: +(RAM.foreheadC().z - tn(0, 0, 0).z).toFixed(3), doorFront: B.doorZ, headMax: +(new THREE.Box3().setFromObject(RAM.N.Head).max.z - tn(0, 0, 0).z).toFixed(3) };
        slide(5, t); report(5, t, dur(5)); } },
    // [23] the BUTT LOOP (8): night, the empty plaza, hitting the door again and again
    23: { look: 'fnight', wide: 50, clip: 1, P: () => PZ(13, 156, 3.0), L: () => PZ(0, 168, 4.8), run(t) {
        const B = buttRoot(); const r = RAM.buttLoop(t, 0.35, { strikeRoot: B.root, ry: PI, ground, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() });
        slide(23, t); report(23, t, dur(23)); } },
    // [15] the GATE BURST: through the wooden gate at a gallop, the bleat-roar
    15: { look: 'fdusk', wide: 50, clip: 1, P: () => st(5.5, 30).add(v3(0, 1.8, 0)), L: () => st(0, 2).add(v3(0, 6.5, 0)), run(t) {
        const o = { gait: 'gallop', from: st(0, -9), ry: PI, s: Math.max(0, t - 0.1) * 9.5, s0: 0, ground };
        const g = RAM.charge(o); const bl = RAM.bleatAt(t, 1.55, 1.3), w = smt(1.45, 1.75, t) * (1 - smt(2.6, 2.95, t));
        RAM.pose(RAM.mix(g, { ...g, ...bl, legs: g.legs, p: g.p }, w));
        const fz = RAM.foreheadC().z - tn(0, 0, 0).z; if (SET.gate24) SET.gate24(smt(-1.6, -0.2, fz));
        slide(15, t); report(15, t, dur(15)); } },
    // [20] the STOMP: galloping, a front hoof lands ON Mia's red book (one of the gallop's own planted spots) and it squashes flat
    20: { look: 'fdusk', wide: 40, clip: 1, P: () => (T.bk20 || st(0, 100)).clone().add(v3(-5.0, 1.3, 7.5)), L: () => (T.bk20 || st(0, 100)).clone().add(v3(0, 1.5, -1.0)), run(t) {
        const v = 10.5, o = { gait: 'gallop', from: st(0, 68), ry: PI, ground: g20 };
        const pl = RAM.plants(o, 'FR', v * 1.2, v * 2.0)[0]; T.bk20 = pl.p.clone(); T.bk20.y = ground(pl.p.x, pl.p.z); T.tLand20 = pl.s0 / v;
        book20(t); RAM.pose({ ...RAM.charge({ ...o, s: v * t }), lookAt: DOOR() });
        slide(20, t); report(20, t, dur(20)); } },
    // [31] (37) at the gate: glances down at the door, yawns, lies down
    31: { look: 'fdusk', wide: 40, clip: 1, P: () => st(5.5, 24).add(v3(0, 3.0, 0)), L: () => st(0, 0).add(v3(0, 4.8, 0)), run(t) {
        if (SET.gate24) SET.gate24(1);
        const p = st(0, 0.5), base = { p, ry: PI, ground }; let pose = { ...base, ...RAM.CALM };
        const gl = RAM.glance(smt(0.2, 0.8, t) * (1 - smt(1.0, 1.4, t))); pose = { ...pose, neck: [pose.neck[0] + gl.neck[0], 0], head: [pose.head[0] + gl.head[0], 0, 0] };
        const yw = RAM.yawnAt(t, 1.05, 1.5); pose = { ...pose, jaw: yw.jaw, lidAll: Math.max(pose.lidAll, yw.lidAll), neck: [pose.neck[0] + yw.neck[0], 0], head: [pose.head[0] + yw.head[0], 0, yw.head[2]] };
        const lu = smt(2.05, 3.5, t); if (lu > 0) { const li = RAM.lie(lu, base); pose = { ...pose, bodyY: li.bodyY, legs: li.legs, pitch: li.pitch, lidAll: Math.max(pose.lidAll, li.lidAll), neck: [lerp(pose.neck[0], li.neck[0], lu), 0], head: [lerp(pose.head[0], li.head[0], lu), 0, 0] }; }
        RAM.pose({ ...pose, lookAt: DOOR() }); slide(31, t); report(31, t, dur(31)); } },
    // [33] SKID to a stop (hoof sparks), NOSE ON THE CANVAS inches over Daniel, sniff, snort, turns and walks home
    33: { look: 'fdusk', wide: 45, clip: 1, P: () => PZ(-12, 155, 5.0), L: () => PZ(0, 169.5, 4.6), run(t) { canvas33(t); } },
    // [34] the HOOK: Mrs. Dove running ahead; the right horn scoops her (from behind, under her arms), the toss, she flips over its
    //      head onto its back; it gallops on carrying her
    34: { look: 'fdusk', wide: 50, clip: 1, P: () => T.cp34 || st(-6, 125).add(v3(0, 5, 0)), L: () => (T.rp34 || PZ(0, 135)).clone(), run(t) { hook34(t); } },
  };
  const lerp = (a, b, u) => a + (b - a) * u;

  // ================= [33] skid -> nose on the canvas -> sniff -> snort
  const canvasPlane = () => { if (SET.awning24) SET.awning24(1); const awn = T24.awning; awn.updateMatrixWorld(true); const n = v3(0, 0, -1).transformDirection(awn.matrixWorld).normalize();
    const hy = awn.getWorldPosition(v3()).y, a = awn.rotation.x; return { n, P0: awn.localToWorld(v3(0, -3, -0.12)), at: y => awn.localToWorld(v3(0, -(hy - y) / Math.cos(a), -0.12)) }; };
  const distTo = (C, p) => C.n.dot(p.clone().sub(C.P0));
  const NOSEP = { neck: [0.5, 0], head: [-0.05, 0, 0], ear: 0.3, flare: 0.5 };   // neck reaching forward-down, face level: the nose ~6 m up
  // Daniel under the canvas: crouched low, arms up over his head (shielding), clear of his own torso
  const danCower = t => { stand('dan', PZ(0, 175.3, 1.2), PI, t, { face: 'scared' }); for (const [k, sg] of [['ArmL', 1], ['ArmR', -1]]) SET.aim('dan', k, -2.5, 0, -sg * 0.32); CH.dan.g.updateMatrixWorld(true); };
  let E33 = null;
  // the nose goes HIGH on the canvas (6 m): then every hoof stays on the plaza (z < 170.8), even braced in the skid
  function end33() { if (E33) return E33; const C = canvasPlane(); danCower(0); const hy = SET.partTop ? SET.partTop('dan', 'Head') : 1.2 + 1.3;
    const tgt = C.at(6.0 + T0.y); tgt.y = 6.0 + T0.y; let P = { p: PZ(0, 166), ry: PI, ground, ...NOSEP }; P = RAM.noseTo(P, tgt); RAM.pose(P);
    E33 = { p: P.p.clone(), head: P.head[0], tgt, danTop: hy, rel: f3(P.p.clone().sub(T0)), hoofF: f3(RAM.hoofP('FR').sub(T0)), bracedFz: +(P.p.z - T0.z + 3.15 + 1.7).toFixed(2), d: +distTo(C, RAM.noseTip()).toFixed(3) }; once('end33', E33); RAM.reset(); return E33; }
  // per-frame: the head pitch that puts the nose tip `clr` off the canvas plane (bisection; the pose is posed at the answer)
  function noseSolve(P, C, clr) { let lo = P.head[0] - 0.6, hi = P.head[0] + 0.6; const f = h => { RAM.pose({ ...P, head: [h, P.head[1] || 0, P.head[2] || 0] }); return distTo(C, RAM.noseTip()) - clr; };
    let flo = f(lo), fhi = f(hi); if (flo * fhi > 0) { const h = flo > fhi ? lo : hi; f(h); return h; }
    for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2, fm = f(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; } f(hi); return hi; }
  function canvas33(t) { const C = canvasPlane(), e = end33();
    const tS = Wl(33, 'skids') - 0.15, D = 1.0, v0 = 11, tN = Wl(33, 'nose') + 0.1, tSn = Wl(33, 'sniff'), tSt = Wl(33, 'snort');
    const sk = { endP: e.p, ry: PI, v0, dur: D, ground }; const from = RAM.skidFrom(sk);
    const g = RAM.charge({ gait: 'gallop', from, ry: PI, s: v0 * (t - tS), ground }), k = RAM.skid(t, tS, sk), w = smt(tS, tS + 0.3, t);
    let P = t < tS ? g : RAM.mix(g, k, w); P = { ...P, p: (t < tS ? g.p : w < 1 ? g.p.clone().lerp(k.p, w) : k.p), ground };
    const wN = smt(tN - 0.45, tN, t); P.neck = [lerp(P.neck[0], NOSEP.neck[0], wN), 0]; P.head = [lerp(P.head[0], e.head, wN), 0, 0];
    const sn = RAM.sniffAt(t, tSn, 0.36), so = RAM.snort(t, tSt); P.flare = Math.max(P.flare || 0, (sn.flare || 0) * smt(tSn, tSn + 0.25, t), so.flare); P.ear = Math.max(P.ear || 0, so.ear, 0.3);
    P.lookAt = e.tgt; if (RAM.sparks) RAM.sparks(t, tS, { ...sk, from });
    const clr = 0.015 + (1 - wN) * 2.5 + 0.32 * (so.flare / 1.3);
    if (wN > 0) noseSolve(P, C, clr); else RAM.pose(P);
    const d = distTo(C, RAM.noseTip()); if (t > tN) LOG.x33 = { ...(LOG.x33 || {}), minD: Math.min((LOG.x33 || {}).minD ?? 9, +d.toFixed(3)), maxD: Math.max((LOG.x33 || {}).maxD ?? -9, t < tSt - 0.1 ? +d.toFixed(3) : -9) };
    danCower(t);
    if (t > tS + D + 0.05) slide(33, t); report(33, t, dur(33)); }
  // ================= [13] after the canvas: backs off (head up), turns east and walks home (calm)
  function home13(t) { const e = end33(), back = 2.8, t1 = 1.25;
    let P; const wb = smt(0.3, t1, t);
    if (t < t1) { const g = RAM.gait({ gait: 'walk', from: e.p, ry: PI, s: -back * wb, s0: -back, sEnd: 0, ground, G: { L: 3.0 } }); P = { ...g, neck: [lerp(NOSEP.neck[0], RAM.CALM.neck[0], wb), 0], head: [lerp(e.head, RAM.CALM.head[0], wb), 0, 0], lidAll: lerp(0, RAM.CALM.lidAll, wb), ear: RAM.CALM.ear }; }
    else { const B = e.p.clone().add(v3(0, 0, -back)); const path = RAM.arcPath({ from: B, ry0: PI, r: 6.5, ang: PI }); const x = t - t1, s = 2.2 * (x < 0.7 ? x * x / 1.4 : x - 0.35);
      P = RAM.walkHome({ path, s, s0: 0, ground }); }
    RAM.pose(P); slide(13, t); report(13, t, dur(13)); }
  // ================= [34] the HOOK: Dove runs ahead, the right horn scoops her from behind under the arms, tosses her over its head,
  //                    she lands on its back (seat) and it gallops on carrying her
  const H34 = { vR: 7, vD: 4.0, tC: 0.6, Th: 3.4, uC: 0.31, uR: 0.76, fly: 2.4 };
  const ram34 = tt => { const o = { gait: 'gallop', from: st(0, 98), ry: PI, s: H34.vR * tt, ground }; const g = RAM.charge(o); const u = (tt - H34.tC) / H34.Th + H34.uC;
    if (u <= 0 || u >= 1) return { ...g, lookAt: DOOR() }; const h = RAM.hook(u), hb = g._hb * (1 - smt(0, 0.12, u) * (1 - smt(0.88, 1, u))); return { ...g, neck: [h.neck[0] + 0.5 * hb, 0], head: [h.head[0] - 0.4 * hb, 0, 0], pitch: g.pitch + h.dPitch, lift: g.lift + h.dLift, ear: h.ear, flare: h.flare, lookAt: DOOR() }; };
  // Dove's arms, set over whatever the clip gave (weight w): out to the sides swinging while she runs (the R6 run clip swings them
  // through her torso: the arm net then snaps them), thrown UP once the horn has her, back to the clip's (the sit) before landing
  const armsOver = (id, tt) => { const ch = CH[id], tl = tL34(), w = 1 - smt(tl - 0.9, tl - 0.25, tt), up = smt(H34.tC, H34.tC + 0.6, tt) * (1 - smt(tl - 1.7, tl - 0.95, tt)), sw = Math.sin(tt * 8 * (CH[id].rate || 1));
    if (w <= 0) return; for (const [k, sg] of [['ArmL', 1], ['ArmR', -1]]) { const P = ch.P[k], q0 = P.quaternion.clone(), p0 = P.position.clone();
      SET.aim(id, k, lerp(0.5 * sw * sg, -2.7, up), 0, -sg * lerp(0.42, 0.3, up)); P.quaternion.copy(q0.slerp(P.quaternion.clone(), w)); P.position.copy(p0.lerp(P.position.clone(), w)); } ch.g.updateMatrixWorld(true); };
  const tL34 = () => H34.tC + (H34.uR - H34.uC) * H34.Th + H34.fly;
  const doveOpt = (tt, extra = {}) => { const tl = tL34(), act = [[tl - 0.8, 'sit', { w: smt(tl - 0.8, tl - 0.1, tt) }]]; const am = 1.3 * (1 - smt(H34.tC - 0.3, H34.tC + 0.15, tt)); return tt < H34.tC ? { t: tt, walk: tt * 8, amp: am, run: am > 0.05 ? 1 : 0, face: 'scared', calm: true, ...extra } : { t: tt, walk: tt * 8, amp: am, run: 0, face: 'scared', calm: true, act, ...extra }; };
  let A34 = null;
  function attach34() { if (A34) return A34; const id = DOVE, tC = H34.tC; RAM.pose(ram34(tC)); const hp = RAM.hookP('R'), hz = hp.z;
    // clear over the last 0.6 s of the approach too (the horn sweeps down behind her while she runs)
    const put = d => { let m = 9; for (let tt = tC - 0.6; tt <= tC + 1e-6; tt += 0.05) { RAM.pose(ram34(tt)); const p = v3(hp.x, 0, hz + d + H34.vD * (tt - tC)); p.y = ground(p.x, p.z);
        E.S(id, p, 0, doveOpt(tt)); armsOver(id, tt); if (SET.groundFeet) SET.groundFeet(id, ground); CH[id].g.updateMatrixWorld(true); for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) m = Math.min(m, RAM.obbClear(SET.partBox(id, k)).m); }
      RAM.pose(ram34(tC)); return m; };
    let lo = -1.0, hi = 3.0; for (let it = 0; it < 16; it++) { const m = (lo + hi) / 2; if (put(m) > 0.02) hi = m; else lo = m; } const d = hi; put(d); { const p = v3(hp.x, 0, hz + d); p.y = ground(p.x, p.z); E.S(id, p, 0, doveOpt(tC)); armsOver(id, tC); if (SET.groundFeet) SET.groundFeet(id, ground); CH[id].g.updateMatrixWorld(true); }
    const g = CH[id].g, horn = RAM.N.horns.R; horn.updateMatrixWorld(true);
    A34 = { d, q0: g.quaternion.clone(), p0: g.position.clone(), off: horn.worldToLocal(CH[id].P.Torso.getWorldPosition(v3())), qrel: horn.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(g.quaternion.clone()), hookY: +(hp.y - ground(hp.x, hp.z)).toFixed(2), torsoY: +(CH[id].P.Torso.getWorldPosition(v3()).y - g.position.y).toFixed(2) };
    once('attach34', { d: +d.toFixed(3), hookY: A34.hookY, torsoY: A34.torsoY }); return A34; }
  const placeTorso = (id, q, c) => { const g = CH[id].g; g.quaternion.copy(q); g.updateMatrixWorld(true); const tc = CH[id].P.Torso.getWorldPosition(v3()); g.position.add(c.clone().sub(tc)); g.updateMatrixWorld(true); };
  function hornHold(id, tt) { const A = attach34(); RAM.pose(ram34(tt)); const horn = RAM.N.horns.R; horn.updateMatrixWorld(true);
    // she is carried RIGIDLY on the horn (the horn's frame) from the contact to the release
    E.S(id, v3(0, 0, 0), 0, doveOpt(tt)); armsOver(id, tt); placeTorso(id, horn.getWorldQuaternion(new THREE.Quaternion()).multiply(A.qrel), horn.localToWorld(A.off.clone()));
    return { q: CH[id].g.quaternion.clone(), c: CH[id].P.Torso.getWorldPosition(v3()) }; }
  // the seat: sitting, facing forward, raised until no part is inside the ram; returns the torso centre + orientation
  function seatSolve(id, tt, opt) { const S = RAM.seatFrame(); E.S(id, v3(0, 0, 0), 0, opt); armsOver(id, tt); const q = S.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Yax, PI)); placeTorso(id, q, S.c.clone().add(v3(0, 1.0, 1.3).applyQuaternion(S.q)));
    const g = CH[id].g; for (let it = 0; it < 6; it++) { let m = 9; for (const k of ['Torso', 'LegL', 'LegR', 'Head']) m = Math.min(m, RAM.obbClear(SET.partBox(id, k)).m); if (m > 0.1 && m < 0.16) break; g.position.y += (0.13 - m); g.updateMatrixWorld(true); }
    return { q, c: CH[id].P.Torso.getWorldPosition(v3()) }; }
  // the flight (release -> seat), raw: no clearance lift. Returns the ram's up (the lift direction)
  function flight34(t) { const id = DOVE, { tC, Th, uC, uR, fly } = H34, tR = tC + (uR - uC) * Th;
    const R = hornHold(id, tR); const RB = RAM.N.Body.getWorldQuaternion(new THREE.Quaternion()), c0L = RAM.N.Body.worldToLocal(R.c.clone());
    RAM.pose(ram34(t)); const bq = RAM.N.Body.getWorldQuaternion(new THREE.Quaternion()), opt = doveOpt(t);
    const S = seatSolve(id, t, opt), w = smt(0, 1, (t - tR) / fly);   // eased: leaves the horn at the horn's speed (~0), lands soft
    if (w < 1) { const bl = RAM.N.Body; const c1l = bl.worldToLocal(S.c.clone()), seatL = bl.worldToLocal(RAM.seat());
      const T = RAM.toss(w, { c0L, seatOff: c1l.sub(seatL), apex: 3.2, out: 2.8 });
      // body-space orientation: release -> seat, plus one back flip about the body's across axis
      const qa = RB.clone().invert().multiply(R.q), qb = bq.clone().invert().multiply(S.q); const qm = qa.clone().slerp(qb, smt(0.25, 1, w));
      const spin = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), 2 * PI * smt(0.3, 0.8, w));
      E.S(id, v3(0, 0, 0), 0, opt); armsOver(id, t); placeTorso(id, bq.clone().multiply(spin).multiply(qm), T.c); }
    return { up: v3(0, 1, 0).applyQuaternion(bq), w }; }
  const clear34 = () => { let m = 9; for (const k of ['Torso', 'Head', 'LegL', 'LegR']) m = Math.min(m, RAM.obbClear(SET.partBox(DOVE, k)).m); return m; };
  // the lift that keeps her clear of the ram in flight, as a SMOOTH function of time: measured on a 1/60 s table once, widened
  // (max over +-0.3 s) and blurred, so it rises and falls over >= 0.3 s (never a pop)
  let K34 = null;
  function kTable() { if (K34) return K34; const { tC, Th, uC, uR, fly } = H34, tR = tC + (uR - uC) * Th, dt = 1 / 60, n = Math.ceil(fly / dt) + 1, raw = [];
    for (let i = 0; i < n; i++) { const tt = tR + i * dt, f = flight34(tt), g = CH[DOVE].g; let k = 0; if (tt < tR + fly) for (let it = 0; it < 6; it++) { const m = clear34(); if (m >= 0.05) break; const d = 0.06 - m; k += d; g.position.addScaledVector(f.up, d); g.updateMatrixWorld(true); } raw.push(k); }
    const dil = raw.map((_, i) => { let m = 0; for (let j = Math.max(0, i - 18); j <= Math.min(n - 1, i + 18); j++) m = Math.max(m, raw[j]); return m; });
    let bl = dil; for (let pass = 0; pass < 2; pass++) bl = bl.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 9); j <= Math.min(n - 1, i + 9); j++) { s += bl[j]; c++; } return Math.max(s / c, dil[i] * 0); });
    const out = bl.map((v, i) => Math.max(v, raw[i]));
    K34 = { tR, dt, k: out }; once('kTable', 'max raw', +Math.max(...raw).toFixed(3), 'max k', +Math.max(...out).toFixed(3), 'raw/0.05s', raw.filter((_, i) => i % 3 === 0).map(v => +v.toFixed(2)));
    { const parts = []; for (let i = 0; i < n; i += 6) { flight34(tR + i * dt); let m = 9, at = ''; for (const k of ['Torso', 'Head', 'LegL', 'LegR']) { const c = RAM.obbClear(SET.partBox(DOVE, k)); if (c.m < m) { m = c.m; at = k + '>' + c.at; } } parts.push([+(i * dt).toFixed(2), m, at]); } once('kParts', parts); } RAM.reset(); return K34; }
  const kAt = t => { const K = kTable(), x = (t - K.tR) / K.dt, i = Math.floor(x), f = x - i; if (i < 0) return 0; if (i >= K.k.length - 1) return K.k[K.k.length - 1]; return K.k[i] * (1 - f) + K.k[i + 1] * f; };
  function hook34(t) { const id = DOVE, A = attach34(), { tC, Th, uC, uR, fly } = H34, tR = tC + (uR - uC) * Th; kTable();
    RAM.root.userData.qaHeldBy = t >= tC - 0.05 ? id : undefined;
    if (t < tC) { RAM.pose(ram34(t)); const p = A.p0.clone().add(v3(0, 0, H34.vD * (t - tC))); p.y = ground(p.x, p.z); run(id, p, 0, t, doveOpt(t)); armsOver(id, t); }
    else if (t < tR) { hornHold(id, t); SET.qaState22 && SET.qaState22(id, 'air'); }
    else { const f = flight34(t); if (t < tR + fly) { const g = CH[id].g; g.position.addScaledVector(f.up, kAt(t)); g.updateMatrixWorld(true); } SET.qaState22 && SET.qaState22(id, 'air'); }
    { const m = clear34(); if (m < 0) { LOG.x34 = LOG.x34 || []; if (LOG.x34.length < 12) LOG.x34.push([+t.toFixed(2), m]); } }
    { const r = RAM.root.position; T.rp34 = r.clone().add(v3(-1, 3.0, 6)); const cz = r.z + 20; T.cp34 = v3(r.x - 4.2, ground(r.x - 4.2, cz) + 4.6, cz); } slide(34, t); report(34, t, dur(34)); }
  // the strike root: the ram's root where, in the butt pose, the FRONT of its head meets the door's front face
  let BR = null;
  function buttRoot() { if (BR) return BR; const doorZ = 176 - 0.32; let R0 = PZ(0, 164);
    for (let it = 0; it < 3; it++) { RAM.pose({ ...RAM.gait({ gait: 'gallop', from: R0, ry: PI, s: 0, sEnd: 0, ground }), ...RAM.butt(1) }); const hz = new THREE.Box3().setFromObject(RAM.N.Head).max.z - tn(0, 0, 0).z; R0 = R0.clone().add(v3(0, 0, doorZ - hz)); }
    RAM.reset(); BR = { root: R0, doorZ }; once('buttRoot', 'root z', +(R0.z - tn(0, 0, 0).z).toFixed(2)); return BR; }
  // the red book (a proof stand-in: the props part owns the real one) + the ground under the stomping hoof = the book's top
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 1.0), new THREE.MeshStandardMaterial({ color: 0xb81e22, roughness: 0.6 })); book.name = 'proofBook24'; book.visible = false; world.add(book);
  const bookH = t => 0.16 * (1 - 0.86 * smt(T.tLand20 - 0.02, T.tLand20 + 0.25, t));
  let T20 = 0; const g20 = (x, z) => { const g = ground(x, z); if (!T.bk20) return g; const d = v3(x, 0, z).sub(T.bk20); return (Math.abs(d.x) < 0.5 && Math.abs(d.z) < 0.62) ? g + bookH(T20) : g; };
  function book20(t) { T20 = t; book.visible = true; const h = bookH(t); book.scale.set(1 + 0.25 * (1 - h / 0.16), h / 0.16, 1 + 0.2 * (1 - h / 0.16)); book.position.copy(T.bk20).add(v3(0, h / 2 + 0.01, 0)); book.rotation.y = 0.35; }
  // Mrs. Dove on its back (1.3 m behind RAM.seat(), clear of the mane): seated, facing forward, clinging (hands forward on the wool, SET.aim), raised until no part is inside the ram
  function rider(t, mode) { const id = DOVE; RAM.root.userData.qaHeldBy = id; const S = RAM.seatFrame(); const e = new THREE.Euler().setFromQuaternion(S.q, 'YXZ');
    E.S(id, v3(0, 0, 0), e.y + PI, { t, sit: 1, face: 'scared', calm: true }); for (const [k, sg] of [['ArmL', 1], ['ArmR', -1]]) SET.aim(id, k, -0.75, 0, -sg * 0.28); const g = CH[id].g; g.quaternion.copy(S.q).multiply(new THREE.Quaternion().setFromAxisAngle(Yax, PI)); g.updateMatrixWorld(true);
    const tc = CH[id].P.Torso.getWorldPosition(v3()); g.position.add(S.c.clone().add(v3(0, 1.0, 1.3).applyQuaternion(S.q)).sub(tc)); g.updateMatrixWorld(true);
    for (let it = 0; it < 6; it++) { let m = 9; for (const k of ['Torso', 'LegL', 'LegR', 'Head']) m = Math.min(m, RAM.obbClear(SET.partBox(id, k)).m); if (m > 0.1 && m < 0.16) break; g.position.y += (0.13 - m); g.updateMatrixWorld(true); }   // 0.13: the worn cape / hair count as Torso for the QA
    SET.qaState22 && SET.qaState22(id, 'air'); }
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'c24', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      hideAll(); RAM.reset(); T.STILL = 0; if (SET.awning24) SET.awning24(0); if (SET.gate24) SET.gate24(0); book.visible = false;   // set state is per view
      try { v.run(tt, u); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26);
      cam();
    };
    T.SUB[i] = [SB];
  }
}

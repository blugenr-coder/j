// s24 MODEL REVIEW 0 (world + creature + props): the FINISHED world (m24/world24.js) with the MODELLED Ram (m24/creature24.js on
// assets/t24_ram.glb, not the block-out), at the lenses STAGING.md uses. Stand-ins only for the cast (scale). Run:
//   TEST=review24_0 STILLS=<dir> SHOTS=1,2,... FRAC=0.5 node src/render.js stills 540 960
//   TEST=review24_0 LINES=a-b STEP=0.0333 node src/qa22.js
// Views: 1 HOOK frame 0 (0) | 2 crushed truck, Daniel passing (10) | 3 the dent close (10 'crushed') | 4 the SHINY truck + the Ram
// in its chrome (28) | 5 the truck mid-CRUNCH (28) | 6 hoof close on the cobbles (16) | 7 horn close (16 'Curled') | 8 the gate
// burst + the Ram (15) | 9 THE REVEAL POV (26) | 10 the reflection close (27) | 11 plaza side wide, the Ram at full size (1) |
// 12 OVERHEAD (12) | 13 TOP-DOWN line (29) | 14 night butt (8) | 15 nose on the canvas (33) | 16 lying at the gate, far (37) |
// 17 the library nook through the glass (13) | 18 the bakery window (12) | 19 the LEDGE by day (35) | 20 props close |
// 21 bleat close (15) | 22 yawn close (37) | 23 the hook wide (0 'it': high) | 24 the barber pole (12) | 25 the bank low (5)
import { world24, LAYOUT24, gh24 } from '../story/m24/world24.js';
import { ram24g } from '../story/m24/creature24.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH } = E;
  const T24 = world24(E);
  const RAM = ram24g(E, {});
  const tn = SET.tn, L = LAYOUT24, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('R24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2)); const rel = p => f3(p.clone().sub(tn(0, 0, 0)));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const ground = (x, z) => SET.gy(x, z);
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const gp = (x, z, dy = 0) => { const w = tn(x, 0, z); return v3(w.x, ground(w.x, w.z) + dy, w.z); };
  const S = (id, p, ry, o = {}) => { if (!CH[id]) return; E.S(id, p, ry, { t: 1, face: 'normal', calm: true, ...o }); if (SET.groundFeet) SET.groundFeet(id, ground); };
  const PLAT = L.bank.platY, DOVE = CH.dove ? 'dove' : CH.gma ? 'gma' : 'mom';
  const DOOR = () => SET.doorC24();
  const charge = (x, z, s, o = {}) => RAM.pose({ ...RAM.charge({ gait: 'gallop', from: tn(x, 0, z), ry: PI, s, ground }), lookAt: DOOR(), ...o });
  const standAt = (x, z, ry, o = {}) => { const p = gp(x, z); RAM.pose({ p, ry, ground, ...RAM.stand({ lookAt: DOOR(), ...o }) }); };
  const views = {
    1: { look: 'fdusk', wide: 60, fov: 84, P: t => tn(3.9 - 0.05 * t, 1.45 + 0.04 * t, 157.0 + 0.15 * t), L: () => tn(-0.25, 2.5, 172.0), run(t) {
        SET.door24({ open: 0.09 }); charge(-1.3, 150.5, 6 + 2 * t);
        SET.prop24('bagA', { p: tn(0.9, 1.7, 167.3), rx: 0.6, ry: 0.3, rz: 0.4 }); SET.prop24('bagB', { p: tn(3.4, 0.7, 167.9), rx: 1.5, ry: 1.4, rz: -0.6 });
        S(DOVE, gp(2.2, 167.6), PI + 0.35, { walk: 2.3 * 6, face: 'scared' }); } },
    2: { look: 'fdusk', wide: 30, fov: 72, P: t => tn(-3.4, gh24(95) + 2.2, 95.0 + 0.4 * t), L: () => tn(3.6, gh24(100) + 1.8, 100), run(t) { S('dan', gp(0.6, 98 + t), 0, { walk: t * 6, face: 'scared' }); } },
    3: { look: 'fdusk', wide: 20, fov: 60, P: t => tn(-0.6, gh24(98) + 2.0, 96.6 + 0.2 * t), L: () => tn(3.0, gh24(100) + 2.1, 100.6), run(t) {} },
    4: { look: 'fdusk', wide: 30, fov: 55, P: t => tn(-1.2, gh24(93) + 2.4, 93.0 + 0.2 * t), L: () => tn(3.0, gh24(99) + 2.3, 99.2), run(t) { T24.truck.set({ crush: 0, mirror: 1 });
        RAM.pose({ p: gp(-9.0, 99.5), ry: -PI / 2, ground, ...RAM.HEADLOW, lookAt: tn(3, 3, 99.5) }); } },
    5: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-6.0, gh24(96) + 2.6, 94.5), L: () => tn(3.0, gh24(99) + 2.2, 99.5), run(t) { T24.truck.set({ crush: 0.5 }); } },
    6: { look: 'fdusk', wide: 25, fov: 60, P: t => tn(-3.2, 0.7, 156.2), L: () => tn(0.6, 0.7, 151.6), run(t) { standAt(0, 154, PI); } },
    7: { look: 'fdusk', wide: 25, fov: 60, P: t => tn(-7.0, 9.5, 160.5), L: () => tn(0, 8.6, 159.2), run(t) { standAt(0, 152, PI); } },
    8: { look: 'fdusk', wide: 60, fov: 80, P: t => tn(-5.5, gh24(30) + 1.8, 30), L: () => tn(0, gh24(4) + 6.5, 3), run(t) { SET.gateBurst24(0.7 + t * 0.2);
        charge(0, -6, 10 + t * 2); } },
    9: { look: 'fdusk', wide: 50, fov: 70, P: t => tn(0.9, 3.0, 167.5 + 0.3 * t), L: () => tn(0.0, 4.2, 176), run(t) { SET.door24({ open: 0, refl: 0.92, warp: 0.25, blur: 0.0, glint: 0.6, gpos: 0.4 + 0.2 * t });
        charge(0, 136, 6 + 3 * t); S('dan', gp(1.0, 166.6), PI, { walk: t * 6, face: 'scared' }); S('mia', gp(-0.9, 166.2), PI, { walk: t * 6 + 1, face: 'scared' }); } },
    10: { look: 'fdusk', wide: 40, fov: 55, P: t => tn(0.35, 3.6, 171.0), L: () => tn(0.0, 4.4, 176), run(t) { SET.door24({ open: 0, refl: 0.92, warp: 0.25, blur: 0.0 }); charge(0, 140, 6 + 3 * t); } },
    11: { look: 'fdusk', wide: 60, fov: 80, P: t => tn(-20, 3.2, 152 + 0.3 * t), L: () => tn(0, 5.2, 160), run(t) { standAt(0, 160, PI);
        S('dan', gp(-4.2, 156.5), -PI / 2 - 0.6, { face: 'scared' }); S('mia', gp(-4.8, 158.2), -PI / 2 - 0.4, { face: 'scared' }); S('dad', gp(-6.2, 162.5), -PI / 2 - 0.4, { face: 'scared' }); } },
    12: { look: 'fdusk', wide: 120, fov: 70, P: t => tn(0.01, 175 - t, 80), L: () => tn(0, 0, 80.2), run(t) { } },
    13: { look: 'fdusk', wide: 60, fov: 60, P: t => tn(0.01, 62 - 2 * t, 158), L: () => tn(0, 0, 158.2), run(t) { SET.chargeLine24(1); charge(0, 138, 6);
        S('dan', gp(1.3, 165), PI, { walk: t * 6 }); S('mia', gp(-1.3, 164.6), PI, { walk: t * 6 + 1 }); } },
    14: { look: 'fnight', wide: 50, fov: 80, P: t => tn(13, 3.0, 156 + 0.3 * t), L: () => tn(0, 4.8, 168), run(t) { const B = tn(0, 0, 165.98); const r = RAM.buttLoop(1.2 + t * 0.4, 0.35, { strikeRoot: B, ry: PI, ground, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() }); } },
    15: { look: 'fdusk', wide: 45, fov: 75, P: t => tn(-12, 5.0, 155), L: () => tn(0, 4.6, 169.5), run(t) { SET.awning24(1);
        const p = gp(0, 164.6); RAM.pose({ p, ry: PI, ground, ...RAM.sniff(0.3), lookAt: DOOR() }); } },
    16: { look: 'fdusk', wide: 40, fov: 70, P: t => tn(5.5, gh24(24) + 3.0, 24), L: () => tn(0, gh24(0) + 4.8, 0), run(t) { SET.gate24(1);
        const p = gp(0, 0.5); RAM.pose({ p, ry: PI, ground, ...RAM.CALM, ...RAM.lie(1, { p, ry: PI, ground }), lidAll: 0.7, lookAt: DOOR() }); once('lie16', rel(RAM.root.position), RAM.root.visible, f3(RAM.box().min), f3(RAM.box().max)); } },
    17: { look: 'fdusk', wide: 30, fov: 65, P: t => tn(-3.2 + 0.1 * t, gh24(17) + 2.4, 15.0 + 0.2 * t), L: () => tn(-10.2, gh24(20) + 2.0, 20.5), run(t) {
        const n = T24.nook, at = n.grp.localToWorld(n.local.clone());   // (the cast's own nook helper, as cast24v view 21 stages it)
        const nOut = n.grp.localToWorld(n.local.clone().setZ(0)).sub(n.grp.localToWorld(n.local.clone().setZ(1))).normalize();
        if (SET.nook24) SET.nook24('mia', at, Math.atan2(nOut.x, nOut.z) + 0.25, t, { phones: false }); else S('mia', at, PI / 2 + 0.25, { sit: 1 }); } },
    18: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-2.5, gh24(70) + 2.0, 70 + 0.3 * t), L: () => { const B = T24.shops.BAKERY; return B.grp.localToWorld(v3(B.wxC, 1.3, 1.0)); }, run(t) {} },
    19: { look: 'fday', wide: 40, fov: 70, P: t => T24.ledge.position.clone().add(v3(-9 + 0.3 * t, 3.2, 12)), L: () => T24.ledge.position.clone().add(v3(0.5, 1.0, 0)), run(t) {
        const st = T24.ledgeSeat; S(DOVE, st, 0.3, { face: 'happy', sit: 1 }); SET.prop24('peel', { p: st.clone().add(v3(0.9, 0.03, 0.5)), ry: 0.6 }); } },
    20: { look: 'fday', wide: 12, fov: 50, P: t => tn(0.1 + 0.05 * t, 2.3, 150.4), L: () => tn(0, 0.2, 147.6), run(t) { const y = 0.04;
        SET.prop24('bagA', { p: tn(-0.75, y, 146.9), ry: 0.3 }); SET.prop24('bagB', { p: tn(0.15, y, 146.7), ry: -0.4 }); SET.prop24('banana', { p: tn(0.85, y + 0.06, 147.0), ry: 0.6 });
        SET.prop24('peel', { p: tn(-0.9, y + 0.02, 148.4), ry: 1.2 }); SET.prop24('rag', { p: tn(-0.25, y, 148.5), ry: 0.4 }); SET.prop24('keys', { p: tn(0.3, y + 0.03, 148.05), rx: -PI / 2, ry: 0.3 });
        SET.prop24('budL', { p: tn(0.62, y + 0.045, 148.55), rx: -PI / 2, ry: 0.4 }); SET.prop24('budR', { p: tn(0.8, y + 0.045, 148.6), rx: -PI / 2, ry: 1.0 });
        SET.prop24('roller', { p: tn(0.95, y + 0.06, 148.0), rx: -PI / 2, ry: -0.5 }); SET.prop24('tray', { p: tn(-0.2, y, 149.2), ry: 0.4 }); SET.prop24('book', { p: tn(0.7, y + 0.03, 149.2), ry: 0.5, rx: -PI / 2 }); } },
    21: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-9, 8.6, 174), L: () => tn(0, 9.0, 168), run(t) { RAM.pose({ p: gp(0, 160), ry: PI, ground, ...RAM.bleat(1), lookAt: DOOR() }); } },
    22: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-9, 9.2, 174), L: () => tn(0, 9.3, 168), run(t) { RAM.pose({ p: gp(0, 160), ry: PI, ground, ...RAM.yawn(1), lookAt: DOOR() }); } },
    23: { look: 'fdusk', wide: 60, fov: 84, P: t => tn(4.6, 7.0, 151), L: () => tn(0.4, 3.0, 172), run(t) { SET.door24({ open: 0.06 }); charge(-1.3, 150.5, 12 + 2 * t);
        S(DOVE, gp(2.2, 169.6), PI + 0.35, { walk: 2.3 * 6, face: 'scared' }); } },
    24: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-3.0, gh24(50) + 2.4, 51 + 0.3 * t), L: () => { const B = T24.shops.BARBER; return B.grp.localToWorld(v3(B.dx + 1.05, 2.3, -0.45)); }, run(t) { SET.barber24(t); } },
    25: { look: 'fdusk', wide: 50, fov: 80, P: t => tn(1.6, 1.0, 152 + 0.6 * t), L: () => tn(0, 6.5, 176), run(t) { SET.door24({}); } },
    26: { look: 'fdusk', wide: 20, fov: 55, P: t => tn(-4.2, gh24(98) + 1.6, 98.0), L: () => tn(3.0, gh24(99.5) + 1.6, 99.6), run(t) { T24.truck.set({ crush: 0.5 }); } },
    27: { look: 'fdusk', wide: 20, fov: 55, P: t => tn(-4.2, gh24(98) + 1.6, 98.0), L: () => tn(3.0, gh24(99.5) + 1.6, 99.6), run(t) { T24.truck.set({ crush: 1 }); } },
    28: { look: 'fdusk', wide: 20, fov: 60, P: t => tn(6.5, gh24(102) + 2.4, 106.5), L: () => tn(3.5, gh24(100) + 1.6, 99.6), run(t) { T24.truck.set({ crush: 1 }); } },
    29: { look: 'fdusk', wide: 20, fov: 55, P: t => tn(-4.2, gh24(98) + 1.6, 98.0), L: () => tn(3.0, gh24(99.5) + 1.6, 99.6), run(t) { T24.truck.set({ crush: 0.5 }); for (const { n } of T24.truck.morphs) { const g = n.geometry, N = g.attributes.normal, dn = g.morphAttributes.normal[0], P = g.attributes.position, dp = g.morphAttributes.position[0]; let bad = 0, ex = null, bigd = 0;
        for (let i = 0; i < N.count; i++) { const x = N.getX(i) + 0.5 * dn.getX(i), y = N.getY(i) + 0.5 * dn.getY(i), z = N.getZ(i) + 0.5 * dn.getZ(i), l = Math.hypot(x, y, z); if (!(l > 0.3)) { bad++; if (!ex || bad % 37 === 0) { ex = ex || []; if (ex.length < 6) ex.push([P.getX(i), P.getY(i), P.getZ(i), dp.getX(i), dp.getY(i), dp.getZ(i), N.getX(i), N.getY(i), N.getZ(i), dn.getX(i)].map(v => +v.toFixed(2))); } } bigd = Math.max(bigd, Math.hypot(dp.getX(i), dp.getY(i), dp.getZ(i))); }
        once('mn' + n.material.name, n.material.name, 'verts', N.count, 'bad', bad, ex, 'maxdp', +bigd.toFixed(2), 'rel', g.morphTargetsRelative); } T24.truck.root.traverse(n => { if (n.isMesh) n.castShadow = false; }); } },
    30: { look: 'fdusk', wide: 20, fov: 55, P: t => tn(-4.2, gh24(98) + 1.6, 98.0), L: () => tn(3.0, gh24(99.5) + 1.6, 99.6), run(t) { T24.truck.set({ crush: 0.5 }); T24.truck.root.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = false; } }); } },
  };
  const DUR = 4;
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'r24', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      SET.worldReset24(); hideAll(); RAM.reset();
      const t = (u ?? 0.5) * DUR;
      try { v.run(t); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(t), Lk = v.L(t); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26);
      cam();
      once('cam' + i, 'P', rel(P), 'L', rel(Lk));
    };
    T.SUB[i] = [SB];
  }
}

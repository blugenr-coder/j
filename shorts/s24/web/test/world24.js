// s24 WORLD SET SHEET (world part): builds m24/world24.js (sets + modelled props + fx + looks) with the setup STUB set hidden, plus
// the block-out RAM (m24/ram24.js, creature part: only to check the door / truck reflections and the scale) and replaces lines
// 0..N with fixed test lenses, each a slow eased move (no cast work: stand-ins only, for scale). Run:
//   TEST=world24 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//   T0=.. T1=.. TEST=world24 node src/render_range.js video 360 640 24
//   LINES=a-b STEP=0.0333 TEST=world24 node src/qa22.js
// Views (= line numbers): 0 throwaway | 1 HOOK frame 0 (dusk, the Ram head low, the door nearly shut, the tiny dark shape in the steel)
// | 2 MAIN STREET dusk UP to the gate + mountain | 3 MAIN STREET dusk DOWN to the bank | 4 OVERHEAD (12): one straight line |
// 5 the LIBRARY window + nook (13) | 6 the library INSIDE: books falling (15) | 7 the BARBER pole (12) | 8 the BAKERY window (12) |
// 9 the CRUSHED ice-cream truck (10) | 10 the SHINY truck + the Ram in its chrome (28) | 11 the BANK low (5) | 12 the bank window at
// NIGHT, Dad inside (9) | 13 the DOOR close: dents, the new dent, the rag on the steel (6) | 14 THE REVEAL POV (26) | 15 the AWNING
// down (32) | 16 the ALLEY + box pile (31) | 17 the GATE BURST mid-way (15): bar flying, splinters, dust | 18 the gate after the
// burst + the Ram (16) | 19 THE LEDGE by day (35) | 20 the door half painted brown + roller + tray (36, day) | 21 the TOWN SIGN (37)
// | 22 PROPS close (day) | 23 FX: hoof sparks + dust + pebbles + ring (dusk) | 24 NIGHT wide (8) | 25 the red book stomped flat (20)
// | 26 the mountain path down to the town (35 context, day) | 27 TOP-DOWN line (29) | 28 the BOOM (1): shudder + ring | 29 the plaza
// + banner GET TO THE BANK, low (0) | 30 the hall through the gap (22)
// Every measurement prints 'W24 <key> ...' (console.warn).
import { world24, LAYOUT24, gh24 } from '../story/m24/world24.js';
import { ram24 } from '../story/m24/ram24.js';
if (typeof window !== 'undefined') { window.addEventListener('error', e => console.warn('W24 STACK', String(e.error && e.error.stack).replace(/\n/g, ' | ').slice(0, 900))); window.addEventListener('unhandledrejection', e => console.warn('W24 REJ', String(e.reason && e.reason.stack).replace(/\n/g, ' | ').slice(0, 900))); }
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH } = E;
  let T24; try { T24 = world24(E); } catch (e) { console.warn('W24 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  let RAM = null; try { RAM = ram24(E); } catch (e) { console.warn('W24 RAM ERR', String(e).slice(0, 300)); }
  const tn = SET.tn, L = LAYOUT24, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('W24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const rel = p => f3(p.clone().sub(tn(0, 0, 0)));
  once('ledge', 'y', +(T24.ledgeY || 0).toFixed(2), 'seat', rel(T24.ledgeSeat), 'box', T24.ledgeBox ? [rel(T24.ledgeBox.min), rel(T24.ledgeBox.max)] : 0);
  once('ledgeGrid', T24.ledgeGrid);
  once('boxTop', rel(T24.boxTop()), 'pileBox', T24.boxBox ? [rel(T24.boxBox.min), rel(T24.boxBox.max)] : 0);
  once('props', Object.keys(T24.props).join(','));
  once('bankWin', rel(SET.MAP.BankWin24));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const ground = (id, y) => { if (SET.groundFeet) SET.groundFeet(id, SET.gy || (() => y)); };   // the feet on the real floor under each foot
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const gp = (x, z, dy = 0) => tn(x, (z < 140 && Math.abs(x) > 6 ? 0.15 : 0) + gh24(z) + dy, z);
  const SL = Math.atan(L.HG / (L.ramp[1] - L.ramp[0]));
  const S = (id, p, ry, o = {}) => { if (!CH[id]) return; E.S(id, p, ry, { t: 1, face: 'normal', calm: true, ...o }); ground(id, p.y); };
  const ramAt = (x, z) => tn(x, gh24(z), z);
  const gallop = (z, ph, o = {}) => { if (!RAM) return; const g = RAM.gallop(ph); RAM.pose({ p: ramAt(o.x || 0, z), ry: PI, ...RAM.HEADLOW, ...g, pitch: (g.pitch || 0) + SL * (z < 146 ? 1 : 0), ...o.extra }); };
  const PLAT = L.bank.platY, DOVE = CH.gma ? 'gma' : 'mom', PLATT = CH.pike ? 'pike' : 'dad';
  const views = {
    0: { look: 'fdusk', wide: 60, fov: 80, P: t => tn(0, 14, 120), L: () => tn(0, 6, 160), run(t) {} },
    1: { look: 'fdusk', wide: 60, fov: 84, P: t => tn(3.9 - 0.05 * t, 1.45 + 0.04 * t, 157.0 + 0.15 * t), L: () => tn(-0.25, 2.5, 172.0), run(t) {
        SET.door24({ open: 0.09, dent: 0 }); gallop(156.5, 0.31 + t * 0.4, { x: -1.3, extra: { neck: [1.0, 0], head: [0.3, 0, 0] } });
        SET.prop24('bagA', { p: tn(0.9, 1.7, 167.3), rx: 0.6, ry: 0.3, rz: 0.4 }); SET.prop24('bagB', { p: tn(3.4, 0.7, 167.9), rx: 1.5, ry: 1.4, rz: -0.6 });
        [[1.2, 166.2], [2.9, 165.1], [3.6, 163.6], [1.9, 162.4], [4.2, 161.0], [2.4, 167.3], [3.1, 166.6]].forEach(([x, z], k) => SET.prop24('orange' + k, { p: tn(x, 0.16 + (k > 4 ? 0.9 + k * 0.1 : 0), z), rx: k, ry: k * 2 }));
        S(DOVE, gp(2.2, 167.6), PI + 0.35, { walk: 2.3 * 6, face: 'scared' }); } },
    2: { look: 'fdusk', wide: 90, fov: 80, P: t => tn(-2.5, 3.2 + 0.1 * t, 150 - 0.4 * t), L: () => tn(0.5, 16, 40), run(t) { SET.fx24.pebbles(gp(-1.5, 144.5), t, 1, 2.5);
        S('dan', gp(-1.2, 140), 0, { walk: t * 6, amp: 1.2, face: 'scared' }); } },
    3: { look: 'fdusk', wide: 90, fov: 80, P: t => tn(2.5, 17 - 0.2 * t, 18 + 0.5 * t), L: () => tn(0, 6, 150), run(t) {} },
    4: { look: 'fdusk', wide: 120, fov: 70, P: t => tn(0.01, 175 - t, 80), L: () => tn(0, 0, 80.2), run(t) { S('dan', gp(0.8, 70), 0, { walk: t * 6 }); } },
    5: { look: 'fdusk', wide: 30, fov: 70, P: t => tn(-3.2 + 0.1 * t, gh24(17) + 2.4, 15.0 + 0.2 * t), L: () => tn(-10.2, gh24(20) + 2.0, 20.5), run(t) {
        const n = T24.nook, at = n.grp.localToWorld(n.local.clone()); S('mia', at, PI / 2 + 0.25, { sit: 1 }); S('dan', gp(-8.4, 18.6), -PI / 2 + 0.2, { face: 'scared' }); once('nook', rel(at)); } },
    6: { look: 'fdusk', wide: 30, fov: 70, P: t => { const r = T24.shops.LIBRARY; return r.grp.localToWorld(v3(r.wxC - 0.2, 2.2, -1.4)); }, L: () => { const r = T24.shops.LIBRARY; return r.grp.localToWorld(v3(r.wxC, 1.2, 3.0)); }, run(t) {
        SET.libBooks24(0.25 + t * 0.12); } },
    7: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-3.0, gh24(50) + 2.4, 51 + 0.3 * t), L: () => { const B = T24.shops.BARBER; return B.grp.localToWorld(v3(B.dx + 1.05, 2.3, -0.45)); }, run(t) { SET.barber24(t); } },
    8: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-2.5, gh24(70) + 2.0, 70 + 0.3 * t), L: () => { const B = T24.shops.BAKERY; return B.grp.localToWorld(v3(B.wxC, 1.3, 1.0)); }, run(t) {} },
    9: { look: 'fdusk', wide: 30, fov: 72, P: t => tn(-3.4, gh24(95) + 2.2, 95.0 + 0.4 * t), L: () => tn(3.6, gh24(100) + 1.8, 100), run(t) { S('dan', gp(0.6, 98 + t), 0, { walk: t * 6, face: 'scared' }); } },
    10: { look: 'fdusk', wide: 30, fov: 60, P: t => tn(-5.0, gh24(96) + 2.6, 95.5), L: () => tn(3.0, gh24(99) + 2.2, 99), run(t) { T24.truck.set({ crush: 0, mirror: 1 });
        if (RAM) RAM.pose({ p: ramAt(-2.2, 104 - t), ry: PI * 0.5, ...RAM.HEADLOW, ...RAM.walk(0.2 + t * 0.3), pitch: 0 }); } },
    11: { look: 'fdusk', wide: 50, fov: 80, P: t => tn(1.6, 1.0, 152 + 0.6 * t), L: () => tn(0, 6.5, 176), run(t) { SET.door24({}); } },
    12: { look: 'fnight', wide: 30, fov: 55, P: t => tn(-5.0, PLAT + 3.4, 170.5 + 0.2 * t), L: () => SET.MAP.BankWin24.clone().add(v3(0, 0.1, 0)), run(t) { S('dad', tn(-6.35, PLAT, 177.55), PI, { face: 'angry' }); } },
    13: { look: 'fdusk', wide: 20, fov: 55, P: t => tn(-3.4, PLAT + 2.4, 171.2 + 0.2 * t), L: () => tn(-0.4, 4.3, 176), run(t) { SET.door24({});
        const a = t * 0.8 * 2 * PI, c = tn(-1.2 + 0.25 * Math.cos(a), 3.9 + 0.25 * Math.sin(a), 175.97); SET.prop24('rag', { p: c, rx: -PI / 2 }); } },
    14: { look: 'fdusk', wide: 50, fov: 70, P: t => tn(0.9, 3.0, 167.5 + 0.3 * t), L: () => tn(0.0, 4.2, 176), run(t) { SET.door24({ open: 0.035, refl: 0.92, warp: 0.25, blur: 0.0, glint: 0.6, gpos: 0.4 + 0.2 * t }); gallop(152, 0.6 + 0.3 * t); } },
    15: { look: 'fdusk', wide: 40, fov: 75, P: t => tn(-6.4, 3.0, 170.6 + 0.2 * t), L: () => tn(0.2, 4.2, 175.0), run(t) { const r = SET.awningDrop24(0.2 + t * 0.4); SET.awning24(r.k, { bounce: r.bounce }); } },
    16: { look: 'fdusk', wide: 30, fov: 70, P: t => tn(8.4, 2.6, 167.2 + 0.2 * t), L: () => tn(11.2, 0.8, 174.0), run(t) { const b = T24.boxTop(); S('mia', b, -0.8, { face: 'scared', sit: 1 }); } },
    17: { look: 'fdusk', wide: 60, fov: 80, P: t => tn(-7.5, gh24(26) + 1.6, 26), L: () => tn(0, gh24(4) + 5.5, 3), run(t) { SET.gateBurst24(0.18 + t * 0.12); } },
    18: { look: 'fdusk', wide: 60, fov: 80, P: t => tn(-7.5, gh24(26) + 1.6, 26 + 0.2 * t), L: () => tn(0, gh24(4) + 6.5, 2), run(t) { SET.gateBurst24(1.6 + t);
        if (RAM) RAM.pose({ p: ramAt(0, 5.5), ry: PI, ...RAM.HEADLOW, ...RAM.gallop(0.1), pitch: SL }); } },
    19: { look: 'fday', wide: 40, fov: 70, P: t => T24.ledge.position.clone().add(v3(-9 + 0.3 * t, 3.2, 12)), L: () => T24.ledge.position.clone().add(v3(0.5, 1.0, 0)), run(t) {
        const st = T24.ledgeSeat; S(DOVE, st, 0.3, { face: 'happy', sit: 1 }); SET.prop24('peel', { p: st.clone().add(v3(0.9, 0.03, 0.5)), ry: 0.6 }); } },
    20: { look: 'fday', wide: 40, fov: 72, P: t => tn(-1.6, 3.4, 166.4 + 0.2 * t), L: () => tn(0, 4.0, 176), run(t) { SET.door24({ band: 0.55 + 0.05 * t, refl: 0.2 }); SET.awning24(0);
        SET.prop24('roller', { p: tn(-0.9, 1.9, 175.55), rx: -0.25, ry: PI }); SET.prop24('tray', { p: tn(-3.4, PLAT + 0.01, 174.6), ry: 0.3 }); } },
    21: { look: 'fdusk', wide: 40, fov: 70, P: t => tn(-15.6, 2.8, 158.5 + 0.2 * t), L: () => tn(-12.8, 2.8, 167.0), run(t) { SET.door24({ paint: 1, refl: 0 }); SET.townSign24(1); } },
    22: { look: 'fday', wide: 12, fov: 50, P: t => tn(0.1 + 0.05 * t, 2.3, 150.4), L: () => tn(0, 0.2, 147.6), run(t) { const y = 0.04;
        SET.prop24('bagA', { p: tn(-0.75, y, 146.9), ry: 0.3 }); SET.prop24('bagB', { p: tn(0.15, y, 146.7), ry: -0.4 }); SET.prop24('banana', { p: tn(0.85, y + 0.06, 147.0), ry: 0.6 });
        SET.prop24('peel', { p: tn(-0.9, y + 0.02, 148.4), ry: 1.2 }); SET.prop24('rag', { p: tn(-0.25, y, 148.5), ry: 0.4 }); SET.prop24('keys', { p: tn(0.3, y + 0.03, 148.05), rx: -PI / 2, ry: 0.3 });
        SET.prop24('budL', { p: tn(0.62, y + 0.045, 148.55), rx: -PI / 2, ry: 0.4 }); SET.prop24('budR', { p: tn(0.8, y + 0.045, 148.6), rx: -PI / 2, ry: 1.0 });
        SET.prop24('roller', { p: tn(0.95, y + 0.06, 148.0), rx: -PI / 2, ry: -0.5 }); SET.prop24('tray', { p: tn(-0.2, y, 149.2), ry: 0.4 }); SET.prop24('book', { p: tn(0.7, y + 0.03, 149.2), ry: 0.5, rx: -PI / 2 });
        [0, 1, 2].forEach(k => SET.prop24('orange' + k, { p: tn(-1.05 + k * 0.18, y + 0.07, 147.8 + (k % 2) * 0.12), rx: k })); } },
    23: { look: 'fdusk', wide: 20, fov: 60, P: t => tn(3.0, 1.6, 158.5), L: () => tn(0, 0.4, 153.5), run(t) { SET.fx24.sparks(tn(0, 0.05, 153.5), 0.12 + 0.1 * t, 0); SET.fx24.sparks(tn(0.6, 0.05, 153), 0.3, 1, v3(1, 0, 0.3));
        SET.fx24.dust(tn(-0.8, 0.02, 155), 0.4 + 0.2 * t, 0); SET.fx24.pebbles(tn(1.4, 0, 155.5), 1.37 + t, 1, 1.6); SET.fx24.ring(tn(-1.5, 0.02, 152.5), 0.3 + 0.1 * t, 2); } },
    24: { look: 'fnight', wide: 50, fov: 80, P: t => tn(-11, 6.5, 158 + 0.3 * t), L: () => tn(0, 4.5, 172), run(t) { if (RAM) RAM.pose({ p: tn(0, 0, 169.0), ry: PI, ...RAM.butt(1) }); } },
    25: { look: 'fdusk', wide: 15, fov: 50, P: t => tn(1.8, gh24(119) + 1.3, 119.0), L: () => tn(0, gh24(116) + 0.2, 116.0), run(t) { const k = Math.min(1, Math.max(0, (t - 0.5) / 0.6));
        SET.prop24('book', { p: tn(0, gh24(116) + 0.18, 116), ry: 0.5, rx: SL }); SET.bookFlat24(k * k * (3 - 2 * k)); } },
    26: { look: 'fday', wide: 120, fov: 75, P: t => T24.ledge.position.clone().add(v3(-1.5, 3.4 + 0.1 * t, 1.5)), L: () => tn(0, 6, 120), run(t) {} },
    27: { look: 'fdusk', wide: 60, fov: 60, P: t => tn(0.01, 62 - 2 * t, 158), L: () => tn(0, 0, 158.2), run(t) { SET.chargeLine24(1); gallop(146, 0.3); S('dan', gp(1.3, 165), PI, { walk: t * 6 }); S('mia', gp(-1.3, 164.6), PI, { walk: t * 6 + 1 }); } },
    28: { look: 'fdusk', wide: 40, fov: 70, P: t => tn(-1.6, 2.4, 161.0 - 0.2 * t), L: () => tn(0, 4.2, 175.5), run(t) { const b = SET.boom24(t * 0.3); SET.door24({ shake: b.shake, dent: b.dent }); SET.fx24.ring(tn(0, PLAT + 0.02, 174.8), t * 0.3, 3); if (RAM) RAM.pose({ p: tn(0, 0, 169.0), ry: PI, ...RAM.butt(1) }); } },
    29: { look: 'fdusk', wide: 60, fov: 84, P: t => tn(-3.0, 1.2, 150 + 0.4 * t), L: () => tn(1.5, 7.5, 172), run(t) {} },
    30: { look: 'fdusk', wide: 30, fov: 70, P: t => tn(-4.6, 3.2, 171.2), L: () => tn(-2.8, 3.5, 177.0), run(t) { SET.door24({ open: 0.13, wheel: 0.8 }); } },
  };
  const DUR = 4;
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w24', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      SET.worldReset24(); hideAll(); if (RAM) RAM.reset();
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

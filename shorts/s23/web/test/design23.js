// s23 DESIGN PROOF (docs/STAGING.md "3. Design proof"): builds the design block-in (m23/town23.js: the square + church + nest on the
// tower, Bakery Street downhill with the bakery, mailbox, DON'T TURN signs, the drain covers (real holes + pits), the banner, the
// net strung between the two facing rooftops, Daniel's house + bedroom; THE PARROT + THE WORM block-out rigs) with the setup STUB set
// hidden, and replaces lines 0..N with fixed test lenses. Run:
//   TEST=design23 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//   0  THE HOOK, frame 0: over the diving parrot's back, Mr. Pike half-turned, his front foot over the AJAR cover, the wife in the
//      bakery window down the street (dusk)
//   1  TRUE SCALE: Daniel on his turn spot, the parrot standing on the cobbles up-street, the worm risen out of his drain (sunset)
//   2  BAKERY STREET at DUSK looking UP the street: houses, warm windows, the church on the hill, the parrot on the nest
//   3  BAKERY STREET at SUNSET looking DOWN: Daniel alone in the middle, the net strung between the two rooftops
//   4  BAKERY STREET by DAY (35): the bakery, the mailbox, the covers
//   5  THE REVEAL (27): cobble-level, the worm towering behind Daniel's heels, the netted parrot reaching
//   6  DANIEL'S BEDROOM WINDOW (8-9): over his shoulder up the street to the steeple
//   7  the parrot's head close (beak open, one eye narrowed)          8  the talons round Mr. Pike's torso (the grab hold)
//   9  the worm's mouth close (open)                                  10 the nest interior (33)
// Every measurement prints 'D23 <key> ...' (console.warn).
import { town23, LAYOUT23 } from '../story/m23/town23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T23; try { T23 = town23(E); } catch (e) { console.warn('D23 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const PAR = T23.PAR, WORM = T23.WORM, tn = SET.tn, L = LAYOUT23, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('D23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  once('cast', Object.keys(CH).slice(0, 80).join(','));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hgt = id => { const b = new THREE.Box3().setFromObject(CH[id].g); return +(b.max.y - b.min.y).toFixed(2); };
  const ground = (id, y) => { if (SET.groundFeet) SET.groundFeet(id, () => y); };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const resetSet = () => { for (const h of T23.home0 || []) { h.o.position.copy(h.p); h.o.quaternion.copy(h.q); h.o.visible = h.v; } for (const z of L.covers) SET.cover23(z, 0); SET.net23({ sag: 1.2 }); PAR.reset(); WORM.reset(); };
  const PIKE = CH.dad ? 'dad' : 'dan', WIFE = CH.baker ? 'baker' : 'mom';
  // the parrot measured once at rest (perched) + spread (span)
  PAR.pose({ p: tn(0, 0, 200) }); { const b = PAR.box(); once('parrotRest', 'h', +(b.max.y - b.min.y).toFixed(2), 'len(z)', +(b.max.z - b.min.z).toFixed(2), 'w', +(b.max.x - b.min.x).toFixed(2)); }
  PAR.pose({ p: tn(0, 0, 200), wing: 1, pitch: 1.3 }); { const b = PAR.box(); once('parrotSpread', 'span', +(b.max.x - b.min.x).toFixed(2), 'len', +(b.max.z - b.min.z).toFixed(2)); }
  WORM.pose({ base: tn(0, 0.02, 200), rise: 1, mouth: 1 }); { const b = WORM.box(); once('worm', 'top above street', +(b.max.y - tn(0, 0, 0).y).toFixed(2), 'w', +(b.max.x - b.min.x).toFixed(2)); }
  PAR.reset(); WORM.reset();

  const shopPane = () => { const s = T23.shopPane; if (!s) return tn(7.5, 1.6, 66); T23.bakery.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s); return b.getCenter(v3()); };
  const views = {
    // 0 THE HOOK (frame 0): over the diving parrot, looking SOUTH down the street
    0: { look: 'fdusk', wide: 60, fov: 72, P: () => tn(-6.6, 8.0, 31.0), L: () => tn(1.2, 2.4, 48.5), run(t) {
        SET.cover23(L.named.pike, 0.1, v3(0.7, 0, 0.7).normalize());
        PAR.pose({ p: tn(-0.2, 3.9, 38.4), ry: PI, pitch: 1.05, wing: 1, flap: 0.45, sweep: 0.25, neck: [0.2, 0.25], head: [0.35, 0.55, -0.2], beak: 0.6,
          tail: { pitch: 1.25, fan: 0.6 }, legs: { L: { pitch: 1.3, open: 1, curl: 0 }, R: { pitch: 1.25, open: 1, curl: 0 } } });
        E.S(PIKE, tn(0.35, 0.02, 44.2), -1.25, { t: 3.1, walk: 1.2, amp: 1, face: 'scared', calm: true, headY: -0.3 }); ground(PIKE, tn(0, 0.02, 0).y);
        const sp = shopPane(); E.S(WIFE, sp.clone().add(v3(0.9, -sp.y + tn(0, 0, 0).y + 0.16, -0.6)), -PI / 2 - 0.5, { t: 2, face: 'scared', calm: true }); ground(WIFE, tn(0, 0, 0).y + 0.16);
        once('hook', 'shopPane', f3(sp), 'pikeH', hgt(PIKE), 'cover', f3(SET.coverC23(L.named.pike))); } },
    // 1 TRUE SCALE: Daniel at the turn spot facing up-street, the parrot standing 7 m up-street, the worm risen from his drain
    1: { look: 'fsunset', wide: 50, P: () => tn(6.4, 2.2, 121.0), L: () => tn(-1.2, 6.6, 100.0), run(t) {
        SET.net23({ visible: false });
        E.S('dan', tn(-2.2, 0.02, 104.0), 0.6, { t, face: 'scared', calm: true }); ground('dan', tn(0, 0.02, 0).y);
        SET.cover23(L.named.dan, 1, v3(1, 0, 0));
        WORM.pose({ base: SET.coverC23(L.named.dan), rise: 1, mouth: 0.8, lean: v3(0.6, 0, 1.2), aim: tn(0, 3, 104), bend: 0.35 });
        PAR.pose({ p: tn(-0.5, 0.02, 95.5), ry: 0.25, pitch: 0.32, wing: 0.25, neck: [-0.1, 0], head: [0.1, 0.2, 0], beak: 0.3 });
        once('scale', 'danH', hgt('dan'), 'parrotH', +(PAR.box().max.y - tn(0, 0, 0).y).toFixed(2), 'wormTop', +(WORM.box().max.y - tn(0, 0, 0).y).toFixed(2)); } },
    // 2 BAKERY STREET at DUSK, looking UP the street (north) to the church + the parrot on its nest
    2: { look: 'fdusk', wide: 90, P: () => tn(3.0, 2.0, 78), L: () => tn(-0.5, 9.0, 20), run(t) {
        PAR.pose({ p: tn(0, L.nest.floor, -42.5), ry: 0.0, pitch: 0.32, wing: 0, head: [0.35, 0, 0] });
        E.S('dan', tn(-1.2, 0.02, 70), PI, { t, walk: t * 4, amp: 0.6, face: 'normal', calm: true }); ground('dan', tn(0, 0.02, 0).y);
        E.S('mia', tn(0.4, 0.02, 69.5), PI, { t: t + 0.3, walk: t * 4 + 1, amp: 0.6, face: 'normal', calm: true }); ground('mia', tn(0, 0.02, 0).y); } },
    // 3 BAKERY STREET at SUNSET, looking DOWN the street: Daniel alone in the middle, the net strung between the rooftops
    3: { look: 'fsunset', wide: 90, P: () => tn(-2.5, 3.0, 50), L: () => tn(0.5, 4.0, 100), run(t) {
        E.S('dan', tn(0, 0.02, 60), PI, { t, walk: t * 4, amp: 0.7, face: 'worried', calm: true }); ground('dan', tn(0, 0.02, 0).y); } },
    // 4 BY DAY: the bakery, the mailbox, the covers (35's look)
    4: { look: 'fday', wide: 60, P: () => tn(-4.0, 2.4, 52), L: () => tn(5.0, 2.4, 70), run(t) {
        E.S('dan', tn(1.0, 0.02, 63), PI - 0.5, { t, face: 'happy', calm: true }); ground('dan', tn(0, 0.02, 0).y);
        const sp = shopPane(); E.S(WIFE, tn(6.0, 0.14, 66.5), -PI / 2, { t, face: 'happy', calm: true }); ground(WIFE, tn(0, 0.14, 0).y); once('shop', f3(sp)); } },
    // 5 THE REVEAL (27): lens at cobble level south of the drain, the worm towering over Daniel + the netted parrot
    5: { look: 'fsunset', wide: 50, P: () => tn(6.8, 1.3, 111.5), L: () => tn(-0.6, 5.6, 99.5), run(t) {
        E.S('dan', tn(0, 0.02, 104.1), 0.5, { t, face: 'scared', calm: true }); ground('dan', tn(0, 0.02, 0).y);
        SET.cover23(L.named.dan, 1, v3(1, 0, 0));
        WORM.pose({ base: SET.coverC23(L.named.dan), rise: 1, mouth: 1, lean: v3(0, 0, 0.6), aim: tn(0, 2, 104), bend: 0.45 });
        PAR.pose({ p: tn(0.2, -0.9, 95.4), ry: PI, pitch: 0.95, wing: 0.45, flap: -0.3, neck: [0.35, 0.2], head: [0.25, 0.3, 0], beak: 0.8, legs: { R: { pitch: 1.6, open: 1 }, L: { pitch: 0.4 } } });
        SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6 }); } },
    // 6 DANIEL'S BEDROOM WINDOW (8-9): over his shoulder, up the street to the steeple
    6: { look: 'fdusk', wide: 90, fov: 62, P: () => { const w = SET.MAP.Win23; return w.clone().add(v3(0.05, 0.45, 2.95)); }, L: () => { const w = SET.MAP.Win23; return w.clone().add(v3(0.1, -0.4, -30)); }, run(t) {
        const w = SET.MAP.Win23, b = SET.MAP.Room23; if (T23.homeSash) T23.homeSash.visible = false;
        if (!LOG.roomMats) { LOG.roomMats = 1; const nm = []; T23.home.getObjectByName('RoomL').traverse(n => { if (n.isMesh) nm.push(n.name + ':' + n.material.name + ':' + n.visible); }); once('roomMeshes', nm.join(' ')); }
        E.S('dan', v3(w.x - 0.4, b.y + 0.01, w.z + 0.6), 0.12, { t, face: 'normal', calm: true }); ground('dan', b.y + 0.01);
        E.S('zoe' in CH ? 'zoe' : 'mia', tn(-1.0, 0.02, 92), PI, { t, walk: t * 4, amp: 0.6, face: 'normal', calm: true }); ground('zoe' in CH ? 'zoe' : 'mia', tn(0, 0.02, 0).y);
        PAR.pose({ p: tn(0, L.nest.floor, -42.5), ry: 0.0, pitch: 0.32, head: [0.4, 0, 0], beak: 1 });
        once('room', 'win', f3(w), 'back', f3(b), 'roomBox', T23.roomBox ? [f3(T23.roomBox.min), f3(T23.roomBox.max)] : 'none'); } },
    // 7 the parrot's head close: beak open (calling), the right eye narrowing
    7: { look: 'fdusk', wide: 30, P: () => tn(5.5, 7.4, 88.5), L: () => tn(0, 7.0, 97), run(t) { SET.net23({ visible: false });
        PAR.pose({ p: tn(0, 0.02, 98), ry: 0.5, pitch: 0.32, wing: 0, neck: [-0.05, 0.1], head: [0.15, 0.25, 0.1], beak: 1, eye: { R: 0.55 } }); } },
    // 8 the grab hold: the talons round Mr. Pike's torso (arms up), parrot climbing
    8: { look: 'fdusk', wide: 40, P: () => tn(6.5, 4.0, 52.5), L: () => tn(0, 5.5, 45.5), run(t) {
        const gp = o => PAR.pose({ p: tn(0, 5.0, 45.5), ry: PI, pitch: 0.9, wing: 1, flap: 0.6, neck: [-0.2, 0], head: [0.2, 0, 0], beak: 0.3, tail: { pitch: 1.4, fan: 0.8 },
          legs: { L: { pitch: o.p, curl: o.c, out: o.o }, R: { pitch: o.p, curl: o.c, out: o.o } } });
        const place = dy => { const fl = PAR.foot('L'), fr = PAR.foot('R'), mid = fl.clone().add(fr).multiplyScalar(0.5);
          E.S(PIKE, v3(0, 0, 0), PI, { t, face: 'scared', calm: true, armsUp: 1 });
          CH[PIKE].g.updateMatrixWorld(true); const tc = CH[PIKE].P.Torso.getWorldPosition(v3()); CH[PIKE].g.position.add(mid.clone().add(v3(0, dy, 0)).sub(tc)); CH[PIKE].g.updateMatrixWorld(true); };
        const meas = () => { let clr = 9, who = '', tor = 9; for (const k of ['L', 'R']) for (const s of PAR.toeSamples(k)) for (const part of ['Torso', 'ArmL', 'ArmR', 'HeadMesh', 'LegL', 'LegR']) { const P = CH[PIKE].P[part]; if (!P) continue;
            const b = new THREE.Box3().setFromObject(P); const d = b.distanceToPoint(s.p) - s.r; if (d < clr) { clr = d; who = k + s.nm + '-' + part; } if (part === 'Torso') tor = Math.min(tor, d); } return { clr, who, tor }; };
        if (!LOG.grabB) { let best = null; for (const p of [0.5, 0.75, 1.0]) for (const c of [0.6, 0.75, 0.9]) for (const o of [0.25, 0.4, 0.55]) for (const dy of [-0.4, -0.6, -0.8, -1.0, -1.2]) {
            gp({ p, c, o }); place(dy); const m = meas(); const sc = (m.clr >= 0.02 ? 0 : 10 + (0.02 - m.clr) * 10) + Math.abs(m.tor - 0.06);
            if (!best || sc < best.sc) best = { sc, p, c, o, dy, ...m }; }
          LOG.grabB = best; once('grabBest', best); }
        const B = LOG.grabB; gp(B); place(B.dy); const fl = PAR.foot('L'), fr = PAR.foot('R'); const clr = meas().clr, who = meas().who;
        once('grabClear', 'min toe-to-body (m, box)', +clr.toFixed(3), who, 'feet', f3(fl), f3(fr), 'torso', f3(CH[PIKE].P.Torso.getWorldPosition(v3()))); } },
    // 9 the worm's mouth close (open)
    9: { look: 'fsunset', wide: 30, P: () => tn(4.5, 9.5, 113), L: () => tn(0, 11.5, 105.5), run(t) {
        SET.cover23(L.named.dan, 1, v3(1, 0, 0)); WORM.pose({ base: SET.coverC23(L.named.dan), rise: 1, mouth: 1, lean: v3(0, 0, 1.0), aim: tn(4.5, 9, 113), bend: 0.55 }); } },
    // 10 the nest interior (33): blankets + loaves, the town below
    10: { look: 'fsunset', wide: 30, P: () => tn(3.5, L.nest.floor + 5.0, -36.5), L: () => tn(-0.5, L.nest.floor, -43), run(t) {
        T23.nestInside.visible = true;
        E.S('mia', tn(-0.6, L.nest.floor, -42.5), 0.6, { t, face: 'happy', calm: true, armsUp: 1 }); ground('mia', tn(0, L.nest.floor, 0).y);
        E.S('dan', tn(1.0, L.nest.floor, -41.2), 2.5, { t, face: 'happy', calm: true }); ground('dan', tn(0, L.nest.floor, 0).y); } },
    // 11-16 model turnarounds on the grass south of the town (day look, neutral)
    11: { look: 'fday', wide: 30, P: () => tn(16, 5.5, 172), L: () => tn(0, 4.5, 172), run(t) { PAR.pose({ p: tn(0, 0, 172), ry: 0, pitch: 0.32, head: [0.1, 0.3, 0] }); E.S('dan', tn(0, 0, 178), PI / 2, { t, face: 'normal', calm: true }); } },
    12: { look: 'fday', wide: 30, P: () => tn(3, 5.0, 157), L: () => tn(0, 4.6, 172), run(t) { PAR.pose({ p: tn(0, 0, 172), ry: 0, pitch: 0.32, beak: 0.6, eye: { L: 0.5 } }); E.S('dan', tn(4, 0, 167), 0.3, { t, face: 'normal', calm: true }); } },
    13: { look: 'fday', wide: 40, P: () => tn(6, 22, 182), L: () => tn(0, 8, 172), run(t) { PAR.pose({ p: tn(0, 6, 172), ry: 0, pitch: 1.35, wing: 1, flap: 0.15, tail: { pitch: 1.5, fan: 0.6 }, legs: { L: { pitch: 1.2 }, R: { pitch: 1.2 } } }); } },
    14: { look: 'fday', wide: 40, P: () => tn(-9, 6, 158), L: () => tn(0, 7, 172), run(t) { PAR.pose({ p: tn(0, 5, 172), ry: PI * 0.85, pitch: 1.0, wing: 1, flap: 0.45, sweep: 0.2, neck: [0.2, 0], head: [0.2, 0, 0], beak: 0.5, tail: { pitch: 1.3, fan: 0.5 }, legs: { L: { pitch: 1.35, open: 1 }, R: { pitch: 1.35, open: 1 } } }); } },
    15: { look: 'fday', wide: 40, P: () => tn(10, 6.5, 190), L: () => tn(0, 6.5, 172), run(t) { WORM.pose({ base: tn(0, 0, 172), rise: 1, mouth: 0.0, sway: 1.0, lean: v3(0.8, 0, 0) }); E.S('dan', tn(2.5, 0, 175), 1, { t, face: 'scared', calm: true }); } },
    16: { look: 'fday', wide: 40, P: () => tn(4, 11, 180), L: () => tn(0, 12, 172), run(t) { WORM.pose({ base: tn(0, 0, 172), rise: 1, mouth: 1, lean: v3(0, 0, 1.2), aim: tn(4, 11, 180), bend: 0.5 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd23', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      resetSet(); hideAll();
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); SET.frame23(v.look);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(Lk));
    };
    T.SUB[i] = [SB];
  }
}

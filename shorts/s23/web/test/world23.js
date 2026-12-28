// s23 WORLD SET SHEET (world part): builds m23/world23.js (sets + props + looks + fx) with the setup STUB set hidden and replaces
// lines 0..N with fixed test lenses (no creatures: models part). Run:
//   TEST=world23 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//   T0=.. T1=.. TEST=world23 node src/render_range.js video 360 640 24      (each line = one view, a slow eased move)
// Views: 0 Bakery Street at dusk looking UP to the church (Pike's spot, the ajar cover) | 1 the square + church, low (line 1) |
// 2 the steeple + nest close (line 7) | 3 sunset crossing, the net strung (18) | 4 day: bakery + bars on the covers (35) |
// 5 bedroom window over the shoulder (8) | 6 the bedroom from the window (dressed) | 7 the nest interior (33) | 8 the covers
// closed / ajar / open (cobble level, sunset) | 9 the bars close (day) | 10 props on the cobbles (day) | 11 the wall net + hook rail
// (16) | 12 DON'T TURN sign (4) | 13 the TOWN SIGN (36) | 14 fx: sparks + dust + pebbles | 15 fx: sound waves to the steeple (6) |
// 16 the rooftop net anchors (24) | 17 from the square down Bakery Street (dusk) | 18 the net DROPPED + lifted edge (24-31, sunset)
// Every measurement prints 'W23 <key> ...' (console.warn).
import { world23, LAYOUT23 } from '../story/m23/world23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T23; try { T23 = world23(E); } catch (e) { console.warn('W23 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const tn = SET.tn, L = LAYOUT23, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('W23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  once('anchors', T23.anchorLog, 'railX', T23.railX);
  once('props', Object.keys(T23.props).join(','));
  { const hs = T23.houses.filter(h => Math.abs(h.position.z - tn(0,0,0).z - 96) < 8); once('dbgHouses', hs.map(h => [h.name, f3(h.position.clone().sub(tn(0,0,0)))])); }
  once('roofY z93', [9.0, 9.4, 9.7, 10.0, 10.3, 10.6, 11, 11.5, 12, 13, 13.7].map(x => [x, SET.roofY23(x, 93), SET.roofY23(-x, 93)]));
  { const ch = T23.church; if (ch) { const b = new THREE.Box3().setFromObject(ch); once('church', 'min', f3(b.min.clone().sub(tn(0, 0, 0))), 'max', f3(b.max.clone().sub(tn(0, 0, 0)))); } }
  { const b = new THREE.Box3().setFromObject(T23.nest); once('nest', 'min', f3(b.min.clone().sub(tn(0, 0, 0))), 'max', f3(b.max.clone().sub(tn(0, 0, 0)))); }
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const ground = (id, y) => { if (SET.groundFeet) SET.groundFeet(id, () => y); };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const S = (id, p, ry, o = {}) => { if (!CH[id]) return; E.S(id, p, ry, { t: 1, face: 'normal', calm: true, ...o }); ground(id, p.y); };
  const shopPane = () => { const s = T23.shopPane; if (!s) return tn(7.5, 1.6, 66); T23.bakery.updateMatrixWorld(true); return new THREE.Box3().setFromObject(s).getCenter(v3()); };
  const G = tn(0, 0.02, 0).y;
  const views = {
    0: { look: 'fdusk', wide: 70, fov: 80, P: t => tn(2.6, 2.1, 52 + t), L: () => tn(-0.4, 7.5, 0), run(t) { SET.cover23(L.named.pike, 0.1, v3(0.7, 0, 0.7).normalize());
        S('dan', tn(-1.6, G, 47.5), PI - 0.3, { face: 'normal' }); S('mia', tn(-0.4, G, 48.2), PI + 0.2, { face: 'happy' }); } },
    1: { look: 'fdusk', wide: 60, fov: 85, P: t => tn(5 - t * 0.3, L.HS + 1.6, -22), L: () => tn(0, 21, -44), run(t) { S('dan', tn(2.2, L.HS + 0.02, -27), PI + 0.4); } },
    2: { look: 'fdusk', wide: 40, fov: 60, P: t => tn(9.5 - t * 0.2, 31.5, -28), L: () => tn(0, 27.5, -42), run(t) {} },
    3: { look: 'fsunset', wide: 90, fov: 80, P: t => tn(-2.5, 3.2, 62 + t), L: () => tn(0.5, 5.0, 104), run(t) { S('dan', tn(0, G, 72 + t * 0.8), 0, { walk: t * 4, amp: 0.7, face: 'worried' }); } },
    4: { look: 'fday', wide: 60, fov: 80, P: t => tn(-3.2, 2.3, 54 + t * 0.3), L: () => tn(4.0, 1.6, 68), run(t) { SET.bars23(1); SET.net23({ visible: false }); SET.netAnchors23(0);
        S('dan', tn(1.2, G, 62), PI - 0.6, { face: 'happy' }); S('baker', tn(6.2, 0.14, 66.0), -PI / 2, { face: 'happy' });
        SET.prop23('bigloaf', { p: tn(5.6, 2.4, 66.0), ry: 0.2 }); } },
    5: { look: 'froom', wide: 90, fov: 62, P: () => SET.MAP.Win23.clone().add(v3(0.05, 0.45, 2.95)), L: () => SET.MAP.Win23.clone().add(v3(0.1, -0.4, -30)), run(t) {
        const w = SET.MAP.Win23, b = SET.MAP.Room23; if (T23.homeSash) T23.homeSash.visible = false; S('dan', v3(w.x - 0.4, b.y + 0.012, w.z + 0.7), 0.12); } },
    6: { look: 'froom', wide: 20, fov: 80, P: () => SET.MAP.Win23.clone().add(v3(0.0, 0.15, 0.22)), L: () => SET.MAP.Room23.clone().add(v3(0.0, 0.9, 0)), run(t) { if (T23.homeSash) T23.homeSash.visible = false; } },
    7: { look: 'fdusk', wide: 30, fov: 72, P: t => tn(4.5 + t * 0.2, L.nest.floor + 4.6, -34.5), L: () => tn(-0.4, L.nest.floor + 0.6, -42.5), run(t) { SET.nestInside23(1);
        S('mia', tn(-0.7, L.nest.floor, -42.0), 0.6, { face: 'happy', armsUp: 1 }); S('dan', tn(0.8, L.nest.floor, -41.75), 2.4, { face: 'happy' }); } },
    8: { look: 'fsunset', wide: 30, fov: 60, P: () => tn(3.4, 1.15, 77.2), L: () => tn(0, 0.1, 66.5), run(t) { SET.cover23(75.8, 0); SET.cover23(69.8, 0.1); SET.cover23(63.8, 1); } },
    9: { look: 'fday', wide: 20, fov: 55, P: () => tn(2.4, 2.0, 93.0), L: () => tn(0, 0, 87.8), run(t) { SET.bars23(1); SET.net23({ visible: false }); SET.netAnchors23(0); } },
    10: { look: 'fday', wide: 20, fov: 50, P: () => tn(3.0, 2.9, 54.6), L: () => tn(0, 0.2, 49.0), run(t) {
        const y = G + 0.03; SET.prop23('briefcase', { p: tn(-1.4, y, 48.6), ry: 0.4 }); SET.prop23('backpack', { p: tn(-0.5, y + 0.0, 47.8), rx: -PI / 2, ry: 0.3 });
        SET.prop23('shoe', { p: tn(0.3, y, 48.9), ry: 0.8 }); SET.prop23('breadbag', { p: tn(0.9, y, 47.6), ry: -0.3 }); SET.prop23('broom0', { p: tn(-0.9, y + 0.12, 49.8), rz: PI / 2, ry: 0.2 });
        SET.prop23('loaf', { p: tn(1.6, y, 48.9), ry: 1.0 }); SET.prop23('bigloaf', { p: tn(0.9, y, 50.0), ry: 0.4 }); SET.prop23('brace', { p: tn(-0.1, y, 50.2), ry: 0.2 });
        SET.cover23(45.8, 0); } },
    11: { look: 'fdusk', wide: 20, fov: 70, P: () => tn(-24.5, L.HS + 2.3, -9.5), L: () => tn(-30.0, L.HS + 1.6, -17.5), run(t) { S('gpa', tn(-28.6, L.HS - 0.004, -15.2), PI - 0.3, { face: 'normal' }); } },
    12: { look: 'fdusk', wide: 20, fov: 60, P: () => tn(4.2, 2.5, 85.0), L: () => tn(7.2, 2.6, 82.2), run(t) {} },
    13: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-6.6, gh(-7.6) + 2.4, -7.6), L: () => tn(-11.0, gh(-15.6) + 2.9, -15.6), run(t) { SET.townSign23(1); } },
    14: { look: 'fdusk', wide: 20, fov: 60, P: () => tn(3.2, 1.6, 92.5), L: () => tn(0, 0.4, 87.8), run(t) { SET.fx23.sparks(tn(0, G + 0.05, 87.8), 0.12, 0); SET.fx23.sparks(tn(0.4, G + 0.05, 87.4), 0.3, 1);
        SET.fx23.dust(tn(-0.6, G, 89.4), 0.4, 0); SET.fx23.pebbles(tn(1.6, G, 90.2), 1.37, 1); } },
    15: { look: 'fdusk', wide: 120, fov: 80, P: () => tn(28, 34, 46), L: () => tn(-2, 14, -10), run(t) { SET.fx23.waves(t + 1.2, 1); } },
    16: { look: 'fsunset', wide: 40, fov: 70, P: () => tn(-4, 2.0, 82), L: () => tn(10.5, 7.0, 93), run(t) {} },
    19: { look: 'fdusk', wide: 90, fov: 50, P: () => tn(-1.5, 1.8, 96), L: () => tn(0, 14, -40), run(t) {} },
    20: { look: 'fsunset', wide: 90, fov: 80, P: t => tn(6, 9.5, -2 + t * 0.3), L: () => tn(0, 15, -48), run(t) { S('dan', tn(4.5, L.HS + 0.02, -21), PI + 0.5); } },
    17: { look: 'fdusk', wide: 90, fov: 80, P: t => tn(1.5, L.HS + 2.4, -20 + t), L: () => tn(0, 0.5, 60), run(t) { S('dan', tn(-1.0, gh(-17.5 + t * 0.5) + 0.02, -17.5 + t * 0.5), 0, { walk: t * 4, amp: 0.6 }); } },
    18: { look: 'fsunset', wide: 40, fov: 75, P: () => tn(7.5, 3.2, 110), L: () => tn(0, 1.6, 97), run(t) { SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6, lift: 0.5 }); SET.netAnchors23(0); SET.cover23(105.8, 1);
        S('dan', tn(0.2, G, 103.5), PI); } },
  };
  Object.assign(views, {
    21: { look: 'fday', wide: 10, fov: 40, P: () => tn(1.6, 1.25, 50.6), L: () => tn(0, 0.25, 48.6), run(t) { const y = G + 0.03;
        SET.prop23('briefcase', { p: tn(-0.7, y, 48.5), ry: 0.5 }); SET.prop23('shoe', { p: tn(0.25, y, 48.9), ry: 0.9 }); SET.prop23('loaf', { p: tn(0.35, y, 48.1), ry: 1.6 }); SET.cover23(45.8, 0); } },
    22: { look: 'fday', wide: 10, fov: 40, P: () => tn(1.9, 1.5, 51.0), L: () => tn(0, 0.45, 48.6), run(t) { const y = G + 0.03;
        SET.prop23('backpack', { p: tn(-0.6, y + 0.39, 48.6), ry: PI + 0.5 }); SET.prop23('breadbag', { p: tn(0.45, y, 48.9), ry: -0.4 }); SET.prop23('bigloaf', { p: tn(0.1, y, 47.7), ry: 1.2 }); } },
    23: { look: 'fdusk', wide: 10, fov: 40, P: () => tn(1.7, 1.45, 51.0), L: () => tn(0, 0.5, 48.6), run(t) { const y = G + 0.03;
        SET.prop23('brace', { p: tn(-0.5, y, 48.7), ry: 0.4 }); SET.prop23('broom0', { p: tn(0.6, y + 2.33, 48.4), ry: 0.3 }); } },
    25: { look: 'froom', wide: 90, fov: 45, P: () => SET.MAP.Win23.clone().add(v3(-0.1, 0.1, 1.4)), L: () => tn(0, 22, -42), run(t) { if (T23.homeSash) T23.homeSash.visible = false; } },
    24: { look: 'fdusk', wide: 20, fov: 55, P: () => tn(-27.0, L.HS + 2.0, -12.0), L: () => tn(-30.6, L.HS + 1.7, -18.0), run(t) { S('gpa', tn(-28.3, L.HS - 0.004, -15.6), -2.4); } },
  });
  function gh(z) { return SET.gh23(z); }
  const DUR = 4;
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w23', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      SET.worldReset23(); hideAll();
      const t = (u ?? 0.5) * DUR;
      try { v.run(t); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(t), Lk = v.L(t); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(Lk));
    };
    T.SUB[i] = [SB];
  }
}

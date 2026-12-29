// s21 WORLD part set sheet (web/test/world21.js): builds m21/street21.js + m21/world21.js and replaces lines with fixed lenses.
//   TEST=world21 STILLS=<dir> SHOTS=0,1,.. FRAC=0.5 node src/render.js stills 540 960
import { street21, LAYOUT21 } from '../story/m21/street21.js';
import { world21 } from '../story/m21/world21.js';
export default function (E, T) {
  const { THREE, v3, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  for (const ch of Object.values(CH)) ch.g.visible = false;
  if (!SET.kings) street21(E, {});
  world21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const mn = SET.mn, MAP = SET.MAP;
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const K = MAP.Kitchen21, C = MAP.Class21, PA = MAP.Party21, LV = MAP.Living21;
  const views = {
    0: { look: 'fdusk', th: 25, P: mn(42, 3.2, 1.5), L: mn(54, 3.5, 14), wide: 30 },                                     // bakery + oven
    1: { look: 'fdusk', th: 35, P: mn(42, 3.2, 1.5), L: mn(54, 3.5, 14), wide: 30, run() { SET.bakery21('flat'); } },   // bakery flat
    2: { look: 'fdusk', th: 25, P: mn(-22.5, 2.2, 2.5), L: mn(-25.5, 2.2, 10), wide: 30 },                              // barber pole
    3: { look: 'fdusk', th: 25, P: mn(2, 2.0, 5), L: mn(-3, 12, -10), wide: 40 },                                       // church + flagpole
    4: { look: 'fdusk', th: 25, P: mn(24.5, 1.9, -1.5), L: mn(27.5, 1.0, -6.6), wide: 20 },                             // crate + megaphone
    5: { look: 'fdusk', th: 25, P: mn(-44, 4.5, 1), L: mn(-55, 0.5, 13), wide: 34 },                                    // Gary
    6: { look: 'fdusk', th: 40, P: mn(-8, 3.0, -2), L: mn(-14.5, 6, 12), wide: 30, run(t) { SET.chimney21(0.45); } },  // chimney mid-fall
    7: { look: 'fdusk', th: 40, P: mn(42, 4.0, 2), L: mn(55, 8, -15), wide: 40 },                                       // pole barn crush 40
    8: { look: 'fstorm', th: 30, P: mn(-35, 2.2, 1.5), L: mn(-41, 5, 9), wide: 30, run(t) { SET.split21('house_-40.5_1', 0.4); SET.hail21(1); SET.wet21(1); } },   // split + hail
    9: { look: 'fdusk', th: 35, P: mn(-26, 3.0, 9), L: mn(-46, 10, 0), wide: 40, run(t) { SET.flagpole21(1); } },       // flagpole jammed
    10: { look: 'fdusk', th: 30, P: mn(-6, 2.0, 3.5), L: mn(-20, 9, -10), wide: 40, run(t) { SET.fx21.notches = [t - 0.6]; } },   // pebble rain
    11: { look: 'fsun', th: 50, P: mn(-14, 2.2, -4.5), L: mn(4, 12, 10), wide: 70, haze: 0, run(t) { SET.sun21(1); } },    // sunshine
    12: { look: 'fnight', th: 50, P: mn(3, 22, 150), L: mn(0, 30, 0), wide: 120, haze: 0, run(t) { SET.night21(1); } },  // night final
    13: { look: 'froom', th: 25, P: K.clone().add(v3(0.8, 2.1, 5.2)), L: K.clone().add(v3(0.5, 1.5, -4.0)), wide: 12, run() { SET.kitchen21({ mia: true }); } },
    14: { look: 'froom', th: 30, P: K.clone().add(v3(2.2, 1.6, 2.6)), L: K.clone().add(v3(0.6, 1.2, -4.5)), wide: 12, run() { SET.topple21(1.3); SET.swing21.visible = false; SET.swingCrushed21.visible = true; } },
    15: { look: 'froom', th: 25, P: C.clone().add(v3(-4.0, 2.3, 4.5)), L: C.clone().add(v3(4, 2.4, -0.5)), wide: 20, run() { if (SET.report21) { SET.report21.visible = true; } } },
    16: { look: 'froom', th: 25, P: PA.clone().add(v3(2.5, 1.9, 4.2)), L: PA.clone().add(v3(-0.5, 1.0, 0.2)), wide: 14 },
    17: { look: 'fnight', th: 25, P: LV.clone().add(v3(2, 2.0, 5)), L: LV.clone().add(v3(-2, 1.4, -4)), wide: 14, run() { SET.livingNight21(1); } },
    18: { look: 'fdusk', th: 50, P: MAP.MeterP, L: MAP.MeterL, fov: 95, wide: 80, run(t) { SET.bonk21(0.7); } },        // bonk ring
    19: { look: 'fnight', th: 30, P: mn(-58.4, 1.8, -31.6), L: mn(-48.5, 3.5, -21.0), wide: 40, run() { SET.swing21.visible = false; SET.swingCrushed21.visible = true; } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      SET.kingReset21(); SET.kings21({ th: v.th }); SET.aimPoles21(); SET.fx21.notches = []; SET.sky21({ zen: v.look === 'fnight' ? 0x141c34 : v.look === 'fsun' ? 0x4f86d8 : 0x3c3f86, haze: v.haze ?? (v.look === 'fdusk' || v.look === 'fstorm' ? 1 : 0) });
      if (SET.world21) SET.world21(tt, v);
      shadowWide(v.wide || 26);
      if (v.run) v.run(tt);
      cam();
    };
    T.SUB[i] = [SB];
  }
}

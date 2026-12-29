// s24 DESIGN PROOF (docs/STAGING.md "C. Design proof"): builds the design block-in (m24/town24.js: Main Street, the bank + the
// round steel door (a planar mirror whose strength is set per shot), the striped awning + rope latch, the alley + boxes, the
// mountain gate + the mountain + the zig-zag path, the ledge, the town sign, the crushed ice-cream truck; THE RAM block-out rig
// m24/ram24.js) with the setup STUB set hidden, and replaces lines 0..N with fixed test lenses. Run:
//   TEST=design24 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//   0  throwaway (the first grab of a page can miss textures)    1  THE HOOK, frame 0          2  TRUE SCALE (side, plaza)
//   3  the Ram's head close (front 3/4)                            4  MAIN STREET at dusk, UP to the gate + mountain
//   5  MAIN STREET at dusk, DOWN to the bank                       6  OVERHEAD (12): one straight line gate -> bank
//   7  THE REVEAL (26): Daniel's POV, the whole street + the Ram in the steel   8  the reflection close (27)
//   9  the awning down, the Ram's nose on the canvas (33)          10 NIGHT (8): butting the door until dark
//   11 THE LEDGE by day (35)                                       12 the brown door + roller by day (36)
//   13 THE GATE bursting open (15)                                 14 the library window nook (13)
//   15 the crushed ice-cream truck (10)                            16 the shiny pre-crush truck (28 flash)
//   17 the town sign + brown door at dusk (37)                     18 the Ram galloping, side (wide)
//   19 the line diagram (29), top-down                             20 the gap: the door almost shut, people inside (21-22)
// Every measurement prints 'D24 <key> ...' (console.warn).
import { town24, LAYOUT24, gh24 } from '../story/m24/town24.js';
import { ram24 } from '../story/m24/ram24.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T24; try { T24 = town24(E); } catch (e) { console.warn('D24 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const RAM = ram24(E), tn = SET.tn, L = LAYOUT24, LOG = {};
  SET.RAM24 = RAM;
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('D24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  once('cast', Object.keys(CH).slice(0, 90).join(','));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hgt = id => { const b = new THREE.Box3().setFromObject(CH[id].g); return +(b.max.y - b.min.y).toFixed(2); };
  const ground = (id, y) => { if (SET.groundFeet) SET.groundFeet(id, () => y); };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const gp = (x, z, dy = 0) => tn(x, (z < 140 && Math.abs(x) > 6 ? 0.15 : 0) + gh24(z) + dy, z);   // ground point (walks +0.15)
  const SL = Math.atan(L.HG / (L.ramp[1] - L.ramp[0]));                                     // the street grade
  const ramAt = (x, z) => tn(x, gh24(z), z);
  const DOVE = CH.gma ? 'gma' : 'mom', PLATT = CH.pike ? 'pike' : 'dad';
  const groc = []; for (let k = 0; k < 2; k++) { const g = T24.put('t18_grocery', tn(0, -50, 0), 0, 1.1); if (g) groc.push(g); }
  const fruit = []; for (let k = 0; k < 9; k++) { const g = T24.put(k < 7 ? 't18_orange' : 't14_prop_baguette', tn(0, -50, 0), 0, k < 7 ? 1.8 : 1.3); if (g) fruit.push(g); }
  const bus = T24.put('t19_bus', tn(0, -80, 0), 0, 1);
  // the Ram measured once at rest (standing) and in the charge
  RAM.pose({ p: tn(0, 0, 400) }); { const b = RAM.box(); once('ramRest', 'h', +(b.max.y - b.min.y).toFixed(2), 'len', +(b.max.z - b.min.z).toFixed(2), 'w', +(b.max.x - b.min.x).toFixed(2), 'noseY', +(RAM.noseTip().y - b.min.y).toFixed(2)); }
  RAM.pose({ p: tn(0, 0, 400), ...RAM.HEADLOW }); { const b = RAM.box(); once('ramCharge', 'h', +(b.max.y - b.min.y).toFixed(2), 'forehead', f3(RAM.foreheadC().sub(tn(0, 0, 400))), 'horns', RAM.hornTips().map(p => f3(p.sub(tn(0, 0, 400))))); }
  RAM.reset();
  const resetSet = () => { SET.door24({}); SET.awning24(0); SET.gate24(0); SET.townSign24(0); T24.truck.crush(1); RAM.reset(); for (const g of groc) g.position.copy(tn(0, -50, 0)); for (const g of fruit) g.position.copy(tn(0, -50, 0)); if (bus) bus.position.copy(tn(0, -80, 0)); };
  const runner = (id, x, z, ry, t, o = {}) => { E.S(id, gp(x, z), ry, { t, walk: t * 9 + (o.ph || 0), amp: 1.35, run: 1, face: o.face || 'scared', calm: true, ...o.p }); ground(id, gp(x, z).y); };
  const stand = (id, x, z, ry, t, o = {}) => { E.S(id, o.at || gp(x, z), ry, { t, face: o.face || 'normal', calm: true, ...o.p }); ground(id, (o.at || gp(x, z)).y); };
  const galloping = (z, ph, o = {}) => { const g = RAM.gallop(ph); return RAM.pose({ p: ramAt(o.x || 0, z), ry: PI, ...RAM.HEADLOW, ...g, pitch: (g.pitch || 0) + SL * (z < 146 ? 1 : 0), ...o.extra }); };
  const views = {
    0: { look: 'fdusk', wide: 60, P: () => tn(0, 14, 120), L: () => tn(0, 6, 160), run(t) { galloping(150, 0.2); } },
    // 1 THE HOOK (frame 0): high behind the Ram's right shoulder, down the street to the bank. Mrs. Dove mid-sprint ~7 m from the
    // door dropping her bags; the door nearly shut, townsfolk hauling it; the Ram galloping, head LOWERED; the tiny warped Ram in the steel
    1: { look: 'fdusk', wide: 60, fov: 80, P: () => tn(3.9, 1.45, 157.0), L: () => tn(-0.25, 2.5, 172.0), fov: 84, run(t) { hook(t); } },
    21: { look: 'fdusk', wide: 60, fov: 80, P: () => tn(5.6, 2.2, 152.5), L: () => tn(-0.6, 2.0, 172.0), fov: 72, run(t) { hook(t); } },
    22: { look: 'fdusk', wide: 60, fov: 80, P: () => tn(-5.6, 1.0, 156.5), L: () => tn(0.8, 0.3, 172.0), run(t) { hook(t, -1); } },
    23: { look: 'fdusk', wide: 60, fov: 80, P: () => tn(4.8, 0.9, 159.0), L: () => tn(-0.4, 0.4, 172.0), run(t) { hook(t); } },
  };
  function hook(t, side = 1) {
        SET.door24({ open: 0.09, refl: 0.3, warp: 0.6, blur: 0.5 });
        galloping(156.5, 0.31, { x: -1.3 * side, extra: { neck: [1.0, 0], head: [0.3, 0, 0] } });
        // spilled shopping: oranges rolling on the cobbles toward the lens, two mid-air, a baguette
        const FR = [[1.2, 166.2, 0], [2.9, 165.1, 0], [3.6, 163.6, 0], [1.9, 162.4, 0], [4.2, 161.0, 0], [2.4, 167.3, 0.9], [3.1, 166.6, 1.5], [3.3, 164.4, 0], [2.0, 165.6, 0]];
        fruit.forEach((g, k) => { const [x, z, up] = FR[k]; g.position.copy(tn(side * x, (k < 7 ? 0.15 : 0.0) + up, z)); g.rotation.set(k * 1.7, k * 2.3, k * 0.9 * (k < 7 ? 1 : 0)); if (k >= 7) g.rotation.set(0, 0.4 + k, 0); });
        runner(DOVE, 2.2 * side, 167.6, PI + 0.35 * side, 2.3, { ph: 0.8 }); { const H = E.CH[DOVE] && E.CH[DOVE].P && E.CH[DOVE].P.Head; if (H) { H.rotation.y += 1.05 * side; E.CH[DOVE].g.updateMatrixWorld(true); } }
        groc.forEach((g, k) => { g.position.copy(tn(side * (k ? 3.4 : 0.9), k ? 0.75 : 1.9, k ? 167.9 : 167.3)); g.rotation.set(0.6 + k * 0.9, k * 1.4, 0.4 - k); });
        const D = SET.door24({ open: 0.09, refl: 0.3, warp: 0.6, blur: 0.5 }); const gapX = -3.0; // the free (west) edge
        stand('v3', 0, 0, 0.4, t, { at: tn(-2.7, L.bank.platY, 176.9), face: 'scared', p: { reach: 1, armsUp: 0.3 } });
        stand('v8', 0, 0, -0.3, t, { at: tn(-3.6, L.bank.platY, 175.6), face: 'scared', p: { reach: 1 } });
        stand('t2', 0, 0, 0.0, t, { at: tn(-1.6, L.bank.platY, 178.0), face: 'scared', p: { armsUp: 1 } });
        once('hook', 'doveH', hgt(DOVE), 'door', f3(SET.doorC24()), 'ramBox', [f3(RAM.box().min), f3(RAM.box().max)], 'nose->door', +(176 - (RAM.noseTip().z - tn(0, 0, 0).z)).toFixed(2), 'dove->door', +(176 - 168.2).toFixed(2)); }
  const views2 = {
    // 2 TRUE SCALE (side): the Ram standing on the plaza, Daniel + Mia + Dad at its forelegs, the t19 bus behind for the yardstick
    2: { look: 'fdusk', wide: 50, fov: 80, P: () => tn(-4.2, 4.0, 125), L: () => tn(-0.8, 4.8, 148), run(t) {
        RAM.pose({ p: tn(-2.0, 0, 150), ry: 0.12, ...RAM.stand({ head: [0.1, -0.25, 0], look: [0.5, 0] }) });
        if (bus) { bus.position.copy(tn(3.6, 0.2, 150)); bus.rotation.y = 0; }
        stand('dan', 0, 0, 0.5, t, { at: tn(-6.4, 0.02, 144.2), face: 'scared' }); stand('mia', 0, 0, 0.4, t, { at: tn(-7.6, 0.02, 144.8), face: 'scared' });
        stand('dad', 0, 0, 0.3, t, { at: tn(-5.0, 0.02, 142.6), face: 'scared' });
        const b = RAM.box(); once('scale', 'danH', hgt('dan'), 'miaH', hgt('mia'), 'dadH', hgt('dad'), 'ramH', +(b.max.y - b.min.y).toFixed(2), 'ramLen', +(b.max.z - b.min.z).toFixed(2), 'busLen', bus ? 12.25 : 0); } },
    // 3 the Ram's head close: front 3/4, eyes with horizontal pupils, horn ridges, nose pad
    3: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-5.8, 7.8, 165.5), L: () => tn(-0.2, 7.3, 158.0), run(t) {
        RAM.pose({ p: tn(0, 0, 150), ry: PI, ...RAM.stand({ neck: [0.05, 0], head: [0.05, 0.1, 0], look: [0.0, 0.2] }) }); once('head', 'nose', f3(RAM.noseTip()), 'headC', f3(RAM.headC())); } },
    // 4 MAIN STREET at DUSK, UP the street from the plaza: shops, warm windows, the gate, the mountain
    4: { look: 'fdusk', wide: 90, P: () => tn(-2.5, 3.2, 150), L: () => tn(0.5, 16, 40), run(t) {
        runner('dan', -1.2, 136, 0, t, { face: 'scared' }); runner('v12', 3.0, 128, PI, t + 0.4, { ph: 1.1 }); runner('v14', -4, 120, PI, t + 0.7, { ph: 2.2 }); runner('t4', 2.0, 112, PI, t + 0.2, { ph: 0.4 }); } },
    // 5 MAIN STREET at DUSK, DOWN the street from the library: the bank at the bottom facing straight up
    5: { look: 'fdusk', wide: 90, P: () => tn(2.5, 17, 18), L: () => tn(0, 6, 150), run(t) {
        runner('v12', 1.0, 60, PI, t, { ph: 0.2 }); runner('v14', -3, 72, PI, t + 0.3, { ph: 1.2 }); runner('t4', 3.0, 84, PI, t + 0.6, { ph: 2.0 }); } },
    // 6 OVERHEAD (12): the whole street one straight line, gate (top) -> bank (bottom)
    6: { look: 'fdusk', wide: 120, fov: 70, P: () => tn(0.01, 175, 80), L: () => tn(0, 0, 80.2), run(t) { runner('dan', 0.8, 70, 0, t); } },
    // 7 THE REVEAL (26): Daniel's POV ten steps from the door: the whole street and the Ram, big and clear, in the steel
    7: { look: 'fdusk', wide: 50, fov: 70, P: () => tn(0.9, 3.0, 167.5), L: () => tn(0.0, 4.2, 176), run(t) {
        SET.door24({ open: 0.035, refl: 0.92, warp: 0.25, blur: 0.0 }); galloping(152, 0.6);
        runner('mia', 2.4, 166.3, PI, t, { ph: 0.4 }); } },
    // 8 the reflection close (27): its head is down, at the Ram in the door
    8: { look: 'fdusk', wide: 40, fov: 50, P: () => tn(0.4, 3.4, 170.5), L: () => tn(0.0, 4.4, 176), run(t) {
        SET.door24({ open: 0.0, refl: 0.95, warp: 0.2, blur: 0.0 }); galloping(150, 0.65); } },
    // 9 the awning DOWN flat over the door; the Ram skidded to a stop, nose on the canvas; Daniel crouched on the steps (33)
    9: { look: 'fdusk', wide: 40, fov: 75, P: () => tn(-6.4, 3.0, 171.0), L: () => tn(0.2, 3.2, 175.0), run(t) {
        SET.door24({ open: 0.0, refl: 0.3 }); SET.awning24(1);
        const sp = z => RAM.pose({ p: tn(0, 0, z), ry: PI, neck: [1.0, 0], head: [0.5, 0, 0], lidAll: 0.35, ear: 0.2, legs: { FL: { hip: 0.35, knee: 0.1 }, FR: { hip: 0.3 }, BL: { hip: -0.3 }, BR: { hip: -0.25 } } });
        sp(166); const nt = RAM.noseTip().sub(tn(0, 0, 0)), cz = 175.7 - (8.6 - nt.y) * Math.tan(0.19) - 0.14; sp(166 + cz - nt.z);
        stand('dan', 0, 0, 0.2, t, { at: tn(0.6, L.bank.platY, 175.45), face: 'scared', p: { cower: 1 } });
        once('nose33', 'nose', f3(RAM.noseTip()), 'canvasZ', +(175.7 - 0.12).toFixed(2), 'danHead', f3(CH.dan.P.HeadMesh.getWorldPosition(v3()))); } },
    // 10 NIGHT (8): "It hit the door until dark": the Ram butting the door, the street empty
    10: { look: 'fnight', wide: 50, fov: 80, P: () => tn(-11, 6.5, 158), L: () => tn(0, 4.5, 172), run(t) {
        SET.door24({ open: 0, refl: 0.35 }); RAM.pose({ p: tn(0, 0, 169.0), ry: PI, ...RAM.butt(1) }); } },
    // 11 THE LEDGE by day (35): Mrs. Dove sitting cross-legged eating the banana; the path below
    11: { look: 'fday', wide: 40, fov: 75, P: () => { const b = T24.ledgeBox, lp = T24.ledge.position; return v3(lp.x - 7, T24.ledgeTop + 3.0, b.max.z + 8); }, L: () => T24.ledge.position.clone().setY(T24.ledgeTop + 1.4), run(t) {
        const top = T24.ledgeTop; stand(DOVE, 0, 0, PI * 0.8, t, { at: T24.ledge.position.clone().setY(top), face: 'happy', p: { sit: 1 } });
        once('ledge', 'top', +top.toFixed(2), 'at', f3(T24.ledge.position), 'box', T24.ledgeBox ? [f3(T24.ledgeBox.min), f3(T24.ledgeBox.max)] : 0); } },
    // 12 the brown door + the roller by day (36)
    12: { look: 'fday', wide: 40, fov: 75, P: () => tn(-3.6, 4.0, 165.5), L: () => tn(0, 4.0, 176), run(t) {
        SET.door24({ open: 0, paint: 1, refl: 0 }); SET.awning24(0);
        stand(PLATT, 0, 0, PI + 0.4, t, { at: tn(-2.0, L.bank.platY, 174.6), face: 'happy', p: { reach: 1 } }); } },
    // 13 THE GATE bursting open (15): the Ram coming through, low angle from the library walk
    13: { look: 'fdusk', wide: 60, fov: 80, P: () => tn(-7.5, gh24(26) + 1.6, 26), L: () => tn(0, gh24(4) + 6.5, 2), run(t) {
        SET.gate24(1); RAM.pose({ p: ramAt(0, 4.5), ry: PI, ...RAM.mix(RAM.bleat(1), RAM.gallop(0.1), 0.5) }); } },
    // 14 the library window: Mia in the window nook (headphones + book: cast part), Daniel at the glass outside
    14: { look: 'fdusk', wide: 30, fov: 70, P: () => tn(-3.2, gh24(18) + 2.6, 15.0), L: () => tn(-10.2, gh24(20) + 2.0, 20.5), run(t) {
        const n = T24.nook, at = n.grp.localToWorld(n.local.clone()); stand('mia', 0, 0, PI / 2 + 0.25, t, { at: at.clone().add(v3(0, 0, 0)), face: 'normal', p: { sit: 1 } });
        stand('dan', 0, 0, -PI / 2 + 0.2, t, { at: gp(-8.4, 19.0), face: 'scared', p: { reach: 1 } }); once('nook', f3(at)); } },
    // 15 the crushed ice-cream truck (10): the horn dent, the chrome panel peeking out
    15: { look: 'fdusk', wide: 30, fov: 72, P: () => tn(-4.0, gh24(94) + 2.6, 94.5), L: () => tn(4.0, gh24(100) + 1.6, 100), run(t) { runner('dan', 1.0, 103, 0, t); } },
    // 16 the shiny pre-crush truck (28 flash: a Ram in its chrome side)
    16: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-5.5, gh24(92) + 3.0, 91.0), L: () => tn(2.0, gh24(102) + 3.5, 102), run(t) { T24.truck.crush(0); RAM.pose({ p: ramAt(-1.8, 106), ry: PI - 0.2, ...RAM.HEADLOW, ...RAM.walk(0.2), pitch: SL }); } },
    // 17 the town sign + the brown door at dusk (37)
    17: { look: 'fdusk', wide: 40, fov: 75, P: () => tn(-15.6, 2.8, 158.5), L: () => tn(-12.6, 3.0, 167.5), run(t) { SET.door24({ open: 0, paint: 1, refl: 0 }); SET.townSign24(1);
        runner('dan', -9.0, 164, PI / 2 - 0.3, t, { face: 'happy', p: { amp: 0.7 } }); runner('mia', -10.5, 163, PI / 2 - 0.3, t + 0.3, { face: 'happy', p: { amp: 0.7 } }); } },
    // 18 the Ram galloping down the street, side wide (19)
    18: { look: 'fdusk', wide: 60, fov: 75, P: () => tn(-8.8, gh24(96) + 2.0, 104), L: () => tn(0, gh24(92) + 5, 90), run(t) { galloping(90, 0.45); } },
    // 19 the line diagram (29): top-down over the plaza: the Ram, the two kids, the door on one line
    19: { look: 'fdusk', wide: 60, fov: 60, P: () => tn(0.01, 62, 158), L: () => tn(0, 0, 158.2), run(t) { galloping(146, 0.3); runner('dan', 0.6, 165, PI, t); runner('mia', -0.6, 164.6, PI, t + 0.2); } },
    // 20 the gap (21-22): the door almost shut, Dad's arm in the gap, Mom behind, Mr. Platt at the wheel inside
    20: { look: 'fdusk', wide: 30, fov: 70, P: () => tn(-4.6, 3.2, 171.2), L: () => tn(-2.8, 3.5, 177.0), run(t) {
        SET.door24({ open: 0.13, refl: 0.3, wheel: 0.8 });
        stand('dad', 0, 0, PI - 0.2, t, { at: tn(-3.2, L.bank.platY, 177.4), face: 'scared', p: { reach: 1 } }); stand('mom', 0, 0, PI - 0.4, t, { at: tn(-4.3, L.bank.platY, 178.6), face: 'scared' });
        stand(PLATT, 0, 0, PI, t, { at: tn(-0.6, L.bank.platY, 178.0), face: 'normal' }); } },
  };
  Object.assign(views, views2);
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd24', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      resetSet(); hideAll();
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); SET.frame24(v.look);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(Lk));
    };
    T.SUB[i] = [SB];
  }
}

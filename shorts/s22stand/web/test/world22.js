// s22 WORLD SET SHEET (world part): builds m22/world22.js with the setup STUB set hidden and replaces lines 0..N with fixed test
// lenses on every #22 set. Run:
//   TEST=world22 STILLS=<dir> SHOTS=0,1,2,...,17 FRAC=0.5 node src/render.js stills 540 960
// Every measurement prints 'W22 <key> ...' (console.warn). The cast appears only for scale / contact checks (Daniel + Mia strapped,
// Dad on the hook board), never as staging.
import { world22 } from '../story/m22/world22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  let T22; try { T22 = world22(E); } catch (e) { console.warn('W22 BUILD ERR', String(e.stack).replace(/\n/g, ' | ').slice(0, 900)); throw e; }
  const tn = SET.tn, bd = SET.bd, LOG = {};
  const at = (key, x, y, z) => T22.rooms[key].at(x, y, z);
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('W22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  once('sizes', T22.sizes); once('awning', SET.MAP.Awning22 ? f3(SET.MAP.Awning22) : 'none', 'famWin', f3(SET.MAP.FamWin22), 'keys', T22.keys);
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const B = T22.boards;
  const strapPair = t => [SET.strapOn22('dan', B.dan, t, { face: 'closed', pillow: T22.MAT.pillowB }), SET.strapOn22('mia', B.mia, t + 0.7, { face: 'closed', pillow: T22.MAT.pillowY })];
  const away = id => { if (CH[id]) { E.S(id, v3(0, -200, 0), 0, { t: 0 }); } };
  const hideCast = () => ['dan', 'mia', 'mom', 'dad'].forEach(away);
  const W = (k, s) => SET.win22(k, s);
  const views = {
    // 0 THE BEDROOM at night, all four strapped (scale + contact), the dog board in the corner
    0: { look: 'fbed', wide: 12, P: () => bd(0.4, 1.75, 3.4), L: () => bd(-0.3, 1.35, -2.8), run(t) { const r = strapPair(t); r.push(SET.strapOn22('mom', B.mom, t + 0.3, {}), SET.strapOn22('dad', B.dad, t + 1.1, {})); once('strap0', r); } },
    // 1 MAIN STREET at night, low across the street: the HOOK house window lit, Dad strapped on the room board inside (scale)
    1: { look: 'fnight', wide: 60, P: () => tn(-6.5, 4.6, 50.0), L: () => tn(-15.0, 3.6, 48.6), run(t) { hideCast(); const k = T22.keys.hook; SET.winState22(k, 'L', { lit: 1, open: 1 }); const Bd = SET.roomBoard22(k, 'L');
        const r = SET.strapOn22('dad', Bd, t, { face: 'closed' }); once('hookStrap', r, 'win', f3(W(k, 'L').win), 'back', f3(W(k, 'L').back)); } },
    // 2 THE STONE by day (paint 1)
    2: { look: 'fday', wide: 30, P: () => tn(1.6, 2.1, 1.4), L: () => tn(0, 2.75, -6), run(t) { hideCast(); SET.stone22({ paint: 1 }); } },
    // 3 THE SQUARE by day, wide: stall + gold board, the stone, the north row, the bakery awning
    3: { look: 'fday', wide: 50, P: () => tn(-1.5, 3.4, 17.5), L: () => tn(7, 3.0, -8), run(t) { hideCast(); } },
    // 4 THE SEVEN (16): the north row's dark empty windows with the buckled loops hanging inside, by day
    4: { look: 'fday', wide: 50, P: () => tn(0, 6.5, 14), L: () => tn(0, 4.2, -33), run(t) { hideCast(); SET.seven22(t); } },
    // 5 THE STONE scraped before sunrise (31): paint 0.25, chips on the plinth, the pre-dawn sky
    5: { look: 'fdawn', wide: 30, P: () => tn(1.4, 2.0, 0.6), L: () => tn(0, 2.8, -6), run(t) { hideCast(); SET.stone22({ paint: 0.25 }); } },
    // 6 THE FLIGHT: rooftops at night from 30 m up, the square and the glowing stone ahead
    6: { look: 'fflight', wide: 90, P: () => tn(-7, 33, 46), L: () => tn(2, 2, 0), run(t) { hideCast(); SET.stone22({ paint: 1, glow: 1 }); } },
    // 7 THE BAKERY at night from the square: the deep awning, the lit shop display, the baker's lit room + board, the flour sack
    7: { look: 'fnight', wide: 40, P: () => tn(14.5, 2.2, 3.5), L: () => tn(26.5, 4.6, -4.5), run(t) { hideCast(); SET.winState22('BAK', 'L', { lit: 1, board: 1 }); once('bak', 'win', f3(W('BAK', 'L').win), 'awningTop', f3(SET.MAP.Awning22)); } },
    // 8 THE FRIEND'S window at night: the CLEAR YOUR DESK box on the outer sill (scale / readability)
    8: { look: 'fnight', wide: 40, P: () => { const w = W(T22.keys.friend, 'L'); return w.win.clone().addScaledVector(w.out, 3.2).add(v3(0, -1.3, 1.2)); }, L: () => W(T22.keys.friend, 'L').win.clone().add(v3(0, -0.2, 0)),
      run(t) { hideCast(); const k = T22.keys.friend, w = W(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 }); const bx = T22.deskbox; bx.visible = true;
        bx.position.copy(w.win).addScaledVector(w.up, -w.h / 2 + 0.035).addScaledVector(w.out, 0.13); bx.quaternion.copy(T22.H[k].obj.quaternion); } },
    // 9 THE BEDROOM: the glass exploding inward (line 20), 0.25 s after CRASH, from the floor
    9: { look: 'fbed', wide: 12, P: () => bd(0.9, 0.55, 0.9), L: () => bd(0, 2.0, -2.8), run(t) { hideCast(); SET.bedroom22({ glass: t < 2.0 ? 1 : 0 }); SET.shatter22('bed', SET.bedWin22('fam'), t, 2.0, { dir: -1 }); } },   // CRASH at line-time 2.0 (the FRAC 0.5 still is 0.38 s in)
    // 10 THE NURSERY (line 3): three baby backpacks on the hook rail
    10: { look: 'fbed', wide: 12, P: () => at('nur', -0.6, 1.9, 1.6), L: () => at('nur', -2.3, 1.7, -2.8), run(t) { hideCast(); SET.useRoom22('nur'); SET.packs22(t); } },
    // 11 the dog's tiny board in the family bedroom corner
    11: { look: 'fbed', wide: 12, P: () => bd(1.9, 1.3, 0.4), L: () => bd(3.35, 0.75, -2.8), run(t) { hideCast(); } },
    // 12 THE BONFIRE of boards at night (34), the gold board on top
    12: { look: 'ffire', wide: 40, P: () => tn(-3.5, 2.2, 17.5), L: () => tn(0, 3.0, 7.5), run(t) { hideCast(); SET.fire22(t, 1); } },
    // 13 THE END: two real beds where the boards were (34-36)
    13: { look: 'fbed', wide: 12, P: () => bd(0.4, 1.75, 3.4), L: () => bd(-0.3, 1.0, -2.8), run(t) { hideCast(); SET.bedroom22({ end: 1 }); } },
    // 14 THE SUNRISE flood in the bedroom (line 12)
    14: { look: 'fsunrise', wide: 12, P: () => bd(0.6, 0.6, 1.2), L: () => bd(0, 1.9, -2.8), run(t) { hideCast(); SET.bedroom22({ dawn: 1 }); } },
    // 15 the props by day on the stall table: the green fuzzy bread (+ flies) and the CLEAR YOUR DESK box
    15: { look: 'fday', wide: 20, P: () => tn(9.0, 1.9, 3.0), L: () => tn(11.0, 1.1, 3.35), run(t) { hideCast(); const br = T22.bread, bx = T22.deskbox; br.visible = bx.visible = true;
        br.position.copy(tn(11.0, 1.0 + 0.024 + 0.04, 3.0)); br.rotation.set(0, 0.5, 0); bx.position.copy(tn(11.1, 1.0 + 0.024 + 0.04, 3.8)); bx.rotation.set(0, -PI / 2 + 0.3, 0); SET.flies22(br, t); } },
    // 16 THE FRIEND'S ROOM after the smash (15): no glass, the board gone, buckled straps swinging
    16: { look: 'fbed', wide: 12, P: () => at('fr', -0.2, 1.7, 2.4), L: () => at('fr', -1.6, 1.5, -2.8), run(t) { hideCast(); SET.useRoom22('fr'); SET.friendRoom22(t); } },
    // 18 THE SEVEN close: one empty window, the loops hanging inside
    18: { look: 'fday', wide: 30, P: () => tn(-10.3, 4.2, -23.5), L: () => tn(-11.1, 4.2, -33), run(t) { hideCast(); SET.seven22(t); } },
    // 19 the bakery awning BOING dent (30) + the flour sack, at night, close
    19: { look: 'fnight', wide: 30, P: () => tn(21.0, 8.0, -1.5), L: () => tn(25.7, 3.6, -5.1), run(t) { hideCast(); SET.awning22(1); } },
    // 20 a house window SMASHING outward at night (the friend's house, 0.3 s in)
    20: { look: 'fnight', wide: 30, P: () => { const w = W(T22.keys.friend, 'L'); return w.win.clone().addScaledVector(w.out, 7).add(v3(0, -2.2, 3)); }, L: () => W(T22.keys.friend, 'L').win.clone().add(v3(0, -1.2, 0)),
      run(t) { hideCast(); const k = T22.keys.friend, w = W(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: t >= 1.5 }); SET.shatter22('house', { ...w, floorY: SET.MAP.Town22.y + 0.024 }, t, 1.5, { dir: 1 }); } },
    // 17 THE NEIGHBOURS' bedroom (line 2): three boards
    17: { look: 'fbed', wide: 12, P: () => at('nb', 0.3, 1.75, 3.4), L: () => at('nb', -0.4, 1.3, -2.8), run(t) { hideCast(); SET.useRoom22('nb'); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 600)); }
      const P = v.P(), L = v.L(); SB.P = P.toArray(); SB.L = L.toArray();
      look(v.look, L); shadowWide(v.wide || 26);
      cam();
      once('cam' + i, 'P', f3(P), 'L', f3(L));
    };
    T.SUB[i] = [SB];
  }
}

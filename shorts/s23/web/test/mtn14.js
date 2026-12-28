// s14 VOLCANO redo check lenses (fixed cameras, no drift). View n = line n's slot:
//   TEST=mtn14 STILLS=<dir> SHOTS=0,1,...,15 FRAC=0.5 node src/render.js stills 540 960
//  0 the mountain over the town (wide, night)     1 the mountain from the street (low)      2 TURN BACK + the path foot
//  3 the path mid-slope: posts, rope, HOT ROCKS    4 the upper path, hot cracks (mpath)      5 the rim + crater (mcrater)
//  6 Mia's ledge intact (close)                   7 the ledge cracking (k 0.3)              8 the ledge split (k 0.7)
//  9 the river front advancing (0.6)             10 slowing (0.95)                         11 stopped + cooled (1.0, cool 0.8)
// 12 the eruption tb 1.0                         13 the eruption tb 4                      14 the cooled river from above (L34-like)
// 15 dawn: the mountain from the town
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  const M = () => SET.MAP;
  const L = {
    0: { look: 'mnight', P: [30, 60, 75], L: [0, 60, -200] },
    1: { look: 'mnight', P: [2, 2.2, 10], L: [0, 60, -200] },
    2: { look: 'mnight', P: [7.2, 1.7, -55.2], L: [8.4, 1.8, -61] },
    3: { look: 'mpath', P: () => { const p = SET.path.at(0.3); return [p.x + 7, p.y + 4, p.z + 6]; }, L: () => { const p = SET.path.at(0.33); return [p.x, p.y + 1, p.z]; } },
    4: { look: 'mpath', P: () => { const p = SET.path.at(0.72); return [p.x + 6, p.y + 3, p.z + 8]; }, L: () => { const p = SET.path.at(0.8); return [p.x, p.y + 1, p.z]; } },
    5: { look: 'mcrater', P: () => { const r = SET.onRim(0.55, 24); return [r.x, r.y + 6, r.z]; }, L: [0, 131, -240] },
    6: { look: 'mcrater', P: () => { const e = M().EdgeTop; return [e.x + 0.479 * 7 + 0.878 * 3.5, e.y + 1.8, e.z - 0.878 * 7 + 0.479 * 3.5]; }, L: () => { const e = M().EdgeTop; return [e.x, e.y - 0.5, e.z]; }, crack: 0 },
    7: { look: 'mcrater', P: () => { const e = M().EdgeTop; return [e.x + 0.479 * 7 + 0.878 * 3.5, e.y + 1.8, e.z - 0.878 * 7 + 0.479 * 3.5]; }, L: () => { const e = M().EdgeTop; return [e.x, e.y - 0.5, e.z]; }, crack: 0.3 },
    8: { look: 'mcrater', P: () => { const e = M().EdgeTop; return [e.x + 0.479 * 7 + 0.878 * 3.5, e.y + 1.8, e.z - 0.878 * 7 + 0.479 * 3.5]; }, L: () => { const e = M().EdgeTop; return [e.x, e.y - 0.5, e.z]; }, crack: 0.7 },
    9: { look: 'mnight', P: () => { const p = SET.lavaRiver.frontPoint(0.6); return [p.x + 9, p.y + 6, p.z + 12]; }, L: () => { const p = SET.lavaRiver.frontPoint(0.6); return [p.x, p.y, p.z - 2]; }, front: 0.6 },
    10: { look: 'mnight', P: () => { const p = SET.lavaRiver.frontPoint(0.95); return [p.x + 7, p.y + 5, p.z + 9]; }, L: () => { const p = SET.lavaRiver.frontPoint(0.95); return [p.x, p.y, p.z - 2]; }, front: 0.95 },
    11: { look: 'mnight', P: [7, 6, 15], L: [0, 0, 26], front: 1.0, cool: 0.8 },
    12: { look: 'mnight', P: [6, 5, -10], L: [0, 150, -230], blast: 1.0 },
    13: { look: 'mnight', P: [6, 5, -10], L: [0, 150, -230], blast: 4.0 },
    14: { look: 'mnight', P: [10, 34, 40], L: [0, 0, -40], front: 1.0, cool: 1.0 },
    15: { look: 'mdawn', P: [2, 2.2, 10], L: [0, 60, -200] },
  };
  const val = f => (typeof f === 'function' ? f() : f);
  for (const [i, v] of Object.entries(L)) {
    T.SHOTS[i] = () => { const t = E.CUR.T; look(v.look, v3(0, 0, -100));
      if (v.crack !== undefined) SET.edgeCrack(v.crack);
      if (v.front !== undefined) SET.lavaRiver.set(v.front);
      if (v.cool !== undefined) SET.lavaCool(v.cool, t);
      if (v.blast !== undefined) { SET.eruptBlast(v.blast, { t, flash: false }); }
      E.CUR.fill = 0.6; cam(); };
    T.SUB[i] = [{ tag: 'v' + i, P: val(v.P), L: val(v.L), drift: 0 }];
  }
}

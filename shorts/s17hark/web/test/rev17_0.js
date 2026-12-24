// s17 REVIEW 1 (world + the Hark): fixed lenses at the STAGING.md camera ideas, lines 0..19 replaced. Run:
//   TEST=rev17_0 STILLS=<dir> SHOTS=0,1,...,19 FRAC=0.5 node src/render.js stills 540 960
//   0 hook (line 0) | 1 north row (line 2 wide) | 2 Hark hero roof 1 + chimney arm (line 2) | 3 far wide church (line 4)
//   4 jump church -> 6 mid-air (line 5) | 5 landing on 6 + dust (line 5) | 6 bakery front (line 7) | 7 the well at dusk (line 8)
//   8 ear on our chimney from roof 1 (line 17) | 9 THUMP our roof (line 18 exterior) | 10 hop over the kids (line 21)
//   11 alley crash (line 22) | 12 bus stop from under the shelter (line 23) | 13 glasses brush (line 24)
//   14 the Hark on the well's tiny roof (line 26) | 15 the ear in Mia's face (line 27) | 16 the dive (line 31)
//   17 the locked well, lid hop (line 35) | 18 bedroom arm out of the firebox (line 19) | 19 street from the square (line 25)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark;
  const LOG = {};
  const kids = (tt, d, m, P, fd = 'scared', fm = 'scared') => {
    const yd = Math.atan2(P.x - d.x, P.z - d.z) + PI, ym = Math.atan2(P.x - m.x, P.z - m.z) + PI;
    if (d) S('dan', d, yd, { t: tt, face: fd, calm: true }); if (m) S('mia', m, ym, { t: tt + 0.4, face: fm, calm: true }); };
  const head = (k, d) => (CH[k] && CH[k].P && CH[k].P.Head ? CH[k].P.Head.getWorldPosition(v3()) : d);
  const views = {
    0: { look: 'knight', P: st(5, 1.7, 2.6), L: st(-38, 7.5, -11), f: tt => { SET.smoke(tt); H.pose(H.earTo(H.stand(H.stance(7), tt), st(5, 1.7, 2.6), tt, tt - 0.3, { from: -1.2 })); } },
    1: { look: 'knight', P: st(-14, 1.5, 5.6), L: st(-21, 9.6, -22), f: tt => SET.smoke(tt) },
    2: { look: 'knight', P: st(7.5, 1.5, 5.4), L: st(-5.5, 8.4, -13), f: tt => { const s = H.stance(1, { shift: [1.6, 0] }); H.pose(H.reachChimney(s, SET.ROOFS[0].chim, 0.6, { t: tt })); },
         kids: [st(-1.2, 0, -5.4), st(-0.2, 0, -5.0)] },
    3: { look: 'knight', P: st(-20, 4, 2), L: st(-60, 12, -18), f: tt => { H.pose(H.earTo(H.stand(H.stance(7), tt), st(0, 4, -12), tt, tt - 0.5, { from: -1.0 })); } },
    4: { look: 'knight', P: st(-44, 2.4, 6.5), L: st(-57, 12, -16), f: tt => H.pose(H.jump(H.stance(7), H.stance(6), tt, tt + 0.25)) },
    5: { look: 'knight', P: st(-44, 2.4, 6.5), L: st(-52, 9.5, -14), f: tt => H.pose(H.jump(H.stance(7), H.stance(6), tt, tt - 0.25)) },
    6: { look: 'knight', P: st(-27.0, 2.2, 2.4), L: st(-29.5, 3.6, 10.5), f: () => {} },
    7: { look: 'kdusk', P: st(39.5, 2.0, 3.6), L: st(35, 1.6, -1.5), f: () => { SET.sunset && SET.sunset(true); SET.well.pose({ turns: 1 }); H.g.visible = false; } },
    8: { look: 'knight', P: st(5.5, 3.2, 3.5), L: st(-4, 9.5, -14), f: tt => { const s = H.stance(1); H.pose(H.earTo(H.stand(s, tt), SET.ROOFS[0].chim, tt, tt - 1)); } },
    9: { look: 'knight', P: st(6, 1.6, 4.5), L: st(0, 9, -14), f: tt => H.pose(H.jump(H.stance(1), H.stance(0), tt, tt - 0.12)) },
    10: { look: 'knight', P: st(2.5, 1.2, -2.6), L: st(9.5, 9.5, -12), f: tt => H.pose(H.jump(H.stance(0), H.stance('E1'), tt, tt + 0.2)),
         kids: [st(5.2, 0, -5.3), st(4.6, 0, -5.2)] },
    11: { look: 'knight', P: st(19.2, 1.5, -3.4), L: st(22.0, 0.5, -7.4), f: tt => { SET.trashCrash(tt, { at: tt - 0.12 }); H.g.visible = false; } },
    12: { look: 'knight', P: st(26.8, 0.9, -2.9), L: st(24.4, 5.5, -5.6), f: tt => { const P = H.stand(H.stance('bus'), tt); P.ear = { at: st(24.3, 1.2, -5) }; H.pose(P); },
         kids: [st(24.0, 0, -5.0), st(24.9, 0, -4.8)] },
    13: { look: 'knight', P: st(25.3, 1.85, -2.9), L: st(24.1, 1.7, -5.0), f: tt => { const P = H.stand(H.stance('bus'), tt); P.yaw = 0;
          const dg = head('dan', st(24.0, 1.6, -5.0)).add(v3(0, 0.05, 0.25)); H.brush(P, dg, 0.5, { side: 'R', from: v3(0.35, 0.1, 1.0) }); P.ear = { at: dg }; H.pose(P); },
         kids: [st(24.0, 0, -5.0), st(24.9, 0, -4.8)] },
    14: { look: 'knight', P: st(40.5, 1.5, 9.6), L: st(35.2, 5.8, -1.5), f: tt => { SET.well.pose({ turns: 3, open: 0.3 }); H.pose(H.stand(H.stance('well'), tt, { earAt: st(34.6, 1.2, 1.6) })); },
         kids: [st(36.0, 0, 2.3), st(34.6, 0, 1.6)] },
    15: { look: 'knight', P: st(35.6, 1.75, 4.6), L: st(34.8, 2.2, -0.6), f: tt => { SET.well.pose({ turns: 3, open: 1 }); const face = head('mia', st(34.6, 1.2, 1.6));
          H.pose(H.earDown(H.stance('well'), face, 1, { t: tt, lat: 1, gap: 0.55 })); }, kids: [st(36.0, 0, 2.3), st(34.6, 0, 1.6)] },
    16: { look: 'knight', P: st(40.5, 2.0, 9.5), L: st(35.2, 3.0, -1.5), f: tt => { SET.well.pose({ turns: 3, open: 1 }); H.pose(H.dive(H.stance('well'), st(35, 0.85, -1.5), 0.6, tt)); },
         kids: [st(37.4, 0, 1.6), st(36.8, 0, 2.0)] },
    17: { look: 'knight', P: st(39.5, 1.5, 4.5), L: st(35, 1.2, -1.5), f: tt => { SET.well.pose(SET.well.at(tt, { hops: [tt - 0.16] })); H.g.visible = false; } },
    18: { look: 'kroom', room: true, f: (tt, u) => { const F = MAP.Fireplace;
          const fb = { flue: F.flue.clone().add(v3(0, 1.6, -0.1)), mouth: F.p.clone().add(v3(0, 0.3, -0.2)), out: v3(0, 0, 1) };
          H.pose(H.roomArm(fb, MAP.BedMia.head.clone().add(v3(0, 0.25, 0.05)), 0.8, tt, {})); } },
    19: { look: 'knight', P: st(31, 1.6, 3.5), L: st(10, 5, -8), f: tt => { SET.smoke(tt); H.pose(H.stand(H.stance('E2'), tt, { earAt: st(28, 1, 0) })); },
         kids: [st(27.5, 0, -2.5), st(27.0, 0, -2.2)] },
    20: { look: 'kroom', P: v3(MAP.Bedroom.x - 3.2, 2.6, MAP.Bedroom.z + 3.2), L: v3(MAP.Bedroom.x - 6.6, 2.4, MAP.Bedroom.z - 5.5), f: (tt) => { const F = MAP.Fireplace;
          const fb = { flue: F.flue.clone().add(v3(0, 1.6, -0.1)), mouth: F.p.clone().add(v3(0, 0.3, -0.2)), out: v3(0, 0, 1) };
          H.pose(H.roomArm(fb, MAP.BedMia.head.clone().add(v3(0, 0.25, 0.05)), 0.8, tt, {})); } },
    21: { look: 'knight', P: st(23.4, 1.6, -2.0), L: st(23.2, 1.5, -6.3), f: () => { H.g.visible = false; } },
    23: { look: 'knight', P: st(-36.5, 1.7, -0.5), L: st(-40, 0.9, 2.75), f: () => { H.g.visible = false; } },
    24: { look: 'knight', P: st(-28.0, 1.7, -3.0), L: st(-29.5, 1.9, -6.15), f: () => { H.g.visible = false; } },
    25: { look: 'kroom', P: v3(MAP.Bedroom.x - 3.2, 2.6, MAP.Bedroom.z + 3.2), L: v3(MAP.Bedroom.x - 6.6, 2.4, MAP.Bedroom.z - 5.5), f: () => { H.g.visible = false; } },
    22: { look: 'knight', P: st(27.4, 2.2, -1.2), L: st(27.2, 2.3, -4.3), f: () => { H.g.visible = false; } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'r', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, lt, dd) => { const tt = E.T;
      let P = v.P, Lk = v.L;
      if (v.room) { const B = MAP.Bedroom, F = MAP.Fireplace, pl = MAP.BedMia.head; Lk = F.p.clone().lerp(pl, 0.5).add(v3(0, 0.3, 0)); P = Lk.clone().add(v3(1.2, 1.4, 3.6));
        const bm = MAP.BedMia; S('mia', v3(bm.p.x + 1.3, B.y, bm.p.z + 1.0), PI * 0.8, { t: tt, face: 'scared', calm: true }); }
      SET.sunset(false); look(v.look, Lk);
      if (H.g) H.g.visible = true;
      if (v.kids) kids(tt, v.kids[0], v.kids[1], P);
      v.f(tt, u);
      SB.P = P.toArray(); SB.L = Lk.toArray(); cam();
      if (!LOG[i]) { LOG[i] = 1; if (H.g.visible) { const bb = new E.THREE.Box3().setFromObject(H.g); console.warn('RBOX', i, 'minY', (bb.min.y).toFixed(2));
          const low = []; H.g.traverse(n => { if (!n.isMesh) return; let vis = true; for (let q = n; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return; const b = new E.THREE.Box3().setFromObject(n); if (b.min.y < 0.02) low.push(n.name + ':' + b.min.y.toFixed(2) + '@' + ((b.min.x+b.max.x)/2).toFixed(1) + ',' + ((b.min.z+b.max.z)/2).toFixed(1)); }); if (low.length) console.warn('RLOW', i, low.slice(0, 12).join(' '));
          const bad = []; for (const sd of ['L', 'R']) { const hh = H.hands && H.hands[sd]; if (!hh || !hh.tips) continue; hh.tips.forEach(tp => { const ry = SET.roofY(tp.x, tp.z); const sy = ry !== null && ry < hh.hand.y + 0.1 ? ry : 0; if (tp.y < sy - 0.02) bad.push(sd + (tp.y - sy).toFixed(2)); }); } if (bad.length) console.warn('RTIP', i, bad.join(' ')); } console.warn('RVIEW', i, H.g && H.g.visible ? 'body ' + H.torsoG.position.toArray().map(x => x.toFixed(2)).join(',') : ''); }
    };
    T.SUB[i] = [SB];
  }
}

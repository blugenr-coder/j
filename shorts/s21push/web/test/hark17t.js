// s17 HARK part test sheet (web/test/hark17t.js): the final Hark (t17_hark.glb + m17/hark17.js rig) on the design street.
// Fixed lenses per line index (NOT the story's shots). Lines 0..14 replaced.
//   TEST=hark17t STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   clips: TEST=hark17t T0=<line 6 start> T1=<line 7 start> node src/render_range.js video 360 640 24   (6 = the jump track)
//          line 5 = the chimney reach (u 0 -> 1 over the line), 12 = the room arm, 10 = the dive
//   0-3 turnaround on roof 2 (front 3/4, side, back, ear close) | 4 far: the church roof, ear toward the lens
//   5 chimney reach (roof 1 -> our chimney) | 6 jump track 5 -> 4 -> 3 | 7 a landing squash + dust (clip-only motion)
//   8 bus stop: sweep + finger brush on Daniel's glasses | 9 the ear down in Mia's face on the well roof | 10 / 11 the dive
//   12 the bedroom: the arm out of the firebox patting Mia's pillow | 13 day turnaround (form check) | 14 jump mid-air
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark, TM = E.TIMING.timing;
  const SS = {}, L0 = i => SS[i], L1 = i => SS[i] + SS['d' + i];   // the shot's own start / end (absolute story s)
  const LOG = {};
  const kids = (tt, d, m, P, fd = 'scared', fm = 'scared') => {
    const yd = Math.atan2(P.x - d.x, P.z - d.z) + PI, ym = Math.atan2(P.x - m.x, P.z - m.z) + PI;   // rotY 0 faces -Z
    if (d) S('dan', d, yd, { t: tt, face: fd, calm: true }); if (m) S('mia', m, ym, { t: tt + 0.4, face: fm, calm: true }); };
  const views = {
    0: { look: 'knight', P: st(-11, 5.5, 3.5), L: st(-17, 11, -14), f: tt => { const s = H.stance(2); H.pose(H.stand(s, tt, { earAt: st(-11, 5, 3.5) })); } },
    1: { look: 'knight', P: st(-1, 9.5, -12), L: st(-17, 11, -14), f: tt => { const s = H.stance(2); H.pose(H.stand(s, tt)); } },
    2: { look: 'knight', P: st(-12, 12, -34), L: st(-17, 11, -14), f: tt => { const s = H.stance(2); H.pose(H.stand(s, tt, { earAt: st(-17, 5, -40) })); } },
    3: { look: 'knight', P: st(-13.5, 18.5, -7.5), L: st(-17, 17.6, -14), f: tt => { const s = H.stance(2); const P = H.stand(s, tt); P.ear = { yaw: 0.45, pitch: -0.05, roll: 0 }; H.pose(P); } },
    4: { look: 'knight', P: st(5, 1.7, 2.6), L: st(-38, 7.5, -11), f: tt => { const s = H.stance(7); H.pose(H.earTo(H.stand(s, tt), st(5, 1.7, 2.6), tt, L0(4) + 0.4, { from: -1.2 })); } },
    5: { look: 'knight', P: st(9, 4.0, 4.5), L: st(-3, 9.5, -14), f: (tt, u) => { const s = H.stance(1, { shift: [1.6, 0] }); H.pose(H.reachChimney(s, SET.ROOFS[0].chim, u, { t: tt })); } },
    6: { look: 'knight', P: st(-26, 3.0, 6.5), L: st(-38, 10, -14), f: tt => { const a = L0(6);
      H.pose(H.track([[H.stance(5), -1e9], [H.stance(4), a + 1.2], [H.stance(3), a + 2.6]], tt, { fly: 0.8 })); } },
    7: { look: 'knight', P: st(-29, 4.5, 2.5), L: st(-34, 9, -14), f: tt => { const a = L0(7);
      H.pose(H.jump(H.stance(5), H.stance(4), tt, a + 0.5)); } },
    8: { look: 'knight', P: st(30.5, 1.5, 3.5), L: st(24.2, 4.8, -5.5), f: tt => { const s = H.stance('bus'); const P = H.stand(s, tt); P.yaw = 0;
        const dg = CH.dan && CH.dan.P && CH.dan.P.Head ? CH.dan.P.Head.getWorldPosition(v3()).add(v3(0, 0.05, 0.25)) : st(24.0, 1.9, -5.0);
        H.sweep(P, st(19, 0, -5.2), st(22.5, 0, -5.2), 0.8, { side: 'L' }); H.brush(P, dg, 0.5, { side: 'R', from: v3(0.6, 0.2, 0.8) });
        P.ear = { at: dg }; H.pose(P); }, kids: [st(24.0, 0, -5.0), st(24.9, 0, -4.8)] },
    9: { look: 'knight', P: st(42.5, 2.2, 7.0), L: st(34.8, 3.4, 0.2), f: (tt, u) => { const s = H.stance('well'); const face = CH.mia && CH.mia.P && CH.mia.P.Head ? CH.mia.P.Head.getWorldPosition(v3()) : st(34.6, 1.2, 1.4);
        H.pose(H.earDown(s, face, 0.6 + 0.4 * u, { t: tt, lat: 1, gap: 0.55 })); if (!LOG.ed) { LOG.ed = 1; console.warn('EARDOWN face', face.toArray().map(x => x.toFixed(2)), 'goal', H.earGoal.toArray().map(x => x.toFixed(2)), 'body', H.torsoG.position.toArray().map(x => x.toFixed(2)), 'ear', H.earWorld().toArray().map(x => x.toFixed(2))); } }, kids: [st(36.0, 0, 2.3), st(34.6, 0, 1.6)] },
    10: { look: 'knight', P: st(40.5, 2.0, 9.5), L: st(35.2, 4.0, -1.5), f: (tt, u) => { const s = H.stance('well'); H.pose(H.dive(s, st(35, 0.85, -1.5), 0.15 + 0.35 * u, tt)); } },
    11: { look: 'knight', P: st(40.5, 2.0, 9.5), L: st(35.2, 3.0, -1.5), f: (tt, u) => { const s = H.stance('well'); H.pose(H.dive(s, st(35, 0.85, -1.5), 0.55 + 0.4 * u, tt)); } },
    12: { look: 'kroom', room: true, f: (tt, u) => { const F = MAP.Fireplace, B = MAP.Bedroom;
        const fb = { flue: F.flue.clone().add(v3(0, 1.6, -0.1)), mouth: F.p.clone().add(v3(0, 0.3, -0.2)), out: v3(0, 0, 1) };
        const pil = MAP.BedMia.head.clone().add(v3(0, 0.25, 0.05));
        H.pose(H.roomArm(fb, pil, 0.55 + 0.45 * u, tt, { pat: [L0(12) + 1.2, L1(12)] })); } },
    13: { look: 'kday', P: st(-11, 6.5, 2.0), L: st(-17, 11.5, -14), f: tt => { const s = H.stance(2, { yaw: 0.5 }); H.pose(H.stand(s, tt, { earAt: st(-11, 6, 3) })); } },
    15: { look: 'knight', P: st(25.3, 1.85, -2.9), L: st(24.1, 1.7, -5.0), f: (tt, u) => { const s = H.stance('bus'); const P = H.stand(s, tt); P.yaw = 0;
        const dg = CH.dan && CH.dan.P && CH.dan.P.Head ? CH.dan.P.Head.getWorldPosition(v3()).add(v3(0, 0.05, 0.25)) : st(24.0, 1.9, -5.0);
        H.brush(P, dg, u, { side: 'R', from: v3(0.35, 0.1, 1.0) }); P.ear = { at: dg }; H.pose(P); }, kids: [st(24.0, 0, -5.0), st(24.9, 0, -4.8)] },
    14: { look: 'knight', P: st(-30, 3.0, 6.5), L: st(-38, 11, -14), f: tt => { const a = L0(14); H.pose(H.jump(H.stance(5), H.stance(4), tt, a + (L1(14) - a) * 0.5 + 0.3)); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'h', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, lt, dd) => { const tt = E.T; SS[i] = tt - lt; SS['d' + i] = dd;
      let P = v.P, Lk = v.L;
      if (v.room) { const B = MAP.Bedroom, F = MAP.Fireplace, pl = MAP.BedMia.head; Lk = F.p.clone().lerp(pl, 0.5).add(v3(0, 0.3, 0)); P = Lk.clone().add(v3(1.2, 1.4, 3.6));
        const bm = MAP.BedMia; S('mia', v3(bm.p.x + 1.3, B.y, bm.p.z + 1.0), PI * 0.8, { t: tt, face: 'scared', calm: true }); }
      look(v.look, Lk);
      if (v.kids) kids(tt, v.kids[0], v.kids[1], P);
      v.f(tt, u);
      SB.P = P.toArray(); SB.L = Lk.toArray(); cam();
      if (!LOG[i]) { LOG[i] = 1; const hb = H.g.visible ? H.torsoG.position : null; console.warn('HVIEW', i, hb ? 'body ' + hb.toArray().map(x => x.toFixed(2)).join(',') : ''); }
    };
    T.SUB[i] = [SB];
  }
}

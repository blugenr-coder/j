// s14 DESIGN CHECK r1 (docs/STAGING.md "Design proof"): fixed lenses on the new world and the two dragons, replacing lines 0-13.
// Run: TEST=design14 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//  (a) 0-4   the dragons next to the R6 cast: 0 the line-up (scale), 1 the blue dragon + Daniel + Mia close, 2 Dad dragon catches
//            Mia (the cupped claw), 3 profiles (silhouettes), 4 the blue dragon flying with Mia on his back
//  (b) 5-7   the mountain over the town at night: 5 up the street (the hook lens), 6 the town wide from the east (burned half,
//            melted swing set), 7 the TURN BACK sign + the path
//  (c) 8-11  the lava: 8 the crater with Dad gulping, 9 the crater pool close (flow + bubbles), 10 the river in the street one
//            step from the door, 11 the river coming down the gully
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  const D = () => SET.dragons;
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const LOG = {};
  const views = {
    // ---- (a) scale + style: everyone on the street, under the lantern light
    0: { look: 'mnight', P: [1.2, 3.4, 15.5], L: [0.6, 3.6, 0], fn: t => {
      const z = 0;
      show(D().dad, v3(-3.2, 0, z - 1.5), 0.35, { t, wing: 0.15 });
      show(D().dan, v3(4.6, 0, z - 0.5), -0.35, { t, wing: 0.1, brows: 1 });
      S('dad', v3(0.2, 0, z + 1.5), PI - 0.1, { t, face: 'normal', calm: true });
      S('dan', v3(2.0, 0, z + 2.2), PI - 0.2, { t, face: 'happy', calm: true });
      S('mia', v3(1.15, 0, z + 2.8), PI, { t: t + 1, face: 'happy', calm: true });
      if (!LOG.a) { LOG.a = 1; const b = new E.THREE.Box3(); const h = id => { b.setFromObject(CH[id].g); return (b.max.y - b.min.y).toFixed(2); };
        console.warn(`SCALE dragon dad H ${D().dad.H.toFixed(2)} dan H ${D().dan.H.toFixed(2)} | R6 dad ${h('dad')} dan ${h('dan')} mia ${h('mia')}`); } } },
    1: { look: 'mnight', P: [2.2, 2.4, 7.8], L: [0.8, 2.2, 0], fn: t => {
      show(D().dan, v3(-0.6, 0, -0.8), 0.45, { t, wing: 0.35, brows: 1, look: [0.15, 0.05] });
      S('dan', v3(1.9, 0, 1.2), PI + 0.5, { t, face: 'shock', calm: true, lookAt: v3(-0.6, 3.6, -0.8) });
      S('mia', v3(2.9, 0, 0.4), PI + 0.7, { t: t + 1, face: 'happy', calm: true }); } },
    2: { look: 'mnight', P: [7.5, 6.0, -8], L: [0.8, 5.2, -17], fn: t => {
      const d = show(D().dad, v3(0, 0, -20), 0, { t, clawR: { reach: 0.6, up: 1, close: 0.7 }, wing: 0.4, look: [-0.2, 0.25] });
      const pm = d.palm('R');
      S('mia', pm.p, PI, { t: t + 1, sit: true, face: 'scared', calm: true });
      if (!LOG.p2) { LOG.p2 = 1; console.warn('PALM R', pm.p.toArray().map(x => x.toFixed(2)).join(' ')); } } },
    3: { look: 'mnight', P: [1.5, 5, 19], L: [1.5, 4.6, -2], fn: t => {
      show(D().dad, v3(-5, 0, -2), PI / 2, { t, wing: 0.0 });
      show(D().dan, v3(5, 0, -2), PI / 2, { t, wing: 0.0, brows: 1 });
      S('dan', v3(9.0, 0, -2), PI / 2, { t, calm: true }); } },
    4: { look: 'mdawn', P: [1.5, 45.5, 9], L: [0.5, 43.2, -3], fn: t => {
      const d = show(D().dan, v3(0, 42, -3), PI / 2, { t, fly: 1, wing: 1, flap: t * 5, brows: 0 });
      const b = d.back(); S('mia', b.p, PI / 2, { t: t + 1, ride: 1, face: 'happy', calm: true }); CH.mia.g.position.copy(b.p);
      show(D().dad, v3(-12, 46, -16), PI / 2, { t, fly: 1, wing: 1, flap: t * 4 + 1 }); } },
    // ---- (b) the mountain over the town at night
    5: { look: 'mnight', P: [2.4, 1.6, 22], L: [0, 30, -120], fn: t => { S('dan', v3(1.0, 0, 18.5), PI * 0.0 + 0.2, { t, face: 'worried', calm: true }); } },
    6: { look: 'mnight', P: [44, 26, 30], L: [-8, 6, -30], fn: t => {} },
    7: { look: 'mpath', P: [3.0, 1.8, -50.0], L: [8.0, 2.0, -61], fn: t => { S('dan', v3(4.9, 0, -54.4), PI + 0.5, { t, face: 'worried', calm: true }); } },
    // ---- (c) the lava
    8: { look: 'mcrater', P: null, L: [0, 135, -240], fn: t => {
      show(D().dad, M().DragonPool.clone().add(v3(0, -1.5, -1)), 0.55, { t, dip: 0.35, gulps: { rate: 0.9 }, wing: 0.25 });
      S('dan', M().Rim.clone(), 0.55 + PI, { t, face: 'shock', calm: true }); } },
    9: { look: 'mcrater', P: null, L: [-3, 131, -244], fn: t => {} },
    10: { look: 'mnight', P: [3.4, 1.6, 19.0], L: [0, 1.0, 28], fn: t => { SET.lavaRiver.set(1.0); S('mom', v3(0.6, 0, 28.8), 0, { t, face: 'shock', calm: true }); } },
    11: { look: 'mnight', P: [30, 30, -40], L: [0, 25, -110], fn: t => { SET.lavaRiver.set(0.62); } },
    // the burned half: charred houses + the melted swing set (from the street, looking west)
    14: { look: 'mnight', P: [-4.6, 1.7, -7.2], L: [-13, 1.5, -14.5], fn: t => { S('dan', v3(-6.2, 0, -6.4), 2.0, { t, face: 'sad', calm: true }); } },
    // head close-ups (style + the planted details): 12 Dad (no eyebrows, flour, gulp bulge), 13 Daniel (glasses rings, brows, spicy)
    12: { look: 'mnight', P: [3.4, 11.4, -13.0], L: [0, 10.6, -19.4], fn: t => { show(D().dad, v3(0, 0, -20), 0.0, { t, gulp: 0.35, look: [0.1, 0.1] }); } },
    13: { look: 'mnight', P: [1.7, 4.9, -16.3], L: [0, 4.5, -19.4], fn: t => { show(D().dan, v3(0, 0, -20), 0.0, { t, spicy: 0.8, gulp: 0.5, brows: 1 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v.L ? v3(...v.L) : M().Rim.clone(); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P || [0, 0, 0], L: v.L || [0, 0, 0], drift: 0 }];
  }
  // crater lenses from the rim
  { const a = SET.onRim(0.95, 24).add(v3(0, 10, 0)); T.SUB[8] = [{ tag: 'd', P: a.toArray(), L: views[8].L, drift: 0 }];
    const b = SET.onRim(0.2, 19.5).add(v3(0, 2.2, 0)); T.SUB[9] = [{ tag: 'd', P: b.toArray(), L: views[9].L, drift: 0 }]; }
}

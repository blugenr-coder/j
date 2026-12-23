// s13 auto review 2 (cast / faces / blinks): every crowd avatar's head front-on and lit, so a face that cannot read (hair over
// the eyes, kid glasses, a hat through a guard's helmet) is caught; plus wax and the face lens limit.
// Run: TEST=rev13faces STILLS=<dir> SHOTS=<views> FRAC=0.5 node src/render.js stills 540 960   (views must be < 43: one per line)
//   0-3   wax, ear to the lens: Mia, Daniel, a kid, Mia 3/4         4-9   Daniel / Mia / a kid at 3.6 m (head ~9 %): wide, blink,
//   10-13 Daniel + Mia close: blink, wide, half, blink_smile               water, wide_tear, awake, cry_closed
//   14-26 kids k0..k49, 4 per view, face 'blink'      27-38 grown-ups s0..s47, 'blink'      39-40 guards g0..g7, 'sus'
export default function (E, T) {
  const Q = new URLSearchParams(location.search).get('rface') || 'blink';
  const { THREE, v3, PI, look, cam, SET, world } = E;
  const O = v3(170, 0, 170);
  { const g = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshStandardMaterial({ color: 0x56683e, roughness: 0.9 })); g.rotation.x = -PI / 2; g.position.copy(O).add(v3(0, 0.001, 0)); world.add(g); }
  const pt = new THREE.PointLight(0xffd0a0, 0, 30, 1.2); world.add(pt);
  const at = (x, y, z) => O.clone().add(v3(x, y, z));
  const ST = (id, p, ry, t, o = {}) => { const ch = E.S(id, p, ry, { t, calm: true, nostance: true, ...o }); ch.P.Head.quaternion.identity(); return ch; };
  const KD = Array.from({ length: 50 }, (_, k) => 'k' + k), AD = Array.from({ length: 48 }, (_, k) => 's' + k), GD = Array.from({ length: 8 }, (_, k) => 'g' + k);
  // a grid: 4 columns x n rows, rows stepped back and up so every head shows
  const grid = (ids, t, face) => ids.forEach((id, j) => ST(id, at(-1.9 + j * 1.27, 0, 0), PI, t, { face }));
  const views = {};
  const ch4 = a => Array.from({ length: Math.ceil(a.length / 4) }, (_, k) => a.slice(k * 4, k * 4 + 4));
  const kidsets = ch4(KD), adsets = ch4(AD);   // 13 + 12 views
  // a camera per group: a row of 4 heads at 1.6 spacing, rows behind -> a high look down the rows
  kidsets.forEach((ids, k) => { views[14 + k] = { face: Q, ids, y: 1.55 }; });
  adsets.forEach((ids, k) => { views[27 + k] = { face: Q, ids, y: 2.25 }; });
  views[39] = { face: 'sus', ids: GD.slice(0, 4), y: 2.35 }; views[40] = { face: 'sus', ids: GD.slice(4), y: 2.35 };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = at(0, v.y, 0); look('bnight', f); grid(v.ids, t, v.face);
      pt.position.copy(at(0, 4, 6)); pt.intensity = 30; E.CUR.fill = 0.8; E.warm.position.copy(f).add(v3(0, 2.5, 6)); E.warm.intensity = 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: at(0, v.y + 0.25, 5.2).toArray(), L: at(0, v.y - 0.05, 0).toArray(), drift: 0 }];
  }
  // 10: Daniel + Mia close, blink ; 11: wide ; 12: half
  ['blink', 'wide', 'half', 'blink_smile'].forEach((f, k) => {
    T.SHOTS[10 + k] = (u, t) => { const fp = at(0, 2.0, 0); look('bnight', fp); ST('dan', at(-0.55, 0, 0), PI, t, { face: f }); ST('mia', at(0.6, 0, -0.1), PI, t, { face: f });
      pt.position.copy(at(0, 3, 3)); pt.intensity = 12; E.CUR.fill = 0.6; E.warm.position.copy(fp).add(v3(1, 2, 3)); E.warm.intensity = 2; cam(); };
    T.SUB[10 + k] = [{ tag: 'd', P: at(0, 2.15, 2.6).toArray(), L: at(0, 2.0, 0).toArray(), drift: 0 }];
  });
  // 0-3: wax check, ear to the lens (Mia, Daniel, a kid, Mia 3/4)
  [['mia', -PI / 2, 2.25], ['dan', -PI / 2, 1.95], ['k5', -PI / 2, 1.6], ['mia', -PI / 2 - 0.6, 2.25]].forEach(([id, ry, y], k) => {
    T.SHOTS[k] = (u, t) => { const fp = at(0, y, 0); look('bnight', fp); ST(id, at(0, 0, 0), ry, t, { face: 'wide' });
      pt.position.copy(at(0.5, y + 1, 2.5)); pt.intensity = 12; E.CUR.fill = 0.7; E.warm.position.copy(fp).add(v3(1, 2, 3)); E.warm.intensity = 2; cam(); };
    T.SUB[k] = [{ tag: 'd', P: at(0, y + 0.1, 1.6).toArray(), L: at(0, y - 0.1, 0).toArray(), drift: 0 }];
  });
  // 4-9: the face lens rule's FAR limit (head ~9 % of the frame height, 3.6 m): Daniel, Mia, a kid; one face each
  ['wide', 'blink', 'water', 'wide_tear', 'awake', 'cry_closed'].forEach((f, k) => {
    T.SHOTS[4 + k] = (u, t) => { const fp = at(0, 1.9, 0); look('bnight', fp); ST('dan', at(-0.9, 0, 0), PI, t, { face: f }); ST('mia', at(0.25, 0, 0), PI, t, { face: f }); ST('k2', at(1.3, 0, 0), PI, t, { face: f });
      pt.position.copy(at(0.5, 3, 2.5)); pt.intensity = 10; E.CUR.fill = 0.6; E.warm.position.copy(fp).add(v3(1, 2, 3)); E.warm.intensity = 2; cam(); };
    T.SUB[4 + k] = [{ tag: 'd', P: at(0, 2.0, 3.6).toArray(), L: at(0, 1.75, 0).toArray(), drift: 0 }];
  });
}

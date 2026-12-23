// s12 BARK CHECK (trees part, docs/MODELS_12.md "bark"): fixed lenses on the giant trunks / roots / branches at close (~2 u),
// medium (~12 u) and wide (~60 u) distance, by moonlight (tnight), lantern light (home deck, village trunk lamps), day, storm,
// from above and from the village. Lines 0-13 (FRAC 0.5):
//   TEST=bark12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12,13 FRAC=0.5 node src/render.js stills 540 960
// 0 close T0 night (deck band)  1 close T1 village lamp  2 close T0 day  3 medium T0 night from a deck  4 medium T1 village foot
// 5 medium T1 roots / buttress  6 wide town from above (trunks into the fog)  7 wide village (trunks into the ceiling)
// 8 close walk branch night  9 medium storm branch storm  10 close T1 roots village  11 medium T2 school day
// 12 wide fog sea low  13 medium crown limbs night  14 knot eye T0  15 burl T1 village
export default function (E, T) {
  const { v3, look, cam, SET, S } = E; const M = SET.MAP;
  const V = [];
  const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  const at = (Tr, a, d, y) => v3(Tr.x + Math.sin(a) * (Tr.r + d), y, Tr.z + Math.cos(a) * (Tr.r + d));
  const t0 = () => SET.T.T0, t1 = () => SET.T.T1, t2 = () => SET.T.T2;
  const aC = () => Math.atan2(M.Catch.x - t1().x, M.Catch.z - t1().z);
  add('tnight', () => at(t0(), 2.55, 2.0, 64.2), () => at(t0(), 2.3, 0, 63.6));
  add('below', () => at(t1(), aC() + 0.45, 2.2, 6.2), () => at(t1(), aC() + 0.2, 0, 7.4));
  add('tday', () => at(t0(), 2.55, 2.0, 64.2), () => at(t0(), 2.3, 0, 63.6));
  add('tnight', () => at(t0(), 3.0, 12, 64), () => at(t0(), 2.6, 0, 66));
  add('below', () => at(t1(), aC() + 0.3, 12, 4.5), () => at(t1(), aC() + 0.1, 0, 9));
  add('below', () => at(t1(), aC() - 0.9, 10, 2.2), () => at(t1(), aC() - 0.6, 0, 3.5));
  add('tnight', () => v3(40, 92, 70), () => v3(-10, 40, -5));
  add('below', () => M.Catch.clone().add(v3(30, 3, 45)), () => M.Catch.clone().add(v3(-8, 14, -10)));
  add('tnight', () => SET.walkBranch.at(0.42).add(v3(1.2, 0.6, 1.8)), () => SET.walkBranch.at(0.3).add(v3(0, -0.5, 0)));
  add('tstorm', () => M.Storm.clone().add(v3(9, 3, 8)), () => M.Storm.clone().add(v3(-2, 0, -4)), t => { SET.wind(1, {}); });
  add('below', () => at(t1(), aC() - 0.55, 3.0, 2.6), () => at(t1(), aC() - 0.75, 1.5, 1.2));
  add('tday', () => at(t2(), 3.6, 13, 73), () => at(t2(), 3.3, 0, 72));
  add('tnight', () => v3(-20, 44, 110), () => v3(-30, 30, 20));
  add('tnight', () => v3(14, 126, 22), () => v3(0, 122, 0));
  // 14 a knot eye on T0 (deck band), 15 a burl on T1 (village foot)
  const kn = (Tr, burl) => (Tr.knots || []).find(K => K.burl === burl && (burl || (K.y > 40 && K.y < 75))) || { a: 0, y: 50, s: 1 };
  add('tnight', () => { const K = kn(t0(), false); return at(t0(), K.a + 0.25, 3.0, K.y + 0.6); }, () => { const K = kn(t0(), false); return at(t0(), K.a, 0, K.y); });
  add('below', () => { const K = kn(t1(), true); return at(t1(), K.a + 0.3, 4.5, K.y + 1.0); }, () => { const K = kn(t1(), true); return at(t1(), K.a, 0, K.y); });
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}

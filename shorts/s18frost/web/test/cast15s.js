// s15 cast survey (cast part, scratch): the extras in rows of 7, to pick Grandpa's base and check the variety.
export default function (E, T) {
  const { v3, PI, look, cam, S, CH } = E;
  const ids = Object.keys(CH).filter(id => /^(v\d+|t[1-6])$/.test(id));
  for (let r = 0; r < 7; r++) {
    const row = ids.slice(r * 7, r * 7 + 7);
    T.SHOTS[r] = (u, t) => { look('rday', v3(0, 1.2, 20));
      row.forEach((id, k) => S(id, v3(-4.8 + k * 1.6, 0, 20), PI, { t: t + k, face: 'normal', calm: true }));
      if (!window['L' + r]) { window['L' + r] = 1; console.warn('ROW', r, row.map(id => id + '=' + CH[id].o.av).join(' ')); }
      cam(); };
    T.SUB[r] = [{ tag: 'd', P: [0, 1.6, 28.5], L: [0, 1.2, 20], drift: 0 }];
  }
}

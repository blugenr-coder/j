// s13 sets part: interior candidates (not story): gd_upstairs Dan / Mia rooms, cw_kitchen_room, by night (bhome) and day
export default function (E, T) {
  const { THREE, v3, look, cam } = E;
  const up = E.place('gd_upstairs', v3(500, 0, 0), 0, 1), ki = E.place('cw_kitchen_room', v3(600, 0, 0), 0, 1);
  const V = [
    ['bhome', [500 - 1.2, 2.6, 4.8], [500 - 6, 1.4, -2]], ['bhome', [500 - 9.5, 2.6, 4.5], [500 - 3, 1.2, -3]], ['bday', [500 - 1.2, 2.6, -4.8], [500 - 8, 1.4, 2]],
    ['bhome', [500 + 17.5, 2.6, 4.8], [500 + 23, 1.4, -2]], ['bhome', [500 + 26, 2.6, 4.5], [500 + 19, 1.2, -3]], ['bday', [500 + 17.5, 2.6, -4.8], [500 + 24, 1.4, 2]],
    ['bday', [600 + 8, 3, 8], [600 - 2, 1.4, -4]], ['bday', [600 - 8, 3, 8], [600 + 3, 1.4, -6]], ['bday', [600 - 8, 3, -6], [600 + 5, 1.4, 6]], ['bday', [600 + 8, 3, -8], [600 - 4, 1.4, 4]],
  ];
  V.forEach(([lk, P, L], i) => { T.SHOTS[i] = () => { look(lk, v3(...L)); E.CUR.fill = 0.8; cam(); }; T.SUB[i] = [{ P, L, drift: 0 }]; });
}

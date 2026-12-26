// act1 author's scratch lens (TEST=a1x_top): top-down views for staging (line 10 = bakery / stall, line 3 = the burned half)
export default function (E, T) { const { look } = E;
  T.SUB[10] = [{ tag: 'top', P: [6.5, 22, 19.5], L: [6.5, 0, 19.45], drift: 0, rollOK: true }];
  T.SHOTS[10] = () => { look('mday', E.v3(6, 0, 19)); };
  T.SUB[3] = [{ tag: 'top', P: [-8, 30, -14], L: [-8, 0, -14.05], drift: 0, rollOK: true }];
  T.SHOTS[3] = () => { look('mday', E.v3(-8, 0, -14)); };
  T.SUB[14] = [{ tag: 'top', P: [6, 16, -56], L: [6, 0, -56.05], drift: 0, rollOK: true }];
  T.SHOTS[14] = () => { look('mday', E.v3(6, 0, -56)); };
}

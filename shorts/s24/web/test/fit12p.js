// s12 FIT CHECK, point lenses (fit part, docs/MODELS_12.md 11): fixed close lenses read from build/fit12_pts.json, one per
// line 0.., so the same list renders before / after on two snapshots:  [{ "lk": "tday", "P": [x, y, z], "L": [x, y, z],
// "fx": "house:1.2" | "bridge:homeShop:0.5" | "branch:crack:0.3" | "homeFall:0" (optional rig call) }, ...]
//   TEST=fit12p STILLS=<dir> SHOTS=0,1,.. FRAC=0.5 node src/render.js stills 540 960
const pts = await (await fetch('/build/fit12_pts.json?' + Date.now())).json();
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  if (E.SFXCAPS) E.SFXCAPS.push({ s: -1e9, e: 1e9, txt: '' });   // no word captions over the joints
  pts.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v3(...v.P), L = v3(...v.L); look(v.lk || 'tday', L);
      if (v.fx) { const [k, a, b] = v.fx.split(':');
        if (k === 'house' && SET.fx) SET.fx.house(+a); else if (k === 'bridge' && SET.fx) SET.fx.bridge(a, +b);
        else if (k === 'branch' && SET.fx) SET.fx.branch(a === 'crack2' ? SET.crackBranch2 : SET.crackBranch, +b); else if (k === 'homeFall') SET.homeFall(+a); }
      cam(P, P, L, L, u); }; });
}

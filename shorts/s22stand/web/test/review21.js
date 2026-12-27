// s21 REVIEW test (model review 1: world + kings + poles + meter). street21 + kings21 + world21, one generic shot whose lens /
// look / story time / swaps come from window.R21V (set by the driver between grabs). Driver: scratchpad s21push/review/drive.js
import { street21 } from '../story/m21/street21.js';
import { kings21 } from '../story/m21/kings21.js';
import { world21 } from '../story/m21/world21.js';
export default function (E, T) {
  const { THREE, v3, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !/Main21/.test(c.name) && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  for (const ch of Object.values(CH)) if (ch.g) ch.g.visible = false;
  street21(E, {});
  const K21 = kings21(E);
  world21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const mn = SET.mn;
  E.CAM.drift = 0;
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  window.R21V = { look: 'fdusk', P: [0, 28, 105], L: [0, 44, 0], fov: 85, wide: 150 };
  window.R21info = () => { const out = { meter: SET.K21.meter }; const S0 = SET.MAP.Main;
    for (const t of [21, 60, 71.5, 82]) { SET.leaners21(t, { fx: false }); const pc = SET.poleClear21(); out['clear' + t] = [pc.best, pc.pair, pc.house, pc.hpair]; }
    SET.leaners21(21, { fx: false });
    out.poles = SET.poles21.map(p => ({ key: p.key, on: p.on, B: p.B && p.B.toArray().map(x => +x.toFixed(1)), C: p.C && p.C.toArray().map(x => +x.toFixed(1)) }));
    return out; };
  const RUN = {
    bakeryFlat: () => SET.bakery21 && SET.bakery21('flat'),
    chimney: t => SET.chimney21 && SET.chimney21(t),
    flag: k => SET.flagpole21 && SET.flagpole21(k),
    sun: k => SET.sun21 && SET.sun21(k),
    night: k => SET.night21 && SET.night21(k),
    hail: k => { SET.hail21 && SET.hail21(k); SET.wet21 && SET.wet21(k); },
    bonk: ts => SET.bonk21 && SET.bonk21(ts),
    kitchen: o => SET.kitchen21 && SET.kitchen21(o),
  };
  const shot = (u, lt) => { const V = window.R21V;
    look(V.look, mn(...V.L));
    if (SET.sky21) SET.sky21({ zen: V.look === 'fnight' ? 0x141c34 : (V.look === 'fsun' ? 0x4f7fc8 : 0x3c3f86), haze: V.haze ?? (V.look === 'fdusk' || V.look === 'fstorm' ? 1 : 0) });
    SET.leaners21(E.T, V.o || {});
    for (const [k, a] of Object.entries(V.run || {})) if (RUN[k]) RUN[k](a);
    shadowWide(V.wide || 60);
    const P = mn(...V.P), L = mn(...V.L);
    cam(P, P, L, L, 0, V.fov || 85);
    E.camera.position.copy(P); E.camera.up.set(0, 1, 0); E.camera.lookAt(L); E.camera.fov = V.fov || 85; E.camera.updateProjectionMatrix(); };
  for (let i = 0; i < E.TIMING.timing.length; i++) { T.SHOTS[i] = shot; delete T.SUB[i]; }
}

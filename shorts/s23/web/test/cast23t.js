// s23 CAST PROOF (cast part) v0: lineup on Bakery Street (town23). Run:
//   TEST=cast23t STILLS=<dir> SHOTS=0 FRAC=0.5 node src/render.js stills 540 960
import { town23, LAYOUT23 } from '../story/m23/town23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T23 = town23(E); const PAR = T23.PAR, WORM = T23.WORM, tn = SET.tn, L = LAYOUT23, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('C23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const resetSet = () => { for (const h of T23.home0 || []) { h.o.position.copy(h.p); h.o.quaternion.copy(h.q); h.o.visible = h.v; } for (const z of L.covers) SET.cover23(z, 0); SET.net23({ visible: false }); PAR.reset(); WORM.reset(); PAR.root && (PAR.root.visible = false); };
  const Y0 = tn(0, 0.02, 0).y;
  const st = (id, p, ry, t, face, o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id); return CH[id]; };
  const LINE = ['dan', 'mia', 'mom', 'gpa', 'baker', 'pike', 'zoe', 'dad', 'v3', 'k2'];
  const Z = 72.8, at = (x, dz = 0) => tn(x, 0.02, Z + dz);
  const cv = (x, y, d, ly = 1.3) => ({ P: () => tn(x, y, Z - d), L: () => tn(x, ly, Z) });   // the lens SOUTH (-z) of the row: ry 0 faces it
  const R = {}; const rep = (k, v) => { R[k] = v; };
  const F = (x, y, d, ly, fov = 50) => ({ fov, P: () => tn(x, y, Z - d), L: () => tn(x, ly, Z) });   // front: the lens at -z, ry 0 faces it
  const B = (x, y, d, ly, fov = 50) => ({ fov, P: () => tn(x, y, Z + d), L: () => tn(x, ly, Z) });   // back
  const two = (a, b, t, face, ry = 0) => { st(a, at(-1.05), ry, t, face); st(b, at(1.05), ry, t + 0.4, face); };
  const views = {
    // ---- lineup (screen right = -x)
    0: { look: 'fday', wide: 12, ...F(0, 1.5, 6.6, 1.05), run(t) { two('dan', 'mia', t, 'friendly'); SET.carry23('mia', 'ArmL', 'bunny'); } },
    1: { look: 'fday', wide: 12, ...F(0, 1.8, 7.6, 1.3), run(t) { two('zoe', 'pike', t, 'normal'); SET.carry23('pike', 'ArmR', 'briefcase'); } },
    2: { look: 'fday', wide: 12, ...F(0, 1.7, 7.2, 1.25), run(t) { two('mom', 'gpa', t, 'friendly'); SET.carry23('mom', 'ArmR', 'breadbag'); SET.stickAt('gpa', at(0.75).add(v3(0.45, 0, -0.45)).setY(Y0)); } },
    3: { look: 'fdusk', wide: 12, ...F(0, 1.7, 7.2, 1.25), run(t) { two('baker', 'dad', t, 'happy'); } },
    4: { look: 'fday', wide: 12, ...B(0, 1.6, 6.8, 1.15), run(t) { two('dan', 'zoe', t, 'normal', PI); SET.pocketShoe23(true); } },
    5: { look: 'fday', wide: 12, ...B(0, 1.8, 7.6, 1.35), run(t) { two('pike', 'gpa', t, 'normal', PI); SET.carry23('pike', 'ArmR', 'briefcase'); } },
    6: { look: 'fdusk', wide: 12, ...F(0, 1.0, 3.2, 0.7, 40), run(t) { st('mia', at(0), 0.3, t, 'grin'); SET.miaShoe23(1); SET.carry23('mia', 'ArmL', 'bunny'); } },
    // ---- poses
    7: { look: 'fday', wide: 14, ...F(0, 1.6, 8.4, 1.1), run(t) { SET.robotWalk23('k2', at(-1.8, 1.2), 0, t); SET.robotWalk23('mia', at(1.8, 1.2), 0, t + 0.2); } },
    8: { look: 'fday', wide: 12, ...F(0, 1.7, 5.4, 1.3), run(t) { rep('tank', SET.turn23('gpa', at(0), 0, PI * 0.5, t, 0.2, { stiff: true, dur: 2.0 }).k); } },
    9: { look: 'fday', wide: 12, fov: 50, P: () => tn(-2.9, 1.5, Z - 2.4), L: () => tn(0.1, 1.15, Z - 0.2), run(t) { SET.twitch23('mia', at(0.4), -0.3, t, [0.4, 1.3]); rep('steady', SET.steady23('dan', 'mia', t, { side: -1 }).gap); SET.carry23('mia', 'ArmL', 'bunny'); } },
    10: { look: 'fday', wide: 12, ...F(0, 1.8, 6.2, 1.4), run(t) { SET.fingerUp23('gpa', at(0), 0, t); } },
    11: { look: 'fday', wide: 14, ...B(1.0, 2.0, 6.4, 1.4), run(t) { rep('pike', f3(SET.pikeTurn23('pike', at(0), PI, Math.min(1, t / 0.8), t).front)); } },
    12: { look: 'fday', wide: 14, ...F(0, 2.6, 6.4, 2.4), run(t) {
        SET.held23('mia', at(0).add(v3(0, 4.0, 0)), 0, t, { arms: 'reach', kick: 0.3 });
        const L = SET.partBox('mia', 'LegR'); let X = null; for (let i = 0; i < 3; i++) for (const sg of [-1, 1]) { const q = L.c.clone().addScaledVector(L.ax[i], sg * L.h[i]); if (!X || q.y < X.y) X = q; }
        X.lerp(L.c, 0.15); SET.hangFrom23('dan', X, t, { arms: 'both', ry: 0 }); SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegR', 'LegL'], tol: 0.2 }); } },
    13: { look: 'fday', wide: 12, ...F(0, 1.6, 5.4, 1.05), run(t) { SET.land23('mia', at(0.8), 0, t, 0.3); SET.miaShoe23(1);
        const r = SET.pointSelf23('dan', at(-0.8), 0, t); rep('me', { tip: r.tipFront, hand: r.hand }); SET.pocketShoe23(true); } },
    14: { look: 'fday', wide: 12, ...F(0, 1.5, 6.4, 1.05), run(t) { SET.kneeKnock23('dan', at(1.1), 0, t); SET.stumbleBack23('zoe', at(-1.1, -0.6), 0, t, 0.3); } },
    15: { look: 'fday', wide: 12, ...F(0, 1.8, 7.4, 1.5), run(t) { SET.cheer23('gpa', at(1.15), 0, t); SET.wave23('baker', at(-1.15), 0, t); } },
    16: { look: 'fday', wide: 12, ...F(0, 2.6, 6.4, 0.25), run(t) { SET.lieProne23('dan', at(1.0, 0.6), v3(0, 1, 0), v3(0, 0, -1), t); SET.lieProne23('zoe', at(-1.1, 0.6), v3(0, 1, 0), v3(0, 0, -1), t, { chin: 0.3 }); } },
    17: { look: 'fday', wide: 12, ...F(0, 1.6, 5.4, 1.1), run(t) { const A = at(0.5, -0.4).add(v3(0, 1.15, 0)), Bp = at(-0.5, -0.4).add(v3(0, 1.15, 0)); rep('net', (({ errL, errR, back }) => ({ errL, errR, back }))(SET.liftNet23('dan', A, Bp, t, { dir: v3(0, 0, -1) }))); } },
    18: { look: 'fday', wide: 12, ...F(0.7, 1.7, 6.6, 1.3), run(t) { SET.broom23('v3', at(0.9), 0, t); SET.ripNet23('gpa', at(-0.9), 0, Math.min(1, t / 1.2), t); } },
    19: { look: 'fday', wide: 12, ...F(0, 1.9, 6.6, 1.6), run(t) { SET.jumpUp23('mia', at(0.8), 0, t, Math.max(0, t - 0.3)); SET.holdUp23('baker', at(-0.8), 0, t); } },
    20: { look: 'fday', wide: 12, ...F(0, 1.3, 5.0, 0.6), run(t) {
        st('mom', at(1.3), 0.2, t, 'friendly'); SET.carry23('mom', 'ArmR', 'breadbag'); SET.pack23(false); st('zoe', at(-1.4), -0.2, t, 'normal');
        SET.propAt23('pack', at(-0.4, 0.3), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, 0)), { rest: true });
        SET.drop23('briefcase', at(0.2, -0.3).add(v3(0, 1.2, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, 0)), t, 0.1, { spin: 2.5, tumble: 2 });
        SET.drop23('shoe', at(0.6, -1.0).add(v3(0, 1.0, 0)), new THREE.Quaternion(), t, 0.2, { tumble: 4 }); } },
  };
  const rp = () => once('rep' + Object.keys(R).join(','), R);
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'c23_' + i, P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => { resetSet(); hideAll();
      try { v.run(tt); rp(); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); if (SET.frame23) SET.frame23(v.look); cam(); };
    T.SUB[i] = [SB];
  }
}

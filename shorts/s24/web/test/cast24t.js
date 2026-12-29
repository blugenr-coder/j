// s24 CAST PROOF (cast part): the cast lineup + the pose sheets on the real #24 set (m24/town24: the plaza in front of the bank,
// Main Street on its 12 m grade, the library nook, the door, the awning, the alley boxes, the ledge). Run:
//   TEST=cast24t STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   TEST=cast24t LINES=3-20 STEP=0.0333 node src/qa22.js            (every view = one line of the stub timing)
// Views: see the table below (each one prints 'C24 <key> ...' measurements with console.warn).
import { town24, LAYOUT24, gh24 } from '../story/m24/town24.js';
import { ram24 } from '../story/m24/ram24.js';
import { views24 } from './cast24v.js';
const TM = await (await fetch(new URL('../../build/timing.json', import.meta.url))).json();   // read only: the line starts (local pose clocks)
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T24 = town24(E), RAM = ram24(E), tn = SET.tn, L = LAYOUT24, LOG = {};
  SET.RAM24 = RAM;
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('C24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const resetSet = () => { SET.door24({}); SET.awning24(0); SET.gate24(0); SET.townSign24(0); if (T24.truck) T24.truck.crush(1); RAM.reset(); };
  const Y0 = tn(0, 0, 0).y, gyP = () => Y0;                                   // the plaza (flat, y 0)
  const st = (id, p, ry, t, face, o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, o.gy || gyP); return CH[id]; };
  const R = {}; const rep = (k, v) => { R[k] = v; };
  const rp = () => once('rep' + Object.keys(R).join(','), R);
  const C = { THREE, v3, PI, SET, CH, tn, L, T24, RAM, gh24, once, f3, R, rep, st, gyP };
  const SBS = {};
  const install = views => { for (const [i, v] of Object.entries(views)) {
    const SB = SBS[i] || (SBS[i] = { tag: 'c24_' + i, P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov }); SB.fov = v.fov;
    T.SHOTS[i] = (u, tt) => { resetSet(); hideAll();
      try { v.run.call(v, tt); rp(); } catch (e) { once('ERR' + i + ':' + String(e.message), String(e.stack).slice(0, 700)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); if (SET.frame24) SET.frame24(v.look); cam(); };
    T.SUB[i] = [SB]; } };
  install(views24(C));
  window.__C24 = { C, install, reload: async n => { const m = await import(`./cast24v.js?v=${n}`); const c = await import(`../story/cast24.js?v=${n}`); c.installPoses24(E, SET.K24.U); for (const k of Object.keys(R)) delete R[k]; for (const k of Object.keys(LOG)) delete LOG[k]; install(m.views24(C)); return Object.keys(T.SHOTS).length; } };
}

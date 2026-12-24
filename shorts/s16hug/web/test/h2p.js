// glitch-hunt lens probes for act2 (TEST=h2p, preview only; owner: hunt2): window list from ./h2p_list.js = [[line, tag, T, P, L], ...];
// probe j is drawn on engine line j's slot with act2's own staging of `line` at story time T (P / L null: the act's own sub-shot lens
// for that tag). The sound dry run skips all staging (fast boot). Never used by final renders.
import P from './h2p_list.js';
let RENDER = false;
if (!window.__rfH2) { window.__rfH2 = 1; let rf = null;
  Object.defineProperty(window, 'renderFrame', { configurable: true, set(f) { rf = f; }, get() { return rf && (t => { RENDER = true; try { return rf(t); } finally { RENDER = false; } }); } }); }
export default function (E, T_) {
  const A = window.A2, TM = E.TIMING.timing;
  for (let i = 0; i < T_.SHOTS.length; i++) { const f = T_.SHOTS[i]; if (!f) continue; T_.SHOTS[i] = (...a) => { if (RENDER) return f(...a); }; }
  P(E, A).forEach(([line, tag, Tt, Pp, Lk, extra], j) => {
    let s = (A.sub[line] || []).find(o => o.tag === tag) || {};
    T_.SUB[j] = [{ tag, P: Pp || s.P, L: Lk || s.L, drift: 0, ...(extra || {}) }];
    T_.SHOTS[j] = () => { if (!RENDER) return; E.CUR.fill = 0.7; E.CUR.tag = tag; A.SH[line](tag, Tt - TM[line].start, Tt); }; });
}

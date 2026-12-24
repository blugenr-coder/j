// act3 lens probes (TEST=a3p): window.A3P (or the file A3P list) = [[line, tag, T, P[3], L[3]], ...]; view j is drawn on engine
// line j's slot with act3's own staging of `line` at story time T, the lens fixed at P looking at L (no drift). Owner: act3.
import P from './a3p_list.js';
export default function (E, T_) {
  const A = E.ACT3, TM = E.TIMING.timing; window.E3 = E;
  P(E).forEach(([line, tag, Tt, Pp, Lk, O], j) => {
    T_.SUB[j] = [{ tag, P: Pp, L: Lk, drift: 0 }];
    T_.SHOTS[j] = () => { if (!window.__R16) return; E.CUR.fill = 0.7; E.CUR.tag = tag; window.A3O = O || {}; A.SH[line](tag, Tt - TM[line].start, Tt); window.A3O = {}; }; });
}

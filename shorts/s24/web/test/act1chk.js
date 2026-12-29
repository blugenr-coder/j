// act1 check (TEST=act1chk): re-applies act1.js over lines 0-14 (while act2's setup stub still claims 13-14). Scratch tool of the
// act1 author; renders exactly what act1.js says.
import act1 from '../story/act1.js';
export default function (E, T) { window.E14 = E; const a = act1(E); for (const [k, f] of Object.entries(a.shots)) T.SHOTS[+k] = f; for (const [k, l] of Object.entries(a.sub)) T.SUB[+k] = l; }

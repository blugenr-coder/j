// act2 check harness (TEST=a2_14): installs act2.js's shots + sub-shots for lines 15-28 over whatever act1 / act3 currently
// define (their stubs overlap 27-28 while they are being written), so act2 can be judged on stills / clips on its own.
import act2 from '../story/act2.js';
export default function (E, T) { window.A2E = E; const a = act2(E); for (const [k, f] of Object.entries(a.shots)) T.SHOTS[+k] = f; for (const [k, l] of Object.entries(a.sub)) T.SUB[+k] = l; }

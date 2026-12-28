// act1 author's check hook (TEST=act1_t): re-installs act1's lines 0-13 over whatever a later act's stub claims (the act2 stub
// still says lines [13, 29], which overrides line 13 until act2 is written). Not used by the real render.
import act1 from '../story/act1.js';
export default function (E, T) { const a = act1(E); for (const [i, f] of Object.entries(a.shots)) { T.SHOTS[i] = f; T.SUB[i] = a.sub[i]; } }

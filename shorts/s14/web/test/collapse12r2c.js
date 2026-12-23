// clips variant of collapse12r2.js (segment k of 8 s = CLIP[k]): TEST=collapse12r2c T0=<8k> T1=<8k+8> OUT=.. node src/render_range.js video 360 640 24
import run from './collapse12r2.js';
export default function (E, T) { run(E, T, true); }

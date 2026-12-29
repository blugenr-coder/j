// s15 cloud part: cloud15t's lenses in REAL TIME (t = view time + the line's local seconds), for clips:
//   TEST=cloud15c T0=0 T1=16 OUT=<scratch>/c node src/render_range.js video 360 640 24
import f from './cloud15t.js';
export default (E, T) => f(E, T, { rt: true });

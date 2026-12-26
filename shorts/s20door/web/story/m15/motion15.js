// s15 "Never Stop Running" - THE MOTION MODEL (web/story/m15/motion15.js). DESIGN part (docs/STAGING.md "Motion model").
// Pure math, no THREE: everything that moves in the film is a pure function of story time t (seconds) and the voice timing
// (build/timing.json, E.TIMING): key times are read off WORDS, never typed as seconds, so a re-timed voice moves them too.
//
//   THE ROAD     a centre line over rolling green hills, param u (u ~ -z: the town travels toward -Z, the cloud is behind it
//                toward +Z), X(u) gentle S-curves, hR(u) the height profile (rolling bumps, the valley floor, THE STEEPEST HILL,
//                the crest meadow). s = arc length along the road (s = 0 at u = 0). ROAD.at(s) -> point / tangent / right / slope.
//   THE TOWN     sTown(t) = the arc position of the FIRST HOUSE (A1, Dad's) centre. Fast running (5.5 u/s), a spurt on line 3
//                "run faster", slows onto the steepest hill (line 13 -> crawl 1.6 u/s by line 14), STOPS on line 34 ("Dad
//                stopped") and never moves again. Every member (house, pusher, runner) = sTown(t) + its formation offset
//                (FORM) + a small bunching when the town brakes (the houses behind stop a beat later).
//   THE CLOUD    its front sCloud(t) = sTown(t) - GAP: a FIXED gap behind the town while it runs (it is their own dust: it always
//                keeps exactly their pace, uphill too: the planted truth). It stops when they stop; it SINKS from line 36
//                ("Slowly, the cloud sank") to "blue" (sinkK 0 -> 1), red snow falls from "fell" for ~9 s.
export const RW = 17;               // road width (two lanes of houses + runners)
export const GAP = 18;              // cloud front behind the town's tail (FORM.tail)
// ------------------------------------------------------------------------------------------------ the road centre line
const X = u => 20 * Math.sin(u / 95) + 8 * Math.sin(u / 41 + 1.3) - 8 * Math.sin(1.3);
// height profile: control points (u, h), Catmull-Rom between them. 238 = the valley floor (hill foot), 245-312 THE STEEPEST
// HILL (slope up to ~0.36), 312-360 easing, 360-400 the crest meadow (the stop + the ending), the rolling hills before it.
const HP = [[-700, 6], [-500, 2], [-380, 5], [-260, -1], [-160, 3], [-80, 0], [0, 0], [45, 4.5], [95, -0.5], [145, 5.5], [195, 1.0],
  [232, -1.5], [244, -1.2], [262, 4.5], [285, 13], [312, 21.5], [338, 26], [362, 28], [385, 28.6], [420, 28.2], [520, 26], [700, 24], [900, 22]];
export function hR(u) {
  let k = 0; while (k < HP.length - 2 && HP[k + 1][0] < u) k++;
  const p0 = HP[Math.max(0, k - 1)], p1 = HP[k], p2 = HP[k + 1], p3 = HP[Math.min(HP.length - 1, k + 2)];
  const x = Math.max(0, Math.min(1, (u - p1[0]) / (p2[0] - p1[0])));
  // Catmull-Rom with non-uniform spacing tangents (scaled by the segment length): smooth, little overshoot
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * (p2[0] - p1[0]);
  const x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * p1[1] + (x3 - 2 * x2 + x) * m1 + (-2 * x3 + 3 * x2) * p2[1] + (x3 - x2) * m2;
}
// arc-length table (3D length along the centre line), s(u = 0) = 0
const U0 = -700, U1 = 900, DU = 0.25, NU = Math.round((U1 - U0) / DU) + 1;
const SU = new Float64Array(NU);
{ let acc = 0, px = X(U0), py = hR(U0), pz = -U0; SU[0] = 0;
  for (let k = 1; k < NU; k++) { const u = U0 + k * DU, x = X(u), y = hR(u), z = -u; acc += Math.hypot(x - px, y - py, z - pz); SU[k] = acc; px = x; py = y; pz = z; }
  const s0 = SU[Math.round(-U0 / DU)]; for (let k = 0; k < NU; k++) SU[k] -= s0; }
export function sOfU(u) { const f = (u - U0) / DU, k = Math.max(0, Math.min(NU - 2, Math.floor(f))), a = f - k; return SU[k] + (SU[k + 1] - SU[k]) * a; }
export function uOfS(s) { let lo = 0, hi = NU - 1; if (s <= SU[0]) return U0; if (s >= SU[hi]) return U1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SU[m] < s) lo = m; else hi = m; }
  return U0 + (lo + (s - SU[lo]) / (SU[hi] - SU[lo])) * DU; }
// the road frame at arc position s, lateral offset x (+ = the traveller's right), returns plain numbers
export function roadAt(s, x = 0) {
  const u = uOfS(s), e = 0.5, dx = (X(u + e) - X(u - e)) / (2 * e), dy = (hR(u + e) - hR(u - e)) / (2 * e);
  // the travel direction: (dx, dy, -1) normalised (u grows toward -Z)
  const hl = Math.hypot(dx, 1), tx = dx / hl, tz = -1 / hl;            // horizontal unit tangent
  const rx = -tz, rz = tx;                                              // right = tangent x up  -> (-tz, 0, tx)
  const px = X(u) + rx * x, pz = -u + rz * x;
  return { u, s, x: px, z: pz, y: ground(px, pz), yc: hR(u), tx, tz, rx, rz, slope: dy / hl, ry: Math.atan2(tx, tz) };
}
// ------------------------------------------------------------------------------------------------ the land (height field)
const fr = x => x - Math.floor(x);
const hash2 = (i, j) => fr(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b);
  return (hash2(i, j) * (1 - sa) + hash2(i + 1, j) * sa) * (1 - sb) + (hash2(i, j + 1) * (1 - sa) + hash2(i + 1, j + 1) * sa) * sb; }
export function fbm2(x, y, oct = 4) { let a = 0, w = 0.5, f = 1; for (let k = 0; k < oct; k++) { a += w * vnoise(x * f, y * f); w *= 0.5; f *= 2.03; } return a; }
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// lateral distance from the centre line (u ~ -z, one Newton refinement on the curve)
export function lateral(x, z) {
  let u = -z;
  for (let k = 0; k < 3; k++) { const dx = X(u + 0.5) - X(u - 0.5), hl = Math.hypot(dx, 1), tx = dx / hl, tz = -1 / hl;
    u += ((x - X(u)) * tx + (z + u) * tz) / hl; }
  const dx = X(u + 0.5) - X(u - 0.5), hl = Math.hypot(dx, 1), tx = dx / hl, tz = -1 / hl;
  return { u, d: (x - X(u)) * (-tz) + (z + u) * tx };
}
// the ground: the road surface (its own profile, a slight crown) inside the corridor, rolling meadows outside that rise into
// hills away from the road (the road follows the valleys), never a cliff (the blend runs over ~30 u)
export function ground(x, z) {
  const { u, d } = lateral(x, z), ad = Math.abs(d), base = hR(u);
  const crown = -0.012 * d * d * (ad < RW / 2 ? 1 : 0) + (ad >= RW / 2 ? -0.012 * (RW / 2) ** 2 : 0);
  const hills = 9 * fbm2(x / 90 + 3.1, z / 90 - 1.7, 3) - 3.2 + 0.016 * Math.max(0, ad - 20) * (1.2 + 0.8 * Math.sin(u / 60 + (d > 0 ? 1 : 4)))
    + 1.2 * fbm2(x / 17, z / 17, 2) - 0.6;
  const k = sstep(RW / 2 + 1.5, RW / 2 + 34, ad);
  return base + crown + hills * k;
}
// ------------------------------------------------------------------------------------------------ time: the town and the cloud
// key times from the voice timing (word starts; fall back to line fractions)
export function keyTimes(TIMING) {
  const L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  const W = (i, w, n = 0, fb = 0.5) => { const key = w.toLowerCase().replace(/[^a-z0-9']/g, ''), hits = (L(i).words || []).filter(o => o.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key); return hits[n] ? hits[n].s : at(i, fb); };
  return {
    faster0: W(3, 'then'), faster1: L(4).end,                 // line 3 "Then we run faster": a spurt, back to pace by the end of line 4
    hill0: W(13, 'steepest') - 1.6, hill1: W(14, 'my'),       // onto the steepest hill: 5.5 -> 1.6 u/s
    trip: W(14, 'rock'), fly: W(14, 'flew'), land: W(14, 'off') + 0.25, rollEnd: W(15, 'cloud') + 0.15, mia: W(16, 'mia'),
    turn: W(18, 'turned'), runIn: W(19, 'town'), inside: L(20).start,
    whistle: W(21, 'two'), answer: W(22, 'whistled'), shape: W(23, 'dark'), grandpa: W(24, 'grandpa'),
    out: L(29).end - 0.1, climb: W(32, 'climbed'), roofs: W(32, 'ran'), jump: W(33, 'jumped'), land2: W(33, 'front'), arms: W(33, 'arms'),
    stopYell: W(33, 'stop'), stopped: W(34, 'stopped'), town: W(34, 'town'), quiet: W(35, 'quiet'),
    sink0: W(36, 'slowly'), snow0: W(36, 'fell'), blue: W(36, 'blue'), clear: W(39, 'glasses'),
    walkUp: W(40, 'up'), knees: W(40, 'fell'), smiled: W(40, 'smiled'), end: TIMING.total };
}
export const V_RUN = 5.5, V_SPURT = 6.6, V_CRAWL = 1.6;
// the town's speed (u/s): a pure function of t and the key times
export function vTown(t, K) {
  let v = V_RUN + (V_SPURT - V_RUN) * sstep(K.faster0, K.faster0 + 0.8, t) * (1 - sstep(K.faster1 - 1.5, K.faster1 + 1.5, t));
  v += (V_CRAWL - V_RUN) * sstep(K.hill0, K.hill1, t);
  v *= 1 - sstep(K.stopYell + 0.2, K.stopped, t);              // Dad digs in after "STOP!", stands still on "stopped"
  return v;
}
// tabulated integral (deterministic, dt 1/240 s): sTown(t) = position of house A1's centre; S0 puts the hook on the first rise
export function makeMotion(TIMING) {
  const K = keyTimes(TIMING), DT = 1 / 240, N = Math.ceil((K.end + 6) / DT) + 2, S = new Float64Array(N);
  const S0 = 0; S[0] = S0;
  for (let k = 1; k < N; k++) { const t = (k - 0.5) * DT; S[k] = S[k - 1] + vTown(t, K) * DT; }
  const sTown = t => { if (t <= 0) return S0 + V_RUN * t; const f = t / DT, k = Math.min(N - 2, Math.floor(f)); return S[k] + (S[k + 1] - S[k]) * (f - k); };
  // a member that brakes a beat later (houses / runners further back): extra = the distance it gains in its late stop
  const bunch = (t, lag) => V_CRAWL * lag * sstep(K.stopYell + 0.2, K.stopped + lag, t);
  const sCloud = t => sTown(t) + FORM.tail - GAP;
  const sinkK = t => sstep(K.sink0, K.blue + 0.4, t);          // the cloud sinks: 0 (standing) -> 1 (gone into the ground as dust)
  const snowK = t => sstep(K.snow0 - 0.4, K.snow0 + 1.2, t) * (1 - sstep(K.blue + 7, K.blue + 11, t));
  return { K, sTown, vTown: t => vTown(t, K), bunch, sCloud, sinkK, snowK };
}
// ------------------------------------------------------------------------------------------------ the formation
// offsets along the road (o, relative to sTown) and across it (x, + = right of the travel direction). Lane A (x -3.9): the
// roof-run lane, A1 Dad's (the first house) .. A3 (the last house). Lane B (x +4.4): B1, B2 staggered, the baker's bread cart
// behind them. Pushers stand behind each house's push bar (o - L/2 - bar). Runners fill the gaps and the verges.
export const HOUSE = { L: 7.6, W: 7.0, roof: 6.6, bar: 1.2, dadBar: 2.4 };   // wagon footprint (along x across), roof ridge height, push-bar reach
export const FORM = {
  houses: [
    { id: 'A1', o: 0, x: -3.9, model: 't12_cabin_a', lag: 0, dad: true },
    { id: 'B1', o: -5.5, x: 4.4, model: 't12_cabin_c', lag: 0.35 },
    { id: 'A2', o: -12.6, x: -3.9, model: 't12_cabin_b', lag: 0.5 },
    { id: 'B2', o: -17.5, x: 4.4, model: 't12_cabin_a', lag: 0.7, flip: true },
    { id: 'A3', o: -23.8, x: -3.9, model: 't12_cabin_c', lag: 0.9, last: true },
  ],
  cart: { o: -26.5, x: 4.6, lag: 1.0 },      // the baker's bread cart (pulled by the baker in the shafts, loaves in baskets)
  tail: -34,                                   // the last runners (kids drop back here on the hill)
};

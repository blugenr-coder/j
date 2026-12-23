// s13 "Don't Blink" - SOUND CUES (sound part). The s12 way (s12/web/story/cues.js): every OBJECT sound is tied to a WORD of the
// user's recording (build/timing.json) or to a picture event read off the screen, and is pushed only if its source is IN FRAME.
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of everyone
// walk()ing, one ambience bed per run of frames with the same `st.amb`, and the r8 cut sounds (cut_hit on every hard cut,
// 4 in 10 dissolves at -3 dB, cut_air lead-ins). This file adds:
//   dry(E, H)           every dry-run frame: reads the beds and the picture events off the screen:
//                        * THE BELL (bed): rings from "bell" (line 0) until the bell CRACKS (stops dead), heard everywhere at
//                          night; its colour per frame: near / mid / far from the tower, muffled indoors (wax, walls) and
//                          under the ground (the tunnel). Silent by day, before the bell rings at night (5-6) and back home
//                          (24-25) until "Wax blocks the bell". Strikes on the SWING of SET.bellRing (period 1.7 s of story
//                          time, both extremes), so the clapper hits when the bell on screen is at the top of its swing.
//                        * the sleepwalkers' shuffle (SET.sleepwalk ids in frame), the shovels (SET.dig ids in frame), the
//                          running feet (SET.run13 ids in frame: the kids' run, the guards fleeing), the grown-ups' murmur
//                          as the town wakes (37-38).
//                        * THE BLINKS: a face going to 'blink' / 'blink_smile' on a character in frame (head within 12 m):
//                          the key blinks (BLINKS) get a tiny tick on the frame the eyes close.
//                        * THE COLLAPSE: every SET.towerDrop(k) call the acts make is recorded; the story times where k
//                          crosses the rig's kick / hit / crack (SET.towerDrop.K) place the post crack, the groan, the crash
//                          and the BELL CRACK (the bell bed stops dead there). Word fallback when no act drives the rig.
//   ambience(E, H, st)  per frame: the bed of the place (the night town, the woods at night, the bedroom, the kitchen / town by
//                       day, the last morning, the tunnel).
//   beats(E, H)         once, after the dry run: the non-diegetic weights (the hook's sub rumble, the climax subboom on
//                       "cracked" with the ONE shake, risers into the reveal (23) and the last line (42)), the heartbeat and
//                       the whine in Daniel's head (16-19), the beds, and every object cue whose source was seen in frame.
// Cue ids are the ones src/audio.py knows (its "s13" block: bell13, shuf13, dig13, runf13, murm13, tick13, lant13, squish13,
// wax13, splint13, coins13, dirt13, hb13, ring13, crash13, sack13, yell13, post13, groan13, tcrash13, bcrack13, sackdrop13,
// and the amb kinds town_night / woods_night / room13 / kitchen13 / town_day13 / dawn13 / tunnel13). gasp is the lake's.
// cues.js OWNS THE SOUND: cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
// Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.

const ADULTS = Array.from({ length: 48 }, (_, k) => 's' + k), KIDS = Array.from({ length: 50 }, (_, k) => 'k' + k);
const GUARDS = Array.from({ length: 8 }, (_, k) => 'g' + k);
const C = (...ids) => ({ ch: ids });
const SRC = {
  guards: { ch: GUARDS, maxD: 40 },
  adults: { ch: ADULTS, maxD: 60 },
  kids: { ch: KIDS, maxD: 40 },
  diggers: { ch: [...ADULTS, ...KIDS, 'dan', 'mia'], maxD: 12 },
  tower: { set: ['tower13'], maxD: 220 },
  post: { set: ['tunnel13.post'], maxD: 30 },
  bell: { set: ['bell13', 'bellHalves13'], maxD: 90 },
  lanterns: { lan: true, maxD: 30 },                                                // the hand lanterns placed this frame (SET.lantern13)
};
// OBJECT one-shots (line i, at: 'word' | 'word#n' | ['word', dt] | { start: dt } | { next: dt }), gated on src in frame
// (s12 rule: seen within [t - 0.05, t + 0.2]; occ: false = in the frustum is enough). Extra fields pass to audio.py (g, kind, n).
const OBJ = [
  { i: 3, at: ['guards', 0.1], id: 'lant13', src: 'lanterns' },                     // S05 the guards' lanterns swing on their handles
  { i: 3, at: ['every', 0.0], id: 'lant13', g: 1.2, src: 'lanterns' },             // S06 a lantern lifted to a face
  { i: 6, at: ['squishes', 0.05], id: 'squish13', src: C('mia', 'dan') },           // S11 the ear squish (the wax, hidden)
  { i: 13, at: ['splinters', 0.0], id: 'splint13', src: 'diggers' },                // S21 the old handle splintering
  { i: 14, at: ['fill', 0.0], id: 'coins13', kind: 'pour', src: 'guards' },         // S22 gold into the sacks
  { i: 14, at: ['gold', -0.05], id: 'coins13', kind: 'big', src: 'guards' },        // "Gold."
  { i: 15, at: ['flew', 0.0], id: 'dirt13', src: C('dan') },                        // S23 dirt into his eye
  { i: 17, at: ['lifted', 0.05], id: 'lant13', g: 1.3, src: 'lanterns' },          // S25 the lantern up to his face
  { i: 19, at: ['crashed', -0.03], id: 'crash13', src: C('mia', 'g0') },            // S29 Mia crashes into the guard
  { i: 25, at: ['plugs', 0.05], id: 'wax13', n: 1, src: C('mia') },                 // S36 she plugs her own ears
  { i: 27, at: ['got', 0.0], id: 'wax13', n: 4, g: 0.8, src: 'kids' },              // S40 every kid gets wax
  { i: 30, at: ['swinging', 0.0], id: 'sack13', src: 'guards' },                    // S44 the guards swing their sacks
  { i: 34, at: ['yelling', -0.05], id: 'yell13', src: C(...GUARDS, 'mia', 'dan') }, // S50 the guards yelling after us
  { i: 37, at: ['woke', 0.05], id: 'gasp', g: 0.9, src: 'adults' },                 // S57 the whole town breathes in
  { i: 39, at: ['long', 0.0], id: 'sackdrop13', src: 'guards' },                    // S60 a sack of gold dropped as they run
];
const ACT_CUES = 'ignore';
// THE BELL: rings from START until the crack; OFF windows (no bell heard); MUFFLED windows (heard through wax / the walls)
const BELL = { start: [0, ['bell', -0.05]], off: [[{ line: 5, start: 0 }, { line: 6, w: 'rings' }], [{ line: 6, w: 'nothing' }, { line: 7, start: 0 }],
  [{ line: 24, start: 0 }, { line: 25, w: 'wax#1' }]], P: 1.7, near: 45, mid: 110 };
// the key blinks (a tiny tick on the frame the eyes close): [line, anchor, g]. Matched to a blink seen on screen within 0.35 s.
const BLINKS = [[4, ['blink#1', 0.02], 1.0], [10, ['wins', 0.02], 0.8], [22, ['blinked', 0.04], 1.0],
  [27, ['me', 0.05], 0.5], [27, ['kid', 0.2], 0.5], [27, ['lost', 0.2], 0.5], [27, ['contest', 0.3], 0.5],
  [31, ['blinked', 0.05], 1.0], [31, ['blinked', 0.35], 0.95], [32, ['blinked', 0.02], 0.8], [32, ['another', 0.02], 0.85],
  [32, ['another#1', 0.02], 0.9], [42, ['blinked', 0.01], 0.9]];
// the collapse (word fallback if no act drives SET.towerDrop): kick / hit / crack
const DROP_W = { kick: [36, ['kicked', 0.15]], hit: [36, ['hole', 0.05]], crack: [37, ['cracked', -0.04]] };
const CLIMAX = { i: 37, w: 'cracked' };                       // the subboom with the ONE shake (shotlist S56 shakeAt 'cracked')
const RISERS = [[23, { start: 0 }, 0.45], [42, { start: 0 }, 0.4]];   // into "Mia was awake." and the last line
const HEART = { from: [16, 'watered'], pre: [18, 'one'], beats: ['one', 'two', 'three'], to: [19, 'crashed'] };
const WHINE = { from: [16, ['watered', 0.1]], to: [17, { start: 0.3 }] };
const MURMUR = { from: [37, ['woke', 0.25]], to: [38, ['staring', -0.1]] };

// ---------------------------------------------------------------------------------------------------------------------
let S = null;
const DT = 1 / 60;
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  const j = a.line ?? i;
  if (a.w !== undefined) return wordT(H, j, a.w);
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const normW = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) {
  const [wn, n] = w.split('#'), key = normW(wn), hits = (H.L(i).words || []).filter(o => normW(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function setHandle(E, path) { let v = E.SET; for (const k of path.split('.')) { v = v && v[k]; } return v; }
function meshPoints(E, m) {
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  if (!g.userData._sndPts) {
    const bb = g.boundingBox, c = bb.getCenter(new E.THREE.Vector3()), sz = bb.getSize(new E.THREE.Vector3()), pts = [c.clone()];
    const n = Math.max(sz.x, sz.z) > 12 ? 6 : 2, ny = sz.y > 12 ? 4 : 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < n; k++)
      pts.push(new E.THREE.Vector3(bb.min.x + sz.x * i / (n - 1), bb.min.y + sz.y * j / (ny - 1), bb.min.z + sz.z * k / (n - 1)).lerp(c, 0.1));
    g.userData._sndPts = pts;
  }
  m.updateWorldMatrix(true, false);
  return g.userData._sndPts.map(p => p.clone().applyMatrix4(m.matrixWorld));
}
function occluded(E, H, p, own) {
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (own.has(o) || !shown(o) || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Mist|Fog|Sky|Leaf|Lantern|Glow|Shaft|Dust/i.test(o.name)) continue;
    return true;
  }
  return false;
}
function ptsSeen(E, H, pts, maxD, occ, own) {
  let rays = 0;
  for (const p of pts) {
    if (!H.inView(p) || p.distanceTo(H.camera.position) >= maxD) continue;
    if (!occ) return true;
    if (!occluded(E, H, p, own)) return true;
    if (++rays >= 8) return false;
  }
  return false;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); if (occ) ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s));
  return ptsSeen(E, H, pts, maxD, occ, own);
}
function headIn(E, H, id, maxD) { // the character's head in frame (no ray), and its distance
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return -1;
  const p = ch.g.position.clone(); p.y += 1.7 * (ch.g.scale.y || 1);
  const d = p.distanceTo(H.camera.position); return d < maxD && H.inView(p) ? d : -1;
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30, lan: !!spec.lan };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const k of spec.set || []) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || r.lan);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  let v = false;
  if (r.lan) for (const o of S.lanNow) { const q = o.getWorldPosition(new E.THREE.Vector3()); if (ptsSeen(E, H, [q], r.maxD, false, r.meshes)) { v = true; break; } }
  for (const m of r.meshes) if (shown(m) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) { v = true; break; }
  if (!v) for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const q = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [q], r.maxD, occ, r.meshes)) { v = true; break; } }
  if (!v) for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD), occ)) { v = true; break; }
  r[k] = { n: H.n, v }; return v;
}
function merge(rs) {
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))], lan: all.some(r => r.lan), maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function run(list, t, key, val) { // extend the last run of `list` if it is the same key and continuous, else start one
  const r = list[list.length - 1];
  if (r && Math.abs(r.e - t) < DT * 1.5 && r.key === key) { r.e = t + DT; r.sum += val; r.n++; r.mx = Math.max(r.mx, val); }
  else list.push({ s: t, e: t + DT, key, sum: val, n: 1, mx: val });
}
function wrap(E, name, rec) { // record the acts' calls to a SET helper (pure pass-through)
  const f = E.SET[name]; if (typeof f !== 'function' || f._snd) return;
  const w = function (...a) { const res = f.apply(this, a); if (S && S.recOn) rec(...a, res); return res; }; w._snd = true;
  for (const k of Object.keys(f)) w[k] = f[k];
  E.SET[name] = w;
}
function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(), cues: [], report: [], pushed: [], missingWords: [], ms: 0,
        bell: [], shuf: [], dig: [], runf: [], murm: [], blinks: [], prevBlink: {}, drop: [], sw: new Set(), dg: new Set(), rn: new Set(), lanNow: [] };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    S.cues.push({ c, use: merge([src]), t: anchor(H, c.i, c.at), seen: false, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).slice(0, 3).join('|') });
  }
  S.R = R;
  // the acts' calls: who sleepwalks (not stopped), who digs, who runs; the collapse rig's k per staged frame
  wrap(E, 'sleepwalk', (id, p, ry, t, o = {}) => { if ((o.stop ?? 0) < 0.5) S.sw.add(id); });
  wrap(E, 'dig', id => S.dg.add(id));
  wrap(E, 'run13', id => S.rn.add(id));
  wrap(E, 'lantern13', (...a) => { const g = a[a.length - 1]; if (g && g.isObject3D) S.lanNow.push(g); });
  wrap(E, 'towerDrop', k => { if (typeof k === 'number' && isFinite(k)) S.drop.push([E.T ?? H.t, k]); });
  S.recOn = true;
  S.seenAt = { tower: [], post: [], bell: [] }; S.towerRuns = [];
  S.dropW = [H.shotStart(36) - 0.5, shotEnd(H, 37) + 0.5];   // where the collapse sources are watched (lines 36-37)
  const B = BELL;
  S.bellOn = [anchor(H, B.start[0], B.start[1]), H.TOTAL];
  S.bellOff = B.off.map(([a, b]) => [anchor(H, a.line, a), anchor(H, b.line, b)]);
  S.bellFresh = [S.bellOn[0], anchor(H, 6, 'rings')];   // where the bell starts ringing (the hook; the bedroom, line 6)
  S.murmW = [anchor(H, MURMUR.from[0], MURMUR.from[1]), anchor(H, MURMUR.to[0], MURMUR.to[1])];
  S.towerP = new E.THREE.Vector3(); if (E.SET.tower13) { E.SET.tower13.updateWorldMatrix(true, false); E.SET.tower13.getWorldPosition(S.towerP); S.towerP.y += 14; }
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function bellKind(E, H) {
  const lk = E.curLookName || '', cp = H.camera.position;
  if (/^bhome/.test(lk)) return 'muffled';
  if (!/^(bnight|bwoods)/.test(lk)) return null;
  const dep = E.SET.depth13; if (dep && cp.y < dep(cp.x, cp.z) - 0.4) return 'under';
  const d = cp.distanceTo(S.towerP); return d < BELL.near ? 'near' : d < BELL.mid ? 'mid' : 'far';
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t; const P = S.prof || (S.prof = {}), pf = (k, t0) => { P[k] = (P[k] || 0) + performance.now() - t0; }; let q0 = performance.now();
  // object one-shots: seen at their time?
  for (const q of S.cues) { if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue; if (S.all || (q.use && srcSeen(E, H, q.use, q.c.occ ?? true))) q.seen = true; }
  pf('obj', q0); q0 = performance.now();
  // THE BELL (crack time: refined in beats from the rig recording; the dry run keeps the bed going to the end)
  if (t >= S.bellOn[0] && !S.bellOff.some(([a, b]) => t >= a && t < b)) { const k = bellKind(E, H); if (k) run(S.bell, t, k, 1); }
  // the crowd beds: who is in frame this frame
  const cnt = (set, maxD) => { let n = 0, dmin = 99; for (const id of set) { const d = headIn(E, H, id, maxD); if (d >= 0) { n++; dmin = Math.min(dmin, d); } } return [n, dmin]; };
  const night = /^(bnight|bwoods)/.test(E.curLookName || '');
  if (night) { const [n, dm] = cnt(S.sw, 30); if (n >= 2) run(S.shuf, t, dm < 6 ? 'close' : 'far', n); }
  { const [n, dm] = cnt(S.dg, 45); if (n >= 1) run(S.dig, t, dm < 5 ? 'close' : 'far', n); }
  { const [n, dm] = cnt(S.rn, 40); if (n >= 1) run(S.runf, t, dm < 8 ? 'close' : 'far', n); }
  if (t >= S.murmW[0] && t < S.murmW[1]) { let n = 0; for (const id of ADULTS) if (headIn(E, H, id, 70) >= 0) n++; if (n >= 3 || S.all) run(S.murm, t, 'wake', n); }
  S.sw.clear(); S.dg.clear(); S.rn.clear(); S.lanNow.length = 0; pf('crowd', q0); q0 = performance.now();
  // the collapse sources in frame (the rig cues are placed in beats() once the rig's times are known)
  if (t >= S.dropW[0] && t < S.dropW[1]) {
    let any = false;
    // no rays here (too slow over the whole world): the ground is the occluder. Under it (the tunnel) only the post can be seen;
    // above it, only the tower and the bell
    const cp = H.camera.position, dep = E.SET.depth13, under = !!(dep && cp.y < dep(cp.x, cp.z) - 0.4);
    for (const key of under ? ['post'] : ['tower', 'bell']) if (S.all || srcSeen(E, H, S.R[key], false)) { S.seenAt[key].push(t); if (key !== 'bell') any = true; }
    if (any) { const L = S.towerRuns[S.towerRuns.length - 1]; if (L && Math.abs(L[1] - t) < DT * 1.5) L[1] = t + DT; else S.towerRuns.push([t, t + DT]); }
  }
  pf('drop', q0); q0 = performance.now();
  // THE BLINKS: a face closing on a character in frame
  for (const [id, ch] of Object.entries(E.CH)) {
    const b = ch.g.userData.active && /(^|_)blink/.test(ch.face || ''), was = S.prevBlink[id]; S.prevBlink[id] = b;
    if (b && !was) { const d = headIn(E, H, id, 12); if (d >= 0) S.blinks.push({ t, id, d: +d.toFixed(1) }); }
  }
  pf('blink', q0);
}
// the beds by look (sets.js LOOKS): bnight town / bwoods woods / bhome bedroom / bday kitchen (x > 200) or town / bdawn
export function ambience(E, H, st) {
  const lk = E.curLookName || '', cp = H.camera.position, dep = E.SET.depth13;
  let k = 'woods_night';
  if (/^bnight/.test(lk)) k = 'town_night';
  else if (/^bwoods/.test(lk)) k = dep && cp.y < dep(cp.x, cp.z) - 0.4 ? 'tunnel13' : 'woods_night';
  else if (/^bhome/.test(lk)) k = 'room13';
  else if (/^bday/.test(lk)) k = cp.x > 200 ? 'kitchen13' : 'town_day13';
  else if (/^bdawn/.test(lk)) k = 'dawn13';
  st.amb = k; st.lake = false; st.crowd = ''; st.fire = false;
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true; S.recOn = false;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}, tol = 0.3) => { if (!has(id, t, tol)) H.push(t, id, o); };
  const W = (i, a) => anchor(H, i, a);
  const CUTL = (H.E.CUTS && H.E.CUTS.length) ? H.E.CUTS : null;
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const cuts = CUTL ? CUTL.map(c => c.t).concat(H.TOTAL).sort((a, b) => a - b) : [H.TOTAL];
  const cutAfter = t => cuts.find(c => c > t + 1e-3) ?? H.TOTAL;
  S.log = [];
  const log = (id, t, word, status, extra = {}) => S.log.push({ id, t: +(+t).toFixed(2), word, status, ...extra });

  // ---- THE COLLAPSE, read off the rig (first story time each threshold is crossed), else the words ----
  const K = (E.SET.towerDrop && E.SET.towerDrop.K) || { kick: 0, hit: 0.7, crack: 0.75 };
  const rec = S.drop.slice().sort((a, b) => a[0] - b[0]);
  const cross = thr => { const r = rec.find(([, k]) => k > thr + 1e-4); return r ? r[0] : null; };
  const D = {}; for (const key of ['kick', 'hit', 'crack']) { const x = cross(key === 'kick' ? 0 : K[key] - 1e-3); D[key] = x !== null ? { t: x, via: 'rig' } : { t: W(DROP_W[key][0], DROP_W[key][1]), via: 'word' }; }
  S.drop = rec.length;
  // the frames in which the tower / the post / the bell are in frame are not known here any more (dry run over): the rig cues
  // were gated in the dry run by recording their sources' visibility near each time (below: S.seenAt)
  const seenNear = (key, t) => (S.seenAt[key] || []).some(x => Math.abs(x - t) < 0.25) || S.all;
  const tKick = D.kick.t, tHit = D.hit.t, tCrack = D.crack.t;
  if (seenNear('post', tKick) || seenNear('tower', tKick)) { put(tKick, 'post13', {}, 0.05); log('post13', tKick, 'kicked (' + D.kick.via + ')', 'pushed'); }
  else log('post13', tKick, 'kicked', 'not in frame');
  { const runs = (S.towerRuns || []).filter(r => r[1] > tKick + 0.1 && r[0] < tHit);
    for (const [a, b] of runs) { const s = Math.max(a, tKick + 0.1), e = Math.min(b, tHit + 0.05); if (e - s > 0.25) { put(s, 'groan13', { dur: +(e - s).toFixed(3), cut: +(e - s).toFixed(3) }, 0.05); log('groan13', s, 'post..hole', 'pushed', { dur: +(e - s).toFixed(2) }); } } }
  if (seenNear('tower', tHit)) { put(tHit, 'tcrash13', { cut: +(cutAfter(tHit) - tHit + 0.6).toFixed(3) }, 0.05); log('tcrash13', tHit, 'hole (' + D.hit.via + ')', 'pushed'); }
  else log('tcrash13', tHit, 'hole', 'not in frame');
  if (seenNear('bell', tCrack) || seenNear('tower', tCrack)) { put(tCrack, 'bcrack13', {}, 0.05); log('bcrack13', tCrack, 'cracked (' + D.crack.via + ')', 'pushed'); }
  else log('bcrack13', tCrack, 'cracked', 'not in frame');

  // ---- THE BELL: one piece per run of the same colour, cross-faded across cuts, stopped dead on the crack ----
  const bellRuns = []; for (const r of S.bell) { if (r.s >= tCrack) break; const e = Math.min(r.e, tCrack); const L = bellRuns[bellRuns.length - 1];
    if (L && e - r.s < 0.2 && Math.abs(L.e - r.s) < 0.02) { L.e = e; continue; }   // a sliver: keep the previous colour
    bellRuns.push({ s: r.s, e, key: r.key }); }
  bellRuns.forEach((r, k) => { const prev = bellRuns[k - 1], next = bellRuns[k + 1];
    const cont = !!(prev && Math.abs(r.s - prev.e) < 0.03), cnext = !!(next && Math.abs(next.s - r.e) < 0.03), dead = Math.abs(r.e - tCrack) < 0.02;
    const fresh = !cont && S.bellFresh.some(x => Math.abs(r.s - x) < 0.1);   // the bell STARTS ringing here (no tails from before)
    H.push(r.s, 'bell13', { dur: +(r.e - r.s + (cnext ? 0.03 : 0)).toFixed(3), kind: r.key, cont: cont ? 1 : 0, cnext: cnext ? 1 : 0, fresh: fresh ? 1 : 0, dead: dead ? 1 : 0, P: BELL.P }); });
  S.bellRuns = bellRuns.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), r.key]);

  // ---- beds read off the screen (one piece per run, cross-faded across cuts) ----
  const beds = (list, id, extra, minD = 0.3) => {
    const rr = list.filter(r => r.e - r.s >= minD);
    rr.forEach((r, k) => { const prev = rr[k - 1], next = rr[k + 1];
      const s = prev && r.s - prev.e < 0.05 ? r.s - 0.15 : r.s, e = next && next.s - r.e < 0.05 ? r.e + 0.2 : r.e;
      H.push(Math.max(0, s), id, { dur: +(e - Math.max(0, s)).toFixed(3), ...extra(r) }); });
    return rr.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), r.key, Math.round(r.sum / r.n)]);
  };
  S.bedRuns = {
    shuf: beds(S.shuf, 'shuf13', r => ({ kind: r.key, n: Math.round(r.sum / r.n) })),
    dig: beds(S.dig, 'dig13', r => ({ kind: r.key, n: Math.round(r.sum / r.n) })),
    runf: beds(S.runf, 'runf13', r => ({ kind: r.key, n: Math.round(r.sum / r.n) })),
    murm: beds(S.murm, 'murm13', r => ({ t0: +(r.s - S.murmW[0]).toFixed(2) })),
  };

  // ---- THE BLINKS: a tick on the frame the eyes close (each blink seen on screen used once) ----
  const used = new Set();
  for (const [i, a, g] of BLINKS) {
    const ta = W(i, a); let best = -1;
    S.blinks.forEach((b, k) => { if (!used.has(k) && Math.abs(b.t - ta) < 0.35 && (best < 0 || Math.abs(b.t - ta) < Math.abs(S.blinks[best].t - ta))) best = k; });
    if (best >= 0 || S.all) { const b = best >= 0 ? S.blinks[best] : { t: ta, id: '?' }; used.add(best); put(b.t, 'tick13', { g }, 0.05); log('tick13', b.t, `${i}:${JSON.stringify(a)} ${b.id}`, 'pushed'); }
    else log('tick13', ta, `${i}:${JSON.stringify(a)}`, 'no blink on screen');
  }

  // ---- non-diegetic (r8): the hook's rumble, the climax boom with the one shake, risers; Daniel's heartbeat + whine ----
  put(0.4, 'subrumble', { dur: 2.0, g: 1.0 });
  const tb = W(CLIMAX.i, CLIMAX.w); put(tb, 'subboom', { g: 1.0 }); S.climax = { word: +tb.toFixed(2), crack: +tCrack.toFixed(2) };
  S.risers = [];
  for (const [i, a, d] of RISERS) {
    const ta = anchor(H, i, a), best = hardNear(ta, 0.3);
    if (!best) { S.risers.push({ line: i, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, t: +best.t.toFixed(2), status: 'pushed' });
  }
  { const h0 = W(HEART.from[0], HEART.from[1]), h1 = W(HEART.to[0], HEART.to[1]);
    const acc = HEART.beats.map(w => +(W(HEART.pre[0], w) - h0).toFixed(3));
    put(h0, 'hb13', { dur: +(h1 - h0).toFixed(3), acc }, 0.05); log('hb13', h0, 'watered..crashed', 'pushed', { acc }); }
  { const w0 = W(WHINE.from[0], WHINE.from[1]), w1 = W(WHINE.to[0], WHINE.to[1]); put(w0, 'ring13', { dur: +(w1 - w0).toFixed(3) }, 0.05); log('ring13', w0, 'watered', 'pushed'); }

  // ---- object one-shots, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, o = {}; for (const k of ['g', 'kind', 'n']) if (c[k] !== undefined) o[k] = c[k];
    if (q.seen) put(q.t, c.id, o, 0.05); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, t: +q.t.toFixed(2), word: c.at, status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts were not mixed (cues.js owns the sound)`);
  window.SND_REPORT = S.report; window.SND_LOG = S.log; window.SND_RISERS = S.risers; window.SND_CLIMAX = S.climax; window.SND_MISSING_WORDS = S.missingWords;
  window.SND_BELL = S.bellRuns; window.SND_BEDS = S.bedRuns; window.SND_BLINKS = S.blinks; window.SND_DROP = { frames: S.drop, ...Object.fromEntries(Object.entries(D).map(([k, v]) => [k, { t: +v.t.toFixed(2), via: v.via }])) };
  window.SND_MS = Math.round(S.ms || 0); window.SND_PROF = S.prof;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice: ' + S.missingWords.join(' '));
}

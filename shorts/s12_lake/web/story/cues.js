// s12 "You Go, I Go" (Lake Night) - sound cues (sound owner). Forked from s11's cues.js (the s8 way: every object cue gated on the
// screen); s11's cry clouds / rain bed / corn / fair are gone. The engine's dry run (web/scene.js buildEvents) stages every frame at
// 60 Hz and already writes the footsteps of everyone walk()ing, one ambience bed per run of frames with the same `st.amb`, the lake
// lap bed (camera within 7 m of water), the crowd murmur (>= 5 townspeople active, unless ambience() clears st.crowd) and the r8 cut
// sounds (a cut_hit sub thump on every hard cut, 4 in 10 dissolves at -3 dB, a cut_air lead-in, a riser where a sub-shot says one).
// This file adds:
//   dry(E, H)           every dry-run frame: is each object cue's SOURCE on screen at the cue's time (frustum + a ray from the lens)
//   ambience(E, H, st)  per frame: the bed (square / dock 'night', out on the black lake 'lake_open', the rooms 'room_night', day)
//                       and where the crowd murmur must be silent (the shore with its back turned, the boat, "held its breath")
//   beats(E, H)         once, after the dry run: the few non-diegetic weights (the hook's sub rumble, a riser into the EYE reveal cut
//                       and into the "Nobody" cut, the sub boom under the one shake on "wider") and every object cue that was seen.
// Cue ids are the ones src/audio.py knows (its s12 block, docs/SOUND_12.md): slip_pull, slip_pour, scribble, unfold, crayon_roll,
// crayon_tick, oar, boil, eye_rise, jaws_up, jaws_open, hull_creak, slide_wash, lantern_up, town_lanterns, sink, glasses_drop, plus
// the existing bell / gasp / subrumble / subboom / riser. No stings, no swells, no drones, no whooshes on cuts.
//
// HOW IT IS AUTHORED:
//  * Every cue is tied to a WORD of the voice (build/timing.json: the Piper placeholder now, the user's recording later), never
//    to absolute seconds: it re-times with the voice. The oar strokes follow the rowing phase (shotlist S26: ph = 2 PI t / 1.8).
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time (SRC below:
//    E.SET handle paths, GLB asset names, characters). 'while' cues last as long as their source stays in frame. A cue whose source
//    is not seen is dropped and listed in window.SND_REPORT (+ one console warning).
//  * cues.js OWNS THE SOUND: cues an act pushes in its events(H) are not mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated (to hear the design before the acts are real). Never final.

// sound SOURCES. set: E.SET handle paths ('a.b' ok) · a: GLB asset names · rx: node-name patterns · ch: character ids · maxD: metres
// Every key also reads E.SET.snd.<key> (an object or an array): the simplest way for an act author to name a source.
const CROWD = Array.from({ length: 28 }, (_, k) => 'c' + k);
const SRC = {
  bowl: { set: ['bowl'], a: ['bt_name_bowl'], maxD: 16 },
  slip: { set: ['prop.slip', 'pileGroup'], a: ['c12_slip'], maxD: 12 },
  clock: { set: ['clock'], a: ['cl_square_clock'], maxD: 45 },
  crayon: { set: ['prop.crayon', 'prop.crayon2'], a: ['c12_crayon'], maxD: 9 },
  boat: { set: ['boat'], a: ['fs_rowboat'], maxD: 40 },
  oar: { set: ['prop.oar'], a: ['bt_oar'], maxD: 30 },
  eye: { a: ['bt_monster_eye'], maxD: 90 },
  jaws: { a: ['bt_monster_jaws'], maxD: 90 },
  lanterns: { set: ['prop.lantern0', 'prop.lantern1', 'prop.lantern2', 'prop.lantern3'], a: ['bt_lantern'], maxD: 45 },
  glasses: { set: ['prop.glasses'], a: ['bt_glasses'], maxD: 9 },
  crowd: { ch: CROWD, maxD: 40 },
  mia: { ch: ['mia'], maxD: 20 },
  family: { ch: ['dan', 'mia', 'mom', 'dad'], maxD: 40 },
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line (0-based = timing.json i; SCRIPT.md # = i + 1). at: 'word' | 'word#n' | ['word', dt] | number (fraction
// of the voiced line) | { start: dt } (the line's shot start) | { end: dt } | { next: dt } (the next line's start) |
// { from: a, to: b, f, dt }. src: a SRC key or C('id'...). proxy: SRC keys standing in only while the source is not in the world.
// with: a second SRC key that must ALSO be in frame. while: [from, to] -> lasts while the source is in frame (dur).
// win: s -> a one-shot that fires at the FIRST frame its source is seen in [at - 0.05, at + win] (default 0.2: on the word).
// every: s -> a 'while' cue split into one-shots on the beats of a period (oar strokes), phase ph (s). fit: true -> faded at the
// next cut. Extra fields pass to audio.py: g, dur, kind, n.
const OBJ = [
  // ACT 1: the rule, Daniel and Mia, the slips, the pick
  { i: 0, at: ['pulls', 0.05], id: 'slip_pull', src: 'bowl', with: null },                      // S01: the mayor's hand in the bowl, one slip out
  { i: 1, at: ['midnight', 0.0], id: 'bell', g: 0.8, cut: 2.6, src: 'clock' },                  // S02: the square clock at 12:00, one toll
  { i: 6, at: ['wrote', -0.05], id: 'scribble', dur: 1.3, src: 'slip' },                        // S11: pencil on slip after slip
  { i: 7, at: ['writing', -0.05], win: 0.6, id: 'scribble', dur: 1.0, kind: 'crayon', src: 'slip', with: 'mia' },   // S12: Mia writing on the slips (the crayon itself is too small to gate on)
  { i: 9, at: ['dumped', 0.03], id: 'slip_pour', dur: 1.0, src: 'slip', proxy: ['bowl'] },      // S14: the whole pile into the bowl
  { i: 10, at: ['pulled', 0.0], id: 'slip_pull', g: 0.8, src: 'bowl' },                        // S15: on Lake Night, one slip out
  { i: 11, at: ['daniel', 0.08], win: 1.4, id: 'gasp', g: 1.0, src: 'crowd' },                  // S16-17: DANIEL in purple crayon: the town breathes in
  // ACT 2: the dock, the black lake, the crayon, Mia, the eye, the jaws
  { i: 18, while: [{ start: 0 }, { next: 0 }], every: 1.8, ph: 0.0, id: 'oar', src: 'oar', with: 'boat' }, // S26: every stroke while the oar is in frame
  { i: 19, at: ['rolled', -0.1], id: 'crayon_roll', dur: 1.25, src: 'crayon' },                // S27: the crayon rolling along the floorboards
  { i: 19, at: ['hit', 0.0], id: 'crayon_tick', src: 'crayon' },                               // ...and hitting his shoe
  { i: 23, while: ['started', { next: 0 }], id: 'boil', src: 'boat' },                         // S32: the water round the boat starts bubbling
  { i: 24, at: ['eye', -0.15], id: 'boil', dur: 1.4, g: 0.7, src: 'eye', proxy: ['boat'] },    // S33: the churn at the eye (first glimpse)
  { i: 24, at: ['rose', -0.12], id: 'eye_rise', src: 'eye' },                                  // S33: the eye rising, water sheeting off it
  { i: 25, at: ['jaws', -0.25], id: 'jaws_up', src: 'jaws' },                                  // S34: the jaws breaking the surface
  { i: 25, at: ['slid', 0.0], id: 'jaws_open', src: 'jaws' },                                  // S34: "slid open"
  // ACT 3: stand up, the light, the jaws, MOM, the lanterns, the sinking, the hug, next year
  { i: 29, at: ['stood', 0.0], id: 'hull_creak', src: 'boat' },                                // S39: he stands: the hull takes his weight
  { i: 30, at: ['stood', 0.0], id: 'hull_creak', g: 0.7, src: 'boat' },                        // S40: Mia stands too
  { i: 32, at: ['slid', 0.0], id: 'slide_wash', src: 'eye', proxy: ['jaws'] },                 // S42: the eye pushing water as it slides closer
  { i: 32, at: ['wider', 0.0], id: 'jaws_open', kind: 'big', src: 'jaws' },                    // S43: THE SHAKE: the jaws open wider, the boat rocks
  { i: 34, at: ['turned', -0.1], id: 'lantern_up', src: 'lanterns' },                          // S45: Mom's lantern turns round and goes up
  { i: 35, at: ["dad's", -0.1], id: 'lantern_up', g: 0.85, src: 'lanterns' },                 // S46: then Dad's
  { i: 35, at: ["town's", -0.25], id: 'town_lanterns', dur: 1.6, src: 'lanterns', proxy: ['crowd'] }, // S46: the whole town's, out of step
  { i: 36, at: ['sank', -0.05], id: 'sink', src: 'eye', proxy: ['jaws'] },                     // S48: the eye sinks: a slow gulp, the water closing
  { i: 37, at: ['off', 0.08], id: 'glasses_drop', src: 'glasses' },                            // S49: his glasses hit the dock planks
  { i: 40, at: ['unfolded', 0.0], id: 'unfold', src: 'slip', proxy: ['bowl'] },                // S53: the mayor unfolds the slip
  { i: 40, at: ['breath', -0.35], win: 0.5, id: 'gasp', g: 0.75, src: 'crowd' },                         // S53: the whole town holds its breath
];
const ACT_CUES = 'ignore';
// THE ONE SHAKE (shotlist S43, shakeAt 'wider'): the sub boom lands ON the word (where the camera shakes); its cut already gets the
// engine's thump x1.4. Non-diegetic, on the hits bus.
const CLIMAX = { i: 32, w: 'wider' };
// risers (0.4-0.45 s, peaking on the cut) into the hard cut nearest each anchor (within 0.3 s): the EYE reveal and "Nobody".
const RISERS = [[24, { start: 0 }, 0.45], [41, { start: 0 }, 0.4]];
// lines where the town murmur must be silent although >= 5 townspeople are staged: the rule (eyes shut), the backs turned, the
// whole lake act (the shore row far away), and "He unfolded it. The whole town held its breath." -> "Nobody."
const HUSH = new Set([1, 2, 3, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 40, 41]);
const AK = { key: null, lake: false };
const KINDS = new Set(['night', 'lake_open', 'dusk', 'day', 'room_night', 'room_day']);

// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
const DT = 1 / 60;
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  const j = a.line ?? i;
  if (a.from !== undefined) { const t0 = anchor(H, j, a.from), t1 = anchor(H, j, a.to); return t0 + (t1 - t0) * (a.f || 0) + (a.dt || 0); }
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w.replace(/\u2019/g, "'")) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function indexAssets(E) { // asset name -> every mesh in the world that is a copy of it (clones share their geometry)
  const geo = new Map(), out = {};
  for (const lib of [E.G, E.RBX]) for (const [name, g] of Object.entries(lib || {})) if (g && g.scene) g.scene.traverse(n => { if (n.isMesh && n.geometry && !geo.has(n.geometry)) geo.set(n.geometry, name); });
  E.scene.traverse(n => { if (n.isMesh && n.geometry) { const a = geo.get(n.geometry); if (a) (out[a] = out[a] || []).push(n); } });
  return out;
}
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
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass / water, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isReflector && !o.isInstancedMesh) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (own.has(o) || !shown(o) || o.userData.reflOnly || o.userData.noRefl || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Water|lake|Glow|Halo|Pool|Ring|Sky|Fog|Shaft/i.test(o.name)) continue; // glass, the water, the glow cards: seen through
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
    if (++rays >= 12) return false;
  }
  return false;
}
const _sp = { c: null };
function meshNear(E, H, m, maxD) {
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  m.updateWorldMatrix(true, false); _sp.c = _sp.c || new E.THREE.Vector3();
  const c = _sp.c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld), r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis();
  return c.distanceTo(H.camera.position) - r < maxD;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0, 2.15].map(y => p.clone().setY(p.y + y * s));
  return ptsSeen(E, H, pts, maxD, occ, own);
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const a of spec.a || []) for (const m of S.assets[a] || []) r.meshes.add(m);
  for (const k of [...(spec.set || []), ...(spec.key ? ['snd.' + spec.key] : [])]) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name)) && !(n.parent && n.parent.name && spec.rx.some(re => re.test(n.parent.name)))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(40, r.maxD), occ)) return true;
  return false;
}
function merge(rs) {
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  S = { assets: indexAssets(E), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(),
        cues: [], report: [], pushed: [], missingWords: [], ms: 0 };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, { ...s, key: k });
  for (const c of OBJ) {
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    const ps = (c.proxy || []).map(p => R[p] || resolve(E, { ch: [p] }));
    const use = src.exists ? merge([src]) : merge(ps);
    const via = src.exists ? 'source' : (ps.some(r => r.exists) ? 'proxy' : 'source');
    const wth = c.with ? R[c.with] : null;
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const t = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use, via, wth, t, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R;
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const sig = E.world.children.length + 1000 * E.scene.children.length;   // props built lazily: index the occluders again
  if (S.sig !== sig) { S.sig = sig; S.occ = null; }
  const t = H.t;
  for (const q of S.cues) {
    const ok = occ => S.all || (q.use && srcSeen(E, H, q.use, occ) && (!q.wth || (q.wth.exists && srcSeen(E, H, q.wth, false))));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(false)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + (q.c.win ?? 0.2)) continue;
    if (ok(true)) { q.seen = true; if (q.c.win && t > q.t) q.t = t; }   // windowed: lands where the source first shows
  }
}
export function ambience(E, H, st) {
  const L = E.curLook || {}, own = L.amb, cp = H.camera.position;
  let k = own && KINDS.has(own) ? own : H.indoor ? (L.night ? 'room_night' : 'room_day') : (L.night ? 'night' : 'day');
  // out on the black lake (the lens over the water beyond z -20): the shore's crickets far off. Decided once per sub-shot (its
  // first frame), so a lens move across z -20 never flips the bed in the middle of a shot.
  if (k === 'night' && !H.indoor) { AK.key !== H.key && (AK.key = H.key, AK.lake = cp.z < -20); if (AK.lake) k = 'lake_open'; }
  st.amb = k;
  if (HUSH.has(H.i)) st.crowd = '';
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}, tol = 0.3) => { if (!has(id, t, tol)) H.push(t, id, o); };
  const CUTL = (H.E.CUTS && H.E.CUTS.length) ? H.E.CUTS : null;
  const cuts = [];
  if (CUTL) for (const c of CUTL) cuts.push(c.t);
  else for (let i = 0; i < H.TIMING.timing.length; i++) cuts.push(H.shotStart(i));
  cuts.push(H.TOTAL); cuts.sort((a, b) => a - b);
  const cutAfter = t => cuts.find(c => c > t + 1e-3) ?? H.TOTAL;
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'kind', 'n']) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };

  // ---- non-diegetic (r8, STYLE_REF8 2.5): the hook's sub rumble, two risers, the sub boom under the one shake ----
  put(0.4, 'subrumble', { dur: 2.0, g: 0.9 });
  const tw = W(CLIMAX.i, CLIMAX.w);
  put(tw, 'subboom', { g: 0.9 });
  S.climax = { word: +tw.toFixed(2), boom: +tw.toFixed(2), cutBefore: +(cuts.filter(c => c <= tw + 1e-3).pop() ?? 0).toFixed(2) };
  S.risers = [];
  for (const [i, a, d] of RISERS) {
    const ta = typeof a === 'string' ? W(i, a) : anchor(H, i, a), best = hardNear(ta, 0.3);
    if (!best) { S.risers.push({ line: i, at: a, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'pushed' });
  }
  // engine risers the camera put on other cuts (sub-shot riser): reported, so the sound owner can ask for them to go
  S.engineRisers = CUTL ? CUTL.filter(c => c.s && c.s.riser && !S.risers.some(r => r.t !== undefined && Math.abs(r.t - c.t) < 0.01)).map(c => +c.t.toFixed(2)) : [];

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2), placed = [];
      for (const r of rr) {
        if (c.every) {   // one-shot strokes on the period's beats (absolute phase), only while seen
          for (let s = Math.ceil((r.s - (c.ph || 0)) / c.every) * c.every + (c.ph || 0); s < r.e - 0.05; s += c.every) { put(s, c.id, { ...base }, 0.05); placed.push(+s.toFixed(2)); }
        } else { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur }, 0.05); placed.push(+r.s.toFixed(2)); }
      }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: rr.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), at: placed, status: placed.length ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
      if (!placed.length) skipped++;
      continue;
    }
    if (q.seen) { const o = c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : c.cut ? { ...base, cut: c.cut } : base; put(q.t, c.id, o, 0.05); } else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), word: c.at, status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_RISERS = S.risers; window.SND_ENGINE_RISERS = S.engineRisers; window.SND_CLIMAX = S.climax; window.SND_REPORT = S.report;
  window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

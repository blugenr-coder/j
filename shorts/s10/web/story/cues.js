// "The Last Street" (s10) — sound cues (sound author), forked from s8's cues.js (the s7 / lake grammar). The engine's dry run
// (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of everyone walk()ing (surface from
// sets.js surface()), one ambience bed per run of frames with the same `st.amb`, and the sub thump (cut_hit) + air lead-in on
// every hard cut. This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum, + a ray
//                       from the lens for one-shots), and DETECTS DANIEL'S JUMPS from his feet (lowest foot above the ground):
//                       a takeoff and a landing sound wherever the acts make him leave the ground, whatever their timing.
//   ambience(E, H, st)  per frame: maps the story looks to the town's beds (town_day / town_grey / town_night / living...),
//                       no lake lap, no crowd murmur from frozen grown-ups.
//   beats(E, H)         once, after the dry run: r8 (STYLE_REF8 2.5) the few non-diegetic weights (the hook's sub rumble, the
//                       climax sub hit on "closed" with the one shake, risers into a few reveal cuts) and every object cue whose
//                       source was seen in frame.
// Cue ids are the ones src/audio.py knows (ONE / GAIN); the s10 ones are in its "s10" project block (all synthesized): dong
// (the tower bell, soft: the far one), frost (the grown-ups freeze), stoneroll / stoneset / stoneslam (the stone pawns), bonk
// (Kyle hits the ring), whooshby (a queen's glide past), gatelit / medal (the Gate and its medallions Q R B N), morph (the hat
// becomes a horse head; light: the Gate turns a kid into a queen), chessclock (the monument's plunger), fogroll (the Fog moves;
// away: it slides back), leap / land (the jumps), chant (the kids' QUEEN! chant, a bed), fireworks (a bed), the amb kinds
// town_day / town_grey / town_night / town_dusk / living / living_eve.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE SOUND IS AUTHORED (docs/shotlist.md "Sound" lines; STYLE_REF8 2.5):
//  * Every cue is tied to a WORD of the voice (build/timing.json), to a sub-shot cut, to a point between two words, or to a
//    line start. NEVER to absolute seconds: it re-times with the voice (the Piper placeholder or the user's recording).
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time. Every
//    object cue names its SOURCE in SRC (E.SET handle paths, node names, regexes on object names, character ids). The dry run
//    checks the source's points against the frustum and, for one-shots, a ray from the lens (a wall in between = not seen).
//    A cue whose source is not in frame is dropped and listed in window.SND_REPORT + one console warning.
//    THE TWELVE DONGS are the tower's bell: they sound only with the tower (or its chime ring) in frame. The narrator says
//    "DONG" himself, so a DONG without the tower in frame is simply the voice. Act authors: keep the tower in frame on DONG.
//  * Non-diegetic (no source), r8: subrumble (the hook, 0.4-2.4 s), subboom (the climax: riser -> the hard cut on "The ring
//    closed" -> sub hit on "closed" with the one shake), riser (RISERS: into the hard cut nearest each anchor). No stings,
//    swells, drones, rushes, ticks or pings.
//  * cues.js OWNS THE SOUND (one place, every object cue gated). Cues an act pushes in its events(H) are NOT mixed: they are
//    listed in window.SND_ACT_IGNORED and one console warning, so nothing ungated reaches the mix and nothing is doubled.
//    Set ACT_CUES = 'keep' below to let them through.
//  * Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.
// ---------------------------------------------------------------------------------------------------------------------

// sound SOURCES. set: E.SET handle paths ('chess.o' ok; arrays of objects ok) · node: object names inside the placed GLBs ·
// rx: regexes on any object's name · ch: character ids · maxD: metres from the lens
import { surface } from './sets.js';
const KIDS = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17'];
const SRC = {
  tower: { set: ['tower', 'ring'], node: ['TowerFace'], maxD: 170 },                     // the clock tower + its chime ring (bulbs)
  gate: { set: ['gate'], node: ['Medallion_Q', 'Medallion_R', 'Medallion_B', 'Medallion_N', 'Veil'], maxD: 90 },
  pawns: { set: ['pawns'], rx: [/^StonePawn\d+$/], maxD: 70 },                            // the Fog's 12 stone pawns
  chess: { set: ['chess.o', 'chess.plungerTown', 'chess.plungerFog'], maxD: 55 },         // the chess-clock monument
  fog: { set: ['fog'], maxD: 420 },
  ball: { rx: [/^(Ball|ToyBall|RubberBall|A1Ball|a1_ball)$/], maxD: 35 },                 // the ball of S18 (not built yet)
  fireworks: { rx: [/^(Fireworks?|FW_|Firework_)/], maxD: 900 },                         // the New Year fireworks (not built yet)
  adults: { ch: ['c0', 'c1', 'c2', 'c5', 'c6', 'c7', 'mom', 'dad'], maxD: 60 },
  kids: { ch: KIDS, maxD: 45 },
  queens: { ch: ['r0', 'r1', 'r2', 'r3', 'r4', 'r5'], maxD: 60 },
  kyleRing: { ch: ['kyle'], set: ['pawns'], maxD: 60 },                                  // Kyle or the ring he hits
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line (0-based). at: 'word' | 'word#n' | ['word', dt] | number (fraction of the voiced line) | { start: dt }
// (the line's shot start) | { end: dt } (the end of the voice) | { sub: k, w: 'cutword', dt } | { next: dt } (the next line's
// start) | { from: a, to: b, f, dt } (a point between two anchors) | { line: j, w: 'word', dt } (a word of another line).
// src: a SRC key or C('id'...). proxy: SRC keys standing in while the source is not in the world yet (only then).
// within: [from, to] -> a one-shot at the first frame inside the window with the source in frame (minus lead s): a mover
// entering the shot (Kyle's glide). while: [from, to] -> the cue lasts while the source is in frame (cut at the edges); phase: an anchor, passed as `off` (the
// seconds since it) so a bed in pieces carries on its rhythm (the chant). to: an anchor -> dur = to - at (+ dur extra).
// fit: true -> the sound is cut (0.12 s fade) at the next cut. Extra fields pass to audio.py: g, dur, soft, n, spread, big,
// light, away, hi, heavy, per.
// r8 (STYLE_REF8 2.5): FEW, BIG story sounds, only on picture events whose object is on screen.
const DONG_AT = [[17, 'dong'], [19, 'dong'], [22, 'dong'], [24, 'dong'], [24, 'dong#1'], [24, 'dong#2'], [26, 'dong'], [29, 'dong'], [30, 'dong'],
  [31, 'dong'], [33, 'dong'], [34, 'dong']];
const OBJ = [
  // ACT 1: the board, the rule, the Gate, the queens, Daniel, the crowns, the Fog's game, Horsey
  { i: 2, at: ['freeze', 0.02], id: 'frost', g: 0.8, src: 'adults' },                                     // S03: the grown-ups freeze
  { i: 3, at: ['any', -0.15], id: 'morph', light: true, g: 0.55, src: 'gate' },                           // S05: the veil flashes, a kid comes out a queen
  { i: 4, at: ['queens', 0.05], id: 'whooshby', dur: 0.6, g: 0.7, src: 'queens' },                        // S06: the queens zoom off down their files
  { i: 4, at: ['queens', 0.32], id: 'whooshby', dur: 0.7, hi: 0.6, g: 0.5, src: 'queens' },
  { i: 5, within: [['kyle', -1.0], ['tonight', -0.4]], lead: 0.25, id: 'whooshby', dur: 0.9, hi: 0.7, g: 0.55, src: C('kyle') }, // S07: Kyle glides in (as he enters the frame)
  { i: 6, at: ['crown#2', 0.14], id: 'clink', g: 0.45, src: C('dan') },                                   // S11: the third crown on the stack
  { i: 8, at: 'moves', id: 'chessclock', g: 0.9, src: 'chess' },                                          // S13: the plunger goes down on "moves"
  { i: 8, at: ['moves', 0.06], id: 'fogroll', dur: 1.7, g: 0.8, src: 'fog' },                             //      and the Fog rolls
  { i: 10, at: 'chime', id: 'dong', soft: true, g: 0.5, src: 'tower' },                                   // S16: one soft chime, the tower face
  { i: 11, at: ['through', 0.05], id: 'stoneset', n: 1, spread: 0.01, g: 0.45, src: 'ball' },             // S18: the ball stops dead on the stone
  // ACT 2: midnight, the ring, Kyle's hit, the Gate, the chant, the chimes
  ...DONG_AT.map(([i, w]) => ({ i, at: w, id: 'dong', g: 1.0, src: 'tower' })),                          // the twelve DONGs (tower in frame)
  { i: 18, at: ['rolled', -0.35], to: ['ringed', 0.1], id: 'stoneroll', n: 4, g: 0.9, src: 'pawns' },     // S26: the stone pawns roll in...
  { i: 18, at: ['ringed', 0.02], id: 'stoneset', n: 6, spread: 0.26, g: 0.9, src: 'pawns' },             //      ...and stand round Mia
  { i: 19, within: [['zoomed', -0.5], { line: 20, w: 'hit', dt: -0.7 }], lead: 0.1, id: 'whooshby', dur: 0.8, g: 0.75, src: C('kyle') }, // S27: Kyle zooms down the file
  { i: 20, at: 'hit', id: 'bonk', g: 1.0, src: 'kyleRing' },                                              // S28: he hits the ring (crash-in, no shake)
  { i: 20, at: ['hit', 0.55], id: 'bodyfall', g: 0.55, src: C('kyle') },                                  //      and lands on his back
  { i: 22, at: ['lit', -0.05], id: 'gatelit', g: 0.9, src: 'gate' },                                      // S30: the Gate lights up
  { i: 22, at: ['queen', -0.04], id: 'medal', n: 0, g: 0.8, src: 'gate' },                                //      Queen. Rook. Bishop. Knight. (each medallion)
  { i: 22, at: ['rook', -0.04], id: 'medal', n: 1, g: 0.8, src: 'gate' },
  { i: 22, at: ['bishop', -0.04], id: 'medal', n: 2, g: 0.8, src: 'gate' },
  { i: 22, at: ['knight', -0.04], id: 'medal', n: 3, g: 0.8, src: 'gate' },
  // S31-S38: the kids chant QUEEN (with the voice's QUEENs, then on), only while kids are in frame; it stops dead on "The
  // chanting stopped" (S38 is silent kids)
  { i: 23, while: [['queen', -0.06], { line: 27, w: 'the', dt: -0.04 }], phase: ['queen', -0.06], id: 'chant', g: 0.9, src: 'kids', perW: ['queen', 'queen#2'] },
  // ACT 3: the Knight, the reveal, the jumps (detected from Daniel's feet, below), the climax, the Fog slides back
  { i: 26, at: ['knight', -0.04], id: 'medal', n: 3, big: true, g: 1.0, src: 'gate' },                    // S36: medallion N flares
  { i: 27, at: ['became', -0.3], id: 'morph', g: 1.0, src: C('dan') },                                    // S37: the pawn hat becomes a horse head
  { i: 34, at: ['closed', 0.0], id: 'stoneslam', g: 1.0, src: 'pawns' },                                  // S47: THE RING CLOSED (+ sub hit + the shake)
  { i: 35, at: ['slid', -0.05], id: 'fogroll', away: true, dur: 2.4, g: 1.0, src: 'fog' },                // S48: the Fog slides back a street
];
const ACT_CUES = 'ignore';
// Daniel's jumps (dry run): airborne = his lowest foot more than JUMP.h above the ground for at least JUMP.min s. A takeoff
// (leap) just before, a landing (land) on touchdown, a pass whoosh at the apex of the long ones; each only with him in frame.
// heavy: with Mia on his back (lines 32-38: the escape and after). The kid hop of line 1 and the couch jump of line 12 count.
const JUMP = { ids: ['dan'], h: 0.35, min: 0.22, apexWhoosh: 0.75 };
// the New Year fireworks (act3: in-world additive THREE.Points bursts from "closed"): every burst that lights up IN FRAME gets a
// pop (a thump + its crackle, on the bed bus), level by its distance. Read off the points themselves: a burst = the points that
// turn from dark to lit in the same frame, clustered by position. From FW.from (line, word) on.
const FW = { from: [34, 'closed'], maxD: 400, minPts: 6 };
// non-diegetic, r8: risers (0.35-0.45 s, peaking on the cut) into the hard cut nearest each anchor (within 0.3 s): the Gate
// (S05), Mia (S15), midnight (S24), "Horses jump over stuff" (S35), the horse head (S37), THE RING CLOSED (S47, the climax)
const RISERS = [[3, { start: 0 }, 0.4], [9, 'this', 0.4], [16, { start: 0 }, 0.4], [25, { start: 0 }, 0.35], [27, { start: 0 }, 0.4], [34, 'the', 0.45]];
// the town's beds by look (matched on the look's NAME, so the acts' own looks count too)
const AMB_IN = [[/sunset|evening|eve|dusk|golden/i, 'living_eve'], [/night|moon|dark/i, 'town_night']];
const AMB_OUT = [[/midnight|night|moon|dark/i, 'town_night'], [/grey|gray|fog|lore|overcast/i, 'town_grey'], [/sunset|dusk|golden|evening/i, 'town_dusk']];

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
  if (a.sub !== undefined) {
    const L = H.E.SUBS[j]; let t;
    if (L && L[a.sub]) t = H.sub(j, a.sub);
    else if (a.w) t = wordT(H, j, a.w) - 0.04;
    else if (a.u !== undefined) t = H.shotStart(j) + a.u * (shotEnd(H, j) - H.shotStart(j));
    else t = H.L(j).start;
    return t + (a.dt || 0);
  }
  if (a.w !== undefined) return wordT(H, j, a.w) + (a.dt || 0);
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return Math.min(H.TOTAL, H.L(j).end + a.end);
  return H.L(i).start;
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function indexNodes(E, names) { const out = {}; E.scene.traverse(n => { if (names.has(n.name)) (out[n.name] = out[n.name] || []).push(n); }); return out; }
function setHandle(E, path) { let v = E.SET; for (const k of path.split('.')) { v = v && v[k]; } return v; }
// sample points of a mesh (world space): its bounding-box centre and a 2 x 2 x 2 grid on the box (6 x 4 x 6 for big
// things), pulled 10 % in; the local grid is cached on the geometry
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
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  // the dry run never renders, so nothing has refreshed the world matrices: refresh them once per dry-run frame that casts a ray
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isReflector) S.occ.push(o); }); } // no skinned raycasts (slow; bodies never hide a source)
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.isReflector || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Fog|Veil|Glow|Shaft|Moon|Sky/i.test(o.name)) continue; // glass, the Fog's volume, the Gate's veil, glow cards: seen through
    return true;
  }
  return false;
}
function ptsSeen(E, H, pts, maxD, occ, own) { // occ: at most 12 rays per call (a big source has many points in view)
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
function meshNear(E, H, m, maxD) { // cheap reject: the mesh's bounding sphere is farther than maxD
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  m.updateWorldMatrix(true, false); _sp.c = _sp.c || new E.THREE.Vector3();
  const c = _sp.c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld), r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis();
  return c.distanceTo(H.camera.position) - r < maxD;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0, 2.15].map(y => p.clone().setY(p.y + y * s));
  // + the body's own box (centre and 8 corners pulled in): a character lying flat / sitting / mid-jump is not a column
  S.box = S.box || new E.THREE.Box3(); S.box.setFromObject(ch.g); if (!S.box.isEmpty()) { const b = S.box, c = b.getCenter(new E.THREE.Vector3()); pts.push(c);
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new E.THREE.Vector3(x, y, z).lerp(c, 0.25)); }
  return ptsSeen(E, H, pts, maxD, occ, own);
}
function resolve(E, spec) { // what of this source exists in the world: its meshes (handles, nodes, regex matches), points, characters
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const k of spec.set || []) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  for (const k of spec.node || []) for (const n of S.nodes[k] || []) addObj(n);
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length);
  return r;
}
function srcSeen(E, H, r, occ) { // memoised per dry-run frame (several cues share a source)
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD), occ)) return true;
  return false;
}
function merge(rs) { // a source OR-ed with its proxies
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  const names = new Set(); for (const s of Object.values(SRC)) for (const n of s.node || []) names.add(n);
  S = { nodes: indexNodes(E, names), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(),
        cues: [], report: [], pushed: [], missingWords: [], ms: 0, air: {}, jumps: [], fw: [], fwLit: new Map() };
  // every H.push before beats() starts comes from an act's events(H) (the engine's own beds do not use H.push): held back
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    // a proxy stands in ONLY while the source is not in the world yet
    const ps = (c.proxy || []).map(p => R[p] || resolve(E, { ch: [p] }));
    const use = src.exists ? merge([src]) : merge(ps);
    const via = src.exists ? 'source' : (ps.some(r => r.exists) ? 'proxy' : 'source');
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const win = c.within ? [anchor(H, c.i, c.within[0]), anchor(H, c.i, c.within[1])] : null;
    const t = w ? w[0] : win ? win[0] : anchor(H, c.i, c.at);
    const extra = {};
    if (c.to) extra.dur = +Math.max(0.3, anchor(H, c.i, c.to) - t + (c.dur || 0)).toFixed(3);
    if (c.perW) extra.per = +((anchor(H, c.i, c.perW[1]) - anchor(H, c.i, c.perW[0])) / 2).toFixed(3);
    const word = typeof c.at === 'string' ? c.at : Array.isArray(c.at) && typeof c.at[0] === 'string' ? c.at[0] : c.while ? '(while)' : c.within ? '(enters frame)' : '';
    S.cues.push({ c, use, via, t, w, win, extra, word, phase: c.phase ? anchor(H, c.i, c.phase) : null, seen: false, runs: [], run: null,
      src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R;
  S.v = new E.THREE.Vector3();
  S.fwT0 = anchor(H, FW.from[0], FW.from[1]);
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
// the lowest foot of a character above the ground under it (world units; the legs' local foot point (0, -2, 0) as the
// engine's footsteps use it)
function footLift(E, ch) {
  ch.g.updateMatrixWorld(true); let lo = Infinity;
  for (const leg of ['LegL', 'LegR']) { const b = ch.P && ch.P[leg]; if (!b) continue; S.v.set(0, -2, 0); b.localToWorld(S.v); lo = Math.min(lo, S.v.y); }
  if (lo === Infinity) return 0;
  const gy = E.SET && E.SET.groundY ? E.SET.groundY(S.v.x, S.v.z) : 0;
  return lo - gy;
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
  if (E.scene.onBeforeRender) try { E.scene.onBeforeRender(null, E.scene, H.camera); } catch (e) { /* a hook that needs the renderer */ }
  for (const q of S.cues) {
    if (q.w) { // while-cue: runs of frames with the source in frame inside [w0, w1)
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      const ok = S.all || (q.use && srcSeen(E, H, q.use, false));
      if (ok) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.win) { // one-shot at the first frame of the window with the source in frame
      if (q.seen || t < q.win[0] || t > q.win[1]) continue;
      if (S.all || (q.use && srcSeen(E, H, q.use, true))) { q.seen = true; q.t = Math.max(q.win[0], t - (q.c.lead || 0)); }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue; // one-shot: the source must be in frame (and not hidden) around the word
    if (S.all || (q.use && srcSeen(E, H, q.use, true))) q.seen = true;
  }
  fwDry(E, H);
  // Daniel's jumps: airborne runs of his lowest foot, with whether he was in frame at takeoff / apex / landing
  for (const id of JUMP.ids) {
    const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) { S.air[id] = null; continue; }
    const h = footLift(E, ch), A = S.air[id];
    const seen = S.all || chSeen(E, H, id, 60, false);
    if (h > JUMP.h) {
      if (A && A.n === H.n - 1 && A.key === H.key.split(':')[0]) { A.n = H.n; A.e = t; if (h > A.top) { A.top = h; A.apex = t; A.seenApex = seen; } }
      else S.air[id] = { id, s: t, e: t, n: H.n, top: h, apex: t, line: H.i, key: H.key.split(':')[0], seenUp: seen, seenApex: seen,
        surf: surfAt(E, ch) };
    } else if (A && A.n === H.n - 1) {
      A.land = t; A.seenDown = seen; A.surfDown = surfAt(E, ch); if (A.e - A.s >= JUMP.min) S.jumps.push(A); S.air[id] = null;
    } else S.air[id] = null;
  }
}
function surfAt(E, ch) { try { return surface(ch.g.position, E, ch); } catch (e) { return null; } }
function fwPoints(E) { // the fireworks: additive vertex-coloured Points (never the engine's lamp glows: those are sprites / meshes)
  const out = []; E.scene.traverse(o => { if (o.isPoints && o.material && o.material.vertexColors && o.material.blending === E.THREE.AdditiveBlending && o.geometry.attributes.color) out.push(o); });
  return out;
}
function fwDry(E, H) {
  if (H.t < S.fwT0) return;
  if (!S.fwPts) S.fwPts = fwPoints(E);
  for (const o of S.fwPts) {
    if (!shown(o)) continue;
    const P = o.geometry.attributes.position.array, Cc = o.geometry.attributes.color.array, n = P.length / 3;
    let prev = S.fwLit.get(o); if (!prev || prev.length !== n) { prev = new Uint8Array(n); S.fwLit.set(o, prev); }
    const fresh = [];
    for (let k = 0; k < n; k++) { const lit = Cc[3 * k] + Cc[3 * k + 1] + Cc[3 * k + 2] > 0.05 ? 1 : 0; if (lit && !prev[k]) fresh.push(k); prev[k] = lit; }
    const cl = []; // cluster the newly lit points (one burst each)
    for (const k of fresh) { S.v.set(P[3 * k], P[3 * k + 1], P[3 * k + 2]); let c = cl.find(c => c.p.distanceTo(S.v) < 25); if (!c) cl.push(c = { p: S.v.clone(), n: 0, s: new E.THREE.Vector3() }); c.n++; c.s.add(S.v); }
    for (const c of cl) { if (c.n < FW.minPts) continue; c.s.multiplyScalar(1 / c.n); const d = c.s.distanceTo(H.camera.position);
      S.fw.push({ t: H.t, d: +d.toFixed(1), seen: S.all || (H.inView(c.s) && d < FW.maxD) }); }
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', L = E.curLook || {}, night = !!L.night;
  if (L.indoor || H.indoor) { const m = AMB_IN.find(([re]) => re.test(lk)); st.amb = m ? m[1] : night ? 'town_night' : 'living'; st.crowd = ''; }
  else { const m = AMB_OUT.find(([re]) => re.test(lk)); st.amb = m ? m[1] : night ? 'town_night' : 'town_day'; }
  // the grown-ups are frozen at midnight until the Fog takes nobody (line 35): no murmur from them; after it, the town wakes
  if (night && !L.indoor) st.crowd = H.i >= 35 && st.crowd ? 'end' : '';
  st.lake = false; st.fire = false;
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}, tol = 0.3) => { if (!has(id, t, tol)) H.push(t, id, o); };
  const CUTL = (H.E.CUTS && H.E.CUTS.length) ? H.E.CUTS : null;
  const cuts = [];
  if (CUTL) for (const c of CUTL) cuts.push(c.t);
  else for (let i = 0; i < H.TIMING.timing.length; i++) { const L = H.E.SUBS[i]; if (L && L.length) for (const o of L) cuts.push(H.shotStart(i) + o.t0); else cuts.push(H.shotStart(i)); }
  cuts.push(H.TOTAL); cuts.sort((a, b) => a - b);
  const cutAfter = t => cuts.find(c => c > t + 1e-3) ?? H.TOTAL;
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'soft', 'n', 'spread', 'big', 'light', 'away', 'hi', 'heavy', 'per']) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);

  // ---- non-diegetic (r8, STYLE_REF8 2.5): the hook's sub rumble, the climax sub hit, risers into a few reveal cuts ----
  put(0.4, 'subrumble', { dur: 2.0, g: 1.0 });                        // S01: the opening sub rumble (all weight below 60 Hz)
  const tc = W(34, 'closed');                                         // S47: riser -> hard cut on "The" -> sub hit + the shake on "closed"
  put(tc, 'subboom', { g: 1.0 });
  S.risers = [];
  if (CUTL) for (const [i, a, d] of RISERS) {
    const ta = typeof a === 'string' ? W(i, a) : anchor(H, i, a);
    let best = null; for (const c of CUTL) if (!c.dis && Math.abs(c.t - ta) < 0.3 && (!best || Math.abs(c.t - ta) < Math.abs(best.t - ta))) best = c;
    if (!best) { S.risers.push({ line: i, at: a, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'pushed' });
  }

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c), ...q.extra };
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      // pieces closer than 0.15 s join (a one-frame flicker of the source at a cut is not a gap)
      const rr = []; for (const r of q.runs) { const p = rr[rr.length - 1]; if (p && r.s - p.e < 0.15) p.e = r.e; else rr.push({ ...r }); }
      const ok = rr.filter(r => r.e - r.s >= 0.2);
      for (const r of ok) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur, ...(q.phase !== null ? { off: +(r.s - q.phase).toFixed(3) } : {}) }, 0.05); }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: ok.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: ok.length ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
      if (!ok.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : base, 0.05); else skipped++;
    S.report.push({ line: c.i, word: q.word, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }
  // ---- Daniel's jumps (read off his feet in the dry run) ----
  S.jumpRep = [];
  for (const j of S.jumps) {
    const heavy = j.line >= 32 ? 0.9 : 0.5, wood = (j.surfDown || j.surf) === 'wood';
    if (j.seenUp) put(j.s - 0.04, 'leap', { g: 0.8 }, 0.1);
    if (j.e - j.s >= JUMP.apexWhoosh && j.seenApex) put(j.apex - 0.3, 'whooshby', { dur: 0.6, hi: 0.5, g: 0.4 }, 0.1);
    if (j.seenDown) put(j.land, 'land', { heavy, wood, g: wood ? 0.6 : j.top > 3 ? 1.0 : 0.8 }, 0.1);   // indoors (the couch hop) softer; the big L jumps full
    S.jumpRep.push({ id: j.id, line: j.line, up: +j.s.toFixed(2), apex: +j.apex.toFixed(2), down: +j.land.toFixed(2), top: +j.top.toFixed(2), seen: [j.seenUp, j.seenApex, j.seenDown].map(Number).join('') });
  }

  // ---- the fireworks: a pop per burst seen lighting up (a burst far off is quieter and duller) ----
  let fwN = 0;
  for (const b of S.fw) if (b.seen) { put(b.t, 'fwpop', { g: +Math.min(1, Math.max(0.3, 70 / b.d)).toFixed(2), far: +Math.min(1, b.d / 150).toFixed(2) }, 0.02); fwN++; }
  window.SND_FW = { bursts: S.fw.length, seen: fwN };

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_RISERS = S.risers; window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_JUMPS = S.jumpRep;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

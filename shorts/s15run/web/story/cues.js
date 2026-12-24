// s15 "Never Stop Running" - SOUND CUES (the sound part), the s12 / s14 way (every object cue gated on the screen).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of the cast it
// hears walk()ing, one ambience bed per run of frames with the same `st.amb`, and the r8 cut sounds (a cut_hit sub thump on
// every hard cut, a cut_air lead-in, a riser where a sub-shot says `riser`). This file adds:
//   dry(E, H)           every dry-run frame: (1) THE TOWN, read off the screen and the motion model (m15/motion15.js, pure in t):
//                       what kind of place the frame is (running by day / the hill / the night run / a flashback / the storm
//                       memory / INSIDE THE CLOUD / the stopped town / the blue end), the town's speed vTown(t), how near the
//                       lens is to the convoy and to the cloud front, whether a wheeled house is in frame and near, whether
//                       runners are in frame close by; (2) the object one-shots, gated on their source being in frame.
//   ambience(E, H, st)  per frame: the quiet bed of the place (r15_day / r15_night / r15_in / r15_still / r15_blue / r15_flash /
//                       r15_storm), src/audio.py s15_amb.
//   beats(E, H)         once, after the dry run: THE TOWN BED ('run15': one piece per run of frames of the same kind, with 20 Hz
//                       envelopes: speed v, town nearness lv, thunder level th, cloud nearness cl, wheels in frame wl, runners
//                       in frame pp), THE ECHO (the last roll of the "thunder" after the town stops, cut dead on "quiet"), the
//                       non-diegetic weights (whoosh + hit on the 7 crash-ins, risers into "I turned around" and "STOP!", the
//                       low sting under "dark shape", the sepia tape warble), the music automation ('music_gate': the 0.5 s
//                       hole after "turned", the silence after "STOP!" until the wind, the lifts on "Grandpa" / "smiled") and
//                       every object cue whose source was seen in frame.
//
// THE ONE IDEA OF THE SOUND: the "thunder" is the town's own feet. src/audio.py renders ONE feet texture (a carpet of running
// feet on the dirt road) and the thunder is that same texture heard from far / from inside the dust (low-passed, smeared, rolling).
// It follows vTown(t): it speeds up on "run faster", slows and gets heavier on the steepest hill, drops on "STOP!" (the
// thunder layer -5 dB: the town hears it), dies with the wheels as the town stops ("Dad stopped"), and its last echo rolls
// round the hills and is cut DEAD on "quiet" (line 35). Then only a soft wind, the music out, until the sky turns blue (birds).
//
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s15 there (the "s15" block, all synthesized + the shared CC0
// sfx/): run15 (bed), echo15, whistle15 (teach / dan / answer / buried), toe15, tumble15, dust15 (a dust roll swallowing),
// screams15, grunt15, wcreak15 (a long wheel / axle creak), groan15 (the wheels groaning to a stop), taps15 (stick taps of
// the limp), rungs15, roof15, land15, knee15, throw15, boot15, sting15, warble15, swell15 (the thunder swelling = the feet),
// snowsh15, bird15, hug15, closefeet15, and the amb kinds r15_*. crunch, snore, gasp, gasp1, sparkle, laugh, giggle, kids,
// thunder, zoom, hit, whoosh, riser, music_gate are older blocks' (music_gate: the s15 block adds it).
//
// HOW THE SOUND IS AUTHORED (as s8 / s11 / s12 / s14):
//  * Every cue is tied to a WORD of the voice (build/timing.json: the user's recording), a point between words, or a shot start.
//    NEVER absolute seconds: it re-times with the voice. The town bed is a pure function of t (motion15) and the lens.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's word (SRC: node
//    name patterns of the m15 world, characters, the crowd). 'while' cues last as long as their source stays in frame. Cues
//    marked nd: true are NOT object sounds and are not gated: the non-diegetic weights, two story sounds whose source is
//    deliberately unseen ("something whistled back", line 22, the answer from the murk; the memory screams of line 28), and the
//    red-snow shimmer (line 36: the snow fills every frame from "fell").
//  * lead: the cue is pushed `lead` s BEFORE its word; the gate is checked AT THE WORD.
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.
//  * Reports (after the dry run): window.SND_REPORT (every object cue: pushed / not in frame / no source), SND_TOWN (the bed
//    runs), SND_RISERS, SND_CRASH, SND_MUSIC, SND_MISSING_WORDS.
import * as MO from './m15/motion15.js';

// sound SOURCES. set: E.SET handle paths · rx: node-name patterns · ch: character ids · crowd: the extras · maxD: units
const SRC = {
  houses: { rx: [/^house_[AB]\d$/], maxD: 70 },            // the wheeled houses (world15 / convoy15 groups)
  cart: { rx: [/^breadcart$/], maxD: 50 },                 // the baker's bread cart
  cloud: { fn: E => cloudPts(E), maxD: 4000 },             // the red wall (points on its front + the base dust) / the murk inside
  rock: { rx: [/t15_rock/], maxD: 30 },                    // the rock (line 14)
  crowd: { crowd: true, maxD: 60 },                        // the running town (the extras)
  shape: { fn: E => gpaPts(E), maxD: 80 },                // Grandpa, or the dark shape he is before line 24 (cloud15 makeShape)
};
// the cloud's points this frame (motion15, pure in t): across its front at sCloud(t) up to 70 u high, and the base dust rolling
// up to 24 u ahead of it on the road; inside the murk (a cloud look) it is all round the lens
// Grandpa's points: his figure, or (shape mode: the real figure hidden, black proxies drawn in 'shape15') where it stands
function gpaPts(E) {
  const ch = E.CH.gpa; if (!ch || !ch.g.userData.active) return [];
  let shape = false; if (!ch.g.visible) { const G = E.scene.getObjectByName('shape15'); if (G) G.traverse(n => { if (n.isMesh && n.visible && n !== G) shape = true; }); }
  if (!ch.g.visible && !shape) return [];
  const p = ch.g.position, s = ch.g.scale.y || 1; return [0.5, 1.0, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s));
}
function cloudPts(E) {
  const T = E.THREE, t = S.t, M = S.M, out = [];
  if (S.inside) { const f = new T.Vector3(0, 0, -6).applyQuaternion(S.cam.quaternion); return [S.cam.position.clone().add(f)]; }
  if (M.sinkK(t) > 0.97) return out;
  const sc = M.sCloud(t);
  for (const ds of [0, 8, 16, 24]) for (const x of [-30, -15, -6, 0, 6, 15, 30]) { const r = MO.roadAt(sc + ds, x); for (const y of ds ? [0.6, 2.5] : [2, 12, 30, 60]) out.push(new T.Vector3(r.x, r.y + y, r.z)); }
  return out;
}
const C = (...ids) => ({ ch: ids });
const ND = true;

// OBJECT cues, per line (0-based = timing.json i). at: 'word' | 'word#n' | ['word', dt] | number (fraction of the voiced line) |
// { start: dt } (the line's shot start) | { end: dt } (the end of the voice) | { next: dt } (the next line's start).
// src: a SRC key or C('id'...). proxy: SRC keys / characters standing in only while the source is not in the world.
// while: [from, to] -> lasts while the source is in frame (dur). fit: true -> cut (0.12 s fade) at the next cut.
// occ: false -> gate without the occlusion ray. nd: true -> not gated (see above). Extra fields pass to audio.py.
const OBJ = [
  // ACT 1: the running town, the cloud, the shape, the rule, Daniel, Mia, Dad, Grandpa's flashback, the whistle, the bread, the hill
  { i: 1, at: ['eat', 0.12], id: 'crunch', bite: true, g: 0.8, occ: false, src: 'crowd' },              // an eater bites his bread running
  { i: 1, at: ['sleep', 0.2], id: 'snore', dur: 0.8, g: 0.55, occ: false, src: 'crowd' },               // a sleeper snores, running
  { i: 1, at: ['push', -0.05], id: 'grunt15', g: 0.9, occ: false, src: 'crowd' },                       // the pushers heave
  { i: 1, at: ['houses', -0.1], id: 'wcreak15', dur: 1.2, occ: false, src: 'houses' },                  // the axle groans under it
  { i: 2, at: ['big', -0.35], id: 'swell15', kind: 'out', dur: 1.6, occ: false, src: 'cloud' },         // "as big as the sky": the rumble swells
  { i: 2, at: ['monster', -0.05], id: 'swell15', kind: 'roar', dur: 1.4, g: 0.9, occ: false, src: 'cloud' }, // the wall roars on "monster"
  { i: 3, at: ['faster', -0.1], id: 'gasp', g: 0.45, occ: false, src: 'crowd' },                        // they see it: a gasp, a spurt
  { i: 4, at: ['takes', -0.2], id: 'dust15', kind: 'gust', occ: false, src: 'cloud' },                  // "the cloud takes you": the dust rolls over the hat
  { i: 8, at: ['he', 0.08], id: 'boot15', occ: false, src: C('dad') },                                   // Dad's boot + the bar creaking (S16)
  { i: 9, at: ['gave', 0.05], id: 'knee15', src: C('gpa') },                                             // the knee gives out
  { i: 9, at: ['swallowed', -0.15], id: 'dust15', kind: 'swallow', occ: false, src: { ch: ['gpa'], fn: E => cloudPts(E), maxD: 4000 } }, // the cloud swallows him (a flashback: the cloud is time-shifted, so Grandpa counts)
  { i: 10, at: ['two', -0.02], id: 'whistle15', kind: 'teach', occ: false, src: C('gpa', 'dan') },       // two short, one long (Grandpa teaching)
  { i: 12, at: ['throws', 0.0], id: 'throw15', occ: false, src: C('baker') },                            // the loaf flies into the dark
  { i: 13, at: ['steepest', -0.1], id: 'wcreak15', dur: 1.8, g: 1.1, occ: false, src: 'houses' },         // the steepest hill: a long heavy creak
  { i: 13, at: ['piggyback', -0.1], id: 'grunt15', kind: 'kid', g: 0.5, occ: false, src: C('dan') },       // Daniel heaving Mia up
  // ACT 2: the rock, Mia rolls into the cloud, MIA!, nobody stops, he turns, runs in, inside, the whistle, the shape, GRANDPA
  { i: 14, at: ['rock', -0.04], id: 'toe15', occ: false, src: C('dan'), proxy: ['rock'] },              // the toe on the rock
  { i: 14, at: ['flew', 0.0], id: 'gasp1', g: 1.1, occ: false, src: C('mia') },                          // Mia gasps, thrown
  { i: 14, at: ['flew', -0.05], id: 'whoosh', g: 0.5, occ: false, src: C('mia') },                       //   over his shoulder
  { i: 14, at: ['off', 0.25], id: 'land15', kind: 'soft', occ: false, src: C('mia') },                   // she lands on the slope
  { i: 15, at: ['rolled', -0.05], id: 'tumble15', dur: 1.5, occ: false, src: C('mia') },                  // she rolls down the hill
  { i: 15, at: ['cloud', -0.25], id: 'dust15', kind: 'swallow', occ: false, src: 'cloud', proxy: ['mia'] }, // right into the cloud
  { i: 19, at: ['screamed', -0.1], id: 'screams15', kind: 'near', occ: false, src: 'crowd' },             // THE TOWN SCREAMED
  { i: 19, at: ['in', -0.1], id: 'dust15', kind: 'swallow', g: 0.8, occ: false, src: C('dan') },          // ...as I ran in
  { i: 20, at: ['thundering', -0.55], id: 'swell15', kind: 'in', dur: 1.9, nd: ND },                       // "Thundering.": a roll swells over him (the feet, far up the hill)
  { i: 21, at: ['two', -0.02], id: 'whistle15', kind: 'dan', occ: false, src: C('dan') },                 // he whistles: two short, one long
  { i: 22, at: ['whistled', 0.05], id: 'whistle15', kind: 'answer', nd: ND },                              // SOMETHING WHISTLED BACK (unseen)
  { i: 23, while: ['out', { next: 0 }], id: 'taps15', occ: false, src: 'shape' },                         // the stick + the limp, closing in
  { i: 24, at: ['grandpa', 0.15], id: 'swell15', kind: 'warm', dur: 2.2, nd: ND },                         // GRANDPA: a warm lift (not a hit)
  { i: 25, at: ['bread', 0.05], id: 'crunch', bite: false, g: 1.1, occ: false, src: C('gpa') },            // the baker's bread in his hands
  { i: 27, at: ['running', -0.6], id: 'swell15', kind: 'in', dur: 2.0, nd: ND },                           // the running town overhead swells...
  { i: 27, at: ['whistle', -0.05], id: 'whistle15', kind: 'buried', nd: ND },                              // ...and buries a faint whistle
  // ACT 3: the memory, GO, out and up, the roofs, STOP!, the town stops, the thunder goes quiet, red snow, blue, the storm, the dust
  { i: 28, at: ['screamed', -0.1], id: 'screams15', kind: 'far', g: 0.8, nd: ND },                         // (his memory) you screamed
  { i: 31, at: ['uphill', -0.2], id: 'wcreak15', dur: 1.6, g: 1.1, occ: false, src: 'houses' },           // pushing uphill, slowly
  { i: 31, at: ['slowly', -0.05], id: 'grunt15', g: 0.9, occ: false, src: 'crowd' },                      //   the pushers strain
  { i: 32, at: ['climbed', 0.05], id: 'rungs15', occ: false, src: C('dan') },                              // up A3's back ladder
  { i: 32, at: ['ran', 0.0], id: 'roof15', occ: false, src: C('dan') },                                    // along the ridge, the leap, A2's ridge
  { i: 33, at: ['jumped', -0.05], id: 'whoosh', g: 0.45, occ: false, src: C('dan') },                     // the jump down...
  { i: 33, at: ['front', 0.0], id: 'land15', kind: 'hard', occ: false, src: C('dan', 'dad') },            // ...lands in front of Dad
  { i: 33, at: ['arms', 0.0], id: 'swish', g: 0.6, occ: false, src: C('dan') },                            // arms out
  { i: 34, at: ['stopped', -0.9], id: 'groan15', occ: false, src: 'houses', proxy: ['dad'] },              // the wheels groan to a stop
  { i: 36, at: ['fell', -0.1], id: 'snowsh15', dur: 3.0, nd: ND },                                         // it fell like red snow (it fills every frame)
  { i: 36, at: ['blue', 0.1], id: 'bird15', nd: ND },                                                       // the first bird
  { i: 37, at: ['storm', -0.05], id: 'thunder', kind: 'big', g: 0.75, nd: ND },                            // a REAL storm (a bright crack: not the feet)
  { i: 37, at: ['town', 0.1], id: 'thunder', kind: 'soft', g: 1.6, nd: ND },                               //   its last roll ("It ended")
  { i: 38, while: [{ start: 0 }, { next: 0 }], id: 'closefeet15', occ: false, src: 'crowd' },              // our running feet, close (the truth)
  { i: 39, at: ['glasses', 0.1], id: 'sparkle', g: 1.2, occ: false, src: C('dan') },                       // the lenses clear
  { i: 40, while: ['up', 'dad'], id: 'taps15', kind: 'walk', occ: false, src: C('gpa') },                  // Grandpa and Mia come up the hill
  { i: 40, at: ['knees', -0.12], id: 'knee15', kind: 'kneel', occ: false, src: C('dad') },                // Dad falls to his knees
  { i: 41, at: ['run', 0.1], id: 'kids', dur: 2.4, g: 0.7, occ: false, src: 'crowd' },                     // we still run (laughing now)
  { i: 41, at: ['toward', -0.05], id: 'hug15', occ: false, src: 'crowd', proxy: ['dad'] },                // ...toward each other: hugs
  { i: 41, at: ['other', 0.05], id: 'laugh', g: 0.8, occ: false, src: 'crowd' },
];
const ACT_CUES = 'ignore';
// THE CRASH-INS (docs/shotlist.md 1.1): a zoom (air rush peaking 0.14 s in) + a hit on the word; risers (0.45 s) into two of them
const CRASH = [[0, 'running'], [2, 'monster'], [16, 'mia'], [18, 'turned'], [24, 'grandpa'], [33, 'stop'], [40, 'smiled']];
const RISE = [[18, 'turned', 0.5], [33, 'stop', 0.55]];
// the beds by look (the sl15 / act looks d15*; the setup placeholders r* as a fallback)
const AMB = [[/flash|sepia/, 'r15_flash'], [/storm/, 'r15_storm'], [/cloud/, 'r15_in'], [/night/, 'r15_night'], [/blue/, 'r15_blue'], [/day|hill/, 'r15_day']];
const MEM = new Set([37, 38]);   // memory lines in a day look after the stop (the town replayed running long ago)
const MEMDAY = new Set([28]);    // line 28: a day look is his memory of the town fleeing (S47)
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
  if (a.next !== undefined) return shotEnd(H, j) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
function wordT(H, i, w) { // H.W, but a word the voice does not have is reported (it would silently fall to mid-line)
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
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
function instPoints(E, H, m) { // an InstancedMesh: ~160 of its instances, nearest the lens first
  if (!m.count) return [];
  const T = E.THREE, a = m.instanceMatrix.array, step = Math.max(1, Math.ceil(m.count / 160)), out = [];
  m.updateWorldMatrix(true, false);
  for (let k = 0; k < m.count; k += step) { const b = k * 16; if (a[b] === 0 && a[b + 5] === 0) continue; out.push(new T.Vector3(a[b + 12], a[b + 13], a[b + 14]).applyMatrix4(m.matrixWorld)); }
  const cp = H.camera.position; return out.sort((p, q) => p.distanceToSquared(cp) - q.distanceToSquared(cp));
}
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass / fx, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isReflector && o.geometry && o.geometry.index !== undefined) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Window|Smoke|Steam|Fire|Glow|Halo|Plume|Sky|Fog|Leaf|Lantern|Spark|Puff/i.test(o.name)) continue;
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
    if (++rays >= 10) return false;
  }
  return false;
}
function meshNear(E, H, m, maxD) {
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  m.updateWorldMatrix(true, false);
  const c = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld), r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis();
  return c.distanceTo(H.camera.position) - r < maxD;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s));
  return ptsSeen(E, H, pts, maxD, occ, own);
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30, fn: spec.fn || null, own: new Set() };
  if (spec.own) { const o = spec.own(E); if (o) o.traverse(n => { if (n.isMesh) r.own.add(n); }); }
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const k of [...(spec.set || []), ...(spec.key ? ['snd.' + spec.key] : [])]) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name)) && !(n.parent && n.parent.name && spec.rx.some(re => re.test(n.parent.name)))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || r.fn);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  if (r.fn && ptsSeen(E, H, r.fn(E), r.maxD, occ, r.own)) return true;
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, m.isInstancedMesh ? instPoints(E, H, m) : meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD), occ)) return true;
  return false;
}
function merge(rs) {
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    fn: (all.find(r => r.fn) || {}).fn || null, own: new Set(all.flatMap(r => [...r.own])), maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(), cues: [], report: [], pushed: [], missingWords: [], ms: 0,
    town: [], M: MO.makeMotion(H.TIMING) };
  S.K = S.M.K;
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  S.crowdIds = Object.keys(E.CH).filter(id => /^[tv]\d+$/.test(id));
  const spec = s => s.crowd ? { ...s, ch: S.crowdIds } : s;
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, { ...spec(s), key: k });
  for (const c of OBJ) {
    if (c.nd) { const g = anchor(H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), src: '-' }); continue; }
    const src = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    const ps = (c.proxy || []).map(p => R[p] || resolve(E, { ch: [p] }));
    const use = src.exists ? merge([src]) : merge(ps);
    const via = src.exists ? 'source' : (ps.some(r => r.exists) ? 'proxy' : 'source');
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const g = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use, via, g, t: w ? w[0] : g - (c.lead || 0), w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R;
  // the house groups (wheels in frame) and the lens-side checks
  S.houses = []; E.scene.traverse(n => { if (n.name && /^house_[AB]\d$/.test(n.name)) S.houses.push(n); });
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
const clamp01 = x => Math.max(0, Math.min(1, x));
// what kind of place this frame is (the look + the line + the time)
function kindOf(E, H, t) {
  const lk = E.curLookName || '', K = S.K;
  if (/flash|sepia/.test(lk)) return 'flash';
  if (/storm/.test(lk)) return 'storm';
  if (/cloud/.test(lk)) return 'in';
  if (/blue/.test(lk)) return 'blue';
  if (MEM.has(H.i) && t > K.quiet) return 'mem';
  if (MEMDAY.has(H.i)) return 'mem';
  if (t >= K.stopped) return 'still';
  if (/night/.test(lk)) return 'night';
  return 'out';
}
// THE TOWN, per frame: [kind, v (speed / V_RUN), lv (lens near the convoy), th (thunder level), cl (lens near the cloud front),
// wl (a wheeled house in frame, near), pp (runners in frame, close)]
function townFrame(E, H, t) {
  const M = S.M, K = S.K, kind = kindOf(E, H, t), cp = H.camera.position;
  let v = 0, lv = 0, th = 0, cl = 0, wl = 0, pp = 0;
  const lat = MO.lateral(cp.x, cp.z), s = MO.sOfU(lat.u), dl = Math.max(0, Math.abs(lat.d) - 9);
  if (kind === 'out' || kind === 'night' || kind === 'still') {
    const sT = M.sTown(t), front = sT + 6, tail = sT - 38, ds = s > front ? s - front : s < tail ? tail - s : 0;
    lv = clamp01(1 / (1 + Math.pow(Math.hypot(ds, dl) / 20, 1.3)));
    v = M.vTown(t) / MO.V_RUN;
    const dc = s - M.sCloud(t); cl = (dc < 0 ? 1 : clamp01(1 / (1 + dc / 22))) * (1 - M.sinkK(t));
  } else if (kind === 'in') { v = M.vTown(t) / MO.V_RUN; lv = 0.45; cl = 1; }
  else if (kind === 'flash' || kind === 'storm' || kind === 'mem') { v = 1; lv = 0.8; cl = kind === 'mem' ? 0.3 : 0.45; }
  else if (kind === 'blue') { v = 0; }
  // the "thunder" (the feet heard as one roll): with the speed; after "STOP!" it drops 5 dB (the town hears him)
  th = (kind === 'in' ? 1 : lv) * Math.min(1, v * 1.15) * (t >= K.stopYell ? 0.56 : 1);
  if (v > 0.02 && kind !== 'in') {
    for (const h of S.houses) {
      if (!shown(h)) continue; const p = h.getWorldPosition(new E.THREE.Vector3()); p.y += 1.2; const d = p.distanceTo(cp);
      if (d < 60 && H.inView(p)) wl = Math.max(wl, clamp01(1.15 - d / 45));
    }
    for (const id of S.crowdIds) {
      const ch = E.CH[id]; if (!ch.g.userData.active || !ch.g.visible) continue;
      const p = ch.g.position.clone(); p.y += 1.4 * (ch.g.scale.y || 1); const d = p.distanceTo(cp);
      if (d < 14 && H.inView(p)) pp = Math.max(pp, clamp01(1.1 - d / 14));
    }
  }
  return [kind, v, lv, th, cl, wl, pp];
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const sig = E.world.children.length + 1000 * E.scene.children.length;
  if (S.sig !== sig) { S.sig = sig; S.occ = null; }
  const t = H.t; S.t = t; S.cam = H.camera; S.inside = /cloud/.test(E.curLookName || '');
  if (H.n % 3 === 0) S.town.push([t, ...townFrame(E, H, t)]);   // 20 Hz
  for (const q of S.cues) {
    if (q.nd) continue;
    const ok = occ => S.all || (q.use && srcSeen(E, H, q.use, occ));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(false)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.g - 0.05 || t > q.g + 0.2) continue;
    if (ok(q.c.occ !== false)) q.seen = true;
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', m = AMB.find(([re]) => re.test(lk));
  let k = m ? m[1] : 'r15_day';
  if (S && k === 'r15_day' && H.t >= S.K.stopped && !(MEM.has(H.i) && H.t > S.K.quiet)) k = 'r15_still';
  if (S && k === 'r15_still' && H.t >= S.K.blue) k = 'r15_blue';   // the sky turned blue: the birds come back
  st.amb = k;
  st.lake = false;   // no lake in this film
  st.crowd = '';     // the town's sound is the run15 bed (no generic murmur)
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}, tol = 0.3) => { if (!has(id, t, tol)) H.push(t, id, o); };
  const CUTL = (H.E.CUTS && H.E.CUTS.length) ? H.E.CUTS : null;
  const cuts = [];
  if (CUTL) for (const c of CUTL) cuts.push(c.t);
  else for (let i = 0; i < H.TIMING.timing.length; i++) cuts.push(H.shotStart(i));
  cuts.push(H.TOTAL); cuts.sort((a, b) => a - b);
  const cutAfter = t => cuts.find(c => c > t + 1e-3) ?? H.TOTAL;
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const OPT = ['g', 'dur', 'kind', 'size', 'big', 'small', 'bite', 'k'];
  const opts = c => { const o = {}; for (const k of OPT) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);

  // ---- THE TOWN BED: one run15 piece per run of frames of the same kind (20 Hz envelopes), cross-faded 0.15 s at a change ----
  const BEDK = { out: 'out', night: 'night', flash: 'flash', storm: 'storm', mem: 'mem', in: 'in' };
  const runs = []; let cur = null;
  for (const [t, kind, v, lv, th, cl, wl, pp] of S.town) {
    const bk = BEDK[kind] || null;
    if (!cur || cur.k !== bk) { if (cur) runs.push(cur); cur = { k: bk, s: t, e: t, env: [] }; }
    cur.e = t + 3 * DT; cur.env.push([+v.toFixed(3), +lv.toFixed(3), +th.toFixed(3), +cl.toFixed(3), +wl.toFixed(3), +pp.toFixed(3)]);
  }
  if (cur) runs.push(cur);
  // the stopped town keeps no feet, but the frames between "STOP!" and the stop are 'out' (the feet die with v), and the
  // ECHO rolls on after the stop: cut DEAD on "quiet" (line 35)
  S.townRuns = [];
  for (const r of runs) {
    if (!r.k || r.e - r.s < 0.1) continue;
    const s = Math.max(0, r.s - 0.08), dur = +(r.e - s + 0.15).toFixed(3);
    H.push(s, 'run15', { kind: r.k, dur, hz: 20, lead: +(r.s - s).toFixed(3), env: r.env });
    S.townRuns.push([+r.s.toFixed(2), +r.e.toFixed(2), r.k, r.env.length]);
  }
  const tq = W(35, 'quiet');
  H.push(K.stopped - 0.25, 'echo15', { dur: +(tq - (K.stopped - 0.25)).toFixed(3) });
  S.echo = { from: +(K.stopped - 0.25).toFixed(2), to: +tq.toFixed(2) };

  // ---- non-diegetic: the crash-ins (zoom + hit), the risers, the sting, the sepia warble ----
  S.crash = [];
  for (const [i, w] of CRASH) {
    const tw = W(i, w), c = hardNear(tw, 0.12);
    H.push(tw - 0.14, 'zoom', { g: 0.8 });
    if (!c) H.push(tw, 'hit', { g: 0.55 });   // a hard cut right on the word already thumps
    S.crash.push({ line: i, w, t: +tw.toFixed(2), hit: !c });
  }
  S.risers = [];
  for (const [i, w, d] of RISE) {
    const tw = W(i, w), c = hardNear(tw, 0.3);
    if (c && c.s && c.s.riser) { S.risers.push({ line: i, w, t: +c.t.toFixed(2), status: 'engine riser' }); continue; }
    const te = c ? c.t : tw; H.push(te - d, 'riser', { dur: d, g: 1.0 }); S.risers.push({ line: i, w, t: +te.toFixed(2), status: c ? 'pushed (cut)' : 'pushed (word)' });
  }
  H.push(W(3, 'dark') - 0.1, 'sting15', {});                                        // "a dark shape": a low tonal sting
  for (const [i, w] of [[7, "grandma's"], [7, 'so']]) { const tw = W(i, w), c = hardNear(tw, 0.35); H.push((c ? c.t : tw) - 0.05, 'warble15', {}); }   // the sepia flashback in / out
  H.push(W(4, 'never') - 0.12, 'whoosh', { g: 0.35 });                              // the rule: a push
  // ---- the music (flat ~10 dB under the voice) and its few moves ----
  const MG = [
    [H.L(11).start - 0.1, H.L(11).end - H.L(11).start + 0.3, -2.5, 0.3, 0.5],        // "Dad hasn't smiled since": a 2 dB dip
    [W(18, 'turned') + 0.12, 0.5, -40, 0.03, 0.35],                                  // a hole after "turned" (0.5 s)
    [W(24, 'grandpa'), 2.0, 3, 0.15, 0.8],                                           // GRANDPA: +3 dB for 2 s
    [W(33, 'stop') + 0.35, tq + 0.6 - (W(33, 'stop') + 0.35), -40, 0.6, 2.6],        // the music out after "STOP!" until after "quiet"
    [W(40, 'smiled'), H.TOTAL - W(40, 'smiled'), 2, 0.6, 0.05],                       // it rises (2 dB) on "smiled"
  ];
  S.music = [];
  for (const [t, dur, db, a, r] of MG) { H.push(t, 'music_gate', { dur: +dur.toFixed(3), db, a, r }); S.music.push([+t.toFixed(2), +dur.toFixed(2), db]); }

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
    if (q.nd) { put(q.t, c.id, base, 0.05); S.report.push({ line: c.i, id: c.id, kind: c.kind, t: +q.t.toFixed(2), word: c.at, status: 'pushed (nd)' }); continue; }
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2);
      for (const r of rr) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur }, 0.05); }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: rr.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: rr.length ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
      if (!rr.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.g) - q.t + 0.1).toFixed(3) } : base, 0.05); else skipped++;
    S.report.push({ line: c.i, id: c.id, kind: c.kind, src: q.src, via: q.via, t: +q.t.toFixed(2), gate: +q.g.toFixed(2), word: c.at, status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_RISERS = S.risers; window.SND_CRASH = S.crash; window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_TOWN = { runs: S.townRuns, echo: S.echo, houses: S.houses.length, crowd: S.crowdIds.length }; window.SND_MUSIC = S.music;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.log(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

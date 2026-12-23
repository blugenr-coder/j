// s14 "Never Climb the Mountain" - sound cues (sound author), the s12 way (s12/web/story/cues.js: every object cue gated on the
// screen). The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of
// everyone walk()ing (surface from sets.js surface()), one ambience bed per run of frames with the same `st.amb`, and the r8
// cut sounds: a cut_hit sub thump on every hard cut (4 in 10 dissolves, -3 dB), a cut_air lead-in, and a riser where a sub-shot
// says `riser` (shotlist: S25 the pool, S35 the eruption). This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum, + a ray
//                       from the lens for one-shots), and the LAVA bed read off the screen (the crater pool / the boiling pool /
//                       the lava river / the hot rocks, while they are in frame inside their windows).
//   ambience(E, H, st)  per frame: the bed of the place by look (the town at night, the flashback hush, the eruption night,
//                       the bedroom, the kitchen morning, the street by day, the path, the rim, the sunrise).
//   beats(E, H)         once, after the dry run: the non-diegetic weights (the hook's sub rumble under the midnight roar, the
//                       climax: riser -> the S35 cut -> the sub boom on "blew" with the one shake; a riser into the reveal
//                       "It was Dad." (line 21)), the lava bed, and every object cue whose source was seen in frame.
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s14 there (the "s14" block, all synthesized + the shared CC0
// sfx/): roar (kind mountain / dragon / small / muffled / far), gulp, lava (bed: pool / boil / river / rocks), rockcrack,
// pebble, eruption, wingflap, flaps, wingsweep, wingsnap, claw_whoosh, dive, lsplash, puff (sneeze / flour / poof / fff),
// firewhoosh, shimmer, tboom, sparkle, coolhiss, spicy, kiss, ticks, fclick, giggle, laugh, grunt, purr, chain, crunch, and the
// amb kinds m_night / m_flash / m_erupt / m_home / m_morning / m_day / m_path / m_crater / m_dawn. catch, gasp1, blanket,
// door_open / door_close, sizzle, rumble are the older blocks'.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE SOUND IS AUTHORED (as s8 / s11 / s12):
//  * Every cue is tied to a WORD of the voice (build/timing.json: the user's recording), a point between words, or a shot start.
//    NEVER absolute seconds: it re-times with the voice.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's word. Every
//    object cue names its SOURCE in SRC (E.SET handle paths, node-name patterns, characters). With no source in the world the
//    cue falls back to its 'proxy' (only then); with neither it is dropped and listed in window.SND_REPORT + a console warning.
//    'while' cues last as long as their source stays in frame.
//  * lead: the cue is pushed `lead` s BEFORE its word (a roar swells for PK s to its peak; the peak lands on the word). The
//    gate is checked AT THE WORD (the peak), not at the push.
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.
// ---------------------------------------------------------------------------------------------------------------------

// the roars' time to peak (src/audio.py PK14): the cue is pushed this much before its word
const PK = { mountain: 1.0, dragon: 0.32, muffled: 1.0, small: 0.22, far: 0.32 };
// sound SOURCES. set: E.SET handle paths ('a.b' ok) · rx: node-name patterns · ch: character ids · maxD: units
const SRC = {
  mountain: { set: ['mountain'], maxD: 1500 },
  dadD: { set: ['dragons.dad.g'], maxD: 600 },                  // the huge red dragon (Dad)
  danD: { set: ['dragons.dan.g'], maxD: 300 },                  // the small blue dragon (Daniel)
  dragons: { set: ['dragons.dad.g', 'dragons.dan.g'], maxD: 600 },
  pool: { set: ['lavaPool'], maxD: 400 },                       // the crater lava
  // the lava river: points along SET.lavaRoute up to the rig's current front (the mesh spans the whole slope: its bbox grid misses
  // the front), only while the rig shows it; its own mesh never occludes them
  river: { fn: E => { const R = E.SET.lavaRiver, c = E.SET.lavaRoute; if (!R || !c || !R.mesh.visible) return [];
    const f = Math.min(1, R.mat.uniforms.uFront.value); return Array.from({ length: 60 }, (_, k) => c.getPointAt(f * (1 - k / 59)).add(new E.THREE.Vector3(0, 1.0, 0))); },
    own: E => E.SET.lavaRiver && E.SET.lavaRiver.mesh, maxD: 500 },
  oldRiver: { set: ['oldRiver.mesh', 'oldFlow'], maxD: 500 },   // the flashback river (50 years ago)
  edge: { set: ['edge'], maxD: 80 },                            // Mia's ledge
  swing: { set: ['swing'], maxD: 80 },                          // the melted swing set
  clock: { set: ['bedClock.g'], maxD: 20 },                     // the bedroom clock (11:59 / 6:00)
  cracks: { set: ['pathCracks'], maxD: 40 },                    // the glowing cracks on the path
  hotRocks: { set: ['hotRocks'], maxD: 80 },                    // the hot rocks with the loaves
  home: { set: ['homeHouse'], maxD: 120 },                      // the family home (the front door)
  stop: { set: ['MAP.LavaStop'], maxD: 60 },                    // where the lava stops (one step from the door)
};
const C = (...ids) => ({ ch: ids });
const D = (...keys) => keys;   // (readability) SRC keys as a proxy list

// OBJECT cues, per line (0-based = timing.json i; SCRIPT.md # = i + 1). at: 'word' | 'word#n' | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) |
// { next: dt } (the next line's start). lead: push this much before `at` (gate stays at `at`).
// src: a SRC key or C('id'...). proxy: SRC keys / characters standing in while the source is not in the world.
// while: [from, to] -> lasts while the source is in frame (dur). fit: true -> cut (0.12 s fade) at the next cut.
// occ: false -> gate without the occlusion ray (in frame is enough). Extra fields pass to audio.py: g, dur, kind, size, big,
// small, bite, both, rate.
const OBJ = [
  // ACT 1: the roaring mountain, the dragon, the burned half, Dad the baker, 11:59, the bread, the brows, the hot hands, the sneeze
  { i: 0, at: 'roars', lead: PK.mountain, id: 'roar', kind: 'mountain', g: 0.62, src: 'mountain' },          // THE MIDNIGHT ROAR (the hook)
  { i: 1, at: 'dragon', lead: PK.far, id: 'roar', kind: 'far', g: 0.75, src: 'dadD' },                       // the silhouette on the rim roars
  { i: 1, at: 'top', id: 'wingflap', size: 1.3, g: 0.8, src: 'dadD' },                                       // a deep wing beat
  { i: 2, while: ['and', { next: 0 }], id: 'lava', kind: 'river', k: 0.6, g: 0.7, src: 'oldRiver' },        // the old river pouring into the town
  { i: 3, at: ['swing', -0.1], id: 'chain', dur: 1.6, fit: true, src: 'swing' },                              // the bent swing chain creaking
  { i: 5, while: [{ start: 0 }, 'he'], id: 'ticks', src: 'clock' },                                           // 11:59: the clock, loud
  { i: 5, at: ['kisses', 0.3], id: 'kiss', src: C('mia', 'dad') },                                            // the goodnight kiss
  { i: 5, at: ['leaves', 0.45], id: 'door_close', g: 0.22, src: { set: ['MAP.BedroomDoor'], ch: ['dad'], maxD: 25 } }, // he goes (the door)
  { i: 6, at: 'roar', lead: PK.muffled, id: 'roar', kind: 'muffled', g: 0.5,  src: C('dan') },               // one minute later: through the glass
  { i: 6, at: ['at', 0.05], id: 'door_open', g: 0.45, src: C('dad') },                                         // sunrise: Dad in at the back door
  { i: 6, at: 'bread', id: 'crunch', bite: false, src: C('dad') },                                            // the basket's crust crackle
  { i: 7, at: ['hilarious', 0.2], id: 'giggle', src: C('mia') },                                              // Mia's giggle
  { i: 8, at: 'feet', id: 'sizzle', dur: 0.7, g: 0.6,  src: C('mia') },                                       // a tiny sizzle (hot like a heater)
  { i: 12, at: ['sneeze', 0.1], id: 'puff', kind: 'sneeze', src: C('dan') },                                  // a little smoke comes out
  // ACT 2: the empty bed, the TURN BACK sign, the climb, the crater, the dragon, the catch, Dad, the eruption, the river, the fire
  { i: 14, at: 'turn', id: 'rumble', dur: 2.2, g: 0.45, fit: true, src: 'mountain' },                         // a far rumble up the path
  { i: 15, at: ['flashlight', -0.05], id: 'fclick', src: C('dan') },                                          // the flashlight clicks on
  { i: 16, at: 'hotter', id: 'rockcrack', big: false, src: C('dan') },                                        // the hot rocks crackle under him
  { i: 17, at: ['gulping', 0.05], id: 'gulp', size: 1.0, src: 'dadD' },                                       // a huge wet gulp
  { i: 18, at: ['edge', 0.1], id: 'pebble', src: 'edge' },                                                    // a pebble into the lava
  { i: 18, at: ['cracked', -0.15], id: 'rockcrack', big: true, src: 'edge' },                                  // THE ROCK CRACKED
  { i: 18, at: ['slipped', 0.1], id: 'gasp1', g: 1.2, src: C('mia') },                                         // she slips
  { i: 19, at: ['spun', -0.12], id: 'claw_whoosh', src: 'dadD' },                                              // the spin, the claw sweeping
  { i: 19, at: ['caught', -0.03], id: 'catch', small: true, g: 0.9, src: C('mia') },                           // caught in one claw
  { i: 20, at: ['got', -0.1], id: 'purr', dur: 1.3, g: 0.7, src: 'dadD' },                                           // "Got you, peanut." (the chest rumbles)
  { i: 21, at: ['flour', 0.05], id: 'puff', kind: 'flour', g: 0.7, src: 'dadD' },                              // the flour on his chest
  { i: 22, at: ['bubbled', -0.2], id: 'rumble', dur: 3.6, g: 0.6, occ: false, src: 'pool' },                 // the rumble rising as it bubbles up
  { i: 23, at: ['blew', -0.03], id: 'eruption', src: 'mountain' },
  { i: 23, at: ['volcano', 0.0], id: 'gasp', g: 0.7, src: C('t3', 't4', 't5') },                                    // (final pass) the panic crowd in the street gasps                                             // AND IT BLEW (+ the subboom, beats)
  { i: 24, at: ['look', 0.1], id: 'grunt', src: 'dadD' },                                                      // the dragon looks away (the kid)
  { i: 25, at: ['where', 0.2], id: 'rumble', dur: 1.3, g: 0.35, fit: true, occ: false, src: C('mom') },                   // Mom asleep: the river muffled through the wall
  { i: 26, at: ['gulped', 0.02], id: 'gulp', size: 1.0, src: 'dadD' },                                         // Dad gulped
  { i: 26, at: ['gulped#1', 0.02], id: 'gulp', size: 1.05, g: 1.05, src: 'dadD' },                             //   and gulped
  { i: 27, at: ['sneezed', 0.05], id: 'puff', kind: 'sneeze', g: 1.2, src: C('dan') },                         // the sneeze (smoke)
  { i: 27, at: ['fire', -0.06], id: 'firewhoosh', src: C('dan') },                                             // ...it was FIRE
  { i: 28, at: { start: 0.05 }, id: 'shimmer', dur: 2.1, src: C('dan'), proxy: ['danD'] },                     // the hands glow, the change building
  { i: 28, at: ['wings', -0.02], id: 'wingsnap', src: C('dan'), proxy: ['danD'] },                              // and I grew wings
  // ACT 3: the blue dragon, swallow with me, the gulps, the lava stops, the night shift, sunrise, Mom, the tuck-in, the bread
  { i: 29, at: ['dragon', -0.05], id: 'tboom', src: 'danD' },                                                  // I was a dragon (the flash)
  { i: 29, at: ['glasses', 0.15], id: 'sparkle', src: 'danD' },                                                // the rings like glasses
  { i: 30, at: 'roared', lead: PK.dragon, id: 'roar', kind: 'dragon', g: 0.82, src: 'dadD' },                          // Dad roared
  { i: 31, at: ['dove', -0.2], id: 'dive', src: 'danD' },                                                      // the dive past the lens
  { i: 31, at: ['swallowed', -0.05], id: 'lsplash', src: 'danD' },                                             // into the lava
  { i: 31, at: ['gulp', -0.02], id: 'gulp', size: 0.55, g: 0.75, src: 'danD' },                                 // Gulp.
  { i: 31, at: ['gulp#1', -0.02], id: 'gulp', size: 0.55, g: 0.75, src: 'danD' },                                 // Gulp.
  { i: 31, at: ['gulp#2', -0.02], id: 'gulp', size: 0.55, g: 0.85, src: 'danD' },                               // Gulp.
  { i: 32, at: ['spiciest', -0.1], id: 'spicy', src: 'danD' },                                                 // the spiciest soup in the world
  { i: 33, at: ['stopped', 0.0], id: 'coolhiss', src: 'river' },                                               // THE LAVA STOPPED (a big hiss)
  { i: 33, at: ['door', 0.1], id: 'coolhiss', small: true, g: 0.8, occ: false, src: 'stop' },                   // a steam wisp at the step
  { i: 34, at: ['fear', 0.05], id: 'gasp', g: 0.6, occ: false, src: C('t1', 't2', 't3', 't4', 't5', ...Array.from({ length: 36 }, (_, k) => 'v' + k)) },   // (final pass) the watching crowd breathes in
  { i: 34, at: 'dad', lead: PK.dragon, id: 'roar', kind: 'dragon', g: 0.7, src: 'dadD' },                          // (final pass) THE ROAR WE ALL FEAR: Dad roaring on screen ('dad' sub)
  { i: 34, at: ['gulping', 0.15], id: 'gulp', size: 1.0, g: 0.9, src: 'dadD' },                                   // (final pass) ...gulping the lava (the rim lens)
  { i: 35, at: ['tucking', -0.2], id: 'wingsweep', src: 'dadD' },                                              // the wings spread over the town
  { i: 36, while: [{ start: 0 }, { next: 0 }], id: 'flaps', size: 0.6, rate: 1.4, both: true, src: 'dragons' }, // two dragons flew home
  { i: 37, at: ['laughed', 0.25], id: 'laugh', src: C('mom') },                                                // Mom laughs
  { i: 37, at: ['eyebrows', 0.25], id: 'puff', kind: 'poof', g: 0.6, src: C('dan') },                         // there go your eyebrows
  { i: 38, while: [{ start: 0 }, 'dad'], id: 'ticks', src: 'clock' },                                          // 6 a.m.
  { i: 38, at: ['tucked', 0.05], id: 'blanket', g: 0.8, src: C('dad', 'dan') },                                // Dad tucked me in
  { i: 39, at: 'work', lead: 0.24, id: 'roar', kind: 'far', g: 0.45, src: 'dadD' },                          // two roars: one deep...
  { i: 39, at: { end: 0.08 }, lead: PK.small, id: 'roar', kind: 'small', g: 0.42, src: 'danD' },               // ...one small
  { i: 40, at: 'bread', id: 'crunch', bite: false, g: 1.2, src: 'hotRocks' },                                  // the loaves crackling on the rocks
  { i: 41, at: ['bread', 0.15], id: 'crunch', bite: true, src: C('mia') },                                     // a crunchy bite
  { i: 42, at: ['burnt', 0.25], id: 'puff', kind: 'fff', g: 0.8, src: C('dan') },                              // mine's a little burnt: fff
  { i: 42, at: { end: 0.55 }, id: 'crunch', bite: true, g: 0.8, src: C('dan') },                               // (the cosy end) he bites it anyway
];
const ACT_CUES = 'ignore';
// THE LAVA (a bed read off the screen): it plays while its source is in frame inside these windows [line, from, to, kind, k, src]
const LAVA = [[17, { start: 0 }, { next: 0 }, 'pool', 1.0, 'pool'], [18, { start: 0 }, { next: 0 }, 'pool', 1.0, 'pool'],
  [19, { start: 0 }, { next: 0 }, 'pool', 0.9, 'pool'], [20, { start: 0 }, { next: 0 }, 'pool', 0.8, 'pool'], [21, { start: 0 }, { next: 0 }, 'pool', 0.8, 'pool'],
  [22, { start: 0 }, { next: 0 }, 'boil', 1.0, 'pool'], [24, { start: 0 }, { next: 0 }, 'pool', 0.6, 'pool'],
  [25, { start: 0 }, { next: 0 }, 'river', 1.0, 'river'], [26, { start: 0 }, { next: 0 }, 'river', 1.2, 'river'], [27, { start: 0 }, { next: 0 }, 'river', 0.8, 'river'],
  [28, { start: 0 }, { next: 0 }, 'river', 0.7, 'river'], [29, { start: 0 }, { next: 0 }, 'river', 0.7, 'river'], [30, { start: 0 }, { next: 0 }, 'river', 0.8, 'river'],
  [31, { start: 0 }, { next: 0 }, 'river', 0.8, 'river'], [32, { start: 0 }, { next: 0 }, 'river', 0.6, 'river'], [33, { start: 0 }, 'stopped', 'river', 0.5, 'river'],
  [40, { start: 0 }, { next: 0 }, 'rocks', 1.0, 'hotRocks']];
// the climax: riser (0.45 s) into the hard cut nearest `cut` (S35 "The mountain was a volcano"), the subboom ON the word (the
// one shake: shotlist S35 shakeAt 'blew'). With the engine's own riser on that cut (sl14 S35 riser 0.45), none is added.
const CLIMAX = { i: 23, cut: { start: 0 }, w: 'blew', riser: 0.45 };
// risers (0.4-0.5 s, peaking on the cut) into the hard cut nearest each anchor (within 0.3 s)
const RISERS = [[21, 'it', 0.45]];   // "It was Dad." (THE REVEAL)
// the beds by look (sets.js LOOKS); the night after the blast is the eruption night (line 23 "blew" .. line 33's end)
const AMB = [[/^mflash/, 'm_flash'], [/^mhome/, 'm_home'], [/^mmorning/, 'm_morning'], [/^mday/, 'm_day'], [/^mpath/, 'm_path'],
  [/^mcrater/, 'm_crater'], [/^mdawn/, 'm_dawn'], [/^mnight/, 'm_night']];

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
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(), cues: [], report: [], pushed: [], missingWords: [], lava: [], ms: 0 };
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
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const g = w ? w[0] : anchor(H, c.i, c.at);             // the gate time (the word)
    S.cues.push({ c, use, via, g, t: w ? w[0] : g - (c.lead || 0), w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.lavaW = LAVA.map(([i, a, b, kind, k, src]) => ({ i, s: anchor(H, i, a), e: anchor(H, i, b), kind, k, src: R[src] }));
  S.R = R;
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function run(list, t, key, val) { // extend the last run of `list` if it is the same kind and continuous, else start one
  const r = list[list.length - 1];
  if (r && Math.abs(r.e - t) < DT * 1.5 && r.key === key) { r.e = t + DT; r.sum += val; r.n++; } else list.push({ s: t, e: t + DT, key, sum: val, n: 1 });
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const sig = E.world.children.length + 1000 * E.scene.children.length;
  if (S.sig !== sig) { S.sig = sig; S.occ = null; }
  const t = H.t;
  for (const q of S.cues) {
    const ok = occ => S.all || (q.use && srcSeen(E, H, q.use, occ));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(false)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.g - 0.05 || t > q.g + 0.2) continue;
    if (ok(q.c.occ !== false)) q.seen = true;
  }
  // the lava bed: inside a window, while its source is in frame (the river: only once the rig shows it)
  for (const w of S.lavaW) if (t >= w.s && t < w.e && w.src && w.src.exists && (S.all || srcSeen(E, H, w.src, false))) { run(S.lava, t, w.kind, w.k); break; }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', m = AMB.find(([re]) => re.test(lk));
  let k = m ? m[1] : 'm_night';
  if (k === 'm_night' && S && S.eruptW && H.t >= S.eruptW[0] && H.t < S.eruptW[1]) k = 'm_erupt';
  if (S && !S.eruptW && H.TIMING.timing[33]) S.eruptW = [wordT(H, 23, 'blew') + 0.6, H.L(33).end + 0.3];
  st.amb = k;
  st.lake = false;   // no lake in this film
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
  const OPT = ['g', 'dur', 'kind', 'size', 'big', 'small', 'bite', 'both', 'rate', 'k'];
  const opts = c => { const o = {}; for (const k of OPT) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };

  // ---- non-diegetic (r8, STYLE_REF8 2.5) ----
  put(0.4, 'subrumble', { dur: 2.4, g: 1.0 });                        // the hook's sub rumble, swelling into the midnight roar
  // the climax: riser -> the hard cut into S35 -> subboom on "blew" (+ the camera's one shake and the eruption on the same word)
  const tw = W(CLIMAX.i, CLIMAX.w), cc = hardNear(anchor(H, CLIMAX.i, CLIMAX.cut), 0.35);
  put(tw, 'subboom', { g: 1.0 });
  S.risers = [];
  if (cc) {
    if (cc.s && cc.s.riser) S.risers.push({ line: CLIMAX.i, at: 'S35 cut', t: +cc.t.toFixed(2), status: 'engine riser (climax)' });
    else { H.push(cc.t - CLIMAX.riser, 'riser', { dur: CLIMAX.riser, g: 1.0 }); S.risers.push({ line: CLIMAX.i, at: 'S35 cut', t: +cc.t.toFixed(2), status: 'pushed (climax)' }); }
  } else S.risers.push({ line: CLIMAX.i, at: 'S35 cut', status: 'no hard cut near (climax riser skipped)' });
  S.climax = { word: +tw.toFixed(2), boom: +tw.toFixed(2), cut: cc ? +cc.t.toFixed(2) : null };
  for (const [i, a, d] of RISERS) {
    const ta = typeof a === 'string' ? W(i, a) : anchor(H, i, a), best = hardNear(ta, 0.3);
    if (!best) { S.risers.push({ line: i, at: a, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'pushed' });
  }

  // ---- the lava bed read off the screen (one piece per run, cross-faded across cuts) ----
  const runs = S.lava.filter(r => r.e - r.s >= 0.25);
  runs.forEach((r, k) => {
    const prev = runs[k - 1], next = runs[k + 1];
    const s = prev && r.s - prev.e < 0.05 ? r.s - 0.2 : r.s, e = next && next.s - r.e < 0.05 ? r.e + 0.25 : r.e;
    H.push(Math.max(0, s), 'lava', { dur: +(e - Math.max(0, s)).toFixed(3), kind: r.key, k: +(r.sum / r.n).toFixed(2) });
  });
  S.lavaRuns = runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), r.key, +(r.sum / r.n).toFixed(2)]);

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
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
  window.SND_RISERS = S.risers; window.SND_CLIMAX = S.climax; window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_BEDS = { lava: S.lavaRuns };
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

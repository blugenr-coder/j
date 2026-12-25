// s18 "Don't Move When The Music Stops" - SOUND CUES (the sound part; the s17 cues.js is the model, the s15 / s16 / s17 gating rules
// are kept). The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of
// frames with the same `st.amb`, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This file adds:
//   dry(E, H)           every dry-run frame: (1) the object one-shots, gated on their source being in frame; (2) FOOTSTEPS read off
//                       the rig (the chase: sneakers on grass / the sidewalk); (3) MR. FROSTY's position: the positional gain of the
//                       jingle (louder near the truck), its engine (idle / driving + tyres by its speed) and the cherry light's whir.
//   ambience(E, H, st)  per frame: the bed of the place by look (src/audio.py s18_amb: f18_day / f18_room / f18_flash / f18_gold), and
//                       f18_off (NOTHING, no birds) in every silence.
//   beats(E, H)         once, after the dry run: the music schedule ('frosty18': the jingle windows, the silences, the music-bed
//                       windows, the envs), the story sounds, the crash-in weights, the cut-thump mutes, and the report
//                       (window.SND18: every cue with its line, its word, the word's time and the cue's time).
//
// THE ONE IDEA OF THE SOUND: THE JINGLE IS THE CLOCK. An original music-box tune plays FROM the truck whenever it drives; the truck
// always PARKS first (brake squeal + the body's bounce), then the music HARD-CUTS (3 ms) to dead silence: the music bed, the town
// ambience and the birds go with it; only the cherry light's ticking whir and the engine idle are left. It always comes back bright,
// from the top of its phrase (13 "music", 22 "jingle", 25 "Music", 28 "jingle"). SCOOP = a metallic "SHHK-PLONK" on the spoken word
// + sprinkles pattering down (the paperboy's and the pigeon's scoops are SFX only). The plug: the jingle DIES mid-note on "Yanked",
// then silence WHILE DRIVING (tyres + motor + the whir going wild). The end: the soft jingle under "So if you ever hear...", a hard
// cut to PURE silence on "stops" (no whir, no thump, no bed), the whispered "don't move." over nothing.
//
// HOW THE SOUND IS AUTHORED (as s8 / s11 / s12 / s14 / s15 / s17):
//  * Every cue is tied to a WORD of the voice (build/timing.json), a shot / sub-shot start (H.shotStart / H.subTag), or a rig time
//    that is itself a word time (the parks = the shot list's tPark: W(4,'parks') + 0.1, W(11,'parked') + 0.12, W(14,'stop'),
//    W(16,'stop'), W(18,'parked') + 0.1, W(24,'stop'), W(26,'stop'); each music cut = its settle: park + 0.25 / 0.3, as web/test/sl18.js).
//    NEVER absolute seconds: re-running the voice install re-times every cue.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's word (SRC below).
//    'while' cues last as long as the source stays in frame. nd: true = not gated: the spoken SCOOPs (the word is the event), the
//    non-diegetic weights, sounds whose source is the shot's subject but has no handle (the TV, the blender, the sprinkler).
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.
// Cue ids are the ones src/audio.py knows (its "s18" block): frosty18 (the schedule + envs), shhk18, crunch18, fold18, plop18, crack18,
// brake18, park18, relay18, servo18, sniff18, eyes18, yank18, tv18, blender18, splat18, toaster18, bee18, balloon18, orange18, bag18,
// vault18, sprinkler18, wagon18, pigeon18, seatbelt18, swish18, exhale18, rev18, skid18, frost18, thud18, knob18, tinkle18, kidsq18;
// older blocks': giggle, strain17, step, zoom, hit, cutmute17 (drops the engine's cut thump under a big diegetic hit / into the pure
// silence), the amb kinds f18_*.

// sound SOURCES. set: E.SET handle paths · rx: node-name patterns · ch: character ids · maxD: units
const SRC = {
  truck: { set: ['frosty.G'], maxD: 160 },   // MR. FROSTY (m18/truck18.js: SET.frosty.G)
  bee: { set: ['bee18.ob'], maxD: 25 },
  pigeon: { set: ['pigeon18.ob'], maxD: 40 },
  orange: { set: ['orange18.ob'], maxD: 40 },
  wagon: { set: ['wagon18.ob'], maxD: 45 },
  balloon: { set: ['balloon18.ob'], maxD: 40 },
};
const C = (...ids) => ({ ch: ids });
const ND = true;
// the parks (the shot list's tPark) and each music cut's offset after it (its settle)
const PARK = { 4: ['parks', 0.1, 0.25], 11: ['parked', 0.12, null], 14: ['stop', 0, 0.3], 16: ['stop', 0, 0.3], 18: ['parked', 0.1, 0.3], 24: ['stop', 0, 0.3], 26: ['stop', 0, 0.3] };

// OBJECT cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { tag: 'sub', dt } (a sub-shot start) | { end: dt } |
// { next: dt } | { park: line, dt } (that line's tPark + dt). src: a SRC key or C('id'...). while: [from, to]. lead: starts `lead`
// s before its anchor (its peak lands on the anchor). Extra fields (kind, dur, g, n, pre, cutAt, stop) pass to audio.py.
const OBJ = [
  // ACT 1: the hook (silence, the light sweeping), the paperboy, the pigeon, the plug plant (the jingle), the park-first plant,
  // the frozen-town gags, Daniel + Mia, MIA THE PLUG x2, the hopscotch
  { i: 0, at: ['because', -0.45], id: 'servo18', kind: 'unfold', dur: 1.1, src: 'truck' },                // the arm unfolds over the frozen kids
  { i: 1, at: ['once', 0.22], id: 'shhk18', kind: 'road', lead: 0.18, nd: ND },                             // the paperboy: SCOOP (SFX only)
  { i: 1, at: ['and', -0.45], id: 'tinkle18', dur: 1.2, g: 0.8, nd: ND },                                    // the last sprinkles falling on his cap
  { i: 2, at: { start: 0.15 }, id: 'pigeon18', kind: 'peck', src: 'pigeon' },                                // the pigeon pecking in the circle
  { i: 2, at: ['spins', 0.0], id: 'servo18', kind: 'unfold', dur: 1.2, src: 'truck' },                      // the 3-joint arm unfolding
  { i: 2, at: ['moving', -0.05], id: 'pigeon18', kind: 'off', src: 'pigeon' },                              // it takes off INSIDE the light
  { i: 2, at: ['scooped', 0.12], id: 'shhk18', kind: 'air', lead: 0.18, nd: ND },                           // SCOOP (SFX only)
  { i: 5, at: ['grandma', 0.15], id: 'strain17', dur: 1.1, g: 0.8, src: C('gma') },                         // Grandma holding in the sneeze
  { i: 7, at: ['seatbelt', -0.1], id: 'seatbelt18', nd: ND },                                               // the dog clicks his seatbelt
  { i: 8, at: { start: 0.1 }, id: 'swish18', g: 0.8, src: C('dan') },                                        // Daniel waves
  { i: 8, at: { start: 0.0 }, id: 'toaster18', cutAt: 'unplugs', nd: ND },                                   // the toaster hums, Mia yanks it: dead
  { i: 8, at: { tag: 'curb', dt: 0.15 }, id: 'swish18', g: 0.7, src: C('mia') },                            // Daniel pulls her back by the collar
  { i: 9, at: { start: 0.0 }, id: 'tv18', cutAt: ['midgame', 0.25], nd: ND },                                // the game's last second... DEAD
  { i: 9, at: ['midgame', 0.25], id: 'yank18', kind: 'small', lead: 0.09, nd: ND },                         //   the plug out of the wall
  { i: 10, at: { start: 0.0 }, id: 'blender18', cutAt: ['blender', 0.25], nd: ND },                          // the blender screaming, yanked, the lid POPS
  { i: 10, at: ['on', 0.1], id: 'splat18', nd: ND },                                                         // smoothie on the ceiling, dripping
  { i: 12, at: ['light', 0.0], id: 'servo18', kind: 'unfold', dur: 1.4, src: 'truck' },                     // the arm unfolds, its shadow growing
  { i: 12, at: ['wobbled', 0.0], id: 'swish18', g: 0.6, src: C('mia') },                                    // she wobbles
  { i: 12, at: ['shoulder', -0.15], id: 'swish18', g: 0.8, src: C('mia', 'dan') },                          // and tips onto my shoulder
  // ACT 2: the light swept past, the bee, the balloon, Dad on the crosswalk, the chase, the sniff
  { i: 13, at: ['music', 0.0], id: 'servo18', kind: 'retract', dur: 1.0, src: 'truck' },                    // the arm folds back
  { i: 13, at: ['breathed', 0.05], id: 'exhale18', src: C('mia', 'dan') },                                  // we breathed
  { i: 14, at: ['sat', -0.7], id: 'bee18', kind: 'land', dur: 0.7, nd: ND },                             // the bee comes in and LANDS on the lens (heard before its shot)
  { i: 14, at: ['hit', -0.3], id: 'servo18', kind: 'unfold', dur: 1.0, src: 'truck' },
  { i: 15, at: 'flew', id: 'bee18', kind: 'land', dur: { to: ['scoop', 0.03] }, src: 'bee' },               // the bee lifts off... into the scoop
  { i: 15, at: ['scoop', 0.03], id: 'shhk18', kind: 'glasses', lead: 0.18, nd: ND },                        // SCOOP, an inch from my nose
  { i: 15, at: ['nose', 0.45], id: 'servo18', kind: 'retract', dur: 0.9, src: 'truck' },
  { i: 16, at: ['slipped', 0.0], id: 'balloon18', kind: 'slip', src: C('mia') },                            // the string slips
  { i: 16, at: ['floated', 0.0], id: 'servo18', kind: 'unfold', dur: 1.0, src: 'truck' },
  { i: 17, at: ['scoop', 0.03], id: 'shhk18', kind: 'air', lead: 0.18, nd: ND },                            // SCOOP above her pigtails
  { i: 18, at: { start: 0.05 }, id: 'bag18', kind: 'carry', dur: 1.4, src: C('dad') },                      // Dad with the groceries
  { i: 19, at: ['orange', 0.0], id: 'servo18', kind: 'unfold', dur: 1.0, src: 'truck' },
  { i: 19, at: ['rolled', -0.25], id: 'orange18', dur: { to: ['scoop', 0.03] }, src: 'orange' },            // bump, bump across the road
  { i: 19, at: ['scoop', 0.03], id: 'shhk18', kind: 'road', lead: 0.18, nd: ND },                           // SCOOP (the orange)
  { i: 19, at: ['shook', -0.1], id: 'bag18', kind: 'shake', dur: 1.3, src: C('dad') },                      // his arms shake under the bags
  { i: 20, at: ['smiled', 0.1], id: 'servo18', kind: 'unfold', dur: 1.2, src: 'truck' },
  { i: 21, at: ['dropped', -0.05], id: 'bag18', kind: 'drop', dur: 0.5, src: C('dad') },                    // his arm drops
  { i: 21, at: ['scoop', 0.03], id: 'shhk18', kind: 'road', lead: 0.18, nd: ND },                           // SCOOP (Dad)
  { i: 22, at: ['drove', -0.25], id: 'rev18', src: 'truck' },                                                // the truck drives off with Dad
  { i: 23, while: [{ start: 0 }, { next: 0 }], id: 'wagon18', src: 'wagon' },                               // Mia dragging her wagon
  { i: 23, at: ['over', -0.25], id: 'vault18', src: C('dan') },                                              // over the fence
  { i: 23, at: { tag: 'yard', dt: 0.0 }, id: 'sprinkler18', dur: { to: { tag: 'mia', dt: 0 } }, nd: ND },  // through the sprinklers
  { i: 24, while: [{ start: 0 }, 'froze'], id: 'wagon18', src: 'wagon' },
  { i: 24, at: ['froze', 0.0], id: 'skid18', src: C('dan', 'mia') },                                        // the freeze mid-sprint
  { i: 24, at: ['froze', 0.0], id: 'wagon18', stop: 1, dur: { to: ['out', 0.1] }, src: 'wagon' },           // the wagon rolls on... and stops
  { i: 25, at: { start: -0.9 }, id: 'servo18', kind: 'unfold', dur: 1.0, src: 'truck' },                   // the scoop swings back
  { i: 25, at: ['sniffed', -0.15], id: 'sniff18', dur: { to: 'music' }, src: 'truck' },                     // sniffing my glasses
  { i: 25, at: ['music', 0.0], id: 'servo18', kind: 'retract', dur: 0.9, src: 'truck' },
  { i: 25, at: ['we', -0.1], id: 'rev18', src: 'truck' },
  { i: 25, while: [['ran', -0.1], { next: 0 }], id: 'wagon18', src: 'wagon' },
  // ACT 3: the third stop, the plug, the idea, YANKED, silence while driving, the self-scoop, the cone, golden hour, the knob
  { i: 26, at: ['froze', 0.0], id: 'skid18', src: C('dan', 'mia') },
  { i: 28, at: ['wheels', -0.3], id: 'rev18', src: 'truck' },                                                // the wheels roll
  { i: 29, at: ['yanked', 0.0], id: 'yank18', kind: 'big', lead: 0.12, nd: ND },                            // YANKED: the fat electric POP
  { i: 31, at: ['turned', -0.3], id: 'servo18', kind: 'turn', dur: 1.5, src: 'truck' },                     // the scoop turns (creak)
  { i: 31, at: ['own', -0.05], id: 'eyes18', src: 'truck' },                                                 // the headlight eyes go wide
  { i: 32, at: ['crunch', 0.0], id: 'crunch18', nd: ND },                                                    // CRUNCH
  { i: 32, at: ['folded', -0.2], id: 'fold18', dur: { to: ['into', 0.4] }, nd: ND },                        // folded like a lawn chair
  { i: 32, at: ['cone', 0.0], id: 'plop18', nd: ND },                                                        // ...into one little cone: plop
  { i: 33, at: ['cracked', -0.02], id: 'crack18', nd: ND },                                                  // the cone cracks
  { i: 33, at: ['pigeon', -0.25], id: 'pigeon18', kind: 'back', src: 'pigeon' },
  { i: 33, at: ['bee', -0.2], id: 'bee18', kind: 'off', dur: 1.4, src: 'bee' },
  { i: 33, at: ['out', -0.05], id: 'orange18', dur: 1.1, src: 'orange' },
  { i: 33, at: ['balloon', 0.55], id: 'balloon18', kind: 'back', src: C('mia') },
  { i: 33, at: ['cap', -0.1], id: 'swish18', g: 0.7, src: C('pboy') },                                       // his cap back on
  { i: 34, at: ['dad', 0.2], id: 'thud18', nd: ND },                                                         // Dad tumbles out into the wagon
  { i: 34, at: ['frost', 0.0], id: 'frost18', src: C('dad') },
  { i: 34, at: ['hugged', -0.15], id: 'swish18', g: 0.9, src: C('mia', 'dad') },
  { i: 35, at: { start: 0.0 }, id: 'kidsq18', dur: { to: { line: 36, word: 'stops', dt: 0.05 } }, nd: ND }, // the queue at the new truck
  { i: 36, at: ['stops', -0.15], id: 'knob18', nd: ND },                                                     // Mia turns the knob OFF
  { i: 36, at: ['just', -0.05], id: 'giggle', nd: ND },                                                       // ...and giggles (at the frame's edge)
];
const ACT_CUES = 'ignore';
// THE CRASH-INS (docs/shotlist.md 5): a zoom (air rush peaking 0.14 s in) on the word; + a low hit where no big diegetic hit lands
const CRASH = [[0, 'freeze', 1], [0, 'takes', 1], [2, 'scooped', 0], [8, 'unplugs', 0], [9, 'plug', 1], [10, 'plug', 1], [12, 'tipped', 1],
  [14, 'glasses', 1], [15, 'scoop', 0], [17, 'scoop', 0], [19, 'scoop', 0], [21, 'scoop', 0], [25, 'glasses', 1], [26, 'plug', 1],
  [29, 'yanked', 0], [30, 'truck', 1], [32, 'crunch', 0]];
// the beds by look
const AMB = [[/^fflash/, 'f18_flash'], [/^fgold/, 'f18_gold'], [/^froom/, 'f18_room'], [/^fdark/, 'f18_off'], [/^fmem/, 'f18_flash'], [/^fday/, 'f18_day']];
// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
const DT = 1 / 60, RATE = 30;
const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function shotEnd(H, j) { return j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL; }
function tagT(H, i, tag, fbWord) { const t = H.subTag(i, tag); if (t !== null && t !== undefined) return t; S.missingTags.push(`${i}:${tag}`); return fbWord ? wordT(H, i, fbWord) - 0.03 : H.shotStart(i); }
function parkT(H, j) { const [w, dt] = PARK[j]; return wordT(H, j, w) + dt; }
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return wordT(H, i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  if (a.word !== undefined) return wordT(H, a.line ?? i, a.word) + (a.dt || 0);
  const j = a.line ?? i;
  if (a.tag !== undefined) return tagT(H, j, a.tag) + (a.dt || 0);
  if (a.park !== undefined) return parkT(H, a.park) + (a.dt || 0);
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
function wordEnd(H, i, w) { const key = norm(w); const o = (H.L(i).words || []).find(x => norm(x.w) === key); if (!o) { S.missingWords.push(`${i}:${w}(end)`); return H.L(i).end; } return o.e ?? (o.s + 0.3); }
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function setHandle(E, path) { let v = E.SET; for (const k of path.split('.')) { v = v && v[k]; } return v; }
function meshPoints(E, m) {
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  if (!g.userData._sndPts) {
    const bb = g.boundingBox, c = bb.getCenter(new E.THREE.Vector3()), sz = bb.getSize(new E.THREE.Vector3()), pts = [c.clone()];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++)
      pts.push(new E.THREE.Vector3(bb.min.x + sz.x * i, bb.min.y + sz.y * j, bb.min.z + sz.z * k).lerp(c, 0.1));
    g.userData._sndPts = pts;
  }
  m.updateWorldMatrix(true, false);
  return g.userData._sndPts.map(p => p.clone().applyMatrix4(m.matrixWorld));
}
function ptsSeen(E, H, pts, maxD) {
  for (const p of pts) if (H.inView(p) && p.distanceTo(H.camera.position) < maxD) return true;
  return false;
}
function chSeen(E, H, id, maxD = 30) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1;
  return ptsSeen(E, H, [0.3, 0.9, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s)), maxD);
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh && k < 600) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const k of spec.set || []) { const v = setHandle(E, k); if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v); }
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length);
  return r;
}
function srcSeen(E, H, r) {
  if (r._m && r._m.n === H.n) return r._m.v;
  let v = false;
  for (const m of r.meshes) if (shown(m) && ptsSeen(E, H, meshPoints(E, m), r.maxD)) { v = true; break; }
  if (!v) for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const q = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [q], r.maxD)) { v = true; break; } }
  if (!v) for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD))) { v = true; break; }
  r._m = { n: H.n, v }; return v;
}

// ---------------------------------------------------------------------------------------------------------------------
// THE MUSIC SCHEDULE (pure in the words): when the jingle plays, when the town is silent, when the user's music bed plays
function schedule(H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing, ss = j => H.shotStart(j);
  const cut = j => parkT(H, j) + PARK[j][2];
  const c12 = ss(12), yank = W(29, 'yanked'), stop36 = W(36, 'stops') + 0.05, c37 = tagT(H, 37, 'cherry', 'stops');
  const table6 = tagT(H, 6, 'table', 'half'), curb8 = tagT(H, 8, 'curb', 'everything');
  const back13 = W(13, 'music') - 0.02, back22 = W(22, 'jingle') - 0.02, back25 = W(25, 'music') - 0.02, back28 = W(28, 'jingle') - 0.02;
  // the memory insert (27 'mem'): the line-18 park replayed at 0.9x (sl18 memX): the thin jingle cut on its own park
  const mem0 = ss(27), memEnd = tagT(H, 27, 'eyes', 'because'), memCut = Math.min(memEnd, TM[27].start + (cut(18) - TM[18].start - 0.15) / 0.9);
  const jw = [[ss(3), cut(4), 'bright', 'cut'], [curb8, ss(9), 'bright', 'cut'], [ss(11), c12, 'bright', 'cut'], [back13, cut(14), 'bright', 'cut'],
    [ss(16), cut(16), 'bright', 'cut'], [ss(18), cut(18), 'bright', 'cut'], [back22, cut(24), 'bright', 'cut'], [back25, cut(26), 'bright', 'cut'],
    [mem0, memCut, 'mem', 'cut'], [back28, yank, 'bright', 'die'], [ss(35), stop36, 'gold', 'cut'], [ss(37), c37, 'soft', 'cut']].filter(w => w[1] - w[0] > 0.05);
  const sw = [[0, ss(3), 'sil'], [cut(4), table6, 'sil'], [c12, back13, 'sil'], [cut(14), ss(16), 'sil'], [cut(16), ss(18), 'sil'], [cut(18), back22, 'sil'],
    [cut(24), back25, 'sil'], [cut(26), back28, 'sil'], [yank, ss(33), 'sil'], [stop36, ss(37), 'sil'], [c37, H.TOTAL + 1, 'pure']].filter(w => w[1] - w[0] > 0.05);
  const bw = [[table6, curb8], [ss(9), ss(11)], [ss(33), ss(35)]].filter(w => w[1] - w[0] > 0.05);
  const lastE = wordEnd(H, 37, 'move');
  return { jw, sw, bw, wild: [yank, W(32, 'crunch')], gone: W(32, 'little') + 0.1, wh: [W(37, "don't") - 0.04, lastE + 0.25], c37, yank,
    parks: Object.keys(PARK).map(Number).map(j => ({ j, t: parkT(H, j), cut: PARK[j][2] === null ? c12 : cut(j) })), memPark: TM[27].start + (parkT(H, 18) - TM[18].start - 0.15) / 0.9, memEnd };
}
const inW = (ws, t, kinds) => ws.some(w => t >= w[0] && t < w[1] && (!kinds || kinds.includes(w[2])));
// FOOTSTEPS read off the rig: [ids, from, to, surface]
function stepWindows(H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing;
  return [[['dan', 'mia'], H.shotStart(23), H.shotStart(24), 'grass'],     // over fences, through sprinklers (the lawns)
    [['dan', 'mia'], H.shotStart(24), W(24, 'froze'), 'stone'],              // up Maple Ave to the stop
    [['dan', 'mia'], W(25, 'ran') - 0.1, W(26, 'froze'), 'stone']];          // we ran again, to the third stop
}

function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', cues: [], report: [], pushed: [], missingWords: [], missingTags: [], ms: 0,
    steps: [], feet: {}, last: {}, foot: new E.THREE.Vector3(), env: { J: [], Eg: [], V: [], R: [] }, tp: null, tpT: -1, v: 0 };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    if (c.nd) { const g = anchor(H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g - (c.lead || 0), lead: c.lead || 0, src: '-' }); continue; }
    const use = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const g = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use, g, t: g - (c.lead || 0), lead: c.lead || 0, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R; S.K = schedule(H); S.SW = stepWindows(H);
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function truckEnv(E, H) {
  // MR. FROSTY's positional gains (sampled at RATE): J the jingle (only inside the jingle windows; a far floor when it drives off
  // screen), Eg the engine, R the whir (only in the silences, while the light is on), V its speed (m/s, teleports across cuts ignored)
  const t = H.t, K = S.K, F = E.SET && E.SET.frosty, G = F && F.G;
  const present = !!(G && shown(G) && G.position.y > -20 && t < K.gone);
  let g = 0;
  if (present) {
    const p = G.position, d = Math.hypot(p.x - H.camera.position.x, p.y + 1.4 - H.camera.position.y, p.z - H.camera.position.z);
    g = Math.max(0.3, Math.min(1, Math.pow(9 / Math.max(9, d), 0.7)));
    if (S.tp && H.n - S.tpN === 1) { const dd = S.tp.distanceTo(p); if (dd < 0.4) S.v = 0.8 * S.v + 0.2 * dd / DT; } else S.v = 0;
    S.tp = p.clone(); S.tpN = H.n;
  } else { S.tp = null; S.v = 0; }
  if (H.n % (60 / RATE)) return;
  const jOn = inW(K.jw.filter(w => w[2] === 'bright'), t), sil = inW(K.sw, t, ['sil']);
  S.env.J.push(+(jOn ? (present ? g : 0.4) : 0).toFixed(3));
  S.env.Eg.push(+(present ? g : 0).toFixed(3));
  S.env.V.push(+(present ? S.v : 0).toFixed(2));
  S.env.R.push(+(present && sil ? g : 0).toFixed(3));
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
  for (const q of S.cues) {
    if (q.nd) continue;
    const ok = () => S.all || (q.use.exists && srcSeen(E, H, q.use));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok()) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.g - 0.05 || t > q.g + 0.2) continue;
    if (ok()) q.seen = true;
  }
  truckEnv(E, H);
  // heel strikes (the engine's rule: the swing turns back well forward of the hip, not within 0.2 s of this character's last step)
  for (const [ids, a, b, surf] of S.SW) {
    if (t < a || t >= b) continue;
    for (const id of ids) {
      const ch = E.CH[id]; if (!ch || !ch.g.visible || !ch.g.userData.active || !ch.P || !ch.P.LegL) continue;
      ch.g.updateMatrixWorld(true);
      for (const leg of ['LegL', 'LegR']) {
        const foot = S.foot.set(0, -2, 0); ch.P[leg].localToWorld(foot); ch.g.worldToLocal(foot);
        const f = -foot.z, k = id + leg, F = S.feet[k];
        if (F && F.n === H.n - 1) {
          const df = f - F.f, mx = Math.max(F.mx, Math.abs(f)), last = S.last[id] ?? -9;
          if (F.df > 0 && df <= 0 && f > 0.4 * mx && f > 0.03 && t - last > 0.2) {
            const p = ch.g.position, d = p.distanceTo(H.camera.position), inV = H.inView(p.clone().setY(p.y + 0.3));
            const g = Math.max(0.06, Math.min(1, 3.0 / Math.max(0.5, d))) * (inV ? 1 : 0.45) * (id === 'mia' ? 0.8 : 1);
            if (g > 0.07) { S.steps.push({ t, id, s: surf, g: +g.toFixed(2), leg: leg === 'LegL' ? 0 : 1, line: H.i }); S.last[id] = t; }
          }
          S.feet[k] = { f, df, n: H.n, mx };
        } else S.feet[k] = { f, df: 0, n: H.n, mx: 0.1 };
      }
    }
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', m = AMB.find(([re]) => re.test(lk));
  st.amb = m ? m[1] : (H.indoor ? 'f18_room' : 'f18_day');
  if (S && inW(S.K.sw, H.t)) st.amb = 'f18_off';   // every silence: NOTHING (no town, no birds); audio.py also gates the bed bus hard
  st.lake = false;
  st.crowd = '';
}
export function beats(E, H) {
  if (!S) return;
  S.inBeats = true;
  const K = S.K, LOG = S.report;
  const CUTL = (H.E.CUTS && H.E.CUTS.length) ? H.E.CUTS : null;
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const W = (i, w) => wordT(H, i, w);
  const lineOf = t => { let j = 0; const T = H.TIMING.timing; while (j + 1 < T.length && t >= T[j + 1].start - 0.15) j++; return j; };
  const nearWord = t => { const T = H.TIMING.timing, j = lineOf(t); let best = null; for (const k of [j - 1, j, j + 1]) for (const o of (T[k] && T[k].words) || []) if (!best || Math.abs(o.s - t) < Math.abs(best.s - t)) best = { ...o, i: k }; return best; };
  const log = (t, id, o, why) => { const nw = nearWord(t); LOG.push({ t: +t.toFixed(3), id, kind: o.kind, line: o.line ?? lineOf(t), key: o.key || '', word: nw ? `${nw.i}:${norm(nw.w)}@${nw.s.toFixed(2)}` : '', status: why || 'pushed' }); };
  const put = (t, id, o = {}, key = '', why) => { const { line, ...p } = o; H.push(t, id, p); log(t, id, { ...o, key }, why); };
  const mute = (t, w = 0.15) => H.push(t, 'cutmute17', { w });

  // ---- THE MUSIC SCHEDULE + the truck's envs (one event; audio.py renders the jingle, the silences, the beds) ----
  put(0, 'frosty18', { rate: RATE, J: S.env.J, Eg: S.env.Eg, V: S.env.V, R: S.env.R, jw: K.jw.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2], w[3]]),
    sw: K.sw.map(w => [+w[0].toFixed(3), +w[1].toFixed(3), w[2]]), bw: K.bw.map(w => [+w[0].toFixed(3), +w[1].toFixed(3)]), wild: K.wild.map(x => +x.toFixed(3)),
    wh: K.wh.map(x => +x.toFixed(3)), line: 0 }, `schedule: ${K.jw.length} jingle windows, ${K.sw.length} silences, ${K.bw.length} music-bed windows`);
  for (const w of K.jw) { log(w[0], `jingle(${w[2]})`, { key: 'on' }, 'schedule'); log(w[1], `jingle ${w[3] === 'die' ? 'DIES' : 'CUT'}`, { key: 'off' }, 'schedule'); }
  for (const w of K.sw) { log(w[0], `silence(${w[2]})`, { key: 'from' }, 'schedule'); }
  for (const w of K.bw) { log(w[0], 'music bed', { key: 'from' }, 'schedule'); log(w[1], 'music bed off', { key: 'to' }, 'schedule'); }
  // ---- every park: the brake squeal into it, the body's bounce on it, the headlight eyes flicking on with the cut ----
  for (const p of K.parks) {   // (the squeal starts no earlier than the park's own shot: never over the shot before)
    const b0 = Math.max(p.t - 0.75, H.shotStart(p.j) + 0.02), bd = Math.max(0.25, p.t - b0);
    put(p.t - bd, 'brake18', { dur: +bd.toFixed(3), line: p.j }, `park ${p.j} - ${bd.toFixed(2)}`);
    put(p.t, 'park18', { line: p.j }, `park ${p.j}`);
    put(p.cut + 0.3, 'relay18', { line: p.j }, `the eyes on (cut ${p.j} + 0.3)`);
  }
  // the memory insert's park (27 'mem', the line-18 park replayed), if it falls inside the insert
  if (K.memPark < K.memEnd) { const b0 = Math.max(K.memPark - 0.7, H.shotStart(27) + 0.02), bd = Math.max(0.15, K.memPark - b0); put(K.memPark - bd, 'brake18', { dur: +bd.toFixed(3), g: 0.5, line: 27 }, 'memory park (brake)'); put(K.memPark, 'park18', { g: 0.5, line: 27 }, 'memory park'); }
  // ---- the cut into PURE silence (37 "stops"): no thump, nothing ----
  mute(K.c37, 0.2);
  // ---- footsteps off the rig (sneakers) ----
  for (const s of S.steps) put(s.t, 'step', { s: s.s, g: s.g, run: true, leg: s.leg, line: s.line }, `${s.id} heel strike`);
  // ---- non-diegetic: the crash-ins (zoom + hit) ----
  for (const [i, w, hit] of CRASH) {
    const tw = W(i, w), c = hardNear(tw, 0.12);
    put(tw - 0.14, 'zoom', { g: 0.6, line: i }, `crash-in W(${i},'${w}')`);
    if (hit && !c) put(tw, 'hit', { g: 0.4, line: i }, `crash-in W(${i},'${w}')`);
  }
  for (const [i, w] of [[32, 'crunch'], [29, 'yanked']]) mute(W(i, w));

  // ---- object sounds, gated on their source being in frame ----
  const PASS = ['kind', 'g', 'n', 'stop'];
  const opts = (c, q) => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k];
    if (c.dur !== undefined) o.dur = typeof c.dur === 'number' ? c.dur : +Math.max(0.1, anchor(H, c.i, c.dur.to) - q.g).toFixed(3);
    if (c.cutAt !== undefined) o.cutAt = +Math.max(0.05, anchor(H, c.i, c.cutAt) - q.t).toFixed(3);
    if (c.lead) o.pre = c.lead;
    if (o.cutAt !== undefined && o.dur === undefined) o.dur = +(o.cutAt + 0.9).toFixed(3);
    return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c, q), line: c.i }, key = `${JSON.stringify(c.at ?? c.while)}`;
    if (q.nd) { put(q.t, c.id, base, key, 'pushed (nd)'); continue; }
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2);
      for (const r of rr) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur }, key, S.all ? 'pushed (snd=all)' : 'pushed (in frame)'); }
      if (!rr.length) { skipped++; log(q.w[0], c.id, { ...base, key }, q.use.exists ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no source'); }
      continue;
    }
    if (q.seen) put(q.t, c.id, base, key, S.all ? 'pushed (snd=all)' : 'pushed (in frame)');
    else { skipped++; log(q.t, c.id, { ...base, key }, q.use.exists ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no source'); }
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND18 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = S.missingWords; window.SND_MISSING_TAGS = [...new Set(S.missingTags)]; window.SND_MS = Math.round(S.ms || 0);
  window.SND_STEPS = S.steps.length;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.log(`cues.js: ${skipped} object cues not placed (source not in frame): ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}

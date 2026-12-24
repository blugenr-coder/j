// s17 "Silent After Dark" - SOUND CUES (the sound part; the s15 cues.js is the model, the s15 / s16 gating rules are kept).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and writes one ambience bed per run of frames with
// the same `st.amb`, and the r8 cut sounds (a cut_hit thump + a cut_air lead-in on every hard cut). This file adds:
//   dry(E, H)           every dry-run frame: (1) the object one-shots, gated on their source being in frame; (2) FOOTSTEPS read
//                       off the rig (the heel strikes of Daniel's piggy runs and the tiptoeing family: nobody walks() in this film,
//                       so the engine writes no steps of its own): socks on the pavement, synced to the animation.
//   ambience(E, H, st)  per frame: the quiet bed of the place by look (src/audio.py s17_amb: n17_night / n17_room / n17_dusk /
//                       n17_day / n17_morn / n17_flash).
//   beats(E, H)         once, after the dry run: the story sounds (below), the crash-in weights, the music moves, the cut-thump
//                       mutes, and the report (window.SND17: every cue with its line, its word, the word's time and the cue's time).
//
// THE ONE IDEA OF THE SOUND: in this town a sound is a step closer, so every sound is SMALL, and every THUMP is HUGE.
//  * Mia's hiccups: when the narration says "Hic" the VOICE carries it (+ a soft body foley of her jerk: pajamas, a little hop);
//    the unspoken ones (3 "hiccups", 12 "hiccupped", 29 "hiccupped") get a small cute synthesized "hic" on the jerk (the rig's
//    SET.hiccup jolt peaks 0.07 s after its time: the sound's glottal snap starts 0.02 s after it).
//  * THE HARK LANDING = THUMP, on the very landing times of the countdown (the sl17 harkList: the spoken number is the roof it
//    lands on): far + dull + a slap back off the houses on 7 / 6 / 5, heavier on 4 .. 1 (the third of "Three. Two. One." heavy),
//    the ceiling of the bedroom on 0 (a boom, the rafters creaking, dust pattering down, the window rattling), light shingle hops
//    on the two "Hop!"s, a sheet-metal BANG on the bus stop, the little wooden roof of the well creaking under it.
//  * THE WELL: the plant (8 the iron screw ratchet; 9 little Daniel's "hoo!" coming back many times, cut dead by Dad's lid slap),
//    the payoff (30: Mia's last hic comes back up the shaft about A HUNDRED times: a train of echoes synced to the ear's twitches,
//    each with its own flutter, every one a little deeper and fainter, the train still going as the Hark climbs down after it and
//    cut dead by the slam), the end (35: the lid jumps on each muffled, deep HARK-sized hic from below).
//  * A low tense pulse (a slow double heartbeat in the sub) under the chase, from "I grabbed Mia" to "I let go".
//
// HOW THE SOUND IS AUTHORED (as s8 / s11 / s12 / s14 / s15):
//  * Every cue is tied to a WORD of the voice (build/timing.json), a point between words, a shot start, or a rig time that is
//    itself a word time (the countdown landings, the hiccup jolts, the crank turns, the lid hops, the echoes = the same formulas as
//    web/test/sl17.js). NEVER absolute seconds: re-running the voice install re-times every cue.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's word (SRC below:
//    the Hark, the well, the cat, characters). 'while' cues last as long as the source stays in frame. nd: true = not gated: the
//    non-diegetic weights, the THUMPs (the countdown must be heard wherever the lens is: inside the bedroom it is OVER our heads),
//    the hiccup foley (the jerk is the shot's subject), and sounds whose source is deliberately unseen (a far dog in line 34).
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated. NEVER for the final.
//
// Cue ids are the ones src/audio.py knows (its "s17" block, the last before "fx = np.zeros": hic17, hicbody17, thump17, leap17,
// over17, earcreak17, sneeze17, sign17, ratchet17, hoo17, slam17, scare17, slosh17, gulp17, glass17, inhale17, strain17, burst17,
// mask17, closet17, roar17, land17, giggle17, flue17, soot17, feel17, pat17, window17, shingle17, sock17, cat17, can17, buscreak17,
// roofcreak17, sweep17, brush17, mmph17, squeak17, lidslide17, swish17, echo17, dive17, lidhop17, sigh17, laugh17, town17,
// pulse17 (hits bus), sting17 (hits bus), cutmute17 (drops the engine's cut thump under a big diegetic hit), the amb kinds n17_*.
// zoom, hit, gasp1, bark, music_gate are older blocks'.

// sound SOURCES. set: E.SET handle paths · rx: node-name patterns · ch: character ids · maxD: units
const SRC = {
  hark: { set: ['hark.g'], maxD: 170 },     // the Hark (m17/hark17.js: SET.hark.g): two houses tall, seen from far down the street
  well: { set: ['well.ob'], maxD: 60 },     // the well (street17: SET.well.ob = t17_well: ring, lid, screw, the tiny roof)
  cat: { rx: [/^Cat17$/], maxD: 40 },       // the orange cat by the trash cans (world17)
};
const C = (...ids) => ({ ch: ids });
const ND = true;

// OBJECT cues, per line (0-based = timing.json i). at: 'word' | 'word#n' (n-th occurrence, 0-based) | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) | { next: dt } (the
// next line's start). src: a SRC key or C('id'...). while: [from, to] -> lasts while the source is in frame (dur). occ: true ->
// also needs a clear ray (default off: the rooms and the street are full of thin props). nd: true -> not gated. lead: the sound
// starts `lead` s before its word (its peak lands on the word; gated AT the word), never before leadFrom (pre = the lead used).
// Extra fields (kind, dur, g, n, ...) pass to audio.py.
const OBJ = [
  // ACT 1: the hook, the mailman, the Hark, Daniel + Mia, the first hic, THUMP seven, the silent town, the bakery, the well plant
  { i: 0, at: { start: 0.0 }, id: 'earcreak17', kind: 'swivel', dur: 1.0, g: 0.8, src: 'hark' },          // frame 0: the ear already turning toward us
  { i: 0, at: ['finds', -0.05], id: 'sting17', nd: ND },                                                     // "...finds you.": a low dark swell (no stinger)
  { i: 1, at: ['sneezed', 0.1], id: 'sneeze17', src: C('mail'), lead: 0.82, leadFrom: { start: 0.02 } },   // ah-ah-CHOO: the snap on the rig's (sneezed + 0.1); the "ah"s that fit after the cut
  { i: 2, while: ['and', { next: 0 }], id: 'flue17', kind: 'far', src: 'hark' },                            // long ago: an arm down roof 3's chimney
  { i: 4, at: ['turned', -0.15], id: 'earcreak17', kind: 'swivel', dur: 0.85, src: 'hark' },                // the giant ear turns toward us (rig tTurn)
  { i: 6, while: [{ start: 0 }, 'nobody'], id: 'sign17', src: C('v4', 'v9') },                             // sign language: hand flicks, sleeves
  { i: 9, at: { start: 0.05 }, id: 'hoo17', src: C('dan'), cutAt: ['it', -0.02] },                         // little Daniel hoots down the well: it hoots back
  { i: 9, at: ['it', -0.02], id: 'slam17', kind: 'day', src: C('dad') },                                    // ...and Dad slaps the lid on (slamLid k 0.62)
  { i: 10, at: ['scare', -0.12], id: 'scare17', src: C('mom') },                                            // Mom springs out at the padded door
  { i: 10, at: ['scare', 0.14], id: 'gasp1', g: 0.9, src: C('mia') },                                       //   Mia's little gasp
  { i: 10, at: ['water', -0.05], id: 'slosh17', src: C('mia', 'dan') },                                     // the glass of water handed over
  { i: 11, at: ['gulped', 0.0], id: 'gulp17', src: C('mia') },                                              // Mia gulped
  { i: 11, at: ['slipped', -0.03], id: 'glass17', kind: 'slip', src: C('dan', 'mia') },                     // the glass slipped (K.slip)
  { i: 11, at: ['caught', 0.05], id: 'glass17', kind: 'catch', src: C('dan') },                             // on my sock foot (K.caught)
  // ACT 2: the cures, the countdown, the arm down the chimney, the window, the chase, the cat, the bus stop
  { i: 12, at: ['flew', 0.0], id: 'glass17', kind: 'flip', src: C('dan') },                                 // it flew off my foot (K.flip)
  { i: 12, at: ['smash', 0.0], id: 'glass17', kind: 'smash', src: C('dan', 'mia') },                        // SMASH on the tiles (K.smash)
  { i: 13, at: ['hold', -0.08], id: 'inhale17', src: C('mia') },                                            // a big breath in...
  { i: 14, at: ['hic', -0.01], id: 'burst17', src: C('mia') },                                              // ...and it bursts out (SET.burst at "HIC!")
  { i: 15, at: ['mask', -0.15], id: 'mask17', src: C('dan') },                                              // the rubber gorilla mask, stretched on
  { i: 15, at: ['jumped', -0.12], id: 'closet17', src: C('dan') },                                          // the closet door flies open (closet(sm(jumped-0.3, jumped)))
  { i: 15, at: ['jumped', -0.02], id: 'roar17', src: C('dan') },                                            //   a muffled kid "RAHH" through the mask
  { i: 15, at: ['jumped', 0.72], id: 'land17', kind: 'feet', src: C('dan') },                               //   his socks land (maskJump k -> 1)
  { i: 17, at: ['pressed', -0.05], id: 'earcreak17', kind: 'squish', dur: 0.7, src: 'hark' },               // its ear pressed to their chimney
  { i: 18, at: ['our', 0.05], id: 'roofcreak17', src: 'hark' },                                             // OUR roof groaning under it
  { i: 19, while: [['slid', -0.2], { next: 0 }], id: 'flue17', kind: 'near', src: 'hark' },                 // the arm scraping down OUR flue (reachChimney)
  { i: 19, at: ['into', 0.0], id: 'soot17', nd: ND },                                                       // soot puffs out of the firebox (the arm is the room's subject)
  { i: 19, at: ['into', 0.15], id: 'feel17', dur: 2.2, nd: ND },                                            // stick fingers feeling over the floorboards
  { i: 20, at: ['climbed', -0.3], id: 'window17', src: C('dan') },                                          // the old sash creaks (climbOut)
  { i: 20, at: ['climbed', 0.15], id: 'shingle17', dur: 1.3, src: C('dan') },                               // socks on the porch-roof shingles
  { i: 22, at: ['crash', -0.5], id: 'cat17', kind: 'mrrp', src: 'cat' },                                    // the cat shoves the can (trashCrash push = crash - 0.45)
  { i: 22, at: ['crash', 0.0], id: 'can17', src: 'cat' },                                                   // CRASH: the can hits the road, the lid rolls away
  { i: 22, at: ['crash', 0.14], id: 'cat17', kind: 'yowl', src: 'cat' },                                    //   the cat yowls off
  { i: 23, at: ['right', 0.05], id: 'buscreak17', src: 'hark' },                                            // the shelter roof bending right above us
  // ACT 3: the sweep, the glasses, the run, the lid, the ear, the idea, the hic down the well, the hundred echoes, the dive, SLAM
  { i: 24, while: [['swept', -0.3], ['sidewalk', 0.4]], id: 'sweep17', src: 'hark' },                        // its arm sweeps the sidewalk (H.sweep)
  { i: 24, at: ['brushed', -0.12], id: 'brush17', kind: 'reach', src: C('dan') },                           // the stick fingers creak in close
  { i: 24, at: ['glasses', -0.03], id: 'brush17', kind: 'lens', src: C('dan') },                            // ...and brush my glasses (tick on the lens)
  { i: 25, at: ['clamped', 0.08], id: 'mmph17', src: C('mia', 'dan') },                                     // my hand over her mouth: "mmph"
  { i: 26, at: ['squeak', -0.06], id: 'squeak17', src: 'well' },                                            // the screw's rusty squeal (end of the unscrew)
  { i: 27, at: ['down', -0.25], id: 'earcreak17', kind: 'stretch', dur: 1.0, src: 'hark' },                 // the giant ear comes down (earDown)
  { i: 27, at: ['face', 0.05], id: 'gasp1', g: 0.8, src: C('mia') },                                        //   right in front of her face
  { i: 29, at: ['let', -0.6], id: 'lidslide17', dur: 0.62, src: 'well' },                                   // the lid lifts off the rim (open [let - 0.6, let])
  { i: 29, at: ['let', 0.0], id: 'swish17', src: C('dan', 'mia') },                                         // I let go (the hand off her mouth)
  { i: 33, at: ['gone', 0.12], id: 'sigh17', src: C('mia') },                                               // "Gone.": her relieved breath out
  { i: 33, at: ['right', 0.0], id: 'laugh17', src: C('dan') },                                              // Daniel's relieved laugh
  { i: 34, while: [{ start: 0 }, { next: 0 }], id: 'town17', src: C('v4', 'v9', 'dad', 'mom', 't4') },      // the town out after dark, talking OUT LOUD, in shoes
  { i: 34, at: ['dark', 0.25], id: 'bark', n: 2, g: 0.16, far: 1, nd: ND },                                 // a far dog barks: nothing comes
];
const ACT_CUES = 'ignore';
// THE CRASH-INS (docs/shotlist.md 5): a zoom (air rush peaking 0.14 s in) on the word; + a low hit where no big diegetic hit or
// hard cut already lands on it
const CRASH = [[0, 'finds', 1], [1, 'sneezed', 1], [4, 'hic', 0], [7, 'illegal', 1], [9, 'it', 0], [10, 'scare', 1], [11, 'caught', 1],
  [12, 'smash', 0], [14, 'hic', 0], [15, 'jumped', 1], [18, 'hic', 0], [22, 'crash', 0], [24, 'glasses', 1], [32, 'slammed', 0]];
// the beds by look (the sl17 looks; the stub's as a fallback)
const AMB = [[/^kflash/, 'n17_flash'], [/^kmorn/, 'n17_morn'], [/^kday/, 'n17_day'], [/^kdusk/, 'n17_dusk'], [/^kroom/, 'n17_room'], [/^knight/, 'n17_night']];
// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
const DT = 1 / 60;
const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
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
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++)
      pts.push(new E.THREE.Vector3(bb.min.x + sz.x * i, bb.min.y + sz.y * j, bb.min.z + sz.z * k).lerp(c, 0.1));
    g.userData._sndPts = pts;
  }
  m.updateWorldMatrix(true, false);
  return g.userData._sndPts.map(p => p.clone().applyMatrix4(m.matrixWorld));
}
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass / fx, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (own.has(o) || !shown(o) || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Window|Smoke|Steam|Glow|Halo|Sky|Fog|Leaf|Lantern|Puff|Dust/i.test(o.name)) continue;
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
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.3, 0.9, 1.6, 2.0].map(y => p.clone().setY(p.y + y * s));
  return ptsSeen(E, H, pts, maxD, occ, own);
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const k of spec.set || []) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
  }
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name)) && !(n.parent && n.parent.name && spec.rx.some(re => re.test(n.parent.name)))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  let v = false;
  for (const m of r.meshes) if (shown(m) && ptsSeen(E, H, meshPoints(E, m), r.maxD, occ, r.meshes)) { v = true; break; }
  if (!v) for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const q = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [q], r.maxD, occ, r.meshes)) { v = true; break; } }
  if (!v) for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD), occ)) { v = true; break; }
  r[k] = { n: H.n, v }; return v;
}

// ---------------------------------------------------------------------------------------------------------------------
// THE STORY CLOCK (pure in the words): the same formulas as web/test/sl17.js, so every sound lands on the rig's own event
function story(H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing;
  // the countdown: [line, word, roof, kind of THUMP, gain, fly (s in the air before the landing)] (sl17 harkList)
  const LAND = [[5, 'thump', '7', 'far', 1.0, 0.75], [12, 'six', '6', 'far', 0.85, 0.45], [12, 'five', '5', 'far', 0.95, 0.45],
    [14, 'four', '4', 'mid', 0.95, 0.5], [16, 'three#1', '3', 'mid', 0.9, 0.36], [16, 'two', '2', 'near', 1.0, 0.36], [16, 'one', '1', 'near', 1.2, 0.4],
    [18, 'thump', '0', 'roof', 1.3, 0.32], [21, 'hop', 'E1', 'hop', 0.9, 0.34], [21, 'hop#1', 'E2', 'hop', 0.95, 0.34],
    [23, 'landed', 'bus', 'bus', 1.1, 0.8], [26, 'landed', 'well', 'well', 1.0, 0.85]].map(([i, w, roof, kind, g, fly]) => ({ i, w, roof, kind, g, fly, t: W(i, w) }));
  // Mia's hiccup jolts (SET.hicStand / hiccup / leanOver hics): [line, word, spoken by the voice?, kind]
  const HIC = [[3, 'hiccups', 0, 'cute'], [4, 'hic', 1], [12, 'hiccupped', 0, 'cute'], [14, 'hic', 1], [18, 'hic', 1], [21, 'hic', 1], [21, 'hic#1', 1],
    [29, 'hiccupped', 0, 'shaft']].map(([i, w, spoken, kind]) => ({ i, w, spoken, kind, t: W(i, w) }));
  // the ear's twitches = the echoes (sl17 echoes())
  const echoes = []; { const a = W(30, 'hiccupped'), b = TM[31].start + 0.6; for (let k = 0, x = a + 0.25; x < b; k++) { echoes.push(x); x += 0.28 + 0.02 * k; } }
  // the crank turns (SET.crankA(t0, t, turns, dur) = 2 pi turns sm(0, 1, (t - t0) / dur)): a ratchet click every 1/8 turn
  const crank = (t0, dur, turns, cpt = 8) => { const out = []; let last = 0; for (let u = 0; u <= 1.0001; u += 0.0005) { const c = Math.floor(sm(0, 1, u) * turns * cpt + 1e-6); if (c > last) { out.push(+(u * dur).toFixed(3)); last = c; } } return { t0, dur, clicks: out }; };
  const CR = { plant: crank(W(8, 'screws'), W(8, 'well') - W(8, 'screws') + 0.3, 3), open: crank(W(26, 'unscrewed') - 0.1, W(26, 'squeak') - W(26, 'unscrewed') + 0.3, 3),
    shut: crank(W(32, 'screwed') - 0.1, W(32, 'tight') - W(32, 'screwed') + 0.5, 3) };
  const GIG = [W(16, 'giggled'), W(16, 'three') - 0.05, W(16, 'times') + 0.3];                                // SET.giggle gigs
  const PAT = [W(20, 'patted'), W(20, 'patted') + 0.23, W(20, 'pillow'), W(20, 'pillow') + 0.23];               // pillowPat contacts
  const HOPS = [W(35, 'night') + 0.35, W(35, 'hark') + 0.05, W(35, 'hiccups') + 0.2, W(35, 'hiccups') + 0.85]; // sl17 lidHops
  // the dive (sl17 diveU): arm [went - 0.2, first + 0.3], ear [then - 0.1, ear + 0.3], all [then#1 - 0.1, it + 0.4]
  const DIVE = [['arm', W(31, 'went') - 0.2, W(31, 'first') + 0.3], ['ear', W(31, 'then') - 0.1, W(31, 'ear') + 0.3], ['all', W(31, 'then#1') - 0.1, W(31, 'it') + 0.4]];
  return { LAND, HIC, echoes, CR, GIG, PAT, HOPS, DIVE, slam: W(32, 'slammed') - 0.02 };
}
// FOOTSTEPS read off the rig: [ids, from, to, kind]
function stepWindows(H) {
  const W = (i, w) => wordT(H, i, w), TM = H.TIMING.timing;
  return [[['dad', 'dan'], W(6, 'nobody') - 0.2, TM[7].start, 'tip'],          // the family tiptoeing in socks
    [['dan'], TM[21].start - 0.3, W(22, 'crash') - 0.3, 'run'],                  // the piggy run east (lines 21-22)
    [['dan'], TM[25].start - 0.2, TM[26].start, 'run']];                         // the sprint to the well (line 25)
}

function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(), cues: [], report: [], pushed: [], missingWords: [], ms: 0,
    steps: [], feet: {}, last: {}, foot: new E.THREE.Vector3() };
  const orig = H.push; S.actCues = [];
  H.push = (t, id, o = {}) => {
    if (t === null || t === undefined) return;
    if (!S.inBeats && ACT_CUES !== 'keep') { S.actCues.push({ t: +(+t).toFixed(3), id, ...o }); return; }
    S.pushed.push({ t, id }); return orig(t, id, o);
  };
  const R = {}; for (const [k, s] of Object.entries(SRC)) R[k] = resolve(E, s);
  for (const c of OBJ) {
    if (c.nd) { const g = anchor(H, c.i, c.at); S.cues.push({ c, nd: true, g, t: g, src: '-' }); continue; }
    const use = typeof c.src === 'string' ? R[c.src] : resolve(E, c.src);
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const g = w ? w[0] : anchor(H, c.i, c.at);
    const lead = c.lead ? Math.max(0, Math.min(c.lead, c.leadFrom ? g - anchor(H, c.i, c.leadFrom) : c.lead)) : 0;
    S.cues.push({ c, use, g, t: g - lead, lead, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  S.R = R; S.K = story(H); S.SW = stepWindows(H);
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  const sig = E.world.children.length + 1000 * E.scene.children.length;
  if (S.sig !== sig) { S.sig = sig; S.occ = null; }
  const t = H.t;
  for (const q of S.cues) {
    if (q.nd) continue;
    const ok = occ => S.all || (q.use.exists && srcSeen(E, H, q.use, occ));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(!!q.c.occ)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.g - 0.05 || t > q.g + 0.2) continue;
    if (ok(!!q.c.occ)) q.seen = true;
  }
  // heel strikes (the engine's rule: the swing turns back well forward of the hip, not within 0.2 s of this character's last step)
  for (const [ids, a, b, kind] of S.SW) {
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
            const g = Math.max(0.06, Math.min(1, 3.0 / Math.max(0.5, d))) * (inV ? 1 : 0.45);
            if (g > 0.07) { S.steps.push({ t, id, kind, g: +g.toFixed(2), leg: leg === 'LegL' ? 0 : 1, line: H.i }); S.last[id] = t; }
          }
          S.feet[k] = { f, df, n: H.n, mx };
        } else S.feet[k] = { f, df: 0, n: H.n, mx: 0.1 };
      }
    }
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', m = AMB.find(([re]) => re.test(lk));
  st.amb = m ? m[1] : 'n17_night';
  st.lake = false;   // no lake in this film
  st.crowd = '';     // the town is silent after dark (line 34's talkers are their own cue)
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

  // ---- the countdown: one THUMP per landing (+ the leap's air before the big ones, + the hops' rush overhead) ----
  for (const L of K.LAND) {
    put(L.t, 'thump17', { kind: L.kind, g: L.g, roof: L.roof, line: L.i }, `W(${L.i},'${L.w}') roof ${L.roof}`); mute(L.t);
    if (L.kind === 'hop') put(L.t - L.fly - 0.05, 'over17', { dur: L.fly + 0.35, line: L.i }, `W(${L.i},'${L.w}') - fly`);
    else if (['bus', 'well', 'far'].includes(L.kind) && L.fly >= 0.7) put(L.t - L.fly, 'leap17', { dur: L.fly, line: L.i }, `W(${L.i},'${L.w}') - fly`);
  }
  // ---- Mia's hiccups: a small "hic" on the unspoken ones, the body foley on every jolt ----
  for (const h of K.HIC) {
    if (!h.spoken) { put(h.t + 0.02, 'hic17', { kind: h.kind, line: h.i }, `W(${h.i},'${h.w}') jolt`); }
    put(h.t, 'hicbody17', { big: h.i === 14 ? 1 : 0, line: h.i }, `W(${h.i},'${h.w}') jolt${h.spoken ? ' (voice says it)' : ''}`);
  }
  // ---- 13-14: holding her breath from "breath" until the HIC bursts out ----
  { const a = W(13, 'breath'), b = W(14, 'hic') - 0.03; put(a, 'strain17', { dur: +(b - a).toFixed(3), line: 13 }, `W(13,'breath') .. W(14,'hic')`); }
  // ---- 16: three giggles (SET.giggle gigs) ----
  K.GIG.forEach((t, k) => put(t, 'giggle17', { n: k, line: 16 }, `gig ${k}`));
  // ---- 20: the stick fingers pat her pillow ----
  K.PAT.forEach((t, k) => put(t - 0.02, 'pat17', { n: k, line: 20 }, `pat ${k}`));
  // ---- the well: the plant's screw (8), the unscrew (26), the screw-down (32) ----
  for (const [k, c, line, kind] of [['plant', K.CR.plant, 8, 'dusk'], ['open', K.CR.open, 26, 'open'], ['shut', K.CR.shut, 32, 'shut']])
    put(c.t0, 'ratchet17', { dur: +(c.dur + 0.15).toFixed(3), clicks: c.clicks, kind, line }, `crank ${k} (${c.clicks.length} clicks)`);
  // ---- 30: THE HUNDRED ECHOES: the train starts on the ear's twitches, keeps going down the shaft, cut dead by the slam ----
  { const t0 = K.echoes[0], end = K.slam - 0.03;
    put(t0, 'echo17', { dur: +(end - t0).toFixed(3), first: K.echoes.map(x => +(x - t0).toFixed(3)), n: 100, line: 30 }, `twitch echoes ${K.echoes.length} + tail to the slam`);
    put(t0 - 0.06, 'earcreak17', { kind: 'snap', dur: 0.4, g: 0.8, line: 30 }, 'the ear snaps to the shaft'); }
  // ---- 31: the Hark goes in: arm first, then its ear, then all of it ----
  for (const [kind, a, b] of K.DIVE) put(a, 'dive17', { kind, dur: +(b - a).toFixed(3), line: 31 }, `dive ${kind}`);
  // ---- 32: SLAM + the screw (the ratchet above) ----
  put(K.slam, 'slam17', { kind: 'night', line: 32 }, `W(32,'slammed') (slamLid k 0.62)`); mute(K.slam);
  // ---- 35: the lid jumps on each muffled hic from below ----
  K.HOPS.forEach((t, k) => put(t, 'lidhop17', { n: k, last: k === K.HOPS.length - 1 ? 1 : 0, line: 35 }, `lid hop ${k}`));
  // ---- the tense pulse under the chase: "I grabbed Mia" .. "I let go" ----
  { const a = W(20, 'grabbed') - 0.1, b = W(29, 'let'); put(a, 'pulse17', { dur: +(b - a).toFixed(3), line: 20 }, `W(20,'grabbed') .. W(29,'let')`); }
  // ---- footsteps off the rig (socks: nobody wears shoes) ----
  for (const s of S.steps) put(s.t, 'sock17', { kind: s.kind, g: s.g, leg: s.leg, line: s.line }, `${s.id} heel strike`);
  // ---- non-diegetic: the crash-ins (zoom + hit) ----
  for (const [i, w, hit] of CRASH) {
    const tw = W(i, w), c = hardNear(tw, 0.12);
    put(tw - 0.14, 'zoom', { g: 0.7, line: i }, `crash-in W(${i},'${w}')`);
    if (hit && !c) put(tw, 'hit', { g: 0.45, line: i }, `crash-in W(${i},'${w}')`);
  }
  for (const [i, w] of [[12, 'smash'], [22, 'crash'], [9, 'it']]) mute(W(i, w));
  // ---- the music (flat ~10 dB under the voice) and its few moves ----
  const MG = [
    [W(24, 'i') - 0.08, H.TIMING.timing[25].start - W(24, 'i') + 0.1, -6, 0.15, 0.4],     // "I didn't breathe.": the music holds its breath
    [W(29, 'hiccupped') - 0.15, K.slam - W(29, 'hiccupped') + 0.15, -8, 0.4, 0.8],     // the hic down the well, the echoes, the dive: the shaft alone
    [W(35, 'because'), H.TOTAL - W(35, 'because'), -3, 0.5, 0.05],                     // the end: the muffled hics under the lid read
  ];
  S.music = [];
  for (const [t, dur, db, a, r] of MG) { H.push(t, 'music_gate', { dur: +dur.toFixed(3), db, a, r }); S.music.push([+t.toFixed(2), +dur.toFixed(2), db]); }

  // ---- object sounds, gated on their source being in frame ----
  const PASS = ['kind', 'dur', 'g', 'n', 'far', 'big'];
  const opts = c => { const o = {}; for (const k of PASS) if (c[k] !== undefined) o[k] = c[k]; return o; };
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = { ...opts(c), line: c.i }, key = `${JSON.stringify(c.at ?? c.while)}`;
    if (q.lead) base.pre = +q.lead.toFixed(3);
    if (c.cutAt) base.cut = +(anchor(H, c.i, c.cutAt) - q.t).toFixed(3);
    if (q.nd) { put(q.t, c.id, base, key, 'pushed (nd)'); continue; }
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2);
      for (const r of rr) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur }, key, S.all ? 'pushed (snd=all)' : 'pushed (in frame)'); }
      if (!rr.length) { skipped++; log(q.w[0], c.id, { ...base, key }, q.use.exists ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no source'); }
      continue;
    }
    if (q.seen) put(q.t, c.id, base, key, S.all ? 'pushed (snd=all)' : 'pushed (in frame)');
    else { skipped++; log(q.t, c.id, { ...base, key }, q.use.exists ? 'NOT PUSHED: not in frame' : 'NOT PUSHED: no source'); }
  }
  LOG.sort((a, b) => a.t - b.t);
  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND17 = LOG; window.SND_REPORT = LOG; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0); window.SND_MUSIC = S.music;
  window.SND_STEPS = S.steps.length;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.log(`cues.js: ${skipped} object cues not placed (source not in frame): ` + LOG.filter(r => r.status.startsWith('NOT')).map(r => `${r.line}:${r.id}`).join(' '));
}

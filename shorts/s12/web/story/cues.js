// s12 "The Fog Below" - sound cues (sound author), the s11 way (s11/web/story/cues.js: every object cue gated on the screen).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of everyone
// walk()ing (surface from sets.js surface()), one ambience bed per run of frames with the same `st.amb`, and (part 3) the r8
// cut sounds: a cut_hit sub thump on every hard cut (4 in 10 dissolves, -3 dB), a cut_air lead-in, and a riser where a
// sub-shot says `riser`. This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum, + a ray
//                       from the lens for one-shots), and the two beds read off the screen: the STORM RAIN (sets.js's
//                       storm_rain streaks drawn and in frame) and the FOG CHANT (the fog layer in frame during the lines the
//                       fog "chants" / is "louder than ever").
//   ambience(E, H, st)  per frame: the bed of the place (the tree town by night / day / dusk, the storm, the village below,
//                       and silence through the fall once "Blind." is said).
//   beats(E, H)         once, after the dry run: r8 (STYLE_REF8 2.5) the few non-diegetic weights (the hook's sub rumble,
//                       the climax: riser -> the "and our tree house" cut -> the sub boom on "fell" with the one shake,
//                       risers into the reveal (24) and into the last line (42)), the beds, and every object cue whose
//                       source was seen in frame.
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s12 there (the "s12" block, all synthesized from the shared CC0
// library sfx/ + the voice itself; docs/SOUND_12.md): chant (bed: kind whisper / loud / warm), srain (bed), bridgefall,
// branchsnap, limbcreak, housefall, mfall, dfall, grip, catch, leap, echo, and the amb kinds tree_night / tree_day / tree_dusk /
// tree_storm / village / fall. thunder (big) and gasp are s11's / the lake's.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE SOUND IS AUTHORED (as s8 / s11):
//  * Every cue is tied to a WORD of the voice (build/timing.json: the user's recording), to a point between two words, or a
//    line start. NEVER to absolute seconds: it re-times with the voice.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time. Every
//    object cue names its SOURCE in SRC (E.SET handle paths, node-name patterns, characters, the fog layer, the storm look).
//    A source that is not in the world yet may fall back to a 'proxy' (only then); with neither, the cue is dropped and
//    listed in window.SND_REPORT + one console warning. 'while' cues last as long as their source stays in frame.
//  * THE DESTRUCTION RIGS (m12/destruct.js: SET.fx.bridge / branch / house) are READ OFF THE ACTS: during the dry run every
//    call an act makes to them is recorded (which rig, which bridge / branch, the rig time it asks for). Where that time runs
//    with the clock (not clamped, not frozen), the rig's zero = clock - rig time; each run of a rig gets ONE cue at its zero,
//    carrying the rig's own sub-event times (SET.fx.events: the jolts, the snap, the braces, the break...), so every crack
//    lands on the frame where the wood moves, wherever an act anchors it. Gated: the rig's object must be in frame between its
//    zero and its key event (bridge: the tear, branch: the snap, house: the break); the sound is cut 0.2 s after the last frame
//    it is seen. A branch that is never driven past its snap time plays its jolts only (line 10 "when a branch cracks").
//  * Non-diegetic (no source), r8: subrumble (the hook, 0.4-2.4 s), the climax (CLIMAX), risers (RISERS) into the reveal and
//    the last line. No stings, swells, drones or pings.
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated (and plays the chant / rain beds from PLAN when nothing
//    in the world draws them). NEVER for the final.
// ---------------------------------------------------------------------------------------------------------------------

const Y_FB = 16, Y_FT = 30;   // the fog layer (m12/fog.js): bottom / top
// sound SOURCES. set: E.SET handle paths ('a.b' ok) · rx: node-name patterns · node: exact node names · ch: character ids ·
// fog: the fog layer · look: a look-name pattern (a sky event: the lightning) · maxD: metres (units)
// Every key also reads E.SET.snd.<key> (an object, or an array of them).
const VILL = Array.from({ length: 38 }, (_, k) => 'v' + (k + 1));
const SRC = {
  limb: { set: ['storm.g'], maxD: 45 },                                             // 13-14: the storm branch they hang from
  storm: { look: /^tstorm/ },                                                       // 11: the lightning (the sky is the source)
  fog: { fog: true, maxD: 200 },
  village: { ch: VILL, maxD: 60 },
};
const C = (...ids) => ({ ch: ids });
// the destruction rigs (read off the acts' calls, see above): fx = the SET.fx function, id = the audio.py cue, key = the
// sub-event (SET.fx.events[ev]) that must happen in frame, dur = how long the sound may last, src(E, arg) = what must be seen
const RIGS = {
  bridge: { id: 'bridgefall', ev: 'bridge', key: 'tear', dur: 3.0, g: 1.0,
    src: (E, name) => ({ set: ['bridges.' + name + '.g'], rx: [new RegExp('^DX_bridge.*' + name, 'i')], maxD: 120 }) },
  branch: { id: 'branchsnap', ev: 'branch', key: 'snap', dur: 2.2, g: 1.0,
    src: (E, B) => { const o = typeof B === 'string' ? E.SET[B === 'crack2' ? 'crackBranch2' : 'crackBranch'] : B; return { obj: o && o.g, maxD: 80 }; } },
  house: { id: 'housefall', ev: 'house', key: 'break', dur: 5.5, g: 1.0, src: () => ({ set: ['home.g'], rx: [/^DX_house$/], maxD: 160 }) },
};

// OBJECT cues, per line (0-based = timing.json i; SCRIPT.md # = i + 1). at: 'word' | 'word#n' | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) |
// { next: dt } (the next line's start) | { from: a, to: b, f, dt }.
// src: a SRC key or C('id'...). proxy: SRC keys / characters standing in while the source is not in the world.
// while: [from, to] -> lasts while the source is in frame (dur). fit: true -> cut (0.12 s fade) at the next cut.
// Extra fields pass to audio.py: g, dur, kind, small, marks. (The rigs' cues are not here: RIGS, read off the acts.)
// r8: FEW, BIG story sounds, only on picture events whose object is on screen. The weight of the cut is the engine's cut_hit.
const OBJ = [
  // ACT 1: the tree town, the rule, the breaking branches, Mom, Dad always saving Daniel
  { i: 7, at: ['slipped', 0.3], id: 'mfall', dur: 3.0, fit: true, src: C('mom') },                  // Mom falls away into the fog (wind, swallowed)
  // ACT 2: the storm, the tree house, three nights, the hands, "Jump", the let-go, the fall, the catch, the village
  { i: 11, at: 'storm', id: 'thunder', kind: 'big', fit: true, src: 'storm' },                     // the lightning on "storm"
  { i: 11, at: ['fell', -0.05], id: 'thunder', kind: 'big', g: 0.75, src: 'storm' },               // the second flash, with the crash (+ the boom)
  { i: 13, at: 'slept', id: 'limbcreak', src: 'limb', proxy: ['dad'] },                             // the branch working under the three of them
  { i: 14, at: 'shaking', id: 'limbcreak', g: 0.9, src: 'limb', proxy: ['dad'] },
  { i: 20, at: 'go', id: 'grip', src: C('dan', 'dad') },                                            // "And I let go.": his hand slides off Dad's
  { i: 21, while: [{ start: 0 }, { next: 0 }], id: 'dfall', marks: ['cold', 'loud', 'blind'], src: C('dan') }, // THE FALL: wind roar, muffled white, silence on "Blind"
  { i: 22, at: ['caught', -0.05], id: 'catch', src: C('dan'), proxy: ['village'] },                 // the hands catch him: arms, cloth, a soft thud
  { i: 22, at: ['caught', 0.25], id: 'gasp', g: 0.5, src: 'village' },                              // the villagers breathe in
  { i: 36, at: ['jumped', -0.05], id: 'leap', src: C('dad', 'mia') },                               // Dad jumps (Mia on his back)
  { i: 37, at: ['caught', -0.05], id: 'catch', g: 1.1, src: C('dad'), proxy: ['village'] },         // "We caught him."
  { i: 37, at: ['caught#1', -0.05], id: 'catch', g: 0.8, small: true, src: C('mia', 'mom') },      // "Mom caught Mia."
];
const ACT_CUES = 'ignore';
// THE FOG CHANT (the motif): a bed of whispered "...Daniel..." read off the screen: it plays while the fog layer is in frame
// inside these windows [line, from, to, kind, g]. whisper = the town's night fog (lines 1-2); loud = "louder than ever" up to
// the hands (15-17); warm = the villagers calling the names from below (27), gated on the villagers instead of the fog.
const CHANT = [[1, ['chants', -0.15], { next: 0.35 }, 'whisper', 0.8], [2, { start: 0 }, { next: 0.3 }, 'whisper', 1.0],
  [15, ['fog', -0.1], { next: 0 }, 'loud', 1.0], [16, { start: 0 }, { next: 0 }, 'loud', 1.1], [17, { start: 0 }, 'hundreds', 'loud', 0.55],
  [27, ['called', -0.1], { next: 0 }, 'warm', 1.0]];
// the voice's yell "DAD! JUMP!" (34) echoes up into the fog: an echo send of the voice itself (audio.py reads build/voice.wav)
const ECHO = [{ i: 34, from: 'dad', to: { end: 0 }, g: 1.0 }];
// the climax (STYLE_REF8 2.5 / §1 #10): riser (0.45 s) into the hard cut nearest `cut` (S19 "and our tree house..."), the
// subboom ON the word (the one shake: shotlist S19 shakeAt 'fell'). With no hard cut near `cut`, the riser is skipped.
const CLIMAX = { i: 11, cut: 'and', w: 'fell', riser: 0.45 };
// risers (0.4-0.45 s, peaking on the cut) into the hard cut nearest each anchor (within 0.3 s)
const RISERS = [[24, { start: 0 }, 0.45],   // "Under the fog, there was a village." (THE REVEAL)
  [42, { start: 0 }, 0.4]];                  // "Jump. I'll catch you." (the last line)
// ?snd=all only, when nothing in the world draws the storm rain: [line, from, to, k]
const RAIN_PLAN = [[11, { start: 0 }, { next: 0 }, 1], [12, { start: 0 }, { next: 0 }, 1], [13, { start: 0 }, { next: 0 }, 0.8], [14, { start: 0 }, { next: 0 }, 1],
  [15, { start: 0 }, { next: 0 }, 1], [16, { start: 0 }, { next: 0 }, 0.6], [17, { start: 0 }, { next: 0 }, 0.6], [18, { start: 0 }, { next: 0 }, 1],
  [19, { start: 0 }, { next: 0 }, 1], [20, { start: 0 }, { next: 0 }, 0.7], [32, { start: 0 }, { next: 0 }, 1], [33, { start: 0 }, { next: 0 }, 1]];
// the beds by look (sets.js LOOKS); the fall (21): the look's bed until "Blind.", then silence, then the village (S35 on)
const AMB = [[/^tday/, 'tree_day'], [/^tdusk/, 'tree_dusk'], [/^tstorm/, 'tree_storm'], [/^below/, 'village'], [/^tnight/, 'tree_night']];
const LINE_AMB = i => i >= 4 && i <= 5 ? 'tree_day' : i >= 6 && i <= 7 ? 'tree_dusk' : (i >= 11 && i <= 20) || i === 32 || i === 33 ? 'tree_storm'
  : i >= 21 && i <= 39 ? 'village' : 'tree_night';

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
  const [wn, n] = w.split('#'), key = norm(wn), hits = (H.L(i).words || []).filter(o => norm(o.w) === key);
  if (!hits.length || (n !== undefined && !hits[+n])) S.missingWords.push(`${i}:${w}`);
  return H.W(i, w);
}
function wordEnd(H, i, w) { const key = norm(w.split('#')[0]), n = +(w.split('#')[1] || 0), hits = (H.L(i).words || []).filter(o => norm(o.w) === key); return hits[n] ? hits[n].e : H.L(i).end; }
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
function occluded(E, H, p, own) { // is something solid between the lens and p (not the source itself, not glass / fog / rain, not hidden)
  const cp = H.camera.position, dir = p.clone().sub(cp), d = dir.length(); if (d < 0.3) return false;
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isReflector && o.geometry && o.geometry.index !== undefined) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Water|Rain|Drop|Cloud|Shaft|Sky|Fog|Leaf|Lantern/i.test(o.name)) continue;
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
// ---- the fog layer in frame: a grid of points on its top (from above) / bottom (from below) round the lens; inside it, always
function fogSeen(E, H) {
  if (S.fs && S.fs.n === H.n) return S.fs.v;
  const cp = H.camera.position, T = E.THREE; let v = false;
  if (cp.y > Y_FB && cp.y < Y_FT) v = true;
  else {
    const y = cp.y >= Y_FT ? Y_FT : Y_FB, q = new T.Vector3();
    for (let r = 6; r <= 180 && !v; r *= 1.6) for (let k = 0; k < 16 && !v; k++) { const a = k / 16 * 2 * Math.PI; q.set(cp.x + Math.sin(a) * r, y, cp.z + Math.cos(a) * r); if (H.inView(q)) v = true; }
  }
  S.fs = { n: H.n, v }; return v;
}
// ---- the storm rain (sets.js: ST.rainIM 'storm_rain', drawn only in frames whose shot called SET.rain()): how much of it is live
function rainNow(E, H) {
  if (S.rn && S.rn.n === H.n) return S.rn.v;
  let best = null;
  if (!S.rainIM) E.world.traverse(o => { if (o.isInstancedMesh && o.name === 'storm_rain') S.rainIM = o; });
  const o = S.rainIM;
  if (o && shown(o) && o.count >= 20) {
    const pts = instPoints(E, H, o), a = o.instanceMatrix.array; let live = 0;
    for (let k = 0; k < o.count; k++) { const b = k * 16; if (!(a[b] === 0 && a[b + 5] === 0)) live++; }
    if (live >= 20 && pts.some(p => H.inView(p))) best = { k: Math.max(0.3, Math.min(1, live / 2000)), d: pts[0] ? pts[0].distanceTo(H.camera.position) : 20 };
  }
  S.rn = { n: H.n, v: best }; return best;
}
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), maxD: spec.maxD || 30, fog: !!spec.fog, look: spec.look || null };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  if (spec.obj && spec.obj.isObject3D) addObj(spec.obj);
  for (const k of [...(spec.set || []), ...(spec.key ? ['snd.' + spec.key] : [])]) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name)) && !(n.parent && n.parent.name && spec.rx.some(re => re.test(n.parent.name)))) addObj(n); });
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || r.fog || r.look);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  if (r.look && r.look.test(E.curLookName || '')) return true;
  if (r.fog && fogSeen(E, H)) return true;
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, m.isInstancedMesh ? instPoints(E, H, m) : meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(60, r.maxD), occ)) return true;
  return false;
}
function merge(rs) {
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    fog: all.some(r => r.fog), look: (all.find(r => r.look) || {}).look || null, maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  S = { all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(), cues: [], report: [], pushed: [], missingWords: [],
        wet: [], chant: [], ms: 0 };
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
    const t = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use, via, t, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  // the destruction rigs: record every call the acts make (E.T = the clock of the frame being staged)
  S.rigs = []; S.rigLast = new Map(); S.rigNow = [];
  const fx = E.SET.fx || {};
  for (const [kind, R] of Object.entries(RIGS)) {
    const f = fx[kind]; if (typeof f !== 'function' || f._snd) continue;
    const w = (...a) => { if (S && S.recOn) recRig(E, kind, R, kind === 'house' ? 'house' : a[0], kind === 'house' ? a[0] : a[1]); return f(...a); };
    w._snd = true; fx[kind] = w;
  }
  S.recOn = true;
  S.chantW = CHANT.map(([i, a, b, kind, g]) => ({ i, s: anchor(H, i, a), e: anchor(H, i, b), kind, g, src: kind === 'warm' ? R.village : R.fog }));
  S.R = R;
  S.plan = S.all ? RAIN_PLAN.map(([i, a, b, k]) => [anchor(H, i, a), anchor(H, i, b), k]) : null;
}
function recRig(E, kind, R, arg, t) { // one act call to a destruction rig in the frame being staged (E.T)
  const T = E.T; if (typeof t !== 'number' || !isFinite(t) || typeof T !== 'number') return;
  const key = kind + '|' + (typeof arg === 'string' ? arg : (arg && arg.uuid) || (arg && arg.g && arg.g.uuid) || '?'), L = S.rigLast.get(key);
  S.rigLast.set(key, { T, t });
  if (!L || T - L.T > 0.05 || T <= L.T || Math.abs((t - L.t) - (T - L.T)) > 0.004) return;   // only where the rig time runs with the clock
  if (t < -0.95 || t > R.dur) return;
  const t0 = T - t, ev = ((E.SET.fx && E.SET.fx.events) || {})[R.ev] || {};
  let run = S.rigs.find(r => r.key === key && Math.abs(r.t0 - t0) < 0.06);
  if (!run) { run = { key, kind, arg, t0, tmin: t, tmax: t, seenAt: [], keyT: ev[R.key] ?? 0.5 }; S.rigs.push(run); }
  run.tmin = Math.min(run.tmin, t); run.tmax = Math.max(run.tmax, t);
  S.rigNow.push({ T, t, run });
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
  if (S.sig !== sig) { // things built lazily (the rigs' DX_* debris groups): look for the sources again
    S.sig = sig; S.occ = null; S.rainIM = null;
    if (S.n0 !== undefined) { for (const [k, s] of Object.entries(SRC)) if (s.rx) S.R[k] = resolve(E, { ...s, key: k });
      for (const q of S.cues) if (typeof q.c.src === 'string' && SRC[q.c.src].rx && S.R[q.c.src].exists) { q.use = merge([S.R[q.c.src]]); q.via = 'source'; } }
    S.n0 = H.n;
  }
  const t = H.t;
  for (const q of S.cues) {
    const ok = occ => S.all || (q.use && srcSeen(E, H, q.use, occ));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(false)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue;
    if (ok(true)) q.seen = true;
  }
  // the rigs driven in this frame: is their object in frame?
  for (const r of S.rigNow) { if (Math.abs(r.T - t) > 1e-6) continue;
    if (!r.run.res || r.run.sig !== S.sig) { r.run.res = resolve(E, RIGS[r.run.kind].src(E, r.run.arg)); r.run.sig = S.sig; }
    if (!(S.all || srcSeen(E, H, r.run.res, false))) continue;
    r.run.lastSeen = t;
    if (r.t >= -0.1 && r.t <= r.run.keyT + 0.15 && (S.all || srcSeen(E, H, r.run.res, true))) r.run.seenAt.push(r.T);
  }
  S.rigNow = S.rigNow.filter(r => r.T > t);
  // the storm rain bed (or the plan, in the ?snd=all preview, when nothing draws rain)
  let rn = rainNow(E, H);
  if (!rn && S.plan) { const p = S.plan.find(([a, b]) => t >= a && t < b); rn = p ? { k: p[2], d: 15 } : null; }
  if (rn) run(S.wet, t, rn.k >= 0.75 ? 'hard' : 'soft', rn.k);
  // the fog chant: inside a window, while its source (the fog layer / the villagers) is in frame
  for (const w of S.chantW) if (t >= w.s && t < w.e && (S.all || srcSeen(E, H, w.src, false))) { run(S.chant, t, w.kind, w.g); break; }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', own = E.curLook && E.curLook.amb;
  const m = AMB.find(([re]) => re.test(lk));
  let k = own && /^(tree_|village|fall)/.test(own) ? own : m ? m[1] : LINE_AMB(H.i);
  // the fall (21): the wind of the fall is the dfall cue; the bed goes silent from the start of the fall shot until the catch
  if (S && S.fallW && H.t >= S.fallW[0] && H.t < S.fallW[1]) k = 'fall';
  st.amb = k;
  st.lake = false;   // no lake in this film
  if (S && !S.fallW) { const L = H.TIMING.timing[21]; if (L) S.fallW = [H.shotStart(21), wordEnd(H, 21, 'blind') + 0.35]; }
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
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'kind', 'snap', 'small']) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };
  const FXE = (E.SET.fx && E.SET.fx.events) || {};

  // ---- non-diegetic (r8, STYLE_REF8 2.5) ----
  put(0.4, 'subrumble', { dur: 2.0, g: 1.0 });                        // the hook's opening sub rumble (ref 0.5-2.4 s)
  // the climax: riser -> the hard cut into S19 -> subboom on "fell" (+ the camera's one shake, on the same word)
  const tw = W(CLIMAX.i, CLIMAX.w), cc = hardNear(W(CLIMAX.i, CLIMAX.cut), 0.35);
  put(tw, 'subboom', { g: 1.0 });
  S.risers = [];
  if (cc) {
    if (cc.s && cc.s.riser) S.risers.push({ line: CLIMAX.i, at: CLIMAX.cut, t: +cc.t.toFixed(2), status: 'engine riser (climax)' });
    else { H.push(cc.t - CLIMAX.riser, 'riser', { dur: CLIMAX.riser, g: 1.0 }); S.risers.push({ line: CLIMAX.i, at: CLIMAX.cut, t: +cc.t.toFixed(2), status: 'pushed (climax)' }); }
  } else S.risers.push({ line: CLIMAX.i, at: CLIMAX.cut, status: 'no hard cut near (climax riser skipped)' });
  S.climax = { word: +tw.toFixed(2), boom: +tw.toFixed(2), cut: cc ? +cc.t.toFixed(2) : null };
  for (const [i, a, d] of RISERS) {
    const ta = typeof a === 'string' ? W(i, a) : anchor(H, i, a), best = hardNear(ta, 0.3);
    if (!best) { S.risers.push({ line: i, at: a, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'pushed' });
  }

  // ---- the beds read off the screen: the storm rain, the fog chant (one piece per run, cross-faded across cuts) ----
  const beds = (list, id, extra) => {
    const runs = list.filter(r => r.e - r.s >= 0.25);
    runs.forEach((r, k) => {
      const prev = runs[k - 1], next = runs[k + 1];
      const s = prev && r.s - prev.e < 0.05 ? r.s - 0.2 : r.s, e = next && next.s - r.e < 0.05 ? r.e + 0.25 : r.e;
      H.push(Math.max(0, s), id, { dur: +(e - Math.max(0, s)).toFixed(3), ...extra(r) });
    });
    return runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), r.key, +(r.sum / r.n).toFixed(2)]);
  };
  S.rainRuns = beds(S.wet, 'srain', r => ({ k: +(r.sum / r.n).toFixed(2) }));
  S.chantRuns = beds(S.chant, 'chant', r => ({ kind: r.key, g: +(r.sum / r.n).toFixed(2) }));
  // the yell's echo (the voice itself, up into the fog)
  for (const e of ECHO) { const t0 = W(e.i, e.from), t1 = anchor(H, e.i, e.to); put(t0, 'echo', { t0: +t0.toFixed(3), t1: +t1.toFixed(3), g: e.g }, 0.05); }

  // ---- the destruction rigs (read off the acts) ----
  S.recOn = false; S.rigReport = [];
  for (const run of S.rigs) {
    const R = RIGS[run.kind], ev = FXE[R.ev] || {}, seen = run.seenAt.some(T => T - run.t0 >= -0.1 && T - run.t0 <= run.keyT + 0.15);
    const o = { ev, g: R.g };
    if (run.kind === 'branch') o.snap = run.tmax >= (ev.snap ?? 0.55) - 0.02;
    const end = run.lastSeen !== undefined ? run.lastSeen + 0.2 - run.t0 : R.dur;
    if (end < R.dur) o.cut = +Math.max(0.3, end).toFixed(3);
    const nm = run.kind + ':' + (typeof run.arg === 'string' ? run.arg : (run.arg && run.arg.g && run.arg === E.SET.crackBranch2 ? 'crackBranch2' : run.arg === E.SET.crackBranch ? 'crackBranch' : '?'));
    if (seen) put(run.t0, R.id, o, 0.05);
    S.rigReport.push({ rig: nm, t0: +run.t0.toFixed(2), driven: [+run.tmin.toFixed(2), +run.tmax.toFixed(2)], snap: o.snap, cut: o.cut, status: seen ? 'pushed' : 'not in frame' });
    S.report.push({ line: H.TIMING.timing.findIndex((L, j) => run.t0 < shotEnd(H, j)), id: R.id, src: nm, via: 'rig', t: +run.t0.toFixed(2), word: 'rig zero', status: seen ? 'pushed' : 'not in frame' });
  }

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
    if (c.marks) base.marks = c.marks.map(w => +(W(c.i, w) - (q.w ? q.w[0] : q.t)).toFixed(3));
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const rr = q.runs.filter(r => r.e - r.s >= 0.2);
      // a 'while' cue with marks (the fall) is ONE piece from its first frame in view to the end of the window: its marks are
      // relative to the window start, so it starts there (the source is in frame at the start of the fall shot)
      if (c.marks && rr.length) { const dur = +(q.w[1] - q.w[0]).toFixed(3); put(q.w[0], c.id, { ...base, dur }, 0.05); }
      else for (const r of rr) { const dur = +(r.e - r.s + 0.1).toFixed(3); put(r.s, c.id, { ...base, dur, cut: dur }, 0.05); }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: rr.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: rr.length ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
      if (!rr.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : base, 0.05); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), word: c.at, status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_RISERS = S.risers; window.SND_CLIMAX = S.climax; window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_BEDS = { rain: S.rainRuns, chant: S.chantRuns }; window.SND_RIGS = S.rigReport;
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

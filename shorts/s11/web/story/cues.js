// "Rainy Mia" (s11) - sound cues (sound author), the s8 way (s8/web/story/cues.js: every object cue gated on the screen).
// The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz and already writes the footsteps of everyone
// walk()ing (surface from sets.js surface()), one ambience bed per run of frames with the same `st.amb`, and (part 3) the r8
// cut sounds: a cut_hit sub thump on every hard cut (4 in 10 dissolves, -3 dB), a cut_air lead-in, and a riser where a
// sub-shot says `riser`. This file adds:
//   dry(E, H)           every dry-run frame: reads object sounds off what is on screen (H.inView, the camera frustum, + a ray
//                       from the lens for one-shots) and measures the CRY CLOUDS in frame (how hard they rain, how close,
//                       and what the drops land on): that is the rain bed, the film's motif.
//   ambience(E, H, st)  per frame: the bed of the place (street / stadium / mall / house / fair / maze, golden or dusk).
//   beats(E, H)         once, after the dry run: r8 (STYLE_REF8 2.5) the few non-diegetic weights (the hook's sub rumble,
//                       the climax: riser -> hard cut -> sub boom with the one shake, risers into a few reveal cuts), the
//                       rain bed, and every object cue whose source was seen in frame.
// Cue ids are the ones src/audio.py knows (ONE / GAIN). New for s11 there (all synthesized, docs/SOUND_11.md): rain (bed:
// inten, kind ground / umb / corn), thunder (kind big / pop / soft), chop, juice, radio, whimper, corn, cornrun, rung, and the
// amb kinds street / stadium / mall / fair / fair_dusk / maze / maze_dusk (+ s8's house_day). bike is closest's.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE SOUND IS AUTHORED (as s8):
//  * Every cue is tied to a WORD of the voice (build/timing.json: the Piper placeholder now, the user's recording later),
//    to a sub-shot cut, a point between two words, or a line start. NEVER to absolute seconds: it re-times with the voice.
//  * THE USER'S RULE: a sound that comes from an object is pushed only if that object is IN FRAME at the cue's time. Every
//    object cue names its SOURCE in SRC (E.SET handle paths, node-name patterns, GLB asset names, characters, cry clouds).
//    A source that is not in the world yet may fall back to a 'proxy' (only then); with neither, the cue is dropped and
//    listed in window.SND_REPORT + one console warning. 'while' cues last as long as their source stays in frame.
//  * THE CRY CLOUDS (docs/SOUND_11.md, the contract for the VFX / sets / act authors): a cry cloud is any Object3D with
//    userData.cryCloud (true or { who, rain, surface }), or listed in E.SET.clouds, or named like
//    /(cry|rain|thunder|personal|tear)_?cloud/i. Its rain: userData.rain (0 = not raining: a wisp, a forming cloud; 0.4 a
//    drizzle, 1 a small cloud, 1.6-2 a downpour), else from the name (wisp 0, thunder / pour / big / giant 1.8, else 1).
//    who: 'mia' | 'dan' | 'thunder' | anything (userData.cryCloud.who or userData.who, else the name). The rain bed plays
//    while a raining cloud is in frame, level by distance; drops on an open umbrella under it (E.SET umbrella handles, nodes
//    /umbrella/i) sound like a canopy ('umb'), userData.surface 'corn' like leaves, else 'ground'.
//  * Non-diegetic (no source, anywhere), r8: subrumble (the hook, 0.4-2.4 s), the climax (CLIMAX: riser -> the hard cut on
//    "popped" (or the "Then" cut of line 32 if the act has no cut there) -> subboom + the one shake), risers (RISERS) into a
//    few reveal cuts. No stings, swells, drones, whooshes, ticks or pings.
//  * cues.js OWNS THE SOUND. Cues an act pushes in its events(H) are NOT mixed (window.SND_ACT_IGNORED + a warning).
//  * Preview only: index.html?snd=all pushes every object cue ungated and plays the rain bed from RAIN_PLAN when the world
//    has no cry clouds yet: to hear the whole design before the sets and acts are real. NEVER for the final.
// ---------------------------------------------------------------------------------------------------------------------

const CLOUD_RX = /(cry|rain|thunder|personal|tear)_?cloud/i;
// sound SOURCES. set: E.SET handle paths ('a.b' ok) · rx: node-name patterns · a: GLB asset names · node: exact node names ·
// ch: character ids · cloud: cry clouds ('any' or a who) · maxD: metres
// Every key also reads E.SET.snd.<key> (an object, or an array of them): the simplest way for an author to name a source.
const SRC = {
  cloud: { cloud: 'any', maxD: 80 },
  thunder: { cloud: 'thunder', set: ['thunderCloud', 'bleacherCloud', 'clouds.thunder'], maxD: 90 },
  miaCloud: { cloud: 'mia', set: ['miaCloud', 'clouds.mia'], maxD: 150 },              // 32: far off left over the corn
  danCloud: { cloud: 'dan', set: ['danCloud', 'clouds.dan'], maxD: 40 },
  chop: { a: ['bt2_knife'], set: ['onionFarmer', 'farmer', 'onionKnife', 'knife', 'onions', 'cuttingBoard'], rx: [/onion|knife|chop|cutting_?board/i], ch: ['farmer', 'onion', 'a1farm'], maxD: 20 },
  juice: { a: ['gt_juice_box'], set: ['juice', 'juiceCup', 'cup', 'spill'], rx: [/juice|spill|sippy|^cup/i], maxD: 15 },
  radio: { set: ['radio'], rx: [/radio/i], maxD: 15 },
  tv: { a: ['gd_tv_stand'], set: ['tv', 'tvScreen', 'tvStand'], node: ['TVScreen', 'TvScreen'], rx: [/^tv|tv_?screen|television/i], maxD: 25 },
  bike: { a: ['cl_bike', 'cl_bike_down'], set: ['bike', 'miaBike'], rx: [/bike|bicycle/i], maxD: 25 },
  corn: { set: ['corn', 'maze', 'mazeWall', 'cornRows', 'cornWall'], rx: [/^(corn(?!_?dog)|maze|stalk)/i], maxD: 40 },
  pole: { set: ['pole', 'scarecrowPole', 'scarecrow'], rx: [/scarecrow|^pole/i], maxD: 40 },
  umbrella: { set: ['umbrella', 'duckUmbrella', 'umbrellas'], rx: [/umbrella|^canopy$/i], maxD: 30 },
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line (0-based = timing.json i; SCRIPT.md # = i + 1). at: 'word' | 'word#n' | ['word', dt] | number
// (fraction of the voiced line) | { start: dt } (the line's shot start) | { end: dt } (the end of the voice) |
// { sub: k, w: 'cutword', dt } | { next: dt } (the next line's start) | { from: a, to: b, f, dt }.
// src: a SRC key or C('id'...). proxy: SRC keys / characters standing in while the source is not in the world.
// with: a second SRC key that must ALSO be in frame (the run through the corn needs the corn, not only the runners).
// while: [from, to] -> lasts while the source is in frame (dur). fit: true -> cut (0.12 s fade) at the next cut.
// Extra fields pass to audio.py: g, dur, kind.
// r8: FEW, BIG story sounds, only on picture events whose object is on screen. The weight of the cut is the engine's cut_hit.
const OBJ = [
  // ACT 1: the rule, the gags, Daniel, Mia, "Brave kids don't rain", the knee
  { i: 1, at: ['onion', 0.02], id: 'chop', src: 'chop' },                                          // the onion farmer chopping in his drizzle
  { i: 1, at: ['wears', 0.05], id: 'chop', g: 0.85, src: 'chop' },
  { i: 1, at: ['raincoat', 0.3], id: 'chop', g: 0.9, src: 'chop' },
  { i: 2, at: 'thundered', id: 'thunder', kind: 'big', fit: true, src: 'thunder', proxy: ['cloud'] },          // THE big diegetic SFX: the bleachers' thundercloud + its flash
  { i: 7, at: ['spilled', 0.05], id: 'juice', src: 'juice' },                                       // the cup tips, the juice spills
  { i: 7, while: ['sad', 'dog'], id: 'radio', src: 'radio' },                                       // a sad song on the radio, while the radio is in frame
  { i: 7, at: ['commercials', 0.05], id: 'whimper', src: 'tv' },                                    // the sad puppy in the TV ad
  { i: 11, at: 'fell', id: 'bike', g: 0.65, src: 'bike', proxy: ['mia'] },                                   // she tips off her bike
  // ACT 2: the fair, the corn, the search, the dark coming
  { i: 17, at: ['gone', 0.05], id: 'corn', dur: 1.3, src: 'corn' },                                 // the stalks still swaying where she slipped in
  // ACT 3: the twist, the climb, the yell, her cloud, the hug, his cloud
  { i: 29, at: 'climbed', id: 'rung', src: 'pole', proxy: ['dan'] },                                // rung by rung up the scarecrow pole
  { i: 29, at: 'scarecrow', id: 'rung', g: 0.9, src: 'pole', proxy: ['dan'] },
  { i: 29, at: 'highest', id: 'rung', g: 0.85, src: 'pole', proxy: ['dan'] },
  { i: 32, at: 'popped', id: 'thunder', kind: 'pop', fit: true, src: 'miaCloud', proxy: ['cloud'] },          // CLIMAX: her tiny cloud pops up over the corn (+ subboom + the shake)
  { i: 33, while: [{ start: 0 }, { next: 0 }], id: 'cornrun', src: C('dan', 'dad', 'mom', 'kyle', 'a2kyle', 'a3kyle'), with: 'corn' }, // all four crash through the rows
  { i: 36, at: 'opened', id: 'thunder', kind: 'soft', fit: true, src: 'danCloud', proxy: ['cloud'] },         // his first cloud since he was five
];
const ACT_CUES = 'ignore';
// the climax (STYLE_REF8 2.5 / §1 #10: one impact = a hard cut on the same framing, the BOOM, with the one shake):
// riser (0.45 s) into the hard cut nearest the word (within 0.35 s), the subboom ON that cut; with no cut near the word,
// the riser goes into the hard cut nearest the line's first word ("Then") and the subboom lands on the word.
const CLIMAX = { i: 32, w: 'popped', riser: 0.45 };
// risers (0.35-0.45 s, peaking on the cut) into the hard cut nearest each anchor (within 0.3 s). The reference: 7 of 50 cuts.
const RISERS = [[15, { start: 0 }, 0.4],   // "Then came the fall fair" (the fair revealed)
  [17, 'she', 0.4],                          // "She was gone" (the empty spot)
  [21, { start: 0 }, 0.4],                   // "Nothing." (the sea of corn, no cloud)
  [26, { start: 0 }, 0.4]];                  // "Then I remembered her knee" (the flashback)
// ?snd=all only, while the world has no cry clouds yet: where the SCRIPT has a raining cloud in frame
// [line, from, to, inten, kind, g]
const RAIN_PLAN = [[0, 'cloud', { next: 0 }, 0.8, 'ground', 0.9], [1, { start: 0 }, 'onion', 1, 'umb', 0.8], [1, 'onion', { next: 0 }, 0.6, 'ground', 0.8],
  [2, 'thundered', { next: 0 }, 1.8, 'ground', 0.7], [3, 'just', { next: 0 }, 0.6, 'ground', 0.8], [4, { start: 0 }, { next: 0 }, 0.6, 'ground', 0.6],
  [6, 'cries', { next: 0 }, 1, 'ground', 1], [7, { start: 0 }, 'dog', 1, 'ground', 0.9], [7, 'dog', { next: 0 }, 1.8, 'ground', 1],
  [8, { start: 0 }, { next: 0 }, 1, 'umb', 0.9], [20, { start: 0 }, { next: 0 }, 1.8, 'ground', 0.9],
  [32, 'popped', { next: 0 }, 1.8, 'corn', 0.6], [33, { start: 0 }, { next: 0 }, 1.6, 'corn', 0.5], [34, { start: 0 }, { next: 0 }, 1.8, 'ground', 1],
  [35, { start: 0 }, { next: 0 }, 1.6, 'ground', 1], [36, { start: 0 }, { next: 0 }, 1.4, 'ground', 1], [37, { start: 0 }, { next: 0 }, 1, 'ground', 0.8],
  [38, { start: 0 }, { next: 0 }, 0.6, 'umb', 0.8]];
// the beds. A look's own `amb` that audio.py knows wins; else the look NAME; else the line (SCRIPT.md's sets)
const KINDS = new Set(['street', 'stadium', 'mall', 'fair', 'fair_dusk', 'maze', 'maze_dusk', 'house_day', 'house_eve', 'house_night', 'house_dawn']); // (not s8's day / dusk: its looks carry them)
const DUSK = /sunset|dusk|pink|orange|golden|eve/i;
const AMB = [[/mall/i, 'mall'], [/bleach|stadium|football/i, 'stadium'], [/maze|corn/i, 'maze'], [/fair|hay|scarecrow/i, 'fair'],
  [/liv|room|couch|house|kitchen|indoor/i, 'house_day'], [/street|town|wedding|onion|school|sidewalk/i, 'street']];
const LINE_AMB = i => i === 2 ? 'stadium' : i === 3 ? 'mall' : [6, 7, 9, 10].includes(i) ? 'house_day' : i <= 14 || i === 38 ? 'street'
  : i <= 17 ? 'fair' : [27, 33, 34, 35, 36, 37].includes(i) ? 'maze_dusk' : 'fair_dusk';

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
function indexAssets(E) { // asset name -> every mesh in the world that is a copy of it (clones share their geometry)
  const geo = new Map(), out = {};
  for (const lib of [E.G, E.RBX]) for (const [name, g] of Object.entries(lib || {})) if (g && g.scene) g.scene.traverse(n => { if (n.isMesh && n.geometry && !geo.has(n.geometry)) geo.set(n.geometry, name); });
  E.scene.traverse(n => { if (n.isMesh && n.geometry) { const a = geo.get(n.geometry); if (a) (out[a] = out[a] || []).push(n); } });
  return out;
}
function indexNodes(E, names) { const out = {}; E.scene.traverse(n => { if (names.has(n.name)) (out[n.name] = out[n.name] || []).push(n); }); return out; }
function setHandle(E, path) { let v = E.SET; for (const k of path.split('.')) { v = v && v[k]; } return v; }
function instPoints(E, H, m) { // an InstancedMesh (the corn): ~240 of its instances (foot + mid-height), nearest the lens first
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  if (!m.userData._sndIP || m.userData._sndIPc !== m.count) {
    const T = E.THREE, a = m.instanceMatrix.array, step = Math.max(1, Math.ceil(m.count / 240)), hy = g.boundingBox.getCenter(new T.Vector3()).y, out = [];
    for (let k = 0; k < m.count; k += step) { const b = k * 16; if (a[b] === 0 && a[b + 5] === 0) continue;
      const sy = Math.hypot(a[b + 4], a[b + 5], a[b + 6]); out.push(new T.Vector3(a[b + 12], a[b + 13] + 0.15 * sy, a[b + 14]), new T.Vector3(a[b + 12], a[b + 13] + hy * sy, a[b + 14])); }
    m.userData._sndIP = out; m.userData._sndIPc = m.count;
  }
  m.updateWorldMatrix(true, false); const cp = H.camera.position;
  return m.userData._sndIP.map(p => p.clone().applyMatrix4(m.matrixWorld)).sort((p, q) => p.distanceToSquared(cp) - q.distanceToSquared(cp));
}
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
  if (S.matN !== H.n) { E.scene.updateMatrixWorld(true); S.matN = H.n; }
  S.ray.set(cp, dir.normalize()); S.ray.far = d - 0.25; S.ray.camera = H.camera;
  if (!S.occ) { S.occ = []; E.world.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isReflector) S.occ.push(o); }); }
  for (const h of S.ray.intersectObjects(S.occ, false)) {
    const o = h.object, mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!o.isMesh || own.has(o) || !shown(o) || o.isReflector || o.userData.reflOnly || (mt && (mt.visible === false || mt.transparent))) continue;
    if (/Glass|Curtain|Water|Rain|Drop|Cloud|Shaft|Sky/i.test(o.name)) continue; // glass, the rain / cloud fx cards: seen through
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
  if (m.isInstancedMesh) { if (!m.boundingSphere) m.computeBoundingSphere(); m.updateWorldMatrix(true, false); const bs = m.boundingSphere;
    return bs.center.clone().applyMatrix4(m.matrixWorld).distanceTo(H.camera.position) - bs.radius * m.matrixWorld.getMaxScaleOnAxis() < maxD; }
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  m.updateWorldMatrix(true, false); _sp.c = _sp.c || new E.THREE.Vector3();
  const c = _sp.c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld), r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis();
  return c.distanceTo(H.camera.position) - r < maxD;
}
function chSeen(E, H, id, maxD = 30, occ = false) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position, s = ch.g.scale.y || 1, own = new Set(); ch.g.traverse(n => { if (n.isMesh) own.add(n); });
  const pts = [0.5, 0.9, 1.6, 2.0, 2.15].map(y => p.clone().setY(p.y + y * s));
  S.box = S.box || new E.THREE.Box3(); S.box.setFromObject(ch.g); if (!S.box.isEmpty()) { const b = S.box, c = b.getCenter(new E.THREE.Vector3()); pts.push(c);
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new E.THREE.Vector3(x, y, z).lerp(c, 0.25)); }
  return ptsSeen(E, H, pts, maxD, occ, own);
}
// ---- the cry clouds (docs/SOUND_11.md): every one in the world, its rain, who it belongs to, what its drops land on ----
function allClouds(E) {
  if (!S.clouds) {
    const set = new Set(), sc = setHandle(E, 'clouds');
    const addv = v => { if (v && v.isObject3D) set.add(v); else if (Array.isArray(v)) v.forEach(addv); else if (v && typeof v === 'object' && !v.isVector3) Object.values(v).forEach(addv); };
    addv(sc);
    E.scene.traverse(o => { if (o.userData && o.userData.cryCloud) set.add(o); else if (o.name && CLOUD_RX.test(o.name)) set.add(o); });
    // only the outermost: a cloud group's own children named *cloud* are the same cloud
    S.clouds = [...set].filter(o => { for (let p = o.parent; p; p = p.parent) if (set.has(p)) return false; return true; });
  }
  return S.clouds;
}
function cloudWho(o) {
  const c = o.userData.cryCloud, w = (c && typeof c === 'object' && c.who) || o.userData.who;
  if (w) return String(w).toLowerCase();
  if (o.userData.thunder || /thunder/i.test(o.name || '')) return 'thunder';
  const m = /(mia|dan|daniel|kyle|kid)/i.exec(o.name || ''); return m ? m[1].toLowerCase().replace('daniel', 'dan') : 'any';
}
function cloudRain(o) { // how hard it rains right now (acts may animate userData.rain / cryCloud.rain)
  const c = o.userData.cryCloud;
  if (c && typeof c === 'object' && typeof c.rain === 'number') return c.rain;
  if (typeof o.userData.rain === 'number') return o.userData.rain;
  const nm = o.name || '';
  if (/wisp/i.test(nm)) return 0;
  if (/thunder|pour|big|giant/i.test(nm)) return 1.8;
  return 1;
}
function cloudSurface(o) { const c = o.userData.cryCloud; return (c && typeof c === 'object' && c.surface) || o.userData.surface || null; }
function cloudPts(E, o) { // the cloud, its rain column and the spot it rains on
  const p = o.getWorldPosition(new E.THREE.Vector3()), s = o.getWorldScale(new E.THREE.Vector3()).y || 1;
  return [p, p.clone().setY(p.y - 1.0 * s), p.clone().setY(p.y - 2.0 * s)];
}
function umbrellas(E) {
  if (!S.umbs) { // only an OPEN canopy counts (shown() is false while the act hides the open group: furled, held or on the ground)
    const r = resolve(E, SRC.umbrella), ms = [...r.meshes], can = ms.filter(m => /^canopy$/i.test(m.name));
    const hasCan = m => { for (let p = m; p; p = p.parent) if (can.some(c => { for (let q = c; q; q = q.parent) if (q === p && p !== c && /umbrella/i.test(p.name || '')) return true; return false; })) return true; return false; };
    S.umbs = can.concat(ms.filter(m => !/^canopy$/i.test(m.name) && !hasCan(m))).concat(r.pts.filter(p => p.isObject3D));
  }
  return S.umbs;
}
function underSeen(E, H, c) { // a character standing under the cloud at c, visible (not hidden by the corn)
  for (const ch of E.allChars || []) { if (!ch.g.userData.active || !ch.g.visible) continue; const p = ch.g.position;
    if (Math.hypot(p.x - c.x, p.z - c.z) < 2.5 && p.y < c.y && chSeen(E, H, ch.id, 40, true)) return true; }
  return false;
}
function rainNow(E, H) { // { inten, kind, g } of the strongest raining cloud in frame, or null (memoised per frame)
  if (S.rn && S.rn.n === H.n) return S.rn.v;
  let best = null; const cp = H.camera.position;
  for (const o of allClouds(E)) {
    if (!shown(o)) continue; const r = cloudRain(o); if (!(r > 0.05)) continue;
    const pts = cloudPts(E, o); if (!pts.some(p => H.inView(p) && p.distanceTo(cp) < 80)) continue;
    const d = pts[1].distanceTo(cp), g = Math.max(0.3, Math.min(1, 7 / Math.max(1, d)));
    let kind = cloudSurface(o) || 'ground';
    if (kind === 'corn' && underSeen(E, H, pts[0])) kind = 'ground';   // the kid under it is in view: the drops land on her and her puddle
    for (const u of umbrellas(E)) { if (!shown(u)) continue; const q = u.getWorldPosition(new E.THREE.Vector3()); if (Math.hypot(q.x - pts[0].x, q.z - pts[0].z) < 1.6 && q.y < pts[0].y && q.y > pts[0].y - 3) { kind = 'umb'; break; } }
    const score = r * g; if (!best || score > best.score) best = { inten: r, kind, g, score };
  }
  for (const q of rainSysNow(E, H)) {
    if (!q.seen) continue;
    const g = Math.max(0.3, Math.min(1, 7 / Math.max(1, q.d)));
    let kind = 'ground';
    for (const u of umbrellas(E)) { if (!shown(u)) continue; const p = u.getWorldPosition(new E.THREE.Vector3()); if (Math.hypot(p.x - q.c.x, p.z - q.c.z) < 1.6 && p.y < q.top && p.y > q.top - 3) { kind = 'umb'; break; } }
    if (kind === 'ground' && q.who === 'far' && /^(maze|fair)/.test(S.ambK || '')) kind = 'corn';
    const score = q.inten * g; if (!best || score > best.score) best = { inten: q.inten, kind, g, score };
  }
  S.rn = { n: H.n, v: best }; return best;
}
// ---- the acts' own rain: every InstancedMesh of thin vertical streaks (act1/act2's makeCloud: 0.022 x 0.34 x 0.022 boxes)
// is one cloud's rain. Per frame: how many streaks are live (scale != 0) = how hard it rains, where the column is, who it
// rains on (the nearest character within 2.5 m; a 600+ streak system is a thundercloud; nobody near = 'far').
function rainSystems(E) {
  if (!S.rs) {
    S.rs = []; E.scene.traverse(o => {
      if (!o.isInstancedMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      const sz = g.boundingBox.getSize(new E.THREE.Vector3()), w = Math.max(sz.x, sz.z);
      if (w < 0.08 && sz.y > 5 * w && o.count >= 20) S.rs.push(o);
    });
  }
  return S.rs;
}
function rainSysNow(E, H) {
  if (S.rsn && S.rsn.n === H.n) return S.rsn.v;
  const out = [], T = E.THREE, cp = H.camera.position, v = new T.Vector3();
  for (const o of rainSystems(E)) {
    if (!shown(o)) continue;
    o.updateWorldMatrix(true, false); const a = o.instanceMatrix.array; let n = 0, seen = false, top = -1e9; const c = new T.Vector3();
    for (let k = 0; k < o.count; k++) {
      const b = k * 16; if (a[b + 5] === 0 && a[b] === 0) continue; n++;
      v.set(a[b + 12], a[b + 13], a[b + 14]).applyMatrix4(o.matrixWorld); c.add(v); if (v.y > top) top = v.y;
      if (!seen && (n % 7 === 1) && H.inView(v) && v.distanceTo(cp) < 150) seen = true;
    }
    if (n < 4) continue;
    c.divideScalar(n);
    let who = o.count >= 600 ? 'thunder' : 'far', bd = 2.5;
    if (who !== 'thunder') for (const ch of E.allChars || []) { if (!ch.g.userData.active || !ch.g.visible) continue; const p = ch.g.position, dd = Math.hypot(p.x - c.x, p.z - c.z); if (dd < bd) { bd = dd; who = ch.id; } }
    out.push({ o, n, c, top, seen, who, d: c.distanceTo(cp), inten: o.count >= 600 ? 1.8 : Math.max(0.3, Math.min(1.8, 0.35 + 0.65 * n / 140)) });
  }
  S.rsn = { n: H.n, v: out }; return out;
}
const whoOk = (who, want) => want === 'any' || who === want || (want !== 'thunder' && who === 'far');
function resolve(E, spec) {
  const r = { meshes: new Set(), pts: [], ch: (spec.ch || []).filter(id => E.CH[id]), clouds: [], maxD: spec.maxD || 30 };
  const addObj = o => { let k = 0; o.traverse(n => { if (n.isMesh) { r.meshes.add(n); k++; } }); if (!k) r.pts.push(o); };
  for (const a of spec.a || []) for (const m of S.assets[a] || []) r.meshes.add(m);
  for (const k of [...(spec.set || []), ...(spec.key ? ['snd.' + spec.key] : [])]) {
    const v = setHandle(E, k);
    if (v && v.isObject3D) addObj(v); else if (v && v.isVector3) r.pts.push(v);
    else if (Array.isArray(v)) for (const o of v) { if (o && o.isObject3D) addObj(o); else if (o && o.isVector3) r.pts.push(o); }
  }
  for (const k of spec.node || []) for (const n of S.nodes[k] || []) addObj(n);
  if (spec.rx) E.scene.traverse(n => { if (n.name && spec.rx.some(re => re.test(n.name)) && !(n.parent && n.parent.name && spec.rx.some(re => re.test(n.parent.name)))) addObj(n); });
  // cry clouds are made lazily (an act's cloud factory builds one the first frame it is needed): a cloud source always
  // exists and is looked up per frame (named / tagged clouds + the rain-streak systems)
  if (spec.cloud) { r.rain = spec.cloud; r.nrs = 1; }
  r.exists = !!(r.meshes.size || r.pts.length || r.ch.length || r.clouds.length || r.nrs);
  return r;
}
function srcSeen(E, H, r, occ) {
  const k = occ ? '_mo' : '_m';
  if (r[k] && r[k].n === H.n) return r[k].v;
  const v = srcSeen_(E, H, r, occ); r[k] = { n: H.n, v }; return v;
}
function srcSeen_(E, H, r, occ) {
  if (r.rain) {
    for (const o of allClouds(E)) if (shown(o) && whoOk(cloudWho(o), r.rain) && ptsSeen(E, H, cloudPts(E, o), r.maxD, false, null)) return true;
    for (const q of rainSysNow(E, H)) if (q.seen && q.d < r.maxD && whoOk(q.who, r.rain)) return true;
  }
  for (const m of r.meshes) if (shown(m) && meshNear(E, H, m, r.maxD) && ptsSeen(E, H, m.isInstancedMesh ? instPoints(E, H, m) : meshPoints(E, m), r.maxD, occ, r.meshes)) return true;
  for (const p of r.pts) { if (p.isObject3D && !shown(p)) continue; const v = p.isObject3D ? p.getWorldPosition(new E.THREE.Vector3()) : p; if (ptsSeen(E, H, [v], r.maxD, occ, r.meshes)) return true; }
  for (const id of r.ch) if (chSeen(E, H, id, Math.min(40, r.maxD), occ)) return true;
  return false;
}
function merge(rs) {
  const all = rs.filter(r => r.exists); if (!all.length) return null;
  return { meshes: new Set(all.flatMap(r => [...r.meshes])), pts: all.flatMap(r => r.pts), ch: [...new Set(all.flatMap(r => r.ch))],
    clouds: [...new Set(all.flatMap(r => r.clouds))], rain: all.map(r => r.rain).find(Boolean), nrs: Math.max(0, ...all.map(r => r.nrs || 0)),
    maxD: Math.max(...all.map(r => r.maxD)), exists: true };
}
function setup(E, H) {
  const names = new Set(); for (const s of Object.values(SRC)) for (const n of s.node || []) names.add(n);
  S = { assets: indexAssets(E), nodes: indexNodes(E, names), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', ray: new E.THREE.Raycaster(),
        cues: [], report: [], pushed: [], missingWords: [], wet: [], ms: 0 };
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
  S.plan = S.all && !allClouds(E).length && !rainSystems(E).length ? RAIN_PLAN.map(([i, a, b, inten, kind, g]) => [anchor(H, i, a), anchor(H, i, b), inten, kind, g]) : null;
}
export function dry(E, H) {
  const T0 = performance.now();
  try { dry_(E, H); } finally { if (S) S.ms += performance.now() - T0; }
}
function dry_(E, H) {
  if (!S) setup(E, H);
  // things built lazily (an act's cloud factory, gated props): when the world grows, look for clouds / rain / umbrellas again
  const sig = E.world.children.length + 1000 * E.scene.children.length;
  if (S.sig !== sig) { S.sig = sig; S.clouds = null; S.rs = null; S.umbs = null; S.occ = null; }
  const t = H.t;
  if (E.scene.onBeforeRender) try { E.scene.onBeforeRender(null, E.scene, H.camera); } catch (e) { /* a hook that needs the renderer */ }
  for (const q of S.cues) {
    const ok = occ => S.all || (q.use && srcSeen(E, H, q.use, occ) && (!q.wth || (q.wth.exists && srcSeen(E, H, q.wth, false))));
    if (q.w) {
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      if (ok(false)) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue;
    if (ok(true)) q.seen = true;
  }
  // the rain bed: the strongest raining cry cloud in frame (or the plan, in the ?snd=all preview)
  let rn = rainNow(E, H);
  if (S.plan) { const p = S.plan.find(([a, b]) => t >= a && t < b); rn = p ? { inten: p[2], kind: p[3], g: p[4] } : null; }
  if (rn) {
    const cls = rn.inten < 0.7 ? 0.5 : rn.inten < 1.35 ? 1 : 1.8, g = Math.round(rn.g * 10) / 10, r = S.wet[S.wet.length - 1];
    if (r && Math.abs(r.e - t) < DT * 1.5 && r.cls === cls && r.kind === rn.kind) { r.e = t + DT; r.gs += g; r.n++; }
    else S.wet.push({ s: t, e: t + DT, cls, kind: rn.kind, gs: g, n: 1 });
  }
}
export function ambience(E, H, st) {
  const lk = E.curLookName || '', own = E.curLook && E.curLook.amb;
  let k = own && KINDS.has(own) ? own : null;
  if (!k) { const m = AMB.find(([re]) => re.test(lk)); k = m ? m[1] : (H.indoor ? 'house_day' : LINE_AMB(H.i)); }
  if ((k === 'fair' || k === 'maze') && DUSK.test(lk)) k += '_dusk';
  if (k === 'fair' && H.i >= 18) k = 'fair_dusk';        // "The sun was going down" (19) onwards: golden, then pink
  if (k === 'maze' && H.i >= 18) k = 'maze_dusk';
  st.amb = k; if (S) S.ambK = k;
  st.lake = false; // no lake in this film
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
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'kind']) if (c[k] !== undefined) o[k] = c[k]; return o; };
  const W = (i, w) => wordT(H, i, w);
  const hardNear = (t, tol) => { let best = null; if (CUTL) for (const c of CUTL) if (!c.dis && Math.abs(c.t - t) < tol && (!best || Math.abs(c.t - t) < Math.abs(best.t - t))) best = c; return best; };

  // ---- non-diegetic (r8, STYLE_REF8 2.5) ----
  put(0.4, 'subrumble', { dur: 2.0, g: 1.0 });                        // the hook's opening sub rumble (ref 0.5-2.4 s)
  // the climax: riser -> hard cut -> subboom (+ the camera's one shake, on the same word)
  const tw = W(CLIMAX.i, CLIMAX.w); let cc = hardNear(tw, 0.35), tb = tw, how = 'cut on the word';
  if (cc) tb = cc.t; else { cc = hardNear(H.shotStart(CLIMAX.i), 0.35); how = cc ? 'riser into the line-start cut, boom on the word' : 'no hard cut: boom on the word, no riser'; }
  put(tb, 'subboom', { g: 1.0 });
  S.risers = [];
  if (cc) {
    if (cc.s && cc.s.riser) S.risers.push({ line: CLIMAX.i, at: CLIMAX.w, t: +cc.t.toFixed(2), status: 'engine riser (climax)' });
    else { H.push(cc.t - CLIMAX.riser, 'riser', { dur: CLIMAX.riser, g: 1.0 }); S.risers.push({ line: CLIMAX.i, at: CLIMAX.w, t: +cc.t.toFixed(2), status: 'pushed (climax)' }); }
  }
  S.climax = { word: +tw.toFixed(2), boom: +tb.toFixed(2), cut: cc ? +cc.t.toFixed(2) : null, how };
  for (const [i, a, d] of RISERS) {
    const ta = typeof a === 'string' ? W(i, a) : anchor(H, i, a), best = hardNear(ta, 0.3);
    if (!best) { S.risers.push({ line: i, at: a, status: 'no hard cut near' }); continue; }
    if (best.s && best.s.riser) { S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'engine riser' }); continue; }
    H.push(best.t - d, 'riser', { dur: d, g: 0.9 }); S.risers.push({ line: i, at: a, t: +best.t.toFixed(2), status: 'pushed' });
  }

  // ---- the rain bed: one piece per run (intensity class x what it lands on), cross-faded across cuts ----
  const runs = S.wet.filter(r => r.e - r.s >= 0.25);
  runs.forEach((r, k) => {
    const prev = runs[k - 1], next = runs[k + 1];
    const s = prev && r.s - prev.e < 0.05 ? r.s - 0.2 : r.s, e = next && next.s - r.e < 0.05 ? r.e + 0.25 : r.e;
    H.push(Math.max(0, s), 'rain', { dur: +(e - Math.max(0, s)).toFixed(3), inten: r.cls, kind: r.kind, g: +(r.gs / r.n).toFixed(2) });
  });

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
    if (q.seen) put(q.t, c.id, c.fit ? { ...base, cut: +(cutAfter(q.t) - q.t + 0.1).toFixed(3) } : base, 0.05); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), word: c.at, status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  window.SND_ACT_IGNORED = S.actCues;
  if (S.actCues.length) console.warn(`cues.js: ${S.actCues.length} sound cues pushed by the acts' events(H) were not mixed (cues.js owns the sound, gated on the screen): ` + S.actCues.map(c => `${c.id}@${c.t}`).join(' '));
  window.SND_RISERS = S.risers; window.SND_CLIMAX = S.climax; window.SND_REPORT = S.report; window.SND_MISSING_WORDS = S.missingWords; window.SND_MS = Math.round(S.ms || 0);
  window.SND_RAIN = runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2), r.cls, r.kind, +(r.gs / r.n).toFixed(2)]);
  window.SND_CLOUDS = allClouds(E).map(o => `${o.name || '?'}:${cloudWho(o)}`).concat(rainSystems(E).map(o => `rain-streaks x${o.count}`));
  if (S.all) console.warn('cues.js: ?snd=all PREVIEW: object cues ungated' + (S.plan ? ', the rain bed from RAIN_PLAN' : '') + ' (never for the final)');
  if (S.missingWords.length) console.warn('cues.js: cue words not in the voice (fell back to mid-line): ' + S.missingWords.join(' '));
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

// "Dad's New Boat" — sound cues (sound author). The engine's dry run (web/scene.js buildEvents) stages every frame at 60 Hz
// and already writes: footsteps of everyone walk()ing (surface from sets.js surface()), and the ambience beds
// (amb: day / night / dusk / fog / room_night / room_day from the look, lap: water lapping when the camera is near the sea,
// murmur: 5+ townsfolk c0.. on screen). This file adds:
//   dry(E, H)        every dry-run frame (H.t, H.n, H.i line, H.key = line:sub-shot, H.inView(p), H.once, H.state for your own
//                    memory between frames): read object sounds off what is on screen and H.push(t, id, opts) them.
//                    THE RULE: a sound that comes from an object is only pushed while that object is in view (H.inView).
//   ambience(E, H, st)  per frame, may change the ambience state st { amb, lake, crowd: '' | 'town' | 'fest', fire }
//   beats(E, H)      once, after the dry run: hand-placed cues on words (H.W(i, 'word'), H.at(i, f), H.sub(i, k), H.crashT(i, k))
// Cue ids are the ones src/audio.py knows (its ONE / GAIN tables; docs/ENGINE.md lists them). An unknown id is skipped
// with a warning by audio.py, so new sounds (gulls, rope, sail, the monster...) are added there first.
//
// ---------------------------------------------------------------------------------------------------------------------
// HOW THE BOAT'S SOUND IS AUTHORED (docs/shotlist.md "sound" lines, the lake's grammar):
//  * Every cue is tied to a WORD of the user's recorded line (build/timing.json) or to a line start, never to absolute
//    seconds, so it follows the voice if the timing changes. Stings + white flashes sit on the 9 story words; when the act
//    has a crash sub-shot within 0.35 s of the word, the sting snaps to the crash and a 'zoom' rush leads it by 0.12 s
//    (the lake's pairing). Without a crash there is no zoom (the sound never pushes a move the picture does not make).
//  * OBJECT sounds (the tarp, the rope, the knife, the jaws, the bowl...) name their SOURCE in SRC below: GLB asset names
//    (found in the world by their shared geometry, so any copy the sets author places counts), E.SET handle names, or
//    characters. At the cue's time the dry run checks the source is visible and inside the camera frustum (and not far
//    away); only then is the cue pushed. A source that does not exist in the world yet (an asset not placed, a handle
//    not set) can fall back to a 'proxy' (e.g. Mia for the knife in her hand); with no source and no proxy the cue is
//    dropped and listed in window.SND_REPORT plus one console warning (the render log shows it).
//  * 'while' cues (the sizzle, the clock, the tarp flapping, the rumble under the shadow, the growl under the eye, the
//    bow wash) last exactly as long as their source stays in frame inside their line window.
//  * Beds: the engine's amb / lap / murmur, plus here: 'waves' (the sea under every outdoor shot near the water,
//    louder when the camera is at the waterline; 'sea' swell from line 52), 'wind' (from the gust in line 27 to the end,
//    outdoors), 'under' (the underwater shots), 'storm' (the wreck), and the crowd hushes (17 "names" -> 18, 21-22).
//  * Non-diegetic: boom (hook), zoom, sting, swell, drone, hit on story crashes. They have no source and can go anywhere.
//  * Cues already pushed by an act's events(H) (same id within 0.3 s) are not doubled.
//  * Preview only: index.html?snd=all pushes every object cue ungated (to hear the whole design before the acts are real).
// ---------------------------------------------------------------------------------------------------------------------

// sound SOURCES: a = GLB asset names (assets/<n>.glb or assets/rbx/<n>.glb), set = E.SET handle names, ch = character
// ids, crowd = how many townsfolk/fishermen must be in frame. Names in the shot list first, then the v2 / lake fallbacks.
const SRC = {
  fleet: { a: ['bt2_trawler', 'bt2_boat_new', 'bt2_boat_tarp', 'fs_rowboat', 'bt_boat_trawler', 'bt_boat_skiff', 'bt_boat_new', 'bt_boat_tarp'], set: ['fleet', 'rowboat', 'trawlers'] },
  shadow: { a: ['bt2_monster_body', 'bt2_monster_shadow', 'bt_monster_shadow', 'bt_monster_back', 'bt_sea_shadow', 'bt_sea_shape'], set: ['monster', 'monsterBody', 'monsterShadow', 'shadow', 'body'] },
  eye: { a: ['bt2_monster_eye', 'bt_monster_eye'], set: ['eye', 'monsterEye'] },
  jaws: { a: ['bt2_monster_jaws', 'bt_monster_jaws'], set: ['jaws', 'monsterJaws', 'mouth'] },
  wreck: { a: ['bt2_boat_broken', 'bt2_boat_old', 'bt_boat_broken', 'bt_boat_old'], set: ['oldBoat', 'brokenBoat', 'wreck', 'sally'] },
  seaRocks: { a: ['bt2_sea_rocks'], set: ['seaRocks', 'rocks'] },
  crate: { a: ['bt2_fish_crate', 'bt_fish_crate'], set: ['fishCrate', 'crate'] },
  ropeCoil: { a: ['bt2_rope_coil', 'bt_rope_coil'], set: ['ropeCoil', 'coil'] },
  wallet: { a: ['bt2_wallet', 'bt_wallet'], set: ['wallet', 'coins'] },
  bedDoor: { a: ['door'], set: ['bedDoor', 'door'] },
  stove: { a: ['bt2_kitchen_counter'], set: ['stove', 'pan', 'counter'] },
  pancakes: { a: ['bt2_pancakes', 'bt_pancakes'], set: ['pancakes', 'plate'] },
  clock: { a: ['m_clock'], set: ['clock', 'kitClock'] },
  brush: { a: ['bt2_paint_brush', 'bt_paint_brush'], set: ['brush', 'paintBrush'] },
  tarp: { a: ['bt2_boat_tarp', 'bt_boat_tarp'], set: ['tarp', 'boatTarp'] },
  podium: { a: ['bt2_podium'], set: ['podium'] },
  bowl: { a: ['bt2_name_bowl', 'bt_name_bowl'], set: ['bowl', 'nameBowl'] },
  key: { a: ['bt2_boat_key', 'bt_boat_key'], set: ['key', 'boatKey'] },
  contract: { a: ['bt2_contract', 'bt_contract'], set: ['contract', 'paper'] },
  glasses: { a: ['bt_glasses', 'bt2_glasses'], set: ['glasses'] },
  banner: { a: ['fs_banner_pole', 'fs_lantern_string'], set: ['banner', 'banners', 'bunting'] },
  rope: { a: ['bt2_rope_throw', 'bt_rope_throw'], set: ['rope', 'throwRope', 'climbRope'] },
  moor: { a: ['bt2_rope_moor', 'bt_rope_moor'], set: ['moorRope', 'mooring', 'moorLine', 'moor'] },
  knife: { a: ['bt2_knife', 'bt_knife'], set: ['knife'] },
  boat: { a: ['bt2_boat_new', 'bt_boat_new'], set: ['newBoat', 'boatNew', 'dadBoat', 'boat'] },
  sail: { set: ['sail', 'sailFull'] },
  splash: { set: ['splash', 'splashFx', 'splashCard'], ch: ['dan'] },
  crowd: { crowd: 3 },
};
const C = (...ids) => ({ ch: ids });

// OBJECT cues, per line, on words (docs/shotlist.md "sound" lines). at: 'word' | 'word#n' | ['word', dt] | number (fraction of
// the line) | { start: dt } (from the line's shot start) | { end: dt } (from the end of the voice). src: a SRC key or C('id'...).
// proxy: characters that stand in when the source object is not in the world. while: [from, to] anchors -> the cue lasts
// while the source is in frame (dur), or repeats every `every` s.
const OBJ = [
  { i: 1, while: [{ start: 0 }, { next: 0 }], id: 'boat_creak', every: 1.3, g: 0.5, src: 'fleet' },                // the moored boats rock
  { i: 1, while: [{ start: 0 }, { next: 0 }], id: 'rumble', g: 0.6, src: 'shadow' },                                // the shadow under them
  { i: 4, at: 'fishes', id: 'crate', g: 0.9, src: 'crate' },                                                         // 4a: a fish crate lands on the quay
  { i: 4, at: 'too', id: 'swish', g: 0.5, src: 'ropeCoil', proxy: ['dad'] },                                         // 4b: Dad swings the rope coil
  { i: 5, at: ['rocks', -0.04], id: 'hit', g: 0.6, src: 'wreck' },                                                   // 5b: the boat on the rocks
  { i: 5, at: ['rocks', -0.02], id: 'splash', size: 0.8, g: 0.7, src: 'wreck' },                                     //     the spray
  { i: 5, at: 'broke', id: 'crack', g: 0.9, src: 'wreck' },                                                          //     the hull splits
  { i: 5, at: 'half', id: 'boat_creak', g: 0.7, src: 'wreck' },                                                      //     the halves grind
  { i: 6, at: 'buy', id: 'coins', g: 0.6, src: 'wallet' },                                                           // 6b: the coins on the table
  { i: 7, at: ['sister', -0.04], id: 'door_open', g: 0.8, src: 'bedDoor' },                                          // 7b: Mia in the door
  { i: 7, at: ['climbed', 0.1], id: 'blanket', g: 0.8, src: C('mia') },                                              //     she climbs in
  { i: 9, at: 'what', id: 'whisper', g: 0.5, src: C('mia') },                                                       // 9a: under her line
  { i: 11, while: [{ start: 0 }, ['favorite', -0.04]], id: 'sizzle', g: 0.8, src: 'stove' },                         // 11a: the pan
  { i: 11, at: 'pancakes', id: 'plate', g: 0.8, src: 'pancakes' },                                                   // 11b: the plate lands
  { i: 13, while: [{ start: 0 }, { next: 0 }], id: 'tick', g: 1.0, src: 'clock' },                                   // 13a: the kitchen clock
  { i: 14, at: ['painting', 0.1], id: 'brush', g: 0.7, src: 'brush', proxy: ['dad'] },                               // 14b: brush strokes
  { i: 14, at: ['big', 0.0], id: 'brush', g: 0.5, src: 'brush', proxy: ['dad'] },
  { i: 14, while: [['painting', -0.04], { next: 0 }], id: 'tarp_flap', rate: 4, g: 0.45, src: 'tarp' },               //     the tarp stirs
  { i: 15, at: 'down', id: 'tarp_whump', g: 1.0, src: 'tarp' },                                                      // 15b: pulled down
  { i: 16, at: 'whole', id: 'shuffle', dur: 1.4, g: 1.0, src: 'crowd' },                                             // 16b: the town walks out
  { i: 17, at: 'mayor', id: 'creak', g: 0.6, src: 'podium', proxy: ['mayor'] },                                      // 17a: he steps up
  { i: 17, at: ['big', 0.05], id: 'bowl', g: 0.8, src: 'bowl' },                                                     // 17b: the bowl of names
  { i: 19, at: ['me', 0.12], id: 'gasp', g: 0.8, src: 'crowd' },                                                     // 19b: the crowd's mouths
  { i: 20, at: 'screamed', id: 'gasp', g: 0.4, src: 'crowd' },
  { i: 20, at: 'bit', id: 'hit', g: 0.3, src: C('guard', 'mia') },                                                   // 20b: the bite
  { i: 20, at: 'grabbed', id: 'scuffle', g: 0.8, src: C('guard', 'dan') },                                           //     boots on the planks
  { i: 23, at: 'swung', id: 'swish', g: 0.6, src: C('dan', 'fish1', 'fish2') },                                      // 23b: the swing
  { i: 24, at: 'one', id: 'swish', g: 0.5, src: C('dan', 'fish1', 'fish2') },                                        // 24a: each swing
  { i: 24, at: 'two', id: 'swish', g: 0.55, src: C('dan', 'fish1', 'fish2') },
  { i: 24, at: 'three', id: 'swish', g: 0.6, src: C('dan', 'fish1', 'fish2') },
  { i: 24, at: ['three', 0.4], id: 'whoosh', g: 0.7, src: C('dan') },                                                // 24b: the release
  { i: 24, at: ['three', 0.45], id: 'rush', dur: 1.55, g: 0.8, src: C('dan') },                                      //     falling (into 25a)
  { i: 25, at: 'flew', id: 'glint', g: 0.9, src: 'glasses', proxy: ['dan'] },                                        // 25a: the glasses fly
  { i: 25, at: 'hit', id: 'splash', size: 1.0, g: 1.0, src: 'splash' },                                              // 25b: the splash
  { i: 25, at: 'black', id: 'splash_s', g: 1.2, src: 'glasses' },                                                    //     the glasses land
  { i: 26, at: 'up', id: 'splash_s', g: 1.8, src: C('dan') },                                                        // 26a: he breaks the surface
  { i: 27, at: { start: 0.05 }, id: 'gust', dur: 2.6, g: 1.0, src: 'banner', proxy: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'mia', 'mom'] }, // 27a
  { i: 27, at: 'wind', id: 'tarp_flap', dur: 0.3, rate: 11, g: 0.6, src: 'tarp' },
  { i: 27, at: 'ripped', id: 'tarp_rip', g: 1.0, src: 'tarp' },                                                      // 27b: it tears off
  { i: 27, at: 'tarp', id: 'whoosh', g: 0.6, src: 'tarp' },                                                          //     and flies
  { i: 29, at: 'deal', id: 'jingle', g: 0.6, src: 'key' },                                                           // 29a: the key
  { i: 32, at: ['sold', 0.12], id: 'page', g: 0.8, src: 'contract' },                                                // 32b: the paper
  { i: 34, at: 'bowl', id: 'bowl_tap', g: 0.8, src: 'bowl' },                                                        // 34a: the bowl on the rail
  { i: 35, while: [['moved', -0.04], { next: 0 }], id: 'rumble', g: 0.8, src: 'shadow' },                            // 35b: the body below
  { i: 35, at: ['moved', 0.1], id: 'bubbles', dur: 1.0, g: 0.8, src: C('dan') },                                     //     his kicking
  { i: 36, while: [{ start: 0 }, { next: 0 }], id: 'rumble', g: 0.7, src: 'shadow' },                                // 36a: bigger than the dock
  { i: 36, at: 'bigger', id: 'gasp', g: 0.6, src: 'crowd' },
  { i: 37, while: [{ start: 0 }, { next: 0 }], id: 'growl', g: 0.8, src: 'eye' },                                    // 37a: the eye
  { i: 37, at: { start: 0.1 }, id: 'bubbles', dur: 1.0, g: 0.6, src: 'eye' },
  { i: 38, at: 'splashed', id: 'rope_slap', g: 0.9, src: 'rope', proxy: ['dan'] },                                   // 38b: the rope lands
  { i: 38, at: ['splashed', 0.03], id: 'splash_s', g: 1.0, src: 'rope', proxy: ['dan'] },
  { i: 38, at: 'next', id: 'rope_grab', g: 0.8, src: C('dan') },                                                     //     his hands on it
  { i: 39, at: ['mia', 0.1], id: 'boat_creak', g: 0.6, src: 'boat' },                                                // 39b: the boat
  { i: 39, at: 'boat', id: 'rope_creak', dur: 0.9, g: 0.7, src: 'rope', proxy: ['dan'] },                            //     the rope takes his weight
  { i: 40, at: 'threw', id: 'rope_whip', g: 0.8, src: 'rope', proxy: ['mia'] },                                      // 40a: she throws it
  { i: 40, at: 'rope', id: 'rope_creak', dur: 0.6, g: 0.6, src: 'rope', proxy: ['dan'] },
  { i: 42, at: { start: 0.05 }, id: 'churn', dur: 0.6, g: 0.7, src: C('dan') },                                      // 42a: his legs leave the water
  { i: 42, at: 'climbed', id: 'rope_creak', dur: 1.2, g: 0.8, src: 'rope', proxy: ['dan'] },
  { i: 42, at: 'fast', id: 'rumble', dur: 1.6, g: 0.7, src: 'shadow' },                                              // 42b: the dome swells
  { i: 43, at: 'mouth', id: 'jaws_rise', g: 1.0, src: 'jaws' },                                                      // 43b: the mouth
  { i: 43, at: 'came', id: 'growl', dur: 1.4, g: 0.8, src: 'jaws' },
  { i: 44, at: 'snapped', id: 'jaws_snap', g: 1.0, src: 'jaws' },                                                    // 44a: SNAP
  { i: 44, at: ['where', 0.05], id: 'deck_thud', g: 0.9, src: C('dan') },                                            // 44b: he lands on deck
  { i: 44, at: 'been', id: 'splash', size: 0.9, g: 0.7, src: 'jaws' },                                               //     the jaws sink
  { i: 45, at: 'cut', id: 'knife_saw', dur: 0.9, g: 1.0, src: 'knife', proxy: ['mia'] },                             // 45b: the knife
  { i: 45, at: 'boat', id: 'rope_snap', g: 1.0, src: 'moor', proxy: ['boat'] },                                      // 45c: the line parts
  { i: 46, at: 'filled', id: 'sail_whump', g: 1.0, src: 'sail', proxy: ['boat'] },                                   // 46a: the sail fills
  { i: 46, while: [['moving', -0.3], { line: 52, next: 0 }], id: 'wash', g: 0.8, src: 'boat' },                      // 46b-52: the bow wave
  { i: 50, at: 'boat', id: 'jingle', g: 0.5, src: 'key' },                                                           // 50a: the key in Dad's hand
  { i: 52, at: 'rocks', id: 'surf', g: 0.6, src: 'seaRocks' },                                                       // 52a: surf on the rocks
];
// the 9 white flashes (docs/shotlist.md 0.3): sting on the word, zoom 0.12 s before the crash when the act has one
const STINGS = [[1, 'monster'], [2, 'me'], [5, 'rocks'], [19, 'daniel'], [25, 'hit'], [28, 'daniel'], [32, 'sold'], [37, 'up'], [43, 'mouth']];

// ---------------------------------------------------------------------------------------------------------------------
let S = null; // state built on the first dry() frame
function anchor(H, i, a) {
  if (a === undefined || a === null) return H.L(i).start;
  if (typeof a === 'number') return H.at(i, a);
  if (typeof a === 'string') return H.W(i, a);
  if (Array.isArray(a)) return anchor(H, i, a[0]) + a[1];
  const j = a.line ?? i;
  if (a.next !== undefined) return (j + 1 < H.TIMING.timing.length ? H.shotStart(j + 1) : H.TOTAL) + a.next;
  if (a.start !== undefined) return H.shotStart(j) + a.start;
  if (a.end !== undefined) return H.L(j).end + a.end;
  return H.L(i).start;
}
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function indexAssets(E) { // asset name -> every mesh in the world that is a copy of it (clones share their geometry)
  const geo = new Map(), out = {};
  for (const lib of [E.G, E.RBX]) for (const [name, g] of Object.entries(lib || {})) if (g && g.scene) g.scene.traverse(n => { if (n.isMesh && n.geometry && !geo.has(n.geometry)) geo.set(n.geometry, name); });
  E.scene.traverse(n => { if (n.isMesh && n.geometry) { const a = geo.get(n.geometry); if (a) (out[a] = out[a] || []).push(n); } });
  return out;
}
function meshSeen(E, H, m, maxD) {
  if (!shown(m)) return false;
  m.updateWorldMatrix(true, false);
  if (!H.frustum.intersectsObject(m)) return false;
  const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
  const c = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld);
  return c.distanceTo(H.camera.position) < maxD;
}
function chSeen(E, H, id, maxD = 30) {
  const ch = E.CH[id]; if (!ch || !ch.g.userData.active || !ch.g.visible) return false;
  const p = ch.g.position; if (p.distanceTo(H.camera.position) > maxD) return false;
  const s = ch.g.scale.y || 1;
  return [0.9, 1.6, 2.0].some(y => H.inView(p.clone().setY(p.y + y * s)));
}
const CROWD_ID = /^(c\d+|fish\d|guard)$/;
function crowdSeen(E, H, n) { let k = 0; for (const ch of E.allChars) if (CROWD_ID.test(ch.id) && chSeen(E, H, ch.id, 40) && ++k >= n) return true; return false; }
function srcExists(E, spec) {
  if (!spec) return false;
  if ((spec.a || []).some(a => (S.assets[a] || []).length)) return true;
  if ((spec.set || []).some(k => E.SET[k] && (E.SET[k].isObject3D || E.SET[k].isVector3))) return true;
  if ((spec.ch || []).some(id => E.CH[id])) return true;
  return !!spec.crowd;
}
function srcSeen(E, H, spec, maxD = 45) {
  for (const a of spec.a || []) for (const m of S.assets[a] || []) if (meshSeen(E, H, m, maxD)) return true;
  for (const k of spec.set || []) {
    const v = E.SET[k]; if (!v) continue;
    if (v.isVector3 && H.inView(v) && v.distanceTo(H.camera.position) < maxD) return true;
    if (v.isObject3D) { let hit = false; v.traverse(n => { if (!hit && n.isMesh && meshSeen(E, H, n, maxD)) hit = true; }); if (hit) return true; }
  }
  for (const id of spec.ch || []) if (chSeen(E, H, id)) return true;
  if (spec.crowd && crowdSeen(E, H, spec.crowd)) return true;
  return false;
}
function setup(E, H) {
  S = { assets: indexAssets(E), all: E.Q && E.Q.get && E.Q.get('snd') === 'all', cues: [], beds: { waves: [], wind: [], last: '' }, report: [], pushed: [] };
  // record every H.push (the acts' events(H) included) so beats() never doubles a cue an act already placed
  const orig = H.push; H.push = (t, id, o = {}) => { if (t !== null && t !== undefined) S.pushed.push({ t, id }); return orig(t, id, o); };
  for (const c of OBJ) {
    const spec = typeof c.src === 'string' ? SRC[c.src] : c.src;
    let use = spec, via = 'source';
    if (!srcExists(E, spec)) {
      if (c.proxy) { use = { ch: c.proxy.filter(x => E.CH[x]), set: c.proxy.filter(x => !E.CH[x] && SRC[x]).flatMap(x => SRC[x].set || []), a: c.proxy.filter(x => SRC[x]).flatMap(x => SRC[x].a || []) }; via = 'proxy'; }
      else use = null;
    }
    const w = c.while ? [anchor(H, c.i, c.while[0]), anchor(H, c.i, c.while[1])] : null;
    const t = w ? w[0] : anchor(H, c.i, c.at);
    S.cues.push({ c, use, via, t, w, seen: false, runs: [], run: null, src: typeof c.src === 'string' ? c.src : (c.src.ch || []).join('|') });
  }
  // crowd hush windows (17 "names" -> 18, and 21-22): the town holds its breath
  S.hush = [[H.W(17, 'names'), H.shotStart(19)], [H.shotStart(21), H.shotStart(23)]];
}
const DT = 1 / 60;
export function dry(E, H) {
  if (!S) setup(E, H);
  const t = H.t;
  for (const q of S.cues) {
    if (q.w) { // while-cue: runs of frames with the source in frame inside [w0, w1)
      if (t < q.w[0] - 1e-6 || t >= q.w[1]) { if (q.run) { q.runs.push(q.run); q.run = null; } continue; }
      const ok = S.all || (q.use && srcSeen(E, H, q.use));
      if (ok) { if (q.run && Math.abs(q.run.e - t) < DT * 1.5) q.run.e = t + DT; else { if (q.run) q.runs.push(q.run); q.run = { s: t, e: t + DT }; } }
      continue;
    }
    if (q.seen || t < q.t - 0.05 || t > q.t + 0.2) continue; // one-shot: the source must be in frame around the word
    if (S.all || (q.use && srcSeen(E, H, q.use))) q.seen = true;
  }
  // beds held per sub-shot: the sea (by how close the camera is to the water) and the wind after the gust
  if (H.key !== S.beds.last) {
    S.beds.last = H.key;
    const cp = H.camera.position, look = E.curLookName, under = look === 'under' || cp.y < -0.05;
    const out = !H.indoor && !under && look !== 'fog' && cp.x < 250 && E.nearWater(cp, 60);
    const kind = (H.i >= 52 && H.i <= 56) || H.i === 58 ? 'sea' : 'harbour', // 57: Dad at the empty mooring (the harbour)
          g = !out ? 0 : (E.nearWater(cp, 8) && cp.y < 5 ? 1 : 0.55) * (H.i >= 57 ? 0.8 : 1);
    S.beds.cur = { waves: out ? kind + ':' + g : '', wind: !H.indoor && !under && cp.x < 250 && H.i >= 27 ? 'wind' : '' };
  }
  for (const b of ['waves', 'wind']) {
    const v = S.beds.cur[b], L = S.beds[b], r = L[L.length - 1];
    if (!v) continue;
    if (r && r.v === v && Math.abs(r.e - t) < DT * 1.5) r.e = t + DT; else L.push({ v, s: t, e: t + DT });
  }
}
export function ambience(E, H, st) {
  const look = E.curLookName, under = look === 'under' || H.camera.position.y < -0.05;
  if (under) { st.amb = 'under'; st.lake = false; st.crowd = ''; return; }
  if (look === 'fog') { st.amb = 'storm'; st.lake = false; }               // last winter: the wreck in the storm
  if (st.amb === 'morning') st.amb = 'day';                                 // the morning harbour outside
  if (st.amb === 'room_day') st.amb = 'room_morning';                       // the kitchen: no clock tick in the bed (13a has its own)
  if (S && S.hush.some(([a, b]) => H.t >= a && H.t < b)) st.crowd = '';
}
export function beats(E, H) {
  if (!S) return;
  const has = (id, t, tol = 0.3) => S.pushed.some(e => e.id === id && Math.abs(e.t - t) < tol);
  const put = (t, id, o = {}) => { if (!has(id, t)) H.push(t, id, o); };
  const crashNear = (i, t) => { for (const o of (H.E.SUBS[i] || [])) if (o.s.crash) { const tc = H.shotStart(i) + o.tc; if (Math.abs(tc - t) < 0.35) return tc; } return null; };
  const opts = c => { const o = {}; for (const k of ['g', 'dur', 'size', 'rate', 'kind']) if (c[k] !== undefined) o[k] = c[k]; return o; };

  // ---- non-diegetic: the hook boom, the stings (white flashes) with their crash zooms, swells, drones, story hits ----
  put(0.02, 'boom', { g: 0.5 });
  for (const [i, w] of STINGS) {
    const tw = H.W(i, w), tc = crashNear(i, tw), t = tc ?? tw;
    if (tc !== null) put(tc - 0.12, 'zoom');
    put(t, 'sting');
    if (i === 28) put(t - 1.6, 'swell', { g: 0.8 });                     // the letters: a rise into DANIEL
  }
  const drone = (a, b) => put(a, 'drone', { dur: +(b - a).toFixed(3) });
  drone(H.W(0, 'kid') - 0.04, H.L(1).end + 0.2);                          // the hook: the kid, the sea monster
  drone(H.W(28, 'said') - 0.04, H.L(30).end + 0.3);                       // the name on the boat -> the deal
  drone(H.W(35, 'moved') - 0.04, H.L(37).end + 0.4);                      // something huge under his feet -> the eye
  drone(H.W(56, 'mia'), H.L(57).end + 0.3);                               // "and Mia is eight" -> the bigger boat
  const storyHit = (i, w, id, g) => { const tw = H.W(i, w), tc = crashNear(i, tw); put(tc ?? tw, id, { g }); };
  storyHit(20, 'mia', 'hit', 0.45);                                       // Mia screamed (20a crash)
  storyHit(24, 'three', 'hit', 0.45);                                     // "three!" (24b crash)
  storyHit(47, 'stop', 'hit', 0.45);                                      // "Stop them!" (47a crash)
  { const t = crashNear(57, H.shotStart(57) + 0.05) ?? H.shotStart(57) + 0.05; put(t, 'boom', { g: 0.55 }); } // 57a: the plaque, 2025 DANIEL

  // ---- object sounds, gated on their source being in frame ----
  let skipped = 0;
  for (const q of S.cues) {
    const c = q.c, base = opts(c);
    if (q.w) {
      if (q.run) { q.runs.push(q.run); q.run = null; }
      const runs = q.runs.filter(r => r.e - r.s >= 0.25);
      for (const r of runs) {
        if (c.every) for (let s = r.s + 0.08; s < r.e - 0.3; s += c.every) put(s, c.id, base);
        else put(r.s, c.id, { ...base, dur: +(r.e - r.s + 0.15).toFixed(3) });
      }
      S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, while: q.w.map(x => +x.toFixed(2)), runs: runs.map(r => [+r.s.toFixed(2), +r.e.toFixed(2)]), status: runs.length ? 'pushed' : q.use ? 'not in frame' : 'no source' });
      if (!runs.length) skipped++;
      continue;
    }
    if (q.seen) put(q.t, c.id, base); else skipped++;
    S.report.push({ line: c.i, id: c.id, src: q.src, via: q.via, t: +q.t.toFixed(2), status: q.seen ? (S.all ? 'pushed (snd=all)' : 'pushed') : q.use ? 'not in frame' : 'no source' });
  }

  // ---- beds: the sea and the wind ----
  for (const r of S.beds.waves) { const [kind, g] = r.v.split(':'); if (r.e - r.s > 0.05) H.push(r.s, 'waves', { kind, g: +g, dur: +(r.e - r.s).toFixed(3) }); }
  for (const r of S.beds.wind) if (r.e - r.s > 0.05) H.push(r.s, 'wind', { dur: +(r.e - r.s).toFixed(3) });

  window.SND_REPORT = S.report;
  if (skipped) console.warn(`cues.js: ${skipped} of ${S.cues.length} object cues not placed (source not in frame or not in the world yet): ` +
    S.report.filter(r => !String(r.status).startsWith('pushed')).map(r => `${r.line}:${r.id}(${r.status === 'no source' ? 'no ' + r.src : 'off-screen'})`).join(' '));
}

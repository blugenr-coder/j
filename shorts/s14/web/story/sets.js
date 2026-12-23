// s14 "Never Climb the Mountain" (video #14) - the world and the cast. SETUP (docs/SETUP_14.md): a fork of s12's sets.js with
// s12's STORY SETS STRIPPED (the tree town, the giant trees, the home branches, the storm branch / ladder, the lower village,
// the hands field, the destruction rigs in use, the rain, the villagers / tree-town extras). The s12 original:
// /home/user/j/shorts/s12/web/story/sets.js (and the setup scratch copy /tmp/claude-0/s/949951425115/scratchpad/s14/setup/s12_story_orig/).
// Loaded first; the engine calls build(E) once, cast(E) once, boot(E) after the lamp fx, reset(E, t, i) every frame BEFORE the
// shot, after(E, t, i) after it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// KEPT (engine glue + the #12 LIBRARY, all importable / callable):
//   CAM { fov: 85 }              the r8 lens (docs/LENS_R8.md). Add any other CAM field to THIS object.
//   kit12.js buildKit(E, ST)     the kit modules + helpers WITHOUT any set: SET.kit.* (m12/trees.js kitTrees: trunk / root /
//                                branch / leaf-crown / breakable-branch builders + bark textures; m12/bridges.js kitBridges:
//                                decks, planks, rope bridges, ladders, ropes, railings; m12/village.js kitVillage: lantern
//                                strings), SET.aim / SET.hand / SET.reach / SET.prone / SET.piggy, SET.silhouette, SET.bracelet,
//                                SET.wind (needs SET.trees), and m12/fog.js's fog layer (OFF: only looks listed in ST.fogLook
//                                draw it, and no s14 look is).
//   SET.lantern(p, ry, s)        = ST.lantern: the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx).
//   LIB                          the s12 set builders, NOT called here, for the design parts to reuse or crib from:
//                                buildHome / buildTownHouses (m12/houses.js, the t12 cabins), buildVillage (m12/village.js),
//                                buildGiants (m12/trees.js), townSchool / Shop / Party (m12/townbuildings.js), buildDestruct
//                                (m12/destruct.js: the baked rigid-body rigs; s12's rigs need s12's sets: crib its approach
//                                (a pure function of rig time) for the ERUPTION rig), buildHands (kit12.js; it hides lamp fx
//                                above / below the s12 fog heights: do NOT call it in s14).
//   LOOKS                        r8 templates (NIGHT / WARM / DAY, docs/LOOK_R8.md) -> s14 PLACEHOLDER looks (tune in design):
//                                mnight (the town under the mountain at night), mhome (the bedroom / kitchen at night, warm),
//                                mpath (the mountain path, red sky), mcrater (the summit: lava light), mdawn (sunrise),
//                                mday (the bakery / town by day).
//   home(o)                      props reset() puts back every frame (pose + visibility)
//   image-based fill per look, the r8 world desaturation (SET.desatWorld() after adding sets), the night softening of bluish
//   lights, SET.flash(k) (a one-frame light flash: the eruption / the transformation can use it)
//   cast(): dan (av2_daniel, glasses ON every face, blue hoodie), mia (av2_sophie at MIA_H 0.76 = #12's 7-year-old little
//           sister, + the r8 hair fix), mom (av2_mom), dad (av2_dad, hat / satchel hidden: the baker's apron is the cast part),
//           SET.crowd(id, av) for townspeople (add the av to EXTRAS); castSetup (cast12.js: round faces, Mia's size, stances,
//           the pose / contact helpers: SET.hug, SET.ridePiggy, SET.clash, ...).
// STUB SET (setup only): SET.MAP.Stub (0, 0, 0) on a plain ground disc with one lake house, a tree, a glowing lantern post and a
// placeholder dark mountain cone to the north (-Z). The sets part replaces it.
import { buildKit, buildHands, Y_FB, Y_FT } from './kit12.js';
import { lanternKit, buildVillage } from './m12/village.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { buildGiants } from './m12/trees.js';
import { buildDestruct } from './m12/destruct.js';
import { townSchool, townShop, townParty } from './m12/townbuildings.js';
import { cast14, castReset14, castAfter14, TOWN } from './cast14.js';   // the cast part (#14): faces + eyebrows, Dad's apron, props, pose helpers (docs in cast14.js; it calls cast12.js castSetup)
import { buildWorld14, ASSETS14 } from './m14/world14.js';   // design r1: the s14 world layout (docs/STAGING.md); sets r1: + the GLBs the sets add
import { TOWN_ASSETS, VILLAGERS } from './m14/town14v.js';   // (village redo, REDO_LOG.md) the village GLBs + the townsfolk v0..v35
import { PROPS14_ASSETS } from './m14/props14.js';   // (props redo, REDO_LOG.md) the bpy props: bread, basket, flashlight, swing, burned houses, kitchen + bedroom dressing
import { makeDragon, makeDragons } from './dragons14.js';   // models r2 (review14_2: wired in; was the design r1 blockout m14/dragon14.js, same API): the two dragons (Dad red, Daniel blue) + DR helpers
export { makeDragon };
export { Y_FB, Y_FT };
export const LIB = { buildHands, buildVillage, buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool, townShop, townParty };
export const CAM = { fov: 85 };
export const ASSETS = [
  // the lake kit #12 reused (houses, lanterns, bridge, ladder, rope, small trees, nature, street props): listed so they are loaded
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern', 'bt_lantern_post', 'fs_lantern_string', 'bridge', 'bt_ladder',
  'bt_rope_coil', 'tree', 'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_grass_tuft', 'nt_birch', 'nt_oak2', 'nt_log', 'nt_mushrooms',
  'st_bench_park', 'st_flowerbed', 'st_picket_fence', 'st_planter', 'nt_bush_flower', 'bt2_barrels', 'st_crates', 'fs_bell_post',
  // #12's own models (src/models/t12_*.py): the village props, the cabins, the school / shop / party
  't12_well', 't12_cart', 't12_trunk_lantern', 't12_paper_lantern', 't12_washline', 't12_market', 't12_kerb',
  't12_home', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c', 't12_school', 't12_shop', 't12_party', ...ASSETS14, ...TOWN_ASSETS, ...PROPS14_ASSETS].filter((n, k, a) => a.indexOf(n) === k);
// the cast: Daniel = av2_daniel (glasses: true), Mia (little sister, 7) = av2_sophie, Mom = av2_mom, Dad = av2_dad (human form);
// extras via SET.crowd (add [id, av] here so the av is loaded: av_crowd_NN, assets/rbx/meta_crowd.json)
export const EXTRAS = [...TOWN, ...VILLAGERS];   // (village redo: + VILLAGERS v0..v35, town14v.js)   // cast14.js TOWN: t1-t3 adults, t4-t5 kids, t6 the kid of fifty years ago
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_dad', ...EXTRAS.map(x => x[1])];

// r8 LOOKS (docs/LOOK_R8.md; STYLE_REF8 2.3): each look: AgX exposure (exp), a hemisphere fill, an image-based fill (env: [sky,
// horizon, ground, intensity]), the key (sun: [colour, intensity, direction toward the light]), the 2D grade (sat / con / bri)
// and a bloom threshold. The engine's look(name, focus) puts the key at focus + dir * 80.
const BLOOM_R8 = [0.52, 4.0, 0.28];
const NIGHT = o => ({ sky: 'night', fog: [0x000000, 200, 600], night: true, indoor: true, water: 0xb0bccc,
  hemi: [0xa2aecb, 0x4e4c56, 1.12], sun: [0xd2d9ec, 2.9, [-0.12, 1.0, -0.8]], exp: 1.28, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.52],
  sat: 0.95, con: 0.97, bri: 1.03, bloom: BLOOM_R8, ...o });
const WARM = o => ({ sky: 'dusk', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x7a7080,
  hemi: [0xc0d8f8, 0x7a746e, 1.0], sun: [0xffe8d8, 2.6, [0.25, 0.21, -1]], exp: 1.1, env: [0xc4d6f2, 0xd0ccc6, 0x62605a, 0.5],
  sat: 0.92, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
const DAY = o => ({ sky: 'day', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x8fa3a8,
  hemi: [0xe6eeff, 0x9a8e80, 1.0], sun: [0xfff2e2, 2.8, [0.4, 0.75, -1]], exp: 0.96, env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.55],
  sat: 1.05, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
// s14 PLACEHOLDER looks (setup; outdoor = indoor: false so the engine's distance fog and lamp glows apply). mnight starts from
// #12's tnight (the lake night: deep blue, warm practicals, mean luma >= 65). The design part tunes them (the lava glow, the
// red sky, the sunrise); the names are free.
export const LOOKS = {
  mnight: NIGHT({ indoor: false, exp: 1.5,   // (sets r1: 1.42 -> 1.5, the burned half / the mountain lenses >= 65)
    fog: [0x1e2c4a, 70, 380], sun: [0xc4d0f2, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x8ea2d8, 0x34303e, 1.12],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.14, con: 1.08, bloomK: 0.5 }),                        // the town under the mountain at night
  mhome: NIGHT({ indoor: true, exp: 1.32, fog: [0x000000, 200, 600], hemi: [0xa6b2d6, 0x5e5048, 1.2], sun: [0xc8d4f4, 1.1, [-1.0, 0.55, 0.15]],
    env: [0xa8b4d4, 0x7a7070, 0x3a3230, 0.6], sat: 1.04, con: 1.03 }),                                       // the bedroom / kitchen at night (moon + warm lamp)
  mpath: NIGHT({ indoor: false, redSky: 0.8, exp: 1.72, fog: [0x3a1a22, 60, 340], sun: [0xffb08a, 2.4, [0.2, 0.6, -1]], hemi: [0xc49088, 0x40282a, 1.2],
    env: [0xc08070, 0x6a3a38, 0x24181a, 0.55], sat: 1.1, con: 1.06, bloomK: 0.5 }),                         // the mountain path: red sky, hot rocks
  mcrater: NIGHT({ indoor: false, redSky: 0.7, exp: 1.32, fog: [0x3a1612, 70, 360], sun: [0xffa060, 1.8, [0.1, 0.3, -1]], hemi: [0xb88070, 0x4a2216, 0.85],
    env: [0xd08a60, 0x7a3a24, 0x2a1408, 0.6], sat: 1.12, con: 1.07, bloomK: 0.38 }),                         // the summit crater: the lava's light
  mday: DAY({ indoor: false, fog: [0xdfe6ee, 80, 420] }),                                                    // the bakery / town by day
  mdawn: WARM({ indoor: false, sky: 'sunrise', fog: [0xf0c8a8, 90, 460], sun: [0xffd8a8, 2.9, [0.75, 0.16, -0.65]], hemi: [0xd0c8e8, 0x8a6e5a, 1.05],
    env: [0xd8c4d8, 0xf0c8a0, 0x6a5a50, 0.55], exp: 1.08 }),   // sunrise (sets r1: the 'sunrise' sky world14 paints, a low gold key from the east): two dragons fly home, the porch
  mmorning: WARM({ indoor: true, sky: 'sunrise', fog: [0x000000, 200, 600], sun: [0xffd8a8, 2.4, [0.75, 0.3, -0.65]], hemi: [0xe0d4dc, 0x8a6e5a, 1.15],
    env: [0xe0d0d8, 0xf0cca8, 0x6a5a50, 0.6], exp: 1.12 }),   // sets r1: the bedroom / kitchen in the morning (6 a.m., the bread)
};
const MINE = new Set(Object.keys(LOOKS));
for (const L of Object.values(LOOKS)) L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2] };

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
export function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;                                    // module state (built in build())

export function build(E) {
  const { THREE, PI, v3, world, SET, setGround, place } = E;
  setGround(() => 0);
  for (const L of Object.values(LOOKS)) if (!L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  SET.MAP = {};
  ST = { E };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });

  // ===================================================================================================== THE KIT (#12 library)
  // kit12.js buildKit: the kit modules + helpers (no set); the fog layer stays off (no s14 look is in ST.fogLook)
  buildKit(E, ST);
  ST.lantern = lanternKit(E, ST);   // lantern(p, ry, s): the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx)
  SET.lantern = ST.lantern;

  // ===================================================================================================== THE WORLD (design r1)
  // m14/world14.js: the mountain (+ the crater lava, glow, plume), the path + TURN BACK, the town (burned west half, melted swing
  // set, bakery + OVEN BROKEN), the home closing the street, the lava route / river. Layout: docs/STAGING.md "World layout".
  // (replaces the setup stub; SET.MAP.Stub stays a point on the street for the stub acts)
  buildWorld14(E, ST);
  if (E.SET.settleFootprints) E.SET.settleFootprints();   // (props redo, REDO_LOG.md) Mia's prints dropped onto the final ground
  setGround((x, z) => SET.mtnY(x, z));
  // THE TWO DRAGONS (dragons14.js): built once, hidden every frame by reset() unless a shot shows them (d.g.visible = true;
  // d.g.position / rotation; d.pose({...}) every frame). SET.dragons.dad = the huge red dragon (Dad), .dan = the small blue (Daniel).
  // (review14_2) SET.dragons = the dragons14.js pair { dad, dan } + its helpers (holdMia, rideMia, flyAlong, transform, sneeze,
  // sneezeHead, catchOpts, fx): makeDragons adds both to `world` and registers them (and the fx group) with home(..., false).
  SET.dragons = makeDragons(E, { parent: world, home });

  // ===================================================================================================== r8 image-based fill
  ST.pmrem = new THREE.PMREMGenerator(E.renderer); ST.envs = {};
  ST.envOf = (top, mid, bot) => { const key = [top, mid, bot].join(); if (ST.envs[key]) return ST.envs[key];
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const ct = new THREE.Color(top), cm = new THREE.Color(mid), cb = new THREE.Color(bot), c = new THREE.Color();
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / 10; if (y >= 0) c.copy(cm).lerp(ct, Math.pow(y, 0.6)); else c.copy(cm).lerp(cb, Math.pow(-y, 0.45)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = ST.pmrem.fromScene(sc, 0.04); g.dispose(); return (ST.envs[key] = rt.texture); };
  for (const L of Object.values(LOOKS)) if (L.env) ST.envOf(L.env[0], L.env[1], L.env[2]);   // made at boot, not mid-render
  SET.flash = (k = 1) => { ST.flash = Math.max(ST.flash || 0, k); };

  // ===================================================================================================== r8 world desaturation
  // the world's albedo (NOT the cast) is desaturated toward the reference's pastel PBR world (S 0.25, a* +3): call
  // SET.desatWorld() again at the end of build() after adding sets (materials already done are skipped).
  const DESAT = {}, DESAT_K = 0.88;   // (sets part, r2: 0.72 -> 0.88, nearer the lake's own albedo)
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined) return;
    const k = DESAT[m.name] ?? DESAT_K; m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  SET.desat = DESAT;
  SET.desatWorld = (skip = new Set()) => { const walk = o => { if (skip.has(o)) return; if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); for (const c of o.children) walk(c); }; walk(world); };
  SET.desatWorld();
}

// ===================================================================================================== CAST
// Every character uses the original round-eye faces. Daniel ALWAYS wears his glasses (glasses: true: drawn on EVERY face he has).
export function cast(E) {
  const { makeChar, CH, SET } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel: glasses on EVERY face, blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                   // Mia, 7, the little sister (as in #12): the round-eye faces
  makeChar('mom', { av: 'av2_mom' });
  makeChar('dad', { av: 'av2_dad' });                      // Dad, the baker (apron / flour: the cast part)
  miaHair(E);   // r8 fix kept: no strands through her chest / arms in any pose that is not standing straight
  // Dad: no sou'wester, no satchel (av2_dad's outdoor accessories)
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) n.visible = false; });
  // extras: SET.crowd('x1', 'av_crowd_12') -> a character id (add [id, av] to EXTRAS first, or the av is not loaded)
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  for (const [id, av] of EXTRAS) SET.crowd(id, av);
  cast14(E);   // cast14.js: cast12's castSetup (round faces, Mia 0.76, stances, helpers) + the #14 faces / brows / apron / props / poses
}

// FIX r8 (Mia's model, from s8). av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head: 9 pieces (head-local,
// face -Z). The long front strands and the back hair's outer strands hung through her chest and arms in every pose that is not
// standing straight. The fix keeps the look: the curls hanging in front below the chin are removed; the bangs are cut at the chin
// (+ the face window); below the shoulders the back hair is drawn in behind her back and carried by the TORSO (a crawl / a
// piggyback does not swing it through her chest); the two shoulder curls behind move back 0.14.
function miaHair(E) {
  const { CH, THREE } = E;
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (!mh) return;
  let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed();
  const P = g.attributes.position, nT = P.count / 3;
  const key = new Map(), wid = new Int32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); } wid[i] = w; }
  const par = new Int32Array(key.size).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let t = 0; t < nT; t++) { const a = f(wid[3 * t]), b = f(wid[3 * t + 1]), c = f(wid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
  const comp = new Int32Array(nT), box = new Map();
  for (let t = 0; t < nT; t++) { const c = comp[t] = f(wid[3 * t]); let b = box.get(c); if (!b) box.set(c, b = [9, -9, 9, -9, 9, -9]);
    for (let j = 0; j < 3; j++) { const x = P.getX(3 * t + j), y = P.getY(3 * t + j), z = P.getZ(3 * t + j);
      b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } }
  const kind = c => { const b = box.get(c);
    if (b[3] < -0.5 && b[5] < 0) return 'drop';
    if (b[5] < -0.3 && b[3] > 0.3) return 'bangs';
    if (b[4] > -0.05 && b[2] < -1.5) return 'back';
    if (b[4] > 0.3 && b[3] < -0.4) return 'curl';
    return 'keep'; };
  const keep = [];
  for (let t = 0; t < nT; t++) { const k = kind(comp[t]); if (k === 'drop') continue;
    if (k === 'bangs') { let cx = 0, cz = 0, cy = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { const i = 3 * t + j; cx += P.getX(i) / 3; cy += P.getY(i) / 3; cz += P.getZ(i) / 3; y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
      if (cy < -0.62) continue;
      if (cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.64) continue; }
    keep.push(t); }
  const cy = t => (P.getY(3 * t) + P.getY(3 * t + 1) + P.getY(3 * t + 2)) / 3;
  const onTail = t => { const k = kind(comp[t]); return (k === 'back' || k === 'curl') && cy(t) < -0.6; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const make = list => { const ng = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(list.length * 3 * n);
      list.forEach((t, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[t * 3 * n + j]; }); ng.setAttribute(name, new THREE.BufferAttribute(arr, n, a.normalized)); }
    const Q = ng.attributes.position;
    list.forEach((t, q) => { const k = kind(comp[t]);
      for (let j = 0; j < 3; j++) { const i = 3 * q + j; let x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i);
        if (k === 'back') { const w = sm(-0.45, -0.85, y); x *= 1 - w * 0.34; z = z + w * (0.56 + (z - 0.01) * 0.64 - z); }
        if (k === 'curl') { z += 0.14; x *= 0.92; }
        Q.setXYZ(i, x, y, z); } });
    ng.computeVertexNormals(); ng.computeBoundingSphere(); ng.computeBoundingBox(); return ng; };
  const headL = keep.filter(t => !onTail(t)), tailL = keep.filter(onTail);
  mh.geometry = make(headL);
  const HM = CH.mia.P.HeadMesh, HJ = HM.parent, TM = HJ && HJ.parent;
  if (TM && tailL.length) { const tg = make(tailL); const tail = new THREE.Mesh(tg, mh.material); tail.name = 'MiaHairTail'; tail.castShadow = tail.receiveShadow = true;
    HJ.updateMatrix(); HM.updateMatrix(); mh.updateMatrix(); tail.applyMatrix4(new THREE.Matrix4().multiplyMatrices(HJ.matrix, HM.matrix).multiply(mh.matrix)); TM.add(tail); }
}

// after the cast (engine order: build, cast, lamp fx, boot). (s12 built the hands field here: not in s14.)
export function boot(E) { }

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  castReset14(E);   // cast14: props back in their pools, brows / apron to default
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  if (E.SET.lavaT) { E.SET.lavaReset(); E.SET.lavaT(t); }   // the lava (crater, cracks, river), bubbles and plume: pure functions of story time
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
  E.SET.fogK = 1; E.SET.fogFlash = 0; ST.flash = 0;
  for (const id of [...(ST.sil || [])]) E.SET.silhouette(id, 0);
  for (const b of Object.values(ST.bracelets || {})) b.visible = false;
}

export function after(E, t, i) {
  castAfter14(E);   // cast14: Dad's apron skirt clear of his legs
  if (!ST) return;
  if (E.SET.townAfter) E.SET.townAfter(E, t, i);   // (village redo, town14v.js) the townsfolk + chimney smoke for this frame
  const { THREE } = E, L = E.curLook;
  const night = !!(L && L.night);
  // r8 night look: every bluish light an act adds (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores
  // it, so it never compounds); warm practicals (lanterns, windows, lava) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  if (L && L.noMoon) { E.moon.visible = false; E.stars.visible = false; }
  // the red sky dome (world14) on the looks that have redSky (the path, the summit)
  if (E.SET.redSky && L && L.redSky) { E.SET.redSky.visible = true; E.SET.redSky.material.opacity = L.redSky; }
  // SET.flash(k): a light flash for this frame (k 0..1): the sky fill jumps (reset() undoes it)
  if (ST.flash > 0) { const k = Math.min(1, ST.flash); E.hemi.intensity *= 1 + 2.2 * k; E.SET.fogFlash = k; }
  if (ST.fogFrame) ST.fogFrame(E);   // kit12: the fog layer follows the look (off for looks without a fog entry)
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// footsteps: placeholder (the design part decides: the street, the mountain rock, floors)
export function surface(p, E) {
  return 'grass';
}

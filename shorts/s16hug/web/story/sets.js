// s16hug "Hug Before Midnight" (video #16) - the world and the cast. SETUP (docs/SETUP_16.md): a fork of s14's sets.js with
// s14's STORY SETS STRIPPED (the mountain + crater + lava, the path, the town under the mountain, the bakery, the family home,
// the dragons). The s14 original: /home/user/j/shorts/s14/web/story/sets.js (setup scratch copy:
// /tmp/claude-0/s/949951425115/scratchpad/s16hug/setup/s14_story_orig/).
// Loaded first; the engine calls build(E) once, cast(E) once, boot(E) after the lamp fx, reset(E, t, i) every frame BEFORE the
// shot, after(E, t, i) after it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// KEPT (engine glue + the LIBRARIES, all importable, NONE of the set builders called here):
//   CAM { fov: 85 }              the r8 lens (docs/LENS_R8.md). Add any other CAM field to THIS object.
//   kit12.js buildKit(E, ST)     the #12 kit modules + helpers with no set (SET.kit.*, SET.aim / hand / reach / prone / piggy,
//                                SET.silhouette, SET.bracelet, SET.wind; the m12 fog layer, OFF: no s16 look is in ST.fogLook).
//   SET.lantern(p, ry, s)        = ST.lantern (m12/village.js lanternKit): the lake's bt_lantern_post made to glow.
//   LIB                          the set builders, importable, NOT called: #12 (m12/*: buildVillage = the #12 lantern-string
//                                village, buildHome / buildTownHouses, buildGiants, buildDestruct (rigs as pure functions of
//                                rig time: crib it for the firework skid / Leo's ice shell), townSchool / Shop / Party,
//                                buildHands: never call it here) and #14 (m14/*: buildWorld14 (the whole s14 world), townVillage
//                                (m14/town14v.js: the dressed street + 36 townsfolk v0..v35 with per-frame modes)). #13's night
//                                town (/home/user/j/shorts/s13/web/story/m13/town13.js, tower13.js = a bell tower) is NOT
//                                copied: copy it into m13/ if a part wants it.
//   cast14.js (cast14 / castReset14 / castAfter14) the #14 cast part: castSetup (cast12.js) + the face flip fix (browTex keeps
//                                the source texture's flipY: faces upright), the r_* faces, pose / contact helpers (SET.hug,
//                                SET.porchHug, SET.aim, SET.reach2, SET.legEnd, SET.sitOn, ...). Dad's #14 apron / brows are
//                                cast14 defaults (BROW_DEF dad 'burnt'): the s16 cast part must turn them off for Dad.
//   LOOKS                        s16 PLACEHOLDER looks (luma-checked on the stub only): hnight (the square at New Year's night),
//                                hflash (last year: cool flashback tint), hday (the square by day, line 13).
//   home(o)                      props reset() puts back every frame (pose + visibility)
//   the PMREM image fill per look, SET.desatWorld(), the night softening of bluish lights, SET.flash(k).
// THE SQUARE (design r1, docs/ASSETS.md + docs/STAGING.md): m16/square16.js (snow cobbles, the t16 clock tower, houses, lamps,
// stalls, string lights, trees, hills, falling snow, sky14's night sky, crowd16), m16/ice16.js (SET.frost / SET.ice), m16/fx16.js
// (SET.fireworks). The setup's stub disc is gone; SET.MAP.Stub = MAP.Family (-5, 0, 8) so the stub acts still render.
// Statues / Leo / Mr. Fenn: STATUES16 rows in EXTRAS (ids leo, fenn, s_phone, s_sneeze, s_a, s_b, s_c, s_lone, s_hugger).
import { buildKit, buildHands, Y_FB, Y_FT } from './kit12.js';
import { lanternKit, buildVillage } from './m12/village.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { buildGiants } from './m12/trees.js';
import { buildDestruct } from './m12/destruct.js';
import { townSchool, townShop, townParty } from './m12/townbuildings.js';
import { cast14, castReset14, castAfter14, TOWN } from './cast14.js';   // the #14 cast part (face flip fix, faces, pose helpers; it calls cast12.js castSetup)
import { cast16, castReset16, castAfter16, CAST16_ASSETS } from './cast16.js';   // #16 cast part: wear, glasses, mittens, faces, hug / pose helpers (calls cast14)
import { buildWorld14, ASSETS14 } from './m14/world14.js';   // #14 library (NOT called)
import { townVillage, TOWN_ASSETS, VILLAGERS } from './m14/town14v.js';   // #14 village dressing + townsfolk v0..v35 (NOT called; VILLAGERS avatars are loaded for the crowd)
import { PROPS14_ASSETS } from './m14/props14.js';   // #14 props (NOT loaded: add to ASSETS if a part wants one)
// #16 (design part r1): the square, snow, ice / frost, fireworks (web/story/m16/*, docs/ASSETS.md, docs/STAGING.md)
import { square16, SQUARE_ASSETS } from './m16/square16.js';
import { ice16 } from './m16/ice16.js';
import { fx16 } from './m16/fx16.js';
import { world16, WORLD_ASSETS } from './m16/world16.js';   // #16 world part: kiosk, banner, braziers, props, smoke, skid, breath, chimes, day / flashback variants
export { Y_FB, Y_FT };
export const LIB = { buildHands, buildVillage, buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool, townShop, townParty,
  buildWorld14, townVillage, ASSETS14, PROPS14_ASSETS, TOWN_ASSETS };
export const CAM = { fov: 85 };
export const ASSETS = [
  // the lake kit (houses, lanterns, lantern string, trees, street props, the bell post)
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern', 'bt_lantern_post', 'fs_lantern_string', 'bt_rope_coil', 'tree',
  'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_birch', 'st_bench_park', 'st_planter', 'bt2_barrels', 'st_crates', 'fs_bell_post',
  // #12's own models (src/models/t12_*.py): village props, cabins, the market stall
  't12_well', 't12_cart', 't12_trunk_lantern', 't12_paper_lantern', 't12_market', 't12_kerb', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c',
  // #16 design: the square (t16_clock_tower, t16 props, lamps, stalls...)
  ...SQUARE_ASSETS, ...WORLD_ASSETS,
  ...CAST16_ASSETS,   // #16 cast part: winter wear (t16_puffer / beanie / scarf / earmuffs), Mia's mittens, Mr. Fenn's roll
].filter((n, k, a) => a.indexOf(n) === k);
// the cast: Daniel = av2_daniel (glasses: true), Mia = av2_sophie, Mom = av2_mom, Dad = av2_dad; extras: cast14 TOWN t1-t6 +
// the #14 VILLAGERS v0..v35 (crowd avatars; the New Year crowd can reuse them; add more [id, av] rows here)
// #16 design: the statues (ice) + Leo + Mr. Fenn (docs/ASSETS.md C3-C4; the cast part may swap avatars)
export const STATUES16 = [['leo', 'av2_friend'], ['fenn', 'av_gary'], ['s_phone', 'av_crowd_20'], ['s_sneeze', 'av_lunchlady'], ['s_a', 'av_crowd_27'],
  ['s_b', 'av_crowd_15'], ['s_c', 'av_crowd_42'], ['s_lone', 'av_crowd_29'], ['s_hugger', 'av_rosa']];
export const EXTRAS = [...TOWN, ...VILLAGERS, ...STATUES16];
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
// s16 PLACEHOLDER looks (setup; outdoor = indoor: false so the engine's distance fog and lamp glows apply). hnight starts from
// #14's mnight (deep blue night, warm practicals); the design part tunes them (string lights, fireworks glow: mean luma >= 65).
export const LOOKS = {
  hnight: NIGHT({ indoor: false, exp: 1.5, fog: [0x1e2c4a, 70, 380], sun: [0xc4d0f2, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x8ea2d8, 0x34303e, 1.12],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.14, con: 1.08, bloomK: 0.5 }),                        // the square, New Year's Eve, this year
  hflash: NIGHT({ indoor: false, exp: 1.55, fog: [0x2a3a58, 60, 340], sun: [0xc8daf8, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x9ab4e8, 0x38404e, 1.15],
    env: [0x9ab4e8, 0x56688a, 0x202838, 0.6], sat: 0.8, con: 1.04, bloomK: 0.5 }),                          // last year (cool flashback tint)
  hday: DAY({ indoor: false, fog: [0xdfe6ee, 80, 420], sun: [0xfff4e8, 2.6, [0.4, 0.6, -1]] }),             // the square by day (line 13), winter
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
  // kit12.js buildKit: the kit modules + helpers (no set); the fog layer stays off (no s16 look is in ST.fogLook)
  buildKit(E, ST);
  ST.lantern = lanternKit(E, ST);   // lantern(p, ry, s): the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx)
  SET.lantern = ST.lantern;

  // ===================================================================================================== THE SQUARE (#16 design r1)
  // m16/square16.js: the night square (snow cobbles, the clock tower, houses, lamps, stalls, string lights, trees, falling snow).
  // SET.MAP.Stub = MAP.Family (the stub acts stand there). m16/ice16.js: SET.frost / SET.ice / SET.iceProp / SET.statueHold.
  // m16/fx16.js: SET.fireworks / SET.fwList.
  square16(E, ST);
  ice16(E, ST);
  fx16(E, ST);
  world16(E, ST);   // m16/world16.js (the world part): after square16 (MAP) + fx16 (SET.fireworks)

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
  makeChar('dad', { av: 'av2_dad' });                      // Dad (cast14's #14 apron / burnt brows: the s16 cast part turns them off)
  miaHair(E);   // r8 fix kept: no strands through her chest / arms in any pose that is not standing straight
  // Dad: no sou'wester, no satchel (av2_dad's outdoor accessories)
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) n.visible = false; });
  // extras: SET.crowd('x1', 'av_crowd_12') -> a character id (add [id, av] to EXTRAS first, or the av is not loaded)
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  for (const [id, av] of EXTRAS) SET.crowd(id, av);
  cast16(E);   // cast16.js calls cast14(E) first (cast14.js: cast12's castSetup (round faces, Mia 0.76, stances, helpers) + the face flip fix + the #14 faces / brows / apron / props / poses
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
  castReset16(E);   // cast16: castReset14 (props back in their pools, brows / apron default), then Dad plain, glasses on, mittens
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
  E.SET.fogK = 1; E.SET.fogFlash = 0; ST.flash = 0; E.SET.snowK = 1;
  if (ST.iceReset) ST.iceReset(); if (ST.fxReset) ST.fxReset(); if (ST.worldReset) ST.worldReset(E);
  for (const id of [...(ST.sil || [])]) E.SET.silhouette(id, 0);
  for (const b of Object.values(ST.bracelets || {})) b.visible = false;
}

export function after(E, t, i) {
  castAfter16(E);   // cast16: castAfter14 + Mia's mittens for this frame
  if (!ST) return;
  if (ST.worldAfter) ST.worldAfter(E, t, i);   // world16: queued fireworks, braziers, day variant, 2D overlays (chimes, flashback tint)
  if (E.SET.townAfter) E.SET.townAfter(E, t, i);   // (only if a part calls m14 townVillage) the townsfolk for this frame
  const { THREE } = E, L = E.curLook;
  const night = !!(L && L.night);
  // r8 night look: every bluish light an act adds (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores
  // it, so it never compounds); warm practicals (lanterns, windows, lava) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  if (L && L.noMoon) { E.moon.visible = false; E.stars.visible = false; }
  // SET.flash(k): a light flash for this frame (k 0..1): the sky fill jumps (reset() undoes it)
  if (ST.flash > 0) { const k = Math.min(1, ST.flash); E.hemi.intensity *= 1 + 2.2 * k; E.SET.fogFlash = k; }
  if (ST.fogFrame) ST.fogFrame(E);   // kit12: the fog layer follows the look (off for looks without a fog entry)
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// footsteps: placeholder (the design part decides: cobbles / snow)
export function surface(p, E) {
  return 'stone';
}

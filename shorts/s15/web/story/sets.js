// s15 "Every Raindrop = 1 Year" (video #15) - the world and the cast. SETUP (docs/SETUP_15.md): a fork of s14's sets.js with
// s14's STORY SETS STRIPPED (the mountain + crater lava, the path / TURN BACK, the burned town + bakery, the bedroom with the
// mountain window, the eruption + lava river rig, the two dragons, Dad the baker, the townspeople). The s14 original:
// /home/user/j/shorts/s14/web/story/sets.js (and the setup scratch copy /tmp/claude-0/s/949951425115/scratchpad/s15/setup/s14_story_orig/).
// Loaded first; the engine calls build(E) once, cast(E) once, boot(E) after the lamp fx, reset(E, t, i) every frame BEFORE the
// shot, after(E, t, i) after it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// KEPT (engine glue + the LIBRARIES, all importable; only the #12 kit is called):
//   CAM { fov: 85 }              the r8 lens (docs/LENS_R8.md). Add any other CAM field to THIS object.
//   kit12.js buildKit(E, ST)     the kit modules + helpers WITHOUT any set: SET.kit.* (m12/trees.js kitTrees, m12/bridges.js
//                                kitBridges, m12/village.js kitVillage: lantern strings), SET.aim / SET.hand / SET.reach /
//                                SET.prone / SET.piggy, SET.silhouette, SET.bracelet, SET.wind (needs SET.trees), and m12/fog.js's
//                                fog layer (OFF: only looks listed in ST.fogLook draw it, and no s15 look is).
//   SET.lantern(p, ry, s)        = ST.lantern: the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx).
//   LIB   (#12, NOT called)      buildHome / buildTownHouses (m12/houses.js, the t12 cabins), buildVillage (m12/village.js),
//                                buildGiants (m12/trees.js), townSchool / Shop / Party (m12/townbuildings.js), buildDestruct
//                                (m12/destruct.js: the baked rigid-body rigs, a pure function of rig time: THE approach for the
//                                ROOF RIPPED OFF rig; s12's own rigs need s12's sets), buildHands (kit12.js; it hides lamp fx
//                                above / below the s12 fog heights: do NOT call it).
//   LIB13 (#13, NOT called)      sets13.js buildSets13 (all of #13's sets at once) and the m13 modules one by one: util13 (materials,
//                                merged meshes, canvas textures: dirt, shingles, stone, grain), props13 (held props + the
//                                practical-light pool SET.light13), ground13, tower13, tunnel13, woods13, town13 (THE NIGHT TOWN:
//                                street, houses with lit windows, lamps, lantern strings), home13 (THE BEDROOM + the kitchen).
//                                Each is (E, ST, U = util13(E)) and pushes its per-frame resets on ST.reset13 (reset() runs them).
//                                ASSETS13 is in ASSETS (loaded), so any of them can be called from build().
//   LIB14 (#14, NOT called)      m14/world14.js buildWorld14 (the whole #14 world), home14 (bedroom with a window, kitchen, Mom's
//                                window), town14, props14, lava14, erupt14 (a rig that is a pure function of story time), dragon14;
//                                cast14.js (the #14 cast helpers: eyebrows, props, pose helpers; it calls cast12 castSetup).
//                                ASSETS14 is in ASSETS (loaded).
//   cast13.js (#13, NOT called)  the #13 cast: Mia the BIG sister = av_crowd_22 with Daniel's skin at 1.14 x Daniel (reproduced in
//                                cast() below without the 100 extras), the r13 faces (registered here: wide, blink, stare, awake,
//                                cry_closed, ...), wax, guards, prop pools and pose helpers (SET.tuckIn, SET.run13, SET.hug13 ...).
//   LOOKS                        r8 templates (NIGHT / WARM / DAY, docs/LOOK_R8.md) -> s15 PLACEHOLDER looks (tune in design):
//                                rnight (the town in the rain at night: wet street, warm windows, lamps), rhome (the bedroom /
//                                kitchen at night, warm lamp + the window), rshelter (inside the storm shelter: dry, warm, lit),
//                                rflash (the flashback: desaturated), rgrey (the rainy day: the ending side by side).
//   home(o)                      props reset() puts back every frame (pose + visibility)
//   image-based fill per look, the r8 world desaturation (SET.desatWorld() after adding sets), the night softening of bluish
//   lights, SET.flash(k) (a one-frame LIGHTNING flash).
//   cast(): dan (av2_daniel, glasses ON every face, blue hoodie), mia (#13's big sister: av_crowd_22 + Daniel's skin, 1.14 x
//           Daniel = the 17-year-old stage; the age stages 18 / 22 are the cast part's), mom (av2_mom; the raincoat is the cast
//           part's); castSetup (cast12.js: round faces, f_c_* redirects, stances, pose / contact helpers SET.hug, SET.clash ...)
//           + the r13 face set. SET.crowd(id, av) for extras (add the av to EXTRAS). SET.bodyH(id) = body height (no hair).
// THE #15 WORLD (design r1, docs/ASSETS.md + docs/STAGING.md): m15/world15.js (#13's night town + covered sidewalks + the shelter
// + the wet look + #13's interiors), m15/rain15.js (SET.rain15: rain, splashes, ripples, drips, window drops, lightning),
// m15/age15.js (SET.age15 / SET.shimmer15, called in boot()). SET.MAP.Stub = (0, 0, -4) on the open street (the stub acts).
import { buildKit, buildHands, Y_FB, Y_FT } from './kit12.js';
import { lanternKit, buildVillage } from './m12/village.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { buildGiants } from './m12/trees.js';
import { buildDestruct } from './m12/destruct.js';
import { townSchool, townShop, townParty } from './m12/townbuildings.js';
import { castSetup } from './cast12.js';
import { buildSets13, ASSETS13 } from './sets13.js';
import { util13 } from './m13/util13.js';
import { props13 } from './m13/props13.js';
import { ground13 } from './m13/ground13.js';
import { tower13 } from './m13/tower13.js';
import { tunnel13 } from './m13/tunnel13.js';
import { woods13 } from './m13/woods13.js';
import { town13 } from './m13/town13.js';
import { home13 } from './m13/home13.js';
import { buildWorld14, ASSETS14 } from './m14/world14.js';
import { home14 } from './m14/home14.js';
import { town14 } from './m14/town14.js';
import { props14 } from './m14/props14.js';
import { lavaMat } from './m14/lava14.js';
import { erupt14 } from './m14/erupt14.js';
import { makeDragon } from './m14/dragon14.js';
import { world15, ASSETS15 } from './m15/world15.js';   // (sets part: ASSETS15 = the GLBs the #15 sets place)
import { age15 } from './m15/age15.js';
import { fx15 } from './rain15.js';   // web/story/rain15.js: SET.fx15 (age curves on words, the hit, umbrella, coat, gusts)
import { castMake15, cast15, CAST15_RBX, CAST15_ASSETS } from './cast15.js';   // THE #15 CAST (web/story/cast15.js)
export { Y_FB, Y_FT };
export const LIB = { buildHands, buildVillage, buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool, townShop, townParty };
export const LIB13 = { buildSets13, util13, props13, ground13, tower13, tunnel13, woods13, town13, home13 };
export const LIB14 = { buildWorld14, home14, town14, props14, lavaMat, erupt14, makeDragon };
export const CAM = { fov: 85 };
export const ASSETS = [...new Set([
  // the lake kit #12 reused (houses, lanterns, bridge, ladder, rope, small trees, nature, street props): listed so they are loaded
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern', 'bt_lantern_post', 'fs_lantern_string', 'bridge', 'bt_ladder',
  'bt_rope_coil', 'tree', 'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_grass_tuft', 'nt_birch', 'nt_oak2', 'nt_log', 'nt_mushrooms',
  'st_bench_park', 'st_flowerbed', 'st_picket_fence', 'st_planter', 'nt_bush_flower', 'bt2_barrels', 'st_crates', 'fs_bell_post',
  // #12's own models (src/models/t12_*.py): the village props, the cabins, the school / shop / party
  't12_well', 't12_cart', 't12_trunk_lantern', 't12_paper_lantern', 't12_washline', 't12_market', 't12_kerb',
  't12_home', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c', 't12_school', 't12_shop', 't12_party',
  // #13's (night town, bedroom, kitchen) and #14's (bedroom, kitchen, town) GLBs: loaded so the libraries can be called
  ...ASSETS13, ...ASSETS14, ...CAST15_ASSETS, ...ASSETS15])];
// the cast: Daniel = av2_daniel (glasses: true), Mia = av_crowd_22 (#13's big sister), Mom = av2_mom.
// extras via SET.crowd (add [id, av] here so the av is loaded: av_crowd_NN, assets/rbx/meta_crowd.json)
export const EXTRAS = [];
export const RBX_ASSETS = [...new Set(['av2_daniel', 'av_crowd_22', 'av2_mom', ...EXTRAS.map(x => x[1]), ...CAST15_RBX])];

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
// s15 PLACEHOLDER looks (setup; outdoor = indoor: false so the engine's distance fog and lamp glows apply). rnight starts from
// #14's mnight / #13's bnight (deep blue, warm practicals, mean luma >= 65 on the stub); the rain / wet look / lightning are the
// sets part's. The design part tunes them; the names are free.
export const LOOKS = {
  rnight: NIGHT({ indoor: false, exp: 1.66, fog: [0x1e2c4a, 60, 340], sun: [0xc4d0f2, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x8ea2d8, 0x34303e, 1.12],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.1, con: 1.08, bloomK: 0.5, noMoon: true }),   // (review 1: no full moon / stars in the rain)                         // the town in the rain at night
  rhome: NIGHT({ indoor: true, exp: 1.32, fog: [0x000000, 200, 600], hemi: [0xa6b2d6, 0x5e5048, 1.2], sun: [0xc8d4f4, 1.1, [-1.0, 0.55, 0.15]],
    env: [0xa8b4d4, 0x7a7070, 0x3a3230, 0.6], sat: 1.04, con: 1.03 }),                                       // the bedroom / kitchen at night (window + warm lamp)
  rshelter: WARM({ indoor: true, exp: 1.12, fog: [0x000000, 200, 600], hemi: [0xe0d4c8, 0x6a5a4a, 1.15], sun: [0xffe0c0, 2.2, [0.3, 0.8, -0.5]],
    env: [0xe0d0c0, 0xc8b8a0, 0x5a4a3a, 0.6] }),                                                             // inside the storm shelter: dry, warm, lit
  rflash: DAY({ indoor: false, exp: 1.02, sat: 0.5, con: 0.96, bri: 1.08, fog: [0xc4c8cc, 50, 300], sun: [0xfff0dc, 2.0, [0.5, 0.8, -0.4]],
    hemi: [0xdfe4ee, 0x8a8478, 1.2], env: [0xd8dee8, 0xc4c4c0, 0x7a766e, 0.6] }),                            // the flashback (age one): a soft rainy DAY, desaturated (sets part)
  rgrey: DAY({ indoor: false, exp: 1.0, fog: [0xa8b0bc, 60, 360], sun: [0xdde4f0, 1.6, [0.2, 0.9, -0.6]], hemi: [0xc8d0e0, 0x6a6a70, 1.15],
    env: [0xc0c8d8, 0xa8aeb8, 0x5a5c62, 0.6], sat: 0.95 }),                                                  // a rainy grey day (the ending, side by side)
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
  ST = { E, reset13: [] };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });

  // ===================================================================================================== THE KIT (#12 library)
  // kit12.js buildKit: the kit modules + helpers (no set); the fog layer stays off (no s15 look is in ST.fogLook)
  buildKit(E, ST);
  ST.lantern = lanternKit(E, ST);   // lantern(p, ry, s): the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx)
  SET.lantern = ST.lantern;

  // ===================================================================================================== THE #15 WORLD (design r1)
  // m15/world15.js: #13's night town + COVERED SIDEWALKS + the shelter + the wet look + #13's interiors + THE RAIN (m15/rain15.js).
  // Layout / anchors: docs/STAGING.md section 0. SET.MAP.Stub is a point on the open street (the stub acts stand there).
  world15(E, ST);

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
// Every character uses the original round-eye faces. Daniel ALWAYS wears his glasses (glasses: true: drawn on EVERY face he has)
// and his blue hoodie (av2_daniel). Mia = #13's big sister (cast13.js: av_crowd_22 + Daniel's skin tone, 1.14 x Daniel's body
// height): her 17-year-old stage. The cast part adds the age stages (Mia 18 / 22, Daniel 12 -> 22), Mom's raincoat, the babies.
const FACES13 = ['r_wide', 'r_blink', 'r_blink_smile', 'r_wide_water', 'r_wide_tear', 'r_stare', 'r_awake', 'r_cry_closed',
  'r_half', 'r_half_smile', 'r_sus', 'r_greedy', 'r_yell', 'r_stare_wet', 'r_stare_smile'];
const IMGS13 = {}, LAKE_META = {};
await Promise.all([...FACES13, ...FACES13.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS13[n] = im; }
  catch (e) { console.warn('sets: face not loaded', n); } }));
try { Object.assign(LAKE_META, await (await fetch(new URL('../../assets/rbx/meta.json', import.meta.url).href)).json()); }
catch (e) { console.warn('sets: assets/rbx/meta.json not loaded'); }
const SHORT13 = { wide: 'r_wide', blink: 'r_blink', blink_smile: 'r_blink_smile', water: 'r_wide_water', wide_tear: 'r_wide_tear',
  stare: 'r_stare', awake: 'r_awake', cry_closed: 'r_cry_closed', half: 'r_half', half_smile: 'r_half_smile', sus: 'r_sus',
  greedy: 'r_greedy', yell: 'r_yell', stare_wet: 'r_stare_wet', stare_smile: 'r_stare_smile' };
export const MIA_X = 1.14;   // Mia (17) body height / Daniel's (12), as in #13
export function cast(E) {
  const { THREE, makeChar, CH, SET, AVMETA } = E;
  for (const [k, v] of Object.entries(LAKE_META)) if (!AVMETA['av_' + k] && v && v.skin) AVMETA['av_' + k] = v;
  // Mia: av_crowd_22 with Daniel's skin (siblings: twins)
  if (AVMETA.av_crowd_22 && AVMETA.av2_daniel) AVMETA.av_crowd_22 = { ...AVMETA.av_crowd_22, skin: AVMETA.av2_daniel.skin };
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel (12): glasses on EVERY face, blue hoodie, the narrator
  makeChar('mia', { av: 'av_crowd_22' });                  // Mia (17): #13's big-sister look
  makeChar('mom', { av: 'av2_mom' });                      // Mom (the raincoat: the cast part)
  castMake15(E);                                           // cast15.js: the babies, Mr. Hobbs, the townspeople (before castSetup: they get every face)
  // extras: SET.crowd('x1', 'av_crowd_12') -> a character id (add [id, av] to EXTRAS first, or the av is not loaded)
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  for (const [id, av] of EXTRAS) SET.crowd(id, av);
  // faces: the r13 set, then cast12's resolver (round faces / redirects), then the r13 short names on top (as cast13.js)
  for (const [n, im] of Object.entries(IMGS13)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  castSetup(E);   // cast12: round faces, f_c_* redirects, stances, SET.hug / clash / reach2 ... (it scales 'mia' by MIA_H: redone below)
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT13[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT13[k] : k); }
  // sizes (cast13.js bodyH / setH): body height = feet to the top of the head block, hair not counted
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  SET.partMesh = (id, k) => partMesh(CH[id], k);
  const wbox = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
  const bodyH = id => { const ch = CH[id]; const g = ch.g, p0 = g.position.clone(), r0 = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    if (ch.base) for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); }
    g.updateMatrixWorld(true); const top = wbox(partMesh(ch, 'Head')).max.y, bot = Math.min(wbox(partMesh(ch, 'LegL')).min.y, wbox(partMesh(ch, 'LegR')).min.y);
    g.position.copy(p0); g.rotation.copy(r0); g.updateMatrixWorld(true); return top - bot; };
  const setH = (id, h) => { const ch = CH[id]; if (!ch) return; const inner = ch.g.children[0]; inner.scale.multiplyScalar(h / bodyH(id)); ch.sc = inner.scale.x; };
  const DH = bodyH('dan');
  setH('mia', DH * MIA_X);
  const HS = {}; for (const ch of E.allChars) HS[ch.id] = bodyH(ch.id);
  SET.bodyH = id => HS[id] ?? (CH[id] ? (HS[id] = bodyH(id)) : undefined);   // (design r1: measured on demand for characters made later)
  console.warn('s15 cast body heights', JSON.stringify(Object.fromEntries(Object.entries(HS).map(([k, v]) => [k, +v.toFixed(2)]))));
}

// LIBRARY (not called in s15: Mia is av_crowd_22 now, not av2_sophie). FIX r8 (av2_sophie's model, from s8). av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head: 9 pieces (head-local,
// face -Z). The long front strands and the back hair's outer strands hung through her chest and arms in every pose that is not
// standing straight. The fix keeps the look: the curls hanging in front below the chin are removed; the bangs are cut at the chin
// (+ the face window); below the shoulders the back hair is drawn in behind her back and carried by the TORSO (a crawl / a
// piggyback does not swing it through her chest); the two shoulder curls behind move back 0.14.
export function miaHair(E) {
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

// after the cast (engine order: build, cast, lamp fx, boot).
export function boot(E) { age15(E, ST); fx15(E, ST); cast15(E, ST); for (const f of ST.boot15 || []) f(E); }   // ST.boot15: the sets part's boot hooks (m15/sets15.js: the baby photos bake after the cast)   // cast15.js after age15 (it extends SET.age15)   // m15/age15.js: SET.age15 / SET.shimmer15 (needs the cast's sizes)

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  for (const f of ST.reset13 || []) f(t);                            // the m13 modules' per-frame resets (when any is built)
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
  E.SET.fogK = 1; E.SET.fogFlash = 0; ST.flash = 0;
  for (const id of [...(ST.sil || [])]) E.SET.silhouette(id, 0);
  for (const b of Object.values(ST.bracelets || {})) b.visible = false;
}

export function after(E, t, i) {
  if (!ST) return;
  const { THREE } = E, L = E.curLook;
  const night = !!(L && L.night);
  // r8 night look: every bluish light an act adds (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores
  // it, so it never compounds); warm practicals (lanterns, windows, lamps) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  if (L && L.noMoon) { E.moon.visible = false; E.stars.visible = false; }
  // SET.flash(k): a LIGHTNING flash for this frame (k 0..1): the sky fill jumps (reset() undoes it). The sets part's lightning
  // (a pure function of story time) calls it.
  if (ST.flash > 0) { const k = Math.min(1, ST.flash); E.hemi.intensity *= 1 + 2.2 * k; E.SET.fogFlash = k; }
  if (ST.after13) ST.after13(E);     // m13/props13.js: the 12 nearest practicals (SET.prac13 / SET.light13) get the point lights
  for (const f of ST.after15 || []) f(E);   // m15: the rain / reflections / panes are written here (this frame's camera is known)
  if (ST.fogFrame) ST.fogFrame(E);   // kit12: the fog layer follows the look (off for looks without a fog entry)
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// footsteps: placeholder (the sets / sound parts decide: the wet street ('water' splashes?), floors)
export function surface(p, E) {
  return 'grass';
}
